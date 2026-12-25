// Fast offline checks for pose continuity, hand silhouette and framing.
import assert from 'node:assert/strict'
import {Matrix4,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {createReaction} from './index.js'
import {ease} from './rig.js'

import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {reverse} from './reverse.js'
import {jaw} from '../speech.js'

const pack=JSON.parse(gunzipSync(readFileSync(new URL('./driver.bd',import.meta.url))))
const {root,pose,joints}=createReaction(pack)
const node=name=>root.getObjectByName(name)
const eyes=node('Head'),wrist=node('Left forearm'),arm=node('arm')
const face=node('face'),teeth=node('teeth')
const jersey=node('Boston • sewn jersey')
const {position,pattern,seams}=jersey.geometry.attributes
const clavicle=[],cuff=[],collar=[],support=[]
for(let j=0;j<position.count;j++){
 if(seams.getX(j)<.0001)collar.push(j)
 if(pattern.getX(j)>.24&&seams.getZ(j)>.149)cuff.push(j)
 if(pattern.getX(j)>.185&&pattern.getY(j)>.394)support.push(j)
 if(Math.abs(pattern.getX(j)-.1845)<.0125&&Math.abs(pattern.getZ(j)-.017)<.012&&pattern.getY(j)>.60)clavicle.push(j)
}
assert.ok(collar.length&&clavicle.length&&cuff.length)
function joint(points){
 const dst=new Vector3(),v=new Vector3()
 for(const i of points){
  jersey.getVertexPosition(i,v)
  dst.add(v)
 }
 return jersey.localToWorld(dst.divideScalar(points.length))
}
const point=(part,x,y,z)=>part.localToWorld(new Vector3(x,y,z))
const snapshot=()=>{
 const values=[]
 root.traverse(m=>values.push(...m.matrixWorld.elements,...(m.morphTargetInfluences||[])))
 values.push(...arm.userData.wrist.elements,...arm.userData.humerus.toArray())
 return values
}
const car=node('Sedans nearby'),cap=node('Boston • piped wool ball cap')
const ray=new Raycaster(),d=new Vector3(),eye=node('eyeL')
let crown=0
for(let i=1;i<cap.geometry.attributes.position.count;i++){
 const p=cap.geometry.attributes.position
 if(p.getY(i)>p.getY(crown))crown=i
}
function visible(frame){
 const lens=new Vector3().fromArray(reverse(frame)[0])
 const landmarks=[
  cap.localToWorld(cap.getVertexPosition(crown,new Vector3())),
  eye.getWorldPosition(new Vector3()),node('eyeR').getWorldPosition(new Vector3()),
  point(face,0,-.036,.12),point(face,0,-.109,.092)
 ]
 for(const p of landmarks){
  ray.set(lens,d.copy(p).sub(lens).normalize())
  ray.far=lens.distanceTo(p)-.0005
  assert.equal(ray.intersectObject(car).length,0,'Pillar, mirror or roof occludes the driver at '+frame)
 }
 const target=lens.sub(landmarks[1]).normalize()
 assert.ok(eye.getWorldDirection(d).dot(target)>Math.cos(.2),'Eye line drifted at '+frame)
}
function renderedArmPoint(j,v){
 // Match the final wrist transform in the skin vertex shader.
 arm.getVertexPosition(j,v)
 if(v.y>.23)v.lerp(d.copy(v).applyMatrix4(arm.userData.wrist),ease(.23,.277,v.y))
 return v
}
// Bound the actual sedan triangles rather than treating the mirror as
// part of the door. The only part outboard of the handle is the mirror.
// Negative X is outboard, negative Z is toward the front of the car.
const watch=node('Leather strap'),glass=node('Sedans nearby · Glass')
const handle=-.96,mirror={edge:Infinity,back:-Infinity}
for(const part of [car,glass]){
 const world=new Matrix4()
 part.getMatrixAt(0,world)
 world.premultiply(part.matrixWorld)
 const {index,attributes:{position}}=part.geometry
 const n=index?.count||position.count
 for(let i=0;i<n;i+=3){
  let x=Infinity,z=-Infinity
  for(let k=i;k<i+3;k++){
   d.fromBufferAttribute(position,index?index.getX(k):k).applyMatrix4(world)
   x=Math.min(x,d.x)
   z=Math.max(z,d.z)
  }
  mirror.edge=Math.min(mirror.edge,x)
  if(x<handle)mirror.back=Math.max(mirror.back,z)
 }
}
assert.ok(Number.isFinite(mirror.back))
function outside(frame){
 const [eye]=reverse(frame)
 let x=-Infinity,z=Infinity
 for(const part of [arm,watch]){
  const {position,rest}=part.geometry.attributes
  for(let i=0;i<position.count;i++){
   if(part===arm){
    if(rest.getY(i)<.18)continue
    renderedArmPoint(i,sample)
   }else part.getVertexPosition(i,sample)
   sample.applyMatrix4(part.matrixWorld)
   x=Math.max(x,sample.x)
   z=Math.min(z,sample.z)
  }
 }
 assert.ok(x<handle-.10&&z>mirror.back+.15,'Wrist, hand or watch near sedan at '+frame)
 // Trace the most inboard, forward corner of this box to the lens.
 // At the back of the mirror, the entire hand must project outboard.
 const u=(mirror.back-z)/(eye[2]-z)
 assert.ok(x+u*(eye[0]-x)<mirror.edge,'Mirror obscures wrist at '+frame)
}
// At the key bends, trace inward from outside the ribbing to the posed
// skin. This catches both the biceps breaking through and a floating hem.
function fitSleeve(elbow,axis,frame){
 const probe=new Raycaster()
 for(const i of cuff){
  const p=jersey.localToWorld(jersey.getVertexPosition(i,sample))
  const radius=p.clone().sub(elbow)
  radius.addScaledVector(axis,-radius.dot(axis))
  const width=radius.length()
  p.addScaledVector(radius.normalize(),.1-width)
  probe.set(p,radius.negate())
  const hit=probe.intersectObject(arm)[0]
  assert.ok(hit,'Missing upper arm under the sleeve at '+frame)
  const gap=width+hit.distance-.1
  assert.ok(gap>.001&&gap<.022,'Cuff no longer fits at '+frame)
 }
}
root.traverse(m=>{
 if(!m.geometry)return
 const {attributes,morphAttributes}=m.geometry
 for(const attr of [...Object.values(attributes),...Object.values(morphAttributes).flat()]){
  assert.ok(attr.array.every(Number.isFinite),m.name+' contains invalid geometry')
 }
})
pose(0,0)
assert.deepEqual(arm.morphTargetInfluences,[1,0,0])
assert.equal(face.morphTargetInfluences[0],0)
assert.equal(teeth.morphTargetInfluences[0],0)
pose(2.24,1)
assert.equal(face.morphTargetInfluences[0],1)
assert.equal(teeth.morphTargetInfluences[0],1)
const mark=snapshot()
const skin=[face,arm].map(m=>m.geometry.attributes.position.array.slice())
const camera=new PerspectiveCamera(),tip=new Vector3(),sample=new Vector3()
const middle=[]
for(let i=0;i<arm.geometry.attributes.rest.count;i++)
 if(arm.geometry.attributes.rest.getY(i)>.443)middle.push(i)
assert.ok(middle.length,'Missing fingertip')
let lastTip,lastFinger,lastElbow,lastWrist,lastTurn
for(let frame=0;frame<126;frame++){
 const t=frame/30
 pose(t,jaw[frame])
 outside(frame)
 assert.ok(snapshot().every(Number.isFinite),'Non-finite pose at frame '+frame)
 assert.equal(face.morphTargetInfluences[0],teeth.morphTargetInfluences[0])
 assert.equal(face.morphTargetInfluences[0],jaw[frame])
 assert.equal(face.morphTargetInfluences.length,6,'Facial tracks must not accumulate on seek')
 assert.equal(face.morphTargetInfluences[4],node('brows').morphTargetInfluences[1])
 visible(frame)
 // Test the actual moving bones, sewn boundaries and door contact. A
 // fixed collar by itself would miss the head being far out in front.
 const elbow=point(wrist,0,0,0)
 const upper=joints.near.clone().sub(elbow)
 const forearm=point(wrist,0,pack.arm.wrist,0).sub(elbow)
 const neck=eyes.position.clone().sub(joints.collar)
 assert.ok(Math.hypot(neck.x,neck.z)<.057&&Math.abs(neck.y-.135)<.007,'Neck stretched at '+frame)
 assert.ok(joint(collar).distanceTo(joints.collar)<.009,'Collar separated at '+frame)
 // The humerus is measured from the actor. A supported upper arm
 // crosses the window, then the elbow drops over the outside of the
 // door in front of the shoulder. Check the pose before projection too.
 assert.ok(Math.abs(upper.length()-.2484)<.001)
 assert.ok(Math.abs(forearm.length()-.25)<.002)
 assert.ok(upper.y>.062&&upper.y<.087,'Elbow left the support at '+frame)
 assert.ok(upper.z>.071&&upper.z<.109,'Elbow must lead the shoulder at '+frame)
 assert.ok(elbow.x<-.996&&elbow.z<-.17&&elbow.y<.983,'Outside the front door at '+frame)
 const angle=upper.angleTo(forearm)
 assert.ok(arm.userData.humerus.clone().applyQuaternion(wrist.quaternion)
  .distanceTo(upper.clone().normalize())<1e-6,'Elbow shading drifted at '+frame)
 assert.ok(angle>1.64&&angle<2.48,'Elbow hyperextension or pinch at '+frame)
 assert.ok(Math.abs(joint(clavicle).distanceTo(elbow)-.286)<.004)
 assert.ok(Math.abs(joint(cuff).distanceTo(elbow)-.093)<.003)
 if([0,14,23,46,63,85,125].includes(frame))fitSleeve(elbow,upper.clone().normalize(),frame)
 let lowest=Infinity
 for(const j of support){
  jersey.localToWorld(jersey.getVertexPosition(j,d))
  if(d.x<-.833&&d.x>-.852&&d.y>.934&&d.z>-.285&&d.z<.11)lowest=Math.min(lowest,d.y)
 }
 assert.ok(Math.abs(lowest-.985)<.004,'Sleeve left the weatherstrip at '+frame)
 // Track the same skin vertices from the closed hand through the
 // transition. The highest point alone swaps fingers during the lift.
 const fingertip=new Vector3()
 for(const i of middle)fingertip.add(renderedArmPoint(i,sample))
 wrist.localToWorld(fingertip.divideScalar(middle.length))
 const hand=forearm.clone().add(elbow)
 if(lastElbow){
  assert.ok(lastElbow.distanceTo(elbow)<.004,'Elbow shifted at '+frame)
  assert.ok(lastWrist.distanceTo(hand)<.022,'Wrist jump at '+frame)
  assert.ok(lastFinger.distanceTo(fingertip)<.044,'Finger jump at '+frame)
  assert.ok(lastTurn.angleTo(wrist.quaternion)<.155,'Forearm twist at '+frame)
 }
 lastFinger=fingertip;lastWrist=hand;lastElbow=elbow;lastTurn=wrist.quaternion.clone()
 assert.ok(arm.morphTargetInfluences.reduce((a,b)=>a+b,0)<=1.00001)
 if(frame<37)continue
 if(frame<109)assert.deepEqual(arm.morphTargetInfluences,[0,0,0])
 tip.y=-Infinity
 for(let j=0;j<arm.geometry.attributes.position.count;j++){
  renderedArmPoint(j,sample)
  if(sample.y>tip.y)tip.copy(sample)
 }
 const finger=wrist.localToWorld(tip.clone()),gaze=point(eyes,0,0,-.092)
 // Last half second relaxes the DIP and PIP joints on the return.
 if(frame<=108)assert.ok(tip.y>.438&&tip.y<.45)
 else assert.ok(tip.y>.405&&tip.y<.45)
 if(frame===125)assert.ok(tip.y<.425)
 if(lastTip)assert.ok(lastTip.distanceTo(finger)<.045,'Jump on '+frame)
 lastTip=finger
 if(frame<113)assert.ok(finger.y>gaze.y+.134,'Gesture lost on '+frame)
 for(const vertical of [false,true]){
  const [eye,target,fov]=reverse(frame,vertical)
  camera.fov=fov
  camera.aspect=vertical?9/16:16/9
  camera.position.fromArray(eye)
  camera.lookAt(...target)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  const a=finger.clone().project(camera),b=gaze.clone().project(camera)
  if(vertical){
   // The portrait edit punches in at the cut. Check the final image,
   // including the thumb and wrist when the forearm swings back.
   for(let j=0;j<arm.geometry.attributes.position.count;j++){
    renderedArmPoint(j,sample)
    if(sample.y<.19)continue
    sample.applyMatrix4(arm.matrixWorld).project(camera)
    const x=.5+((sample.x+1)/2-.448)/.855
    const y=.5+((1-sample.y)/2-.498)/.855
    assert.ok(x>.093&&x<.907&&y>.093&&y<.907,'Portrait crop lost the hand at '+frame)
   }
  }
  assert.ok(Math.max(Math.abs(a.x),Math.abs(a.y),Math.abs(b.x),Math.abs(b.y))<.92,
   'Framing escaped safe area at frame '+frame)
  assert.ok(a.x-b.x>.40,'Hand and face overlap at frame '+frame)
 }
}
pose(2.24,1)
assert.deepEqual(snapshot(),mark,'Seeking to a cue must reproduce its pose')
for(const [i,mesh] of [face,arm].entries())
 assert.deepEqual(mesh.geometry.attributes.position.array,skin[i],'Skin changed on seek')
console.log('Driver reaction • 126 expressions, gaze, neck, sleeve, elbow, wrist, mirror clearance and both camera formats passed')
