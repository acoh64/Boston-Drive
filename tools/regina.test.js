import * as T from 'three'
import assert from 'node:assert/strict'
import {reginaPizza} from '../reginaPizza.js'
import {favorites,pizzaViews} from '../favorites.js'
import {readFileSync} from 'node:fs'
const read=name=>JSON.parse(readFileSync(new URL('../dist/'+name+'.json',import.meta.url)))
const {buildings}=read('city'),catalog=read('storefronts')
const labels=new Set()
const ctx=new Proxy({
 measureText:t=>({width:t.length*48}),fillText:t=>labels.add(t),
 createRadialGradient:()=>({addColorStop(){}})
},{get:(obj,k)=>obj[k]||(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const material=new T.MeshLambertMaterial({side:T.DoubleSide})
material.userData.architectureAtlas=true
const scene=new T.Scene()
reginaPizza(T,scene,buildings,catalog,material)
const [shell,art,glass]=scene.children
scene.updateMatrixWorld(true)
const views=[favorites.find(row=>row[0]==='regina').slice(3,8),...pizzaViews.regina.slice(1).map(r=>r.slice(1))]

assert.equal(scene.children.length,3)
assert(buildings[11317].handBuilt)
const row=catalog.rows.find(r=>r[3]===11317)
assert.equal(row[2],'11½')
assert.equal(row[9],'Thacher Street')
assert.equal(row[10],'custom')
assert.equal(art.material.map.image.width,1024)
assert(glass.material.transparent&&glass.material.userData.nightProvided)
assert(scene.userData.streetLights.length>=5)
for(const line of ['Pizza','to Go','Pizzeria','Regina','Beer &','Wine'])assert(labels.has(line))
assert(shell.geometry.index.count/3<20000)
for(const mesh of scene.children){
 for(const attr of Object.values(mesh.geometry.attributes))assert(attr.array.every(Number.isFinite))
}

// Trace towards the artwork rather than just the building centroid.
// Through glass the neon and all three panels must be visible, and a
// different face of the blade must read from each side of the corner.
const {position,uv}=art.geometry.attributes
const visible=views.map(([x,z,yaw,pitch,fov])=>{
 const cam=new T.PerspectiveCamera(fov,16/9,.1,100)
 cam.position.set(x,2.51,z)
 cam.rotation.set(pitch,yaw,0,'YXZ')
 cam.updateMatrixWorld()
 const result=new Set()
 for(let i=0;i<uv.count;i+=4){
  const p=new T.Vector3().fromBufferAttribute(position,i)
  const q=new T.Vector3().fromBufferAttribute(position,i+2)
  p.lerp(q,.5)
  const screen=p.clone().project(cam)
  if(Math.max(Math.abs(screen.x),Math.abs(screen.y),Math.abs(screen.z))>=1)continue
  const d=cam.position.distanceTo(p)
  const ray=new T.Raycaster(cam.position,p.clone().sub(cam.position).normalize(),0,d-.002)
  if(!ray.intersectObjects([shell,art]).length)result.add(i)
 }
 return result
})
const faces=[]
for(let i=0;i<uv.count;i+=4){
 const u=Math.round(1024*uv.getX(i)),v=Math.round(1024*(1-uv.getY(i)))
 if(v===378||v===548)assert(visible[0].has(i),'Occluded window lettering')
 if(u===2&&v===794)faces.push(i)
}
assert.equal(faces.length,2)
assert(faces.some(i=>visible[0].has(i)))
assert(faces.some(i=>visible[2].has(i)&&!visible[0].has(i)))
console.log('Regina passed · hand-painted panels, lighting, opposite blade faces, three draws')
