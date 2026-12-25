import {floorPlan} from './space.js'
import {clamp} from '../roads.js'
import {finish as M} from './fitout.js'
import * as T from 'three'

// One straight stair, shared between two independent furniture plans.
// Run can be negative for a flight that climbs toward the street.
export function duplex(spec,lower,upper,flight){
 const {x,d,run,rise,span=.527}=flight
 const end=d+run,sign=Math.sign(run)
 const {abs,min,max}=Math
 const progress=z=>(z-d)/run
 const between=(a,z)=>abs(a-x)<=span&&progress(z)>=0&&progress(z)<=1
 const base=[x,d-sign*.18],landing=[x,end+sign*.18]
 // A closed end at each floor prevents cutting across the top and bottom.
 const left=[x-span-.52,x-span,min(d,end)-.044,max(d,end)+.044]
 const right=[x+span,x+span+.52,left[2],left[3]]
 const floors=[lower,upper].map((q,i)=>{
  const a=i?d:end,b=a+(i?-1:1)*sign*24
  const stop=[x-span-.52,x+span+.52,min(a,b)+(b<a?0:.165),max(a,b)-(b<a?.165:0)]
  const ret=floorPlan({...spec,...q,fixtures:[...q.fixtures,left,right,stop],via:[...q.via||[],i?landing:base,[x,(d+end)*.5]]})
  for(const s of ret.menu)s.level=i
  return ret
 })
 const down=floors[0],up=floors[1]
 const menu=[...down.menu.slice(0,-1),...up.menu.slice(0,-1),down.door]
 const waypoint=(a,b,l)=>({...down.world(a,b),level:l})
 const gates=[waypoint(...base,0),waypoint(...landing,1)]
 const floor=(X,Z,level=0)=>{
  const {a,d:z}=down.local(X,Z)
  return spec.y+(between(a,z)?rise*clamp(progress(z),0,1):level*rise)
 }
 function levelAt(a,z,old=0){
  if(between(a,z))return progress(z)<.5?0:1
  return old
 }
 function route(from,to){
  const i=from.level||0,j=to.level||0
  if(i===j)return floors[i].route(from,to).map(p=>p.level==null?{...p,level:i}:p)
  const start=floors[i].route(from,gates[i]),next=floors[j].route(gates[j],to)
  if(!start.length||!next.length)return []
  return [...start.map(p=>({...p,level:i})),gates[j],...next.map(p=>p===to?p:{...p,level:j})]
 }
 return {...down,menu,flight,floors,floor,levelAt,between,route,
  free:(a,z,eye=false,i=0)=>floors[i].free(a,z,eye),above:rise}
}

export function upperStory(v,rise=v.plan.above){
 const shell=new T.Group()
 shell.position.y=rise;v.group.add(shell)
 const upper=Object.create(v)
 Object.assign(upper,{group:shell,plan:{...v.plan,y:v.plan.y+rise}})
 return upper
}

// Leave room for a person on every step. Upper deck and downstairs
// ceiling must both use this opening rather than painting over the void.
export function slab(f,[L,R,F,B],y,h,c,t,flight,margin=.249){
 const {x,d,span,run}=flight
 const a=x-span-margin,b=x+span+margin
 const z=Math.min(d,d+run)-.029,w=Math.max(d,d+run)+.029
 function face(l,r,p,q){
  if(r-l>.001&&q-p>.001)f.block((l+r)/2,y,-(p+q)/2,r-l,h,q-p,c,t)
 }
 face(L,a,F,B);face(b,R,F,B);face(a,b,F,z);face(a,b,w,B)
}

export function staircase(K,flight,{color=0x85472b,edge=0xb69862,iron=0x28222a,cap=0x4b2319,wall=0xe6c689,solid=0}={}){
 const {f}=K,{x,d,span,run,rise}=flight
 const n=Math.round(rise/.175),h=rise/n,tread=run/n,sign=Math.sign(run),w=span+.236
 for(let i=0;i<n;i++){
  const y=i*h,z=-d-(i+.5)*tread
  f.block(x,0,z,w*2,y+h-.023,Math.abs(tread)+.001,color,M.oak)
  f.block(x,y+h-.023,z+sign*.008,w*2,.025,Math.abs(tread)+.017,color,M.oak)
  f.block(x,y+h-.011,z+tread*.479,w*2,.014,.048,edge,M.steel)
  for(const s of [-1,1])if(s!==solid&&i%2===0){
   const a=x+s*(w-.026)
   for(let j=0;j<3;j++)f.block(a,y+h,z-j*tread/1.5,.023,.912+h*j/1.5,.024,iron)
  }
 }
 for(const s of [-1,1]){
  const a=x+s*(w-.026)
  const z=-d-tread*.5,Z=-d-run
  if(s===solid)f.block(a+s*.063,-.088,(z+Z)/2,.112,rise+2.706,Math.abs(run)+.64,wall)
  for(let j=0;j<=2;j++){
   const r=j===0?.033:.017,c=j===0?cap:iron
   const y=[.928,.864,.126][j],A=a-(s===solid?s*.083:0)
   f.beam([A,y+h,z],[A,rise+y,Z],r,c,10)
   f.beam([A,y+h,z],[A,y+h,-d+sign*.167],r,c,9)
   f.beam([A,rise+y,Z],[A,rise+y,Z-.214*sign],r,c,9)
  }
  for(const i of [0,1]){
   const y=i*rise,A=a-(solid===s?s*.083:0)
   f.block(A,y-.084,i?Z-.18*sign:-d+sign*.123,.085,1.065,.085,cap,M.oakZ)
  }
 }
}
