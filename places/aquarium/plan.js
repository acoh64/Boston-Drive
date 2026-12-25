import {floorPlan} from '../space.js'

const {sin,cos,atan2,hypot,PI,min,max,abs,round,ceil}=Math
// +z leads toward the lobby, -z toward Boston Harbor. The city survey
// locates the entrance between the two projecting wings of 58762 and 61335.
export const entrance={x:2075.85,z:-568.45,yaw:-1.3628,y:1.116}
export const tankRadius=6.096,waterLine=7.21
export const inner=6.58,outer=8.98,landing=14.3
export const turns=4*PI,rise=6.57,panes=26,bay=2*PI/panes
export const first=-1.5*bay,last=turns+2.5*bay
export const windowAngle=9*bay
export const height=t=>rise*max(0,min(1,(t-bay)/(turns-2*bay)))
export const around=(r,a,y=0)=>[r*sin(a),y,r*cos(a)]
const level=t=>round(t/PI)||0
// An overlapping half-turn on either side of each level lets movement
// cross the atan2 discontinuity in both directions, even at slow speed.
function unwrap(a,d,i){
 const t=atan2(a,-d)
 return t+2*PI*round((i*PI-t)/(2*PI))
}
const centre=(a,d)=>abs(a)<=1.57&&d<=-8.39&&d>=-landing
const loose=(a,d)=>abs(a)<=13.29&&d>=-18.036&&d<=-landing
const gallery=(a,d)=>centre(a,d)||loose(a,d)
function free(a,d,eye=false,i=0){
 if(!i&&gallery(a,d))return true
 const r=hypot(a,d)
 if(r<inner||r>outer)return false
 const t=unwrap(a,d,i)
 return t>=first+.046&&t<=last-.046
}
function levelAt(a,d,i=0){
 return level(unwrap(a,d,i))
}
const {x,z,y,yaw}=entrance
const q=floorPlan({
 id:'aquarium',name:'New England Aquarium',district:'Waterfront',street:'Central Wharf',
 address:'1 Central Wharf',road:'Old Atlantic Avenue',parking:{x:1986.3,z:-567},
 x:x-46*sin(yaw),z:z-46*cos(yaw),y,yaw,outside:[0,-46],radius:3.67,
 color:'#54e5ed',start:[0,-17.24,0,0],pitch:.103,exit:[0,-17.956,0,-22],
 limits:[-14,14,-19,19],stations:[],longWalk:true,pace:3.48,range:61,
 tag:'Reef photo safari, penguins & the spiral ramp',
 leave:'Exit to Central Wharf',upstairs:'Giant Ocean Tank'
})
function floor(x,z,i=0){
 const {a,d}=q.local(x,z)
 return y+height(unwrap(a,d,i))
}
const point=(a,d,i=0)=>({...q.world(a,d),level:i})
function at(t,r=7.74){
 return point(sin(t)*r,-cos(t)*r,level(t))
}
const stop=(id,name,t)=>({id,name,...at(t,7.32),face:q.world(0,0),icon:'look'})
const menu=[
 {...stop('photo','Reef photo safari',windowAngle),icon:'star'},
 {id:'penguins',name:'African penguins',...point(-5.87,-14.74),face:q.world(-5.87,-11.42),icon:'look'},
 stop('top','Tank overlook',turns+.11),
 {id:'jellies',name:'Sea jellies',...point(8.08,-17.17),face:q.world(8.08,-20),icon:'look'},
 Object.assign(q.door,{level:0})
]
// Visitors on the bridge or ramp first reach its centre line. Arc chords
// stay on the walking surface. Recompute every landing's own level so a
// cancelled tour can be resumed, reversed or left on foot at any point.
function route(from,to){
 const loc=p=>{
  const {a,d}=q.local(p.x,p.z),i=p.level||0
  return {a,d,i,t:unwrap(a,d,i),base:!i&&gallery(a,d),hall:!i&&loose(a,d)}
 }
 const A=loc(from),B=loc(to),path=[]
 if(!free(A.a,A.d,false,A.i)||!free(B.a,B.d,false,B.i))return []
 const lobby=point(0,-15.06)
 if(A.base&&B.base){
  if(A.hall!==B.hall)path.push(lobby)
 }else{
  if(A.hall)path.push(lobby)
  const t=A.base?0:A.t,u=B.base?0:B.t
  const count=max(1,ceil(abs(t-u)/.226))
  for(let k=0;k<=count;k++)path.push(at(t+(u-t)*k/count))
  if(B.hall)path.push(lobby)
 }
 path.push(to)
 return path
}
const between=(a,d)=>hypot(a,d)<9.3
export const plan={...q,menu,floors:true,free,levelAt,route,floor,
 // A close third-person camera would pass through the next flight.
 between}
