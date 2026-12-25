import assert from 'node:assert/strict'
import * as T from 'three'
import {world,canvas} from './river/map.js'
import {air} from '../atmosphere.js'
import {modelGeometry} from '../cityModel.js'
import {railway} from '../transit/network.js'
import {businessDistricts} from '../shops/districts.js'
import {compose} from '../shops/windows.js'
import {reservePavilions} from '../streets/green/pavilions.js'
import {stationList} from '../transit/central.js'
import {platformView,railParking} from '../transit/tour.js'
import {streetLanding,gateAt} from '../transit/doors.js'
import {pavement} from '../walkSpace.js'
import {spawn} from '../sim.js'
import {greenLandmarks,cornerView,alongLine} from '../streets/green/landmarks.js'
import {storefronts} from '../storefronts.js'

canvas()
const {scene,g,data,mat,blocks,stores}=await world({bands:true,rail:true})
g.desktop=true
g.rail=railway(g)
const fronts=businessDistricts(data,stores,blocks,g).filter(f=>f.opt.railStreet)
storefronts(T,null,g,data.buildings,stores,false)
reservePavilions(g,data)
greenLandmarks(scene,g,data,mat)
assert.equal(fronts.length,129)
for(const id of [66575,66576,61260,60010]){
 assert(!blocks.some(b=>b.rows.some(r=>r.id===id)))
}
for(const pit of g.portals.slice(-3)){
 const p=g.foundations.find(area=>area.edges===pit.edges)
 assert(p)
 const x=(p.l+p.r)*.5,z=(p.t+p.b)*.5
 const r=p.cut({arr:[x-.2,0,z-.2,x,0,z+.2,x+.2,0,z-.2],idx:[0,1,2]})
 assert.equal(r.length,0)
}
for(const [id]of stationList)for(const dir of [-1,1]){
 const v=platformView(g.rail,id,dir),car={}
 spawn(car,railParking(g,v))
 const spot=streetLanding(g,car,v.rail,pavement)
 assert(spot&&!g.surfaceRoad(spot.x,spot.z,.307),id+' sidewalk')
 const gate=gateAt(spot)
 assert.equal(gate.id,id)
 if(gate.dir)assert.equal(gate.dir,dir)
}
const ids=new Set()
for(const [slug,name,station] of alongLine){
 assert(!ids.has(slug),slug)
 ids.add(slug)
 assert(g.rail.locations.has(station),station)
 const {start,view}=cornerView(g,slug)
 assert(start.s.len>5&&g.inBounds(start.x,start.z),name)
 assert(g.inBounds(view.x,view.z)&&Number.isFinite(view.pitch+view.fov+view.yaw))
 assert(!g.solids.contains(view.x,view.z),name+' camera in wall')
}
assert(!cornerView(g,'toString'))
assert(!cornerView({desktop:false},'mfa'))
const names=new Set()
for(const shop of fronts){
 assert.equal(Math.round(1e4*Math.hypot(shop.u,shop.v)),10000)
 assert(g.inBounds(shop.x,shop.z),shop.name)
 assert(shop.width>1.5&&Number.isFinite(shop.datum))
 const k=[shop.id,shop.name,shop.number].join('|')
 if(shop.name)assert(!names.has(k),k)
 names.add(k)
 if(shop.name&&!shop.opt.unlisted){
  const rows=stores.rows.filter(s=>s[3]===shop.id&&s[0]===shop.name)
  assert(rows.length===1&&rows[0].frontage===shop,k)
 }
}
for(const id of [19280,50499,21884,46510]){
 assert(data.buildings[id].handBuilt)
 assert(fronts.some(q=>q.id===id&&q.opt.builtRoom))
}
for(const id of [59615,58925]){
 assert(data.buildings[id].p.length>10)
 assert(!blocks.some(b=>b.rows.some(r=>r.id===id)))
}
function check(geo){
 if(geo.index&&!geo.index.count)return
 if(!geo.boundingSphere)geo.computeBoundingSphere()
 assert(Number.isFinite(geo.boundingSphere.radius))
 for(const attr of Object.values(geo.attributes)){
  if(attr.array instanceof Float32Array)assert(attr.array.every(Number.isFinite))
 }
}
for(const b of blocks){
 if(!b.rows.some(r=>r.outlets?.some(s=>s.opt.railStreet)))continue
 for(const close of [false,true]){
  const geo=modelGeometry(b,close)
  check(geo);geo.dispose()
 }
}
const hotel=fronts.filter(q=>q.id===58366)
assert.equal(hotel.length,11)
assert(hotel.every(q=>q.pierced>0))
assert.deepEqual(hotel.filter(q=>q.name).map(q=>q.number),['498','500','500A','514'])
assert(!stores.rows.some(([name,,,id])=>id===58366&&name==='Blue Ribbon'))
const allston=new Set([59037,59161,59219,59590,59661,63142])
const row=fronts.filter(s=>allston.has(s.id))
assert.equal(row.length,29)
assert(row.every(s=>s.cut>0&&s.pierced>0))
const chains=fronts.filter(s=>s.name==='Taco Bell Cantina')
assert.deepEqual(chains.map(s=>s.number).sort(),['1222','872'])
for(const part of ['Street walls','Signs','Trim']){
 const geometry=scene.getObjectByName('Harvard Avenue | '+part).geometry
 geometry.computeBoundingBox()
 const {min,max}=geometry.boundingBox
 assert(min.x> -4740&&max.x< -4510&&min.z>335&&max.z<483,part+' must stay near Harvard Avenue')
}
const meshes=root=>root.traverse(o=>{if(o.geometry)check(o.geometry)})
meshes(scene)
for(let i=0;i<fronts.length;i+=6)meshes(compose(fronts.slice(i,i+6),mat,g))
// The seasonal boards should never materialize around Sully or the car.
assert.equal(ids.size,22)
const rink=g.marketGreen
const {x,z}=rink
air.bdSeason.value=3
g.onFoot={x,z}
rink.step(x,z)
assert(!rink.active&&!rink.blocks(x,z,.3))
g.onFoot=null
g.player={x:x+2,z}
rink.step(x,z)
assert(!rink.active)
g.player={x:x+42,z}
const {start}=cornerView(g,'market401')
let last
for(let i=0;i<56;i++){
 air.bdTime.value=i/3
 rink.step(x,z)
 assert.equal(rink.people.length,14)
 assert(rink.active&&g.collides(x,z,.6))
 assert(!rink.blocks(start.x,start.z,1.2))
 for(const [k,p] of rink.people.entries()){
  assert(rink.blocks(p.x,p.z,0))
  assert(Number.isFinite(p.x+p.z+p.yaw+p.base))
  if(last)assert(Math.abs(3*Math.hypot(p.x-last[k].x,p.z-last[k].z)-p.speed)<.01)
  for(const q of rink.people.slice(0,k))assert(Math.hypot(p.x-q.x,p.z-q.z)>1.1)
 }
 last=rink.people.map(p=>({x:p.x,z:p.z}))
}
const winter=scene.getObjectByName('The Rink at 401 Park')
assert(winter.visible)
meshes(winter)
let count=0
winter.traverse(o=>{
 if(!o.isInstancedMesh||!o.count||!o.geometry.attributes.crowdRow)return
 count+=o.count
 assert(o.instanceMatrix.array.every(Number.isFinite))
})
assert.equal(count,14)
rink.step(0,0)
assert(!winter.visible&&rink.active)
air.bdSeason.value=1
rink.step(x,z)
assert(!rink.active&&!rink.blocks(x,z,1.2)&&!winter.visible)
console.log('Green Line ·',fronts.length,'measured frontages and',ids.size,'street views passed')
