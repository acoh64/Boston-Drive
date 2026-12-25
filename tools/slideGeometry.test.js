import assert from 'node:assert/strict'
import * as T from 'three'
import {track,trackLength,opening,radius} from '../slideTrack.js'
import {groundY,plaza} from '../slidePlaza.js'
import {playground,steelSlide} from '../slideModel.js'
import {slideRider} from '../slideRider.js'

const scene=new T.Scene(),{root,pose}=slideRider()
plaza(scene)
playground(scene)
const steel=steelSlide(scene,null)
scene.add(root)

// The upper sheet ends at the elbow. The lower one clears the entire
// hillside, then unrolls into a flat apron 30 cm above the landing.
assert(trackLength>17&&trackLength<18)
assert.equal(track(0).center.y,6.6)
assert.equal(radius,.55)
const p=new T.Vector3()
for(const [name,end] of [['Enclosed elbow',opening],['Open chute',1]]){
 const {position,uv}=steel.getObjectByName(name).geometry.attributes
 assert(Math.abs(uv.getY(position.count-1)-end)<1e-6)
 let last=-1,center
 for(let i=0;i<position.count;i++){
  const u=uv.getY(i)
  if(u!==last){center=track(u).center;last=u}
  p.fromBufferAttribute(position,i)
  assert(p.y-groundY(p.x,p.z)>.28)
  if(u<=opening)assert(Math.abs(p.distanceTo(center)-radius)<1e-5)
  if(u===1)assert(Math.abs(p.y-.30)<.01)
 }
}

// Bound the static scene's cost by draws and triangles, independent of CPU
// speed. Thousands of individual bolts, stairs and panes must stay batched.
let draws=0,triangles=0
scene.traverse(o=>{
 if(!o.isMesh)return
 draws++
 triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)
})
assert(draws<=60&&triangles<350000,`Slide scene exceeds budget: ${draws} meshes, ${triangles} triangles`)

// Test the rendered vertices, excluding the driver's stowed hand props.
// Find the local minimum along the curved pipe for each point, since the
// rider's heels round each corner before his head does.
const parts=[]
root.traverse(o=>{if(o.isMesh)parts.push([o,new Set(o.geometry.index.array)])})
const samples=800,axis=Array.from({length:samples+1},(_,i)=>track(i/samples).center)
function clearance(u,lean,brace,roll){
 const {center,right,forward,up}=track(u)
 const origin=center.dot(forward)
 root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,forward.clone().negate()))
 root.rotateZ(roll)
 root.position.set(0,.145-radius,0).applyQuaternion(root.quaternion).add(center)
 pose({u,lean,brace,t:u*6})
 root.updateMatrixWorld(true)
 for(const [mesh,indices] of parts)for(const i of indices){
  mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld)
  let j=Math.round((u+(p.dot(forward)-origin)/trackLength)*samples)
  if(j<0)continue // not yet in the entrance
  while(j>0&&p.distanceToSquared(axis[j-1])<p.distanceToSquared(axis[j]))j--
  while(p.distanceToSquared(axis[j+1])<p.distanceToSquared(axis[j]))j++
  // Allow up to 2 mm of cloth contact on the inside of the tightest elbow.
  if(!(p.distanceToSquared(axis[j])<=(radius+.002)**2))
   assert.fail(`Rider clips tube at u=${u}, lean=${lean}, brace=${brace}, roll=${roll}`)
 }
}
for(const lean of [-1,0,1])for(const brace of [0,1])
 for(const roll of [-.91,0,.91])for(let i=0;i<=20;i++)clearance(opening*i/20,lean,brace,roll)

root.quaternion.identity()
root.position.set(0,.145,0)
pose({land:1})
root.updateMatrixWorld(true)
for(const [mesh,indices] of parts)for(const i of indices)
 assert(mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld).y>=0)
const suit=root.children.find(o=>o.isSkinnedMesh).geometry
pose({firstPerson:true})
assert(suit.drawRange.count>0&&suit.drawRange.count<suit.index.count)
pose({})
assert.equal(suit.drawRange.count,suit.index.count)
console.log('Slide geometry passed · tube, hillside, rider clearance, POV,',draws,'meshes,',triangles,'triangles')
