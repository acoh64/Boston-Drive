import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {graph} from '../../roads.js'
import {elevation} from '../../relief.js'
const read=name=>readFileSync(new URL('../../dist/'+name,import.meta.url))
import {addEastBoston} from '../../eastBoston.js'
import {districts} from '../../harbor.js'
import {passages} from '../../passage.js'
const data=JSON.parse(read('city.json'))
addEastBoston(data);districts(data,JSON.parse(read('harbor.json')))
import {mergeModels,modelGeometry} from '../../cityModel.js'
import {gunzipSync}from 'node:zlib'
import {storefronts} from '../../storefronts.js'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
await MeshoptDecoder.ready
const cityBuf=gunzipSync(read('metro.bin')),stores=JSON.parse(read('storefronts.json'))
const blocks=mergeModels(data,stores,cityBuf.buffer.slice(cityBuf.byteOffset,cityBuf.byteOffset+cityBuf.length))
import {squareLots} from "../../copley.js"
import {businessDistricts,streetscape}from "../../shops/districts.js"
squareLots(data,blocks)
const g=graph(data),grid=read('relief.bin')
g.height=elevation(grid.buffer.slice(grid.byteOffset,grid.byteOffset+grid.length))
passages(g)
const scene=new T.Scene()
const fronts=businessDistricts(data,stores,blocks,g)
storefronts(T,null,g,data.buildings,stores,false)

globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({
 measureText:s=>({width:String(s).length*35}),createLinearGradient:()=>({addColorStop(){}}),
 createRadialGradient:()=>({addColorStop(){}})
},{get:(o,k)=>o[k]||(()=>{})})})}

import {boylstonPlaza} from '../../shops/prudential.js'
const atlas=new T.MeshLambertMaterial()
let seen=0
const finite=geo=>{
 if(!geo.index?.count&&geo.index)return
 if(!geo.boundingSphere)geo.computeBoundingSphere()
 assert(Number.isFinite(geo.boundingSphere.radius))
 const p=geo.attributes.position
 for(const attr of Object.values(geo.attributes))if(attr!==p&&attr.array instanceof Float32Array)assert(attr.array.every(Number.isFinite),'Invalid material coordinate')
 for(let i=0;i<p.array.length;i++)if(!Number.isFinite(p.array[i]))throw Error('Invalid vertex '+i)
}
import {common} from '../../common.js'
import {dotWalk} from '../../shops/dotWalk.js'
import {parkStreet} from '../../shops/bayVillage.js'
import {charlesWalk} from '../../shops/charlesWalk.js'
import {fens} from '../../fens.js'
common(scene,g,atlas)
fens(scene,g,atlas)
charlesWalk(scene,g,atlas)
parkStreet(scene,g,atlas)
dotWalk(scene,g,atlas)
boylstonPlaza(scene,g,atlas)
import {addTraffic} from '../../traffic.js'
import {contact} from '../../impact.js'
const cars=addTraffic(new T.Scene(),g),marked=new Set()
assert(g.offStreet.length>=26)
for(const c of g.offStreet){
 g.player={x:c.x+17,z:c.z-7,yaw:0,v:0,dist:0,wheel:0}
 cars(g.player.x,g.player.z,1/60)
 cars.forEachVisible(o=>{if(o.lot)marked.add(o)})
}
assert.equal(marked.size,g.offStreet.length)
for(const c of marked)for(const other of marked)if(c!==other)assert(!contact(c,other))
assert(g.collides(1111.4,3751.2,.16),'Missing Edward Everett Square pear')
scene.traverse(m=>{if(m.geometry)finite(m.geometry)})
for(const b of blocks)if(b.rows.some(r=>r.outlets)){
 const a=modelGeometry(b,true)
 finite(a)
 a.dispose()
}
const label=q=>[q.id,q.number,q.street,q.name].join(' ')
const identities=new Set()
for(const q of fronts){
 const id=label(q)
 assert(q.width>=1.52&&q.height>=2.15&&Math.abs(q.u*q.u+q.v*q.v-1)<1e-6,id)
 if(q.cut){
  assert(q.pierced>0,'Missing recess '+id)
  seen++
 }
 if(!q.name||q.opt.unlisted)continue
 assert(!identities.has(id),'Duplicate frontage '+id)
 identities.add(id)
 assert(g.shops.some(s=>s.id===q.id&&s.name===q.name&&Math.hypot(s.x-q.x,s.z-q.z)<.01),'Off map '+id)
}
assert(seen>=437)
for(const name of ['224 Boston','DJ’s Market','Andrew Square Auto Glass','The Whitney Hotel','Ostra','CityPlace Garage','Rebel’s Guild','Bella Florist','Corner Store','New England Law Boston']){
 assert.equal(fronts.filter(q=>q.name===name).length,1,name)
 assert.equal(g.shops.filter(q=>q.name===name).length,1,name)
}
assert(!g.shops.some(s=>s.id===60311&&s.name.includes('Skate')))
const city=fronts.find(q=>q.opt.design==='cityplace')
for(const d of [1.5,3,6,8,10]){
 assert(!g.solids.contains(city.x-2*city.u-d*city.v,city.z-2*city.v+d*city.u),'Transportation Building canopy blocked')
}
assert(g.shops.some(s=>s.name==='A Sanctuary Cafe'&&s.number==='80'))
assert(data.buildings[6587].handBuilt&&data.buildings[6587].h<6)
const station=fronts.find(s=>s.name==='Sunoco')
assert(station)
const atPump=(x,d)=>[station.x+x*station.u-station.v*d,station.z+x*station.v+station.u*d]
for(const aisle of [-4.22,4.22])for(let y=-14;y<3;y+=.25)assert(!g.collides(...atPump(aisle,y),1.235),'Blocked filling station')
for(const island of [0,-8.51,8.51])assert(g.collides(...atPump(island,-5.11),.55))
assert(fronts.some(s=>s.name==='Tasty Burger'&&s.number==='86'&&s.street==='Van Ness Street'))
assert(!g.shops.some(s=>s.name==='Blaze Pizza'&&s.number==='1282'))
assert(fronts.some(s=>s.name==='Emerson Colonial Theatre'&&s.number==='106'&&s.cut>5))
const lobby=fronts.find(s=>s.opt.design==='courtyard')
for(const d of [5,9,17,20,24,28,35]){
 assert(!g.solids.contains(lobby.x-d*lobby.v,lobby.z+d*lobby.u),'Blocked entry at 500')
}
assert(fronts.filter(s=>s.opt.edge&&s.cut).length>=8)
assert(fronts.some(s=>s.name==='Engine 33 & Ladder 15'&&s.depth>10))
assert(fronts.some(s=>s.name==='Berklee Performance Center'&&s.street==='Massachusetts Avenue'))
assert(g.shops.some(q=>q.street==='Boylston Street'&&q.name==='Marathon Sports'&&q.number==='671'))

const cam=new T.PerspectiveCamera(),lod=streetscape(scene,g,fronts,atlas)
const walk=(x,z)=>{
 cam.position.set(x,0,z)
 cam.updateMatrixWorld()
 lod.update(cam)
}
const tested=new Set()
let tris=0,cleared=0
for(const q of fronts){
 walk(q.x,q.z)
 const current=lod.children.filter(m=>m.userData.detail)
 assert(current.length>0&&current.some(m=>m.userData.detail.visible))
 for(const c of current){
  // Cells may be recreated after driving out of range. Count the actual
  // geometry received in each case.
  if(tested.has(c.uuid))continue
  tested.add(c.uuid)
  let total=0
  c.traverse(m=>{
   if(!m.geometry)return
   finite(m.geometry)
   total+=m.geometry.index.count/3
  })
  assert(total>40)
  tris+=total
  c.children.find(m=>m.geometry).geometry.addEventListener('dispose',()=>cleared++)
  const face=c.children.find(m=>m.name==='Clock')
  if(face){
   const hour=face.children[0],minute=face.children[1]
   g.weather={hour:12.5}
   lod.update(cam)
   assert(Math.abs(minute.rotation.z+25*Math.PI)<.00001)
   assert(Math.abs(hour.rotation.z+12.5*Math.PI/6)<.00001)
  }
 }
}
walk(20000,20000)
assert.equal(cleared,tested.size)
assert(lod.children.every(o=>o.visible&&!o.userData.detail))
console.log('Storefront walk |',seen,'cut into surveyed walls,',fronts.length,'shopfronts,',tris,'triangles streamed and released')
