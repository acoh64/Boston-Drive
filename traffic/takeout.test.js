import assert from 'node:assert/strict'
import {canvas,world} from '../tools/river/map.js'
import {railway} from '../transit/network.js'
import {addTraffic} from '../traffic.js'
import {spawn} from '../sim.js'
import {size} from './spec.js'
import {pickupWalk,takeouts} from './takeout.js'

const {abs,hypot,sin,cos}=Math
const meal=1<<21
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
function block(flank,dir){
 const s={a:{cut:5},b:{cut:5},w:5.24,len:80}
 const source={s,x:0,z:0,u:0,v:-1,dir,pos:36,flank,offset:1.8*flank,seed:153}
 const truck={x:0,z:0,...size[3],parked:true,pickup:true,alpha:1,blinker:.41}
 const slot={x:flank*2.334,z:0,...size[4]}
 const o={source,truck,slot,at:30}
 const g={height:(x,z)=>.024*x-.03*z,onRoad:(x,z,r)=>abs(x)<3.44+r,
  inBounds:()=>true,water:{contains:()=>false},solids:{contains:()=>false},collides:()=>false,
  pickups:{now:0,rows:[o]},
  trafficNear:(x,z,r)=>[truck,slot].some(c=>abs(x-c.x)<c.halfWidth+r&&abs(z-c.z)<c.halfLength+r)}
 function frame(now){
  const people=[]
  g.pickups.now=now
  takeouts(g,0,16,people)
  return people.filter(p=>p.alpha>.001)
 }
 return {g,o,s,frame}
}

for(const [flank,dir] of [[-1,1],[1,-1],[1,1]])for(const fps of [10,30,60]){
 const {g,o,frame}=block(flank,dir)
 const hurried=fps!==30,shorten=fps===10?1:4
 let phone=false,wave=false,received=false,cleared=false,order,previous
 for(let i=0;i<fps*16;i++){
  const now=i/fps
  if(hurried&&i===fps*shorten)o.at=now+5.3
  const people=frame(now)
  if(!i){
   order=o.order;assert(order)
   continue
  }
  if(!people.length){
   assert(!previous||now<.1||received)
   if(received)cleared=true
   continue
  }
  assert(!cleared&&o.at-now>.48)
  const {runner,guest}=order
  phone||=guest.phone;wave||=guest.wave>.5
  const holders=people.filter(p=>p.uniform&meal)
  assert.equal(holders.length,1)
  const holder=holders[0]
  if(holder===guest&&!received){
   // The two grips meet around a single order behind the bumper.
   const bag=p=>({x:p.x+.38*sin(p.yaw),z:p.z+.38*cos(p.yaw)})
   assert(distance(bag(runner),bag(guest))<.012)
   received=true
  }
  if(received)assert.equal(holder,guest)
  if(people.length===2)assert(distance(guest,runner)>.74)
  for(const p of people){
   assert(Number.isFinite(p.base+p.phase+p.yaw))
   assert(!g.trafficNear(p.x,p.z,.52))
   assert(p.x*flank>0)
   if(previous?.has(p))assert(distance(p,previous.get(p))<4.1/fps,'Honk caused a position jump')
  }
  previous=new Map(people.map(p=>[p,{x:p.x,z:p.z}]))
 }
 assert(phone&&wave&&received&&cleared)
 assert(!g.onRoad(order.guest.x,order.guest.z,.34)&&!g.onRoad(order.runner.x,order.runner.z,.34))
 assert.equal(o.truck.blinker,.41)
 assert(o.truck.parked&&o.truck.pickup)
}

// A single pole bends the walk, a blocked or protected curb cancels it.
{
 const {g,o,s}=block(-1,1)
 const straight=pickupWalk(g,o)
 g.pedBlocked=(x,z,r)=>hypot(x+3.71,z-3.455)<r+.12
 const bend=pickupWalk(g,o)
 assert(bend.walk.length>straight.walk.length)
 g.collides=(x,z,r)=>abs(x)>3.2-r
 assert(!pickupWalk(g,o))
 g.collides=()=>false
 s.cycle={left:{strip:true}}
 assert(!pickupWalk(g,o))
}
for(const interrupt of [
 ({o})=>{o.slot.detached=true},({o})=>{o.truck.blinker=null},
 ({g})=>{g.commuting={occupied:(p,r)=>abs(p.x)<r}},
 ({g})=>{g.player={x:0,z:5.3,yaw:0}},({g})=>{g.walkerOccupied=()=>true},
 ({g})=>{g.trafficNear=()=>true},
]){
 const scene=block(1,1)
 scene.frame(0)
 assert.equal(scene.frame(.6).length,2)
 interrupt(scene)
 assert.equal(scene.frame(.7).length,0)
 assert.equal(scene.frame(.8).length,0)
}

// Actual Newbury preview. Clearing follows the original signal deadline,
// including when a honk shortens it. No actor becomes a traffic obstacle.
canvas()
const {g,scene}=await world({bands:true,rail:true})
g.desktop=g.operating=true;g.rail=railway(g);g.weather={hour:15}
const traffic=addTraffic(scene,g),m=g.pickups,p=g.player
const start=m.example()
spawn(p,start.hit,false);traffic.centerStart(p,start.hit);traffic.reset();m.stage(start.stop)
const tick=()=>traffic(p.x,p.z,.1)
tick()
const row=m.rows[0],order=row.order
assert.equal(row.source.name,'Newbury Street')
assert(order)
for(let i=0;i<75;i++){
 tick()
 if(i===12)traffic.honk()
 const crew=scene.getObjectByName('On the job · feet')
 if(i===10)assert.equal(crew.count,2)
 if(i>65)assert.equal(crew.count,0)
 if(row.order)assert(!g.trafficNear(order.guest.x,order.guest.z,.3,0))
}
assert.equal(row.truck.blinker,null)
assert(row.truck.indicate===-row.flank)
console.log('Takeout · three curb directions, nine timed exchanges, blocked paths and Newbury signal clearance')

// The complete desktop city has surveyed parking spaces, utilities, trees,
// bus infrastructure and pedestrians missing from the fast street fixture.
if(process.argv.includes('--desktop')){
 const {surveyWorld}=await import('../rapid/footways/survey.js')
 const {pedestrians}=await import('../pedestrians.js')
 const {commuting}=await import('../surface/riders.js')
 const {readFileSync}=await import('node:fs')
 const {gunzipSync}=await import('node:zlib')
 const {g}=await surveyWorld(),scene=new (await import('three')).Scene()
 const blocked=g.pedBlocked
 g.pedBlocked=(x,z,r)=>blocked(x,z,r)||g.streetProps.blocks(x,z,r)||g.bikeStations.blocks(x,z,r)
 g.operating=true;g.weather={hour:15};g.challengeActive=()=>false
 g.commuting=commuting(scene,g,gunzipSync(readFileSync(new URL('../dist/riders.bin',import.meta.url))))
 const traffic=addTraffic(scene,g),walkers=pedestrians(scene,g),p=g.player,m=g.pickups
 const example=m.example()
 for(const [fps,honk] of [[60,0],[30,2.4],[10,0],[60,.7],[30,0]]){
  traffic.reset();walkers.reset();g.commuting.reset()
  spawn(p,example.hit,false);traffic.centerStart(p,example.hit);m.stage(example.stop)
  const dt=1/fps
  let stop,order,seen=false
  for(let i=0;i<fps*25;i++){
   g.commuting.step(p.x,p.z,dt)
   walkers.update(dt)
   traffic(p.x,p.z,dt)
   if(!i){
    stop=m.rows.find(o=>o.slot===example.stop.slot)
    order=stop.order
    assert(order)
   }
   if(honk&&i===Math.round(honk*fps))m.hurry(stop.truck)
   if(!stop.order)break
   seen||=!!(order.guest.uniform&meal)
   for(const a of [order.guest,order.runner])if(a.alpha>.001){
    assert(!g.pedBlocked(a.x,a.z,.37))
    assert(!g.walkerOccupied(a.x,a.z,0,.16,.16))
    assert(!g.trafficNear(a.x,a.z,.52,0))
   }
  }
  assert(seen&&order.guest.alpha<.09&&order.runner.alpha<.09,'Incomplete desktop order at '+fps+' fps')
 }
 console.log('Newbury Street · full desktop survey and live walkers, with and without a honk')
}
