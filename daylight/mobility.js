import * as T from 'three'
import {styles} from '../traffic/spec.js'

// Preserve the original shadow flags for the lightweight renderer.
export function moving(root,all=false){
 root.traverse(o=>{
  if(o.isMesh&&(o.castShadow||all&&!o.material.transparent))o.userData.sunCaster=4
 })
 return root
}

// Close and distant cars can change LOD in adjacent frames. Both refer
// to this same depth shell, sized from their actual body and wheel data.
// No traffic pool needs a copy of its transform or deformation arrays.
const shells=[]
export function trafficDepth(kind){
 if(shells[kind])return shells[kind]
 const {W,L,H,z0,z1,r,belt,base,A,F,C,R,inset,nose,tail,heavy}=styles[kind]
 const position=[],index=[]
 function section(rings){
  const start=position.length/3
  for(const [z,w,h,x,W,low]of rings){
   const i=position.length/3
   position.push(-w,h,z,w,h,z,W,low,x,-W,low,x)
   if(i>start)for(let j=0;j<4;j++){
    const a=i+j,b=i+(j+1)%4
    index.push(a-4,b-4,a,a,b-4,b)
   }
  }
  for(const i of [start,position.length/3-4])index.push(i,i+1,i+2,i,i+2,i+3)
 }
 if(heavy){
  const fire=kind===8
  const low=kind===7?1.16:2.117
  section([[-L+.13,W-.114,low,-L,W-.061,.424],[-L+(kind===7?1.441:.31),W-.105,fire?H-.57:H-.39,-L+.228,W,.36],
   [-L+2.81,W-.081,H-.335,-L+2.61,W,.29],[-L+2.84,W-.05,H-.04,-L+2.86,W-.02,.33],
   [L-.017,W-.041,H-.057,L,W,.365]])
 }else{
  section([[-L+.151,W-.138,nose,-L+.022,W-.141,base+.076],
   [-L+.304,W-.048,nose+.043,-L+.226,W-.017,base+.039],[A,W-.043,belt,A,W-.035,base],
   [C,W-.043,belt,C,W-.035,base],[L-.274,W-.079,tail+.034,L-.204,W-.061,base],
   [L-.041,W-.155,tail,L,W-.128,base+.08]])
  section([[F-.113,W-inset-.047,H-.079,A,W-.04,belt-.056],
   [F+.103,W-inset,H-.028,A+.28,W-.028,belt-.127],
   [(F+R)*.5,W-inset,H,(A+C)*.5,W-.034,belt-.123],
   [R-.052,W-inset-.027,H-.024,C-.24,W-.066,belt-.12],
   [R+.145,W-inset-.082,H-.099,C,W-.103,belt-.061]])
 }
 for(const s of [-1,1]){
  for(const z of [z0,z1]){
   const i=position.length/3
   for(let j=0;j<10;j++){
    const t=j*Math.PI*.2,y=r*(1+Math.cos(t)),d=z+r*Math.sin(t)
    position.push((W-.021)*s,y,d,(W-.252)*s,y,d)
    const a=i+j*2,b=i+(j+1)%10*2
    index.push(a,b,b+1,a,b+1,a+1)
   }
   for(let j=2;j<10;j++)index.push(i,i+2*j-2,i+2*j)
  }
  const h=heavy?1.958:belt+.174,d=heavy?-L+.251:A+.256
  const p=position.length/3
  position.push((W-.081)*s,h-.079,d,(W+.169)*s,h-.115,d,(W+.157)*s,h+.042,d,(W-.013)*s,h+.048,d)
  index.push(p,p+1,p+2,p,p+2,p+3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(position,3));geo.setIndex(index)
 return shells[kind]=geo
}
