import * as T from 'three'
import {Metal,group,cos,sin,turn,axle} from './metal.js'

// Low, feathered pools. No extra scene lights or shader recompilation
// when a rider mounts the bicycle or switches to the night setting.
function wash(parent,name,additive,draw){
 const xyz=[],rgb=[],idx=[]
 function fan(c,a,x,z,w,l){
  const paint=new T.Color(c),start=xyz.length/3,n=28
  function vertex(u,v,r){
   xyz.push(u,.014,v)
   rgb.push(paint.r,paint.g,paint.b,a*r)
  }
  vertex(x,z,1)
  for(let j=0;j<n;j++){
   const t=j*turn/n
   vertex(x+w*sin(t),z+l*cos(t),0)
   idx.push(start,start+1+j,start+1+(j+1)%n)
  }
 }
 draw(fan)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,4))
 g.setIndex(idx)
 const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
  polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  blending:additive?T.AdditiveBlending:T.NormalBlending})
 const o=new T.Mesh(g,m)
 o.name=name;parent.add(o)
 return o
}

export function lamps(root,bars){
 const path=group(root,'Road contact')
 wash(path,'Wheel shadows',false,fan=>{
  for(const s of [-1,1]){
   fan(0x0f1720,.63,0,s*axle,.075,.194)
   fan(0x17202a,.36,0,s*axle,.184,.366)
  }
  fan(0x181c21,.29,0,0,.411,1.086)
 })
 const beam=wash(path,'Dynamo · pool of light',true,fan=>{
  fan(0xafd8ff,.16,0,-5.71,1.98,5.15)
  fan(0xf7f9ff,.23,0,-3.27,1.12,2.71)
  fan(0xff2712,.115,0,1.09,.421,.779)
 })
 const a=new Metal(),b=new Metal()
 for(let j=-1;j<=1;j++){
  a.ball(0xbedbfe,.027*j,.829,-.867,.015,.019,.009)
  a.ball(0xffffff,.027*j,.829,-.875,.009,.012,.003)
  b.ball(0xff2b0a,j*.03,.614,.868,.015,.017,.009)
  b.ball(0xff6044,j*.03,.614,.876,.007,.009,.003)
 }
 const leds=()=>new T.MeshBasicMaterial({vertexColors:true})
 const head=a.attach(bars,'Headlamp',leds(),false)
 const tail=b.attach(root,'Rear LEDs',leds(),false)
 let charge=0
 return {beam,step({lean,steer,night,speed,brake,parked},dt){
  path.rotation.z=-lean
  charge=parked?0:Math.abs(speed)>.1?1:Math.max(0,charge-dt*.09)
  const on=parked?0:Math.max(charge,night)
  head.material.color.setScalar(.43+.73*on)
  tail.material.color.setScalar(.24+.73*on+1.49*brake)
  beam.rotation.y=steer*.56
  beam.visible=night>.01&&on>0
  beam.material.opacity=night*on
 }}
}
