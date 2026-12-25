// Exercise the real fixtures on the elevation grid. Canvas painting is
// stubbed so these checks do not need an active WebGL context.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {graph} from '../roads.js'
import {nearby} from '../nearby.js'
import {dress} from '../street.js'
import {elevation} from '../relief.js'
import {nightMix} from '../nightState.js'

function read(file){
 const bytes=readFileSync(new URL('../dist/'+file,import.meta.url))
 return bytes[0]===31?gunzipSync(bytes):bytes
}
const ctx=new Proxy({getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const scene=new T.Scene(),g=graph(JSON.parse(read('city.json')))
const detail=JSON.parse(read('details.bin'))
g.height=scene.userData.height=elevation(Uint8Array.from(read('relief.bin')).buffer)
g.parking=detail.parking
const update=dress(scene,g,detail)
const posts=scene.userData.streetLights,grid=nearby(posts,40)
for(const p of posts){
 const height=p.y-g.height(p.x,p.z)
 assert(height>2.7&&height<9.5&&p.color>0&&p.power>0)
}
assert(posts.some(p=>p.power<.8)&&posts.some(p=>p.power>1))
let total=0,lit=0
for(const {a,dx,dz,len,road} of g.segments){
 if(!road.n||road.t==='service'||!g.cambridge(a.x,a.z))continue
 for(let d=6;d<len;d+=12){
  total++
  if(!grid.within(a.x+d*dx,a.z+d*dz,30).next().done)lit++
 }
}
assert(total>0&&lit/total>.98,'Check Cambridge lighting gaps')

const glows=scene.getObjectByName('Street lantern glow')
const signals=scene.getObjectByName('Traffic signal glow')
const lenses=scene.children.find(o=>o.isInstancedMesh&&o.material.userData.nightEmitter)
for(const mesh of [glows,signals]){
 assert.equal(mesh.material.uniforms.lampPower,nightMix)
 assert(mesh.material.depthTest&&!mesh.material.depthWrite)
}
const phases=new Set()
for(const [x,z] of [[350,-711],[-2343,-1222],[-3617,-2161],[817,361],[588,-663]]){
 update(x,z)
 const {bulb}=glows.geometry.attributes
 assert(glows.geometry.instanceCount>0&&glows.geometry.instanceCount<bulb.count)
 for(let i=0;i<glows.geometry.instanceCount;i++){
  const found=grid.within(bulb.getX(i),bulb.getZ(i),.002)
  assert([...found].some(p=>Math.abs(p.y-bulb.getY(i))<.002))
 }
 // A complete 28-second signal cycle, checking the active color and
 // source position while the nearby light buffers change between blocks.
 for(let t=0;t<=28;t++){
  update.signals(1,x,z)
  const {bulb,tint}=signals.geometry.attributes
  assert.equal(signals.geometry.instanceCount,lenses.count)
  for(let i=0;i<lenses.count;i++){
   const a=lenses.instanceMatrix.array
   assert.equal(bulb.getX(i),a[i*16+12])
   assert.equal(bulb.getY(i),a[i*16+13])
   assert.equal(bulb.getZ(i),a[i*16+14])
   const color=new T.Color()
   lenses.getColorAt(i,color)
   const phase=[0xff3626,0xffbf28,0x4ff899].indexOf(color.getHex())
   const halo=tint.getX(i)<.5?2:tint.getY(i)<.5?0:1
   phases.add(phase)
   assert.equal(halo,phase)
  }
 }
}
assert.equal(phases.size,3)
console.log('Checked',posts.length,'street lights, all signal phases and',lit,'of',total,'Cambridge road samples within 30 m of a lamp.')
