import {course} from './course.js'
import {longAxis,trackHeight,profile,linear} from './decks.js'
import {clamp} from './roads.js'

const {min,max,abs}=Math
// Midpoint of the two track centrelines. Positive d runs from Kendall
// to Beacon Hill, positive side is on the inbound train's right.
const points=[longAxis.point(-585),longAxis.point(0),longAxis.point(209),
 [283.55,-803.23],[301.5,-801.413],[351.2,-796.05],[361.24,-794.45],[371.7,-792.25],
 [383.7,-789.16],[395.45,-785.45],[406.16,-781.57],[415.2,-777.72],[430.42,-770.41],
 [440.35,-764.55],[450.6,-758.1],[458.55,-752.91],[468.53,-744.65],[483.1,-731.95],[498.7,-716.1]]
const path=course(points)
export const end=path.length-585,platform=277.28,spacing=21.175
export function railY(d){
 if(d< -346)return profile([[-574,-4,.023],[-514,-1.579,.033],[-412,1.874,.024],[-379,2.228,.003],[-355,2.391,.016],[-346,trackHeight(-346),.049]],d)
 return trackHeight(d)
}
export const gauge=d=>linear([[0,1.79],[264,1.777],[334,1.846],[383,2.056],[455,2.344],[510,2.392]],d)
export function rail(d,z=0,h=0){
 const q=path.sample(d+585,z,6.88)
 return [q.x,railY(d)+h,q.z]
}
export function trainPoint(d,dir){
 return rail(d,dir*gauge(d))
}
export function stationFrame(B,d,z=0,h=0,s=1){
 const {x,z:Z,dx,dz}=path.sample(d+585,z,6.88)
 return B.frame(x,Z,dx*s,dz*s,railY(d)+h)
}
export const transitTime=122
// An analytic timetable keeps both doors and platform boards in sync,
// including after a pause. Accelerate out, brake into the next platform.
export function redMotion(time,dir){
 const dwell=13.48,brake=15.52,accelerate=17.57,pace=16.12
 const phase=(time+(dir<0?30:0))%transitTime
 // Wrap out of sight, deep inside each tunnel.
 const t=phase>(dir<0?89:42)?phase-transitTime:phase
 const q=clamp(t-dwell,0,accelerate),p=clamp(-t,0,brake)
 const run=max(0,t-dwell-accelerate)+q*q/(2*accelerate)
 const arrive=max(0,-t-brake)+p*p/(2*brake)
 const travel=pace*(run-arrive)
 const d=platform+travel*dir
 const speed=pace*(p/brake+q/accelerate)
 const door=clamp(min(t-.62,dwell-1.26-t)*.764,0,1)
 return {dir,t,d,speed,opening:door*door*(3-2*door),dwell,eta:phase<=dwell?0:transitTime-phase,visible:d>=-641&&d<=end+62}
}
export function lineState(seconds){
 const south=redMotion(seconds,1),north=redMotion(seconds,-1)
 return {south,north,nearest:abs(south.d-platform)<abs(north.d-platform)?south:north}
}
