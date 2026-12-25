import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas} from '../../tools/river/map.js'
import {hand,axle,radius} from './metal.js'
import {wrist} from './controls.js'
import {createRig} from './index.js'

canvas()
const scene=new T.Scene()
const {root,step,localEye,eye}=createRig(scene)
assert.equal(root.visible,false)
assert.equal(root.parent,scene)
root.visible=true
const object=name=>root.getObjectByName(name)
const v=(...xyz)=>new T.Vector3(...xyz)
const position=o=>o.getWorldPosition(v())
const point=(o,...xyz)=>o.localToWorld(v(...xyz))
const pose=(p,dt=.05)=>{step(p,dt);scene.updateMatrixWorld(true)}
const near=(a,b,epsilon=1e-5)=>assert.ok(Math.abs(a-b)<epsilon,a+' vs '+b)
const suit=object('Sully · riding')
const controls=object('Fork and controls')
pose({})
const front=object('Front · dynamo'),rear=object('Rear · variable hub')
near(position(front).z,-axle)
near(position(rear).z,axle)
near(position(front).y,radius)
near(position(rear).y,radius)
near(position(object('Sneaker -1')).y,.127)

let draws=0,triangles=0
root.traverse(o=>{
 if(!o.isMesh)return
 draws++
 const g=o.geometry
 for(const {array} of Object.values(g.attributes))assert.ok(array.every(Number.isFinite),o.name)
 assert.ok(g.index.array.every(i=>i<g.attributes.position.count),o.name+' triangle range')
 triangles+=g.index.count/3
})
assert.ok(draws<=22&&triangles<76000)
const initial={speed:5,effort:.6,first:true}
for(let i=0;i<36;i++)pose(initial)
assert.ok(suit.geometry.drawRange.count<suit.sunGeometry.index.count)
const camera=new T.PerspectiveCamera(78,16/9,.04,1000)
camera.position.copy(eye);camera.rotation.set(-.287,0,0,'YXZ')
camera.updateMatrixWorld()
for(const s of [-1,1]){
 const ndc=point(controls,s*hand[0],hand[1],hand[2]).project(camera)
 assert.ok(ndc.x*s>.2&&ndc.x*s<.79&&ndc.y<-.2&&ndc.y>-.86,'grip in first person')
}
// Check the actual skinned wrist and foot transforms, including root
// rotation at city coordinates, during multiple turns and crank cycles.
for(let i=0;i<720;i++){
 const a=i*Math.PI/90
 const state={speed:5,effort:.5+.5*Math.sin(a),brake:.5+.5*Math.cos(2*a),x:913,y:26,z:-3201,
  yaw:a*.32,lean:.51*Math.sin(a),pitch:.165*Math.sin(.78*a),steer:.737*Math.cos(.73*a),
  spin:i*.18,crank:a*.96,first:i%2===0}
 pose(state)
 near(eye.distanceTo(root.localToWorld(localEye.clone())),0)
 near(front.rotation.x,rear.rotation.x)
 near(front.rotation.x,-(state.spin/radius)%(Math.PI*2))
 for(const s of [-1,1]){
  const handle=controls.localToWorld(wrist(s))
  near(handle.distanceTo(position(object('Palm '+s))),0)
  const contact=point(object('Sneaker '+s),0,-.108,-.119)
  near(contact.distanceTo(position(object('Pedal '+s))),0)
 }
}
pose({night:1,bell:1,brake:.92,speed:3})
assert.equal(suit.geometry.drawRange.count,suit.sunGeometry.index.count)
assert.ok(object('Dynamo · pool of light').visible)
assert.ok(object('Twist bell').rotation.x<-.1)
assert.ok(object('Front brake').rotation.y>.1&&object('Rear brake').rotation.y<-.1)
pose({parked:true,night:1})
assert.ok(!suit.visible&&!object('Sully · 617 gloves').visible)
assert.ok(!object('Dynamo · pool of light').visible)
near(object('Side stand').rotation.x,0)
pose({speed:3})
assert.ok(suit.visible&&object('Sully · 617 gloves').visible)
console.log('Bicycle rig passed · '+draws+' mesh batches · '+triangles+' triangles · 720 pedal and steering poses')
