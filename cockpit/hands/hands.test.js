import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {unpackCabin} from '../data.js'
import {hub,binnacle,stereo,clockString} from '../panels.js'
import {car,flat} from '../../dynamics/trials.js'
import {physics} from '../../sim.js'
import {drivingHands,prepareHands} from './index.js'
import {gesture} from './gesture.js'
import {radius} from './grip.js'
import {wrist} from './sleeve.js'

const {PI,abs,hypot,cos,sin,min,max,atan2}=Math
const near=(a,b,tol=.00001)=>assert(abs(a-b)<tol,a+' vs '+b)
const bytes=readFileSync(new URL('../../dist/cabin.bin',import.meta.url))
const warmup=prepareHands()
assert.equal(prepareHands(),warmup)
const [{rows}]=await Promise.all([unpackCabin(bytes,()=>new T.Texture()),warmup])

// Verify the fit against the actual cabin, not a second model of the wheel.
const origin=hub(),up=new T.Vector3(0,hub.axis.z,-hub.axis.y)
const rim=[],spokes=[],v=new T.Vector3()
for(const row of rows.filter(r=>r.motion==='wheel')){
 const attr=row.geo.attributes.position
 for(let i=0;i<attr.count;i++){
  v.fromBufferAttribute(attr,i).sub(origin).multiplyScalar(1000)
  const x=v.x,y=v.dot(up),z=v.dot(hub.axis),r=hypot(x,y)
  if(y>148&&abs(x)<38)rim.push(hypot(r-radius,z))
  if(r>141&&r<154)spokes.push(atan2(y,x))
 }
}
assert(rim.length>400&&min(...rim)>14&&max(...rim)<18)
const centers=[.198,-.895,PI-.198,PI+.895]
for(const a of centers)assert(spokes.some(b=>cos(a-b)>.998))
assert(spokes.every(b=>centers.some(a=>cos(a-b)>.982)))

const reduced={matches:false}
globalThis.matchMedia=q=>{assert.equal(q,'(prefers-reduced-motion: reduce)');return reduced}
const group=new T.Group(),g={player:{steer:0},weather:{hour:14.78}}
const hands=drivingHands(group,{},g)
delete globalThis.matchMedia
const frame=group.children[0],meshes=[]
frame.traverse(o=>{if(o.isMesh)meshes.push(o)})
assert(!frame.visible)
assert(frame.position.equals(origin))
assert.equal(meshes.length,4)
assert.equal(new Set(meshes.map(m=>m.material)).size,1)
assert(meshes.reduce((sum,m)=>sum+m.geometry.index.count/3,0)<60000)
const shader={...T.ShaderLib.standard,uniforms:{}}
meshes[0].material.onBeforeCompile(shader)
assert.match(shader.vertexShader,/bdGripRest=restGrip/)
assert.match(shader.fragmentShader,/bdHandDetail\(diffuseColor/)
assert.match(shader.fragmentShader,/throughGlass\(\)/)
for(const {geometry:geo}of meshes){
 const {position,color,normal,cabin,restGrip}=geo.attributes
 for(const attr of [normal,color,cabin,restGrip])assert.equal(attr.count,position.count)
 assert(normal.array.every(Number.isFinite))
}
assert.equal(meshes[0].geometry.index,meshes[2].geometry.index)
assert.notEqual(meshes[0].geometry.attributes.position,meshes[2].geometry.attributes.position)
const eye=new T.Vector3(-.433,1.36,.146),ray=new T.Raycaster(eye)
function visible(point){
 ray.ray.direction.subVectors(point,eye).normalize()
 ray.far=eye.distanceTo(point)
 assert.equal(ray.intersectObject(frame,true).length,0,'blocked '+point.toArray())
}
function grip(turn,held){
 let contact=Infinity
 for(const pivot of frame.children){
  const [palm,arm]=pivot.children,side=pivot.scale.x
  near(v.copy(arm.position).sub(palm.position).distanceTo(wrist.at),0)
  near(arm.quaternion.length(),1)
  const pos=palm.geometry.attributes.position
  const a=side*(pivot.rotation.z-turn)
  let closest=Infinity
  for(let k=0;k<pos.count;k++){
   const x=pos.getX(k)+palm.position.x,y=pos.getY(k),z=pos.getZ(k)+palm.position.z
   const r=hypot(x,y)
   closest=min(closest,hypot(r-radius,z))
   if(r<154&&z>-12&&z<11){
    const theta=a+atan2(y,x)
    for(const center of centers)assert(cos(theta-center)<.992,'spoke contact')
   }
  }
  if(held)assert(closest>14.7&&closest<16.7)
  assert(closest>12.8&&closest<19.8)
  contact=min(contact,closest)
 }
 assert(contact<18.3)
}
function draw(turn,over){
 g.player.steer=turn/13
 hands.step(1/60,true,over)
 group.updateMatrixWorld()
}
// At straight ahead, every digit must meet the leather. Sample from
// separate finger centre lines in rest space and check their actual pose.
// The thumb opposes the four pads curving around the far side of the rim.
draw(0)
const heights=frame.children.map(pivot=>{
 const {position,restGrip}=pivot.children[0].geometry.attributes
 const contact=new Uint16Array(5),wrapped=new Uint16Array(5)
 let height=0,count=0
 for(let k=0;k<position.count;k++){
  const x=restGrip.getX(k),y=restGrip.getY(k),z=restGrip.getZ(k)
  const finger=Math.round(1.5-y/18.8)
  const thumb=x<-6&&y>26&&z>3
  if(!thumb&&(z>4||finger<0||finger>3||abs(y-(1.5-finger)*18.8)>8))continue
  const digit=thumb?0:1+finger
  const u=hypot(radius+position.getX(k),position.getY(k))-radius
  const depth=position.getZ(k)
  if(hypot(u,depth)<17.3)contact[digit]++
  if(u<0&&(thumb?depth>9:depth<-20))wrapped[digit]++
  if(thumb){height+=position.getY(k);count++}
 }
 assert(contact.every(n=>n>=4),'floating finger')
 assert(wrapped.every(n=>n>=40),'unwrapped digit')
 return height/count
})
assert(heights[0]-heights[1]>8,'thumbs should rest at different heights')
for(let i=-32;i<=32;i++){
 const turn=i*PI/16
 hands.step(0,false)
 draw(turn)
 grip(turn,true)
 visible(binnacle(-103,-26,-33))
 visible(binnacle(96,-.7,-33))
 visible(binnacle(129,-32,-33))
 visible(binnacle(0,0,-20))
 for(let j=0;j<12;j++)visible(binnacle(47*cos(j*PI/6),47*sin(j*PI/6),-20))
}
for(let j=0;j<116;j++){
 const turn=7.61*sin(j*.085)*sin(j*.109)
 draw(turn)
 grip(turn,false)
}
for(const id of ['radio','blades','next','fan']){
 for(let i=0;i<15;i++)draw(.224,id)
 visible(new T.Vector3(-.265,1.011,-.321))
 visible(stereo(-94,-77,32))
 visible(stereo(94,-77,32))
 visible(stereo(-76,48,30))
 for(let i=0;i<34;i++)draw(0)
}

// Decode the four actual seven-segment digits through the status attributes.
const watch=meshes[1].geometry.attributes,marks=[]
for(let i=0;i<watch.cabin.count;i++)if(watch.cabin.getY(i)===26)marks.push(i)
assert.equal(marks.length,30*4)
for(const hour of [0,1.81,12.173,17.25,23.999]){
 g.weather.hour=hour
 draw(0)
 let time=''
 for(let i=0;i<4;i++){
  let mask=0
  for(let j=0;j<7;j++)if(watch.color.getX(marks[4*(2+7*i+j)])<.3)mask+=1<<j
  time+=mask?[63,6,91,79,102,109,125,7,127,111].indexOf(mask):' '
 }
 assert.equal(time,clockString(hour).replace(':',''))
}
const stamp=hands.stamp
hands.enabled=false
draw(.51)
assert(!frame.visible&&frame.scale.x===0&&hands.stamp>stamp)
hands.enabled=true
reduced.matches=true
draw(0)
const arm=meshes[1].quaternion.clone(),version=meshes[0].geometry.attributes.position.version
for(let i=0;i<120;i++)draw(0,'radio')
assert(arm.equals(meshes[1].quaternion))
assert.equal(meshes[0].geometry.attributes.position.version,version)
for(const turn of [-7.6,7.6]){
 for(let i=0;i<10;i++)draw(turn)
 near(abs(frame.children[0].rotation.z+.255),.18)
 near(abs(frame.children[1].rotation.z-.234),.18)
}

// Steering reversals from the live Highlander model, at several frame rates.
for(const rate of [24,60,144]){
 const {left,right,step}=gesture(),p=car(),dt=1/rate
 let released=0
 for(let i=0;i<rate*4;i++){
  const t=i*dt,turn=t<.05?0:t<.9?1:t<1.4?0:t<2?-1:t<2.8?1:0
  const l=left.angle,r=right.angle
  physics(p,{turn},flat,dt)
  step(p.steer*13,dt)
  if(i>0)assert(max(abs(l-left.angle),abs(r-right.angle))<=dt*7.501)
  assert(min(left.release,right.release)<=.43)
  assert(max(abs(left.angle),abs(right.angle))<.55)
  released=max(released,left.release,right.release)
 }
 assert(released>.75)
 near(left.angle,.255,.001);near(right.angle,.234,.001)
 near(left.release,0,.001);near(right.release,0,.001)
}
console.log('Steering grips, instrument visibility, watch and reduced motion passed.')
