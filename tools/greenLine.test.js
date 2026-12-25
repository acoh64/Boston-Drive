import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {canvas,world} from './river/map.js'
import {spawn} from '../sim.js'
import {railway} from '../transit/network.js'
import {announcements} from '../transit/publicAddress.js'
import {platformView,railParking,rideFrame} from '../transit/tour.js'
import {streetLanding,streetDoors,gateAt} from '../transit/doors.js'
import {pavement} from '../walkSpace.js'
import {stationsFor} from '../transit/chart.js'
import {greenLine} from '../greenLine.js'

canvas()
const {scene,g,mat}=await world({bands:true,rail:true})
g.desktop=true
const rail=g.rail=railway(g),{routes,locations}=rail
assert.equal(locations.size,39)
assert.equal(routes.length,6)
const [B,C,D,E,U,M]=routes
const clock=rail.clock,net=stationsFor(g)
assert.equal(net.stops.length,39)
assert.equal(net.paths.length,10)
for(const [line,start,end,size] of [['B','gover','grigg',15],['C','gover','bndhl',14],
 ['D','unsqu','longw',14],['E','mdftf','lngmd',19]]){
 const stops=net.list(line)
 assert.equal(stops.length,size)
 assert.equal(stops[0].id,start)
 assert.equal(stops.at(-1).id,end)
 assert(stops.every(s=>s.badges.includes(line)))
}
for(const [term,id] of [['BU East','buest'],['Coolidge Corner Station','cool'],['MFA','mfa'],
 ["St Mary's St",'smary'],['North Station','north'],['Green Line Ball Sq','balsq']]){
 assert.equal(net.search(term)[0].id,id)
}
for(const s of net.stops){
 const car={}
 spawn(car,s.street)
 if(!s.metro)assert.equal(net.entrance(car)?.id,s.id)
 assert.equal(net.nearest(s,1),s)
 assert(!g.collides(car.x,car.z,1.05)&&g.inBounds(car.x,car.z))
}
let gates=0,exits=0
for(const [id,locations]of Object.entries(streetDoors)){
 for(const [x,z,dir]of Object.values(locations)){
  const here=net.entrance({x,z})
  if(dir===2){assert(!here,id);exits++;continue}
  assert.equal(here?.id,id)
  if(dir)assert.equal(here.dir,dir)
  gates++
 }
}
assert.deepEqual([gates,exits],[40,9])
assert.equal(rail.clock,clock)
const sound=readFileSync(new URL('../dist/trolley.bin',import.meta.url))
let n=0
for(const clip of Object.values(announcements)){
 assert.equal(clip.start,n)
 assert.equal(sound.toString('ascii',n,n+3),'ID3')
 n=clip.end
}
assert.equal(n,sound.length)

const move=greenLine(scene,g,mat)
const includes=(list,obj)=>list.some(t=>Object.entries(obj).every(([key,v])=>v===t[key]))
let starts=0
for(const [id] of locations){
 assert(announcements['pa'+id],id)
 for(const dir of [-1,1]){
  const v=platformView(rail,id,dir),{d,route}=v.rail,car={}
  rail.watch=v.rail
  assert(g.inBounds(v.x,v.z),id)
  assert(Number.isFinite(v.altitude+v.pitch+v.yaw))
  const hit=railParking(g,v)
  spawn(car,hit)
  const point=streetLanding(g,car,v.rail,pavement)
  assert(point&&pavement(g,car,point.x,point.z),id+' sidewalk')
  assert.equal(net.entrance(point)?.id,id,id+' '+dir+' walk in')
  if(route.metro)assert.equal(gateAt(point).id,id)
  assert(g.inBounds(car.x,car.z)&&!g.collides(car.x,car.z,1.05),id+' '+dir)
  move(6,v.x,v.z)
  const train=g.greenLine.find(t=>t.stop===id&&t.route===route&&t.dir===dir)
  assert(train?.opening>.97,id+' '+dir)
  assert.equal(train.d,d);assert.equal(train.speed,0)
  assert(!route.crossing?.(d,22.7),id+' blocks the intersection during dwell')
  for(const a of [0,1,2,3]){
   v.rail.angle=a
   assert(rideFrame(v,train),id+' '+dir)
   assert(Number.isFinite(v.x+v.z+v.altitude+v.pitch+v.yaw))
  }
  scene.traverse(o=>{
   if(!o.isInstancedMesh||o.count===0)return
   assert(o.count<=o.instanceMatrix.count,o.name)
   assert(o.instanceMatrix.array.subarray(0,o.count*16).every(Number.isFinite),o.name)
  })
  starts++
 }
}
scene.traverse(o=>{
 const a=o.geometry?.attributes.position
 if(a)assert(a.array.every(Number.isFinite),o.name)
})
for(const [id,dir] of [['lech',1],['spmnl',-1],['lech',-1],['spmnl',1]]){
 const phase=r=>r.service.visits.find(t=>t.id===id&&t.dir===dir).time%r.service.interval
 assert(Math.abs(Math.abs(phase(M)-phase(U))-58)<.1)
}
for(const r of routes){
 for(const [d] of r.overpasses)assert(r.ground(d)-r.y(d)>6,r.key+d)
 for(let d=0;d<r.length;d+=1.97){
  for(const side of [-1,1]){
   const p=r.sample(d,r.spacing(d)*side)
   assert(!g.solids.contains(p.x,p.z),r.key+' train intersects a building at '+d)
  }
  assert(Math.abs(r.y(d+1)-r.y(d))<.13,r.key+' grade at '+d)
 }
}
for(const r of [U,M]){
 const turn=r.service.visits.find(s=>s.dir===1&&s.d===r.terminal)
 const find=t=>{const a=[];r.service.trains(t,a);return a.find(t=>t.d===r.terminal)}
 const first=find(turn.time+3),last=find(turn.time+r.turn-4)
 assert(first.dir===1&&last.dir===-1&&first.number===last.number&&first.island!==last.island)
 assert(first.x===last.x&&first.z===last.z)
 assert.notEqual(first.destination,last.destination)
}
// Follow a complete service interval and check every level crossing.
for(const r of [B,C,E]){
 const seen=new Set()
 for(let t=0;t<116;t+=.16){
  const a=[]
  r.service.trains(t,a)
  for(const [d] of r.crossings){
   if(!a.some(o=>Math.abs(o.d-d)<2))continue
   const q=r.sample(d,-15)
   const trains=rail.advance(t-rail.clock,q.x,q.z)
   assert(includes(trains,{route:r}),r.key)
   assert(rail.limit({x:q.x,z:q.z,fx:-q.dz,fz:q.dx,speed:7.5})<7,r.key+' '+d)
   assert.equal(rail.limit({x:q.x,z:q.z,fx:q.dx,fz:q.dz,speed:6}),Infinity)
   seen.add(d)
  }
 }
 assert.equal(seen.size,r.crossings.length,r.key)
}
console.log('Green Line ·',starts,'platform views, 48 PA clips, D/E turnbacks, grades, clearance and 27 crossings passed')
