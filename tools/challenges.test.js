import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {graph,clamp,abs,hypot,sin,cos} from '../roads.js'
import {elevation,stance} from '../relief.js'
import {physics,angle} from '../sim.js'
import {contact} from '../impact.js'
import {challenges} from '../challenges.js'

const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url))
const g=graph(JSON.parse(read('city.json'))),grid=read('relief.bin')
g.height=elevation(grid.buffer.slice(grid.byteOffset,grid.byteOffset+grid.length))
const scene=new T.Scene,p=g.player={},game=challenges(scene,g)
let impacts=0
g.onImpact=e=>{impacts++;game.impact(e)}
const point=o=>({x:o.position.x,z:o.position.z,yaw:o.rotation.y})
const prop=name=>point(scene.children[0].children.find(o=>o.name===name))
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
function play(id){
 impacts=0
 Object.assign(p,{v:0,slip:0,spin:0,steer:0,steering:0,delay:0,dist:0,wheel:0,roll:0,pitch:0},game.start(id))
 assert.equal(scene.children.length,1)
 assert(g.reserved(p.x,p.z)&&!g.collides(p.x,p.z))
 return game.update(0)
}

const trucks=()=>scene.children[0].children.filter(o=>o.name==='truck')
const reversing=()=>trucks().filter(o=>o.getObjectByName('hazards'))
function checkParking(){
 const occupied=[]
 for(const mesh of trucks()){
  const body={...point(mesh),halfWidth:1.19,halfLength:3.4}
  for(const other of occupied)assert(!contact(body,other),'overlapping rentals')
  occupied.push(body)
  for(const w of [-body.halfWidth,body.halfWidth])for(const l of [-body.halfLength,body.halfLength]){
   const {x,z,yaw}=body
   assert(g.onRoad(x+w*cos(yaw)-l*sin(yaw),z-w*sin(yaw)-l*cos(yaw)))
  }
 }
}

// A clean line through the truck pairs, measured in metres from Central.
// Each entry gives the start and end of a gap and the lateral target.
const line=[
 [0,3,1.85],[34,44,-2.55],[76,94,3.22],[132,142,0],[182,199,-3.22],
 [246,256,2.55],[316,326,-2.16],[362,378,3.22],[422,432,-2.15],
 [461,471,2.15],[505,522,-3.05],[574,584,2.15],[635,645,-2.12],
 [675,692,2.97],[731,741,-2.15],[776,786,2.15],[812,829,-2.97],
 [867,877,0],[910,927,2.72],[969,979,-2],[1038,1048,2.12],
 [1060,1085,0],[1131,1148,-2.72],[1220,1230,0],[1259,1276,2.72],
 [1306,1316,-2.15],[1345,1355,1.61],[1388,1395,0]
]
function lane(d){
 for(const [i,[start,end,r]] of line.entries()){
  if(d>end)continue
  if(d>=start)return r
  const [,prev,l]=line[i-1],u=(d-prev)/(start-prev)
  return l+(r-l)*u*u*(3-2*u)
 }
 return 0
}

// A test driver follows the directed road graph using only steering,
// accelerator and brake. Exercise the slowest supported render rate (10 Hz).
function drive(id){
 let status=play(id)
 const starts=reversing().map(point)
 if(id==='move'){
  assert.equal(trucks().length,59)
  assert.equal(starts.length,16)
  assert.equal(new Set(trucks().map(t=>t.geometry)).size,4)
  checkParking()
 }
 const gates=scene.children[0].children.filter(o=>o.name.endsWith(' gate')).map(point)
 const route=[g.nearest(p.x,p.z)]
 for(const o of gates){
  const path=g.route(route.at(-1),g.nearest(o.x,o.z),undefined,false)
  assert(path.length>1&&!path.fallback)
  route.push(...path.slice(1))
 }
 // Sample the road every ~1 m. Ease across between truck gaps and gates.
 const points=[]
 let distance=0
 for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i],len=dist(a,b),n=Math.ceil(len/1.2)
  for(let j=0;j<n;j++){
   const pt={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}
   if(id==='move'){
    const adjust=lane(distance+j*len/n)/len
    pt.x-=(b.z-a.z)*adjust;pt.z+=(b.x-a.x)*adjust
   }
   points.push(pt)
  }
  distance+=len
 }
 points.push(route.at(-1))
 let q=0
 const theta=t=>angle(Math.atan2(p.x-t.x,p.z-t.z)-p.yaw)
 const ahead=n=>points[Math.min(q+n,points.length-1)]
 for(let i=0;i<2100&&!status.done;i++){
  while(q+1<points.length&&dist(p,points[q])>=dist(p,points[q+1]))q++
  const target=ahead(Math.round(id==='move'?3+p.v*.27:6+p.v*.48))
  const turn=clamp(theta(target)*2.715*2/Math.max(3,dist(p,target))*(1+.0106*p.v*p.v)/.56,-1,1)
  const pace=abs(theta(ahead(27)))>.23?9:id==='red'?21:17
  const controls={gas:p.v<pace,brake:p.v>pace+1,turn}
  for(let j=0;j<10;j++){physics(p,controls,g,.01);game.step(.01)}
  status=game.update(.1)
  assert(status.progress>=0&&status.progress<=1)
  if(id==='red'&&!status.done)assert.equal(status.target.name,status.checkpoint?'Davis Square':'Porter Square')
 }
 assert.equal(impacts,0)
 assert.equal(status.done,'win')
 if(id==='move'){
  assert.equal(status.summary,'10 clean · 0 s penalty')
  assert(reversing().every((o,i)=>dist(starts[i],point(o))>9))
  checkParking()
 }
 assert.equal(status.checkpoint,id==='move'?10:2)
 assert(status.time>(id==='red'?9:20))
 assert.equal(status.progress,1)
 assert.equal(status,game.update(1))
}
drive('red')
drive('move')

// Occupy the space the first driver just backed into. On retry the truck
// should signal, swing out and stop short rather than shove a parked SUV.
const slot=point(reversing()[0])
const start=play('move')
assert.match(start.detail,/Gap on left/)
const truck=reversing()[0],curb=point(truck),lights=truck.getObjectByName('hazards')
assert(!truck.castShadow&&lights.visible)
Object.assign(p,slot)
for(let i=0;i<32;i++){
 for(let j=0;j<10;j++)game.step(.01)
 game.update(.1)
 if(i===3)assert(!lights.visible)
}
assert(lights.visible&&dist(point(truck),curb)>3)
assert.equal(impacts,0)
assert.equal(dist(p,slot),0)
for(let i=0;i<100;i++){
 physics(p,{turn:0,gas:true},g,.01)
 game.step(.01)
}
assert(impacts>0)
assert.equal(game.update(.1).detail,'Contact · −4 s')
let released=false
lights.geometry.addEventListener('dispose',()=>released=true)
Object.assign(p,game.reset())
assert(released)
assert.deepEqual(point(reversing()[0]),curb)
assert.equal(game.update(0).time,120)

// Back downhill, coast, countersteer and hold the handbrake. Check before
// collision resolution so even a gentle scrape fails the clean parking run.
for(const hz of [10,30,60,120]){
 let parked=play('park')
 const front={...prop('sedan'),halfWidth:.89,halfLength:2.26}
 const rear={...prop('wagon'),halfWidth:.94,halfLength:2.31}
 const dt=1/hz,steps=Math.ceil(dt*100)
 for(let i=0;i<6*hz&&!parked.done;i++){
  const t=i/hz,turn=t<1.3?-1:t<2.9?1:0
  const controls={brake:t<.6,turn,hand:t>=2.6}
  for(let j=0;j<steps;j++){
   assert.equal(physics(p,controls,g,dt/steps),null)
   assert(!contact(p,front)&&!contact(p,rear))
   game.step(dt/steps)
  }
  parked=game.update(dt)
 }
 assert.equal(impacts,0)
 assert.equal(parked.done,'win')
 assert(parked.score>800)
}

play('park')
const bay=prop('Parking bay')
const slope=Math.tan(stance(g.height,bay.x,bay.z,bay.yaw).pitch)
assert(slope>.095&&slope<.105)
const paint=scene.children[0].children.find(o=>o.name==='Parking bay'&&o.geometry.type==='PlaneGeometry')
const {width,height}=paint.geometry.parameters
assert.equal(width,2.44)
assert.equal(height,6.4)
assert(abs(dist(prop('sedan'),prop('wagon'))-2.26-2.31-height)<.001)
// The old box allowed each of these positions. Reject them independently.
for(const [side,along,deg] of [[.32,0,0],[0,1,0],[0,0,6.5]]){
 const s=sin(bay.yaw),c=cos(bay.yaw)
 Object.assign(p,{x:bay.x+c*side-s*along,z:bay.z-s*side-c*along,yaw:bay.yaw+deg*Math.PI/180})
 assert.equal(game.update(2).progress,0)
}
Object.assign(p,bay,{v:.9})
assert.equal(game.update(2).progress,0)
p.v=0
assert.equal(game.update(.6).progress,.5)
Object.assign(p,prop('sedan'))
game.update(.6)
Object.assign(p,bay,{v:3})
for(let j=0;j<100;j++){physics(p,{turn:0,gas:true},g,.01);game.step(.01)}
assert(impacts>0)
assert(dist(p,prop('sedan'))>4.55)
assert.equal(game.update(.6).progress,0)

play('move')
Object.assign(p,prop('couch'),{v:10})
game.step(.01)
assert(p.v<10)
const miss=game.update(.1)
assert.equal(miss.time,109.9) // 4 s impact, 6 s outside the gate
assert.equal(miss.checkpoint,1)
assert.equal(game.update(110).done,'loss')
Object.assign(p,game.reset())
assert.equal(game.update(0).time,120)

play('red')
Object.assign(p,prop('davis gate'))
assert.equal(game.update(5).checkpoint,0)
assert.equal(game.update(74).rival,game.update(4).rival)
assert.equal(game.update(90).done,'loss')
game.clear()
assert.equal(game.update(0),null)
assert.equal(scene.children.length,0)
assert(!g.reserved&&!g.noWalk&&!g.raceTraffic)
console.log('Challenges passed · three drivable routes, 59 trucks, 16 reversing, impacts, timing and cleanup')
