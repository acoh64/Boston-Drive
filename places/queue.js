import {commuterKit} from '../crowd/prints.js'
import {supporter} from '../crowd/jerseys.js'
import {course} from '../course.js'
import {clamp,random} from '../roads.js'
import {dresser} from '../pedestrians.js'
import {crowd} from '../crowd/render.js'
const {hypot,atan2,sin,PI,max,min}=Math
// Visitors stand in loose pairs, shuffle forward in a wave and step aside
// when someone approaches on foot. Queue moves are tied to service.
export function berryQueue(v){
 const path=course([[6.946,-.506],[6.956,.966],[7.946,.901],[9.139,.553],[9.633,.17],
  [10.679,-.221],[11.853,-.62],[12.88,-.98],[13.661,-1.599],[32.822,-8.19]])
 const n=32,space=.847
 const r=random(39889)
 const people=Array.from({length:n},(_,i)=>{
  const p=dresser(r)
  supporter(p,39889+i,v.plan.x,v.plan.z)
  return {...p,id:i,progress:i,offset:(r()-.5)*.261,yaw:0,bias:0,turn:r()-.5,
   phone:r()<.31,pause:1,phase:r()*PI*2,motion:0,range:0,alpha:1,react:0}
 })
 const paint=crowd(v.group,n,{local:true,name:'Arrow Street · the line',kit:commuterKit})
 const plan=v.plan,g=v.g
 let elapsed=0,served=0,working=false
 function next(){if(working)served++}
 function step(dt,t,d){
  const guest=g.onFoot||g.player
  const user=plan.local(guest?.x??plan.x,guest?.z??plan.z)
  elapsed+=dt
  if(!working&&elapsed>7.7){elapsed-=7.7;served++}
  for(const p of people){
   let target=p.id-served
   if(p.progress<-.88&&target<=-1){
    p.id+=n;target+=n;p.progress=target+.775
   }
   const old=p.progress
   const speed=p.progress+1>0?max(.55,2.615-(p.id-served)*.056):3.28
   p.progress=max(target,p.progress-dt*speed)
   const delta=old-p.progress
   const station=p.progress*space+1.513
   p.phase+=delta*space*4.78/p.scale
   p.motion+=clamp((delta>.00003?1:0)-p.motion,-dt*8,dt*8)
   const side=p.offset+(station>9?.135*sin(p.id*2.711):0)
   const first=path.sample(station,side,.471)
   const close=!v.current&&hypot(first.x-user.a,first.z+user.d)<1.231
   const want=close?(first.z+user.d>0?.277:-.288):0
   p.bias+=clamp(want-p.bias,-.82*dt,.82*dt)
   const curve=(x,z)=>max(0,1-((first.x-x)/1.452)**2)*max(0,z+.68-first.z)
   const dodge=curve(14.43,-2.02)+curve(18.75,-3.74)
   const at=path.sample(station,side+p.bias+dodge,.474)
   const pose=station<2.7||p.motion>.3?0:p.turn*(p.id%5===1?3.35:1.19)
   p.x=at.x;p.z=at.z
   const world=plan.world(p.x,-p.z)
   p.base=max(station<1.65?-.16:-1.44,g.height(world.x,world.z)+.107-plan.y)
   p.yaw=at.yaw+pose
   p.look=close?.62*sin(atan2(user.a-p.x,-user.d-p.z)-p.yaw):-.41*pose+.235*sin(t*1.531+p.id*7.15)
   p.pause=p.motion<.326?1:0
   p.range=hypot(at.x-user.a,at.z+user.d)
   p.alpha=clamp(min((station-.75)*3.2,(path.length-station)*1.371,(69-d)/8),0,1)
  }
  paint(people,g,t)
 }
 return {step,serve:next,get count(){return n},get active(){return working},set active(on){working=on;elapsed=0}}
}
