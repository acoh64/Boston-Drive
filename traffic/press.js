import * as T from 'three'

const {cos,sin,hypot,PI,max}=Math
export const tau=2*PI
export const mix=(a,b,k)=>a+(b-a)*k
export const lerp=(A,B,k)=>[mix(A[0],B[0],k),mix(A[1],B[1],k),mix(A[2],B[2],k)]
export const unit=(x,y,z)=>{
 const m=hypot(x,y,z)||1
 return [x/m,y/m,z/m]
}
export const dir=([a,b,c],[u,v,w])=>unit(u-a,v-b,w-c)
export const cross=([x,y,z],[a,b,c])=>unit(y*c-z*b,z*a-x*c,x*b-y*a)
export const plus=([x,y,z],[a,b,c],k=1)=>[x+a*k,y+b*k,z+c*k]
// One draw per body style, including wheels. The alpha component stores
// the finish, so solid paint does not tint the glass or flashing lenses.
export const enamel=[0xffffff,1],plastic=0x20242a,seal=0x0e1115,groove=0x181818
export const steel=[0xdddeda,-2],pane=[0x283847,-1],tinted=[0x172430,-1]
export const beam=[0xe2efff,-3],bulb=[0xf81e13,-3],brake=[0x9f0214,-4],pilot=[0xd8ded7,-4]
export const amber=[0xff9b32,-5],signal=[0xf77d12,-6],rearStop=[0xc2191b,-7]
// Normalized decal codes. Each window on a bus and each door on a
// cruiser can share the same sheet as the fleet's individual plates.
export const print=(id,col=0xf0efe5)=>[col,10+id]

const zero=[0,0,0,0],swatches=new Map()
const swatch=rgb=>{
 if(!swatches.has(rgb))swatches.set(rgb,new T.Color(rgb).toArray())
 return swatches.get(rgb)
}
export function press(animated=true){
 const pos=[],clr=[],normal=[],idx=[],rig=[],uv=[]
 let motion=zero
 function joint(a=zero){motion=a}
 // Keep enclosed furniture and cab floors off the snow and salt pass.
 // The flag rides on the unchanged joint stream and adds no vertices.
 function shelter(inside){motion=inside?[0,0,0,-5]:zero}
 function vertex(p,n,m,t=0,u=0){
  const [col,coat=0,k=1]=typeof m==='number'?[m]:m,rgb=swatch(col)
  const i=pos.length/3
  pos.push(...p);normal.push(...n)
  clr.push(rgb[0]*k,rgb[1]*k,rgb[2]*k,coat)
  if(animated){
   rig.push(...motion)
   uv.push(t,u)
  }
  return i
 }
 function tri(a,b,c,m){
  const v=cross(dir(a,b),dir(a,c))
  idx.push(vertex(a,v,m),vertex(b,v,m),vertex(c,v,m))
 }
 // First coordinate across, second upwards. Average only within a panel.
 function sheet(M,N,p,m){
  const base=pos.length/3
  for(let y=0;y<=N;y++)for(let x=0;x<=M;x++){
   const i=x/M,j=y/N,v=p(i,j)
   const dx=dir(p(max(0,i-.003),j),p(Math.min(1,i+.003),j))
   const dy=dir(p(i,max(0,j-.003)),p(i,Math.min(1,j+.003)))
   vertex(v,cross(dx,dy),typeof m==='function'?m(i,j):m,i,j)
   if(x===M||y===N)continue
   const a=base+x+y*(M+1),b=a+M+1
   idx.push(a,a+1,b+1,a,b+1,b)
  }
 }
 function panel(a,b,c,d,m,flip=false){
  if(flip){const t=b;b=d;d=t}
  const n=cross(dir(a,c),dir(b,d))
  const i=vertex(a,n,m,0,0)
  vertex(b,n,m,1,0);vertex(c,n,m,1,1);vertex(d,n,m,0,1)
  idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 function block(x,y,z,w,h,d,m,rx=0,ry=0,rz=0){
  const A=cos(rx),B=sin(rx),C=cos(ry),D=sin(ry),E=cos(rz),F=sin(rz)
  const p=(a,b,c)=>{
   const u=(a*w*E-b*h*F)*.5,v=(a*w*F+b*h*E)*.5
   const U=u*C+c*d*.5*D,V=c*d*.5*C-u*D
   return [x+U,y+v*A-V*B,z+V*A+v*B]
  }
  for(const s of [-1,1]){
   panel(p(-s,-1,s),p(s,-1,s),p(s,1,s),p(-s,1,s),m)
   panel(p(s,-1,s),p(s,-1,-s),p(s,1,-s),p(s,1,s),m)
   panel(p(-1,s,s),p(1,s,s),p(1,s,-s),p(-1,s,-s),m)
  }
 }
 function pipe(a,b,r,m,n=6,s=r,cap=true){
  const q=dir(a,b),X=cross(q,Math.abs(q[0])>.9?[0,0,1]:[1,0,0]),Z=cross(q,X)
  const at=(p,i,R)=>plus(plus(p,X,R*cos(i*tau/n)),Z,R*sin(i*tau/n))
  sheet(n,1,(u,v)=>at(lerp(a,b,v),u*n,mix(r,s,v)),m)
  if(cap)for(let i=0;i<n;i++){
   tri(a,at(a,i+1,r),at(a,i,r),m)
   tri(b,at(b,i,s),at(b,i+1,s),m)
  }
 }
 function oval(x,y,z,w,h,d,m,n=10,k=5){
  sheet(n,k,(a,b)=>{
   const u=tau*a,v=(b-.5)*(PI-.0001)
   return [x+w*cos(v)*cos(u),y+h*sin(v),z-d*cos(v)*sin(u)]
  },m)
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  g.setAttribute('color',new T.Float32BufferAttribute(clr,4))
  if(animated){
   g.setAttribute('joint',new T.Float32BufferAttribute(rig,4))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  g.setIndex(idx)
  return g
 }
 return {tri,panel,sheet,block,pipe,oval,joint,shelter,finish}
}
