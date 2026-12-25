import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {addEastBoston,addEastViaduct,inEastBoston} from '../eastBoston.js'
import {graph} from '../roads.js'
import {spawn} from '../sim.js'
import {stepOut} from '../walkSpace.js'
import {elevation,groundObjects} from '../relief.js'

const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url))
const data=JSON.parse(read('city.json')),before=data.buildings.slice()
const oldRoads=data.roads.length
addEastBoston(data)
addEastBoston(data)
assert.equal(data.buildings.length,before.length+914)
assert.equal(data.roads.length,oldRoads+224)
assert(before.every((b,i)=>b===data.buildings[i]))
const shop=data.buildings[before.length]
assert.deepEqual(shop.p,[[3257.1,-2071.6],[3275.6,-2056.2],[3284.4,-2066.8],[3265.9,-2082.2]])
const g=graph(data),scene=new T.Scene(),grid=read('relief.bin')
g.height=elevation(grid.buffer.slice(grid.byteOffset,grid.byteOffset+grid.byteLength))
addEastViaduct(T,scene,g,new T.MeshLambertMaterial())
groundObjects(scene.children,g.height)
assert.equal(scene.children.length,1)
const bridge=scene.children[0].geometry
assert(bridge.attributes.position.array.every(Number.isFinite))
assert(bridge.index.count<50000)
assert(g.collides(3263.6,-2075.2))

// A complete local street network without routing over the harbor or
// snapping Chelsea Street in Charlestown to the street of the same name.
const pick=(x,z,name)=>g.nearest(x,z,s=>s.road.n===name,true)
const chelsea=pick(3262.8,-2095.9,'Chelsea Street')
const maverick=pick(2893,-1667,'Maverick Square')
const town=pick(1143,-1979,'Chelsea Street')
for(const p of [chelsea,maverick,town]){
 assert(p.d<1&&g.inBounds(p.x,p.z))
 assert.equal(inEastBoston(p.x,p.z),p!==town)
 const car={}
 spawn(car,p)
 assert(!g.collides(car.x,car.z))
 assert(stepOut(g,car))
}
assert(g.route(chelsea,maverick,undefined,false).length>=2)
assert(g.route(maverick,chelsea,undefined,false).length>=2)
assert.equal(g.route(chelsea,town).length,0)
const seen=new Set(),stack=[chelsea.s.a]
while(stack.length){
 const n=stack.pop()
 if(seen.has(n))continue
 seen.add(n)
 for(const {a,b} of n.edges)stack.push(n===a?b:a)
}
assert(g.nodes.every(n=>g.inBounds(n.x,n.z)&&inEastBoston(n.x,n.z)===seen.has(n)))
let length=0
for(const s of g.segments)if(seen.has(s.a)){
 length+=s.len
 for(let i=0;i<=s.len;i+=3){
  const x=s.a.x+s.dx*i,z=s.a.z+s.dz*i
  assert(!g.collides(x,z)&&!g.water.contains(x,z)&&!g.solids.contains(x,z),s.road.n)
 }
}
assert(length>14500)
console.log('East Boston passed ·',seen.size,'connected local nodes,',Math.round(length),'m of clear centerlines, viaduct, collision and spawn checks')
