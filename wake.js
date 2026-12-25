import * as T from 'three'
import {dice} from './architectural.js'
import {clamp,cos,sin,hypot} from './roads.js'
import {nightMix} from './nightState.js'

const {min,max,sqrt,floor}=Math
// Foam left at successive points in world space. Widen the shoulders as
// each wave spreads, fade on the inside edges and break into short ripples.
// A turning launch leaves a curved wake in its path.
export function wash(g,length,width,count=43){
 const root=new T.Group(),r=dice(8287)
 const geometry=new T.BufferGeometry(),indices=[]
 const N=count*4*5
 const P=new T.BufferAttribute(new Float32Array(N*3),3)
 const color=new T.BufferAttribute(new Float32Array(N*4),4)
 P.setUsage(T.DynamicDrawUsage);color.setUsage(T.DynamicDrawUsage)
 for(let j=1;j<count;j++)for(let k=0;k<4;k++)for(let m=1;m<5;m++){
  const i=j*20+k*5+m
  indices.push(i-21,i-20,i-1,i-1,i-20,i)
 }
 geometry.setAttribute('position',P);geometry.setAttribute('color',color);geometry.setIndex(indices)
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
 const sheet=new T.Mesh(geometry,mat)
 sheet.frustumCulled=false;sheet.renderOrder=1;root.add(sheet)
 const drops=count*4
 const D=new T.BufferAttribute(new Float32Array(drops*3),3)
 D.setUsage(T.DynamicDrawUsage)
 const sprayGeometry=new T.BufferGeometry()
 sprayGeometry.setAttribute('position',D)
 const spray=new T.Points(sprayGeometry,new T.PointsMaterial({transparent:true,depthWrite:false,color:0xe3fcfc,size:.058,opacity:.873}))
 spray.frustumCulled=false;spray.renderOrder=2;root.add(spray)
 const data=Array.from({length:drops},()=>[r()*2,r(),r(),r()])
 const wave=Array.from({length:count},()=>({x:0,z:0,c:0,s:0,t:-100,l:0,phase:r()*6.28}))
 let front=0,time=0,last=-1,ready=false
 function stamp(q,p){
  q.x=p.x;q.z=p.z;q.t=time;q.c=cos(p.yaw);q.s=sin(p.yaw);q.l=clamp(p.v/3.91,0,1.25)
 }
 function clear(){time=0;last=-1;front=0;ready=false;root.visible=false}
 function update(p,dt){
  time+=dt
  let w=wave[front]
  const jump=!ready||hypot(p.x-w.x,p.z-w.z)>5.3
  if(jump){
   for(let j=0;j<count;j++){stamp(wave[j],p);wave[j].l=0}
   ready=true
  }
  if(time-last>.078){
   front=(front+1)%count
   last=time
  }
  w=wave[front];stamp(w,p)
  const light=1-.741*nightMix.value
  let i=0,peak=0
  for(let j=0;j<count;j++){
   const q=wave[(front-j+count)%count],age=time-q.t,l=q.l*(1-j/count)**1.258
   const noise=sin((q.phase+time*2.18)),height=g.height(q.x,q.z)-.012
   peak=max(peak,l)
   for(let k=0;k<4;k++){
    const side=k%2?1:-1,spray=k<2
    const spread=(spray?.365:.149)*width+age*(spray?.826:.403)
    const span=(spray?.099:.237)*width+age*.138
    const off=(spray?.275:-.407)*length-age*(.693+q.l)
    const phase=.047*noise+.03*cos(q.phase-time)
    for(let m=0;m<5;m++){
     const X=(spread+(m-2)*span*.607+phase)*side
     const U=q.x+X*q.c-q.s*off,V=q.z-X*q.s-q.c*off
     const ridge=m===2?.046:m===3?.027:.012
     P.setXYZ(i,U,height+ridge*l*(1+noise*.33),V)
     const intensity=m===2?.634:m===1?.287:m===3?.362:0
     const white=spray?1:.848
     color.setXYZW(i++,.807*light*white,.956*light,light,intensity*l*(.824+noise*.288))
    }
   }
  }
  const c=w.c,s=w.s
  for(let j=0;j<drops;j++){
   const [v,a,b,h]=data[j],z=(time*(1.475+b)+v)%1
   const f=length*(.344-.393*z-b*.081)
   const x=(j%2?1:-1)*width*(.294+.344*z+.077*a)
   D.setXYZ(j,w.x+c*x-f*s,g.height(w.x,w.z)-.012+4*z*(1-z)*(.087+a*.151)*w.l*h,w.z-s*x-f*c)
  }
  spray.material.color.setScalar(light);spray.material.opacity=.702*w.l
  P.needsUpdate=color.needsUpdate=D.needsUpdate=true
  root.visible=peak>.025
 }
 function dispose(){
  geometry.dispose();mat.dispose();sprayGeometry.dispose();spray.material.dispose();root.removeFromParent()
 }
 clear()
 return {root,update,clear,dispose}
}
