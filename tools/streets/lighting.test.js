import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {canvas,world} from '../river/map.js'
import {curbPlan} from '../../traffic/stops.js'
import {installSections} from '../../traffic/sections.js'
import {dress} from '../../street.js'
import {pavement} from '../traffic/pavement.js'
import {readPoles,socket,standards} from '../../streets/standards.js'
import {lug} from '../../streets/wires.js'
import {sockets} from '../../streets/iron.js'
import {locations} from '../../streets/placements.js'

const {hypot,abs,max,min}=Math
canvas()
const create=document.createElement
document.createElement=()=>{
 const c=create(),ctx=c.getContext('2d')
 ctx.getImageData=ctx.createImageData=(x,y,w=x,h=y)=>({data:new Uint8ClampedArray(w*h*4)})
 c.getContext=()=>ctx
 return c
}
const read=name=>readFileSync(new URL('../../dist/'+name,import.meta.url))
const binary=name=>{
 const b=gunzipSync(read(name+'.bin'))
 return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
}
const {scene,g}=await world()
const detail=JSON.parse(gunzipSync(read('details.bin')))
const bytes=read('sections.bin'),map=pavement()
installSections(g,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
g.desktop=g.newInventory=true
g.lightingMap=binary('lighting')
const {rows,spans}=readPoles(g.lightingMap)
assert.throws(()=>readPoles(g.lightingMap.slice(0,-1)))
assert(rows.length>30000&&spans.length>3550)
g.parking=detail.parking
curbPlan(g)
scene.userData.height=g.height
const update=dress(scene,g,detail)
const {items,runs,grid,cables,layers}=g.masts
const all=scene.userData.streetLights
const f=locations(g,binary('fittings'))
let n=all.length-items.reduce((t,p)=>t+p.item.lamps.length,0)
assert(n>=2&&items.length>=rows.length-512)
let k=0
for(const p of items){
 const {x,z,item,a,y}=p
 assert(Number.isFinite(x+y+z+a))
 assert(!g.solids.contains(x,z)&&!g.water.contains(x,z))
 if(g.cambridge(x,z))assert(![1,5].includes(map.surface(x,z)))
 if(g.onRoad(x,z,.078))assert([2,3].includes(map.surface(x,z)))
 assert(g.collides(x,z,.135)&&g.pedBlocked(x,z,.16))
 assert(!f.blocks(x,z,.162))
 for(const l of item.lamps){
  const s=socket(l,x,z,a,y)
  assert.deepEqual(all[n++],s)
  assert(!g.solids.contains(s.x,s.z)&&s.y>y+3)
 }
 for(const q of grid.within(x,z,2.24))assert(q===p)
 if(p.source===4&&item.name==='double'&&abs(z-758)<8)k++
}
assert.equal(k,3)
assert.equal(n,all.length)
let density=0
for(const l of runs){
 assert(l.len>6&&l.len<60)
 assert(l.a.item.timber&&l.b.item.timber)
 density=max(density,[...cables.grid.within(l.x,l.z,199)].length*sockets.length)
 for(let i=0;i<sockets.length;i++){
  const [x,y,z]=lug(l.a,i),[X,Y,Z]=lug(l.b,i)
  for(let j=0;j<=34;j++){
   const t=j/34,r=x+(X-x)*t,s=z+(Z-z)*t
   assert(!g.solids.contains(r,s))
   const clearance=y+(Y-y)*t-l.len*.029*4*t*(1-t)-g.height(r,s)
   assert(clearance>2.76,'Low line '+clearance+' at '+r+','+s)
  }
 }
}
assert(runs.length>3400&&density<cables.capacity)
for(const l of layers){
 const geom=l.geometry
 const {position,lampCoat:coat}=geom.attributes
 for(const a of Object.values(geom.attributes))assert(a.array.every(Number.isFinite))
 const def=standards[Math.floor(layers.indexOf(l)/2)]
 for(const [x,y,z]of def.lamps){
  let d=Infinity
  for(let i=0;i<position.count;i++)if(coat.getX(i)>0){
   d=min(d,hypot(x-position.getX(i),y-position.getY(i),z-position.getZ(i)))
  }
  assert(d<.41,def.name+' lacks illuminated glass at socket')
 }
}
const check=[...standards.map(t=>items.find(p=>p.item===t)).filter(Boolean),...items.filter((_,i)=>i%91===0)]
for(const {x,z} of check){
 update(x,z)
 assert.equal(g.masts.overflow,0)
 assert.equal(layers.reduce((t,m)=>t+m.count,0),[...grid.within(x,z,272)].length)
 const expected=[...cables.grid.within(x,z,193)].length*sockets.length
 assert.equal(cables.mesh.geometry.instanceCount,expected)
}
console.log(items.length+' street supports, '+n+' lenses, '+runs.length+' spans and '+check.length+' viewpoints')
