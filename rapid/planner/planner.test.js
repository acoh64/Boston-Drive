import assert from 'node:assert/strict'
import {extensions} from '../lines/routes.js'
import {redPath} from '../red.js'
import {railwayClock} from '../service.js'
import {newView,pose} from '../ride.js'
import {railway} from '../../transit/network.js'
import {platformView,railParking,rideFrame,nextPlatform} from '../../transit/tour.js'
import {world,canvas} from '../../tools/river/map.js'
import {rapidTransit} from '../index.js'
import {routeBook,changeSeconds} from './routes.js'
import {guidance} from './guidance.js'
import {controlsTest} from './controls.test.js'
import {project} from './map.js'

const net={all:[redPath,...extensions].map(path=>({path,clock:railwayClock(path)}))}
const rail=railway({height:()=>0})
const {stations,plan}=routeBook(net,rail)
const at=key=>net.all.find(n=>n.path.key===key)
const equal=(a,b)=>assert.ok(Math.abs(a-b)<.001,a+' ≠ '+b)

assert.equal(stations.length,64)
assert.deepEqual(stations.filter(s=>s.lines.length>1).map(s=>s.id),
 ['dwnxg','gover','haecl','north','pktrm','state'])
assert.equal(plan('missing','aport'),undefined)
assert.equal(plan('alfcl','missing'),undefined)
assert.equal(routeBook(net).plan('aport','mfa'),undefined)

const trips=[0,0,0],interchanges=new Set(),boarding=new Map()
for(const a of stations)for(const b of stations){
 const trip=plan(a.id,b.id)
 if(a===b){
  assert.equal(trip.seconds,0)
  assert.equal(trip.legs.length,0)
  continue
 }
 assert.equal(trip.from,a)
 assert.equal(trip.to,b)
 assert.equal(trip.changes,trip.legs.length-1)
 assert.ok(trip.changes<=2)
 trips[trip.changes]++
 const shared=(s,t)=>s.lines.some(k=>t.lines.includes(k)&&(k!=='green'||s.branches.some(c=>t.branches.includes(c))))
 const fewest=shared(a,b)?0:stations.some(v=>shared(a,v)&&shared(v,b))?1:2
 assert.equal(trip.changes,fewest,a.name+' to '+b.name)
 const fastest=plan(a.id,b.id,{fastest:true})
 assert.ok(fastest.seconds<trip.seconds+.01)
 assert.equal(fastest.changes===0,fewest===0)
 const diagram=project(trip,net,rail)
 for(const {leg,pieces}of diagram.active){
  assert.equal(pieces.length,leg.count)
  for(const {id}of leg.stops){
   const [x,y]=diagram.plot(diagram.pins.get(id))
   assert.ok(x>=0&&x<430&&y>=0&&y<268,'map contains '+id)
  }
 }
 const seen=new Set([a.id]),used=new Set()
 let prev=a.id,time=changeSeconds*trip.changes
 for(const l of trip.legs){
  if(prev!==a.id)interchanges.add(prev)
  assert.equal(l.from.id,prev)
  assert.equal(l.count,l.stops.length-1)
  assert.ok(!used.has(l.name),'backtracking on '+l.name)
  used.add(l.name)
  assert.ok(l.seconds>0&&Number.isFinite(l.seconds))
  for(const [i,q]of l.stops.entries()){
   if(i){
    assert.ok(!seen.has(q.id),'double visit to '+q.name)
    assert.ok(q.arrive>l.stops[i-1].arrive)
    seen.add(q.id)
   }
  }
  prev=l.to.id;time+=l.seconds
  boarding.set(l.name+' '+l.dir+' '+l.from.id,l)
 }
 equal(trip.seconds,time)
 assert.equal(trip.count,seen.size-1)
 assert.equal(prev,b.id)
}
assert.deepEqual(interchanges,new Set(['pktrm','gover','state','dwnxg','haecl','north','lech','coecl','kencl']))

// Each unique dispatch must actually be able to board a train signed
// for the destination shown in the planner, including turnback platforms.
const calls=[]
let view
const callbacks={
 visitRail(id,dir,ride,branch){
  calls.push([branch,id,dir,ride])
  view=platformView(rail,id,dir,branch)
  rail.watch=view.rail
  if(ride){
   const t=rail.advance(4.26,view.x,view.z).find(t=>t.stop===id&&t.path.line===branch&&t.dir===dir)
   assert(t,'train not found at '+id)
   Object.assign(view.rail,{ride,number:t.number,lastStop:id,lastDir:dir})
   assert(rideFrame(view,t))
  }
  return true
 },
 launch(key,id,dir,cam){
  calls.push([key,id,dir,cam==='cab'])
  const {path,clock}=at(key)
  view=newView(path,clock,path.lookup.get(id),dir,cam)
  pose(view,new Set(),0)
  return true
 }
}
const board=guidance(rail,callbacks)
for(const leg of boarding.values()){
 board.start({legs:[leg]})
 assert.deepEqual(calls.at(-1),[leg.branch||leg.key,leg.from.id,leg.dir,true])
 if(view.rail){
  const t=rail.trains.find(t=>t.number===view.rail.number)
  assert.equal(t.destination,leg.headsign)
  assert.equal(nextPlatform(t).id,leg.stops[1].id)
 }else{
  const t=view.rapid.train
  assert.equal(t.destination,leg.headsign)
  assert.equal(t.next.id,leg.stops[1].id)
 }
 board.step(view)
 assert.equal(board.leg,leg)
}

// Follow individual vehicles rather than comparing the planner to a
// second copy of its route graph. Reach every intermediate stop in
// both directions, with any portals and switches in between.
function drive(trip){
 const notices=[],g=guidance(rail,callbacks,s=>notices.push(s))
 assert(g.start(trip))
 for(const [part,leg]of trip.legs.entries()){
  assert.equal(g.leg,leg)
  const {rapid,rail:light}=view
  let previous=leg.from
  for(const [i,stop]of leg.stops.entries()){
   let dt=stop.arrive-previous.arrive
   if(i){
    dt*=.5
    if(light){
     const t=rail.advance(dt,view.x,view.z).find(t=>t.number===light.number)
     assert(rideFrame(view,t));assert.equal(nextPlatform(t).id,stop.id)
    }else{
     rapid.clock.advance(dt)
     pose(view,new Set(),dt)
     assert.equal(rapid.train.next.id,stop.id)
    }
    g.step(view)
    assert.equal(g.leg,leg,'continuity across portals')
    assert.equal(notices.at(-1).remaining,leg.count-i+1)
   }
   if(light){
    const t=rail.advance(dt,view.x,view.z).find(t=>t.number===light.number)
    assert(rideFrame(view,t))
    assert.equal(t.stop,stop.id)
    assert.equal(t.dir,stop.dir)
    assert.equal(t.destination,leg.headsign)
    light.lastStop=t.stop;light.lastDir=t.dir
   }else{
    rapid.clock.advance(dt)
    pose(view,new Set(),dt)
    assert.equal(rapid.train.at.id,stop.id)
    assert.equal(rapid.dir,stop.dir)
   }
   g.step(view)
   const count=notices.length
   g.step(view)
   assert.equal(notices.length,count,'no broadcasts while waiting')
   assert.equal(g.leg,leg)
   assert.equal(notices.at(-1).remaining,leg.count-i)
   if(i!==leg.count)assert.equal(g.target(stop.id,leg.key),undefined)
   previous=stop
  }
  assert.equal(g.target(leg.to.id,leg.key),trip.legs[part+1])
  if(part<trip.changes)assert(g.change(leg.to.id,leg.key,true))
 }
 g.step(null)
 assert.equal(g.active,undefined)
}
for(const [a,b,forward,back]of [
 ['alfcl','jfk',1288.2,1289.4],['astao','rugg',873.4,873.9],['aport','bomnl',407.6,395.3],
 ['grigg','gover',845.8,839.6],['bndhl','gover',773.9,773.9],
 ['unsqu','longw',946.4,947],['mdftf','lngmd',1272.2,1272.1]
]){
 for(const [from,to,seconds]of [[a,b,forward],[b,a,back]]){
  const trip=plan(from,to)
  assert.equal(Math.round(trip.seconds*10)/10,seconds)
  drive(trip)
 }
}
for(const [a,b,vias]of [
 ['knncl','aport',['dwnxg','state']],['aport','jfk',['state','dwnxg']],
 ['amory','cool',['kencl']],['mdftf','unsqu',['lech']],['bndhl','mfa',['coecl']],
 ['unsqu','astao',['north']],['aport','amory',['gover']],['harsq','longw',['pktrm']],
 ['rugg','unsqu',['haecl']],['aport','lech',['gover']]
]){
 const trip=plan(a,b)
 assert.deepEqual(trip.legs.slice(1).map(l=>l.from.id),vias)
 drive(trip)
}
assert.equal(plan('armnl','bbsta').changes,1)
const faster=plan('armnl','bbsta',{fastest:true})
assert.equal(faster.changes,2)
assert.ok(faster.seconds+120<plan('armnl','bbsta').seconds)
drive(faster)
assert(board.start(plan('unsqu','mdftf'),false))
assert.equal(board.change('lech','orange'),false)
assert(board.change('lech','green'))
assert.deepEqual(calls.at(-1),['E','lech',1,false])
board.step(view)
assert.equal(board.leg.headsign,'Medford/Tufts')
view.rail.dir=-1
board.step(view)
assert.equal(board.active,undefined,'leave route when crossing to the other platform')
assert(board.start(plan('knncl','aport')))
callbacks.launch('orange','dwnxg',-1,'platform')
board.step(view)
assert.equal(board.leg.headsign,'Oak Grove')
assert(board.change('state','orange'))
assert.deepEqual(calls.at(-1),['blue','state',-1,false])
controlsTest(net,rail)

// Both boarding paths put the parked Highlander on the street first.
// A train can exist in the timetable and still fail at a missing gate.
canvas()
const {g}=await world({rail:true,bands:true})
g.desktop=true
g.rail=railway(g);g.rapid=rapidTransit(g,extensions)
for(const leg of boarding.values()){
 const {key,from,dir,branch}=leg
 const n=g.rapid.resolve(key)
 const p=key==='green'?railParking(g,platformView(g.rail,from.id,dir,branch)):
  n.gates.park(n.path.lookup.get(from.id),dir)
 assert.ok(p&&g.inBounds(p.x,p.z),leg.name+' boarding at '+from.name)
}
console.log('Trip planner passed',stations.length,'stations,',...trips,'direct / one / two changes,',boarding.size,'boarding directions')
