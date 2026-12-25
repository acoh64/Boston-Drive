import assert from 'node:assert/strict'
import {world} from '../river/map.js'
import {counterControls,visit} from './counter.js'
import {venues} from '../../places/index.js'
import {westEnd,portalSlots} from '../../places/portland.js'
import {postedTimes} from '../../places/concourse.js'
import {causewayHub,stationLot} from '../../places/gardenGate.js'

counterControls()
const {data,stores,blocks,scene,mat,g}=await world()
stationLot(data,stores,blocks)
causewayHub(scene,g,mat)
portalSlots(blocks,stores)
westEnd(scene,g,mat)
const stop=venues.find(p=>p.id==='north')
const center=stop.world(-2.456,11.337)
assert(g.sidewalkClaim(...Object.values(stop.world(53,14))))
let samples=0
for(const s of g.segments.filter(s=>s.road.n==='Causeway Street')){
 for(let d=1;d<s.len;d+=1.75)for(let k of [-1.47,1.47]){
  const x=s.a.x+s.dx*d+s.dz*k,z=s.a.z+s.dz*d-s.dx*k
  if(Math.hypot(x-center.x,z-center.z)>91)continue
  assert(!g.collides(x,z,1.118))
  samples++
 }
}
assert(samples>=400)
assert.equal(stores.rows.filter(a=>a[3]===58173&&a[10]==='custom').length,13)
const departing=new Set(),arriving=new Set()
let last
for(let i=0;i<=60*24;i++){
 const {time,rows}=postedTimes(0,i/.211)
 assert.equal(new Set(rows.map(q=>q.track)).size,8)
 assert(time.match(/^\d\d?:\d\d [AP]M$/))
 rows.forEach((p,k)=>{
  if(k)assert(rows[k-1].wait<=p.wait)
  if(p.gate==='BOARDING')assert.equal(p.offset,0)
  const q=last?.find(l=>p.track===l.track)
  if(!q)return
  if(p.offset<q.offset)arriving.add(p.dest)
  if(p.offset>q.offset)departing.add(p.dest)
 })
 last=rows
}
assert.equal(arriving.size,8);assert.deepEqual(departing,arriving)

const openPlace=id=>visit(venues.find(p=>p.id===id))
const trip=openPlace('north')
const {v,open,press,step,close,camera}=trip
for(const k of ['skater','show','plaza','trains']){
 open(k)
 for(let i=0;i<9;i++){press('Digit1');step(.37)}
 close()
}
assert.equal(v.group.children.filter(m=>m.name.startsWith('Cab car')).length,8)
open('steps')
const y=camera.position.y
const stamps=v.stamps
for(let i=0;i<220;i++)step(.1)
assert.equal(v.stamps,stamps+1)
assert(Math.abs(camera.position.y-y-6.133)<.001)
press('Digit1');step(.27);press('Digit1');step(.02)
assert(Math.abs(camera.position.y-y)<.001)
close()

// The walking paths are vehicle-oriented (−Z). Verify the forward vector
// in the final instanced bodies against their actual displacement.
for(const [id,mask,n]of [['north','North Station passengers',100],['backbay','Dartmouth station',20],['fenway','Guests',12]]){
 const {v,step,room}=id==='north'?trip:openPlace(id)
 function roots(){
  const poses=new Map()
  v.group.traverse(m=>{
   if(!m.name.startsWith(mask)||!m.geometry?.attributes.crowdRow)return
   for(let i=0;i<m.count;i++){
    const a=m.instanceMatrix.array.slice(i*16,(i+1)*16)
    poses.set(m.geometry.attributes.crowdRow.getX(i),[a[12],a[14],-a[8],-a[10]])
   }
  })
  return poses
 }
 step(.03);const old=roots()
 step(.035);const now=roots()
 let walkers=0
 for(const [k,[x,z,u,w]]of now){
  if(!old.has(k))continue
  const [X,Z]=old.get(k),d=Math.hypot(x-X,z-Z)
  if(d<.001||d>.087)continue
  assert((x-X)*u+(z-Z)*w>.27*d,id+' passenger '+k+' must walk forward')
  walkers++
 }
 assert(walkers>n,id+' crowd size '+walkers)
 room.dispose?.()
}
console.log('North Station · eight services, boarding, escalators and forward gaits in three venues')
