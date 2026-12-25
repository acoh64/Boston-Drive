import * as T from 'three'
import {tailoring,torso,jointNormals,holding} from './detail/tailoring.js'
import {portrait} from './detail/portrait.js'
import {fabric} from '../tailor.js'

// Each row of the pose texture describes one actor. The same data is
// consumed by three distances of geometry, reflections and shadow maps.
const cup=2048,cone=131072
export const extras={
 cap:1,pack:2,beard:4,shades:8,long:16,bun:32,phone:64,scarf:128,shorts:256,
 tee:512,hardhat:1024,cup,vest:4096,hood:8192,camera:16384,jersey:32768,
 leash:65536,cone,gown:262144,umbrella:524288,bag:1048576,
 // Either held object uses the same curled right hand.
 grip:cup|cone
}
export const shades={
 skin:1,hair:2,coat:3,legs:4,accent:5,shoes:6,eyes:7,lip:8,lining:9,drink:10,brim:11,sock:12
}
const {accent}=shades
const ink=0x1c1e22,stitch=0xb2b9b4
// Millimetre-scale clothes, relative to the joint that carries each panel.
// A negative flag selects the alternative to an accessory.
export function wardrobe(lod,kit){
 const sharp=lod===0,mid=lod!==2,n=sharp?14:mid?9:6,m=sharp?9:mid?6:4
 const style=[],pigments=[]
 let joint,flag=0,blend=null
 const F=fabric(([x,y,z],color,val)=>{
  const swatch=color>12?0:color
  const w=blend?blend(x,y,z):0
  style.push(joint,swatch,flag,w)
  if(swatch)pigments.push(val,val,val)
  else{
   const c=colors[color]??=new T.Color(color)
   pigments.push(c.r*val,c.g*val,c.b*val)
  }
 })
 const colors={}
 const {oval,section,patch,strand}=F
 function select(bone,show=0,weight=null){joint=bone;flag=show;blend=weight}
 function ball(x,y,z,w,h,d,k,t=1,N=m){oval(x,y,z,w,h,d,k,N,Math.max(3,Math.floor(N*.71)),0,t)}
 function pocket(x,y,z,a,b,d,k){
  const q=[[x-a,y-b,z-d],[x+a,y-b,z-d],[x+a,y+b,z-d],[x-a,y+b,z-d]]
  const back=q.map(([x,y])=>[x,y,z+d])
  function face([a,b,c,d],t){patch(1,1,k,(u,v,i,j)=>[...[a,b,d,c][i+2*j],t])}
  face(q,1);face(back.slice().reverse(),.82)
  for(let i=0;i<4;i++){const j=(i+1)%4;face([q[j],q[i],back[i],back[j]],.87)}
 }
 function curveL(rows,k,r=6){strand(rows,k,sharp?r:Math.max(4,r-2))}
 torso({section,patch,strand,select,sharp,mid,n,extras,shades,kit})
 if(mid){
  select(0,extras.camera)
  for(const s of [-1,1])curveL([[s*73,474,-41,9],[s*88,369,-129,10],[s*49,244,-149,6]],ink)
  if(!kit?.camera){
   pocket(0,245,-148,67,39,29,ink)
   pocket(-27,286,-157,23,9,19,stitch)
   strand([[0,245,-153,39],[0,245,-206,32],[0,245,-211,29]],ink,n)
   ball(0,245,-212,23,23,5,0x506171,1,sharp?7:m)
  }
 }
 select(0,extras.vest)
 for(const s of [-1,1]){
  const x=s*118
  for(const t of [-1,1])for(const [w,z,y]of [[39,0,0xff7024],[18,4,0xe7efe0]]){
   const strap=[[x,65,109],[x,320,121],[s*127,443,76],[x,481,0]]
   patch(1,3,y,(u,v,i,j)=>{
    const [a,b,d]=strap[j]
    return [a+(2*u-1)*w,b,t*(d+z+7),i===0?.85:1]
   },false,t>0)
  }
 }
 section([[0,107,2,184,139,.78],[0,137,2,181,139,1,0xff6b1e],[0,184,2,181,138,1,0xe9f4ee],[0,209,2,182,138,1,0xff6b1e]],accent,sharp?11:n)
 if(mid&&!kit?.print){
  select(0,extras.jersey)
  for(const s of [1]){
   for(const [x,y,a,b]of [[-36,300,9,70],[46,300,9,70],[12,360,24,9],[12,300,24,9],[12,240,24,9],[0,329,8,29]]){
    pocket(x,y,s*(144-(y===360?7:y===240?16:0))+1,a,b,1,accent)
   }
  }
 }

 portrait({patch,section,strand,select,ball,sharp,mid,extras,shades})
 tailoring({section,patch,strand,select,ball,sharp,mid,n,m,extras,shades})
 if(mid){
  select(10,extras.phone)
  pocket(-24,-83,-6,39,5,74,ink);pocket(-24,-76,-6,35,1,69,0x9fb7d0)
  holding({select,strand,section,ball,sharp,extras,shades})
 }
 kit?.clothing?.({...F,select,sharp,mid,n,m,pocket})
 const mesh=F.mesh('Outfit')
 const geo=mesh.geometry
 mesh.material.dispose()
 if(mid)jointNormals(geo,style)
 geo.setAttribute('bindInfo',new T.Float32BufferAttribute(style,4))
 geo.setAttribute('color',new T.Float32BufferAttribute(pigments,3))
 if(kit?.allowed!=null){
  const indices=geo.index.array.filter(i=>{
   const flag=style[i*4+2]
   return !flag||flag>0&&!!(kit.allowed&flag)||flag<0&&!(kit.required&-flag)
  })
  geo.setIndex(new T.BufferAttribute(indices,1))
 }
 return geo
}
