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

import {movingPro} from '../../jobs/pro.js'
import {preset,foot,fits,moveCursor} from '../../jobs/load.js'
import {haul} from '../../sim.js'
import {movingVan,vanSize} from '../../freight.js'
import {depot} from '../../mainStreet.js'
const job=movingPro(g,p),{s}=job,root=new T.Group()
const van=movingVan(false,true)
root.add(van.root)
depot(scene,g,new T.MeshLambertMaterial())
moveTo(g,p,job.start)
g.onImpact=job.impact
haul(p,vanSize)
job.begin({root,van})
const context=document.createElement('canvas').getContext('2d')
const routes=[]
for(const q of job.stops){
 assert(!g.onRoad(q.wait.x,q.wait.z,.01)&&!g.collides(q.wait.x,q.wait.z,.3))
 const first=routes.length?job.stops[routes.length-1].road:g.nearest(p.x,p.z,null,true)
 const path=g.route(first,q.target,routes.length?first.yaw:p.yaw)
 assert(!path.fallback)
 routes.push(course(path))
}

const home=[]
for(let i=0;i<8;i++){
 const a=preset(i)
 assert(fits(home,a))
 home.push(a)
 assert(!fits(home,a))
 for(let r=0;r<4;r++){
  const b=moveCursor(foot(i,0,0,r),99,99,1)
  assert(fits([],b))
 }
}
assert.equal(s.load.length,0)
job.action('KeyE')
assert(!s.packing)
const cam=new T.PerspectiveCamera(53,1.5,.1,1350)
// Leave extra space for the rear wheels. At River to Green, swing wide
// before the acute left and stay in the right lane until the turn.
function pilot(p,steer,d,vmax=19,stop=Infinity){
 const {abs,atan2,max,min,sqrt}=Math
 const q=steer(d)
 const aim=steer(d+clamp(abs(p.v)*.85,10.4,18))
 const y=angle(atan2(p.x-aim.x,p.z-aim.z)-p.yaw)-.036*p.yawSpeed
 const curve=max(...[7,14,21,32,50,74].map(t=>abs(angle(steer(d+t).yaw-q.yaw))*Math.exp(-t*.018)))
 const speed=min(vmax,curve>.53?5.35:curve>.36?7.4:curve>.13?12.5:curve>.08?17:48,sqrt(max(0,(stop-d)*8)))
 return {turn:clamp(y*4.82,-1,1),gas:p.v<speed,brake:p.v>speed+.57,hand:false}
}
for(const [i,t] of routes.entries()){
 const q=job.stops[i],b=t.length
 const where=d=>t.sample(d,i===3&&d>653&&d<689?3.05:0,7.61)
 let d=0,result
 for(let j=0;j<12100&&!s.done;j++){
  d=t.project(p.x,p.z,max(0,d-5),min(b,d+7)).d
  const c=pilot(p,where,d,16,b)
  if(d>b-1)c.hand=true
  result=physics(p,c,g,dt)
  job.step(dt,c)
  assert(!result)
  if(!(j%60)){job.paint(.06);job.info();job.draw(context)}
  if(s.ready)break
 }
 assert(s.ready,q.label)
 job.action('KeyE')
 if(i===4)break
 assert(s.packing&&!van.roof.visible)
 job.camera(cam)
 assert(cam.near>20)
 for(let j=0;j<2;j++){
  const k=2*i+j,a=home[k]
  if(k===1){
   job.action('KeyX')
   assert.equal(s.load.length,0)
   assert.equal(s.kg,0)
   job.action('Space')
   while(s.cursor.z)job.action('KeyW')
   job.action('Space')
   assert.equal(s.load.length,1)
   assert(!s.valid)
  }
  if(a.r)job.action('KeyQ')
  for(const [field,negative,positive]of [['x','ArrowLeft','ArrowRight'],['z','KeyW','KeyS']]){
   const delta=a[field]-s.cursor[field]
   for(let n=0;n<abs(delta);n++)assert(job.action(delta<0?negative:positive))
  }
  assert.deepEqual(a,s.cursor)
  assert(s.valid)
  for(let n=0;n<610;n++)job.step(dt,{})
  job.action('KeyE')
  assert.equal(s.load.length,k+1)
 }
 assert(!s.packing&&van.roof.visible)
 assert(p.mass>vanSize.mass)
}
assert.equal(s.done,'win')
assert.equal(s.bumps+s.help,0)
assert(s.elapsed>300&&s.elapsed<s.limit)
job.clear();disposeObject(root)
const retry=movingPro(g,p),truck=movingVan(false,true)
moveTo(g,p,retry.stops[0])
retry.begin({root:scene,van:truck})
retry.step(.017)
retry.action('KeyE');retry.action('KeyH')
assert.equal(retry.s.penalty,15)
assert.deepEqual(retry.s.cursor,home[0])
retry.step(510)
assert.equal(retry.s.done,'loss')
retry.clear();disposeObject(truck.root);haul(p,null)
console.log('Four Cambridge pickups · '+s.kg+' kg · '+round(s.elapsed)+' s with packing, undo, clean drive, delivery and assisted timeout verified')
