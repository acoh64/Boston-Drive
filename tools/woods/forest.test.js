import {streetField} from '../../nightField.js'
import {winter,spruces} from '../../woods/winter.js'
import {parkFor,walks,winterVisits} from '../../woods/tour.js'
import {postcard} from '../../woods/postcard.js'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {canvas,world} from '../river/map.js'
import {curbPlan} from '../../traffic/stops.js'
import {installSections} from '../../traffic/sections.js'
import {dress} from '../../street.js'
import {rims} from '../../streets/rim.js'
import {air} from '../../atmosphere.js'
import {species,stock} from '../../woods/species.js'
import {grass} from '../../woods/grass.js'
import {scatter} from '../../woods/litter.js'
import {turf} from '../../woods/ground.js'

const read=name=>readFileSync(new URL('../../dist/'+name+'.bin',import.meta.url))
const array=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
const binary=name=>array(gunzipSync(read(name)))
const finite=a=>a.every(Number.isFinite)
canvas()
const create=document.createElement
document.createElement=()=>{
 const c=create(),ctx=c.getContext('2d')
 ctx.getImageData=ctx.createImageData=(x,y,w=x,h=y)=>({data:new Uint8ClampedArray(w*h*4)})
 c.getContext=()=>ctx
 return c
}
const {scene,data,g}=await world({paint:false})
const detail=JSON.parse(gunzipSync(read('details')))
installSections(g,array(read('sections')))
g.desktop=g.newInventory=true
g.lightingMap=binary('lighting')
g.rim=rims(scene,g,binary('curbs'))
g.parking=detail.parking
curbPlan(g)
scene.userData.height=g.height
g.forest=binary('forest')
assert.throws(()=>stock(g.forest.slice(0,-1)))
const update=dress(scene,g,detail)
const {trees,grid,layers}=g.grove
assert.equal(layers.length,18)
const {mesh:banks,outline,center}=g.grove.banks
assert.equal(banks.geometry.instanceCount,trees.length)
for(const a of ['trait','root'])assert(finite(banks.geometry.attributes[a].array))
const {data:ink,width:n}=outline.image
const coverage=Array.from({length:36},()=>[0,0])
for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const cell=Math.floor(y*6/n)*6+Math.floor(x*6/n)
 for(const k of [0,1])coverage[cell][k]+=ink[(y*n+x)*4+k]>90
}
for(const [bark,leaves] of coverage)assert(bark>120&&leaves>1800&&leaves<4200)
for(const [x,z]of [[-1310,25],[-931,-187]])for(const sign of [-1,1]){
 const buffer=grid.within(x,z,908)
 const above=[...buffer].filter(q=>sign*(q.z-z)>231&&Math.hypot(q.x-x,q.z-z)>258)
 assert(above.length>170)
}
const counts=[0,0,0,0,0,0],beds=[0,0,0]
for(const p of trees){
 const {x,z,form,kind,h,r,radius}=p
 assert(finite([x,z,form,kind,h,r,radius,p.seed])&&r>0&&h>0&&radius>0)
 assert.equal(form,species[kind].shape)
 counts[p.source]++
 if(p.source){
  assert(!g.water.contains(x,z)&&!g.solids.contains(x,z)&&!g.onRoad(x,z,-.72))
 }
 if(p.well){
  beds[p.bed]++
  assert(p.well>r+.187)
  if(p.guard)assert(g.pedBlocked(x,z,.27))
 }
}
assert(counts[1]>27000&&counts[2]>21000&&counts[3]>13000&&counts[4]>5600&&counts[5]>11000)
assert(beds[0]>24000&&beds[1]>1300&&beds[2]>145)
const lawn=grass(scene,g,data),leaves=lawn.leaves.mesh
for(const [x,z] of [[383,-143],[-1798,-318],[-380,-1384],[-2386,-1287],[-3520,-2182],[-3846,-4700],[346,-710],[3502,-718]]){
 g.rim.update(x,z)
 update(x,z)
 update.signals(.016,x,z)
 assert.equal(g.grove.overflow,0)
 assert.deepEqual(center.toArray(),[x,z])
 const placed=layers.reduce((n,p)=>n+p.mesh.count,0)
 assert.equal(placed,[...grid.within(x,z,258)].length)
 if(x<3500)assert(placed>0,x+','+z)
 for(const {mesh,habit,pruning,capacity}of layers){
  const n=mesh.count
  if(!n)continue
  assert(n<=capacity)
  for(const a of [mesh.instanceMatrix,habit,pruning])assert(finite(a.array.subarray(0,n*a.itemSize)))
 }
 air.bdSeason.value=2
 lawn.step(x,z)
 assert(finite(turf.arbHeights.value.image.data))
 assert(leaves.visible)
 const count=leaves.geometry.instanceCount
 const a=leaves.geometry.attributes.seat.data.array
 assert(finite(a.subarray(0,count*12)))
 if(x===383){
  assert(count>700&&lawn.show.visible&&lawn.show.count>70)
  const copy=a.slice(0,count*12)
  lawn.step(x,z)
  assert.deepEqual(copy,a.slice(0,count*12))
  const p=[...grid.within(x,z,60)].find(o=>species[o.kind].blossom)
  assert(p&&scatter(g,p,true)?.length)
  air.bdSeason.value=0;lawn.step(x,z)
  assert(leaves.geometry.instanceCount>0)
  air.bdSeason.value=1;lawn.step(x,z)
  assert(!leaves.visible)
  air.bdSeason.value=2;air.bdSnow.value=.9;lawn.step(x,z)
  assert(!leaves.visible&&!lawn.show.visible)
  air.bdSnow.value=0;lawn.step(x,z,true)
  assert(!leaves.visible&&!lawn.show.visible)
 }
}
console.log('Tree stand, field and litter checks',counts,beds)

const festival=g.holiday=winter(scene,g,true)
const field=streetField([],[],g.height)
const first=spruces[0]
air.bdSeason.value=2
festival.step(first.x,first.z)
assert(!festival.active&&!festival.lights&&!festival.blocks(first.x,first.z,.76))
assert.equal(festival.trees.length,0)
air.bdSeason.value=3
g.onFoot={x:first.x,z:first.z}
festival.step(first.x,first.z)
assert(!festival.blocks(first.x,first.z,.3))
g.onFoot=null
for(const [j,[id]] of walks.entries()){
 const q=winterVisits[id],{x,z}=q
 const h=parkFor(g,q)
 assert(h?.d<182&&!h.s.bridge&&!h.s.tube)
 assert(!g.onRoad(x,z,.23)&&!g.collides(x,z,.341,null)&&!g.pedBlocked(x,z,.29),id)
 const card=postcard(j,'#cff')
 assert(card.includes('<svg')&&!/NaN|undefined/.test(card))
 update(x,z)
 festival.step(x,z)
 const points=festival.points.geometry
 const n=points.drawRange.count
 assert(n>500&&n<=points.attributes.position.count,id)
 assert(finite(points.attributes.position.data.array.subarray(0,n*8)),id)
 if(j<2){
  const tree=festival.trees[j]
  assert(tree.visible&&festival.blocks(spruces[j].x,spruces[j].z,.282))
  assert(tree.children.at(-1).geometry.attributes.position.count>5000)
  for(const m of tree.children)assert(finite(m.geometry.attributes.position.array))
 }
 if(j===3||j===6)assert(festival.post.models[+(j===6)].mesh.count>0,id)
 assert(field.update(x,z,festival.lights))
 assert(field.shine.image.data.some(t=>t>15))
 assert(!field.update(x,z,festival.lights))
 assert(field.update(x,z))
 assert(!field.shine.image.data.some(t=>t>0))
}
air.bdSeason.value=1
festival.step(first.x,first.z)
assert(!festival.trees[0].visible&&!festival.trees[1].visible)
assert(!festival.lights&&!festival.blocks(first.x,first.z,.291))
console.log('Two winter trees, seasonal collision, lights and eight walking starts checked')
