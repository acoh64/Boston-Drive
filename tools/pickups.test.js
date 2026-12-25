import assert from 'node:assert/strict'
import {world,canvas} from './river/map.js'
import {railway} from '../transit/network.js'
import {spawn} from '../sim.js'
import {nightMix} from '../nightState.js'
import {contact} from '../impact.js'
import {addTraffic} from '../traffic.js'
import {secondRow} from '../traffic/pickups.js'
canvas()
const {g,scene}=await world({bands:true,rail:true})
g.desktop=true;g.rail=railway(g);g.operating=true
const p=g.player,traffic=addTraffic(scene,g),m=g.pickups
let busy=false
g.weather={hour:15};g.challengeActive=()=>busy
const example=m.example()
assert.equal(example.stop.name,'Newbury Street')
assert.equal(example.stop.flank,-1)
spawn(p,example.hit,false)
traffic.centerStart(p,example.hit);traffic.reset();m.stage(example.stop)
const tick=()=>traffic(p.x,p.z,.1),shouts=[]
g.onRage=e=>{shouts.push(e.reason);return true}
nightMix.value=1
tick()
const initial=m.rows[0].truck
assert(initial.pickup&&initial.parked)
assert(g.trafficNear(initial.x,initial.z,.53,0))
const flashes=new Set()
let amber=false
for(let i=0;i<15;i++){
 tick()
 flashes.add(initial.hazards)
 const {attributes,drawRange}=scene.getObjectByName('Traffic light on pavement').geometry
 if(initial.hazards)for(let v=0;v<drawRange.count;v++)if(attributes.power.getY(v)<0)amber=true
}
assert(amber&&flashes.size===2)
traffic.honk();traffic.honk()
assert.deepEqual(shouts,['pickup'])
busy=true;tick()
assert.equal(m.rows.length,0)
busy=false
const places=new Map()
for(const point of [...traffic.parking.tiles.values()].flat()){
 const row=secondRow(g,traffic.parking,point)
 if(!row||row.dir<0||row.pos<row.s.a.cut+27||places.has(row.name))continue
 places.set(row.name,row)
}
const turns=new Set()
let cases=0,merges=0
for(const row of places.values()){
 const hit=g.nearest(row.x-row.u*24,row.z-row.v*24,s=>s===row.s)
 if(!hit)continue
 traffic.reset();spawn(p,hit,false);traffic.centerStart(p,hit);m.stage(row)
 let v
 for(let i=0;i<235;i++){
  nightMix.value=i<125?0:1;tick()
  if(!i){
   v=m.rows.find(o=>o.slot===row.slot)?.truck
   if(!v)break
   cases++
   assert(!g.rail.clear(v.x,v.z,1.1))
   assert(!contact(v,row.slot))
   assert(Math.abs(Math.hypot(v.x-row.slot.x,v.z-row.slot.z)-2.334)<.031)
  }
  if(i===65)m.hurry(v)
  traffic.forEachVisible(a=>{
   if(a===v||a.alpha<.2||!v.parked||a.detached)return
   assert(!contact(v,a),'Blocked passing vehicle on '+row.name)
   if(a.detour)turns.add(Math.sign(a.detour))
  })
 }
 if(v&&!v.parked)merges++
}
assert(cases>25&&merges>=cases*.85)
assert.equal(turns.size,2)
console.log('Double parking ·',cases,'streets ·',merges,'departures · honks, amber reflections, challenge clearance, left and right detours')
