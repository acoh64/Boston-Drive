import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {canvas,world} from '../../tools/river/map.js'
import {stock} from '../../woods/species.js'
import {church,hill,ship} from './plan.js'
import {buildLookouts,reserveLookouts} from './landmarks.js'
import {lookoutRoute} from './route.js'

const {abs,sin,cos}=Math
const close=(a,b,tol=.001)=>assert(abs(a-b)<tol,[a,b])
const {g,scene,data,blocks}=await world({bands:true,rail:true})
canvas()
const row=blocks.flatMap(b=>b.rows).find(q=>q.id===58672)
const nf=row.nf
const outlines=[279,319,320,2198,58672].map(i=>data.buildings[i].p)
const rings=JSON.stringify(outlines)
assert.equal(reserveLookouts(data,blocks),77)
assert.equal(row.nf,nf-77)
assert.equal(row.faces.length,row.nf*3)
assert.equal(row.panels.length,row.nf)
assert.equal(reserveLookouts(data,blocks),0)
assert.equal(JSON.stringify(outlines),rings)
assert(data.buildings[2198].handBuilt&&data.buildings[279].handBuilt)
assert(!buildLookouts(scene,g))
g.desktop=true
const landmarks=buildLookouts(scene,g)
assert.equal(buildLookouts(scene,g),landmarks)
assert.equal(landmarks.length,3)
scene.updateMatrixWorld(true)
const bytes=gunzipSync(readFileSync(new URL('../../dist/forest.bin',import.meta.url)))
const trees=stock(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
let triangles=0,silhouettes=0,sheets=0
const xyz=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
const camera=new T.PerspectiveCamera()
const {stops}=lookoutRoute(g)

for(const [i,lod] of landmarks.entries()){
 const site=[church,ship,hill][i],q=stops[i]
 const [body,trim]=lod.children
 close(body.geometry.boundingBox.max.y,[58.218,57.671,67.485][i])
 close(lod.position.y,site.y)
 silhouettes+=body.geometry.index.count/3
 const meshes=[]
 lod.traverse(m=>{
  if(!m.isMesh)return
  meshes.push(m)
  const {index,attributes:{position,normal,finishId}}=m.geometry
  triangles+=index.count/3
  for(let j=0;j<index.count;j+=3){
   const [a,b,c]=xyz
   for(let k=0;k<3;k++)xyz[k].fromBufferAttribute(position,index.getX(j+k))
   assert(a.sub(b).cross(c.sub(b)).lengthSq()>1e-14,m.name+' collapsed triangle')
  }
  if(m.material.map){
   sheets++
   assert(m.material.map.image.width<=512)
  }else{
   const shader={...T.ShaderLib.lambert,uniforms:{}}
   m.material.onBeforeCompile(shader)
   assert(shader.vertexShader.includes('trPoint=position'))
   assert(shader.fragmentShader.includes('trPaint(diffuseColor'))
   assert.equal(shader.uniforms.trSite.value,i+1)
  }
  assert.equal(position.count,normal.count)
  assert.equal(position.count,finishId.count)
  assert(normal.array.every(Number.isFinite))
 })
 const {x,y,z,span}=q.eye,v=q.sight
 camera.position.set(x,y,z);lod.update(camera)
 assert(body.visible&&trim.visible)
 camera.position.x=site.x+505;lod.update(camera)
 assert(body.visible&&!trim.visible)
 camera.position.x=site.x+2650;lod.update(camera)
 assert(!body.visible&&!trim.visible)
 assert(!g.onRoad(x,z,.05)&&!g.collides(x,z,.31)&&!g.water.contains(x,z),q.label)
 assert(!g.collides(q.x,q.z,1.018)&&g.onRoad(q.x,q.z),q.label)
 const eye=new T.Vector3(x,y,z),X=(v.x-x)/span,Z=(v.z-z)/span
 for(const t of trees){
  const along=(t.x-x)*X+(t.z-z)*Z
  if(along<0||along>span)continue
  const offset=abs((t.x-x)*Z-(t.z-z)*X)
  const below=y+(v.y-y)*along/span-g.height(t.x,t.z)-t.h
  assert(below>1.5||offset>t.radius+1.75,[q.label,t.x,t.z])
 }
 // Sight lines must work for either answer, including both outer flames,
 // in front of the old map's masonry and each new model's 3D geometry.
 for(const n of [-1,0,1])for(const h of [-.165,0,.165]){
  const flame=new T.Vector3(v.x+cos(v.yaw)*n*v.spread,v.y+h*v.size,v.z-sin(v.yaw)*n*v.spread)
  for(let d=0;d<span-2.4;d+=.188){
   const t=d/span,a=x+(flame.x-x)*t,b=z+(flame.z-z)*t
   assert(g.height(a,b)+g.solids.top(a,b)+.57<y+(flame.y-y)*t,[q.label,t])
  }
  const ray=new T.Raycaster(eye,flame.clone().sub(eye).normalize(),.1,eye.distanceTo(flame)-.051)
  assert.equal(ray.intersectObjects(meshes,false).length,0,[q.label,n,h])
 }
}
assert(silhouettes<13500&&triangles<66500&&sheets===2,[silhouettes,triangles,sheets])
for(const [d,rise] of [[.57,.305],[1.04,.194],[1.39,.083]]){
 const pt=church.world(0,d)
 assert(!g.collides(pt.x,pt.z,.282))
 close(g.walkY(pt),church.y+rise)
}
for(const sign of [-1,1]){
 const rail=church.world(1.913*sign,.81)
 assert(g.collides(rail.x,rail.z,.282))
 const plaza=hill.world(0,sign*5.34)
 assert(!g.collides(plaza.x,plaza.z,.282))
 for(const z of [-24,0,24]){
  const at=ship.world(5.6*sign,z)
  assert(g.water.contains(at.x,at.z)&&!g.onRoad(at.x,at.z))
 }
}
assert(g.collides(hill.x,hill.z,.282))
assert(g.collides(church.x,church.z,.282))
console.log('Old North, Constitution and Bunker Hill ·',triangles,'triangles,',silhouettes,'distant · 27 clear sight lines')
