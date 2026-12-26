import assert from 'node:assert/strict'
import * as T from 'three'
import {surveyWorld} from '../footways/survey.js'
import {walkLinks} from '../footways/index.js'
import {busTrips} from './bus.js'
import {venues} from '../../places/index.js'
import {guidebook} from '../../places/guide.js'
import {roadside,rider} from '../../traffic/ride.js'
import {addTraffic} from '../../traffic.js'
import {distance,pavement} from '../../walkSpace.js'
import {spawn} from '../../sim.js'

const {g,signals}=await surveyWorld()
const net=g.transit,car=g.player={},p=g.onFoot={}
const traffic=g.traffic=addTraffic(new T.Scene(),g)
const fields={}
document.getElementById=id=>fields[id]??={children:[{},{},{}],lastChild:{}}
document.body={classList:{remove(){},toggle(){}}}
let trip,path,notice,requests=0,frames=0
const toast=message=>{notice=message}
g.dialogue={preload(){},say(id){if(id==='mb_request')requests++}}
const ride=net.rider=rider(g,p,toast,{keys:new Set(),look(){},flash(){}})
const trail=g.walkTrip={start(target,route){this.target=target;path=route}}
function land(h){
 ride.stop()
 traffic.reset()
 trip=path=trail.target=notice=null;requests=0
 spawn(car,h,h.reverse)
 traffic.centerStart(car,h)
 g.locateDeck(car,h)
}
const walk={startAt(q){Object.assign(p,q,{deck:null})}}
function begin(origin,plan){
 const {hit,reverse,start}=roadside(g,origin)
 land({...hit,reverse})
 walk.startAt(start);trip=plan
 ride.on(origin,plan)
 assert(ride.waiting&&net.pickup===origin&&!ride.active)
}
const bus=busTrips(g,venues,walk,trail,begin,land,toast)
const all=[...bus.options.values()].flat()
const coverage=new Set([...walkLinks.map(l=>l.place),...bus.options.keys()])
const book=guidebook(venues)
for(const {q}of book)assert(coverage.has(q.id),q.id)
assert.equal(book.length,29)
assert(coverage.has('brattle'))
assert(coverage.has('brothers'))
assert.equal(bus.routes('dot')[0].ref,'8')
assert.equal(bus.routes('manray')[0].ref,'1')
assert.equal(bus.routes('fenway')[0].ref,'57')
assert.equal(bus.routes('library').length,0)
for(const h of ['#busto=dot/99','#busto=bad','#buswalk=dot/17/8','#busto=manray/8','#bus=1','#buswalk=dot?'])
 assert(!bus.link(h),h)
function arrived(q){
 const id=q.place+'/'+q.ref
 assert(!ride.active&&!ride.waiting&&!net.riding&&!net.pickup&&!net.want,id)
 assert(!ride.requested&&trail.target?.link===q.link&&path?.link===q.link,id+' '+(notice||''))
 assert.equal(path.metres,q.metres)
 assert.equal(p.deck,null)
 assert(distance(p,q.link.steps[0])<.002&&pavement(g,car,p.x,p.z),id+' landing')
 // A shared bus flag may still be in range. Keep the walking instructions.
 fields.walkHelp.textContent='Hold Space to follow'
 ride.hud(true)
 assert.equal(fields.walkHelp.textContent,'Hold Space to follow')
 ride.hud(false)
 assert.equal(fields.walkHelp.textContent,'Hold Space to follow')
}
for(const q of all){
 const id=q.place+'/'+q.ref
 assert(bus.link('#busto='+id))
 assert(ride.scan()===q.origin,id)
 assert.equal(ride.share,'busto='+id)
 assert.equal(ride.hud(true).label,'Cancel wait')
 assert(!fields.routeGoal.hidden)
 assert.equal(fields.routeVenue.textContent,q.name)
 const pos=[car.x,car.z,car.yaw]
 const hops=q.end.index-q.origin.index
 assert(hops>0&&hops<=4)
 for(let i=0;i<hops;i++){
  assert(ride.next()&&ride.active,id)
  assert.equal(net.riding.atStop.index,q.origin.index+i)
  assert.equal(ride.share,'busto='+id)
  ride.hud(true)
  assert.equal(fields.routeCount.textContent,i+1===hops?'Next stop':(hops-i)+' stops')
 }
 ride.next()
 arrived(q)
 assert.deepEqual([car.x,car.z,car.yaw],pos)
 assert.equal(trail.target.share,'buswalk='+id)
 assert(bus.link('#'+trail.target.share))
 arrived(q)
}
// Walking away, cancelling pickup or getting off early must not trigger
// the destination instructions at another stop.
for(const action of ['walk','cancel','early','request']){
 assert(bus.take('dot','17'))
 if(action==='walk'){p.x+=10;ride.step(.1)}
 if(action==='cancel')ride.use()
 if(action==='early'){ride.next();ride.next();ride.use()}
 if(action==='request'){
  ride.next()
  const c=net.riding
  while(c.atStop&&frames<500){
   traffic(p.x,p.z,.08);signals(.08,p.x,p.z);ride.step(.08);frames++
  }
  assert(!c.atStop)
  ride.use()
  assert(ride.requested&&ride.requested!==trip.end)
  assert.match(ride.share,/^bus=/)
  ride.next();ride.step(.08)
 }
 assert(!ride.active&&!ride.waiting&&!trail.target&&!net.pickup&&!net.want,action)
}
// Ride in traffic with no jumps. Let the model open the doors and request
// the correct stop. Pressing E or J during opening must not skip the flag.
for(const {place,ref}of all){
 assert(bus.take(place,ref))
 let seconds=0,opened=false
 while(ride.waiting||ride.active){
  assert(seconds<360,place+'/'+ref+' stalled at '+(net.riding||net.want)?.d+' m')
  traffic(p.x,p.z,.08);signals(.08,p.x,p.z);frames++;seconds+=.08
  const c=net.riding
  if(c?.atStop===trip.end&&c.door<=.35){
   opened=true
   assert(ride.hud(true).label==='Doors opening')
   assert(ride.use()&&ride.next()&&ride.active)
  }
  ride.step(.08)
 }
 assert.equal(requests,1,place+'/'+ref)
 assert(opened)
 arrived(trip)
}
console.log('Bus to door · '+book.length+' Places covered by transit, '+all.length+' full rides and walks, '+frames+' in-traffic frames, 4 interruptions')
