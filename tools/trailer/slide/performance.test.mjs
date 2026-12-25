// Run with node tools/trailer/slide/performance.test.mjs. No browser needed.
import assert from 'node:assert/strict'
import {Box3,DirectionalLight,MathUtils,PerspectiveCamera,Scene,Vector3} from 'three'
import {steelSlide} from '../../../slideModel.js'
import {track,trackLength,radius,opening} from '../../../slideTrack.js'
import {slideRider} from '../../../slideRider.js'
import {slideUnit} from '../slide.js'
import {descent,performanceFor,tip} from './performance.js'

const {root}=slideRider()
const act=performanceFor(root),{hit,duration}=act
const {speed,launch}=descent
assert.ok(speed>9.75&&speed<10.75)
assert.ok(launch>.76&&launch<.9)
assert.ok(hit>.22&&hit<.32)
assert.ok(duration>1&&duration<1.2)
assert.ok(descent.at(-launch)<.565)
assert.equal(descent.at(0),1)

// During flight the center of mass has a constant horizontal velocity and
// falls on a parabola even while the arms and knees are changing direction.
const dt=hit/70
let previous=act.pose(0).com,velocity
for(let i=1;i<70;i++){
 const {com,clearance}=act.pose(dt*i)
 assert.ok(clearance>0)
 const v=com.clone().sub(previous).divideScalar(dt)
 if(velocity){
  const a=v.clone().sub(velocity).divideScalar(dt)
  assert.ok(a.distanceTo(new Vector3(0,-9.81,0))<1e-6)
 }
 assert.ok(Math.abs(v.dot(tip.right))<1e-7)
 assert.ok(Math.abs(Math.hypot(v.x,v.z)-speed)<1e-6)
 velocity=v
 previous=com
}
let last=Infinity
const supports=new Set()
for(let i=0;i<250;i++){
 const {contact,clearance,speed}=act.pose(hit+i/120)
 assert.ok(speed>=-1e-9&&speed<=last)
 assert.ok(clearance>=0&&clearance<.005)
 assert.ok(!contact.startsWith('Head'))
 supports.add(contact)
 last=speed
}
assert.ok(last<1e-9&&supports.has('Shoulder 1')&&supports.has('Spine'))
assert.ok(act.pose(hit+duration).skid>4)
assert.deepEqual(act.pose(hit+duration).com.toArray().filter((_,i)=>i!==1),
 act.pose(hit+duration+.6).com.toArray().filter((_,i)=>i!==1))

// The skinned fingertips should touch with the heel of the hand during
// each brace. A bulky sleeve hitting first can lift the whole palm.
const suit=root.children.find(m=>m.isSkinnedMesh)
const pads=suit.skeleton.bones.filter(b=>b.name.startsWith('Brace '))
assert.equal(pads.length,30)
for(const [t,s] of [[.35,1],[.93,-1],[1.4,1],[1.74,1],[2.15,1]]){
 act.pose(t)
 const patch=new Map(),p=new Vector3()
 for(const i of new Set(suit.geometry.index.array)){
  const bone=suit.skeleton.bones[suit.geometry.attributes.skinIndex.getX(i)]
  if(bone.name!=='Palm '+s&&!bone.name.startsWith('Brace '+s+' '))continue
  const y=suit.getVertexPosition(i,p).applyMatrix4(suit.matrixWorld).y
  patch.set(bone.name,Math.min(y,patch.get(bone.name)??Infinity))
 }
 for(const name of ['Palm '+s,...[0,1,2,3,4].map(k=>'Brace '+s+' '+k+' 2')]){
  assert.ok(patch.get(name)>.002&&patch.get(name)<.008,name+' above the plaza at '+t)
 }
}
const hands=[-1,1].map(s=>root.getObjectByName('Palm '+s))
let pose
for(let i=-84;i<217;i++){
 act.pose(i/100)
 if(pose)hands.forEach((hand,k)=>assert.ok(hand.quaternion.angleTo(pose[k])<.11,'sudden wrist turnover'))
 pose=hands.map(h=>h.quaternion.clone())
}

// Project all visible vertices in both cuts, rather than using the bind-pose
// bounds of the standing character. Feet can leave frame during the push-in.
const parts=[]
root.traverse(m=>{if(m.isMesh)parts.push([m,new Set(m.geometry.index.array)])})

// Check the enclosed elbow, open bed and flattening runout separately.
// The bend reaches his shoes before his hips. Find the local normal under
// each point and invert the steel's interpolation from round to flat.
const n=1200,stations=Array.from({length:n+1},(_,j)=>track(j/n))
function checkChute(point,u){
 let j=Math.round(u*n)
 const delta=new Vector3()
 for(let i=0;i<2;i++){
  const f=stations[Math.min(n,j)]
  const d=delta.subVectors(point,f.center).dot(f.forward)
  j=Math.min(n,j)+Math.round(d*n/trackLength)
 }
 if(j>n)return
 const f=stations[j]
 delta.subVectors(point,f.center)
 const y=delta.dot(f.up),x=Math.abs(delta.dot(f.right))
 if(y>0&&j/n>opening)return
 const flare=MathUtils.smoothstep(j/n,.76,.965)
 if(flare===0){assert.ok(Math.hypot(y,x)<radius+.002);return}
 let a=0,b=Math.PI/2
 for(let k=0;k<10;k++){
  const m=(a+b)*.5
  if(MathUtils.lerp(radius*Math.sin(m),.59*m*2/Math.PI,flare)<x)a=m
  else b=m
 }
 assert.ok(y>=-radius*MathUtils.lerp(Math.cos(a),1,flare)-.002)
}
for(const phone of [false,true]){
 const scene=new Scene(),key=new DirectionalLight()
 steelSlide(scene,null)
 key.castShadow=true
 scene.add(root,key)
 const camera=new PerspectiveCamera(42,phone?9/16:16/9,.024,220)
 let draws=0
 const render=()=>{draws++}
 const renderer={render,domElement:{width:1,height:1},extensions:{has:()=>false},shadowMap:{}}
 const lens=slideUnit(renderer,phone)
 lens.frame(32,false)
 renderer.render(scene,camera)
 assert.equal(draws,0)
 const point=new Vector3()
 for(let i=33;i<=122;i++){
  lens.frame(i,true)
  renderer.render(scene,camera)
  root.updateMatrixWorld(true)
  camera.updateMatrixWorld(true)
  const body=new Box3(),head=new Box3()
  const u=descent.at((i-33)/30-launch)
  for(const [m,indices] of parts)for(const k of indices){
   m.getVertexPosition(k,point).applyMatrix4(m.matrixWorld)
   if(i<=58&&!phone)checkChute(point,u)
   assert.ok(point.y>=0,'mesh through mat at '+i)
   point.project(camera)
   body.expandByPoint(point)
   if(m.isSkinnedMesh&&m.skeleton.bones[m.geometry.attributes.skinIndex.getX(k)].name==='Head')head.expandByPoint(point)
  }
  for(const axis of ['x','y']){
   assert.ok(head.min[axis]>-.94&&head.max[axis]<.94,'head clipped at '+i)
   if(i<=100)assert.ok(body.min[axis]>-.94&&body.max[axis]<.94,'limb clipped at '+i)
  }
 }
 assert.equal(draws,90)
 lens.restore()
 assert.equal(renderer.render,render)
}
console.log('City Hall slide passed. Release, impact and stop at',...[launch,launch+hit,launch+hit+duration].map(t=>t.toFixed(3)+'s'))
