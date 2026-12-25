import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {canvas,world} from '../river/map.js'
import {addTraffic} from '../../traffic.js'
import {junctions} from '../../signals.js'
import {busNetwork} from '../../traffic/transit.js'
import {curbPlan,curbArt} from '../../traffic/stops.js'
import {busOrigin,roadside,rider} from '../../traffic/ride.js'
import network from '../../dist/bus.json' with {type:'json'}
import {transitBuildings,reservePavilions} from '../../streets/green/pavilions.js'
import {railway} from '../../transit/network.js'
import {platformView,railParking} from '../../transit/tour.js'
import {streetLanding,gateAt} from '../../transit/doors.js'
import {pavement} from '../../walkSpace.js'
import {spawn} from '../../sim.js'

canvas()
const {scene,g,data,mat}=await world({bands:true,rail:true})
const {signals,parking}=JSON.parse(gunzipSync(readFileSync(new URL('../../dist/details.bin',import.meta.url))))
const stepLights=junctions(g,signals).prepare(scene)
g.parking=parking
g.rail=railway(g)
g.desktop=true
const net=g.transit=busNetwork(g,network)
curbPlan(g)
reservePavilions(g,data)
transitBuildings(scene,g,data,mat)
curbArt(scene,g,()=>()=>{})
const p=g.player,foot=g.onFoot={}
g.weather={hour:17.25}
const traffic=g.traffic=addTraffic(scene,g)
const fields={}
document.getElementById=id=>fields[id]??={children:[{},{},{}],lastChild:{}}
document.body={classList:{remove(){},toggle(){}}}
const ride=net.rider=rider(g,foot,()=>{},{keys:new Set(),look(){},flash(){}})
const [A,C]=net.kenmore
assert.equal(busOrigin(net,'57').stop,A)
assert.equal(A.pickups[0].line.destination,'Watertown Yard')
assert.deepEqual(C.pickups.map(v=>v.line.ref),['8','19'])
assert.equal(net.stops.length,network.stops.length+2)
assert.equal(net.signs.length,network.signs.length+1)
assert.equal(busNetwork(g,network).signs.length,net.signs.length)
const train=platformView(g.rail,'kencl',1)
spawn(p,railParking(g,train))
const here=streetLanding(g,p,train.rail,pavement)
assert.equal(gateAt(here).id,'kencl')
assert.equal(net.stopAt(here.x,here.z,4.587),null)
traffic(here.x,here.z,.05)
assert(net.live.some(c=>c.service.ref==='57'&&c.atStop?.stop===A))
traffic.reset()
const rides=[]
for(const s of [A,C])for(const v of s.lines){
 const {line,index,d}=v
 assert.equal(line.visits[index],v)
 assert.equal(net.signs[line.sign][0],line.ref)
 for(let k=1;k<line.visits.length;k++)assert(line.visits[k].d>line.visits[k-1].d)
 // Check the full bus envelope at both bays, the stairs and the turn.
 for(let a=Math.max(0,d-93);a<Math.min(line.path.length,d+73);a+=.44){
  const q=line.path.sample(a,0,4.55)
  for(const b of [-4.87,0,4.87])assert(!g.collides(q.x+q.dx*b,q.z+q.dz*b,1.32),line.destination+' at '+a)
 }
 const choice=index>0?line.visits[index-1]:v
 // Two OSM relations for the 8 share a headsign and one boarding choice.
 if(choice.stop.pickups.includes(choice))rides.push(choice)
}
assert.equal(rides.length,6)
for(const a of rides){
 const to=a.line.visits[a.index+1]
 ride.stop();traffic.reset()
 const {hit,reverse,start}=roadside(g,a)
 spawn(p,hit,reverse)
 Object.assign(foot,start,{deck:null})
 ride.on(a)
 assert.equal(ride.scan()===a,true)
 assert.equal(ride.share.startsWith('bus='+a.line.ref+'/'),true)
 assert.ok(ride.use()&&ride.waiting&&net.pickup===a)
 let requested=false,t=0
 while(ride.waiting||ride.active){
  stepLights(.09,foot.x,foot.z)
  traffic(foot.x,foot.z,.09)
  ride.step(.09);t+=.09
  if(net.riding&&!requested&&!net.riding.atStop){
   assert.ok(ride.use()&&ride.requested===to)
   requested=true
  }
  assert.ok(t<91+(to.d-a.d)/3.8,a.line.ref+' stuck near '+a.stop.name)
 }
 assert.ok(requested&&Math.hypot(foot.x-to.stop.x,foot.z-to.stop.z)<8)
 assert(pavement(g,p,foot.x,foot.z))
 if(to.stop.bay){
  // Walk along the platform, clear the bus prompt and use the entrance.
  // The escalator next to Bay C is exit-only.
  const [x,z]=to.stop===A?[here.x,here.z]:[-1696.88,565.584]
  for(let k=1;k<=50;k++){
   const u=foot.x+(x-foot.x)*k/50,v=foot.z+(z-foot.z)*k/50
   assert(pavement(g,p,u,v),'Walk blocked at '+u+', '+v)
  }
  assert.equal(net.stopAt(x,z,4.587),null)
  assert.equal(gateAt({x,z})?.id,'kencl')
 }
}
console.log('Kenmore · '+rides.length+' rush-hour trips on 57, 8 and 19 and the Green Line transfer passed')
