import assert from 'node:assert/strict'
import * as T from 'three'
import {world,canvas} from '../../tools/river/map.js'
import {controls} from '../../tools/jobs/driver.js'
import {physics,spawn} from '../../sim.js'
import {suspension} from '../../suspension.js'
import {clamp} from '../../roads.js'
import {offset,forward,side,reverse} from '../common.js'
import {position,runs} from './dispatches.js'
import {valetPrint} from './print.js'
import {valet} from './index.js'

canvas()
const {g}=await world({bands:true,rail:true})
g.desktop=true
g.weather={condition:'clear',season:2,hour:18.52,wet:0,snow:0}
g.ride=suspension(g)
const p=g.player,root=new T.Group(),camera=new T.PerspectiveCamera(51,16/9,.2,2300)
const c=document.createElement('canvas').getContext('2d')
function place(at){
 spawn(p,g.nearest(at.x,at.z,null,true))
 Object.assign(p,at,{dist:0,wheel:0})
 g.ride.reset();g.locateDeck(p)
}
function start(seed){
 const job=g.job=valet(g,p,seed)
 g.onImpact=job.impact
 place(job.start)
 job.begin({root,switchStage:place,audio:{}})
 assert.equal(job.info().time,240)
 return job
}
function clear(job){
 job.clear()
 assert.equal(root.children.length,0)
 delete g.onImpact;delete g.job;delete g.reserved;delete g.noWalk
}

// Each road and guest bay has a directed route on the actual street graph.
// All four corners of the Highlander should be over pavement. The waiting
// area must be on dry, buildable sidewalk, outside the vehicle envelope.
for(const run of runs(g,1)){
 const {x,z,yaw}=run.start
 const route=g.route(g.nearest(x,z,null,true),run.target,yaw,false)
 assert(route.length>2&&!route.fallback&&g.surfaceRoad(x,z))
 assert(forward(route[1],run.start)>0&&forward(route.at(-2),run.center)<0)
 for(const q of run.bays){
  assert(position(q,run).inside)
  assert(!position(reverse(q),run).inside)
  assert(!position(offset(q,1.25),run).inside)
  assert(!position({...q,yaw:q.yaw+.45},run).inside)
  for(const a of [-.935,.935])for(const b of [-2.31,2.31]){
   const {x,z}=offset(q,a,b)
   assert(g.surfaceRoad(x,z,-.03)&&!g.collides(x,z,.25)&&!g.water.contains(x,z)&&!g.solids.contains(x,z))
  }
  for(const [{x,z},r]of [[q.wait,.46],[q.stand,.72]]){
   assert(!g.onRoad(x,z,.32)&&!g.collides(x,z,r)&&!g.water.contains(x,z)&&!g.solids.contains(x,z))
  }
 }
}
for(let seed=0;seed<512;seed++)for(const run of runs(g,seed)){
 assert.equal(new Set(run.bays.map(q=>q.code)).size,run.count)
 assert(run.bays.every(q=>/^[1-9][0-9]{2}$/.test(q.code)))
 assert.equal(run.guest,run.bays[run.winner])
}
assert.match(valetPrint(),/viewBox="0 0 320 182"[\s\S]*id="sky21"/)

function returnKeys(job){
 const {s}=job
 assert(s.ready&&s.spot.q===s.run.guest&&job.info().key==='E')
 const elapsed=s.elapsed
 job.action('KeyE')
 assert(s.paused&&s.tip===20)
 // In the exchange shot the guest takes the ring while the valet
 // takes the claim stub. Every mesh must leave with the old dispatch.
 const arm=root.getObjectByName('Valet · returning the keys')
 const block=root.children[0]
 for(const age of [.63,.92,1.84]){
  job.step(age-s.served)
  job.paint(.016);job.draw(c);job.pickupCamera(camera)
  root.updateMatrixWorld(true)
  assert(camera.position.toArray().every(Number.isFinite))
  assert.equal(arm.visible,age<1.49)
  assert(arm.getObjectByName(age<.825?'Key ring':'Perforated claim check'))
  root.traverse(o=>{
   assert(o.matrixWorld.elements.every(Number.isFinite))
   if(!o.geometry)return
   if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
   assert(Number.isFinite(o.geometry.boundingSphere.radius))
  })
 }
 job.step(.82)
 assert.equal(s.elapsed,elapsed)
 assert.equal(root.children.length,1)
 assert(s.done||!block.parent)
}

// Steering pulses through Cross, Prince, Hanover and the waterfront turn.
// Drive from each real start with the Highlander's pedal and steering
// inputs. No direct position changes between the spawn and handover.
const turns=[[0,78.6,7.6,3.5,-1],[1,220.4,10.5,10.4,-1],[1,383.5,6.5,4.2,-1],[2,152.5,5.8,5.4,1]]
const covered=new Set()
function drive(seed,hz){
 const job=start(seed),{s}=job,dt=1/hz
 for(let stage=0;stage<3;stage++){
  const {run,path}=s,q=run.guest
  const startSide=side(run.start,path.sample(0))
  const end=path.length+q.d,stopSide=side(q,path.sample(end))
  const where=d=>path.sample(d,.96+(startSide-.96)*clamp((32-d)/32,0,1)+
   (stopSide-.96)*clamp((d-end+43)/33,0,1),3.5)
  let turn=0,next=0
  assert(g.reserved(q.x,q.z)&&g.noWalk(q.wait.x,q.wait.z)&&!g.noWalk(q.x,q.z))
  for(let f=0;f<95*hz&&!s.done;f++){
   let d=path.project(p.x,p.z).d
   if(d===path.length)d+=forward(p,path.sample(d))
   const tight=turns.some(([j,k])=>stage===j&&d>k-23&&d<k+12)
   const speed=d>path.length+run.bays[0].d-24?4.08:tight?4.4:11
   const input=controls(p,where,d,speed,end)
   if(next<=0){
    turn=Math.abs(input.turn)>.16?Math.sign(input.turn):0
    for(const [j,k,b,a,t]of turns)if(stage===j&&d>k-b&&d<k+a)turn=t
    next=.086
   }
   next-=dt
   input.turn=turn
   input.hand=d>=end-.6
   assert(!physics(p,input,g,dt),'Struck an obstacle on '+run.label)
   job.step(dt)
   if(f%11===0){job.paint(dt*11);job.draw(c);job.chart(c)}
   if(s.ready){
    covered.add(stage+'-'+q.i)
    returnKeys(job)
    break
   }
  }
  assert.equal(s.checkpoint,stage+1)
 }
 assert(s.done==='win'&&s.progress===1&&s.tips===60&&s.bumps===0&&s.elapsed<195)
 clear(job)
 return s.elapsed
}
const times=[drive(92379,20),drive(777,30),drive(1729,60),drive(1,120)]
assert.equal(covered.size,9)

// A paused or detached car can pin the lane. An adjacent parked car,
// free traffic, or an ordinary short stop must never trigger the retry.
const job=start(1),{s}=job,{guest,bays}=s.run
place(s.path.sample(32,.96))
const blocked={...offset(p,0,7),speed:0,halfLength:2.46,halfWidth:.95,alpha:1,parked:true}
g.traffic={forEachVisible:fn=>fn(blocked)}
job.step(7)
assert(!s.gridlock)
blocked.parked=false;blocked.speed=4
job.step(7)
assert(!s.gridlock)
Object.assign(blocked,{source:{},vx:0,vz:0})
job.step(5.5)
assert(!s.gridlock)
job.step(.51)
assert(s.gridlock&&job.info().key==='X')
const before=offset(p)
job.action('KeyX')
assert.deepEqual(offset(p),before)
assert(!s.gridlock&&s.penalty===0&&s.redrives===0)
delete g.traffic

// A ticket alone never scores. Check street level, orientation, speed,
// rejected claims, repeated input, impact debounce and tip deductions.
function stop(at,v=0){
 place(offset(at))
 p.v=v
 job.step(.2)
}
assert(!job.action('KeyQ'))
stop(reverse(guest))
assert(!s.ready)
stop(guest)
assert(s.ready)
g.under={}
job.step(.2)
assert(!s.ready)
g.under=null
g.over={};job.step(.2)
assert(!s.ready)
g.over=null
stop(guest,8)
job.action('KeyE')
assert(!s.ready&&!s.quiet&&p.v===8&&!s.served)
stop(guest,0)
assert(s.ready)
p.slip=2;job.step(.02)
assert(!s.ready)
stop(bays.find(q=>q!==guest))
assert(s.ready)
job.action('KeyE');job.step(1.2);job.action('KeyE')
assert(!s.ready&&s.mistakes===1&&s.penalty===6&&s.tips===0)
job.impact({speed:4});job.impact({speed:4})
assert(s.bumps===1&&s.penalty===9)
stop(offset(guest,0,1.58))
job.info().use()
assert(s.checkpoint===1&&s.tips===5&&s.precise===0)
job.action('KeyX')
assert(s.checkpoint===1&&s.redrives===0)
job.step(2.8);job.step(3.1);job.action('KeyX')
assert(s.checkpoint===1&&s.redrives===1&&s.penalty===16)
assert.deepEqual(offset(p),s.run.start)
job.step(240)
assert(s.done==='loss'&&job.info().time===0)
clear(job)
console.log('North End Valet · 9 curb spots, 512 ticket sets, four keyboard runs, handoffs, recovery, penalties and timeout ·',
 Math.min(...times).toFixed(1),'to',Math.max(...times).toFixed(1),'s')
