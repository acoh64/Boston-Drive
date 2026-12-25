import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas,world} from '../../tools/river/map.js'
import {disposeObject} from '../../raceMarks.js'
import {pavement} from '../../walkSpace.js'
import {stepOutPlan} from '../space.js'
import {aquarium as q,aquariumLot,centralWharf} from './index.js'
import {turns,height,rise,first,last} from './plan.js'
import {cameraPose,measure} from './finder.js'
import {species} from './reef.js'

const {data,g,blocks,scene,mat}=await world()
canvas()
const off=blocks.reduce((n,b)=>n+b.rows.length,0)
g.desktop=true
aquariumLot(data,blocks,g)
assert(g.centralWharf)
assert.equal(blocks.reduce((n,b)=>n+b.rows.length,0),off-2)
const facade=centralWharf(scene,g,mat)
assert(facade.group.children.length>=3)
// Street architecture stays loaded indoors. No panel, return wall or
// roof in the exterior batch may obstruct a view across the whole hall.
const atrium=new T.Box3(new T.Vector3(-17.596,-.08,-17.65),new T.Vector3(17.596,11.58,19.059))
const tri=new T.Triangle(),corners=[tri.a,tri.b,tri.c]
for(const mesh of facade.group.children){
 const {index,attributes}=mesh.geometry
 for(let i=0;i<index.count;i+=3){
  for(let k=0;k<3;k++){
   const p=corners[k].fromBufferAttribute(attributes.position,index.getX(i+k))
   const {a,d}=q.local(p.x,p.z)
   p.set(a,p.y-q.y,-d)
  }
  assert(!atrium.intersectsTriangle(tri),'Exterior geometry crossing the aquarium interior')
 }
}
assert.equal(g.nearest(q.parking.x,q.parking.z,null,true).s.road.n,q.road)
const car={...q.parking,yaw:0}
const exit=stepOutPlan(q,p=>pavement(g,car,p.x,p.z))
assert.deepEqual(exit,q.entrance)
for(let j=0;j<=700;j++){
 const u=j/700,x=1992+u*(exit.x-1992),z=-567+u*(exit.z+567)
 assert(pavement(g,car,x,z),'The curb should have a clear approach to the Aquarium')
}

// Resume a walk from arbitrary points on both flights, including beside
// the inner edge and on each side of the atan2 wrap.
const starts=[]
for(let i=0;i<38;i++){
 const t=first+.063+(last-first-.128)*i/37,r=i%2===0?6.604:8.956
 const p={...q.world(r*Math.sin(t),-r*Math.cos(t)),level:Math.round(t/Math.PI)||0}
 starts.push(p)
 assert(Math.abs(q.floor(p.x,p.z,p.level)-q.y-height(t))<1e-8)
}
assert.equal(height(turns),rise)
let walks=0
for(const from of [q.spawn,...q.menu,...starts])for(const to of q.menu){
 const path=q.route(from,to)
 assert(path.length,'No route to '+to.id)
 let a=from,i=a.level||0,y=q.floor(a.x,a.z,i)
 for(const b of path){
  const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.04)+1
  for(let j=1;j<=n;j++){
   const X=a.x+(b.x-a.x)*j/n,Z=a.z+(b.z-a.z)*j/n
   const at=q.local(X,Z)
   assert(q.free(at.a,at.d,false,i),'Invalid path toward '+to.id)
   i=q.levelAt(at.a,at.d,i)
   const Y=q.floor(X,Z,i)
   assert(Math.abs(Y-y)<.009,'Discontinuous height on ramp')
   y=Y
  }
  assert.equal(i,b.level||0)
  a=b
 }
 walks++
}

const group=new T.Group()
group.position.set(q.x,q.y,q.z);group.rotation.y=q.yaw
let stamps=0
const visit={group,g,plan:q,audio:{enabled:false},sound:{enabled:false},complete(){stamps++}}
const room=q.model(visit)
room.step(.01,0,9)
assert.equal(group.children.length,1)
room.enter()
group.updateMatrixWorld(true)
const animals=species.map(s=>group.getObjectByName(s.name))
let draws=0,triangles=0
group.traverseVisible(o=>{
 if(!o.geometry)return
 draws++;triangles+=o.geometry.index.count*(o.count||1)/3
 assert(o.matrixWorld.elements.every(Number.isFinite))
 for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite))
})
assert(draws<24&&triangles<208000)
const cam=new T.PerspectiveCamera(60,1,.04,1250)
for(const aspect of [1.78,.568]){
 cam.aspect=aspect
 for(let i=0;i<60;i++){
  room.step(.5,i,43)
  for(const animal of animals){
   const p=animal.position,a=Math.atan2(p.x,p.z),r=Math.hypot(p.x,p.z)
   assert(r<4.82&&r>3.4)
   const pitch=Math.atan2(p.y-2.66,5.965-r)
   cameraPose(cam,q,a,pitch)
   assert.equal(measure(cam,q,p,a,pitch).score,100)
   cameraPose(cam,q,a+Math.PI,pitch)
   assert(!measure(cam,q,p,a+Math.PI,pitch).ready,'Far side of reef occluded')
  }
 }
}

// Exercise the actual active controls and the after-render callback. The
// fixture supplies a canvas and tiny inert DOM nodes without a browser.
const makeCanvas=document.createElement,fields=new Map()
function node(){
 return {classList:{add(){},remove(){},toggle(){}},firstChild:{},append(){},replaceChildren(){},remove(){},blur(){},
  querySelector(s){if(!fields.has(s))fields.set(s,node());return fields.get(s)},querySelectorAll(){return []}}
}
document.createElement=t=>t==='canvas'?makeCanvas():node()
visit.ui={layer:node()}
for(const id of ['penguins','jellies','top']){
 const a=room.action(id)
 for(let j=0;j<3;j++){a.key('ArrowRight',false);a.pose(cam);assert(cam.matrixWorld.elements.every(Number.isFinite))}
 a.close()
}
const a=room.action('photo'),img=makeCanvas()
img.width=960;img.height=540;cam.aspect=16/9
function tick(){
 room.step(1/60,0,3);a.step(1/60);a.pose(cam);room.view(cam);a.frame(img)
}
let i=0
while(!stamps&&i++<140){
 tick()
 const hint=fields.get('.aqHint').textContent
 const key=hint.includes('In focus')?'Space':hint.includes('→')?'ArrowRight':hint.includes('←')?'ArrowLeft':hint.includes('↑')?'ArrowUp':'ArrowDown'
 a.key(key,false)
 for(let j=0;j<5;j++)tick()
 a.release(key)
}
assert.equal(stamps,1,'Camera hints and keyboard controls should be sufficient to get all three shots')
assert(!fields.get('.aqFinish').hidden)
a.key('KeyR',false);assert(fields.get('.aqFinish').hidden)
a.close()
room.leave()
room.step(.02,72,11)
assert(!animals[0].parent.visible)
room.enter()
assert.equal(group.getObjectByName(species[0].name),animals[0])
room.dispose()
disposeObject(group)
console.log('Aquarium · '+walks+' walks, '+draws+' interior draws, '+triangles+' triangles, plaza and three scored wildlife photos')
