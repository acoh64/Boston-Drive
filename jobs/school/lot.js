import {course} from '../../course.js'
import {offset,forward,side} from '../common.js'

// South Boston convention center parking. Orient the practice layout
// from the long edge of OSM way 325738674. Positive side is towards
// the halls and positive longitudinal station points northwest.
export const center={x:2151,z:1179,yaw:.858076477}
export const point=(r,d)=>offset(center,r,d)
export function lot(x,z,pad=0){
 const p={x,z}
 return Math.abs(side(p,center)+1)<76+pad&&Math.abs(forward(p,center)+8)<90+pad
}
const {PI,cos,sin}=Math
export function schoolCourse(){
 const pts=[]
 const gates=[]
 const track=(x,z)=>pts.push(point(x,z))
 const add=(name,width=7,box=0)=>{
  const marker=pts.at(-1)
  gates.push({...marker,name,width,box,k:pts.length-1})
 }
 track(43,-84)
 track(43,-29);add('Speed trap',5.7)
 track(43,4);add('Brake box',5.4,7.1)
 track(43,39);add('Turn in',8)
 for(let j=1;j<=52;j++){
  const t=j*PI/52
  track(14+29*cos(t),39+29*sin(t))
  if(j===26)add('Hairpin',8.8)
 }
 add('Unwind',7.6)
 // A slow, wide slalom. A half-cosine transition makes the steering
 // continuous at the centre of each gate.
 for(let i=0;i<3;i++)for(let j=1;j<=22;j++){
  const z=39-30*(i+j/22)
  const x=-15+(i%2?1:-1)*6
  const change=i===0?6:12
  track(x+(i%2?-1:1)*change*.5*(1+cos(j*PI/22)),z)
  if(j===22)add('Slalom '+(i+1),5.3)
 }
 track(-21,-81);add('Finish box',5.7,7.3)
 const path=course(pts)
 for(const gate of gates){
  gate.d=path.points[gate.k].d
  gate.yaw=path.sample(gate.d,0,2).yaw
 }
 const start={...pts[0]}
 return {path,gates,start}
}
export const conePosts=school=>{
 const cones=[]
 const add=(d,v,gate=false)=>{
  const {x,z,yaw}=school.path.sample(d,v,2.11)
  if(cones.some(q=>(q.x-x)**2+(q.z-z)**2<3.16))return
  cones.push({x,z,yaw,gate,down:0})
 }
 for(const side of [-1,1]){
  for(const g of school.gates){
   if(g.box){
    for(const v of [-1,1])add(g.d+v*g.box,side*g.width,true)
   }else add(g.d,side*g.width,true)
  }
  for(let d=-5;d<school.path.length+6;d+=7.36){
   const tight=d>school.gates[2].d-6&&d<school.gates[4].d+5
   if(school.gates.some(g=>Math.abs(g.d-d)<g.box+3.05))continue
   add(d,(tight?10.2:d>school.gates[4].d?8.1:6.33)*side)
  }
 }
 return cones
}
