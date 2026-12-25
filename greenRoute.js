import {course} from './course.js'
import {profile,linear} from './decks.js'
import {clamp} from './roads.js'
import {craigie} from './northPoint.js'

const {hypot,min,max,abs,atan2}=Math
// Centre of both tracks. Metrize from the bascule, in the direction
// of North Station. The clear space between tracks expands at Lechmere.
export const lineGrade=12.686
const route=course([[-492,-2232],[-469.5,-2205],[-439,-2176],[-375,-2122.2],[-352.9,-2104.3],[-326.2,-2083],[-286.7,-2054.4],
 [-263.5,-2040.9],[-232.8,-2024.5],[-180.6,-1994.6],[-165.7,-1984.7],[-150.2,-1972.6],
 [-136,-1960.1],[-119.9,-1945.2],[-109.4,-1934.7],[-97,-1921.7],[-82,-1904.2],[-59,-1878.6],[-46.6,-1861.8],
 [-34,-1848.6],[-25,-1840.3],[-15.1,-1832.9],[-3.3,-1823.4],[12.2,-1811.96],[95.7,-1757.4],
 craigie.point(-417.107,-20.981),craigie.point(0,-20.981),craigie.point(128.055,-20.981),
 [613.7,-1401.4],[624.6,-1394],[637,-1386.4],[649.1,-1380],[661.8,-1374.2],[674.7,-1369.6],[688.6,-1365],
 [707,-1359.8],[715,-1357.4],[749.3,-1346.25],[769.9,-1338.2],[810,-1319.5],[835.45,-1307],[848.2,-1301.4],[867,-1297.6]])
const origin=route.project(...craigie.point(0,-20.981)).d
export const lechmere=route.project(-90.7,-1914.7).d-origin,sciencePark=80.147
export const greenStart=-origin,greenEnd=route.length-origin
const spread=[[lechmere-142,1.934],[lechmere-99,2.114],[lechmere-74,5.384],[lechmere-47,7.02],[lechmere-4,7.982],[lechmere+48,6.696],[lechmere+107,1.947],[300,1.935],[349,3.996]]
const levels=[[greenStart,5.232,.011],[-1092,7.321,.038],[-943,13.041,.017],[-873,13.877,.007],[lechmere,14.366],[-583,14.381],[-441,lineGrade],[-398,lineGrade],[128,lineGrade],
 [161,11.403,-.053],[232,6.774,-.071],[306,1.632,-.074],[369,-3.568,-.058],[421,-5.822]]
export const greenY=d=>profile(levels,d)
export const track=d=>linear(spread,d)
export const greenPoint=(d,l=0,s=3.234)=>route.sample(origin+d,l,s)
export const greenRoute={length:greenEnd,sample:greenPoint,y:greenY}
export function greenFrame(B,d,l=0,dir=1){
 const p=greenPoint(d,l)
 return B.frame(p.x,p.z,p.dx*dir,p.dz*dir,greenY(d))
}
export function trolleyPosition(d,dir,length=9.232){
 const A=d-length/2,B=d+length/2
 const a=greenPoint(A,dir*track(A)),b=greenPoint(B,dir*track(B))
 return {x:(a.x+b.x)/2,y:(greenY(A)+greenY(B))/2,z:(a.z+b.z)/2,
  angle:atan2((b.z-a.z)*dir,(b.x-a.x)*dir),
  pitch:atan2((greenY(B)-greenY(A))*dir,hypot(b.x-a.x,b.z-a.z))}
}
// Constant acceleration between dwell intervals. Offset the second
// direction so a player in the locks can see both trains passing.
const speed=16.169,ramp=14.213,dwell=13.949
const headway=117.668
function through(t,stop){
 const r=abs(t),delta=max(r-dwell*.5,0)
 return {d:stop+Math.sign(t)*speed*(delta<ramp?delta**2/(2*ramp):delta-ramp/2),
  speed:speed*min(delta/ramp,1),opening:clamp(dwell*.5-r-.811,0,1),
  station:stop===lechmere?'Lechmere':'Science Park'}
}
export function greenState(time){
 const out=[]
 for(let dir of [1,-1]){
  const t=(time+(dir===1?0:39.764))%headway
  const gap=(sciencePark-lechmere)/speed+ramp+dwell
  for(let i=-2;i<=2;i++){
   const u=(t+i*headway)*dir
   const v=u< -gap/2?through(u+gap,lechmere):through(u,sciencePark)
   if(v.d<greenStart-27||v.d>greenEnd+27)continue
   out.push({...v,dir})
  }
 }
 return out
}

import {aperture,roofOpenings} from './storrowTunnel.js'
export const width=d=>track(d)+1.811
export function greenCut(g){
 const cuts=[]
 for(let d=262;d<376;d+=6){
  const p=(d,i)=>greenPoint(d,i*width(d))
  cuts.push(aperture([p(d,-1),p(d+6,-1),p(d+6,1),p(d,1)]))
 }
 g.greenCut=roofOpenings(cuts)
 const old=g.deckWall
 g.deckWall=(x,z,r,b)=>{
  if(!b&&x>691&&z< -1280&&x<842&&z> -1372){
   const a=route.project(x,z,origin+238,origin+376)
   if(a&&a.distance<width(a.d-origin)+r+.35)return true
  }
  return old?.(x,z,r,b)
 }
}
