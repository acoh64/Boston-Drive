import {course} from '../course.js'
import {clamp} from '../roads.js'
import {profile,linear} from '../decks.js'
import {rail,railY,gauge,platform,end} from '../redRoute.js'
import {jfkGrade,jfkGauge,jfkLift} from './jfk/profile.js'
import {survey} from './redSurvey.js'

const {atan2,hypot,cos,sin,abs}=Math
export const charles=8452.89
export const westMouth=charles-561
export const eastMouth=charles+500.42
export const columbia=13604
export const tunnelHalf=71
export const platformHeight=1.18
// d increases southbound. Door side is relative to motion, zero for both.
// Use platform centres rather than the headhouse coordinates. The 13th
// stop is the last complete Ashmont branch station in the game's footprint.
const stations=[
 ['alfcl','Alewife',99.7,'island',-1,-1],
 ['davis','Davis',1660.1,'island',-1,-1],
 ['portr','Porter',2723.9,'porter',-1,-1],
 ['harsq','Harvard',4328.1,'harvard',1,-1],
 ['cntsq','Central',6021.8,'side',1,1],
 ['knncl','Kendall/MIT',7565.4,'side',1,1],
 ['chmnl','Charles/MGH',charles+platform,'bridge',1,1],
 ['pktrm','Park Street',9638.1,'both',0,0],
 ['dwnxg','Downtown Crossing',9968.5,'side',1,1],
 ['sstat','South Station',10438.7,'side',1,1],
 ['brdwy','Broadway',11749.1,'island',-1,-1],
 ['andrw','Andrew',13108.4,'side',1,1],
 ['jfk','JFK/UMass',14326.6,'island',-1,-1]
]
export const redStops=stations.map(([id,name,d,kind,south,north],index)=>({
 id,name,d,kind,index,south,north,side:dir=>dir>0?south:north,outdoor:id==='chmnl'||id==='jfk'
}))
const guide=course(survey)
const entry=charles-574,exit=charles+end
const approach=[ [0,-9],[224,-9],[1560,-15],[1760,-15],[2615,-19.5],[2830,-19.5],
 [4215,-9.7],[4430,-9.7],[5926,-7.8],[6110,-7.8],[7460,-8.5],[7658,-8.5],[entry,-4,.023] ]
const downtown=[[exit,railY(end),-.052],[9380,-10,-.012],[9560,-10.9],[9710,-10.9],[9890,-9.5],[10053,-9.5],
 [10350,-10.7],[10523,-10.7],[11020,-18.3],[11652,-9.1],[11840,-9.1],[13012,-8.5],[13190,-8.5],...jfkGrade]
const gaps=[[0,6.66],[177,6.66],[440,3.29],[1470,3.91],[1575,6.236],[1744,6.236],[1848,3.42],
 [2490,3.74],[2638,6.63],[2810,6.63],[2930,3.866],[4170,2.942],[4410,2.942],[4600,2.222],
 [5940,2.13],[6120,2.13],[7420,1.944],[7650,1.944],[entry,1.79],[exit,gauge(end)],
 [9392,2.232],[9552,5.51],[9720,5.51],[9834,2.18],[10600,2.18],[11255,2.662],[11658,6.172],
 [11840,6.172],[12019,2.519],[12900,2.191],[13200,2.191],...jfkGauge]
const split=[[2370,0],[2639,6.75],[2809,6.75],[3076,0],[4020,0],[4245,6.59],[4411,6.59],[4640,0]]

function level(d,dir=1){
 if(d<entry){
  // Porter has the Alewife platform below the Ashmont platform. The
  // stacking order reverses at Harvard, on the curve under Mass Ave.
  const lower=d<3500?dir<0:dir>0
  return profile(approach,d)-(lower?profile(split,d):0)
 }
 return d<=exit?railY(d-charles):profile(downtown,d)+(dir<0?jfkLift(d):0)
}
function offset(d,dir=1){
 return dir*(d>=entry&&d<=exit?gauge(d-charles):linear(gaps,d))
}
const joint=[entry,exit].map(d=>{
 const q=guide.sample(d),[x,,z]=rail(d-charles)
 return {d,x:x-q.x,z:z-q.z}
})
function center(d){
 if(d>=entry&&d<=exit){
  const [x,,z]=rail(d-charles)
  return {x,z}
 }
 const q=guide.sample(d),j=joint[d<entry?0:1]
 const t=clamp(1-abs(d-j.d)/88,0,1)
 if(t>0){const w=t*t*(3-2*t);q.x+=j.x*w;q.z+=j.z*w}
 return q
}
function sample(d,l=0,smooth=6.88){
 const q=center(d),a=center(d-smooth),b=center(d+smooth)
 const len=hypot(b.x-a.x,b.z-a.z)||1
 const dx=(b.x-a.x)/len,dz=(b.z-a.z)/len
 return {x:q.x-dz*l,z:q.z+dx*l,dx,dz,yaw:atan2(-dx,-dz),d}
}
function track(d,dir=1,side=0,h=0){
 const q=sample(d,offset(d,dir)+side*dir)
 return {...q,y:level(d,dir)+h}
}
export function carPose(path,d,dir=1){
 const span=path.layout?.axle??7.22
 const a=path.track(d-dir*span,dir),b=path.track(d+dir*span,dir)
 const heading=atan2(b.z-a.z,b.x-a.x)
 return {x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,z:(a.z+b.z)*.5,heading,
  pitch:atan2(b.y-a.y,hypot(b.x-a.x,b.z-a.z))}
}
export function localRide(p,x,y,z){
 const a=cos(p.heading),b=sin(p.heading),c=cos(p.pitch),s=sin(p.pitch)
 return {x:p.x+a*(x*c-y*s)-z*b,y:p.y+x*s+y*c,z:p.z+b*(x*c-y*s)+z*a}
}
for(const stop of redStops){
 const {x,z}=sample(stop.d)
 Object.assign(stop,{x,z})
}
function outdoor(d){return d>=westMouth&&d<=eastMouth||d>=columbia}
export const redPath={key:'red',name:'Red Line',length:guide.length,sample,level,offset,track,outdoor,
 stops:redStops,project:guide.project,lookup:new Map(redStops.map(s=>[s.id,s])),
 destination:dir=>dir>0?'Ashmont':'Alewife',end:dir=>dir>0?'JFK/UMass':'Alewife',
 mapColor:'#ff514c',logoColor:'#DA291C',spacing:21.175,
 tunnels:[[-60,westMouth],[eastMouth,columbia]]}
