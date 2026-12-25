import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas} from '../../../tools/river/map.js'
import {disposeObject} from '../../../raceMarks.js'
import {plan,pitch,flights} from './plan.js'
import {buildRoom} from './index.js'
import {buildFront} from '../front/index.js'

canvas()
const group=new T.Group(),g={onFoot:plan.spawn}
const interior=buildRoom({group,plan,g,current:true})
const rooms=group.children[0]
const levels=rooms.children.slice(0,3)
for(const {x,z,level} of [plan.spawn,...plan.menu]){
 g.onFoot={x,z,level}
 interior.step(1/60,.99,1)
 assert(levels[level||0].getObjectByName('Brattle · bound volumes').visible)
}
g.onFoot=plan.world(8.74,3.77)
interior.step(1/60,1.14,1)
assert(levels.every(o=>o.visible&&o.getObjectByName('Brattle · bound volumes').visible),'missing storeys from the sale lot')
group.updateMatrixWorld(true)

let meshes=0,bindings=0
const structure=[],maps=new Set()
group.traverse(o=>{
 if(!o.geometry)return
 ++meshes
 const {geometry:h,material:m}=o
 assert(o.matrixWorld.elements.every(Number.isFinite))
 for(const a of Object.values(h.attributes))assert(a.array.every(Number.isFinite),o.name)
 if(m.map)maps.add(m.map)
 if(m.uniforms?.floorAo)maps.add(m.uniforms.floorAo.value)
 if(m.uniforms?.stock)maps.add(m.uniforms.stock.value)
 if(o.isInstancedMesh){
  assert(o.instanceMatrix.array.every(Number.isFinite))
  assert(o.instanceColor.array.every(Number.isFinite))
  bindings+=o.count
 }else if(o.name.startsWith('Brattle · ')){
  structure.push(o)
  h.computeBoundingBox()
  const {min,max}=h.boundingBox
  assert(min.x>=-5.35&&max.x<=5.41&&min.z>=-19.263&&max.z<-.13,
   o.name+' leaves the wall '+JSON.stringify({min,max}))
 }
})
assert(meshes<27,meshes+' mesh budget')
assert(bindings>2450,bindings+' shelf rows')
assert(maps.size<=5,maps.size+' atlas budget')

// Ray test the actual geometry along every guided path. All individual
// spines are behind their own steel shelf lips, so test the casework once.
const ray=new T.Raycaster(),tested=new Set()
function collision(u,v){
 const dist=u.distanceTo(v)
 if(dist<.0001)return
 const key=[u,v].map(v=>v.toArray().map(f=>f.toFixed(3)).join(',')).sort().join('/')
 if(tested.has(key))return
 tested.add(key)
 const dir=v.clone().sub(u).normalize()
 ray.far=dist
 for(const y of [.305,1.652]){
  ray.set(u.clone().add(new T.Vector3(0,y,0)),dir)
  const hit=ray.intersectObjects(structure,false)[0]
  assert(!hit,hit?.object.name+' blocks '+key+' at '+hit?.point.toArray())
 }
}
for(const from of [plan.spawn,...plan.menu])for(const to of plan.menu){
 let p=from,i=from.level||0
 function at(x,z){
  const {a,d}=plan.local(x,z)
  i=plan.levelAt(a,d,i)
  return new T.Vector3(a,plan.floor(x,z,i)-plan.y,-d)
 }
 let start=at(p.x,p.z)
 for(const q of plan.route(from,to)){
  const n=Math.max(1,Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)*20))
  for(let j=1;j<=n;j++){
   const end=at(p.x+(q.x-p.x)*j/n,p.z+(q.z-p.z)*j/n)
   if(j===n||Math.abs(end.y-start.y)>.291){collision(start,end);start=end}
  }
  p=q
 }
}
// Cast to each print with the exterior present. A tapered party wall can
// accidentally cut through a straight aisle even when the walk graph passes.
const front=new T.Group()
const {backdrop}=buildFront(front)
front.updateMatrixWorld(true)
const solids=front.children.filter(m=>m.isMesh&&m!==backdrop)
ray.far=1.5
const walls=[...solids,...structure]
let prints=0
for(const f of flights){
 for(let j=0;j<9;j++){
  const t=(j+.5)/9
  for(const row of j===8?[0]:[0,1]){
   for(const y of [1.252,1.485,1.825]){
    ray.set(new T.Vector3(f.a,(f.i+t)*pitch+y+row*.797,-(f.d+t*(f.end-f.d))),
     new T.Vector3(f.i?1:-1,0,0))
    const hit=ray.intersectObjects(walls,false)[0]
    assert(hit?.object.name.includes('hand-lettered'),'Poster '+j+' is behind '+hit?.object.name+' at '+hit?.point.toArray())
   }
   prints++
  }
 }
}
assert.equal(prints,34)
disposeObject(front)
const disposed=new Set()
for(const t of maps)t.addEventListener('dispose',()=>disposed.add(t))
disposeObject(group)
assert.deepEqual(disposed,maps)
console.log('Brattle ·',bindings,'rows,',meshes,'meshes,',maps.size,'textures,',tested.size,'clear walk segments,',prints,'visible prints')
