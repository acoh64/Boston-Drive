import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
import {mergeModels,buildSurvey,wallPhase} from '../../cityModel.js'
import {addEastBoston} from '../../eastBoston.js'
import {districts} from '../../harbor.js'
import {graph} from '../../roads.js'
import {elevation} from '../../relief.js'
import {storefronts} from '../../storefronts.js'

const read=name=>readFileSync(new URL('../../dist/'+name,import.meta.url))
const data=JSON.parse(read('city.json')),shops=JSON.parse(read('storefronts.json'))
addEastBoston(data);districts(data,JSON.parse(read('harbor.json')))
const buf=gunzipSync(read('metro.bin')),count=data.buildings.length
await MeshoptDecoder.ready
assert.deepEqual(mergeModels(data,shops,null),[])
const blocks=mergeModels(data,shops,buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length))
const rows=blocks.flatMap(b=>b.rows)
assert(rows.length>31000)
assert(blocks.length>2000)
let vertices=0,faces=0,walls=0,entries=0
for(const r of rows){
 assert(r.nv>0&&r.nf>0&&r.top>r.ground+.25)
 for(const i of r.faces)if(i>=r.nv)throw Error('Invalid triangle')
 for(const k of r.panels)if(k>r.nw)throw Error('Invalid facade reference')
 for(let i=0;i<r.nw;i++){
  const f=wallPhase(r,i)
  if(!(f.w>.85&&f.bays>=1&&Number.isFinite(f.rise)&&f.rise>2.5))throw Error('Invalid dimensions')
  if(f.flags&2)entries++
 }
 vertices+=r.nv;faces+=r.nf;walls+=r.nw
}
assert(entries>24000)
for(const id of [330,1554,13072,5152,2710,5362,5363,11317,4889,13196,5356,17797,1987,51330]){
 assert(!data.buildings[id].retired,'Lost a custom storefront '+id)
}
for(const id of [18,19,20,21,22,23,25])assert.equal(rows.filter(r=>r.type===id).length,1)
for(const b of data.buildings.slice(count)){
 assert(b.p.length>=3)
 for(const [x,z] of b.p)if(!(x>-8000&&x<6500&&z>-7800&&z<4500))throw Error('Footprint outside data bounds')
}
const g=graph(data),grid=read('relief.bin')
g.height=elevation(grid.buffer.slice(grid.byteOffset,grid.byteOffset+grid.length))
storefronts(T,null,g,data.buildings,shops,false)
assert.equal(g.shops.length,shops.rows.length+1)
for(const r of shops.rows){
 assert(!data.buildings[r[3]].retired,'Storefront on retired lot')
 assert(g.shops.some(s=>s.name===r[0]&&Math.abs(s.x-(r[4]+r[6])/2)<.01))
}
// Move well beyond the disposal radius, then return to the same location.
const scene=new T.Scene(),camera=new T.PerspectiveCamera(),material=new T.MeshLambertMaterial()
const lod=buildSurvey(scene,blocks,g,material)
function visit(x,z){
 camera.position.set(x,7,z)
 camera.updateMatrixWorld()
 lod.update(camera)
 for(const mesh of lod.children){
  const b=mesh.geometry.boundingSphere
  assert(b.radius>0&&Number.isFinite(b.radius)&&b.radius<900)
 }
 return lod.children.map(m=>m.name).sort()
}
const first=visit(-164,424)
assert(first.some(k=>k.endsWith('Street'))&&first.some(k=>k.endsWith('Skyline')))
assert(first.some(k=>k.includes('Cornices')))
const initial=new Set(lod.children)
let disposed=0
for(const m of initial)m.geometry.addEventListener('dispose',()=>disposed++)
visit(-3830,-2080)
assert.equal(disposed,first.length)
assert.deepEqual(visit(-164,424),first)
console.log('Desktop city model',rows.length,'buildings',vertices,'vertices',faces,'triangles',walls,'wall groups',entries,'entrance candidates')
