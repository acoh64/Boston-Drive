import assert from 'node:assert/strict'
import * as T from 'three'
import {walking} from '../walking.js'
import {pubRound} from '../pubGames.js'
import {angle,physics} from '../sim.js'
import {car,flat} from '../dynamics/trials.js'
import {chaseFollow} from '../chaseFollow.js'

const rates=[120,60,30,20,10]
const near=(a,b,tolerance=1e-10)=>assert(Math.abs(a-b)<tolerance,a+' differs from '+b)
const noop=()=>{}
// Exercise the actual movement, collision checks and camera on flat ground.
// Only the HUD elements and avatar's canvas texture need browser stand-ins.
const context=new Proxy({},{get:()=>noop})
const element=()=>({style:{},dataset:{},setAttribute:noop,append:noop,
 classList:{add:noop,toggle:noop},getContext:()=>context})
const nodes={}
globalThis.document={body:element(),getElementById:id=>nodes[id]??=element(),createElement:element}
const g={height:()=>0,nearest:noop,city:()=>'',inBounds:()=>true}
const keys=new Set(),cam=new T.PerspectiveCamera()
const person=walking(T,new T.Scene(),g,{x:50,z:50,yaw:0},keys,noop,noop)

// Turn left across the yaw wrap, then right. Sample positions every 100 ms
// so an error in the first turn cannot be hidden by the return turn.
function route(hz,sprint,wall=Infinity){
 let x=0,z=0,yaw=2,priorX=0,priorZ=0
 const dt=1/hz,rate=sprint?5.22:2.28,path=[]
 g.collides=(_,z)=>z>wall
 g.walkLevel=p=>{
  assert(p.z<=wall&&Math.hypot(p.x-priorX,p.z-priorZ)<=.04800001)
  priorX=p.x;priorZ=p.z
 }
 person.startAt({x,z,yaw})
 keys.clear();keys.add('KeyW')
 if(sprint)keys.add('ShiftLeft')
 for(let i=0;i<hz*2;i++){
  const turn=i<hz?1:-1
  keys.delete(turn===1?'ArrowRight':'ArrowLeft')
  keys.add(turn===1?'ArrowLeft':'ArrowRight')
  person.pose(cam,(i+1)*1000/hz,dt)
  yaw=angle(yaw+turn*dt*2.29)
  near(person.yaw,yaw)
  if(hz>=60&&!Number.isFinite(wall)){
   // The original full-speed controller uses the final heading.
   x-=Math.sin(yaw)*rate*dt;z-=Math.cos(yaw)*rate*dt
   near(person.position.x,x);near(person.position.z,z)
  }
  if((i+1)%(hz/10)===0)path.push({...person.position})
 }
 return path
}
let drift=0
for(const sprint of [true,false]){
 const reference=route(60,sprint)
 for(const hz of rates){
  const path=route(hz,sprint)
  if(hz<60)path.forEach(({x,z},i)=>{
   drift=Math.max(drift,Math.hypot(x-reference[i].x,z-reference[i].z))
  })
  near(route(hz,sprint,2.35).at(-1).z,2.35,.0481)
 }
}
assert(drift<.006,'Walking drift '+drift+' m')

// Compare camera lag on real Highlander steering and countersteering steps.
const commands=[[1,{gas:true}],[1,{gas:true,turn:1}],[.4,{gas:true,turn:-.65}],[.6,{}]]
function chase(hz,snow){
 const p=car(12),ground={...flat,weather:{snow}},dt=1/hz,lag=[]
 let follow=p.yaw=3,i=0
 for(const [seconds,controls] of commands)for(let j=0;j<seconds*hz;j++){
  const prior=p.yaw
  physics(p,controls,ground,dt)
  const next=chaseFollow(follow,p.yaw,dt,prior)
  if(hz>=60)assert.equal(next,follow+angle(p.yaw-follow)*(1-Math.exp(-dt*8.7)))
  follow=next
  if(++i%(hz/10)===0)lag.push(angle(p.yaw-follow))
 }
 return lag
}
for(const snow of [0,1]){
 const reference=chase(60,snow)
 for(const hz of rates)chase(hz,snow).forEach((lag,i)=>{
  if(hz<60)near(lag,reference[i],.001)
 })
}
assert.equal(chaseFollow(1,2,0,1.9),1)
assert.equal(chaseFollow(1,2,.1,-2),chaseFollow(1,2,.1))
// During a constant-rate turn, changing cadence must not tug the camera.
const steadyLag=(1/60)/Math.expm1(8.7/60)
let yaw=3.12,follow=yaw-steadyLag
for(let i=0;i<50;i++)for(const hz of [60,30,20,10]){
 const prior=yaw
 yaw=angle(yaw+1/hz)
 follow=chaseFollow(follow,yaw,1/hz,prior)
 near(angle(yaw-follow),steadyLag)
}

for(const hz of rates){
 for(const id of ['darts','hoops','golf','punch','foosball']){
  const round=pubRound(id)
  for(let frame=0;frame<4*hz;frame++)round.tick(1/hz,0,1)
  near(round.g.time,4)
  round.tick(-1);round.tick(8)
  near(round.g.time,4.1)
 }
 const hoops=pubRound('hoops')
 hoops.down()
 for(let i=0;i<hz/2;i++)hoops.tick(1/hz)
 hoops.up()
 for(let i=0;i<hz;i++)hoops.tick(1/hz)
 assert.equal(hoops.g.score,2)
 assert.equal(hoops.g.turn,1)
}
// Ending halfway through a 100 ms frame must suppress the second tick.
const finish=pubRound('darts')
finish.g.finish('Final score')
for(let i=0;i<11;i++)finish.tick(.1)
assert(!finish.g.over)
finish.tick(.1);finish.tick(.1)
assert(finish.g.over);near(finish.g.time,1.15)
console.log('Motion · 10–120 Hz, peak walking drift '+(drift*1000).toFixed(2)+' mm, dry and snowy chase turns, five pub games')
