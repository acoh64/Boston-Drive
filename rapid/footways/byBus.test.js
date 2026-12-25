import assert from 'node:assert/strict'
import {busPaths} from './byBus.js'
import {footRoute,walkLinks} from './index.js'
import {surveyWorld} from './survey.js'
import {follow,trace} from '../outing/route.js'
import {atCar,distance,pavement} from '../../walkSpace.js'
import {roadside} from '../../traffic/ride.js'
import {occupies} from '../../streets/placements.js'
import {spawn} from '../../sim.js'
import {venues} from '../../places/index.js'

const {abs,ceil,max,min,sin,cos}=Math
const {g,surface,intervals,obstructed}=await surveyWorld()
const highway=s=>/trunk|motorway|_link/.test(s.road.t)||/Storrow|Turnpike|Soldiers Field|Expressway|Highway/i.test(s.road.n)
const seen=new Set(),served=new Set()
let metres=0,curbs=0,arrivals=0,starts=0,frames=0
g.player={x:0,z:0,yaw:0}
function paint(a,b,street,code){
 const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5,L=distance(a,b)
 assert(L<35)
 if(g.cambridge(x,z)){
  const bars=intervals(x,z,(a.z-b.z)/L,(b.x-a.x)/L,6).filter(([,l,r])=>l> -L/2&&r<L/2)
  assert(bars.length>=2&&bars.reduce((s,[,l,r])=>s+r-l,0)>.82,code+' paint '+street)
 }else{
  const h=g.nearest(x,z,s=>s.paint&&s.road.n===street)
  assert(h&&h.d<h.s.w,code+' road '+street)
  const {s,t}=h
  assert(s.paint[0]&&abs(t-.01*s.paint[0])<1.05||
   s.paint[3]&&abs(s.len-t-.01*s.paint[3])<1.05,code+' paint '+street)
 }
}
function guideToDoor(link,car,hz){
 const {steps:points,place,crossings}=link
 const path=trace({points,crossings}),guide=follow(path),p=g.onFoot={...points[0]}
 const speed=hz===12?5.22:2.28
 let checks=0
 for(let i=0;i<=ceil(path.length*hz/speed)+3*points.length+2*crossings.length;i++){
  const move=guide.steer(p,true,false)
  frames++
  if(move.message){
   assert(guide.curb&&distance(p,points[crossings[checks].index])<.12)
   guide.steer(p,false,false)
   checks++
   continue
  }
  if(move.end){
   assert.equal(checks,crossings.length)
   assert(distance(p,points.at(-1))<.075)
   // Check the same nearest available activity E would choose.
   const near=g.activities.filter(a=>distance(a,p)<a.r&&(!a.available||a.available(p)))
   near.sort((a,b)=>distance(a,p)-distance(b,p))
   assert.equal(near[0]?.place?.id,place)
   g.onFoot=null
   return
  }
  const d=min(speed/hz,move.distance),n=max(1,ceil(d/.048))
  const dx=-sin(move.heading)*d/n,dz=-cos(move.heading)*d/n
  for(let j=0;j<n;j++){
   if(!pavement(g,car,p.x+dx,p.z+dz))assert.fail(place+' blocked at '+hz+' Hz')
   p.x+=dx;p.z+=dz;g.walkLevel(p)
  }
 }
 assert.fail(place+' stalled at '+hz+' Hz')
}

for(const link of busPaths){
 const {place,stop,steps:p,crossings}=link
 const code=stop+' / '+place
 assert(!seen.has(code),code);seen.add(code)
 const flag=g.transit.stops.find(s=>s.id===stop)
 const dest=venues.find(v=>v.id===place)
 assert(flag&&distance(flag,p[0])<4,code+' flag')
 assert(dest&&distance(dest.entrance,p.at(-1))<(dest.radius||3.24)-.055,code+' door')
 const buses=[],cars=[]
 // Test every relation stopping here and the Highlander's parking space
 // for both the direct walk and every earlier boarding stop. Leave the
 // arrivals parked at the flag.
 for(const visit of flag.lines.filter(v=>v.index>0)){
  const {line}=visit,bus=g.transit.create(line,visit.d-1)
  g.transit.jump(bus,visit)
  assert.equal(bus.atStop,visit)
  served.add(line.ref);buses.push(bus);arrivals++
  for(const q of line.visits.slice(0,visit.index+1)){
   const {hit,reverse}=roadside(g,q),car={}
   spawn(car,hit,reverse)
   assert(Number.isFinite(car.yaw)&&g.inBounds(car.x,car.z))
   if(!cars.some(c=>distance(c,car)<.001&&abs(c.yaw-car.yaw)<.001))cars.push(car)
   if(q!==visit)starts++
  }
 }
 assert(cars.length,code+' inbound bus')
 g.trafficNear=(x,z,margin)=>buses.some(bus=>occupies(bus,x,z,margin))
 for(const car of cars){
  const route=footRoute(g,car,link)
  assert(route,code+' route blocked')
  assert.deepEqual(route.points,p)
 }
 const walker=g.onFoot={...p[0]}
 let y=g.walkY(walker),count=0
 for(let i=1;i<p.length;i++){
  const a=p[i-1],b=p[i],L=distance(a,b),n=ceil(L/.036)
  assert(L>.12&&Number.isFinite(L),code+' leg '+i)
  metres+=L
  const c=crossings.find(t=>t.index===i-1)
  if(c){
   assert(c.marked&&c.end===i&&c.street)
   paint(a,b,c.street,code)
   count++;curbs++
  }
  let street=0
  for(let j=0;j<=n;j++){
   const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
   const fail=why=>assert.fail(code+' #'+i+' '+why+' at '+x.toFixed(2)+', '+z.toFixed(2))
   if(!pavement(g,cars[0],x,walker.z)||!pavement(g,cars[0],x,z))fail('walker blocked')
   walker.x=x;walker.z=z;g.walkLevel(walker)
   const h=g.walkY(walker)
   if(walker.deck||!Number.isFinite(h)||abs(h-y)>.126)fail('level')
   y=h
   if(obstructed(x,z,.347)||g.trafficNear(x,z,.376))fail('vehicle, furniture or water')
   if(cars.some(q=>atCar(x,z,q,.425)))fail('Highlander')
   if(g.onRailBed(x,z,.38)||g.rail.noWalk(x,z))fail('tracks')
   const major=g.nearest(x,z,highway)
   if(major&&major.d<major.s.w+.41)fail('highway')
   const cam=g.cambridge(x,z)?surface(x,z):0
   if(cam===5)fail('planting')
   if(cam===1||g.surfaceRoad(x,z)){
    if(!c||j===0||j===n)fail('roadway')
    street+=L/n
   }
  }
  if(c)assert(street>1.8,code+' empty crosswalk')
 }
 assert.equal(count,crossings.length)
 for(const hz of [7,12])guideToDoor(link,cars[0],hz)
 delete g.trafficNear
}
assert(!walkLinks.some(l=>l.place==='dot'))
assert(busPaths.some(l=>l.place==='dot'&&l.stop===1399779821&&!l.crossings.length))
assert(busPaths.some(l=>l.place==='dot'&&l.stop===1399776914))
for(const line of ['8','16','17','41','1','47','57'])assert(served.has(line))
console.log('Bus walks · '+seen.size+' links · '+arrivals+' arrivals · '+starts+' upstream pickups · '+
 Math.round(metres)+' m · '+curbs+' painted crossings · '+frames+' guided frames')
