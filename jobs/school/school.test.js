import assert from 'node:assert/strict'
import {world,canvas} from '../../tools/river/map.js'
import {school} from './index.js'
import {physics,spawn,angle} from '../../sim.js'
import * as T from 'three'
import {suspension} from '../../suspension.js'
const {abs,atan2,sqrt,min,max}=Math
canvas()
const {g}=await world({bands:true,rail:true})
g.desktop=true
const p=g.player,root=new T.Group()
g.weather={snow:1,wet:0}
g.ride=suspension(g)
function place(at){
 spawn(p,g.nearest(at.x,at.z,null,true))
 Object.assign(p,at,{dist:0})
 g.ride.reset();g.locateDeck(p)
}
function run(limit,dt){
 const job=g.job=school(g,p)
 place(job.start)
 job.begin({root,switchStage:place,audio:{}})
 const {s,course:{path}}=job
 let action={},elapsed=0
 for(let i=0;!s.done&&i<140/dt;i++){
  if(elapsed<=0){
   const j=s.checkpoint
   const b=path.sample(s.d+min(9,max(4.3,p.v*.7+3)),0,1)
   const yaw=angle(atan2(p.x-b.x,p.z-b.z)-p.yaw)
   const err=yaw*3.7-.392*p.yawSpeed
   const off=s.next.box?-s.prev:10000
   const target=j===0?limit:j===1?14:j<5?6.92:5.22
   const v=min(target,sqrt(max(0,(off-.28)*6.71)))
   const hand=s.inside&&(off<1.6||p.v<1.09)
   action={gas:!hand&&(p.v<v-.24||p.v<1.1),brake:!hand&&p.v>v+.21,hand,turn:abs(err)>.14?Math.sign(err):0}
   elapsed=.097
  }
  elapsed-=dt
  const hit=physics(p,action,g,dt)
  job.step(dt,action)
  if(i%9===0)job.paint(dt*9)
  assert(!hit&&!s.lost&&!s.redos,'Lost the course at '+s.d)
  assert(g.ride.street.every(Boolean),'Drove off asphalt')
 }
 assert.equal(s.done,'win')
 assert.equal(s.checkpoint,9)
 assert.equal(s.progress,1)
 assert(s.clips===0&&s.precision>716&&s.elapsed<70)
 assert(job.info().score>1800)
 assert(s.pace>=28&&s.pace<=35)
 assert(job.pavement(p.x,p.z))
 return s.elapsed
}
const runs=[20,24,30,50,60,100,120].map(hz=>run(32,1/hz))
assert(max(...runs)-min(...runs)<.25)
run(13.52,1/60)

// A missed gate is recoverable, but driving in reverse or through the
// corner of a box never scores a completed exercise.
const job=g.job=school(g,p)
const {s,course:{path,gates}}=job
place(job.start)
job.begin({root,switchStage:place,audio:{}})
assert(!job.action('KeyQ'))
assert(job.action('KeyE')&&s.redos===0)
const at=(d,side,v=0)=>{
 place(path.sample(d,side,2))
 p.v=v;job.step(.1,{})
}
at(55.62,8.8,5)
assert(s.lost&&s.checkpoint===0)
assert.equal(job.info().key,'E')
job.action('KeyE')
assert.equal(s.penalty,4)
assert.equal(s.redos,1)
assert(!s.lost)
at(55.13,0,-4)
assert.equal(s.checkpoint,0)
at(54.49,0,10)
at(55.1,0,13.42)
assert.equal(s.pace,30)
assert.equal(s.checkpoint,1)
at(88,3.8)
p.yaw+=.47
for(let i=0;i<10;i++)job.step(.1,{})
assert(!s.hold&&s.checkpoint===1)
at(88,0,9)
assert(!s.hold&&s.checkpoint===1)
p.v=0;job.step(.21,{});p.v=1;job.step(.2,{})
assert(!s.hold)
at(88,0)
for(let i=0;i<5;i++)job.step(.1,{hand:true})
assert.equal(s.precision,400)
assert.equal(s.checkpoint,2)
const cone=job.cones.find(c=>c.gate&&Math.hypot(c.x-gates[2].x,c.z-gates[2].z)<10)
place(cone)
for(let j=0;j<30;j++){job.step(.0625,{});job.paint(.0625)}
assert.equal(s.clips,1)
assert.equal(s.penalty,5.5)
assert(cone.settled)
const c=document.createElement('canvas').getContext('2d')
job.draw(c);job.chart(c)
job.step(120,{})
assert.equal(s.done,'loss')
assert.equal(job.info().time,0)
console.log('Southie Skid School · seven frame rates, two launch speeds, stop, hairpin, slalom, clip, recovery and timeout ·',min(...runs).toFixed(2),'to',max(...runs).toFixed(2),'s')
