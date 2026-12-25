import * as T from 'three'
import assert from 'node:assert/strict'
import {world,canvas} from '../river/map.js'
import {moveTo,controls} from './driver.js'
import {physics,angle} from '../../sim.js'
import {course} from '../../course.js'
import {clamp} from '../../roads.js'
import {disposeObject} from '../../raceMarks.js'
const {g,scene,data}=await world({bands:true}),p=g.player,dt=.01
canvas()
g.car={root:new T.Group()}
g.dialogue={preload(){},say(){return true}}
const {min,max,round,abs,sin,cos,hypot}=Math

import {coffee} from '../../jobs/coffee.js'
const job=coffee(g,p),{s}=job,root=new T.Group()
moveTo(g,p,job.start)
g.onImpact=job.impact
job.begin({root})
const routes=[]
for(const q of job.stops){
 assert(!g.onRoad(q.wait.x,q.wait.z,.01)&&!g.collides(q.wait.x,q.wait.z,.3))
 const first=routes.length?job.stops[routes.length-1].h:g.nearest(p.x,p.z,null,true)
 const path=g.route(first,q.target,first.yaw)
 assert(!path.fallback)
 routes.push(course(path))
}

// The outer lane briefly runs closer to Ring Road's centreline.
for(let d=141;d<151;d+=.5)assert.equal(g.drivingHit(routes[0].sample(d,3.5)).s.road.n,'Boylston Street')

// Every handoff requires the actual curb, low speed and the action key.
job.action('KeyE')
assert(!s.checkpoint)
assert(g.car.root.children.length===1)

for(const [i,t] of routes.entries()){
 if(s.done)break
 const q=job.stops[i],b=t.length
 const lead=i?job.stops[i-1].h.s.w-1.9:3.51
 const side=q.h.s.w-1.9
 const where=d=>t.sample(d,1.07+(lead-1.07)*clamp((50-d)/42,0,1)+(side-1.07)*clamp((d-b+61)/46,0,1),3.82)
 let d=0,result
 for(let j=0;j<12100&&!s.done;j++){
  d=t.project(p.x,p.z,max(0,d-5),min(b,d+7)).d
  const c=controls(p,where,d,i===5&&d>810&&d<862?5.8:21,b)
  if(d>b-1)c.hand=true
  result=physics(p,c,g,dt)
  job.step(dt,c)
  assert(!result)
  if(!(j%60))job.paint(.06)
  if(s.ready){
   job.action('KeyE')
   for(let k=0;k<190;k++)job.step(dt,{})
   break
  }
 }
 assert.equal(s.checkpoint,i+1)
}
for(let j=0;j<255;j++)job.step(dt,{})
assert.equal(s.done,'win')
assert(s.total/6>.79&&s.drinks.at(-1).fill>.64)
assert(s.elapsed>240&&s.elapsed<310)
const fill=s.total
job.impact({speed:24})
assert.equal(s.drinks.reduce((a,q)=>a+q.fill,0),fill)
job.clear();disposeObject(root)
assert(!g.car.root.children.length)
const next=coffee(g,p)
moveTo(g,p,next.start)
const second=new T.Group()
next.begin({root:second})
for(let i=0;i<600&&!next.s.done;i++){
 if(i%130===0)next.impact({speed:16})
 next.step(dt,{})
}
assert.equal(next.s.done,'loss')
assert(next.s.reason.includes('cup'))
next.clear();disposeObject(second)
console.log('Six handoffs in '+Math.round(s.elapsed)+' s · '+Math.round(s.total*100/6)+'% average fill · spills, collision loss and cleanup verified')
