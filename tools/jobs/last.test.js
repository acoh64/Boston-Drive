import * as T from 'three'
import assert from 'node:assert/strict'
import {world,canvas} from '../river/map.js'
import {moveTo} from './driver.js'
import {physics,angle} from '../../sim.js'
import {course} from '../../course.js'
import {clamp} from '../../roads.js'
import {disposeObject} from '../../raceMarks.js'
const {g,scene,data}=await world({bands:true}),p=g.player,dt=.01
canvas()
g.car={root:new T.Group()}
g.dialogue={preload(){},say(){return true}}
const {min,max,round,abs,sin,cos,hypot}=Math

import {lastCall} from '../../jobs/last.js'
import {lines} from '../../dialogueLines.js'
import {friends,conversations} from '../../jobs/friends.js'
import {distance} from '../../jobs/common.js'
const job=lastCall(g,p,7743),{s}=job,root=new T.Group(),spoken=[]
g.dialogue.say=function(key){
 assert(lines[key])
 spoken.push(key)
 return true
}
moveTo(g,p,job.start)
g.onImpact=job.impact
job.begin({root})
const context=document.createElement('canvas').getContext('2d')
const routes=[]
for(const q of job.stops){
 assert(!g.onRoad(q.wait.x,q.wait.z,.01)&&!g.collides(q.wait.x,q.wait.z,.3))
 const first=routes.length?job.stops[routes.length-1].road:g.nearest(p.x,p.z,null,true)
 const path=g.route(first,q.target,routes.length?first.yaw:p.yaw)
 assert(!path.fallback)
 routes.push(course(path))
}
function pilot(p,steer,d,vmax=19,stop=Infinity){
 const {abs,atan2,max,min,sqrt}=Math
 const q=steer(d)
 const aim=steer(d+clamp(abs(p.v)*.756,6.127,17))
 const y=angle(atan2(p.x-aim.x,p.z-aim.z)-p.yaw)-.036*p.yawSpeed
 const curve=max(...[7,14,21,32,50,74].map(t=>abs(angle(steer(d+t).yaw-q.yaw))*Math.exp(-t*.018)))
 const speed=min(vmax,curve>.53?5.788:curve>.36?7.4:curve>.13?12.5:curve>.08?17:48,sqrt(max(0,(stop-d)*8)))
 return {turn:clamp(y*3.92,-1,1),gas:p.v<speed,brake:p.v>speed+.57,hand:false}
}
for(const [i,t] of routes.entries()){
 const q=job.stops[i],b=t.length
 const lane=(i?job.stops[i-1].sideOfStreet:1)*(i?job.stops[i-1].h.s.w-1.9:3.889),to=q.sideOfStreet*(q.h.s.w-1.9)
 const where=d=>t.sample(d,(i===0&&d>385&&d<413?-1.92:.485)+(lane-.485)*clamp((35-d)/32,0,1)+(to-.485)*clamp((d-b+43)/29,0,1),4.23)
 let d=0,result
 for(let j=0;j<44000&&!s.done;j++){
  d=t.project(p.x,p.z,max(0,d-5),min(b,d+7)).d
  const c=pilot(p,where,d,22,b)
  if(d>b-1)c.hand=true
  result=physics(p,c,g,dt)
  job.step(dt,c)
  assert(!result,[i,d,p.x,p.z])
  if(!(j%60)){job.paint(.06);job.info();job.draw(context)}
  if(s.ready)break
 }
 assert(s.ready,s.q.label)
 assert.equal(i,s.checkpoint)
 job.action('KeyE')
 if(i<4){
  const cam=new T.PerspectiveCamera(63,1.4,.08,1200)
  assert(s.paused)
  job.paint(.022)
  job.pickupCamera(cam)
  assert(Number.isFinite(cam.position.y))
  assert(distance(cam.position,q.wait)<3.5)
  for(let j=0;j<270;j++)job.step(dt,{})
  assert.equal(g.car.root.children.length,i+1)
  assert.equal(s.checkpoint,i+1)
  assert.equal(s.boarding,0)
  assert(!s.paused)
  job.action('KeyJ')
  job.pickupCamera(cam)
  assert(s.cabin&&Number.isFinite(cam.position.x))
  p.v=3;job.step(dt)
  assert(!s.cabin)
  p.v=0;s.lastV=0
 }
}
assert.equal(s.done,'win')
assert(s.elapsed>500&&s.elapsed<s.limit&&s.high<.6)
assert.equal(s.bumps,0)
assert.equal(new Set(spoken).size,spoken.length)
for(const a of friends){
 for(const name of ['call','load','hurry','wave'])assert(spoken.includes(a.key+'_'+name))
}
for(const chat of conversations){
 const i=spoken.indexOf(chat[0])
 assert(i>=0)
 assert.deepEqual(spoken.slice(i,i+4),chat)
}
const count=spoken.length
job.clear();disposeObject(root)
assert.equal(g.car.root.children.length,0)
for(const key of ['missed','water','sick']){
 const root=new T.Group(),test=lastCall(g,p,993),{s}=test
 moveTo(g,p,test.start)
 test.begin({root})
 test.action('KeyE')
 assert(!s.boarding)
 if(key==='missed'){
  for(let i=0;i<9500&&!s.done;i++)test.step(.01)
  assert(s.reason.includes('cab'))
  assert(spoken.includes('dez_bad'))
 }else{
  const at=test.stops[0]
  moveTo(g,p,{x:at.x,z:at.z,yaw:at.yaw})
  test.step(.012);test.action('KeyE')
  for(let j=0;j<274;j++)test.step(.01)
  assert(s.checkpoint===1)
  p.v=14;p.yawSpeed=.912
  test.action('KeyX')
  assert(!s.cool)
  for(let j=0;j<550&&s.spin<1;j++)test.step(.01)
  assert(s.spin>=1)
  p.v=p.yawSpeed=0
  if(key==='water'){
   test.action('KeyX')
   assert(s.cool)
  }
  for(let j=0;j<501&&!s.done;j++)test.step(.01)
  if(key==='water')assert(!s.done&&s.spin<.25&&!s.cool)
  else assert.equal(s.done,'loss')
 }
 test.clear();disposeObject(root)
 assert(!g.car.root.children.length)
}
console.log('Last Call · '+count+' distinct lines across all five legs · '+Math.round(s.elapsed)+' s · onboard, water, missed pickup and nausea limits checked')
