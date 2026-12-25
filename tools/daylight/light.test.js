import * as T from 'three'
import assert from 'node:assert/strict'
import {cascades,aim} from '../../daylight/atlas.js'
import {sunshine,shadowClass,actor} from '../../daylight/pass.js'
import {moving,trafficDepth} from '../../daylight/mobility.js'
import {citySectors} from '../../daylight/skyline.js'
import {daylightShader} from '../../daylight/film.js'
import {reflectors} from '../../daylight/reflectors.js'
import {world} from '../river/map.js'
import {styles} from '../../traffic/spec.js'
import {streetWalls} from '../../glazing/planes.js'
import {setup} from '../../glazing/views.js'

const {abs,round}=Math
const sun=new T.Vector3(-.74,.912,.54).normalize()
const focus=new T.Vector3(-1225.18,11.74,804.543)
const sample=new T.Vector3(-1225.82,10.7,808.692)
const delta=new T.Vector3(6.312,3.455,1.773)
const close=(a,b,margin=1e-7)=>assert(abs(a-b)<margin,a+' ≠ '+b)
for(const limit of [3072,3303,4096,8192]){
 const {n,layers,target,overhead}=cascades(limit)
 assert(n<=limit&&n<=4096&&n>=3072)
 assert(target.scissorTest&&target.depthTexture.isDepthTexture)
 assert.equal(target.depthTexture.compareFunction,T.LessEqualCompare)
 const rects=[...layers,overhead].map(q=>q.rect.toArray())
 let area=0
 for(const r of rects){
  const [x,y,w,h]=r
  area+=w*h
  assert(r.every(Number.isInteger))
  assert(x>=0&&y>=0&&x+w<=n&&y+h<=n)
  for(const p of rects){
   if(p===r)continue
   const [X,Y,W,H]=p
   assert(x>=X+W||y>=Y+H||x+w<=X||y+h<=Y)
  }
 }
 assert.equal(area,n*n)
 for(const [i,l] of layers.entries()){
  assert(l.needed(focus,sun))
  l.focus(focus,sun)
  assert.equal(l.needed(focus,sun),i===3)
  const before=sample.clone().applyMatrix4(l.matrix)
  assert(l.bounds.containsPoint(sample))
  assert(l.needed(focus.clone().addScaledVector(delta,52),sun))
  assert(l.needed(focus,sun.clone().negate()))
  l.focus(focus.clone().add(delta),sun)
  const after=sample.clone().applyMatrix4(l.matrix)
  const sx=(after.x-before.x)*l.rect.z*.5,sy=(after.y-before.y)*l.rect.w*.5
  close(sx,round(sx));close(sy,round(sy))
  close(l.tile.x-l.tile.z,l.rect.x/n);close(l.tile.y-l.tile.w,l.rect.y/n)
  close(l.tile.x+l.tile.z,(l.rect.x+l.rect.z)/n)
  close(l.tile.y+l.tile.w,(l.rect.y+l.rect.w)/n)
 }
 assert(overhead.needed(focus));overhead.focus(focus)
 const p=sample.clone().project(overhead.cam),m=overhead.map
 close((sample.x-m.x)*m.z,p.x);close((sample.z-m.y)*m.w,p.y)
 assert(!overhead.needed(focus))
 const t=focus.clone().addScaledVector(delta,25);assert(overhead.needed(t))
 target.dispose();overhead.material.dispose()
}

const cam=new T.PerspectiveCamera(46,16/9,.075,6200)
const key=new T.DirectionalLight()
key.position.copy(sun)
key.castShadow=true
const mock={desktop:true,height:()=>2}
cam.position.set(2,3,1)
const center=new T.Vector3()
aim(mock,cam,center,new T.Vector3())
assert(center.distanceTo(cam.position)<2)
cam.position.y=172;cam.rotation.x=-1.2
aim(mock,cam,center,new T.Vector3())
assert(center.y>=3.5&&center.y<=6&&center.z< -30)

const group=new T.Scene(),oldTarget={},batches=[],color=new T.Color(0x4c10ad)
const renderer={
 capabilities:{maxTextureSize:4096},target:oldTarget,autoClear:true,shadowMap:{needsUpdate:true},
 getRenderTarget(){return this.target},
 setRenderTarget(next){this.target=next},
 clear(){assert(this.target!==oldTarget&&this.target.scissorTest)},
 getClearColor(tmp){return tmp.copy(color)},
 setClearColor(c,k){color.set(c);this.alpha=k},
 alpha:.3,getClearAlpha(){return this.alpha},
 render(scene,view){
  assert(this.target!==oldTarget&&!this.shadowMap.needsUpdate&&!this.autoClear)
  assert(view.isOrthographicCamera)
  assert(scene.children.every(m=>!m.children.length&&(m.material.isMeshDepthMaterial||m.material.isShaderMaterial)))
  for(const m of scene.children)if(m.sunGeometry)assert.equal(m.geometry,m.sunGeometry)
  batches.push(scene.children.map(m=>m.name))
 }
}
const box=(name,h=2)=>{
 const geo=new T.BoxGeometry(1,h,1)
 geo.computeBoundingBox()
 const m=new T.Mesh(geo,new T.MeshLambertMaterial())
 m.name=name;m.castShadow=true
 return m
}
const wall=box('corner',8),roof=box('truss',23),leg=box('outfielder'),knee=box('sneaker'),lamp=box('sconce')
leg.add(knee);moving(leg);roof.add(lamp);group.add(wall,roof,leg)
const spy=box('hidden')
spy.visible=false;group.add(spy)
leg.sunGeometry=trafficDepth(0)
assert.equal(shadowClass(leg),actor);assert.equal(shadowClass(knee),actor)
const orig=group.children.flatMap(m=>[m,...m.children]).map(m=>[m,m.children,m.material,m.geometry])
function unchanged(){
 for(const [m,list,paint,geo] of orig){
  assert.equal(m.children,list);assert.equal(m.material,paint);assert.equal(m.geometry,geo)
 }
 assert.equal(renderer.target,oldTarget)
 assert(renderer.autoClear&&renderer.shadowMap.needsUpdate)
 assert.equal(color.getHex(),0x4c10ad);assert.equal(renderer.alpha,.3)
}
assert(!sunshine({...mock,desktop:false},renderer,group,key))
assert(!sunshine(mock,{capabilities:{maxTextureSize:2048}},group,key))
assert(key.castShadow)
const view=sunshine(mock,renderer,group,key)
assert(!key.castShadow)
cam.position.set(0,3,0)
view.step(cam)
const expected=[['corner','truss','sconce'],['corner','truss'],['truss'],['outfielder','sneaker'],['corner','truss']]
assert.deepEqual(batches,expected)
assert.equal(view.uniforms.bsOn.value,1)
unchanged()
batches.length=0
leg.position.z=4
view.step(cam)
assert.deepEqual(batches,[expected[3]])
close(knee.matrixWorld.elements[14],4)
batches.length=0
cam.position.x=26;view.step(cam)
assert.deepEqual(batches,[expected[0],expected[3]])
cam.position.x=-410
const render=renderer.render
renderer.render=()=>{throw Error('deliberate failure')}
assert.throws(()=>view.step(cam),/deliberate failure/)
unchanged();assert.equal(view.uniforms.bsOn.value,0)
renderer.render=render
batches.length=0
view.step(cam);assert.deepEqual(batches,expected);unchanged()
batches.length=0
key.position.x+=.75;view.step(cam)
assert.deepEqual(batches,expected.slice(0,4))
for(const {kind,W,L,H} of styles){
 const m=trafficDepth(kind)
 assert.equal(m,trafficDepth(kind))
 m.computeBoundingBox()
 const b=m.boundingBox
 assert(m.index.count<744)
 assert(b.min.y>=-.001&&b.max.x>=W&&b.min.x<=-W)
 close(b.max.y,H,.11)
 close(b.min.z,-L,.21);close(b.max.z,L,.21)
}
for(const k of ['lambert','phong','standard']){
 const shader={fragmentShader:T.ShaderLib[k].fragmentShader}
 daylightShader(shader)
 for(const id of ['bsOn','visibilityFromSun','bsFree','bsMurk','bsShade('])assert(shader.fragmentShader.includes(id))
}

const {blocks,g}=await world()
const sectors=citySectors(blocks)
const towers=sectors.flatMap(s=>s.rows)
const total=towers.reduce((s,r)=>s+r.nf,0)
for(const b of sectors){
 assert.equal(b.nv,b.rows.reduce((s,r)=>s+r.nv,0))
 assert.equal(b.facets,b.rows.reduce((s,r)=>s+r.nf,0))
}
assert.equal(new Set(towers.map(r=>r.id)).size,towers.length)
g.towerGlass=reflectors(blocks)
const faces=g.towerGlass.windows,scan=streetWalls(g)
for(const id of [58494,58089,59317,59593])assert(towers.some(r=>r.id===id))
for(const id of [58494,58089])assert(faces.filter(q=>q.host===id&&q.hi>211).length>=4)
for(const [x,z,h,yaw,tilt,fov,id] of [
 [-185,421,101,-2.103,-.006,48,58494],[-239,545,34,-1.46,.155,46,58494],
 [-441,713,125,1.789,.282,44,58089],[-589,516,52,-2.991,.494,54,58089]
]){
 cam.position.set(x,g.height(x,z)+h,z);cam.rotation.set(tilt,yaw,0,'YXZ')
 cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 const seen=scan(cam)
 const m=seen.find(p=>p.host===id)
 assert(m&&seen.length<=2)
 const mirror=new T.PerspectiveCamera()
 assert(setup(mirror,cam,m))
 assert(mirror.far>=900)
 const mid=new T.Vector3(m.x,(m.lo+m.hi)*.5,m.z)
 const front=mid.clone().addScaledVector(new T.Vector3(m.nx,0,m.nz),10)
 assert(mid.project(mirror).z< -1)
 assert(front.project(mirror).z>=-1)
}
console.log('Sunlight · 3 ranges and moving shadows ·',towers.length,'distant buildings /',total,'triangles ·',faces.length,'candidate live reflections')
