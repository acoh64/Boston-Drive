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

import {cake} from '../../jobs/cake.js'
import {brokenStreets,pitField,depression} from '../../potholes.js'
import {suspension} from '../../suspension.js'
const sync=brokenStreets(scene,g),hist=[]
g.ride=suspension(g,{thud:v=>hist.push(v)})
const job=g.job=cake(g,p,6721),{s,path,q,pits}=job,root=new T.Group()
moveTo(g,p,job.start)
g.onImpact=job.impact
job.begin({root})
sync(p.x,p.z)
const b=path.length
assert(b>3600&&pits.rows.length>66)
assert(g.damageField.rows.length>7200)
assert(s.life===1&&g.car.root.children.length===1)
assert(job.action('KeyJ')&&s.cabin)
const cam=new T.PerspectiveCamera(63,1.4,.08,1200)
job.pickupCamera(cam)
assert(cam.fov<=60&&cam.position.y>1.13)
const mesh=scene.getObjectByName('Street repairs · loose aggregate, subsidence and frost heaves')
assert(mesh.geometry.drawRange.count>36)
job.action('KeyJ')
assert(!s.cabin)
function pilot(p,steer,d,vmax=19,stop=Infinity){
 const {abs,atan2,max,min,sqrt}=Math
 const q=steer(d)
 const aim=steer(d+clamp(abs(p.v)*.756,6.127,17))
 const y=angle(atan2(p.x-aim.x,p.z-aim.z)-p.yaw)-.036*p.yawSpeed
 const curve=max(...[7,14,21,32,50,74].map(t=>abs(angle(steer(d+t).yaw-q.yaw))*Math.exp(-t*.018)))
 const speed=min(vmax,curve>.53?5.788:curve>.36?7.4:curve>.13?12.5:curve>.08?17:48,sqrt(max(0,(stop-d)*8)))
 return {turn:clamp(y*3.92,-1,1),gas:p.v<speed,brake:p.v>speed+.57,hand:false}
}

const where=d=>path.sample(d,(d>385&&d<413?-1.92:-1.074)+(3.907-.485)*clamp((35-d)/32,0,1)+(q.h.s.w-2.31)*clamp((d-b+43)/29,0,1),4.23)
let d=0
for(let j=0;j<39500&&!s.done;j++){
 d=path.project(p.x,p.z,max(0,d-5),min(b,d+7)).d
 const c=pilot(p,where,d,13.91,b)
 if(d>b-1)c.hand=true
 assert(!physics(p,c,g,dt))
 job.step(dt,c)
 if(!(j%60))job.paint(.06)
 if(s.ready)break
}
assert(s.ready&&hist.length>=13&&s.rings>3)
assert(s.life>.46&&s.life<1)
job.action('KeyE')
for(let i=0;i<426;i++)job.step(dt)
assert.equal(s.done,'win')
job.clear();disposeObject(root)
assert(!g.car.root.children.length)
console.log('Cake delivered at',round(s.elapsed),'s,',round(s.life*100)+'%',s.rings,'rings hit')
const destroyed=g.job=cake(g,p,7026)
for(let i=0;i<6;i++){
 destroyed.step(.93)
 destroyed.impact({speed:30})
}
assert.equal(destroyed.s.done,'loss')

// A 10 mph crossing should rattle the cake but cost no frosting. Coasting
// between the tires should miss the very same pothole and preserve the body.
const k={x:.7875,z:0,u:0,v:1,across:.364,along:.422,depth:.095,kind:2,gold:true}
assert(!depression(k,0,0))
assert.equal(depression(k,k.x,k.z),1)
assert(!depression(k,k.x,k.z+.53))
function cross(x,v,curb=false){
 const field=pitField([k])
 const task=cake(g,p,7435),hits=[],thuds=[]
 const scene={job:{pits:field,wheel(q,i,u,f){
  hits.push([q,i,u,f])
  task.wheel(q,i,u,f)
 }},onRoad:(x,z)=>!curb||x<1||z>.38}
 const ride=suspension(scene,{thud:f=>thuds.push(f)})
 const car={x,z:5,yaw:0,pitch:0,roll:0,v}
 let roll=0,pitch=0,heave=0,travel=0
 for(let i=0;i<389;i++){
  ride.step(car,dt)
  roll=max(roll,abs(ride.roll));pitch=max(pitch,abs(ride.pitch))
  heave=max(heave,abs(ride.y))
  travel=max(travel,...ride.travel.map(abs))
  car.z-=dt*v
 }
 assert(ride.travel.every(x=>abs(x)<.00001))
 const y=ride.y
 ride.reset()
 assert(!ride.y)
 return {roll,pitch,heave,hits,thuds,travel,y,task:task.s}
}
const fast=cross(0,16)
assert.deepEqual(fast.hits.map(a=>a[1]),[1,3])
assert(fast.thuds.length===2&&fast.task.life<.99&&fast.roll>.001&&fast.pitch>.001&&fast.heave>.001)
assert(fast.travel>=.02&&fast.travel<=.13&&abs(fast.y)<.0001)
assert(cross(0,4.44).task.life===1)
assert.equal(cross(.782,22).hits.length,0)
const curb=cross(3.1,5,true)
assert.equal(curb.hits.length,4)
assert(abs(curb.y-.086)<.0001)
console.log('Suspension passed per-wheel, curb, damping, safe-speed and clearance checks')
