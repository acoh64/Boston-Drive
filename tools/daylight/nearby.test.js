import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {skyline,renderNearby} from '../../daylight/skyline.js'
import {viewProbe} from '../../coach/probe.js'
import {inserts,liveMirrors} from '../../cockpit/mirrors.js'
import {setup} from '../../glazing/views.js'
import {buildNow} from '../../construction.js'
import {hillside} from '../../woods/woodland.js'
import {stock} from '../../woods/species.js'
import {canvas} from '../river/map.js'

const scene=new T.Scene(),main=new T.PerspectiveCamera(52,16/9,.1)
const blocks=[{rows:[{top:28,ground:0,X:0,Z:0,nv:24,nf:12}]}]
const [tower,ground]=skyline(scene,{height:()=>0},blocks,()=>new T.BoxGeometry(),main).children
assert.equal(ground.geometry.index.count/3,153600)
const shader={fragmentShader:T.ShaderLib.lambert.fragmentShader}
ground.material.onBeforeCompile(shader)
assert(shader.fragmentShader.includes('dot(vViewPosition,vViewPosition)<1170.*1170.'))

// Check all eight corners independently of the culling calculation.
let draws=0
const renderer={
 shadowMap:{needsUpdate:true},getRenderTarget(){return null},setRenderTarget(){},
 render(world,camera){
  assert.equal(world,scene)
  assert(tower.visible&&!ground.visible)
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
   const p=new T.Vector3(x,y,z).unproject(camera)
   assert(p.distanceTo(camera.position)<1170)
  }
  draws++
 }
}
const root=new T.Group(),probe=viewProbe(scene,renderer,{root},{active:true})
for(let i=0;i<6;i++){
 assert(probe.begin(main,i*30,true))
 probe.end()
 assert(ground.visible)
}
assert(probe.faces.every(f=>f.origin.w))
// Give each live mirror one triangle in front of the driver.
for(const name of ['rear','trim'])root.add(Object.assign(new T.Group(),{name}))
const source=new T.BufferGeometry(),n=Math.max(...inserts.map(q=>q.hi))+1
const p=new T.BufferAttribute(new Float32Array(3*n),3)
source.setAttribute('position',p)
source.setIndex(inserts.flatMap(({lo})=>[lo,lo+1,lo+2]))
for(const {lo} of inserts){
 p.setXYZ(lo,-.1,0,-2);p.setXYZ(lo+1,.1,0,-2);p.setXYZ(lo+2,0,.1,-2)
}
const mirrors=liveMirrors({root,custom:{group:new T.Group()}},source)
for(let i=0;i<3;i++){
 mirrors(scene,renderer,true,i*20,main)
 assert(ground.visible)
}
const backup=new T.PerspectiveCamera(50,2.8,.22,475)
renderNearby(renderer,scene,backup)
assert(ground.visible)
assert.equal(draws,10)

// A short far plane alone is insufficient for a wide or oblique frustum.
const windowView=new T.PerspectiveCamera()
assert(setup(windowView,main,{nx:.6,nz:.8,c:5,l:.1,r:.7}))
const wide=new T.PerspectiveCamera(90,3,.1,475)
assert(new T.Vector3(1,1,1).unproject(wide).length()>1170)
const normal={render(){assert(ground.visible&&tower.visible)}}
for(const camera of [main,windowView,wide,new T.OrthographicCamera()])renderNearby(normal,scene,camera)
scene.overrideMaterial=new T.MeshDepthMaterial()
renderNearby(normal,scene,backup)
scene.overrideMaterial=null
assert.throws(()=>renderNearby({render(){assert(!ground.visible);throw Error('capture failed')}},scene,backup),/capture failed/)
assert(ground.visible)
ground.visible=false
renderNearby(renderer,scene,backup)
assert(!ground.visible)
console.log('Distant terrain · six probe faces, three mirrors and reverse skip 153,600 triangles per pass')

// Use the production tree shader and city inventory, including the camera
// offset between a moving car and the last forest update.
canvas()
const area=new T.Scene(),g={height:()=>0,onRoad:()=>false}
const bytes=gunzipSync(readFileSync(new URL('../../dist/forest.bin',import.meta.url)))
const trees=stock(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
const fill=buildNow(hillside(area,g,trees)),{banks,layers}=g.grove
const {mesh}=banks
assert.equal(mesh.geometry.instanceCount,trees.length)
assert.equal(mesh.material.uniforms.maxNear.value,258**2)
const car=new T.Group(),observer=main.clone()
car.position.set(-163.47,4,425.43)
car.rotation.set(.17,-1.22,.14,'YXZ')
observer.position.copy(car.position).add(new T.Vector3(.1,9,6))
observer.rotation.set(-.72,2.9,.4)
const eye=new T.Vector3(0,1.244,.109).applyQuaternion(car.quaternion).add(car.position)
let seen=0,expected=false
const capture={...renderer,render(world,cam){
 assert.equal(world,area)
 assert.equal(mesh.visible,expected)
 assert(layers.every(({mesh:m})=>m.visible))
 assert.equal(this.shadowMap.needsUpdate,false)
 seen++
}}
function check(offset,visible,adjust){
 fill(eye.x+offset,eye.z)
 expected=visible
 const q=viewProbe(area,capture,{root:car},{active:true},banks)
 adjust?.(q.camera)
 const before=seen,wasVisible=mesh.visible
 for(let i=0;i<6;i++){
  assert(q.begin(observer,i*30,true))
  q.end()
  assert.equal(mesh.visible,wasVisible)
  assert(car.visible&&capture.shadowMap.needsUpdate)
 }
 assert.equal(seen-before,6)
 assert(q.faces.every(f=>f.origin.w))
}
check(19,false)
check(52,true)
check(0,true,c=>{c.far=210;c.updateProjectionMatrix()})
// Tilt each face away from the axis. A far corner now reaches 265 m
// horizontally even with the same lens, far plane and car position.
check(0,true,c=>{
 const aim=c.lookAt.bind(c)
 c.lookAt=(...args)=>{aim(...args);c.rotateX(Math.PI/4)}
})
area.overrideMaterial=new T.MeshDepthMaterial()
check(0,true)
area.overrideMaterial=null
mesh.visible=false
check(0,false)
mesh.visible=true
const fail=viewProbe(area,{...capture,render(){assert(!mesh.visible);throw Error('probe failed')}},{root:car},{active:true},banks)
assert.throws(()=>fail.begin(observer,0,true),/probe failed/)
assert(mesh.visible&&car.visible&&capture.shadowMap.needsUpdate)
renderNearby({render(){assert(mesh.visible)}},area,backup)
console.log('Tree banks ·',trees.length,'surveyed trees · short, long and offset probe views')
