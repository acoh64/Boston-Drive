import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {canvas,world} from '../river/map.js'
import {addTraffic} from '../../traffic.js'
import {incidents,eventOrigin} from '../../traffic/dispatch.js'
import {voice} from '../../traffic/sirens.js'
import {corridor} from '../../traffic/priority.js'
import {installSections} from '../../traffic/sections.js'
import {junctions} from '../../signals.js'
import {busNetwork} from '../../traffic/transit.js'
import {spawn,physics} from '../../sim.js'
import network from '../../dist/bus.json' with {type:'json'}

canvas()
const read=name=>readFileSync(new URL('../../dist/'+name,import.meta.url))
const {scene,g}=await world({bands:true}),p=g.player
const bytes=read('sections.bin')
installSections(g,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
const {signals,parking}=JSON.parse(gunzipSync(read('details.bin')))
const stepLights=junctions(g,signals).prepare(scene)
g.parking=parking;g.desktop=true
g.weather={hour:17.25}
g.transit=busNetwork(g,network)
const traffic=g.traffic=addTraffic(scene,g)
const dispatcher=g.dispatch
let tests=0,yielded=0
function start(id){
 traffic.reset()
 const [kind,,,yaw,name]=incidents[id],h=eventOrigin(g,id)
 assert.ok(h.d<4&&h.s.road.n===name)
 const links=corridor(h.s,1)
 for(let i=0;i<links.length;i++){
  const {s,dir}=links[i]
  if(dir<0)assert.ok(!s.road.o)
  if(!i)continue
  const old=links[i-1]
  assert.equal((dir===1?s.a:s.b)===(old.dir===1?old.s.b:old.s.a),true)
 }
 spawn(p,h,Math.cos(yaw-h.yaw)<0)
 traffic.centerStart(p,h)
 dispatcher.stage(id)
 return kind
}
function tick(dt=.08){
 stepLights(dt,p.x,p.z)
 traffic(p.x,p.z,dt)
}
for(const hour of [17.25,3.05]){
 g.weather.hour=hour
 for(const id of Object.keys(incidents)){
  if(incidents[id][6])continue
  const kind=start(id),origin={...p}
  let c,project,lamps=new Set(),passed=false
  const seen=new Set()
  for(let j=0;j<630;j++){
   tick()
   if(!c){
    c=dispatcher.unit
    assert.equal(c?.kind,kind,id)
    assert.equal(c.zone,['Boston','Cambridge','Somerville'].indexOf(g.city(p.x,p.z)))
    project=c.run.project(p.x,p.z)
    assert.ok(project.distance<5&&project.d>49)
   }
   assert.equal(c===dispatcher.unit,true,id)
   assert.equal(dispatcher.news,'rescue')
   assert.ok(Number.isFinite(c.x+c.z+c.yaw+c.speed+c.d+c.alpha))
   assert.ok(Math.hypot(c.x-p.x,c.z-p.z)>c.halfWidth+.926)
   assert.ok(Math.hypot(origin.x-p.x,origin.z-p.z)<.001)
   lamps.add([c.red,c.blue].join())
   traffic.forEachVisible(o=>{if(o.makeWay&&o.indicate&&Math.abs(o.shift)>.12)seen.add(o)})
   if(c.d>project.d+25){passed=true;break}
  }
  assert.ok(passed,id+' must clear the stopped SUV')
  assert.ok(lamps.size>1)
  if(hour>10)assert.ok(seen.size>0,id)
  yielded+=seen.size;tests++
  traffic.reset()
  assert.equal(c.red+c.blue,0)
  assert.equal(dispatcher.unit,null)
  assert.equal(dispatcher.news,null)
 }
}
start('cambridge');tick()
const unit=dispatcher.unit
assert.equal(unit.zone,1)
g.reserved=()=>false
tick()
assert.equal(dispatcher.unit,null)
assert.equal(unit.blue,0)
delete g.reserved
for(const k of [6,7,8]){
 const bands=new Set()
 for(let i=0;i<300;i++){
  const {hz,second,level,mix,horn}=voice(k,i*.053)
  assert.ok(hz>280&&hz<1678&&second>550&&second<1711)
  assert.ok(level+mix>.35&&level+mix<1.5)
  assert.ok(horn>=0&&horn<=1)
  bands.add(Math.floor(hz/100))
 }
 assert.ok(bands.size>4)
}
console.log('Emergency arrivals passed',tests,'approaches in two traffic conditions with',yielded,'drivers signaling and yielding.')

g.weather.hour=17.25
start('delivery')
const foot=g.onFoot={x:p.x,z:p.z,yaw:p.yaw}
p.x+=100;p.z+=100
const bypass=new Set()
let job,loads=0,old=false,away=false
for(let i=0;i<1300;i++){
 stepLights(.1,foot.x,foot.z)
 traffic(foot.x,foot.z,.1)
 const o=dispatcher.streets.event
 if(!o){
  if(job&&job.truck.d>44){away=true;break}
  continue
 }
 if(!job)job=o
 if(job!==o)break
 assert.equal(o.type,'delivery')
 if(o.person.lifting&&!old&&o.person.alpha>.2)loads++
 old=o.person.lifting
 for(const q of [o.person,o.receiver])if(q.alpha>.18)assert.ok(!g.collides(q.x,q.z,.192))
 traffic.forEachVisible(c=>{
  if(c.detour)bypass.add(c)
 })
}
assert.equal(loads,2)
assert.ok(bypass.size>1)
assert.ok(away,'left the parking row and drove away')
console.log('Double parking, two parcel handoffs,',bypass.size,'passing drivers and return to traffic.')

g.onFoot=null
const notices=[]
g.detourNotice=e=>notices.push(e)
const h=eventOrigin(g,'closure')
start('closure');tick()
const site=dispatcher.streets.closure
assert(notices.length===1&&notices[0]===site)
assert.equal(site?.via,'Newbury Street')
assert.equal(site.turn,1)
assert.equal(dispatcher.news,'closure')
const around=g.route(h,site.exit,h.yaw,false)
assert.ok(around.length>=8&&!around.fallback)
const way=new Set()
for(let i=1;i<around.length;i++){
 const p=around[i-1],q=around[i]
 const e=p.edges?.find(s=>s.a===q||s.b===q)
 if(e)way.add(e.road.n)
 for(let j=0;j<70;j++){
  assert.ok(!dispatcher.streets.blocked(p.x+(q.x-p.x)*j/70,p.z+(q.z-p.z)*j/70,.946))
 }
}
assert.ok(way.has('Newbury Street')&&way.has('Gloucester Street')&&way.has('Boylston Street'))
for(let j=0;j<400;j++){
 tick()
 traffic.forEachVisible(c=>assert.ok(!dispatcher.streets.blocked(c.x,c.z,.91)))
}
assert.ok(g.collides(site.x,site.z))
const startAt=site.at(0,24)
Object.assign(p,startAt,{yaw:h.yaw,v:11})
let hits=0
for(let j=0;j<155;j++)if(physics(p,{gas:true,turn:0},g,.01))hits++
assert.ok(hits>0&&Math.hypot(p.x-site.x,p.z-site.z)>site.half+2)
traffic.reset()
assert.ok(!g.collides(site.x,site.z))
const clear=g.route(h,site.exit,h.yaw,false)
assert.ok(clear.length<around.length)
start('closure')
g.onFoot={x:p.x,z:p.z,yaw:p.yaw}
tick()
assert.ok(dispatcher.streets.closure,'work still visible on foot')
assert.equal(notices.length,1,'no driving detour over walking directions')
g.onFoot=null
traffic.reset()
console.log('Road work · physical closure,',Math.round(site.length),'m legal diversion and restored route.')

import {outsidePark,jersey,gates,firstPitch} from '../../traffic/homeStand.js'
import {fans} from '../../places/gameday.js'
import {jerseyStreet} from '../../places/jerseyStreet.js'
import {gameGate} from '../../places/ballpark.js'
import {rallyTunes} from '../../places/rally.js'
import {countIn,phrase,soundSample} from '../../places/session.js'
import {course} from '../../course.js'

start('baseball')
const day=dispatcher.day
for(let j=0;j<375;j++){
 tick()
 assert.equal(dispatcher.news,'baseball')
 assert.ok(day.open&&dispatcher.surge>=15)
 traffic.forEachVisible(car=>assert.ok(!day.inside(car.x,car.z,.82)))
}
const pitch=jersey(23)
assert.ok(g.collides(pitch.x,pitch.z,.927))
assert.ok(!g.collides(pitch.x,pitch.z,.295))
for(const x of gates){
 for(const k of [-2.5,-1.5,-.5,.5,1.5,2.5]){
  const point=jersey(x,9.61+k*1.776)
  assert.ok(!g.collides(point.x,point.z,.298))
 }
}
assert.equal(day.blocks.size,3)
const inside=g.nearest(pitch.x,pitch.z,null,true)
const reroute=day.goal(inside)
assert.equal(reroute.s.road.n,'Brookline Avenue')
const approach=g.route(eventOrigin(g,'baseball'),reroute,p.yaw,false)
assert.ok(approach.length>7)
for(const pt of approach)assert.ok(!day.inside(pt.x,pt.z))
Object.assign(p,jersey(111),{v:17})
for(let i=0;i<155;i++)physics(p,{gas:true,turn:0},g,.01)
assert.ok(outsidePark(p.x,p.z).a>gates[1]+2,'Ticket line holds the SUV outside')
traffic.reset()
assert.equal(day.open,false)
const air={season:1}
const game=firstPitch(air,4)
g.weather={...air,hour:game-.51};g.weekday=4
Object.assign(p,pitch)
day.before([],pitch.x,pitch.z,.1,true,false)
assert.ok(!day.open,'Do not lock in a car during a time change')
Object.assign(p,jersey(110))
let gameNotices=0
g.gameNotice=()=>gameNotices++
g.operating=true
g.onFoot={x:p.x,z:p.z,yaw:p.yaw}
day.before([],p.x,p.z,.1,true,false)
assert(day.open&&!gameNotices,'no get-out instruction if already on foot')
g.onFoot=null
day.before([],p.x,p.z,.1,true,false)
assert.equal(gameNotices,1)
assert.ok(day.open&&!day.outgoing)
g.weather.hour=game+2.62
day.before([],p.x,p.z,.1,true,false)
assert.ok(day.outgoing)
day.before([],p.x,p.z,.1,false,false)
assert.ok(!day.open&&!day.surge)
g.weather.hour=game-.44
day.before([],p.x,p.z,.1,true,false)

jerseyStreet(scene,g,new (await import('three')).MeshBasicMaterial(),gameGate)
const {moving,rests}=fans(gameGate)
let totalFans=rests.length
function walkable(a,b){
 const {x,z}=jersey(a,b)
 assert.ok(!g.collides(x,z,.295),'fan blocked at '+a+', '+b)
 if(g.onRoad(x,z,-.12))assert.ok(day.inside(x,z,5.565),'fan on open road at '+a+', '+b)
}
for(const [points,n]of moving){
 const path=course(points)
 totalFans+=n
 for(let d=0;d<path.length;d+=.115)for(const k of [-.19,.19]){
  const q=path.sample(d,k,.517)
  walkable(q.x,q.z)
 }
}
for(const [a,b]of rests)walkable(a,b)
assert.ok(totalFans>369)
const instruments=new Set()
for(const tune of rallyTunes){
 const track=countIn(tune)
 for(const bar of track.bars)assert.equal(bar.score.length,8)
 for(let j=0;j<track.bars.length*8;j++)phrase(track,j,(id,n,v,d,pan,off,bend)=>{
  assert.ok(Number.isFinite(n+v+d+pan+off+bend)&&d>0)
  if(!instruments.has(id))assert.ok(soundSample(id,n).every(Number.isFinite))
  instruments.add(id)
 })
}
assert.equal(instruments.size,7)
console.log('Fenway · two gated streets,',totalFans,'fans,',instruments.size,'instruments and clear vehicle diversion')
