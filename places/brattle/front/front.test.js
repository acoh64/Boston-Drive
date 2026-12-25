import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas} from '../../../tools/river/map.js'
import {air} from '../../../atmosphere.js'
import {nightMix} from '../../../nightState.js'
import {buildFront} from './index.js'
import {centers} from './shell.js'

canvas()
const group=new T.Group(),{door,backdrop}=buildFront(group)
group.updateMatrixWorld(true)
let triangles=0
const meshes=[],textures=new Set()
group.traverse(m=>{
 if(!m.geometry)return
 meshes.push(m)
 const {index,attributes:a,boundingBox}=m.geometry
 assert.ok(!boundingBox.isEmpty(),m.name)
 for(const v of Object.values(a)){
  assert.equal(v.count,a.position.count,m.name)
  assert.ok(v.array.every(Number.isFinite),m.name)
 }
 assert.ok(index.array.every(i=>i<a.position.count),m.name)
 triangles+=index.count/3
 if(m.material.map)textures.add(m.material.map)
})
assert.equal(meshes.length,6)
assert.equal(textures.size,1)
for(const m of textures)assert.ok(m.image.width<=1280)
assert.ok(triangles>11000&&triangles<18500,triangles+' triangles')
assert.ok(door.parent===group&&door.children.length===2)
assert.ok(backdrop.parent===group)
assert.ok(Math.abs(door.position.x+2.211)<.001)

const solid=meshes.find(m=>m.name.endsWith('bookcases'))
const glass=meshes.find(m=>m.name.endsWith('and sash'))
const material=solid.material
const shader={...T.ShaderLib.lambert,uniforms:{}}
material.onBeforeCompile(shader)
for(const [key,value]of [['westNight',nightMix],['westRain',air.bdRain],['westSnow',air.bdSnow]]){
 assert.ok(shader.uniforms[key]===value)
}
assert.match(shader.vertexShader,/westPt=position/)
assert.match(shader.fragmentShader,/diffuseColor.rgb=bond/)
assert.ok(glass.material.transparent&&!glass.material.depthWrite)

function cast(origin,direction,meshes,length=5){
 const ray=new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...direction),0,length)
 return ray.intersectObjects(meshes,false)
}
// From inside the sale lot look back to the eastern party wall, where
// the cart shelves and two-storey gallery hang on a 3.5% taper.
for(const d of [.94,2.78,4.16,9.7,15.35,18.4])for(const y of [.38,3.82,7.09,10.91]){
 const [hit]=cast([8.92,y,-d],[-1,0,0],[solid])
 assert.ok(hit&&Math.abs(hit.point.x-(5.45+.035*d))<.00002,'Missing brick at '+d)
}
// Every upper bay should expose both the blind and the real room when
// it replaces the distant stacks, with one sheet of glass in between.
for(const x of centers)for(const y of [4.96,8.65]){
 const p=[x-.173,y,.31],toward=[0,0,-1]
 assert.equal(cast(p,toward,[glass],.61).length,1)
 assert.equal(cast(p,toward,[solid],.61).length,0)
 assert.ok(cast(p,toward,[backdrop],1.45).length)
}
// The roof must never leak light at either long edge.
for(const x of [-9.05,-6.56,-4.11,.88,4.95])for(const d of [.61,5.431,10.514,18.89]){
 const [hit]=cast([x,15,-d],[0,-1,0],[solid],6)
 assert.ok(hit&&hit.point.y>10.32,'Uncovered roof at '+x+' / '+d)
}
// Test the complete glass leaf and its handle against the approach to
// the shop. Keep the physical hinges, not just a paint-on door.
assert.ok(cast([-1.54,1.68,1],[0,0,-1],door.children,2).length)
const v=new T.Vector3()
for(let i=0;i<=40;i++){
 door.rotation.y=i*1.53/40
 door.updateMatrixWorld(true)
 for(const m of door.children){
  const p=m.geometry.attributes.position
  for(let j=0;j<p.count;j++){
   v.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld)
   assert.ok(v.x>=-2.263&&v.x<=-.858&&v.z> -1.499&&v.y<2.57&&v.y>.009,'Door clears jambs '+JSON.stringify(v))
  }
 }
}
const near=meshes.filter(m=>m!==backdrop)
for(const a of [-1.979,-1.691,-1.35,-1.14])for(const y of [.061,.419,1.3,1.686,2.21]){
 assert.equal(cast([a,y,.991],[0,0,-1],near,2.714).length,0,'Unobstructed aisle at '+a+' / '+y)
}
const [cap]=cast([5.15,1.63,2.81],[0,-1,0],[solid])
assert.ok(cap&&cap.point.y>.76&&cap.point.y<1.12)
console.log('Brattle front · eight open sashes, roof, party wall, 41 door poses, hydrant, one atlas, '+triangles+' triangles')
