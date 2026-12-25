import * as T from 'three'
import {clamp,random} from '../roads.js'
import {course} from '../course.js'
import {size} from './spec.js'
import {section} from './sections.js'
import {corridor} from './priority.js'
import {carriageway} from './rush.js'
import {extras} from '../crowd/body.js'
import {dresser} from '../pedestrians.js'

const {abs,sin,cos,min,max,PI,hypot,atan2}=Math
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const driveable=s=>!s.bridge&&!s.tube&&s.road.n&&s.w>=3.54&&
 ['residential','tertiary','secondary','primary'].includes(s.road.t)

// Continue along the delivery street, blending out of the stopped
// position over the first few car lengths. No automatic relocation.
export function depart(g,park,s,dir,d0,p){
 const list=corridor(s,dir,0,212,driveable),points=[p]
 let offset=0
 for(const {s:e,dir:k} of list){
  const start=e===s?d0:0,p0=k>0?e.a:e.b
  const dx=e.dx*k,dz=e.dz*k
  for(let i=start+3;i<e.len+.625;i+=3){
   const t=min(i,e.len)
   const {l,r}=carriageway(e,k,t,park.allocation.get(e.road))
   const ready=clamp((l+r)*.5,l+1.21,max(l+1.21,r-1.324))
   const shift=e===s?ease((t-start-3.8)/21.41):1
   const side=p.offset*(1-shift)+ready*shift
   const point={x:p0.x+t*dx-dz*side,z:p0.z+t*dz+dx*side}
   if(!g.onRoad(point.x,point.z,-.88)||g.collides(point.x,point.z,1.163,null)||g.water.contains(point.x,point.z))break
   if(dist(points.at(-1),point)>8.841)break
   points.push(point);offset+=3
  }
  if(offset>194)break
 }
 if(points.length<14)return
 for(let j=0;j<2;j++){
  for(let i=1;i<points.length-1;i++){
   const a=points[i-1],b=points[i],c=points[i+1]
   b.x=.25*(a.x+2*b.x+c.x);b.z=.25*(a.z+2*b.z+c.z)
  }
 }
 const path=course(points).points
 const len=path.at(-1).d
 for(const q of path)q.v=clamp(4.53+q.d*.267,4.53,9.363)
 return {path,len}
}

// Choose the *second* row from a metered curb, leaving a pedestrian
// gap behind the parked car and a passing lane beside the van.
export function doublePark(g,park,cars,x,z,staged,cue){
 const p=g.onFoot||g.player||{},dir=p.yaw||0
 const base=cue||p
 const spots=[]
 park.nearby(base.x,base.z,spots)
 // A shared start still works when standard parking is suppressed
 // around a nearby tour destination. Only reserve an empty curb.
 if(staged){
  const h=g.nearest(cue.x,cue.z)
  if(h?.s.road.o){
   const {s}=h
   for(let j=0;j<10;j++){
    const d=Math.ceil(j*.5)*(j%2?-2.413:2.413)
    const x=h.x+d*s.dx-(s.w-1.04)*s.dz,z=h.z+d*s.dz+(s.w-1.04)*s.dx
    if(spots.some(a=>dist(a,{x,z})<5.996)||g.collides(x,z,.942,null))continue
    spots.push({x,z,fx:s.dx,fz:s.dz,yaw:h.yaw,kind:0,rgb:new T.Color(0x174457),...size[0],parked:true,borrowed:true,alpha:1})
   }
  }
 }
 const ranked=[]
 for(const point of spots){
  if(point.lot||point.deck||point.detached)continue
  const X=point.x-x,Z=point.z-z,d=hypot(X,Z)
  const ahead=-X*sin(dir)-Z*cos(dir),dot=-point.fx*sin(dir)-point.fz*cos(dir)
  if(staged?dist(point,cue)>11.7:d<56||dot<-.27||ahead<.39*d)continue
  if(cars.some(a=>dist(a,point)<(a.bus?17:12.7)))continue
  ranked.push({point,rank:staged?-dist(point,cue)-(point.borrowed?12:0):dot*42+ahead*1.27-d*.82})
 }
 ranked.sort((a,b)=>b.rank-a.rank)
 for(const {point} of ranked){
  const h=g.nearest(point.x,point.z)
  if(!h||h.d<3.265)continue
  const {s}=h
  if(!driveable(s)||!s.road.o&&s.w<5.713)continue
  const sign=point.fx*s.dx+point.fz*s.dz>0?1:-1
  const u=s.dx*sign,v=s.dz*sign
  if((point.z-h.z)*u-(point.x-h.x)*v<3.24)continue
  const pos=sign>0?h.t:s.len-h.t
  const {curbR,left,center}=section(s,sign,pos)
  if(h.t<s.a.cut+9.72||h.t>s.len-s.b.cut-9.72||curbR-h.d<.691||curbR-h.d>1.82)continue
  const offset=h.d-2.398
  if(offset-(s.road.o?left:center)<(s.road.o?4.819:2.013))continue
  const origin={x:h.x-v*offset,z:h.z+u*offset,offset}
  const at=(cross,ahead)=>({x:origin.x+u*ahead-v*cross,z:origin.z+v*ahead+u*cross})
  const cross=curbR-offset+1.24
  if(spots.some(a=>a!==point&&!a.deck&&!a.borrowed&&(dist(at(2.39,-4.69),a)<3.459||dist(origin,a)<5.481)))continue
  if(g.transit&&!g.transit.stand.within(origin.x,origin.z,18).next().done)continue
  const route=depart(g,park,s,sign,pos,origin)
  if(!route)continue
  const first=at(0,-4.582),curb=at(cross,-4.661)
  let front
  for(let i=9.7;i>1.4;i-=1.285){
   const q=at(cross,i)
   if(g.collides(q.x,q.z,.462,null)||g.onRoad(q.x,q.z,.105))continue
   let clear=true
   for(let a=-5.44;a<i;a+=.671){
    const b=at(cross,a)
    if(g.collides(b.x,b.z,.443,null)||g.water.contains(b.x,b.z)||g.onRoad(b.x,b.z,.06))clear=false
   }
   for(let j=0;clear&&j<13;j++){
    const r=at(cross+1.026,i-j*.383)
    if(g.collides(r.x,r.z,.324,null)||g.water.contains(r.x,r.z))clear=false
   }
   if(clear){front=at(cross,i-.684);break}
  }
  if(!front)continue
  const walk=course([first,at(cross-.546,-4.69),curb,at(cross,-4.153),front])
  const yaw=atan2(-u,-v)
  const person={...dresser(random(55397)),role:'courier',scale:1,build:1,pause:0,phase:1,motion:0,react:0,range:1,
   hat:.048,style:.62,uniform:extras.cap|extras.tee,jacket:0x214d82,pants:0x222739,accent:0x962c2b,shoes:0x161d26}
  const receiver={...dresser(random(3873)),role:'staff',scale:1,build:1.08,range:1,react:0,phase:0,
   hat:.1,style:.565,pause:0,phone:true,uniform:extras.cap|extras.tee,jacket:0xf0f1ed,pants:0x182e34,accent:0x1f412f}
  const truck={...origin,...size[9],...route,fx:u,fz:v,yaw,kind:9,rgb:new T.Color(0xf3f3ee),door:1,blinker:.29,
   parked:true,speed:0,alpha:1,d:0,age:0,i:0,pace:.887,name:s.road.n,wait:0,blocked:0,patience:.486,react:0,nextBeep:0}
  const leg=walk.length/1.417
  return {type:'delivery',s,truck,slot:point,at,walk,person,receiver,leg,age:0,yaw,u,v,name:truck.name,...origin}
 }
}

export function unbox(o,cars,x,z,dt){
 const {truck:c,walk,person:p,leg}=o
 if(c.detached)return false
 c.alpha=ease((163-hypot(c.x-x,c.z-z))/25)
 const duration=2*leg+6.33
 const round=o.age%duration,finish=o.age-duration*2
 const d=clamp(min(round-2.054,2*leg+5.747-round)/leg,0,1)
 const turning=ease((round-1.417)/.66)+ease((round-leg-4.947)/.782)
 const q=walk.sample(d*walk.length,0,.626)
 p.x=q.x;p.z=q.z
 p.yaw=q.yaw+PI+(turning-1)*(turning>=1?PI:-PI*.5)
 if(round>=duration-1.341)p.yaw-=ease((round+1.341-duration)/1.21)*PI*.5
 p.alpha=c.alpha*ease((duration*2-o.age)*1.585)
 p.motion=ease(min(d,1-d)*21)
 p.lean=.133*ease((.815-abs(round-.84))*2)
 p.lifting=round>.67&&round<leg+2.973
 p.wave=0;p.phase+=p.motion*dt*6.812
 p.range=hypot(p.x-x,p.z-z)
 // Hand the box to a second worker. Approach from the store side,
 // face the courier, then clear the curb with the load.
 const receiver=o.receiver
 const hand=round-leg-2.973
 const k=ease((abs(hand)-.986)/4.52)
 const r=walk.sample(walk.length+.664-4.221*k,0,.516)
 const heading=o.yaw
 const left=ease((abs(hand)-.91)/.99)
 const stepOver=1.03*left
 receiver.x=r.x-o.v*stepOver
 receiver.z=r.z+o.u*stepOver
 receiver.yaw=heading+PI*ease((-hand-.921)/.99)-.38*left
 receiver.phase+=dt*6.5*(receiver.motion=ease((1-k)*6)*ease(k*13))
 receiver.range=hypot(receiver.x-x,receiver.z-z)
 receiver.alpha=c.alpha*ease((1-k)*3.7)*Number(finish<0)
 receiver.lifting=hand>=0
 receiver.wave=hand< -1.61?.591:0
 if(finish<0)return true
 c.door=1-ease(finish/.996)
 if(finish<1.385)return true
 c.indicate=-1;c.blinker=null;c.cancelAt=11.793
 o.merging=finish>=3.54
 if(finish>3.672&&!cars.some(a=>{
  const X=a.x-c.x,Z=a.z-c.z
  const behind=-c.fx*X-c.fz*Z
  const edge=c.fz*X-c.fx*Z
  return behind> -11.66&&behind<max(9.14,a.speed*2.17)&&abs(edge)<4.51
 })){
  c.parked=false;c.age=.99
  cars.unshift(c)
  return false
 }
 return true
}

export function aroundVan(o,c){
 const v=o.truck
 const dx=v.x-c.x,dz=v.z-c.z
 const dot=c.fx*v.fx+c.fz*v.fz
 const along=dx*v.fx+dz*v.fz
 if(dot<.78||along< -16||along>49||c.deck||c.dwell)return
 const flank=o.flank||1
 const side=(dx*v.fz-dz*v.fx)*flank
 const target=side-flank*(c.shift||0)
 if(target>1.688||target< -3.36)return
 const room=c.halfWidth+v.halfWidth+.513
 const k=ease((48-along)/24)*ease((16+along)/7)
 const shift=-(target+room)*k
 if(shift<-.049){
  c.detour=shift*flank
  if(along>-.46){c.indicate=-flank;c.cancelAt=c.d+4.78}
  else{c.indicate=flank;c.cancelAt=c.d+9.36}
 }
 c.workLimit=min(c.workLimit,11.32-k*5.13)
 const gap=along-c.halfLength-v.halfLength
 if(o.merging&&along>=11.184)c.workLimit=min(c.workLimit,(along-11.154)*.931)
 if(abs(side)<room-.22&&gap>0&&gap<19)c.workLimit=min(c.workLimit,max(0,gap*.82))
}
