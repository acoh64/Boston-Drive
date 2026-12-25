import {beaconHillPub,pubView,pubCameras} from '../../beaconHillPub.js'
import {footings,utilities} from '../../streetscape.js'
import {reginaPizza} from '../../reginaPizza.js'
import {santarpios} from '../../santarpios.js'
import {addEastBoston,addEastViaduct,inEastBoston} from '../../eastBoston.js'
import {favorites,favoriteStop,pizzaView,pizzaViews} from '../../favorites.js'
import {landmarkDetails} from '../../landmarkDetails.js'
import {oyster} from '../../oyster.js'
import {hanover} from '../../hanover.js'
// Exercise the storefront builders together in game order, with real Three.js
// geometry and terrain. Only Canvas2D painting and font metrics are stubbed.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {dress} from '../../street.js'
import {graph} from '../../roads.js'
import {spawn} from '../../sim.js'
import {destinations} from '../../instruments.js'
import {locationSearch} from '../../destinations.js'
import {applySurvey,streetCorners,hillGardens} from '../../neighborhoods.js'
import {elevation,groundObjects} from '../../relief.js'
import {kongFront} from '../../places/kongFront.js'
import {garageBlock,jfkLetters} from '../../places/garageBlock.js'
import {harvard} from '../../harvard.js'
import {bookrow} from '../../bookrow.js'
import {davis} from '../../davis.js'
import {storefronts} from '../../storefronts.js'

const root=new URL('../../',import.meta.url)
function read(file){
 const bytes=readFileSync(new URL(file,root))
 return bytes[0]===31?gunzipSync(bytes):bytes
}
const json=file=>JSON.parse(read(file))
const noop=()=>{},gradient=()=>({addColorStop:noop})
globalThis.document={createElement(tag){
 assert.equal(tag,'canvas')
 return {getContext(){
  return {save:noop,restore:noop,translate:noop,scale:noop,rotate:noop,clip:noop,
   beginPath:noop,closePath:noop,fillRect:noop,strokeRect:noop,fill:noop,stroke:noop,
   getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:noop,
   ellipse:noop,arc:noop,rect:noop,roundRect:noop,bezierCurveTo:noop,quadraticCurveTo:noop,moveTo:noop,lineTo:noop,fillText:noop,strokeText:noop,
   measureText:s=>({width:String(s).length*20}),createLinearGradient:gradient,createRadialGradient:gradient}
 }}
}}
const city=json('dist/city.json'),catalog=json('dist/storefronts.json')
addEastBoston(city)
const {buildings}=city,{rows,keys}=catalog,survey=json('harvardSurvey.json')
const original=rows.length
const detail=json('dist/details.bin'),g=graph(city),scene=new T.Scene()
const material=new T.MeshLambertMaterial({side:T.DoubleSide})
g.height=scene.userData.height=elevation(Uint8Array.from(read('dist/relief.bin')).buffer)
g.parking=detail.parking
g.addressRanges={Cambridge:detail.ranges,...detail.addressRanges}
applySurvey(buildings,json('dist/facades.bin'))
harvard(T,scene,buildings,catalog,material)
davis(T,scene,buildings,catalog,material,g)
bookrow(T,scene,buildings,catalog,material)
hanover(T,scene,buildings,catalog,material)
reginaPizza(T,scene,buildings,catalog,material)
santarpios(T,scene,buildings,catalog,material)
addEastViaduct(T,scene,g,material)
oyster(T,scene,buildings,catalog,material)
landmarkDetails(T,scene,buildings,catalog,material)
const updatePub=beaconHillPub(T,scene,buildings,catalog,material)
const update=storefronts(T,scene,g,buildings,catalog,false)
groundObjects(scene.children,g.height)
// Doorway façades are already in absolute survey space. Bring the fixed
// JFK and Mt Auburn walls into the scene before casting from search.
const near=new T.Scene()
garageBlock(near,g,material)
kongFront(near,g,material)
const jfk=[]
near.traverse(m=>{if(m.isMesh&&(m.parent===near||m.name.includes('letters & marquee')))jfk.push(m)})
scene.add(...jfk)
// Register street lights, tree trunks and sight-line hints in the graph.
// Those instance pools do not participate in the architectural ray tests.
const roadside=new T.Scene()
roadside.userData.height=g.height
detail.subway=detail.subway.filter(([x])=>Math.abs(x+3617.7)>.05)
dress(roadside,g,detail)
const fixed=[...scene.children]
const {hypot,abs}=Math
function inspect(mesh){
 const {attributes,index}=mesh.geometry,n=attributes.position.count
 assert(n>0&&index.count>0&&index.count%3===0,mesh.name)
 assert(index.array.every(v=>v<n),mesh.name+' triangle index')
 for(const [k,attr] of Object.entries(attributes)){
  assert(attr.count===n&&attr.array.every(Number.isFinite),mesh.name+' '+k)
 }
 // Architectural surfaces tile. Other textures must fit their page.
 if(mesh.material!==material)assert(attributes.uv.array.every(v=>v>=0&&v<=1),mesh.name+' atlas bounds')
}
for(const m of fixed)inspect(m)
// The other street studies run in their own batches, separate from the two
// square ray tests. Check that all five locations and the garden layer exist.
const neighborhoods=new T.Scene()
streetCorners(T,neighborhoods,buildings,material)
hillGardens(T,neighborhoods,city,material,g)
groundObjects(neighborhoods.children,g.height)
assert.equal(neighborhoods.children.length,6)
for(const m of neighborhoods.children)inspect(m)
for(const id of [...Object.keys(survey),17848,43052,50472,19273,21495]){
 assert(buildings[id].handBuilt,'Missing custom building '+id)
}
assert.equal(g.shops.length,rows.length+1) // Target has a separate curved storefront.
assert.equal(g.shops[0].name,'Target')
const shops=g.shops.slice(1)
const affected=[]
const used=new Map()
for(const [i,row] of rows.entries()){
 const [name,,,id,x,z,X,Z,,,mode]=row
 if(!mode)continue
 const p=buildings[id].p,s=shops[i]
 assert.deepEqual(keys[id],[...p[0],p.length],name)
 assert.equal(name,s.name)
 assert.deepEqual(s.camera,row[11],name+' preferred camera binding')
 assert(s.width>2&&s.x===(x+X)/2&&s.z===(z+Z)/2,name)
 const drawn=buildings[id].store
 const generic=Array.isArray(drawn)&&drawn.find(b=>b.name===name&&b.ax===x&&b.az===z)
 assert.equal(!!generic,mode!=='custom',name)
 if(generic)assert(generic.central,name)
 affected.push({s,id,mode})
 // Two built-out vestibules follow the mapped edge in front of the survey.
 const existing=p.map((v,j)=>[...v,...p[(j+1)%p.length]])
 const bay=id===460&&name==='Pavement Coffeehouse'||id===1041&&name==="Cardullo's Gourmet Shoppe"
 const walls=survey[id]&&!bay?survey[id][3].map(w=>w.slice(1,5)):existing
 let found=false
 for(const [a,b,c,d] of walls){
  const w=hypot(c-a,d-b),u=(c-a)/w,v=(d-b)/w
  const t=(x,z)=>abs((x-a)*v-(z-b)*u)<.02?(x-a)*u+(z-b)*v:NaN
  const l=t(x,z),r=t(X,Z)
  if(!(l>=-.02&&r>l&&r<=w+.02))continue
  const key=[id,a,b,c,d].join(','),intervals=used.get(key)||[]
  for(const [L,R,other] of intervals)assert(r<=L+.01||l>=R-.01,name+' overlaps '+other+' at '+id)
  intervals.push([l,r,name]);used.set(key,intervals)
  found=true;break
 }
 assert(found,name+' off the front wall of '+id)
}
const hCount=affected.filter(({id})=>survey[id]).length
const pizzaIDs=affected.filter(({s})=>/Regina|Santarpio/.test(s.name)).map(({id})=>id)
assert.equal(pizzaIDs.length,2)
const extra=affected.filter(({id})=>pizzaIDs.includes(id)||[17797,2710,5356,5369,5362,16316,5152,3077,13072,4889].includes(id))
assert.equal(extra.length,15)
assert(extra.every(r=>r.mode==='custom'))
const dCount=affected.length-hCount-extra.length
assert(hCount>=108&&dCount>=76,'Lost storefront detail in one or both squares')
const places=destinations(g),lookup=locationSearch(g,places)
assert.equal(shops.filter(s=>s.name==="Mike's Pastry").length,2)
assert.equal(favorites.length,15)
for(const [name,alias] of [['Pizzeria Regina','Reginas Pizza'],['Santarpio','Santarpios Pizza'],
 ['Pizzeria Regina','11½ Thacher St'],['Santarpio','111 Chelsea St, East Boston']]){
 const result=lookup(alias,'Boston').results[0]?.get()
 assert(result?.name.includes(name),'Missing '+alias)
}
const east=places.find(p=>p.name==='East Boston')
assert(east&&inEastBoston(east.x,east.z))
assert.equal(g.route(places[0],east).length,0,'Keep routes off the harbor')
assert.equal(new Set(favorites.map(f=>f[0])).size,favorites.length)
for(const i of favorites.keys()){
 const stop=favoriteStop(g,i),v=stop.shopView,car={}
 assert(stop.s.road.n&&stop.d<10&&v.favorite===i,stop.name)
 assert(g.inBounds(v.x,v.z)&&g.onRoad(v.x,v.z)&&!g.collides(v.x,v.z),stop.name)
 assert(v.fov>18&&v.fov<90&&[v.pitch,v.yaw].every(Number.isFinite),stop.name)
 const id=favorites[i][0]
 if(pizzaViews[id]){
  for(const j of pizzaViews[id].keys()){
   const {x,z,yaw,pitch,fov}=pizzaView(stop,j)
   assert(g.inBounds(x,z)&&g.onRoad(x,z)&&!g.collides(x,z),id+' view '+j)
   assert([yaw,pitch,fov].every(Number.isFinite))
   let d=0
   while(d<25&&!g.solids.contains(x-Math.sin(yaw)*d,z-Math.cos(yaw)*d))d+=.1
   assert(d>3&&d<25,id+' camera does not face a storefront')
  }
 }
 const url=new URL(stop.reference)
 assert(url.hostname==='www.google.com'&&url.searchParams.get('map_action')==='pano')
 spawn(car,stop)
 for(const d of [-1.36,0,1.36]){
  assert(!g.collides(car.x+d*stop.s.dx,car.z+d*stop.s.dz),'Blocked Drive here at '+stop.name)
 }
}
// The pub cameras move only the eye. The driving start stays on Charles
// Street, even if a stale URL contains an unknown or inherited room name.
const pubIndex=favorites.findIndex(([id])=>id==='pub')
assert(pubIndex>=0)
const pub=favoriteStop(g,pubIndex),street={...pub.shopView,room:'street'}
assert.equal(pub.s.road.n,'Charles Street')
for(const key of ['street',undefined,'unknown','constructor']){
 assert.deepEqual(pubView(pub,key),street)
}
const interior=fixed.find(m=>m.geometry.hasAttribute('pubSpace'))
assert(interior,'Missing pub interior')
// Both reflected viewpoints must cover the four corners of the lettered
// mirror. The door end projects to the right in the virtual camera.
let captures=0,target=null
const mirrorRenderer={
 getRenderTarget:()=>target,
 setRenderTarget:t=>{target=t},
 render(room,camera){
  assert(target?.isWebGLRenderTarget)
  assert.equal(room.children.length,1)
  assert.equal(room.children[0].geometry,interior.geometry)
  camera.updateMatrixWorld()
  const {position,finishId,pubSpace}=interior.geometry.attributes
  let corners=0
  for(let i=0;i<position.count;i++)if(finishId.getX(i)===14){
   const p=new T.Vector3().fromBufferAttribute(position,i).project(camera)
   const nearStreet=pubSpace.getZ(i)>-5.526
   assert(abs(p.x-(nearStreet?1:-1))<.001&&abs(p.y)<1,'Incorrect pub mirror projection')
   corners++
  }
  assert.equal(corners,4)
  captures++
 }
}
const pubRay=new T.Raycaster()
let pubSightlines=0
for(const room of ['bar','mirror','games']){
 const v=pubView(pub,room)
 assert.equal(v.room,room)
 assert.equal(v.favorite,pubIndex)
 assert.equal(v.eye,pubCameras[room][1])
 assert.equal(v.fov,pubCameras[room][6])
 assert(v.eye>1&&v.eye<2.5&&v.fov>30&&v.fov<100,room)
 assert([v.x,v.z,v.pitch,v.yaw].every(Number.isFinite)&&g.inBounds(v.x,v.z),room)
 const eye=new T.Vector3(v.x,g.height(v.x,v.z)+v.eye,v.z),before=captures
 updatePub(mirrorRenderer,eye,room)
 updatePub(mirrorRenderer,eye,room)
 assert.equal(target,null)
 assert.equal(captures-before,room==='games'?0:1,'Unexpected mirror redraws')
 // Match the game camera on landscape and portrait screens. Cast from
 // the eye itself so geometry behind the near plane cannot go unnoticed.
 for(const aspect of [16/9,390/844]){
  const fov=Math.min(112,v.fov*(1+.79*Math.max(0,1-aspect)))
  const camera=new T.PerspectiveCamera(fov,aspect,.12,100)
  camera.position.set(v.x,g.height(v.x,v.z)+v.eye,v.z)
  camera.rotation.set(v.pitch,v.yaw,0,'YXZ')
  camera.updateMatrixWorld()
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   const sample=room+' at '+aspect+' ('+i+','+j+')'
   pubRay.setFromCamera({x:i*.47,y:j*.47},camera)
   const hit=pubRay.intersectObjects(fixed,false)[0]
   assert(hit?.object===interior,'Obstructed pub view or missing room surface at '+sample)
   const depth=-hit.point.applyMatrix4(camera.matrixWorldInverse).z
   assert(depth>camera.near+.05&&depth<camera.far,'Clipped pub view at '+sample)
   pubSightlines++
  }
 }
}
assert.deepEqual(pub.shopView,favoriteStop(g,pubIndex).shopView,'Pub view changed the street start')
const shadows=new T.Scene()
footings(shadows,buildings,catalog)
utilities(shadows,g)
groundObjects(shadows.children,g.height)
inspect(shadows.children[1])
const {position,color}=shadows.children[0].geometry.attributes
assert(position.count>0&&position.count===color.count&&position.array.every(Number.isFinite))
assert(color.itemSize===4&&color.array.every(k=>k>=0&&k<=1))
for(const {s} of affected){
 const {results}=lookup(s.name,g.city(s.x,s.z))
 assert(results.some(r=>r.get()?.name===s.name),'Search missed '+s.name)
}

// Temporary names make the exact branch selectable even for common chains.
// Resolve routes from the corresponding square and check all three collision
// points the car samples on its first movement.
g.shops=affected.map(({s},i)=>({...s,name:'squarebranch'+i+'x'}))
const scenarios=affected.map(({s,id,mode},i)=>{
 const hit=lookup(g.shops[i].name,g.city(s.x,s.z)).results[0]?.get()
 assert(hit?.s.road.n&&hit.shopView,'Missing shop camera for '+s.name)
 const start=inEastBoston(s.x,s.z)?east:places.find(p=>p.name===(survey[id]?'Harvard Square':'Davis Square'))
 const route=g.route(start,hit,start.yaw)
 assert(route.length>=2&&route.at(-1)===hit,'No route to '+s.name)
 const car={};spawn(car,hit)
 assert(g.onRoad(car.x,car.z)&&g.inBounds(car.x,car.z),'Spawn off road at '+s.name)
 for(const d of [-1.36,0,1.36]){
  assert(!g.collides(car.x+d*hit.s.dx,car.z+d*hit.s.dz),'Blocked spawn at '+s.name)
 }
 const v=hit.shopView,dx=v.x-s.x,dz=v.z-s.z
 assert(g.inBounds(v.x,v.z)&&g.onRoad(v.x,v.z)&&!g.collides(v.x,v.z),'Bad camera at '+s.name)
 if(s.camera)assert.deepEqual([v.x,v.z],s.camera,'Skipped preferred view at '+s.name)
 assert(dx*s.normalX+dz*s.normalZ>0&&abs(v.yaw-Math.atan2(dx,dz))<1e-6,s.name)
 const pitch=Math.atan2(.67+g.height(s.x,s.z)-g.height(v.x,v.z),hypot(dx,dz))
 assert(abs(v.pitch-pitch)<1e-6&&v.fov>=14&&v.fov<=90,s.name)
 return {s,mode,v}
})

// Cast across the shop's sign band from the actual search view. A lamp
// or column can cross the sign. Require at least three of five sightlines
// to reach the intended street wall, allowing for projecting marquees.
let jfkSignRays=0
const ray=new T.Raycaster(),seen=new WeakSet(fixed)
for(const {s,mode,v} of scenarios){
 update(v.x,v.z)
 for(const m of scene.children)if(!seen.has(m)){inspect(m);seen.add(m)}
 const origin=new T.Vector3(v.x,g.height(v.x,v.z)+2.51,v.z)
 let visible=0
 for(const fraction of [0,-.18,.18,-.34,.34]){
  const off=fraction*s.width
  // At JFK this generic strip passes through open glass. Test the
  // actual smaller, off-center neon panel and its registered camera.
  const neon=s.name==='Tasty Burger'&&s.street==='John F. Kennedy Street'
  if(neon)jfkSignRays++
  const target=neon?jfkLetters(fraction):new T.Vector3(s.x+s.normalZ*off,g.height(s.x,s.z)+3.24,s.z-s.normalX*off)
  const distance=target.distanceTo(origin)
  ray.set(origin,target.sub(origin).normalize())
  ray.far=distance+.06
  const first=ray.intersectObjects(scene.children,false)[0]
  if(!first)continue
  const custom=mode==='custom'
  const typeMatches=neon?first.object.name.includes('letters & marquee'):custom?fixed.includes(first.object):first.object.name==='Street shops'
  if(typeMatches&&distance-first.distance<(custom?3:1.3))visible++
 }
 assert(visible>=3,s.name+' visible on only '+visible+' of 5 rays')
}
assert.equal(jfkSignRays,5,'JFK Tasty Burger halo sign')
// Leave the squares, including the shop loading margin, to check disposal.
update(1e5,1e5)
assert.equal(scene.children.length,fixed.length,'Dynamic storefronts were not unloaded')
assert(fixed.every(m=>m.parent===scene),'Static square architecture was unloaded')
const triangles=fixed.reduce((k,m)=>k+m.geometry.index.count/3,0)
console.log('Checked '+hCount+' Harvard, '+dCount+' Davis and '+extra.length+' other storefronts ('+(rows.length-original)+
 ' new), '+triangles+' static triangles, '+scenarios.length+' routes and spawns, '+scenarios.length*5+' storefront sightlines, '+
 pubSightlines+' pub interior sightlines, '+favorites.length+' tour cameras and driving starts.')
