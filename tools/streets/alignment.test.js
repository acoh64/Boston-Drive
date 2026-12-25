import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {world} from '../river/map.js'
import {parkingPlan} from '../../traffic.js'
import {section} from '../../traffic/sections.js'
import {carriageway,streamOffset} from '../../traffic/rush.js'
import {paving} from '../../streets/asphalt.js'
import {busNetwork} from '../../traffic/transit.js'
import {clearance} from '../../neighborhoods.js'
import runs from '../../dist/bus.json' with {type:'json'}

const {g}=await world()
g.parking=JSON.parse(gunzipSync(readFileSync(new URL('../../dist/details.bin',import.meta.url)))).parking
const transit=busNetwork(g,runs)
for(const p of transit.stops)assert.ok(!g.onRoad(p.x,p.z,.225),p.name+' pole in street')
assert.ok(transit.stops.reduce((n,p)=>n+p.pickups.length,0)>=1025)

const parking=parkingPlan(g),{abs,min}=Math
let fitted=0,cars=0,meters=0,lines=0
for(const s of g.segments)if(s.pave){
 fitted++;meters+=s.len
 for(const a of [0,.13,.42,.62,.89,1]){
  const t=s.len*a,arc=paving(s,t)
  assert.ok(g.surfaceRoad(arc.x,arc.z,-arc.w+.01))
  const mask=parking.allocation.get(s.road)
  for(const dir of s.road.o?[1]:[1,-1]){
   const u=dir>0?t:s.len-t,{l,r}=carriageway(s,dir,u,mask)
   const {curbL,curbR}=section(s,dir,u)
   assert.ok(abs(curbL-(dir>0?arc.l:-arc.r))<1e-4)
   assert.ok(abs(curbR-(dir>0?arc.r:-arc.l))<1e-4)
   for(const i of [0,1]){
    const off=streamOffset(s,dir,u,parking,i)
    assert.ok(min(off-l,r-off)>1.08,s.road.n+' lane clearance')
    lines++
   }
  }
 }
}
for(const list of parking.tiles.values())for(const c of list){
 const {s,t}=g.nearest(c.x,c.z)
 if(!s.pave||s.road.lobbyLane||c.lot)continue
 cars++
 // Check the four body corners on the slant, not just the rear axle.
 for(const i of [-1,1])for(const j of [-1,1]){
  const x=c.x+c.fx*i*c.halfLength-c.fz*j*c.halfWidth,z=c.z+c.fz*i*c.halfLength+c.fx*j*c.halfWidth
  const q=paving(s,(x-s.a.x)*s.dx+(z-s.a.z)*s.dz)
  assert.ok(q.w-abs((z-q.z)*s.dx-(x-q.x)*s.dz)>.092,s.road.n+' car over curb')
 }
 const q=paving(s,t),v=(c.z-q.z)*s.dx-(c.x-q.x)*s.dz
 const sign=v>0?1:-1,dir=s.road.o?1:sign
 const moving=streamOffset(s,dir,dir>0?t:s.len-t,parking,dir===sign?1:0)*dir
 assert.ok(abs(v-moving+q.off)>c.halfWidth+1.37,s.road.n+' through lane vs parking')
}
assert.ok(clearance((x,z,r)=>z+r+.2*x>1.1,0,0,1,0,.7,1.35)<=.75)
assert.ok(cars>4800&&lines>30000&&fitted>1800&&meters>106000)
console.log(fitted+' tapered streets · '+Math.round(meters)+' m · '+lines+' lane samples · '+cars+' parked · '+transit.stops.length+' stop poles')
