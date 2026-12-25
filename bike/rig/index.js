import * as T from 'three'
import {V} from './metal.js'
import {transfers} from './decals.js'
import {bicycle} from './cycle.js'
import {controls} from './controls.js'
import {rider} from './rider.js'
import {lamps} from './lamps.js'

// The caller controls root.visible and the camera. +Y up, -Z forward,
// origin at the road midway between tyre contacts, distances in metres.
export function createRig(scene){
 const root=new T.Group()
 root.name='Bluebike · 0617'
 root.visible=false
 const map=transfers()
 const material=roughness=>new T.MeshStandardMaterial({
  vertexColors:true,map,roughness,metalness:roughness<.5?.17:.025,side:T.DoubleSide})
 const alloy=material(.442),fabric=material(.76)
 const bike=bicycle(root,alloy),hands=controls(bike.bars,alloy,fabric)
 const sully=rider(root,bike),lights=lamps(root,bike.bars)
 const eye=V(),localEye=V()
 const idle={x:0,y:0,z:0,yaw:0,pitch:0,lean:0,steer:0,spin:0,crank:0,effort:0,brake:0,
  speed:0,first:false,night:0,bell:0,parked:false}
 const sample={}
 function step(pose,dt=0){
  const state=Object.assign(sample,idle,pose)
  const {x,y,z,yaw,pitch,lean,crank,effort,brake}=state
  root.position.set(x,y,z)
  root.rotation.set(pitch,yaw,lean,'YXZ')
  bike.step(state)
  hands.step(state)
  sully.step(state,dt)
  lights.step(state,dt)
  // Slightly behind the head for a useful view of both hands and the
  // basket. Keep pedalling feedback subtle at the camera.
  localEye.set(.006*effort*Math.sin(crank),1.585+.004*effort*Math.cos(2*crank)-.012*brake,.191-.011*effort)
  eye.copy(localEye).applyQuaternion(root.quaternion).add(root.position)
 }
 step(idle)
 // Register the complete hierarchy for Boston Drive's lighting hooks.
 scene.add(root)
 return {root,step,eye,localEye}
}
