import * as T from 'three'
import {air} from '../../atmosphere.js'
import {nightMix} from '../../nightState.js'
import {tennis} from './plan.js'

// The city sun atlas is cached as the car moves. Fast-moving limbs would
// leave a second frozen silhouette. Project their live joints onto the
// floor instead, and union the capsules before applying the shadow once.
const vertex=`
 attribute vec4 limbs0,limbs1,limbs2,limbs3,limbs4,limbs5,limbs6;
 varying vec4 a,b,c,d,e,f,g;
 varying vec2 ground;
 void main(){
  a=limbs0;b=limbs1;c=limbs2;d=limbs3;e=limbs4;f=limbs5;g=limbs6;
  vec4 p=instanceMatrix*vec4(position,1.);
  ground=p.xz;
  gl_Position=projectionMatrix*modelViewMatrix*p;
 }
`
const fragment=`
 varying vec4 a,b,c,d,e,f,g;
 varying vec2 ground;
 uniform float opacity;
 float span(vec2 x,vec2 y,float w){
  vec2 v=y-x,z=ground-x;
  float t=clamp(dot(z,v)/max(dot(v,v),.000001),0.,1.);
  return length(z-t*v)-w;
 }
 void main(){
  float r=min(span(a.xy,a.zw,.157),span(a.zw,b.xy,.092));
  r=min(r,min(span(a.xy,b.zw,.087),span(a.xy,c.xy,.087)));
  r=min(r,min(span(b.zw,c.zw,.07),span(c.xy,d.xy,.07)));
  r=min(r,min(span(d.zw,e.xy,.063),span(f.xy,f.zw,.067)));
  r=min(r,min(span(e.xy,e.zw,.045),span(f.zw,g.xy,.045)));
  r=min(r,span(g.xy,g.zw,.025));
  r=min(r,abs(length(ground-g.zw)-.132)-.022);
  gl_FragColor=vec4(.011,.025,.031,(1.-smoothstep(-.061,.067,r))*opacity);
  #include <colorspace_fragment>
 }
`
export function footing(group){
 const box=new T.Object3D(),geo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
 const XY=new Float32Array(28),c=Math.cos(tennis.yaw),s=Math.sin(tennis.yaw)
 const attr=Array.from({length:7},(_,i)=>{
  const a=new T.InstancedBufferAttribute(new Float32Array(24*4),4).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('limbs'+i,a)
  return a
 })
 const opacity={value:0}
 const m=new T.InstancedMesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{opacity},
  vertexShader:vertex,fragmentShader:fragment}),24)
 m.name='W53 · moving shadows'
 m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
 group.add(m)
 let sunX,sunZ
 function begin(){
  const d=air.bdSun.value,n=nightMix.value
  const k=Math.min(1.43,1/Math.max(.12,d.y))
  sunX=k*(d.x*c-d.z*s)*(1-n)
  sunZ=k*(d.z*c+d.x*s)*(1-n)
  opacity.value=.396*(1-air.bdOvercast.value*.73)*(1-n)+.274*n
  m.count=0
 }
 function impression(p,solve,write){
  const row=m.count++
  const {x,z,scale,runner:{s}}=p
  let lo=x,hi=x,minZ=z,maxZ=z
  function point(id,e,h=0){
   const a=x+(e[12]+e[4]*h)*s*scale,b=z+(e[14]+e[6]*h)*s*scale
   const y=(e[13]+e[5]*h)*scale
   const X=a-(sunX-nightMix.value*.191*s)*y,Z=b-(sunZ+nightMix.value*.497*s)*y
   XY[2*id]=X;XY[2*id+1]=Z
   lo=Math.min(lo,X);hi=Math.max(hi,X);minZ=Math.min(minZ,Z);maxZ=Math.max(maxZ,Z)
  }
  solve(p,(id,M)=>{
   write(id,M)
   const e=M.elements
   if(id===0)point(0,e)
   if(id===1){point(1,e);point(2,e,.181)}
   if(id===3||id===6)point(id===3?3:4,e)
   if(id===4||id===7)point(id===4?5:6,e)
   if(id>=8&&id<14)point(id-1,e)
   if(id===14)point(13,e,.434)
  })
  for(let i=0;i<7;i++)attr[i].array.set(XY.subarray(i*4,i*4+4),row*4)
  box.position.set((hi+lo)*.5,.007,(maxZ+minZ)*.5)
  box.scale.set(hi-lo+.586,1,maxZ-minZ+.586);box.updateMatrix()
  m.setMatrixAt(row,box.matrix)
 }
 function finish(){
  for(const a of attr)a.needsUpdate=true
  m.instanceMatrix.needsUpdate=true
 }
 return {begin,impression,finish}
}
