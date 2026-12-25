import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas,world} from '../river/map.js'
import {spawn} from '../../sim.js'
import {pavement as walkable} from '../../walkSpace.js'
import {addTraffic} from '../../traffic.js'
import {busNetwork} from '../../traffic/transit.js'
import {curbPlan,curbArt} from '../../traffic/stops.js'
import {rider,roadside,busOrigin} from '../../traffic/ride.js'
import routes from '../../dist/bus.json' with {type:'json'}
import {pavement} from './pavement.js'

canvas()
const {scene,g}=await world({bands:true}),p=g.player
const net=g.transit=busNetwork(g,routes)
const traffic=g.traffic=addTraffic(scene,g)
const foot=g.onFoot={}
curbPlan(g)
curbArt(scene,g,()=>()=>{})
assert.equal(net.street.poles.length,net.stops.length)
const fields={}
document.getElementById=id=>fields[id]??={children:[{},{},{}],lastChild:{}}
document.body={classList:{remove(){},toggle(){}}}
const ride=net.rider=rider(g,foot,()=>{},{keys:new Set(),look(){},flash(){}})
const mit=busOrigin(net),to=mit.line.visits[mit.index+1]
assert.equal(mit.stop.name,'77 Massachusetts Ave')
assert.equal(busOrigin(net,'47').stop.name,'Green St @ Magazine St')
Object.assign(p,{x:-4512,z:1003,yaw:Math.PI})
Object.assign(foot,roadside(g,mit).start)
ride.on(mit)
ride.use()
let requested=false,delay=0
while(ride.waiting||ride.active){
 assert.ok(delay<85,'Bus never reached Albany St')
 traffic(foot.x,foot.z,.084)
 ride.step(.084)
 delay+=.084
 if(ride.active){
  const c=net.riding
  assert.ok(net.live.includes(c))
  if(!requested&&!c.atStop){
   ride.use()
   assert.equal(ride.requested?.stop.id,to.stop.id)
   ride.use()
   assert.equal(ride.requested,null)
   ride.use()
   requested=true
  }
 }
}
assert.ok(requested&&Math.hypot(foot.x-to.stop.x,foot.z-to.stop.z)<5)
assert.equal(net.riding,null)
assert.equal(net.want,null)
const H=mit.line.road.filter(q=>q.deck===g.bridges.H)
assert.ok(H.length>1&&H.at(-1).d-H[0].d>470)
traffic.reset()

const camera=new T.PerspectiveCamera()
const service=new Set()
let count=0
for(const s of net.stops)for(const v of s.pickups){
 const {hit,reverse,start}=roadside(g,v)
 spawn(p,hit,reverse)
 const parked=[p.x,p.z,p.yaw]
 Object.assign(foot,start,{deck:null})
 assert.ok(walkable(g,p,foot.x,foot.z)&&!g.collides(p.x,p.z,1.011,null))
 ride.on(v)
 assert.equal(ride.scan()===v,true,s.name)
 for(let i=1;i<=s.pickups.length;i++){
  assert.equal(ride.next(),s.pickups.length>1)
  const back=busOrigin(net,...ride.share.slice(4).split('/'))
  assert.equal(back===ride.scan(),true,ride.share)
 }
 assert.equal(ride.scan()===v,true)
 const link=ride.share
 assert.equal(ride.hud(true).label,'Ride the '+v.line.ref)
 assert.ok(ride.use()&&net.pickup===v&&ride.waiting)
 assert.ok(ride.next()&&net.riding?.atStop===v&&ride.active)
 assert.equal(ride.hud(true).label,'Get off here')
 assert.ok(ride.cycle())
 ride.pose(camera,.02,.02,-.018)
 assert.ok(camera.position.toArray().every(Number.isFinite))
 assert.ok(ride.next()&&net.riding?.atStop===v.line.visits[v.index+1])
 assert.equal(ride.share,link)
 assert.ok(ride.use()&&!ride.active&&!ride.waiting)
 assert.ok(walkable(g,p,foot.x,foot.z))
 ride.stop()
 assert.equal(net.want||net.riding||net.pickup,null)
 assert.deepEqual([p.x,p.z,p.yaw],parked)
 service.add(v.line.ref)
 count++
}
assert.ok(count>1000&&service.size>=52)
const map=pavement()
let n=0
for(const line of net.lines){
 const at=d=>{
  const p=line.path.sample(d,0,4.55)
  if(!g.cambridge(p.x,p.z))return
  const edges=map.road(p)
  assert.ok(edges&&Math.min(-edges[1],edges[2])>=1.259,line.ref+' near '+p.x+', '+p.z)
  n++
 }
 for(let d=1;d<line.path.length;d+=3)at(d)
}
assert.ok(n>23000)
console.log(n+' pavement samples, '+count+' boarding choices on '+service.size+' routes and a full ride from MIT to Albany St')
