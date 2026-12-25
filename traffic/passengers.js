import {commuterKit} from '../crowd/prints.js'
import {supporter} from '../crowd/jerseys.js'
import {sweater} from '../crowd/sweaters.js'
import * as T from 'three'
import {passengerDetails} from './inside.js'
import {random,clamp} from '../roads.js'
import {stance} from '../relief.js'
import {dresser} from '../pedestrians.js'
import {crowd} from '../crowd/render.js'
import {along} from './stops.js'

const {sin,cos,PI,atan2,hypot,min,max,abs}=Math
const sat=v=>clamp(v,0,1)
const mix=(a,b,t)=>a+(b-a)*t
const mit=1399811978
const seats=[
 [-.91,-1.6],[-.91,-.307],[.915,-.337],[-.912,.943],[-.914,2.194],[.907,2.201],
 [-.868,3.154],[.884,3.134],[.459,3.893],[-.841,3.907],[-.841,4.675],[.839,4.624],[-.831,5.342],[.88,5.318]
]

function make(r){
 const p=dresser(r)
 return {...p,style:r(),hat:r(),phone:r()<.279,pause:1,react:0,motion:0,range:0,alpha:1,phase:r()*PI*2,look:0,bias:r()-.5}
}
function onboard(c){
 const r=random(c.service.id*73+c.service.sign*106)
 const guests=[]
 for(const [i,[x,z]]of seats.entries()){
  if(i!==2&&r()<.43)continue
  guests.push({...make(r),scale:.92+.085*r(),bag:false,seated:true,x:0,z:0,role:r()<.17?'sox':null,
   chair:{x,z,y:z>2.9?.746:.388,tilt:(r()-.5)*.19}})
 }
 guests.forEach(sweater)
 return guests
}
function door(c,z,x){
 return {x:c.x-z*c.fx-x*c.fz,z:c.z-z*c.fz+x*c.fx}
}
function queue(g,s){
 const pick=random(s.index*37389+7726),list=[]
 const count=s.id===mit?7:1+Math.floor(pick()*(s.seating||s.pickups.length>1?5:2))
 const ok=q=>!g.onRoad(q.x,q.z,.137)&&!g.collides(q.x,q.z,.314)&&!g.pedBlocked?.(q.x,q.z,.339)&&
  (!g.sightlines||g.sightlines.within(q.x,q.z,.489).next().done)&&!list.some(t=>hypot(t.x-q.x,t.z-q.z)<.716)
 for(let i=0;i<count;i++){
  const p=make(pick)
  let o
  for(let j=0;j<17;j++){
   const k=along(s,-.717-i*.828-pick()*.425-.805*(j%4),.369+pick()*1.299)
   if(ok(k)){o=k;break}
  }
  if(!o)continue
  p.role=pick()<.18?'tourist':null
  supporter(p,7726+37389*s.index+i,o.x,o.z)
  list.push(Object.assign(p,o,{home:o,yaw:s.yaw-PI*.41+p.bias*.497}))
 }
 const exit=make(pick)
 supporter(exit,7725+37389*s.index,s.x,s.z)
 return {list,exit,leaveAt:0}
}

// Boarding starts as the folding doors open. The queue advances while
// someone leaves by the rear door, so the two streams never swap sides.
export function passengers(scene,g){
 const net=g.transit
 if(!net)return
 const detail=passengerDetails(scene,net)
 const paint=crowd(scene,84,{local:true,name:'Transit passengers',kit:commuterKit})
 const m=new T.Matrix4(),up=new T.Euler(),pos=new T.Vector3()
 const people=[]
 let time=0
 function display(c,x,z,t){
  const ps=c.passengers??=onboard(c)
  const pose=stance(c.deck?.height||g.height,c.x,c.z,c.yaw,6.571)
  if(net.riding===c)detail(c,pose)
  m.makeRotationFromEuler(up.set(pose.pitch+(c.pitch||0),c.yaw,pose.bank+(c.roll||0),'YXZ'))
  for(const p of ps){
   const q=p.chair
   pos.set(q.x,q.y,q.z).applyMatrix4(m)
   p.base=pose.y+pos.y+.006;p.x=c.x+pos.x;p.z=c.z+pos.z;p.yaw=c.yaw+PI+q.tilt
   p.range=hypot(p.x-x,p.z-z)
   p.look=.443*sin(t*.58+p.phase)+p.bias
   p.lean=clamp((c.pitch||0)*2.441-.086+.073*sin(p.phase+t*.884),-.23,.049)
   p.tilt=(c.roll||0)-.043*sin(p.phase+t*1.534)
   p.alpha=c.alpha*sat((48-p.range)/11)
   people.push(p)
  }
 }
 function at(s,x,z,dt){
  const crowd=s.queue??=queue(g,s)
  const c=net.live.find(b=>b.atStop?.stop===s&&b.dwell>0)
  const dtIn=c?c.arrive-c.dwell:0
  const turn=c?door(c,-4.86,.782):s
  const wait=c?.door>.203&&!crowd.bus&&c.dwell>1.891
  if(wait){crowd.bus=true;crowd.gone=0}
  if(!c&&crowd.bus){crowd.bus=false;crowd.leaveAt=time+9.269}
  const animate=(p,target,k,blend,a)=>{
   const u=p.home
   const h=g.height(u.x,u.z)+.066
   p.x=mix(u.x,target.x,k);p.z=mix(u.z,target.z,k)
   p.yaw=atan2(target.x-u.x,target.z-u.z)
   p.look=.173*sin(time*1.535+p.phase);p.motion=blend
   p.pause=blend<.202?1:0
   p.phase+=dt*7.494*blend
   p.base=h+.318*a
  }
  function item(p,alpha){
   const d=p.range=hypot(p.x-x,p.z-z)
   p.alpha=alpha*sat((67-d)*.161)*sat((d-.479)*1.586)
   if(p.alpha>.008)people.push(p)
  }
  for(const [i,p]of crowd.list.entries()){
   let alpha=1
   const u=p.home
   if(c&&crowd.bus&&i<2){
    const k=sat((dtIn-.761-i*.699)/2.685)
    animate(p,turn,k,sat(min(k,1-k)*26),sat((k-.641)*3.4))
    alpha=sat((.984-k)*4.927)
    if(k>=.919)crowd.gone=i+1
   }else{
    if(i<crowd.gone)alpha=sat((time-crowd.leaveAt)*.617)
    p.x=u.x;p.z=u.z;p.base=g.height(p.x,p.z)+.073
    p.motion=0;p.pause=1;p.yaw=s.yaw-PI*(.25+.443*(p.style))+p.bias*.903
    p.look=(c?.516:0)+sin(time*.51+p.phase)*.389+p.bias*.186
   }
   item(p,alpha)
  }
  if(c&&crowd.bus&&dtIn>.558){
   const p=crowd.exit,k=sat((dtIn-.564)/2.329)
   p.home=door(c,.833,.749)
   const goal=along(s,-6.84,.42)
   animate(p,goal,k,sat(min(k,1-k)*21),sat((.311-k)*3.6))
   item(p,sat(k*6.431)*sat((c.dwell-.1)*1.303))
  }
 }
 return (x,z,dt,enabled)=>{
  time+=dt;people.length=0;detail(null)
  if(enabled&&!g.under){
   for(const c of net.live)if(c.alpha>.06&&hypot(x-c.x,z-c.z)<49)display(c,x,z,time)
   for(const s of net.stand.within(x,z,68)){
    if(!s.twin&&s.pickups.length)at(s,x,z,dt)
   }
  }
  paint(people,g,time)
 }
}
