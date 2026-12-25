import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas,world} from '../river/map.js'
import {eyeLot,eye} from '../../landmarks/eye/plan.js'
import {hospital} from '../../landmarks/eye/index.js'
import {charlesCuts} from '../../landmarks/eye/tower.js'
import {updateSites} from '../../landmarks/public.js'
import {parkingPlan} from '../../traffic.js'

canvas()
const {g,scene,blocks,data,stores,mat}=await world({bands:true})
const block=blocks.find(q=>q.rows.some(b=>b.id===58132))
const b=block.rows.find(q=>q.id===58132)
const before=b.nf
const directory=stores.rows.length
eyeLot(data,stores,blocks,g)
assert(!g.eyeLot)
assert(!hospital(scene,g,mat))
g.desktop=true
eyeLot(data,stores,blocks,g);eyeLot(data,stores,blocks,g)
assert.equal(stores.rows.length,directory+1)
assert.equal(before,4957)
assert.equal(g.eyeLot,51)
assert.equal(before-b.nf,g.eyeLot)
for(const q of blocks)assert.equal(q.facets,q.rows.reduce((count,r)=>count+r.nf,0))
assert.equal(b.panels.length,b.nf)
assert.equal(b.faces.length,3*b.nf)
for(const key of b.panels)assert(!(key>302&&key<=316))
const V=hospital(scene,g,mat)
const camera=new T.PerspectiveCamera()
const position=(x,y,z)=>{const p=eye.world(x,z);return new T.Vector3(p.x,y,p.z)}
function update(x,z){
 const a=position(x,5,z)
 camera.position.copy(a);camera.updateMatrixWorld()
 V.group.parent.update(camera)
 updateSites(g,.1,a.x,a.z)
}
update(2267,140)
assert(V.infill.visible&&!V.group.visible&&!V.visitors.visible)
assert.equal(V.infill.geometry.index.count,3*g.eyeLot)
update(31,6)
assert(V.group.visible&&!V.infill.visible&&V.visitors.visible)
const rotor=V.visitors.children[0]
const turn=rotor.rotation.y
for(let i=0;i<100;i++)update(8,-16)
assert(rotor.rotation.y>turn+6)
assert(V.visitors.children.some(o=>o.isInstancedMesh&&o.count>1))
update(-400,0);assert(!V.visitors.visible)
const {x,z}=eye.world(-35,0)
assert(b.trimmed(x,z))
let n=0,windows=0
const geometry=[]
for(const o of V.group.children){
 const a=o.geometry.attributes
 if(a.layoutData)windows+=a.layoutData.count/4
 n+=o.geometry.index.count/3
 if(a.layoutData||o.material===mat)geometry.push(o)
 for(const p of Object.values(a)){
  assert(p.array.every(Number.isFinite),o.name)
  assert.equal(p.count,a.position.count)
 }
}
assert(windows>=440&&windows<=490)
assert(n>=67500&&n<92500)
mat.side=T.DoubleSide
V.group.updateMatrixWorld()
function first(x,y){
 const origin=position(x,y,5)
 const v=position(x,y,0).sub(origin).normalize()
 const [hit]=new T.Raycaster(origin,v).intersectObjects(geometry)
 assert(hit)
 return hit.distance-5
}
// True parallax into the brick elevation. A sill or window bar behind
// the tower still needs nearly two metres of clearance from the street.
for(const [x,w] of charlesCuts){
 for(const y of [6.174,13.032,17.513]){
  assert(first(x,y)>1.664,'blocked clerestory')
  assert(first(x-w/2-.33,y)<.111,'open pier')
 }
 if(w>3)assert(first(x,9.842)<.031)
}
for(let i=0;i<7;i++)assert(first(-35.281+3.792*i,47.362)>.397)
assert(first(-7.82,53.27)<.097)
const cars=[...parkingPlan(g).tiles.values()].flat().filter(q=>q.lot)
assert.equal(cars.length,7)
for(let i=-118;i<9;i++){
 const p=eye.world(i,10.729+.044*i)
 assert(!g.collides(p.x,p.z,.97))
 for(const q of cars)assert(Math.hypot(p.x-q.x,p.z-q.z)>4.197)
}
console.log('Mass Eye and Ear ·',n,'triangles,',windows,'panes, brick reveals, street clearance, visitors and skyline LOD')
