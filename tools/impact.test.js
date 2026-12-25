// Run with node tools/impact.test.js. The synthetic street keeps traffic
// direction, legal parking and speed limits independent of city map edits.
import assert from 'node:assert/strict'
import * as T from 'three'
import {contact,hitStatic,hitVehicle} from '../impact.js'
import {graph} from '../roads.js'
import {physics,spawn} from '../sim.js'
import {addTraffic} from '../traffic.js'

const car=(v=0,yaw=0)=>({x:0,z:0,yaw,v,pitch:0,roll:0,steer:0,steering:0,delay:0,dist:0,wheel:0})
const controls={turn:0},flat={onRoad:()=>true,inBounds:()=>true,collides:()=>false}
const close=(a,b,tol=.0001)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`)

// Straight runs at the same 100 Hz substep as the game. Check the usable
// top speed independently from the absolute limit on a long descent.
{
 const gas={gas:true,turn:0},p=car(),mph=2.236936
 let to30,to60
 for(let i=1;i<=6000;i++){
  physics(p,gas,flat,.01)
  if(p.v*mph>=30)to30??=i/100
  if(p.v*mph>=60)to60??=i/100
 }
 close(to30,2.86,.08)
 close(to60,7.52,.15)
 close(p.v*mph,80.3,.3)
 const downhill={...flat,height:(x,z)=>.1*z}
 for(let i=0;i<1000;i++)physics(p,gas,downhill,.01)
 close(p.v,38)
 physics(p,{brake:true,turn:0},flat,.01)
 close(p.v,38-.0945)
 const grass={...flat,onRoad:()=>false},offRoad=car(),reverse=car()
 for(let i=0;i<3000;i++){
  physics(offRoad,gas,grass,.01)
  physics(reverse,{brake:true,turn:0},flat,.01)
 }
 close(offRoad.v*mph,22.61,.05)
 close(reverse.v,-9)
}

// Side-by-side passes, perpendicular corners, reverse taps and clean
// separation with a fixed obstacle (the mini-game collision API).
assert.equal(contact(car(),{...car(),x:1.88}),null)
assert.ok(contact(car(),{...car(0,Math.PI/2),x:3.2}))
assert.equal(contact(car(),{...car(0,Math.PI/2),x:3.3}),null)
for(const v of [-.4,18,38]){
 const p=car(v),o=Object.freeze({...car(),z:-4.54*Math.sign(v)}),hits=[]
 const h=hitStatic(p,o,{onImpact:e=>hits.push(e)})
 assert.equal(hits.length,1)
 assert.equal(hits[0].kind,'prop')
 close(h.speed,Math.abs(v))
 close(h.depth,.08)
 assert.equal(contact(p,o),null)
 assert.ok(v>0?p.v<0:p.v===0)
 assert.equal(p.damage,undefined)
 close(p.spin,0)
}
for(const offset of [0,.85]){
 const p=car(25),o={...car(),x:offset,z:-4.55,vx:0,vz:6,spin:0,mass:1.55}
 hitVehicle(p,o,flat)
 close(2.65*p.v-o.mass*o.vz,2.65*25-o.mass*6)
 assert.equal(contact(p,o),null)
 assert.ok(o.vz<0&&p.v<12&&p.v>0)
 assert.ok(offset?Math.abs(o.spin)>1:o.spin===0)
}
// Preserve tangent velocity on a glancing hit. No penetration or jitter
// on a square impact. Tapping the handbrake unlocks lateral slide.
for(const yaw of [0,1.34]){
 const p=car(24,yaw),hits=[]
 const world={...flat,collides:(x,z,r=.91)=>z-r<-5,onImpact:e=>hits.push(e)}
 for(let i=0;i<180;i++){
  physics(p,controls,world,.01)
  assert.ok(p.z-1.36*Math.abs(Math.cos(p.yaw))-.91>=-5)
 }
 assert.ok(hits.length&&hits[0].kind==='wall')
 assert.ok(yaw?p.v>15&&p.x<-30:p.v<0&&p.z>0)
}
{
 const p=car(18)
 for(let i=0;i<41;i++)physics(p,{hand:true,turn:1},flat,.01)
 assert.ok(p.slip>3)
 for(let i=0;i<115;i++)physics(p,controls,flat,.01)
 assert.ok(Math.abs(p.slip)<.05)
 p.spin=1;p.slip=4
 spawn(p,{x:0,z:0,yaw:0,s:{w:3,road:{}}})
 assert.equal(p.spin,0);assert.equal(p.slip,0)
 const world={...flat,walkerOccupied:(x,z)=>z<-.05}
 p.v=20;physics(p,controls,world,.01)
 assert.ok(!p.brake&&p.v>19&&p.z<-.18)
}

function street(parked=false){
 const area=[[-600,-600],[600,-600],[600,600],[-600,600]]
 const g=graph({driveArea:area,districts:[{name:'Cambridge',p:area}],water:[],buildings:[],parks:[],beaches:[],
  roads:[{o:!parked,t:'residential',n:'Test',w:parked?12:5,p:[[0,240],[0,-240]]}]})
 const p=g.player=car(),hits=[],rage=[]
 g.onImpact=e=>hits.push(e)
 g.onRage=e=>rage.push(e.reason)
 const scene=new T.Group(),traffic=addTraffic(scene,g)
 function tick(n=1){
  for(let i=0;i<n;i++){
   // Exercise the worst supported rendering interval (100 ms) alongside
   // the actual 100 Hz player substeps used on slower hardware.
   for(let j=0;j<10;j++)physics(p,controls,g,.01)
   traffic(p.x,p.z,.1)
  }
 }
 function bodies(){
  const out=[]
  for(const m of scene.children){
   if(!m.geometry.attributes.trafficImpact)continue
   const a=m.instanceMatrix.array
   assert.ok(m.count<=m.instanceMatrix.count)
   for(let i=0;i<m.count;i++)out.push({x:a[i*16+12],z:a[i*16+14],yaw:Math.atan2(a[16*i+8],a[16*i+10]),
    damage:m.geometry.attributes.trafficImpact.getZ(i)})
  }
  return out
 }
 return {p,g,traffic,tick,hits,rage,bodies,caps:scene.getObjectByName('Loose hubcaps')}
}
{
 const {p,g,traffic,tick,hits,rage,bodies}=street()
 g.walkerLimit=()=>0
 tick()
 const frozen=bodies()
 assert.ok(frozen.length>2)
 tick(5)
 assert.deepEqual(bodies(),frozen)
 assert.ok(g.trafficNear(frozen[0].x,frozen[0].z))
 g.walkerLimit=()=>Infinity
 traffic.honk();traffic.honk()
 assert.deepEqual(rage,['horn'])
 tick(90)
 assert.ok(rage.includes('blocked'))
 assert.equal(hits.length,0)
 assert.equal(p.z,0)
 g.reserved=()=>true
 tick()
 assert.equal(bodies().length,0)
}
{
 const {p,tick,rage,bodies}=street()
 tick()
 // Cut across the oncoming lane with only a few metres to spare.
 p.z=Math.min(...bodies().filter(o=>o.z>0).map(o=>o.z))-8
 p.yaw=Math.PI/2
 tick()
 assert.ok(rage.includes('cutoff'))
}
{
 const {p,tick,hits,rage,bodies}=street()
 tick()
 p.yaw=Math.PI;p.v=34
 tick(11)
 assert.ok(hits[0]?.kind==='car'&&hits[0].speed>26)
 assert.ok(rage.includes('crash'))
 assert.ok(bodies().some(o=>o.damage>.5&&o.z>p.z))
 assert.ok(p.v<18&&p.damage===undefined)
}
{
 const {p,g,traffic,tick,hits,bodies,caps}=street(true)
 tick()
 const curb=bodies().find(o=>o.x>4&&o.z<0)
 assert.ok(curb)
 p.x=curb.x-.4;p.z=curb.z+8;p.v=32
 tick(5)
 assert.ok(hits[0]?.kind==='parked'&&hits[0].speed>29)
 assert.ok(bodies().some(o=>o.damage>.75&&o.z<curb.z-3&&Math.abs(o.yaw-curb.yaw)>.1))
 assert.equal(p.damage,undefined)
 assert.ok(caps.count>0)
 traffic.reset()
 Object.assign(p,car(),{x:curb.x,z:curb.z})
 tick()
 assert.ok(!g.trafficNear(p.x,p.z,.4,0))
 assert.ok(!bodies().some(o=>o.damage))
 assert.equal(caps.count,0)
 g.reserved=()=>true
 tick()
 assert.equal(bodies().length,0)
}
console.log('Passed oriented contacts, rebound, momentum, drifting, NPC damage, honks, yielding, spawn and challenge clearance.')
