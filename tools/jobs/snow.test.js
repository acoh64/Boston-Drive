import * as T from 'three'
import assert from 'node:assert/strict'
import {world,canvas} from '../river/map.js'
import {snowGrid} from '../../jobs/snowGrid.js'
import {snow,inBox} from '../../jobs/snow.js'
import {physics} from '../../sim.js'
import {offset} from '../../jobs/common.js'
import {contact} from '../../impact.js'
import {moveTo} from './driver.js'
import {disposeObject} from '../../raceMarks.js'

const {g}=await world({bands:true}),p=g.player
const {abs,round}=Math
canvas()
g.weather={snow:1,wet:.38}
const roadTests=new Map(),dt=.01
for(let i=0;i<640;i++){
 const seed=(i*5377)%65536,G=snowGrid(g,seed),q=G.bays[G.answer]
 assert.equal(G.bays.filter(b=>b.empty).length,1)
 assert(inBox(q,q)&&inBox({...q,yaw:q.yaw+Math.PI},q))
 assert(!inBox(offset(q,.68),q))
 assert(!inBox({...q,yaw:q.yaw+.19},q))
 for(const v of G.bays){
  const route=g.route(g.nearest(G.start.x,G.start.z,null,true),v.target,G.start.yaw)
  assert(!route.fallback&&route.length>1)
 }
 const key=round(q.x)+','+round(q.z)
 if(!roadTests.has(key))roadTests.set(key,{i:seed,q})
}


// The street grade varies. Use the same steering movements (right lock,
// countersteer, brake) with a shorter or longer burst of reverse.
let checks=0
for(const {i,q} of roadTests.values()){
 let win=false
 for(const br of [1.143,1.09,1.055,1.012,1.17,.99,.96]){
  const job=snow(g,p,i),root=new T.Group(),{s}=job
  g.onImpact=job.impact
  job.begin({root})
  assert.equal(s.trucks.length,8)
  // Wait away from the plow track for a safe window to begin.
  moveTo(g,p,job.start)
  for(let j=0;j<3000&&s.trucks.some(t=>Math.hypot(t.body.x-q.x,t.body.z-q.z)<52);j++)job.step(dt)
  const other=job.grid.bays.find(v=>!v.empty)
  moveTo(g,p,offset(other,-3.8,21))
  job.step(dt);assert(other.visible&&!s.found)
  moveTo(g,p,offset(q,-2.493,6.514))
  for(let j=0;j<548&&!s.done;j++){
   const t=j*dt,inputs={turn:t<1.223?-1:t<2.705?1:0,hand:t>=2.705,brake:t<br}
   assert(!physics(p,inputs,g,dt))
   job.step(dt,inputs)
   if(j%44===0)job.paint()
  }
  disposeObject(root)
  if(s.done==='win'&&!s.bumps&&!s.clips&&s.near){win=true;break}
 }
 assert(win,[i,q.x,q.z].join(','))
 checks++
}
// Check plow blade and body for the full circuit, including the turns.
for(const i of [0,127]){
 const job=snow(g,p,i),root=new T.Group(),{s}=job
 moveTo(g,p,job.start);job.begin({root})
 const obstacles=[...job.grid.cars,...job.grid.savers]
 for(const t of s.trucks.slice(0,2)){
  for(let d=0;d<t.lane.length;d+=.53){
   const a=t.lane.sample(d,0,2.36)
   t.where(a)
   for(const k of [-4,-2,0,2,4])assert(!g.collides(a.x+a.dx*k,a.z+a.dz*k,1.282))
   for(const v of obstacles){
    if(abs(a.x-v.x)>8||abs(a.z-v.z)>8)continue
    assert(!contact(t.scoop,v)&&!contact(t.body,v))
   }
  }
 }
 const v=job.grid.savers[0]
 moveTo(g,p,v);job.step(dt);assert.equal(s.clips,1);assert(s.penalty>=12)
 job.impact({speed:7,kind:'plow'})
 assert.equal(s.plow,1)
 moveTo(g,p,job.start)
 for(let j=0;j<14400&&!s.done;j++)job.step(dt)
 assert.equal(s.done,'loss')
 disposeObject(root)
}
console.log('South Boston · 640 searches · '+checks+' distinct clean reverse parks on snow · plow clearance and timeout verified')
