import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {canvas,world} from '../../tools/river/map.js'
import {graph} from '../../roads.js'
import {spawn} from '../../sim.js'
import {pavement} from '../../walkSpace.js'
import {busNetwork} from '../../traffic/transit.js'
import {curbPlan} from '../../traffic/stops.js'
import {railway} from '../../transit/network.js'
import {gateAt,streetLanding} from '../../transit/doors.js'
import {platformView,railParking} from '../../transit/tour.js'
import {reservePavilions,transitBuildings} from '../../streets/green/pavilions.js'
import {reserveStation} from '../../streets/headhouses.js'
import {centralSquare} from '../../streets/central.js'
import {harvard} from '../../harvard.js'
import {davis} from '../../davis.js'
import {groundObjects} from '../../relief.js'
import {locations} from '../../streets/placements.js'
import {createStations} from '../../bike/stations/index.js'
import {rapidTransit} from '../index.js'
import {redGates} from '../gates.js'
import {prepareKiosks,reserveKiosks,buildKiosks} from './index.js'
import {entries,all,solids,wells} from './layout.js'

const {hypot,sin,cos,abs}=Math
const close=(a,b)=>assert(abs(a-b)<.0001,a+' vs '+b)
const read=name=>readFileSync(new URL('../../dist/'+name,import.meta.url))
canvas()
const {scene,g:base,blocks,data,mat,stores}=await world({bands:true,rail:true})
const detail=JSON.parse(gunzipSync(read('details.bin')))
const previous=data.portals.length
prepareKiosks(data,blocks)
assert.equal(data.portals.length-previous,solids.length)
const surveyKeys=new Set(blocks.flatMap(b=>b.rows.map(r=>r.id)))
for(const id of [50486,72776,81686,82771,73999,74000,66635,71465,71485,6972,
 65434,66212,66567,16334,69729,58664]){
 assert(!surveyKeys.has(id))
 assert(data.buildings[id].handBuilt)
}
assert(surveyKeys.has(58134),'South Station terminal')
assert(surveyKeys.has(71811),'Alewife parking structure')

// The shared map fixture has already measured the street sections. Reuse
// its profiles while rebuilding the solid index after the reservations.
const g=graph(data)
Object.assign(g,{desktop:true,height:base.height,corners:base.corners,rim:base.rim})
for(const [i,s] of g.segments.entries())s.pave=base.segments[i].pave
g.rail=railway(g)
g.rapid=rapidTransit(g)
g.transit=busNetwork(g,JSON.parse(read('bus.json')))
curbPlan(g)
reserveStation(g,detail)
const start=g.foundations.length
reserveKiosks(g,detail)
const cuts=g.foundations.slice(start)
reservePavilions(g,data)
assert.equal(cuts.length,wells.length)
assert.equal(cuts.length,26)
for(const [i,p] of wells.entries()){
 const hole=cuts[i],[l,r,b,t]=p.well
 const [x,z]=p.at((l+r)/2,(t+b)/2)
 assert(g.portals.some(q=>q.edges===hole.edges))
 assert(g.solids.contains(x,z),'open pit must not be driveable')
 assert.equal(hole.cut({arr:[x-.13,0,z-.13,x+.13,0,z-.13,x,0,z+.13],idx:[0,1,2]}).length,0)
}
for(const polygon of solids)for(const [x,z] of polygon){
 assert(!g.surfaceRoad(x,z,.165),'footprint in street near '+[x,z])
 assert(g.clearFixture(x,z),'footprint reservation')
}
for(const p of all){
 if(!p.body)continue
 for(let j=0;j<=8;j++)for(let i=0;i<=8;i++){
  const [x,z]=p.at((i/8-.5)*p.w,-j*p.d/8)
  assert(!g.surfaceRoad(x,z,.165),'building clips street near '+[x,z])
  assert(g.clearFixture(x,z),'fixture reservation')
 }
}

// Existing square landmarks and the two Park Street portals are part of
// the approach. Include their bollards, trees and glass in the checks.
const first=scene.children.length
harvard(T,scene,data.buildings,stores,mat)
davis(T,scene,data.buildings,stores,mat,g)
groundObjects(scene.children.slice(first),g.height)
centralSquare(scene,g,mat)
transitBuildings(scene,g,data,mat)
const add=g.addPost,posts=[]
g.addPost=(x,z,r)=>{
 assert(!g.surfaceRoad(x,z,r+.019),'station post in traffic near '+[x,z])
 posts.push([x,z,r])
 add(x,z,r)
}
const baseCount=scene.children.length
buildKiosks(scene,g,mat)
g.addPost=add
assert(posts.length>100)
const structures=scene.children.slice(baseCount),landmarks=scene.children.slice(first)
let triangles=0
const maps=new Set(),clocks=[]
scene.updateMatrixWorld(true)
for(const group of structures)group.traverse(m=>{
 if(!m.isMesh)return
 const geom=m.geometry
 assert(geom.index.count>0&&geom.index.count%3===0,m.name)
 triangles+=geom.index.count/3
 for(const a of Object.values(geom.attributes))if(a.array instanceof Float32Array)assert(a.array.every(Number.isFinite),m.name)
 if(!geom.boundingSphere)geom.computeBoundingSphere()
 assert(Number.isFinite(geom.boundingSphere.radius),m.name)
 const count=geom.attributes.position.count
 assert(geom.index.array.every(i=>i<count),m.name)
 const idx=geom.index.array,v=geom.attributes.position
 const p=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3()
 for(let i=0;i<idx.length;i+=3){
  p.fromBufferAttribute(v,idx[i])
  a.fromBufferAttribute(v,idx[i+1]).sub(p)
  b.fromBufferAttribute(v,idx[i+2]).sub(p)
  assert(a.cross(b).lengthSq()>0,m.name)
 }
 if(m.material.map?.image?.height===512)maps.add(m.material.map)
 if(m.name.endsWith('clock hands'))clocks.push(m)
})
assert(triangles>50000&&triangles<200000)
assert(maps.size<=30)
assert.equal(clocks.length,3)
// Cast just below the handrails onto actual treads. Short storefront
// cuts reveal three to five steps before meeting the existing building.
const down=new T.Vector3(0,-1,0)
for(const p of wells){
 const h=g.height(p.x,p.z),[l,r,b,t]=p.well
 let depth=0
 for(const v of [.15,.43,.86]){
  const [x,z]=p.at(l+(r-l)*.387,t+(b-t)*v)
  const ray=new T.Raycaster(new T.Vector3(x,h+.133,z),down,.01,8)
  const stair=ray.intersectObjects(landmarks,true)[0]
  assert(stair&&h-stair.point.y>depth+.05,'missing stair near '+[x,z])
  depth=h-stair.point.y
 }
 assert(depth>.38*(t-b),'shallow well')
}
// Include the bike docks and the real bench, meter and trash-can positions.
const fittings=gunzipSync(read('fittings.bin'))
g.streetProps=locations(g,fittings.buffer.slice(fittings.byteOffset,fittings.byteOffset+fittings.byteLength))
g.bikeStations=createStations(scene,g,mat)
for(const [x,z,r] of posts){
 assert(!g.streetProps.blocks(x,z,r),'station furniture against street object near '+[x,z])
 assert(!g.bikeStations.blocks(x,z,r),'station furniture in bike dock')
 assert(!g.transit.obstacles(x,z,r),'station furniture against bus stop')
 assert(!g.solids.contains(x,z),'station furniture in building')
}
const camera=new T.PerspectiveCamera()
function view(x,z){
 camera.position.set(x,2,z)
 camera.updateMatrixWorld()
 for(const o of structures)o.update(camera)
}
for(const m of clocks){
 const stop=g.rapid.path.stops.find(s=>m.name.startsWith(s.name))
 g.weather={hour:3}
 view(stop.x,stop.z)
 const [a,b]=m.instanceMatrix.array.slice(4,6)
 close(b,0)
 assert(abs(a)+abs(m.instanceMatrix.array[6])>.248)
 g.weather.hour=12
 view(stop.x,stop.z)
 assert(m.instanceMatrix.array[5]>.25)
}
view(20000,20000)
assert(structures.every(o=>!o.children[0].visible))
const {path,clock,gates}=g.rapid
const known=redGates.filter(([id,,,,dir])=>entries[id]&&dir!==2)
assert.equal(known.length,Object.values(entries).flatMap(Object.keys).length)
assert.equal(known.length,63)
for(const [id,key,X,Z,dir] of known){
 const p=entries[id][key],gate=gates.entrances.find(a=>a.id===id&&a.key===key)
 const [x,z]=p.at(0,.558)
 const label=id+' '+key
 assert(gate&&gate.dir===dir,label)
 assert.equal(gate.x,p.x)
 assert.equal(gate.z,p.z)
 assert(hypot(gate.x-X,gate.z-Z)<10.5,label+' survey shift')
 assert(!g.collides(x,z,.282)&&!g.streetProps.blocks(x,z,.247),label+' blocked')
 assert(!g.surfaceRoad(x,z,.218),label+' in traffic')
 assert.equal(gates.door({x,z}),gate,label)
 assert(!detail.subway.some(([u,v])=>hypot(x-u,z-v)<5.12),label+' duplicate')
 if(id==='pktrm')assert.equal(gateAt({x,z})?.key,key)
}
for(const a of gates.entrances)if(!entries[a.id])assert.equal(a.yaw,undefined)

const preferred={alfcl:['alewife'],davis:['busway'],portr:['escal'],harsq:['square','church'],
 cntsq:['ibmass','obmass'],knncl:['sbmain','nbmain'],pktrm:['tremontw','tremonte'],
 dwnxg:['summer'],sstat:['main'],brdwy:['main'],andrw:['dotave']}
let approaches=0
for(const [id,primary] of Object.entries(preferred)){
 const s=path.lookup.get(id)
 const group=structures.find(o=>o.name===s.name+' · street level')
 const poster=group.getObjectByName(s.name+' · street signage')
 assert(poster,group.name)
 for(const dir of id==='alfcl'?[1]:[1,-1]){
  const car={}
  spawn(car,gates.park(s,dir))
  g.player=car
  const v=gates.outside(s,dir),gate=gates.door(v)
  const label=id+' '+dir
  assert(v&&pavement(g,car,v.x,v.z),label)
  assert.equal(gate?.key,primary[dir>0?0:1]||primary[0],label)
  assert(!g.surfaceRoad(v.x,v.z,.31),label)
  close(hypot(v.x-gate.x,v.z-gate.z),6.2)
  close(v.yaw,gate.yaw)
  close(v.pitch,gate.pitch)
  for(let d=.49;d<6.21;d+=.1){
   const x=gate.x+sin(v.yaw)*d,z=gate.z+cos(v.yaw)*d
   assert(pavement(g,car,x,z),label+' blocked walkway')
  }
  // A glass door may swing out near the threshold. Leave a clear
  // eye-level view for at least the first five metres of the approach.
  const eye=new T.Vector3(v.x,g.height(v.x,v.z)+1.644,v.z)
  const look=new T.Vector3(-sin(v.yaw),0,-cos(v.yaw))
  const ray=new T.Raycaster(eye,look,.031,5.004)
  view(v.x,v.z)
  assert(group.children[0].visible,label)
  assert.equal(ray.intersectObjects(landmarks,true).length,0,label+' obscured view')
  const board=group.getObjectByName(s.name+' · '+path.destination(dir)+' countdown')
  assert(board,label+' display')
  for(const [after,row] of [[1,0],[clock.cycle-10,1],[clock.cycle-44,2],[clock.cycle-90,3]]){
   clock.focus(s,dir,after)
   group.update(camera)
   const {start,count}=board.geometry.drawRange
   assert(count>0&&count<Infinity)
   assert.equal(start/count,row,label+' display time')
  }
  if(id==='pktrm'){
   assert.equal(gateAt(v)?.key,gate.key)
   const view=platformView(g.rail,id,dir),car={}
   spawn(car,railParking(g,view))
   const green=streetLanding(g,car,view.rail,pavement)
   assert.equal(gates.door(green)?.key,gate.key)
   assert(!g.surfaceRoad(green.x,green.z,.307))
  }
  approaches++
 }
}
assert.equal(approaches,21)
console.log('Red entrances |',known.length,'gates,',cuts.length,'open wells,',approaches,
 'approaches,',triangles,'triangles,',maps.size,'sign atlases')
