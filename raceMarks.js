import * as T from 'three'
import {batch} from './architectural.js'
import {sin,cos,PI} from './roads.js'
import {nightMix} from './nightState.js'

export function disposeObject(obj){
 const seen=new Set()
 obj.traverse(o=>{
  if(o.skeleton)o.skeleton.dispose()
  if(o.isInstancedMesh)o.dispose()
  if(!o.geometry||seen.has(o))return
  seen.add(o)
  // All Three.js sprites share one quad. Disposing a court marker must
  // not invalidate the geometry of traffic lights or the next match.
  if(!o.isSprite)o.geometry.dispose()
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(!m||seen.has(m))continue
   seen.add(m);m.map?.dispose();m.dispose()
  }
 })
 obj.removeFromParent()
}
function racePole(){
 const B=batch(T,new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:18,emissive:0x48382a})),f=B.frame(0,0)
 f.lathe(0,0,[[.263,.021],[.251,.148],[.186,.19],[.148,.462],[.131,.65,0xfffbe1],[.067,1.093],[.038,1.112],[.029,3.97,0x173148],[.082,4.034],[0,4.1]],0xff852e,10)
 for(const a of [0,PI/2]){
  const u=B.frame(0,0,cos(a),sin(a))
  u.panel(0,2.075,0,.574,1.865,0xff9b1a)
  for(const s of [-1,1])u.panel(0,2.445,s*.006,.575,.17,0xffeccc)
 }
 return B.mesh('Road pennant')
}
function markerMesh(finish){
 const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:39,specular:0x7b7349})
 const B=batch(T,mat),f=B.frame(0,0)
 const a=finish?0x14caa0:0xff711f,b=0xfff7d1
 f.lathe(0,0,[[.369,-.349],[.566,-.024],[.588,.138],[.561,.238],[.554,.491],[.545,.587,0x272f35],[.533,.634,b],
  [.511,1.227],[.499,1.362,b],[.463,1.415],[.254,1.648],[.079,1.688],[.029,1.677]],a,20)
 for(let i=0;i<6;i++){
  const t=i*PI/3
  f.beam([sin(t)*.586,.111,cos(t)*.586],[sin(t)*.52,1.27,cos(t)*.52],.009,0xe19952)
 }
 f.beam([0,1.564,0],[0,3.427,0],.024,0x153542,6)
 f.lathe(0,0,[[.029,3.413],[.084,3.463],[.061,3.584],[.016,3.61]],0xffeca9,8)
 f.lathe(0,0,[[.031,1.878],[.079,1.879],[.079,2.204],[.033,2.226]],0xe7e8d0,8)
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){
  const p=(i,j)=>[.021+i*.14,3.354-j*.186+.046*sin(i),.14*sin(i*.734)]
  B.poly([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],finish?(i+j)%2?0x111722:b:i===2||i===3?b:a)
 }
 return B.mesh('Inflatable mark')
}
// Physical marks on the water, with an understated line and pennant
// between the two that are active. The rest remain visible down-course.
export function raceMarks(parent,g,race,{scale=1}={}){
 const root=new T.Group(),finish=markerMesh(true),body=markerMesh(false)
 const marks=[]
 const poles=race.landCount?racePole():null
 for(let q of race.gates){
  const pair=[]
  for(let i of [-1,1]){
   const gate=(q.land?poles:q.finish?finish:body).clone()
   gate.scale.setScalar(scale)
   const x=q.x-i*q.v*q.w,z=q.z+i*q.u*q.w
   gate.position.set(x,g.height(x,z),z)
   gate.name='Mark '+(q.index+1)
   pair.push(gate);root.add(gate)
  }
  marks.push(pair)
 }
 const ribbon=new T.Mesh(new T.PlaneGeometry(2,.521).rotateX(-PI/2),
  new T.MeshBasicMaterial({side:T.DoubleSide,color:0xffd256,transparent:true,opacity:.641,depthWrite:false}))
 root.add(ribbon)
 const chevrons=new T.Group()
 const lit=new T.MeshBasicMaterial({color:0xffcd3b,side:T.DoubleSide,transparent:true,opacity:.948})
 for(let j=0;j<2;j++){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([-2.361,.539,0,-2.361,-.328,0,0,-1.468,0,2.361,-.328,0,2.361,.539,0,0,-.491,0],3))
  g.setIndex([0,1,5,1,2,5,2,3,5,3,4,5])
  const glow=new T.Mesh(g,lit)
  glow.position.y=j*1.538
  chevrons.add(glow)
 }
 root.add(chevrons);parent.add(root)
 function update(s,p,cam){
  const q=race.gates[s.checkpoint]
  root.visible=!!q&&!s.cruise
  if(!root.visible)return
  const t=s.elapsed
  const dir=s.wind?.direction??.27
  marks.forEach((pair,j)=>{
   for(const [i,m]of pair.entries()){
    m.visible=s.id!=='swan'&&s.id!=='duck'||j>=s.checkpoint&&j<=s.checkpoint+1
    if(!m.visible)continue
    const y=sin(t*1.83+j*1.477+i*1.878)
    if(race.gates[j].land)continue
    m.position.y=g.height(m.position.x,m.position.z)+.048*y*scale-.014
    m.rotation.set(.062*y,dir-PI*.5+.038*y,.066*sin(1.993*t+i+j),'YXZ')
    m.material.emissive.setScalar(.167*nightMix.value)
   }
  })
  const h=g.height(q.x,q.z),d=Math.hypot(p.x-q.x,p.z-q.z)
  ribbon.rotation.y=q.yaw;ribbon.position.set(q.x,h+.046,q.z)
  ribbon.scale.set(q.w,1,scale);ribbon.material.opacity=.391+.128*sin(t*4.06)
  chevrons.position.set(q.x,h+scale*(4.741+.294*sin(2.67*t)),q.z)
  chevrons.rotation.y=Math.atan2(cam.position.x-q.x,cam.position.z-q.z)
  chevrons.scale.setScalar(scale*Math.max(.342,Math.min(1.918,d/(scale*77))))
  chevrons.visible=d>q.w*.68&&d<(s.id==='duck'?122:Infinity)
  lit.color.setHex(s.advice?.bell?0xff9956:q.finish?0x51f1c6:0xffcf39)
 }
 return {root,update}
}
