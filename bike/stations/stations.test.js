import assert from 'node:assert/strict'
import {surveyWorld} from './tools/world.js'
import {createStations} from './index.js'
import {at,halfDepth} from './layout.js'

const {g,scene,mat,occupied,obstructed,surface}=await surveyWorld()
const net=createStations(scene,g,mat)
const {stations,byId}=net
const {sin,cos,abs,hypot}=Math
assert.equal(byId.size,stations.length)
assert.equal(new Set(stations.map(s=>s.name)).size,stations.length)
assert(stations.length>=300)
assert.equal(byId.get('n3061424241').name,'Central Square')
assert.equal(byId.get('n3061424263').name,'Davis Square')
assert.equal(byId.get('n7779510079').name,'Charles/MGH Station')
assert(!net.release(null)&&!net.dock({id:'missing'}))
assert(!net.near(0,1e5))

// A clear launch is not enough if the whole plaza is walled in. Search
// dry ground around the station for a connection to street level. Allow
// for large campuses and the approach to the Everett waterfront.
const directions=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[1,1],[-1,-1],[-1,1]]
function connects(p){
 const queue=[[0,0]],seen=new Set([0])
 for(let i=0;i<queue.length;i++){
  const [u,v]=queue[i]
  for(const [du,dv]of directions){
   const a=u+du,b=v+dv,k=a*2000+b
   if(seen.has(k)||abs(a)>650||abs(b)>650)continue
   seen.add(k)
   const x=p.x+.63*a,z=p.z+.63*b
   if(net.blocks(x,z,.366)||obstructed(x,z,.366))continue
   if(g.surfaceRoad(x,z,-.25)){
    const h=g.nearest(x,z,s=>!s.bridge)
    if(h&&h.d<h.s.w+.96)return true
   }
   queue.push([a,b])
  }
 }
 return false
}
const layers=scene.children.filter(o=>o.name.startsWith('Bluebikes · ')&&o.isInstancedMesh)
const layer=name=>layers.find(o=>o.name.endsWith(name))
const bike=layer('parked bicycles'),docks=layer('docking stations')
const values=a=>assert(a.every(Number.isFinite))
for(const m of layers){
 const geo=m.geometry
 for(const a of Object.values(geo.attributes))values(a.array)
 if(!m.name.endsWith('platforms')){
  const {min,max}=geo.boundingBox
  assert(min.z>=-halfDepth&&max.z<=halfDepth,m.name+' beyond platform')
  assert(Math.max(abs(min.x),abs(max.x))<=(m.name.endsWith('terminals')?.686:.381))
 }
 assert(geo.index.array.every(i=>i<geo.attributes.position.count))
 assert(geo.attributes.position.count===geo.attributes.dockGlow.count)
 assert(m.instanceMatrix.count===geo.attributes.dockUntil.count)
}
function validBuffers(){
 for(const m of layers){
  assert(m.count<=m.instanceMatrix.count)
  assert.equal(m.visible,!!m.count)
  values(m.instanceMatrix.array)
 }
}
let slots=0,bikes=0,aprons=0
for(const p of stations){
 assert(p.name&&/^[a-z0-9]+$/.test(p.id))
 assert(byId.get(p.id)===p)
 values([p.x,p.z,p.yaw,p.cx,p.cz,p.kiosk.x,p.kiosk.z,p.half,p.apron])
 assert(p.bikes>=2&&p.bikes<p.capacity)
 assert(net.near(p.x,p.z,.01)===p)
 assert(net.near(p.kiosk.x,p.kiosk.z,.01)===p)
 assert(net.blocks(p.kiosk.x,p.kiosk.z))
 assert(net.blocks(p.cx,p.cz,0))
 assert(!net.blocks(p.x,p.z,.54))
 for(let i=0;i<=100;i++)for(let j=-4;j<=4;j++){
  const {x,z}=at(p,p.half*(i/50-1),halfDepth*j/4)
  assert(!occupied(x,z,.117),p.id+' dock at '+x+', '+z)
  assert(net.blocks(x,z,.001))
 }
 if(p.apron){
  aprons++
  for(let i=0;i<=100;i++)for(let j=0;j<=8;j++){
   const {x,z}=at(p,p.half*(i/50-1),Math.sign(p.apron)*(halfDepth+(abs(p.apron)-halfDepth)*j/8))
   assert(!g.water.contains(x,z)&&!g.solids.contains(x,z)&&!g.surfaceRoad(x,z),p.id+' apron')
   if(g.cambridge(x,z))assert(![1,5].includes(surface(x,z)),p.id+' apron pavement')
  }
 }
 for(let i=-10;i<=46;i++){
  const x=p.x-.1*i*sin(p.yaw),z=p.z-.1*i*cos(p.yaw)
  assert(!occupied(x,z,.37)&&!net.blocks(x,z,.37),p.id+' blocked at '+i/10+' m')
 }
 assert(connects(p),p.name+' no street access')
 slots+=p.capacity;bikes+=p.bikes
 net.step(p.x,p.z,.016)
 validBuffers()
 const count=bike.count
 assert(count>=p.bikes&&docks.count>=p.capacity)
 assert(net.release(p)&&p.bikes===p.initial-1)
 net.step(p.x,p.z,.016)
 assert.equal(bike.count,count-1)
 assert(docks.geometry.attributes.dockUntil.array.some(t=>t>0))
 assert(net.dock(p)&&p.bikes===p.initial)
 net.step(p.x,p.z,.016)
 assert.equal(bike.count,count)
}

const mit=byId.get('n3061427061')
for(let d=0;d<=12;d+=.25){
 const x=mit.x-sin(mit.yaw)*d,z=mit.z-cos(mit.yaw)*d
 assert([2,3].includes(surface(x,z))&&!obstructed(x,z,.51),'MIT launch')
}
for(let i=0;i<70;i++){
 assert(net.release(stations[0]))
 assert(net.dock(stations[1]))
 assert(stations[0].bikes>0&&stations[1].bikes<stations[1].capacity)
}
net.reset()
assert(stations.every(p=>p.bikes===p.initial))
net.step(mit.x,mit.z,.03)
assert(bike.count)
g.under={}
net.step(mit.x,mit.z,.03)
assert(layers.every(m=>!m.count&&!m.visible))
g.under=null
net.step(mit.x,mit.z,.03)
assert(bike.count)
assert(hypot(mit.x-mit.kiosk.x,mit.z-mit.kiosk.z)<5)
console.log('Bluebikes ·',stations.length,'stations with street access,',slots,'slots,',bikes,'bikes,',aprons,'approach aprons')
