import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {canvas,world} from '../../tools/river/map.js'
import {spawn} from '../../sim.js'
import {pavement} from '../../walkSpace.js'
import {busNetwork} from '../../traffic/transit.js'
import {curbPlan} from '../../traffic/stops.js'
import {railway} from '../../transit/network.js'
import {gateAt,streetLanding} from '../../transit/doors.js'
import {platformView,railParking} from '../../transit/tour.js'
import {reservePavilions,transitBuildings} from '../../streets/green/pavilions.js'
import {reserveStation} from '../../streets/headhouses.js'
import {locations} from '../../streets/placements.js'
import {createStations} from '../../bike/stations/index.js'
import {businessDistricts} from '../../shops/districts.js'
import {cutShops} from '../../shops/recess.js'
import {prepareRooms,venues} from '../../places/index.js'
import {causewayHub,north} from '../../places/gardenGate.js'
import {station,backBay} from '../../places/dartmouth.js'
import {rapidTransit} from '../index.js'
import {prepareKiosks,reserveKiosks,buildKiosks} from '../entrances/index.js'
import {extensions} from '../lines/routes.js'
import {northernExpressway} from '../lines/express.js'
import {reserveLines} from '../lines/borders.js'
import {landscapeCuts} from '../lines/earth.js'
import {reserveStations} from '../sunlit/index.js'
import {entries,solids,wells,reveals,replacement} from './layout.js'
import {prepareUnderground,reserveUnderground,buildUnderground} from './index.js'

const {hypot,abs,sin,cos}=Math
const close=(a,b)=>assert(abs(a-b)<.0001,a+' vs '+b)
const read=name=>readFileSync(new URL('../../dist/'+name,import.meta.url))
canvas()
const {g,scene,mat,stores,blocks,data}=await world({
 bands:true,rail:true,express:northernExpressway,
 prepare(data,blocks,stores){
  prepareKiosks(data,blocks)
  reserveLines(data,blocks)
  const prior=data.portals.length
  prepareUnderground(data,blocks,stores)
  assert.equal(data.portals.length-prior,solids.length)
 }
})
g.desktop=true;g.rail=railway(g);g.rapid=rapidTransit(g,extensions)
landscapeCuts(g)
g.transit=busNetwork(g,JSON.parse(read('bus.json')))
curbPlan(g)
const detail=JSON.parse(gunzipSync(read('details.bin')))
prepareRooms(data,stores,blocks,g)
businessDistricts(data,stores,blocks,g)
reserveStation(g,detail)
reserveKiosks(g,detail)
const first=g.foundations.length
reserveUnderground(g,detail)
const cuts=g.foundations.slice(first)
reserveStations(g,detail)
reservePavilions(g,data)

// Verify the actual survey shell is open at every lobby, even after the
// shopping districts and hand-built venues add their own window cuts.
const survey=new Map()
for(const block of blocks)for(const row of block.rows)survey.set(row.id,block)
for(const id of replacement){
 assert(!survey.has(id),'duplicate survey shell '+id)
 assert(data.buildings[id].handBuilt)
 assert.deepEqual(data.buildings[id].footprints,[])
}
for(const [p,id,y]of reveals){
 const block=survey.get(id),row=block?.rows.find(r=>r.id===id)
 assert(row,'lost the host building '+id)
 cutShops(block)
 const cut=row.outlets.find(c=>hypot(c.x-p.x,c.z-p.z)<.008)
 assert(cut?.pierced>0,'sealed lobby at '+id)
 assert(abs(g.height(p.x,p.z)-y)<.02,'street datum '+id)
}
assert.equal(reveals.length,20)
const shops=stores.rows.filter(r=>r[3]===59345)
const coffee=shops.find(r=>r[0]==="Dunkin'"),bank=shops.find(r=>r[0]==='Bank of America')
assert(hypot(bank[4]-coffee[6],bank[5]-coffee[7])>entries.chncl.ogessex.w)
for(const row of [coffee,bank])assert(hypot(row[4]-row[6],row[5]-row[7])>7)

transitBuildings(scene,g,data,mat)
station(scene,g,mat)
causewayHub(scene,g,mat)
buildKiosks(scene,g,mat)
const add=g.addPost,posts=[]
g.addPost=(x,z,r)=>{posts.push([x,z,r]);add(x,z,r)}
const start=scene.children.length
buildUnderground(scene,g,mat)
const groups=scene.children.slice(start)
g.addPost=add
const landmarks=scene.children.slice()
const fittings=gunzipSync(read('fittings.bin'))
g.streetProps=locations(g,fittings.buffer.slice(fittings.byteOffset,fittings.byteOffset+fittings.byteLength))
g.bikeStations=createStations(scene,g,mat)
function clear(x,z,r){
 assert(!g.surfaceRoad(x,z,r),'traffic at '+[x,z])
 assert(!g.streetProps.blocks(x,z,r),'street furniture at '+[x,z])
 assert(!g.bikeStations.blocks(x,z,r),'bike dock at '+[x,z])
 assert(!g.transit.obstacles(x,z,r),'bus stop at '+[x,z])
}
for(const [x,z,r]of posts){
 clear(x,z,r+.013)
 assert(!g.solids.contains(x,z),'post in wall at '+[x,z])
}
for(const [a,b,,d]of solids)for(let i=0;i<=9;i++)for(let k=0;k<=9;k++){
 const [x,z]=a.map((v,l)=>v+(b[l]-v)*i/9+(d[l]-v)*k/9)
 clear(x,z,.17)
 assert(g.clearFixture(x,z),'missing reservation at '+[x,z])
 if(i&&i<9&&k&&k<9)assert(g.solids.contains(x,z),'drive-through lobby at '+[x,z])
}
for(const plan of [north,backBay]){
 const {x,z}=plan.entrance
 clear(x,z,.29)
 assert(!g.collides(x,z,.29),plan.name+' venue blocked')
}

const atlases=new Set(),physical=new Set(),display=new Map()
let triangles=0,draws=0
scene.updateMatrixWorld(true)
for(const group of groups)group.traverse(m=>{
 if(!m.isMesh)return
 const geom=m.geometry,idx=geom.index.array,v=geom.attributes.position
 draws++;triangles+=idx.length/3
 assert(idx.length&&idx.length%3===0,m.name)
 assert(idx.every(i=>i<v.count),m.name)
 for(const a of Object.values(geom.attributes))if(a.array instanceof Float32Array)assert(a.array.every(Number.isFinite),m.name)
 const p=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3()
 for(let i=0;i<idx.length;i+=3){
  p.fromBufferAttribute(v,idx[i])
  a.fromBufferAttribute(v,idx[i+1]).sub(p)
  b.fromBufferAttribute(v,idx[i+2]).sub(p)
  assert(a.cross(b).lengthSq()>0,m.name+' collapsed triangle')
 }
 if(m.material.map?.image?.height===512)atlases.add(m.material.map)
 if(m.name.endsWith(' countdown')){
  assert(!display.has(m.name),'duplicate '+m.name)
  display.set(m.name,{group,geom})
 }
})
assert(triangles>50000&&triangles<180000)
assert(atlases.size<=28&&draws<100)
assert.equal(groups.filter(o=>o.name==='State · station silhouette').length,1)
assert.equal(display.size,23) // Bowdoin has only one departure direction.

// A cut must remove the pavement, retain its protected footprint, and
// expose actual descending treads below the surface at three depths.
assert.equal(cuts.length,wells.length)
assert.equal(cuts.length,19)
for(const [i,p]of wells.entries()){
 const y=g.height(p.x,p.z),[l,r,b,t]=p.well
 const hole=cuts[i]
 assert(g.portals.some(q=>q.edges===hole.edges))
 let depth=0
 for(const v of [.15,.43,.86]){
  const [x,z]=p.at(l+(r-l)*.387,t+(b-t)*v)
  assert(g.solids.contains(x,z),'unprotected stairwell at '+[x,z])
  const tile={arr:[x-.1,0,z-.1,x+.1,0,z-.1,x,0,z+.1],idx:[0,1,2]}
  assert.equal(hole.cut(tile).length,0)
  const ray=new T.Raycaster(new T.Vector3(x,y+.133,z),new T.Vector3(0,-1,0),.01,8)
  const hit=ray.intersectObjects(groups,true)[0]
  assert(hit&&y-hit.point.y>depth+.05,'missing stairs at '+[x,z])
  depth=y-hit.point.y
 }
 assert(depth>.32*(t-b),'shallow stairwell')
}
const camera=new T.PerspectiveCamera()
function view(x,z){
 camera.position.set(x,g.height(x,z)+1.634,z)
 camera.updateMatrixWorld()
 for(const lod of groups)lod.update(camera)
}
// The gold Willard dial above the east balcony follows city time.
const dial=groups.flatMap(g=>g.children[0].children).find(m=>m.name==='State · clock hands')
assert.equal(dial.count,2)
const face=entries.state.devonshire
g.weather={hour:3}
view(face.x,face.z)
close(dial.instanceMatrix.array[5],0)
assert(dial.instanceMatrix.array[16+5]>.72)
g.weather.hour=12
view(face.x,face.z)
assert(dial.instanceMatrix.array[5]>.58)
const primary={north:['causewaye'],haecl:['congress'],state:['devonshire'],dwnxg:['summer'],
 chncl:['foresthills','ogessex'],tumnl:['washington'],bbsta:['dartmn','dartms'],
 mvbcl:['square'],aqucl:['atlantic'],gover:['main'],bomnl:['main']}
const green=new Set(['north','haecl','gover'])
const venueDoors=venues.flatMap(v=>[v,...v.extraDoors||[]].map(q=>({
 ...q.entrance,name:v.name,r:q.r||v.radius||3.24
})))
// These GTFS points are in concourses under buildings. Only those four
// are more than ten metres from their public street-level passage ends.
const shift={crcanal:60,crcauseway:13,crnashua:26,washington:20}
let doors=0,approaches=0
for(const {path,clock,gates}of g.rapid.other){
 for(const [id,key,X,Z,dir]of path.gates){
  if(path.lookup.get(id).outdoor)continue
  const gate=gates.entrances.find(q=>q.id===id&&q.key===key)
  if(dir===2){assert(!gate,'exit-only '+key);continue}
  const p=entries[id]?.[key]
  const label=path.key+' '+id+' '+key
  assert(gate&&p&&gate.dir===dir,label)
  assert.equal(gate.x,p.x);assert.equal(gate.z,p.z)
  assert(hypot(X-p.x,Z-p.z)<(shift[key]||10),label+' shifted')
  for(const d of [.49,.691,.838]){
   const [x,z]=p.at(0,d)
   clear(x,z,.28)
   assert(!g.collides(x,z,.278),label+' blocked')
   assert.equal(gates.door({x,z}),gate,label)
   assert(!g.bikeStations.near(x,z,4.25),label+' bike prompt')
   for(const v of venueDoors)assert(hypot(x-v.x,z-v.z)>=v.r,label+' '+v.name+' prompt')
   const options=g.rapid.entrances({x,z})
   assert(options.includes(gate),label+' missing interaction')
   const target=g.rapid.change(id,path.key)?.key
   if(id==='state'||id==='dwnxg'){
    const same=options.filter(q=>q.id===id&&q.key===key)
    assert.equal(same.length,2,label)
    assert.equal(target,same.find(q=>q!==gate).line,label+' transfer')
   }else if(green.has(id)){
    assert.equal(target,'green',label+' Green transfer')
    assert.equal(g.rapid.change(id,'green').key,path.key,label+' return transfer')
   }else assert.equal(target,undefined,label+' spurious transfer')
   assert(!detail.subway.some(([a,b])=>hypot(x-a,z-b)<5.11),label+' duplicate')
  }
  // Essex shares the northbound sidewalk with a bus pickup. Check
  // there is an unambiguous T approach within its own jambs as well.
  const [a,b]=p.at(key==='ogessex'?1.751:0,.691)
  assert(!g.transit.stopAt(a,b,4.587),label+' bus prompt')
  clear(a,b,.28)
  assert(!g.collides(a,b,.278),label+' blocked choice')
  assert.equal(gates.door({x:a,z:b}),gate,label)
  physical.add(p);doors++
 }
 for(const stop of path.stops){
  if(stop.outdoor)continue
  const {id,name}=stop
  for(const dir of [1,-1]){
   const label=path.key+' '+name+' '+dir
   const car={}
   spawn(car,gates.park(stop,dir));g.player=car
   const v=gates.outside(stop,dir),gate=gates.door(v)
   assert(v&&gate&&pavement(g,car,v.x,v.z),label)
   assert.equal(gate.key,primary[id][dir<0?1:0]||primary[id][0],label)
   assert.equal(v.rapidLine,path.key)
   assert.equal(v.rapidGate,stop)
   const dist=hypot(v.x-gate.x,v.z-gate.z)
   close(v.yaw,gate.yaw);close(v.pitch,gate.pitch)
   assert(dist>2.2&&dist<=6.201,label+' setback')
   clear(v.x,v.z,.211)
   for(let d=.55;d<dist;d+=.149){
    const x=gate.x+sin(v.yaw)*d,z=gate.z+cos(v.yaw)*d
    assert(pavement(g,car,x,z),label+' obstructed approach')
   }
   view(v.x,v.z)
   const look=new T.Vector3(-sin(v.yaw),0,-cos(v.yaw))
   const ray=new T.Raycaster(camera.position,look,.024,dist-.821)
   assert(!ray.intersectObjects(landmarks,true).length,label+' obscured view')
   if(green.has(id)){
    assert.equal(gateAt(v)?.key,gate.key,label+' Green transfer')
    const leg=platformView(g.rail,id,dir)
    const parked={}
    spawn(parked,railParking(g,leg))
    const from=streetLanding(g,parked,leg.rail,pavement)
    assert.equal(gates.door(from)?.key,gateAt(from)?.key,label+' Green exit')
    assert.equal(gates.door(from)?.id,id,label+' Green exit')
    clear(from.x,from.z,.31)
   }
   approaches++
   if(!path.stops[stop.index+dir])continue
   const clockFace=display.get(name+' · '+path.destination(dir)+' countdown')
   assert(clockFace?.group.children[0].visible,label+' clock')
   for(const [after,row]of [[1,0],[clock.cycle-10,1],[clock.cycle-44,2],[clock.cycle-90,3]]){
    clock.focus(stop,dir,after);clockFace.group.update(camera)
    const {start,count}=clockFace.geom.drawRange
    assert(count>0&&count<Infinity)
    assert.equal(start/count,row,label+' timetable')
   }
  }
 }
}
view(20000,20000)
assert(groups.every(o=>!o.children[0].visible))
assert.equal(doors,54)
assert.equal(physical.size,47)
assert.equal(approaches,24)
console.log('Underground entrances |',physical.size,'locations,',doors,'line gates,',cuts.length,
 'stairwells,',approaches,'arrivals,',triangles,'triangles,',atlases.size,'sign atlases')
