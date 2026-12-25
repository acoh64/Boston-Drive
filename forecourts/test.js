// Run from Boston_Drive with node forecourts/test.js. The canvas stub is
// for geometry and layout tests. Open the game to inspect actual pixels.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {world,canvas} from '../tools/river/map.js'
import {graph} from '../roads.js'
import {businessDistricts} from '../shops/districts.js'
import {storefronts} from '../storefronts.js'
import {register} from '../houses/register.js'
import {passages} from '../passage.js'
import {installBands} from '../surface/bands.js'
import {installSections} from '../traffic/sections.js'
import {parseRim,striping} from '../streets/rim.js'
import {curbPlan} from '../traffic/stops.js'
import {dress} from '../street.js'
import {locations} from '../streets/placements.js'
import {parkingPlan} from '../traffic.js'
import {contact} from '../impact.js'
import {fenwayLandmark} from '../shops/fenway.js'
import {createStations} from '../bike/stations/index.js'
import {batch} from '../architectural.js'
import {lots} from './lots.js'
import {palette} from './art.js'
import {reserveForecourts,createForecourts} from './index.js'

const read=k=>readFileSync(new URL('../dist/'+k,import.meta.url))
const unzip=k=>gunzipSync(read(k+'.bin'))
const array=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)
const {scene,mat,data,blocks,stores,g:base}=await world({bands:true,rail:true})
const changed=new Set(lots.flatMap(t=>[...t.roofs,t.store?.id].filter(Boolean)))
const totals=blocks.map(({nv,facets,rows})=>{
 for(const r of rows)if(changed.has(r.id)){nv-=r.nv;facets-=r.nf}
 return [nv,facets]
})
reserveForecourts(data,blocks)
for(const [i,b]of blocks.entries()){
 assert.deepEqual([b.nv,b.facets],totals[i])
 assert(!b.rows.some(o=>changed.has(o.id)))
}
for(const i of changed)assert(data.buildings[i].handBuilt)
for(const {roofs,store}of lots){
 for(const i of roofs)assert.equal(data.buildings[i].footprints.length,store?.box?1:0)
}
// Rebuild the actual collision grid after replacing buildings, then add
// survey-derived street furniture, tree trunks and parking in game order.
const g=graph(data)
Object.assign(g,{height:base.height,corners:base.corners,pavement:base.pavement,desktop:true,jobRoads:data.roads,player:{}})
installSections(g,array(read('sections.bin')))
striping(g,parseRim(array(unzip('curbs'))))
installBands(g,unzip('streetbeds'))
passages(g)
curbPlan(g)
businessDistricts(data,stores,blocks,g)
storefronts(T,null,g,data.buildings,stores,false)
register(g,blocks,JSON.parse(unzip('houses')))
canvas()
const make=document.createElement
document.createElement=()=>{
 const c=make(),ctx=c.getContext('2d')
 ctx.createImageData=ctx.getImageData=(x,y,w=x,h=y)=>({data:new Uint8ClampedArray(w*h*4)})
 c.getContext=()=>ctx
 return c
}
const detail=JSON.parse(unzip('details'))
scene.userData.height=g.height
const add=g.addPost,posts=[]
g.addPost=(x,z,r)=>{add(x,z,r);posts.push([x,z,r])}
const stationScene=new T.Scene()
const network=g.forecourts=createForecourts(stationScene,g,mat,data,detail)
g.addPost=add
assert.equal(network.stations.length,lots.length)
assert.equal(lots.length,54)
assert.equal(new Set(lots.map(s=>s.id)).size,lots.length)
assert.equal(g.pavedPlazas.length,lots.length)
for(const [x,z,r]of posts){
 assert(g.inBounds(x,z)&&!g.surfaceRoad(x,z,r)&&!g.solids.contains(x,z)&&!g.water.contains(x,z),[x,z])
 assert(g.collides(x,z,.15)&&network.blocks(x,z,.15))
}
assert(!detail.fences.some(f=>f[1]===-3252&&f[2]===-304.8&&f[3]===-3236.6))
g.newInventory=true
g.bikeStations=createStations(scene,g,mat)
g.parking=detail.parking
g.forest=array(unzip('forest'))
g.lightingMap=array(unzip('lighting'))
dress(scene,g,detail)
const props=locations(g,array(unzip('fittings')))
const parking=parkingPlan(g)
const {sin,cos,hypot,abs}=Math
let bays=0,maxMeshes=0,maxTriangles=0,releases=0
const seen=new Set(),artwork=new Set()
let daytime
for(const [index,station]of network.stations.entries()){
 const {id,name,x,z,yaw,brand,price}=station
 assert.equal(id,lots[index].id)
 assert(/^[nwr]\d+$/.test(id)&&name&&palette[brand]&&price>0)
 assert(hypot(lots[index].pads[0][0]-x,lots[index].pads[0][1]-z)<51)
 assert.deepEqual([station.bays[0].x,station.bays[0].z,station.bays[0].yaw],[x,z,yaw])
 const parked=[]
 parking.nearby(x,z,parked)
 const here=(X,Z)=>network.near(X,Z,.001)
 const path=g.nearest(x,z,s=>!s.bridge&&!s.tube&&s.road.n,true)
 assert(path&&path.d<80,id)
 const apron=new T.Shape(g.pavedPlazas[index].map(([x,z])=>new T.Vector2(x,z)))
 const edge=apron.getPoints()
 const tris=T.ShapeUtils.triangulateShape(edge,[]).map(t=>t.map(i=>edge[i]))
 if(process.argv.includes('--drive'))assert(exitToStreet(station,parked,g.pavedPlazas[index]),id+' driveway')
 for(const b of station.bays){
  const {x,z,yaw,pumpX,pumpZ}=b
  const u=cos(yaw),v=sin(yaw)
  assert.equal(here(x,z),station)
  assert(g.clearFixture(x,z)&&!g.surfaceRoad(x,z)&&!network.blocks(x,z,1.17))
  assert(g.collides(pumpX,pumpZ,.27)&&network.blocks(pumpX,pumpZ,.27),id+' at '+[pumpX,pumpZ])
  assert(hypot(x-pumpX,z-pumpZ)<2.75)
  assert(!parked.some(car=>contact(b,car)),id)
  for(const d of [-1.5,0,1.5]){
   const X=x+d*v,Z=z+d*u
   assert(g.inBounds(X,Z)&&!g.collides(X,Z,1.15)&&!props.blocks(X,Z,1.15),id+' at '+[X,Z])
  }
  // Require more than the vehicle's half-width and bumper overhang.
  for(const side of [-1.33,1.33])for(const along of [-3,0,3]){
   const X=x+u*side+v*along,Z=z-v*side+u*along
   const p=new T.Vector2(X,Z)
   assert(tris.some(([a,b,c])=>inside(p,a,b,c)),id+' pavement at '+[X,Z])
  }
  bays++
 }
 network.step(x,z,.1)
 let count=0,triangles=0,hardware=0
 stationScene.traverseVisible(m=>{
  if(!m.geometry)return
  const geom=m.geometry
  if(!seen.has(geom)){
   seen.add(geom)
   geom.addEventListener('dispose',()=>releases++)
   assert(geom.boundingSphere.radius>0&&Number.isFinite(geom.boundingSphere.radius))
   for(const attr of Object.values(geom.attributes))assert(attr.array.every(Number.isFinite),m.name)
   assert(geom.index.array.every(i=>i<geom.attributes.position.count),m.name)
  }
  if(m.material.map)artwork.add(m.material.map)
  if(m.isInstancedMesh)hardware++
  triangles+=geom.index.count/3*(m.count??1)
  count++
 })
 if(id!=='n7711828654')assert.equal(hardware,2)
 maxMeshes=Math.max(maxMeshes,count)
 maxTriangles=Math.max(maxTriangles,triangles)
 if(id==='w29902309'){
  const neon=stationScene.getObjectByName('Phased amber bulbs and red neon')
  assert(neon)
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'}
  neon.material.onBeforeCompile(shader)
  daytime=shader.uniforms.shellPhase
  const start=daytime.value
  network.step(x,z,1)
  assert.equal(daytime.value,(start+1)%14)
  assert(shader.vertexShader.includes('finishId'))
 }
}
assert(daytime&&releases>100)
assert.equal(artwork.size,1)
assert(bays>=370&&maxMeshes<38&&maxTriangles<60000)
assert.equal(network.near(0,0),null)
const stop=network.stations[0]
for(const key of ['over','under']){
 g[key]={}
 assert.equal(network.near(stop.x,stop.z),null)
 g[key]=null
}
network.step(0,0)
stationScene.traverseVisible(m=>assert(!m.isMesh,m.name))
network.step(stop.x,stop.z)
assert.equal(network.near(stop.x,stop.z),stop)
assert.equal(network.near(stop.x,stop.z,-1),null)
// With reduced motion enabled the night display stays fully lit even
// while the player remains within view through multiple update calls.
const still=new T.Scene(),original=globalThis.matchMedia
globalThis.matchMedia=()=>({matches:true})
const second=createForecourts(still,{...g,pavedPlazas:[],addPost(){}},mat,data)
if(original)globalThis.matchMedia=original
else delete globalThis.matchMedia
second.step(-2521,-311,1)
const constant={uniforms:{},vertexShader:'',fragmentShader:''}
still.getObjectByName('Phased amber bulbs and red neon').material.onBeforeCompile(constant)
const phase=constant.uniforms.shellPhase
const startPhase=phase.value
second.step(-2521,-311,4)
assert(phase.value===startPhase&&startPhase>9.4)
// The original Sunoco owns its landmark. Check that the pole has readable
// separate faces, without another set of dispensers under that canopy.
const old=g.outlets.find(p=>p.id===61757)
const B=batch(T,mat),f=B.frame(old.x,old.z,old.u,old.v,old.datum)
const faces={}
const signs={plate:key=>(frame,x,y,z,w)=>(faces[key]??=[]).push({x,y,z,w})}
assert(fenwayLandmark({B,f,signs,outside:f},old))
for(const key of ['fuel-sun','pump-board']){
 const pair=faces[key].filter(p=>p.x>10)
 assert.equal(pair.length,2)
 assert(pair[0].w===-pair[1].w&&abs(pair[0].z-pair[1].z)>.38)
}
console.log({stations:lots.length,bays,posts:posts.length,maxMeshes,maxTriangles,releases})

function inside(p,a,b,c){
 const area=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
 const u=area(a,b,p),v=area(b,c,p),w=area(c,a,p)
 return u>=0&&v>=0&&w>=0||u<=0&&v<=0&&w<=0
}

// Optional reachability regression. Search short steering arcs and their
// reverses, checking the same three longitudinal probes as the game. Stop
// once the vehicle is on a street and roughly aligned with its traffic.
function exitToStreet(start,parked,floor){
 function paved(x,z){
  let inLot=false
  for(let i=0,j=floor.length-1;i<floor.length;j=i++){
   const [a,b]=floor[i],[u,v]=floor[j]
   if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inLot=!inLot
  }
  return inLot||g.surfaceRoad(x,z,1.22)
 }
 function clear(x,z,yaw){
  if(!g.inBounds(x,z))return false
  for(const d of [0,1.36,-1.36]){
   const X=x+sin(yaw)*d,Z=z+cos(yaw)*d
   if(!paved(X,Z)||g.collides(X,Z,.945)||props.blocks(X,Z,.94))return false
  }
  return !parked.some(p=>contact({x,z,yaw},p))
 }
 const visited=new Set()
 const {round,PI,max}=Math
 let wave=[{...start,dir:1,cost:0}]
 for(let n=0;n<43&&wave.length;n++){
  const next=[]
  for(const p of wave)for(const dir of [1,-1]){
   turns:for(const turn of [0,1,-1,.46,-.46]){
    let {x,z,yaw}=p
    for(let j=0;j<3;j++){
     const angle=yaw+.244*turn
     x-=sin(angle)*.66*dir;z-=cos(angle)*.66*dir
     yaw+=.66*.175*turn*dir
     if(!clear(x,z,yaw))continue turns
    }
    const key=round(x/1.25)*1e6+round(z/1.25)*100+round((yaw+4*PI)%(2*PI)*4)
    if(visited.has(key))continue
    visited.add(key)
    const road=g.nearest(x,z)
    if(g.surfaceRoad(x,z,-1.45)&&road&&abs(sin(yaw)*road.s.dx+cos(yaw)*road.s.dz)>.81)return true
    const cost=p.cost+1.98+(dir===p.dir?0:4)+(dir===1?0:.37)
    const rank=cost+max(0,(road?.d||44)-(road?.s.w||4))+hypot(x-start.x,z-start.z)*.024
    next.push({x,z,yaw,dir,cost,rank})
   }
  }
  wave=next.sort((a,b)=>a.rank-b.rank).slice(0,80)
 }
 return false
}
