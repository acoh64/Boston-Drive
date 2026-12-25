import assert from 'node:assert/strict'
import * as T from 'three'
import {world,canvas} from '../river/map.js'
import {plan,brothersLot,door,patio} from '../../places/brothers/plan.js'
import {brothersFront} from '../../places/brothers/front.js'
import {host} from '../../places/entry.js'
import {cutShops} from '../../shops/recess.js'
import {pavement} from '../../walkSpace.js'

const {g,stores,blocks,data,scene,mat}=await world({rail:true,bands:true})
const row=stores.rows.find(s=>s[0]===plan.name)
const id=row[3],building=data.buildings[id]
const neighbors=()=>stores.rows.filter(s=>s[3]===id&&s[0]!==plan.name)
const nearby=JSON.stringify(neighbors()),outline=JSON.stringify(building.p)
const original=row.slice()
g.desktop=false
brothersLot(data,stores,blocks,g)
assert.deepEqual(row.slice(),original)
assert(!g.brothers)
g.desktop=true
brothersLot(data,stores,blocks,g)
brothersLot(data,stores,blocks,g)
assert.equal(row[10],'custom')
assert.equal(stores.rows.filter(s=>s[0]===row[0]).length,1)
assert.equal(JSON.stringify(neighbors()),nearby)
assert.equal(JSON.stringify(building.p),outline)
const center=plan.local((row[4]+row[6])/2,(row[5]+row[7])/2)
assert(Math.hypot(center.a-door,center.d)<.01)
const site=host(blocks,id)
cutShops(blocks.find(block=>block.rows.includes(site)))
assert.equal(g.brothers.cuts.length,2)
assert(g.brothers.cuts.every(item=>item.pierced>0))
assert(site.cutGeo.verts.every(Number.isFinite))
const car={x:0,z:0}
for(let d=-5;d<-.5;d+=.09){
 const {x,z}=plan.world(door,d)
 assert(pavement(g,car,x,z),'Entrance blocked at '+d)
}
for(const a of patio){
 const {x,z}=plan.world(a,-1.75)
 assert(g.collides(x,z,.28,null))
 const p=plan.world(a,-4.22)
 assert(pavement(g,car,p.x,p.z),'Walk blocked beside café')
}
canvas()
const root=brothersFront(scene,g,mat),cam=new T.PerspectiveCamera()
cam.updateMatrixWorld()
root.update(cam)
assert(!g.brothers.front,'building the market at a distance')
cam.position.set(plan.x,plan.y+1.6,plan.z+12)
cam.updateMatrixWorld()
root.update(cam)
let triangles=0
root.traverse(o=>{
 if(o.geometry){
  for(const att of Object.values(o.geometry.attributes))assert(att.array.every(Number.isFinite),o.name)
  triangles+=o.geometry.index.count/3
 }
})
assert(triangles>0&&triangles<55000,'front geometry budget')
console.log('One Broadway · two survey cuts, original tower and neighbors, clear walk and '+triangles+' street triangles')
