import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {storefronts} from '../../storefronts.js'
import {paintFor} from '../../shopArt.js'
import {harvardSigns} from '../../harvardSigns.js'
import {somervilleSigns} from '../../somervilleSigns.js'
import {southieSigns} from '../../southieSigns.js'
import {graph} from '../../roads.js'
import {spawn} from '../../sim.js'
import {destinations} from '../../instruments.js'
import {locationSearch} from '../../destinations.js'

const read=name=>JSON.parse(readFileSync(new URL('../../'+name,import.meta.url)))
const data=read('dist/city.json'),{rows,keys}=read('dist/storefronts.json')
const fabric=new Map(read('fabric.json').map(a=>[a[1],a[12]]))
const g=graph(data),places=destinations(g)
const survey=JSON.parse(gunzipSync(readFileSync(new URL('../../dist/details.bin',import.meta.url))))
g.addressRanges={Cambridge:survey.ranges,...survey.addressRanges}
const lookup=locationSearch(g,places)
assert.equal(lookup('Veggie Galaxy','Cambridge').results.length,0)
for(const [id,key] of Object.entries(keys)){
 const p=data.buildings[id].p
 assert.deepEqual(key,[...p[0],p.length],'Building changed at index '+id)
}

// Measured walls supersede the more approximate map polygons. Check both
// ends of each bay against one wall and reject overlaps on the same wall.
const used=new Map()
function wall(id,x,z,X,Z,name){
 const p=data.buildings[id].p
 const walls=fabric.get(id)||p.map((a,i)=>[...a,...p[(i+1)%p.length]])
 for(const [a,b,c,d] of walls){
  const L=Math.hypot(c-a,d-b)
  if(!L)continue
  const u=(c-a)/L,v=(d-b)/L
  const project=(x,z)=>Math.abs((x-a)*v-(z-b)*u)<.02?(x-a)*u+(z-b)*v:NaN
  const t=project(x,z),T=project(X,Z),lo=Math.min(t,T),hi=Math.max(t,T)
  if(!(lo>=-.02&&hi<=L+.02))continue
  const key=[id,a,b,c,d].join(','),bays=used.get(key)||[]
  for(const [l,r,other] of bays)assert(hi<=l+.01||lo>=r-.01,name+' overlaps '+other)
  bays.push([lo,hi,name]);used.set(key,bays)
  return
 }
 assert.fail(name+' is off the wall of building '+id)
}

const shops=rows.map(([name,category,number,id,x,z,X,Z,detail,street])=>{
 const w=Math.hypot(X-x,Z-z)
 assert(name.trim()&&category&&keys[id]&&[-1,0,1].includes(detail),name)
 assert(w>2&&g.inBounds(x,z)&&g.inBounds(X,Z),name)
 wall(id,x,z,X,Z,name)
 return {name,number,street,id,kind:category,x:(x+X)/2,z:(z+Z)/2,normalX:-(Z-z)/w,normalZ:(X-x)/w}
})
// Check the runtime binding, including Target, which has a curved entrance
// on a separate mesh. No canvas or WebGL is needed until the first update.
storefronts(null,null,g,data.buildings,{keys,rows},false)
assert(g.shops.length===rows.length+1&&data.buildings[1554].corner)
const [corner,...attached]=g.shops
assert.equal(corner.name,'Target')
for(const [i,s] of attached.entries()){
 const {width,...hit}=s
 assert.deepEqual(hit,shops[i])
 assert(width>2)
 const style=paintFor(s.name,rows[i][8]===1,253)
 for(const color of [style.bg,style.ink,style.frame,style.cloth].filter(Boolean))assert.match(color,/^#[a-f0-9]{6}$/i)
}
for(const name of Object.keys({...harvardSigns,...somervilleSigns,...southieSigns})){
 assert(shops.some(s=>s.name===name),name+' sign has no matching shop')
}
shops.push(corner)
assert.equal(lookup('','Cambridge').results.length,0)
assert.equal(lookup('Central Square','Cambridge').results[0].get().name,'Central Square')
assert.equal(lookup('2000 Mass Ave, Cambridge','Boston').results[0].area,'Cambridge block')
for(const [text,name] of [
 ['target 564 mass ave','Target'],['veggie galaxy, Cambridge MA','Veggie Galaxy'],
 ['viale','Vialé'],['la fabrica central','La Fábrica Central'],
 ['cafe nero 589 mass ave','Caffè Nero'],['1369 coffee house','1369 Coffee House']
]){
 const {results,hint}=lookup(text,'Cambridge')
 assert.equal(hint,'',text)
 const hit=results[0].get()
 assert.equal(hit.name,name,text)
 assert.equal(hit.area,'Cambridge',text)
 const route=g.route(places[0],hit,places[0].yaw)
 assert(route.length>=2&&route.at(-1)===hit,text)
}
for(const {name,x,z} of shops){
 const {results}=lookup(name,g.city(x,z))
 assert(results.length<=6&&results.some(r=>r.get()?.name===name),name)
}

// Give branches unique temporary names to exercise every individual road
// and camera placement, including chains with more than six locations.
g.shops=shops.map((p,i)=>({...p,name:'branch'+i+'x'}))
for(const [i,p] of shops.entries()){
 const hit=lookup(g.shops[i].name,g.city(p.x,p.z)).results[0]?.get()
 assert(hit?.s.road.n&&g.inBounds(hit.x,hit.z)&&g.onRoad(hit.x,hit.z),p.name)
 const car={}
 spawn(car,hit)
 assert(g.onRoad(car.x,car.z)&&!g.collides(car.x,car.z),p.name)
 const view=hit.shopView
 assert(view&&g.onRoad(view.x,view.z)&&!g.collides(view.x,view.z),p.name)
 const dx=view.x-p.x,dz=view.z-p.z
 assert(dx*p.normalX+dz*p.normalZ>0&&Math.abs(view.yaw-Math.atan2(dx,dz))<1e-6,p.name)
 assert(Number.isFinite(view.pitch)&&view.fov>=14&&view.fov<=90,p.name)
 if(rows[i]?.[8]===1||p===corner)assert.equal(hit.s.road.n,'Massachusetts Avenue',p.name)
}
console.log('Checked '+shops.length+' shop names, road positions and camera views. Checked '+rows.length+' flat storefront spans.')
