import assert from 'node:assert/strict'
import {canvas,world} from '../river/map.js'
import {hotel} from '../../landmarks/liberty/index.js'
import {hotelLot,plan} from '../../landmarks/liberty/plan.js'
import {parkingPlan} from '../../traffic.js'

canvas()
const {g,scene,blocks,data,stores,mat}=await world({bands:true})
const block=blocks.find(b=>b.rows.some(r=>r.id===58203))
const r=block.rows.find(r=>r.id===58203),nf=block.facets
const wall=r.nf,existing=stores.rows.length
assert.equal(hotelLot(data,stores,blocks,g),undefined)
assert.equal(r.nf,wall)
g.desktop=true
hotelLot(data,stores,blocks,g)
assert.equal(g.hotel,499)
assert.equal(r.nf,903,'Retain the adjoining hospital')
assert.equal(r.faces.length,3*r.nf)
assert.equal(r.panels.length,r.nf)
assert.equal(block.facets,nf-499)
for(const i of r.faces)assert(i<r.nv)
assert.equal(stores.rows.length,existing+4)
hotelLot(data,stores,blocks,g)
assert.equal(stores.rows.length,existing+4)
const worldPoint=(x,z)=>Object.values(plan.world(x,z))
for(const [x,z]of [[.86,-42.34],[-44.333,-51.09],[10,1],[0,-82]]){
 const [a,b]=worldPoint(x,z),[l,d]=plan.local(a,b)
 assert(Math.hypot(x-l,z-d)<1e-7)
 assert.equal(r.trimmed(a,b),z> -58.38)
}

const V=hotel(scene,g,mat)
let triangles=0,windows=0
const seen=new Set(),codes=new Set()
for(const obj of V.group.children){
 const mesh=obj.geometry,attr=mesh.attributes
 triangles+=mesh.index.count/3
 if(seen.has(attr.position))continue
 seen.add(attr.position)
 for(const p of Object.values(attr)){
  assert.equal(p.count,attr.position.count)
  assert(p.array.every(Number.isFinite),obj.name)
 }
 for(const code of attr.finishId.array)codes.add(code)
 if(attr.layoutData){
  windows+=attr.position.count/4
  for(let i=0;i<attr.position.count;i++){
   const a=attr.layoutData
   assert(a.getX(i)>0&&a.getY(i)>0&&a.getZ(i)>0&&a.getW(i)!==0)
  }
 }
}
assert(triangles>155000&&triangles<205000)
assert(windows>=490)
for(const code of [100,116,132,148,164,180,196])assert(codes.has(code))
assert.equal(g.offStreet.length,2)
const parked=[...parkingPlan(g).tiles.values()].flat().filter(p=>p.lot)
assert.deepEqual(parked.map(p=>p.rgb.getHex()).sort(),[0x181b22,0x222326])

// Enter from Charles Street, pass the island on the driver's side,
// follow the service loop round to the hotel door and leave again.
const path=[[20.096,10.752],[19.14,2.176],[18.74,-3.128],[19.518,-7.63],
 [20.61,-9.05],[22.515,-11.47],[29.6,-17.5],[32.09,-20.61],[28.4,-25.09],
 [23.266,-25.627],[20.4,-23.4],[17.96,-20.74],[16.686,-14.815],[20.61,-9.05]]
for(let i=0;i+1<path.length;i++){
 const [x,z]=path[i],[a,b]=path[i+1]
 for(let j=0;j<=60;j++){
  const p=worldPoint(x+(a-x)*j/60,z+(b-z)*j/60)
  assert(!g.collides(...p,1.6),'Drop-off obstruction at '+p)
  for(const c of parked)assert(Math.hypot(c.x-p[0],c.z-p[1])>4.1)
  for(const t of g.planted)assert(Math.hypot(t.x-p[0],t.z-p[1])>1.92)
 }
}
console.log('Liberty Hotel ·',triangles,'triangles,',windows,'windows, service loop clear')


// A short pure-pursuit follower exercises gearing, the steering stop
// and all three SUV probes, including the turns across the kerb returns.
import {course} from '../../course.js'
import {physics} from '../../sim.js'
const street=[
 [34.16,4.426],[28,7.381],[24.91,8.299],[22.196,7.306],[20.336,5.292],[19.531,2.257],
 [18.724,-2.671],[19.287,-7.186],[21.72,-10.336],[25.3,-13.47],[29.624,-17.317],
 [31.112,-19.563],[31.315,-21.764],[30.084,-24.032],[28.039,-25.36],
 [25.617,-25.719],[22.924,-25.207],[20.422,-23.369],[17.98,-20.403],
 [16.661,-17.109],[16.636,-14.422],[17.627,-11.947],[18.717,-9.036],
 [18.344,-4.02],[17.85,1.937],[17.29,5.102],[15.663,7.792],[12.519,9.419],[9.251,9.794],[3.84,10.027]]
const drive=course(street.map(([x,z])=>worldPoint(x,z)))
function attempt(range,speed,w=2.715){
 const car={...drive.sample(0),dist:0,v:2.1,wheel:0,steer:0,steering:0,pitch:0,roll:0,burnout:0,delay:0,slip:0}
 let d=0,maxErr=0,iter=0
 while(d<drive.length-.083&&iter++<3900){
  const hit=drive.project(car.x,car.z,d-1,d+4)
  d=hit.d
  maxErr=Math.max(maxErr,hit.distance)
  const aim=drive.sample(d+range)
  const azimuth=Math.atan2(car.x-aim.x,car.z-aim.z)
  const turn=Math.atan(2*w*Math.sin(azimuth-car.yaw)/range)/(.56/(1+.0106*car.v**2))
  const result=physics(car,{gas:car.v<speed,brake:false,hand:false,turn:Math.min(1,Math.max(-1,turn))},g,1/60)
  for(const [x,z]of [[13.561,-20.884],[13.452,-19.725],[14.303,-24.387],[31.508,-29.668]]){
   const p=plan.world(x,z)
   assert(Math.hypot(p.x-car.x,p.z-car.z)>2.57,'Path passes too close to a guest')
  }
  for(const c of parked)assert(Math.hypot(c.x-car.x,c.z-car.z)>4.042)
  for(const p of g.planted)assert(Math.hypot(p.x-car.x,p.z-car.z)>2.441)
  if(result||!Number.isFinite(car.x))return [result,d,maxErr]
 }
 return [iter>=3900?'stuck':'ok',d,maxErr]
}
for(const speed of [3.15,4.27]){
 const [result,d,drift]=attempt(2.75,speed)
 assert.equal(result,'ok','Loop failed at '+d)
 assert(d>106&&drift<.82)
}
