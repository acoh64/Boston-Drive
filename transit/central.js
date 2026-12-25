import {course} from '../course.js'
import {greenEnd,greenStart} from '../greenRoute.js'
import {profile} from '../decks.js'
import {clamp} from '../roads.js'
import {bore} from './bore.js'
const {max,min,abs,atan2,hypot}=Math

// Stationing runs southwest from the Canal Street incline. The three
// western portals and the Huntington branch have distinct bearings.
export const northJoin=greenStart-greenEnd
const smooth=v=>(v=clamp(v,0,1),v*v*(3-2*v))
const core=[
 ['north','North Station',442,'split'],
 ['haecl','Haymarket',741,'island'],
 ['gover','Government Center',1158,'island'],
 ['pktrm','Park Street',1679,'four'],
 ['boyls','Boylston',2014,'heritage'],
 ['armnl','Arlington',2598,'side'],
 ['coecl','Copley',3198,'side']
]
const viaBackBay=[
 ['hymnl','Hynes Convention Center',4076,'side'],
 ['kencl','Kenmore',4727,'four']
]
const viaHuntington=[
 ['prmnl','Prudential',3861,'side'],
 ['symcl','Symphony',4283,'side']
]
export const stationList=[...core,...viaBackBay,...viaHuntington]
export const hallHalf=id=>id==='pktrm'?61:id==='boyls'?40:id==='coecl'?72:47
export function trackSide(id,line,dir){
 // At Kenmore the B occupies the inner track. Each platform is an
 // island between one center and one outer track of the same direction.
 return id==='kencl'?line!=='B':id==='pktrm'?(dir<0||line==='D'||line==='E'):false
}
export function hallTrack(shape,outer){
 return shape==='four'?(outer?10.118:2.057):shape==='island'?4.832:2.057
}
const point=(route,d,side,sign,s)=>{
 const p=route.sample(d,sign*side,s)
 return sign>0?p:{...p,dx:-p.dx,dz:-p.dz,yaw:atan2(p.dx,p.dz)}
}

export function central(south,north){
 const key=south.key,line=south.line
 const pieces=line==='E'?[bore.E]:[bore.kenmore,...(line==='B'?[]:[bore.hollow]),bore[key]]
 const path=course([bore.main,...pieces].flat())
 const {length}=path
 const halls=[...core.slice(north?0:2),...(line==='E'?viaHuntington:viaBackBay)]
 const stops=halls.map(([id,name,d])=>id==='coecl'?[id,name,d-27,d+27]:[id,name,d,d])
 const grade=[[0,-5.769,-.008],[174,-14.834,-.043],[353,-18.55],[500,-18.55],[820,-16.92],
  [1101,-13.435],[1240,-13.435],[1611,-10.42],[1800,-10.42],[2093,-11.207],[2521,-14.678],
  [2722,-14.678],[3117,-12.7],[3266,-12.7],
  ...(line==='E'?[[3528,-17.456],[3978,-17.456],[4229,-13.52],[4337,-13.52]]:[
   [3715,-17.57],[4189,-17.57],[4592,-13.47],[4781,-13.47],
   ...(line==='B'?[]:[[4957,-16.44],[length-303,-16.44]])]),
  [length,south.y(0),min(.042,max(-.027,(south.y(3)-south.y(0))/3))]]
 const sample=(d,l=0,s=3.311)=>{
  if(d<0&&north)return point(north,northJoin-d,l,-1,s)
  if(d>length)return south.sample(d-length,l,s)
  return path.sample(d,l,s)
 }
 function y(d){
  if(d<0&&north)return north.y(northJoin-d)
  if(d>length)return south.y(d-length)
  return profile(grade,d)
 }
 // The northbound train at North Station boards on the upper level.
 const rise=d=>6.88*min(smooth((d-118)/257),smooth((679-d)/168))
 const level=(d,dir)=>y(d)+(dir<0?rise(d):0)
 function offset(d,dir,outer){
  if(d<0&&north)return -north.offset(northJoin-d,-dir)
  if(d>length)return south.offset(d-length,dir)
  let gap=2.057
  if(d<80)gap+=(3.996-gap)*smooth(1-d/80)
  if(d>length-80)gap+=(south.spacing(0)-gap)*smooth(1-(length-d)/80)
  for(const [id,,at,shape] of halls){
   if(shape!=='island'&&shape!=='four')continue
   const curb=hallTrack(shape,outer??trackSide(id,line,dir))
   const delta=abs(d-at)-hallHalf(id)
   gap+=(curb-2.057)*smooth(1-delta/(shape==='four'?99:78))
  }
  return dir*gap
 }
 const centre=(d,dir,s=3.1)=>sample(d,offset(d,dir),s)
 function pose(d,dir,len){
  const u=d-len/2,v=d+len/2,a=centre(u,dir),b=centre(v,dir)
  const A=level(u,dir),B=level(v,dir)
  return {x:(a.x+b.x)/2,y:(A+B)/2,z:(a.z+b.z)/2,
   angle:atan2((b.z-a.z)*dir,(b.x-a.x)*dir),pitch:atan2((B-A)*dir,hypot(b.x-a.x,b.z-a.z))}
 }
 function section(d,dir){
  if(d<0&&north)return {route:north,d:min(north.terminal,northJoin-d),dir:-dir}
  if(d>length)return {route:south,d:d-length,dir}
  return {route:metro,d,dir}
 }
 const island=(stop,dir)=>['haecl','gover'].includes(stop)||trackSide(stop,line,dir)
 const metro={...path,key:'sub'+line,metro:true,line,halls,stops,pose,section,island,
  label:'Central Subway',in:south.in,out:south.out,y,level,rise,sample,centre,offset,bridge:()=>false,
  south,extension:north}
 return metro
}

export const below=t=>!!t&&t.d>51&&t.d<t.path.length-64

// Exclude trains separated by a wall after a junction. In the shared
// sections all trains use the viewer's centerline, even around a turnout.
export function sameBore(a,b,d){
 if(a===b)return true
 if(a.line==='E'||b.line==='E')return d<3342
 if(a.line==='B'||b.line==='B')return d<4840
 return d<5270
}
