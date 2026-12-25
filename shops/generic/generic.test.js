// Exercise the real street survey, store bindings and neighborhood overrides.
// The GL-independent check reconstructs the room frame from each pane's UVs
// and compares it to the surveyed wall, including the recessed shop door.
import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {canvas,world} from '../../tools/river/map.js'
import {prepareRooms} from '../../places/index.js'
import {applySurvey} from '../../neighborhoods.js'
import {businessDistricts} from '../districts.js'
import {storefronts} from '../../storefronts.js'
import {nightMix} from '../../nightState.js'
import {displayType} from './display.js'

const {abs,round,hypot,floor}=Math
const near=(v,target,max=.002)=>assert(abs(v-target)<max,v+' should be '+target)
canvas()
const {g,scene,stores,data,blocks}=await world({bands:true,rail:true})
g.desktop=true
applySurvey(data.buildings,JSON.parse(gunzipSync(readFileSync(new URL('../../dist/facades.bin',import.meta.url)))))
prepareRooms(data,stores,blocks,g)
businessDistricts(data,stores,blocks,g)
const update=storefronts(T,scene,g,data.buildings,stores,false)
const independent=stores.rows.filter(r=>r[10]==='custom')
assert(independent.length>300)
const key=(x,z)=>round(x*10)+','+round(z*10)
const special=new Set(independent.map(r=>key(r[4],r[5])))
const fronts=new Map(),stops=new Map(),types=new Set()
for(const b of data.buildings){
 if(!Array.isArray(b?.store))continue
 for(const s of b.store){
  const {ax,az,w,u,v}=s
  const id=key(ax,az)
  assert(!special.has(id),'double frontage '+s.name)
  fronts.set(id,s)
  types.add(displayType(s).type)
  stops.set(floor((ax+u*w*.5)/168)+','+floor((az+v*w*.5)/168),s)
 }
}
assert(fronts.size>2200)
for(const kind of ['pub','coffee','restaurant','counter','pastry','salon','bank','laundry',
 'books','fashion','gallery','shoes','plants','music','optical','market','spirits','shelves','home',
 'studio','stage','pizza','instrument','bicycle','tools']){
 assert(types.has(kind),kind)
}

const seen=new WeakSet(),drawn=new Set(),lights=scene.userData.shopLights.length
let pages=0,retired=0,triangles=0,rooms=0
const shader=material=>{
 const s={...T.ShaderLib.lambert,uniforms:{}}
 material.onBeforeCompile(s)
 assert.equal(s.uniforms.uWindowNight,nightMix)
 return s
}
function inspect(m){
 const g=m.geometry,mat=m.material,page=mat.map.image
 const s=shader(mat)
 const [cols,rows,padU,padV]=s.uniforms.sbPage.value
 assert(cols<=2&&rows<=4)
 assert(s.vertexShader.includes('attribute vec3 shopRoom'))
 assert(s.fragmentShader.includes('sbShop(map,vMapUv'))
 assert(s.fragmentShader.includes('bwReflect(cameraPosition-eye'))
 const W=page.width/cols,H=page.height/rows
 assert(W===832&&H===400||W===448&&H===208)
 near(padU,5/W);near(padV,5/H)
 const {position:p,uv,normal:n,shopRoom:meta,shopLight:t,color}=g.attributes
 assert(meta.array instanceof Uint16Array)
 assert(color.normalized&&color.array instanceof Uint16Array)
 for(const a of Object.values(g.attributes)){
  assert.equal(a.count,p.count)
  if(a.array instanceof Float32Array)assert(a.array.every(Number.isFinite))
 }
 assert(g.index.array.every(i=>i<p.count))
 assert(uv.array.every(x=>x>=0&&x<=1))
 const indexed=new Map()
 for(let a=0;a<p.count;a+=4){
  if(!meta.getX(a))continue
  const W=meta.getX(a)/512,Y=meta.getY(a)/4096,code=meta.getZ(a),door=code>=16384
  const u=n.getZ(a),v=-n.getX(a),d=door?.104:.257
  near(hypot(u,v),1);near(n.getY(a),0)
  const col=floor(uv.getX(a)*cols),row=floor((1-uv.getY(a))*rows)
  const tile=col+' '+row
  const r=indexed.get(tile)||{count:0,doors:0}
  indexed.set(tile,r)
  r.count++
  if(door)r.doors++
  for(let j=a;j<a+4;j++){
   const x=(uv.getX(j)*cols-col-padU)/(1-2*padU)*W
   const y=(4-5*((1-uv.getY(j))*rows-row-padV)/(1-2*padV))/3*Y
   assert(x>=0&&x<=W&&y>=0&&y<=Y+.001)
   const ax=p.getX(j)-x*u+d*v,az=p.getZ(j)-x*v-d*u
   // Recover either side of a rounding boundary at half a decimetre.
   const f=r.shop||fronts.get(key(ax,az))||Array.from(fronts.values()).find(s=>hypot(s.ax-ax,s.az-az)<.004)
   assert(f,'unbound pane at '+[ax,az])
   const id=key(f.ax,f.az)
   r.shop=f
   near(f.u,u);near(f.v,v)
   near(f.ax+x*f.u-d*f.v,p.getX(j));near(f.az+x*f.v+d*f.u,p.getZ(j))
   near(f.datum+y,p.getY(j))
   near(f.height*.74,Y);near(f.w,W)
   assert.equal(f.light,floor(t.getX(j)/2),f.name)
   assert.equal(code%16384,displayType(f).code,f.name)
   drawn.add(id)
  }
 }
 assert(indexed.size>=1&&indexed.size<=8)
 for(const {shop,count,doors}of indexed.values()){
  assert.equal(doors,shop.w>9?2:1,shop.name)
  assert.equal(count,doors+3,shop.name)
 }
 rooms+=indexed.size
 pages++;triangles+=g.index.count/3
 mat.map.addEventListener('dispose',()=>{
  assert.equal(page.width,0)
  retired++
 })
}
const initial=scene.children.length
for(const f of stops.values()){
 update(f.ax+f.w*f.u*.5,f.az+f.w*f.v*.5)
 for(const m of scene.children){
  if(m.name!=='Street shops'||seen.has(m))continue
  inspect(m);seen.add(m)
 }
}
update(20000,20000)
assert.equal(scene.children.length,initial)
assert.equal(retired,pages)
assert.equal(scene.userData.shopLights.length,lights)
assert(triangles/rooms<570)
assert(drawn.size>fronts.size*.86)
const sample=fronts.values().next().value
const row=stores.rows.find(r=>r[0]===sample.name&&r[3]===sample.id)
const mobile=new T.Scene(),h={height:()=>0}
const model={...data.buildings[sample.id],store:false}
const load=storefronts(T,mobile,h,{[sample.id]:model},{keys:{[sample.id]:stores.keys[sample.id]},rows:[row]},true)
load(sample.ax,sample.az)
const compact=mobile.getObjectByName('Street shops')
assert(!compact.geometry.attributes.shopRoom)
assert(!shader(compact.material).fragmentShader.includes('sbShop'))
assert([320,512].includes(compact.material.map.image.width))
load(20000,20000)
assert.equal(mobile.children.length,0)
console.log('Shop interiors |',drawn.size,'fronts,',types.size,'displays,',pages,'released pages,',round(triangles/rooms),'triangles per front')
