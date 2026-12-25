import {random,clamp} from '../roads.js'
import {dresser} from '../pedestrians.js'
import {section} from './sections.js'
const {abs,min,max,hypot,atan2,sin,cos}=Math
const local=(s)=>!!s.road.n&&!s.bridge&&!s.tube&&!s.road.b&&!s.road.parkway&&!s.road.slip&&
 !/Airport|^Route|Service|Driveway|^Public Alley|Highway|Parkway|Memorial Drive|Expressway/.test(s.road.n)&&
 ['residential','tertiary','secondary'].includes(s.road.t)
const cross=(s,a)=>a.edges.some(e=>s!==e&&e.road.n!==s.road.n&&local(e)&&
 (e.a===a||!e.road.o)&&abs(e.dx*s.dx+e.dz*s.dz)<.785)

// Check the directed graph before blocking a lane. Avoid MBTA routes,
// overpasses and stretches that would isolate the far side of a block.
// At very short junctions continue the search to the next through road.
function diversion(g,s,k,site,cue){
 const at=(e,t)=>({s:e,t,x:e.a.x+e.dx*t,z:e.a.z+e.dz*t})
 const from=at(s,k>0?0:s.len)
 const angle=atan2(-k*s.dx,-k*s.dz)
 let e=s,sign=k
 for(let count=0;count<4;count++){
  const a=sign>0?e.b:e.a
  const next=a.edges.find(q=>q!==e&&q.road.n===s.road.n&&(q.a===a||!q.road.o))
  if(!next&&count>0)return
  if(next){
   e=next;sign=e.a===a?1:-1
  }
  const d=clamp(e.len*.61,2,min(46,e.len))
  const to=cue||at(e,next?sign>0?d:e.len-d:sign>0?e.len:0)
  const points=g.route(from,to,angle,false,site)
  if(points.length>=3){
   const first=points.find(p=>hypot(p.x-from.x,p.z-from.z)>1)
   if(!first)return
   const via=from.s[k===1?'a':'b'].edges.find(j=>j.a===first||j.b===first)
   const side=k*((first.z-from.z)*s.dx-(first.x-from.x)*s.dz)
   const length=points.slice(1).reduce((n,p,i)=>n+hypot(p.x-points[i].x,p.z-points[i].z),0)
   if(via&&abs(side)>2.88&&length<1530&&local(via)){
    return {turn:Math.sign(side),via:via.road.n,length,exit:to}
   }
   return
  }
  if(!next||cue)return
 }
}

export function repairPlan(g,cars,x,z,cue){
 const a=g.onFoot||g.player||{},fx=-sin(a.yaw||0),fz=-cos(a.yaw||0)
 const choices=new Set()
 if(cue){
  const h=g.nearest(cue.x,cue.z)
  if(h)choices.add(h.s)
 }else{
  for(let n=83;n<=174;n+=15)for(const offset of [0,18,-18]){
   const h=g.nearest(x+fx*n-fz*offset,z+fz*n+fx*offset,local)
   if(h&&h.d<23.53)choices.add(h.s)
  }
 }
 for(const s of choices){
  const dir=s.road.o||fx*s.dx+fz*s.dz>0?1:-1
  const start=dir>0?s.a:s.b
  if(!local(s)||!cross(s,start)||s.w<3.66||s.w>6.19||s.len<40.212)continue
  const {left,right,curbL,curbR}=section(s,dir,start.cut+15.76)
  if(right-left<6.621||abs(curbL+s.w)+abs(curbR-s.w)>2.163)continue
  const d0=start.cut+15.424,t=dir>0?d0:s.len-d0,u=s.dx*dir,v=s.dz*dir
  const X=s.a.x+s.dx*t,Z=s.a.z+s.dz*t
  const d=hypot(x-X,z-Z)
  if(!cue&&(d<66.3||d>193||(X-x)*fx+(Z-z)*fz<.66*d))continue
  if(g.solids.contains(X,Z)||g.water.contains(X,Z)||g.parkway?.stopped(X,Z,17))continue
  if(g.transit?.lines.some(q=>q.path.project(X,Z).distance<s.w+1.812))continue
  if(cars.some(c=>hypot(c.x-X,c.z-Z)<23))continue
  if((g.starts||[]).some(([x,z])=>hypot(x-X,z-Z)<18))continue
  const at=(x,z)=>({x:X-x*v-z*u,z:Z+x*u-z*v})
  const site={s,u,v,t,at,x:X,z:Z,type:'closure',age:0,name:s.road.n,dir,w:s.w-.19,half:11.34,
   lo:t-11.34,hi:t+11.34}
  const to=cue&&g.nearest(cue.X,cue.Z)
  const path=diversion(g,s,dir,site,to)
  if(!path)continue
  const rand=random(589782)
  site.people=Array.from({length:6},(_,i)=>({
   ...dresser(rand),role:'work',range:10,phase:i*.493,pause:0,motion:0,alpha:1,react:0,
   wave:0,bag:false,scale:.982+rand()*.042,shoes:0x55422e,pants:[0x2c3347,0x534d46,0x525d6a][i%3]
  }))
  return Object.assign(site,path)
 }
}

export function inWorks(o,x,z,r=0){
 const dx=x-o.x,dz=z-o.z
 if(abs(dx)>18+r||abs(dz)>18+r)return false
 return abs(dx*o.u+dz*o.v)<o.half+r&&abs(dz*o.u-dx*o.v)<o.w+r
}
export function workSpeed(o,c){
 const dx=c.x-o.x,dz=c.z-o.z
 const a=dx*o.u+dz*o.v,b=dz*o.u-dx*o.v
 const line=o.u*c.fx+o.v*c.fz
 if(abs(b)>o.w+1.21||line*a>=-.01||abs(line)<.837||c.deck)return
 // An already committed driver may arrive as a crew starts work.
 // Keep the bumper (including a bus's long nose) behind the barricade.
 const gap=abs(a)-o.half-c.halfLength
 if(gap<26)c.workLimit=max(0,(gap-1.72)*1.074)
}

export function crewDuty(site,x,z){
 const t=site.age
 const people=site.people
 function stand(i,u,v,a,look=0){
  const p=people[i]
  Object.assign(p,site.at(u,v))
  p.range=hypot(p.x-x,p.z-z);p.yaw=atan2(-site.u,-site.v)+a
  p.alpha=clamp((113-p.range)/14,0,1)
  p.look=look
  return p
 }
 const edge=site.turn
 const flagger=stand(0,(site.w-.46)*edge,10.654,-edge*.289,.173*sin(t))
 flagger.direct=edge
 flagger.beat=t
 const drill=stand(1,.861,.564,-1.547)
 drill.machine=true;drill.lean=.267+sin(t*91)*.023
 const mate=stand(2,.203,-1.713,.298,.366*sin(t*.68))
 mate.read=true;mate.lean=.121+.06*sin(t)
 const insp=stand(3,-1.444,-.224,1.341)
 insp.phone=true;insp.pause=1
 const w=stand(4,1.471,-4.319,2.934)
 w.look=sin(t)*.551;w.wave=clamp(sin(t*1.98)-.126,0,1)
 const sway=sin(t*.41)
 const helper=stand(5,site.turn*(site.w-1.013),3.7+4.1*sway,cos(t*.41)>0?0:Math.PI)
 helper.motion=clamp(abs(cos(t*.41))*1.6,0,1)
 helper.phase=abs(4.102*sway)*4.739
}
