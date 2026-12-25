import {M,cream,ivory,stone,gold} from './finishes.js'
import {axis,apse,radius,floorY} from './plan.js'
const {cos,sin,PI}=Math
export const spring=15.24-radius,span=apse*2/11
const N=15,blue=0xb2bac0,sand=0xd8c298
// Place the coffers directly on concentric cylinders. A wider inner
// mouth and four return faces put a real shadow under each moulding.
function recess(B,point,flower){
 function ring(inset,r){
  return [[inset,inset],[1-inset,inset],[1-inset,1-inset],[inset,1-inset]].map(([u,v])=>point(u,v,r))
 }
 const edge=ring(0,radius-.057),base=ring(.065,radius+.103)
 B.poly(base,cream,flower?M.rose:M.coffer)
 for(let j=0;j<4;j++){
  const k=(j+1)%4
  B.poly([edge[j],edge[k],base[k],base[j]],j===0?ivory:j===2?stone:sand,0,null,[1,1,.67,.67])
 }
}
export function vault(B,f){
 for(let i=0;i<11;i++){
  const x=(i-5)*span
  for(let j=0;j<N;j++){
   for(let k=0;k<3;k++){
    const point=(u,v,r)=>{
     const a=(j+v)*PI/N
     return f.p(x+span*((k+u)/3-.5),spring+r*sin(a),-axis+r*cos(a))
    }
    recess(B,point,(i+j+k)%2===0)
   }
  }
 }
 // Fluted gilt rails and a Greek meander follow the load-bearing arches.
 for(let i=0;i<=11;i++){
  const x=(i-5.5)*span
  const contour=[[-.274,.08],[-.261,-.109],[-.197,-.13],[-.159,-.188],
   [.159,-.188],[.197,-.13],[.261,-.109],[.274,.08]]
  for(let j=0;j<N*2;j++){
   const point=(n,t)=>{
    const [w,offset]=contour[n],r=radius+offset,a=t*PI/(N*2)
    return f.p(x+w,spring+r*sin(a),-axis+r*cos(a))
   }
   for(let k=0;k<7;k++){
    const uv=[0,j*2,1,j*2,1,j*2+2,0,j*2+2]
    B.poly([point(k,j),point(k+1,j),point(k+1,j+1),point(k,j+1)],
     [stone,ivory,gold,cream,gold,ivory,stone][k],k===3?M.fret:0,uv)
   }
  }
 }
 for(const side of [-1,1]){
  for(let i=0;i<15;i++){
   for(let j=0;j<8;j++){
    const point=(u,v,r)=>{
     const theta=(i+u)*PI/15,phi=(j+v)*PI/16
     return f.p(side*(apse+r*sin(theta)*cos(phi)),spring+r*sin(phi),-axis+r*cos(theta)*cos(phi))
    }
    recess(B,point,false)
    if(!j){
     // Close the slim crescent between a curved dome and its five walls.
     const q=t=>point(t,0,radius+.09)
     const pt=t=>point(t,0,radius-.373)
     B.poly([pt(0),pt(1),q(1),q(0)],blue)
    }
   }
  }
 }
 // A closure over the crown and the apex of each hemisphere avoids
 // seeing the computer model of the roof between the last few coffers.
 for(const side of [-1,1])f.lathe(apse*side,-axis,[[0,15.006],[.14,15.091],[.37,15.123],[.45,15.219]],gold,18,M.brass)
}
export function staircaseCeiling(B,f){
 for(let i=-4;i<=4;i++)for(let j=0;j<5;j++){
  const x=i*1.73,d=18.14+j*1.679
  recess(B,(u,v,r)=>f.p(x+(u-.5)*1.73,15.926+r-radius,-d+(v-.5)*1.679),(i+j)%2===0)
 }
 for(let i=0;i<2;i++)f.block(0,15.71,-17.36-8.016*i,15.62,.211,.367,cream)
 for(const i of [-1,1])f.block(i*7.62,15.71,-21.51,.38,.211,8.39,sand)
 const galleryRadius=1.693
 for(let i=0;i<18;i++){
  const point=(a,x)=>f.p(x,floorY+5.15+galleryRadius*sin(a*PI/18),-15.829+galleryRadius*cos(a*PI/18))
  B.poly([point(i,-7.8),point(i,7.8),point(i+1,7.8),point(i+1,-7.8)],cream)
 }
}
