import {forkCenter} from '../../artery.js'

import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas,world} from '../river/map.js'
import {course} from '../../course.js'
import {physics,angle} from '../../sim.js'
import {clamp} from '../../roads.js'
import {addTunnels} from '../../tunnel.js'
import {dig} from '../../jobs/dig.js'
import {smooth} from '../../waterPhysics.js'
import {disposeObject}from '../../raceMarks.js'
import {passages} from '../../passage.js'

const {scene,g,mat,data}=await world({bands:true}),p=g.player,roads=data.roads
const {abs,round,atan2,max}=Math
const rpath=i=>course(roads[i].p)
canvas()
const levels=passages(g)
addTunnels(scene,g,levels,mat)
const w={north:12809,south:9923},v={north:9918,south:10904,n17:11948,n18:9483,s17:11840,s16A:10398,s16B:12334}
for(const t of Object.values(g.artery)){
 const m=t.main||t,T=m.track,C=t.track,ent=rpath(w[m.id]),exit=rpath(v[t.id])
 const split=t.fork||T.length,L=split+(t.main?C.length:0)
 const line=d=>d<0?ent.sample(ent.length+d):d>L?exit.sample(d-L):d>split?C.sample(d-split,0,9):T.sample(d,t.main?forkCenter*clamp((d-split+167)/131,0,1):0,9)
 const a=line(-12),z=line(L+5)
 const route=g.route(g.nearest(a.x,a.z,s=>s.road===roads[w[m.id]],true),g.nearest(z.x,z.z,s=>s.road===roads[v[t.id]],true),a.yaw)
 assert(!route.fallback&&route.length>10)
 for(const k of [1,-1]){
  const path=[],hits=[],stays=[]
  let y
  g.under=g.over=null
  for(let i=0;i<L+26;i+=.385){
   const d=k===1?i-13:L-i+13
   const q=line(d),x=q.x,z=q.z
   const last=g.under
   g.driveLevel(q)
   if(last!==g.under)path.push([round(d),g.under?.id||'street'])
   if([0,-1.36,1.36].some(v=>g.collides(x+v*q.dx,z+v*q.dz,.94)))hits.push(round(d))
   const h=g.driveHeight(x,z)
   if(last===g.under&&abs(h-y)>.32)stays.push(round(d))
   y=h
  }
  assert.deepEqual(hits,[]);assert.deepEqual(stays,[])
  const order=[m.id,...(t.main?[t.id]:[])]
  assert.deepEqual(path.map(q=>q[1]),[...(k===1?order:order.reverse()),'street'])
 }
}

const move=at=>{
 Object.assign(p,at,{v:0,slip:0,steer:0,steering:0,brake:false,roll:0,pitch:0,spin:0,yawSpeed:0,dist:0,wheel:0,delay:0})
 levels.choose(at.tube||null);g.locateDeck(p)
}
const dt=.01
for(const seed of [0,1,2,3,4,5,6,7,62,25]){
 const job=dig(g,p,seed),root=new T.Group(),{s}=job
 move(job.start)
 job.begin({root,switchStage:move})

 for(let i=0;i<309/dt&&!s.done;i++){
  const {a,d}=s,through=a.through
  const q=d<0?a.bridge.sample(a.bridge.length+d,0,8):s.ramp?a.t.track.sample(d-a.fork,0,8):a.T.sample(d,0,8)
  const steer=dd=>{
   let x=0
   if(dd<0)return a.bridge.sample(a.bridge.length+dd,-1.81,8)
   for(const o of a.sites){
    const dx=dd-o.d
    if(dx>=-123&&dx<=120){
     x-=o.side*3.35*smooth(-123,-39,dx)*(1-smooth(o.length+4,120,dx))
    }
   }
   if(through)return a.T.sample(dd,x,8)
   if(dd>=a.fork)return a.t.track.sample(dd-a.fork,0,6)
   return a.T.sample(dd,x+10.61*smooth(a.fork-168,a.fork-27,dd),8)
  }
  const aim=steer(d+clamp(abs(p.v)*.812,6.4,17.47))
  const y=angle(atan2(p.x-aim.x,p.z-aim.z)-p.yaw)-.094*p.yawSpeed
  const curve=max(...[10,20,32,50].map(t=>abs(angle(steer(d+t).yaw-q.yaw))*Math.exp(-t*.018)))
  const speed=curve>.354?11:curve>.169?15.5:24
  const c={turn:clamp(y*4.3,-1,1),gas:p.v<speed,brake:p.v>speed+.88,hand:false}
  if(!s.paused){
   const result=physics(p,c,g,dt)
   assert(!result,'blocked on '+a.t.id+' at '+d)
  }
  job.step(dt,c)
  if(i%7===0)job.paint()
 }
 assert.equal(s.done,'win');assert.equal(s.clean,s.total);assert.equal(s.misses,0)
 assert.equal(s.checkpoint,3);assert.equal(job.info().progress,1)
 disposeObject(root)
}
const job=dig(g,p,0),{s}=job,root=new T.Group()
move(job.start)
job.begin({root,switchStage:move})
move({...s.a.T.sample(89,4),tube:s.a.m})
job.step(.01);assert.equal(s.penalty,6)
move({...s.a.T.sample(380),tube:s.a.m})
job.step(.01);assert.equal(s.penalty,16);assert.equal(s.misses,1)
for(let j=0;j<180;j++)job.step(.01)
assert.equal(s.checkpoint,0);assert(!s.paused);assert(s.left>200)
disposeObject(root)
console.log('The Big Dig passed • 14 portal traces, 30 routes and missed-turn recovery')
