import * as T from 'three'
import {wardrobe,extras,shades} from '../../crowd/body.js'
import {animator,width} from '../../crowd/pose.js'
import {dice} from '../../architectural.js'
import {shadows} from './shadows.js'
import {surface} from './surface.js'
const {sin,cos,abs,min,max,hypot,sqrt,PI}=Math
const {long,bun,shades:glasses,beard,tee,cup}=extras
const chain=1<<18,lace=1<<21,boots=1<<22,band=1<<23
const allowed=long|bun|glasses|beard|tee|cup|chain|lace|boots|band
const black=0x191929,chrome=0xc8b1b6
function clothing({select,sharp,mid,n,section,strand,oval,pocket}){
 if(!mid)return
 select(0,chain)
 section([[0,481,4,79,76],[0,503,4,74,69]],black,n)
 for(const s of [-1,1]){
  strand([[s*64,471,-71,4],[s*64,402,-116,5],[0,321,-147,5]],chrome,5)
  strand([[s*112,425,-91,5],[s*66,339,-140,5],[0,292,-156,5]],shades.accent,5)
 }
 oval(0,284,-154,12,19,8,chrome,7,6)
 select(0,lace)
 section([[0,39,2,199,151],[0,79,0,194,142],[0,168,1,175,128],
  [0,214,-4,177,124],[0,223,-4,171,126]],0x321b27,n)
 for(let i=0;i<4;i++){
  for(const s of [-1,1])strand([[s*34,64+i*35,-154+i*6,3.8],[-s*34,96+i*35,-148+i*6,3.8]],chrome,4)
 }
 select(0,band)
 for(const s of [-1,1])strand([[s*155,407,-86,10],[0,243,-133,9],[-s*124,41,-114,10]],black,6)
 pocket(0,249,-142,14,14,4,chrome)
 for(const s of [-1,1]){
  select(1,chain)
  oval(s*88,67,-6,5,13,6,chrome,6,5)
  const leg=s<0?3:6,hand=s<0?9:12
  select(leg,boots)
  section([[0,-433,0,74,89],[0,-343,4,68,81],[0,-142,8,83,94],[0,-96,0,84,94]],black,n)
  for(const y of [-297,-164,-106])section([[0,y,7,84,96],[0,y+11,7,85,96]],shades.accent,n)
  if(sharp)for(let i=0;i<7;i++)strand([[34,-392+i*36,-75,3.6],[-33,-370+i*36,-77,3.6]],chrome,4)
  select(hand,chain)
  section([[0,-238,0,47,47],[0,-195,0,47,48]],black,9)
  section([[0,-228,0,48,48],[0,-221,0,48,48]],shades.accent,9)
 }
}
// Choreography is driven by the same transport as the synthesizer.
// Plant each ankle, solve a bent knee to the moving hip, then carry
// head and both shoulders with the torso. Hands are separate links.
function choreographer(){
 const eul=new T.Euler(),q=new T.Quaternion(),down=new T.Vector3(0,-1,0)
 const len=new T.Vector3(),v=new T.Vector3(),dir=new T.Vector3()
 const hip=new T.Vector3(),ankle=new T.Vector3(),knee=new T.Vector3()
 const torso=new T.Matrix4(),M=new T.Matrix4()
 function link(write,id,a,b,w){
  dir.subVectors(b,a)
  const stretch=dir.length()/.425
  q.setFromUnitVectors(down,dir.normalize())
  M.compose(a,q,len.set(w,stretch,1))
  write(id,M)
 }
 function bone(write,id,p,x,y,z,w=1){
  q.setFromEuler(eul.set(x,y,z,'YXZ'))
  M.compose(p,q,len.set(w,1,1))
  write(id,M)
 }
 function rig(p,make,paint,time,write){
  const {phase,build,role,uniform}=p
  const dancer=role==='dance',seat=role==='seat',serve=role==='serve',dj=role==='dj'
  const pulse=time*2*PI+phase
  const slow=.5*pulse,groove=sin(slow+phase+p.persona)
  const live=dancer?(p.tempo):dj?.59:serve?.28:.186
  const side=groove*live*.074
  const high=seat?.56:.919-live*(.048+.033*cos(pulse))
  const swing=live*.296*sin(slow+.9)
  const lean=live*(.132+.036*cos(pulse))+(serve?.09:0)
  const angle=-.072*live*groove
  const nod=live*.093*sin(pulse)
  const height=high
  const twist=swing+.081*sin(time*.802+phase)
  const look=.2*sin(time*.52+phase)+p.look
  paint(1,p.skin);paint(2,p.hair);paint(3,p.top);paint(4,p.pants)
  paint(5,p.accent);paint(6,black);paint(7,0x372d2b);paint(8,0x791930)
  paint(9,black);paint(10,0xeaa08e);paint(11,0x252631);paint(12,p.pants)
  bone(write,0,v.set(side,height,0),-lean,twist,angle,build)
  torso.copy(M)
  v.set(0,.511,-.013).applyMatrix4(torso)
  bone(write,1,v,-.044-nod-(dj?.296:0),look+.42*twist,.113*groove*live+angle,.97)
  for(const s of [-1,1]){
   const foot=s<0?2:5,arm=s<0?8:11
   const shift=live*max(0.,-s*groove)
   const lift=seat?.132:.086+.056*shift
   hip.set(s*.097,-.004,0).applyMatrix4(torso)
   ankle.set(s*(.113+.049*live)+.043*shift,lift,seat?-.408:.064*s-.076*shift)
   dir.subVectors(ankle,hip)
   const L=dir.length()
   dir.normalize()
   v.set(.264*s,0,-1);v.addScaledVector(dir,-dir.dot(v)).normalize()
   knee.lerpVectors(hip,ankle,.5).addScaledVector(v,sqrt(max(.00003,.425**2-L*L*.25)))
   link(write,foot,hip,knee,build)
   link(write,foot+1,knee,ankle,.61+.39*build)
   make(foot+2,ankle.x,lift,ankle.z,-.28*shift,-s*.11,0)
   const lifted=s===p.hand
   const up=lifted?(.5+.5*sin(.125*pulse+phase))**2:0
   const open=dancer?.308+.172*cos(slow+s+p.persona)+.34*up:.054
   let a=.016+.19*live*sin(slow*s),b=.45+.15*live*sin(pulse+.45)
   if(dancer){
    a+=(.43+.2*cos(p.persona)+1.43*up+.33*s*groove)*live
    b+=(.87+1.27*up+.46*cos(slow+s+p.persona))*live
   }else if(dj||serve){
    a=.139+.26*sin(time*.82+phase+s)
    b=1.54+.199*cos(time*1.63+s*PI)
   }else if(seat||s===1&&uniform&cup){
    a=.069;b=1.796+.084*cos(.83*time+phase)
   }
   v.set(.206*s,.398,0).applyMatrix4(torso)
   bone(write,arm,v,a,twist,s*open)
   v.set(0,-.297,0).applyMatrix4(M)
   bone(write,arm+1,v,b,s*.201,.42*s*open)
   v.set(0,-.246,0).applyMatrix4(M)
   bone(write,arm+2,v,s===1&&uniform&cup?.035:b,s*.224,.28*s*open)
  }
 }
 return rig
}

function cast(){
 const random=dice(730073),people=[]
 const pick=a=>a[Math.floor(random()*a.length)]
 const hair=[black,0x351d1b,0x481032,black,0x8b142e,0xa83561,0x453184,0xe2c6b1]
 const skin=[0x8a5438,0xdd9878,0x7c4533,0xf1b498,0xffc19c,0xd59e76,0xb87152]
 const create=(x,d,yaw,role='dance',base=0)=>{
  let uniform=(random()<.26?long:random()<.17?bun:random()<.2?beard:0)|
   (random()<.32?tee:0)|(random()<.09?glasses:0)|
   (random()<.48?chain:0)|(random()<.49?boots:0)|
   (random()<.2?lace:random()<.32?band:0)
  if(role==='seat'||role==='watch')uniform|=cup
  const person={x,d,yaw,role,base,uniform,phase:random()*.96+2*PI*Math.floor(random()*5),skin:pick(skin),hair:pick(hair),
   top:pick([0x211a29,0x31303c,black,0x3f263d,0x3d1930,0x201e2e]),
   pants:pick([0x292637,0x1f1a21,0x302638]),accent:pick([0xbe357d,0xc9c9d8,0x6f5cbf,0xe9465d]),
   scale:.937+random()*.135,build:.86+random()*.258,hand:random()<.42?0:random()<.5?-1:1,
   alpha:1,look:0,tempo:.62+random()*.51,persona:random()*6.28}
  people.push(person)
  return person
 }
 // Clusters with different sightlines, including several guests
 // lingering near the stacks. Leave room in the center for the player.
 for(const [x,d,a]of [
  [-2.43,9.65,2.25],[-1.26,10.37,-1.43],[-3.62,11.32,.53],
  [1.91,9.97,.34],[3.27,10.72,-1.19],[.79,11.71,2.44],
  [-2.68,12.73,1.14],[-.81,12.04,2.96],[2.19,12.66,-.17],
  [3.92,13.78,-1.49],[-3.72,14.44,.55],[-1.81,14.82,-2.13],
  [1.34,14.77,2.21],[2.72,15.14,-1.82],[-.56,16.5,-2.19],
  [-3.27,16.02,.91],[-1.85,17.69,1.77],[3.81,16.95,-.02],
  [1.86,17.47,1.46],[.84,18.53,2.39],[-3.69,18.67,-2.56],
  [-1.16,19.72,2.22],[2.58,19.99,-1.31],[3.63,19.17,-2.43],
  [-2.97,20.64,-1.32],[.52,21.03,2.09]])create(x,d,a)
 for(const s of [-1,1])create(s*4.054,21.42,-s*2.15,'watch')
 create(.46,23.98,-.326,'dj',.517)
 create(-4.24,4.715,.57,'serve')
 for(const d of [10.266,15.939,19.617])create(-6.488,d,1.58,'serve')
 create(7.151,18.674,-1.57,'serve')
 create(11.586,7.354,-1.57,'serve')
 for(const [x,d,yaw]of [[-4.986,9.296,-1.64],[-4.98,17.942,-1.436],[-4.98,19.519,-1.36],
  [5.68,20.181,1.213],[5.68,17.597,1.84],[10.261,4.484,1.412],[10.268,9.674,1.731]])
   create(x,d,yaw,'seat',.333)
 for(const [x,d,yaw]of [[5.806,3.223,.87],[5.79,4.685,2.143],[5.808,5.367,1.276]])
   create(x,d,yaw,'seat',-.039)
 return people
}

export function guests(v,uniforms){
 const people=cast(),shade=shadows(v.group)
 const length=people.length,kit={clothing,allowed,rig:choreographer()}
 const data=new Float32Array(width*length*4)
 const texture=new T.DataTexture(data,width,length,T.RGBAFormat,T.FloatType)
 const draw=animator(data,kit),mat=surface(uniforms,texture)
 mat.addEventListener('dispose',()=>texture.dispose())
 const meshes=[0,1,2].map((level)=>{
  const geo=wardrobe(level,kit)
  const row=new T.InstancedBufferAttribute(new Float32Array(length),1)
  geo.setAttribute('crowdRow',row.setUsage(T.DynamicDrawUsage))
  const m=new T.InstancedMesh(geo,mat,length)
  m.name='ManRay · guests and staff '+level
  m.frustumCulled=false
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.count=0
  v.group.add(m)
  return m
 })
 const figure=new T.Object3D()
 const bound=new T.Sphere(new T.Vector3(),1.49)
 function step(beat,eye,frustum){
  const a=eye?eye[0]:0,d=eye?eye[2]:2.12
  for(const m of meshes)m.count=0
  let i=0
  for(const p of people){
   p.alpha=0
   if(p.role==='dj'&&v.task==='decks')continue
   if(frustum){
    bound.center.set(p.x,p.base+.924,-p.d)
    if(!frustum.intersectsSphere(bound))continue
   }
   const range=hypot(p.x-a,p.d-d)
   p.alpha=v.task?Number(range>(v.task==='dance'?2.33:.88)):min(1,max(0,(range-.507)*1.89))
   if(p.alpha<.03)continue
   p.look=p.role==='serve'&&range<4.2?.68*sin(Math.atan2(a-p.x,p.d-d)-p.yaw):0
   draw(p,v.g,beat,i)
   const m=meshes[range<2.64?0:range<7.14?1:2]
   figure.position.set(p.x,p.base,-p.d)
   figure.rotation.y=p.yaw+PI
   figure.scale.setScalar(p.scale)
   figure.updateMatrix()
   m.geometry.attributes.crowdRow.setX(m.count,i++)
   m.setMatrixAt(m.count++,figure.matrix)
  }
  shade(people)
  texture.needsUpdate=true
  for(const m of meshes)if(m.count){
   m.geometry.attributes.crowdRow.needsUpdate=m.instanceMatrix.needsUpdate=true
  }
 }
 return {step,people}
}
