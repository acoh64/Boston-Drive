import assert from 'node:assert/strict'
import {walkLinks,walksFrom,footRoute,reserveFootways} from './index.js'
import {surveyWorld} from './survey.js'
import {trace,follow} from '../outing/route.js'
import {distance,pavement,atCar} from '../../walkSpace.js'
import {spawn} from '../../sim.js'
import {platformView,railParking} from '../../transit/tour.js'
import {gateAt} from '../../transit/doors.js'
import {venues} from '../../places/index.js'
import {pubEntry} from '../../places/guide.js'

const {abs,min,ceil}=Math
const {g,surface,intervals,obstructed}=await surveyWorld()
const places=new Map([...venues,pubEntry].map(q=>[q.id,q]))
const highway=s=>/trunk|motorway|_link/.test(s.road.t)||/Storrow|Turnpike|Soldiers Field|Expressway|Highway/i.test(s.road.n)
const keys=new Set(),visits=new Set()
let launches=0,legs=0,marked=0,crossed=0,total=0,frames=0
function checkPaint(points,{index,end,street,marked:striped},label){
 const a=points[index],b=points[end],x=(a.x+b.x)/2,z=(a.z+b.z)/2
 const length=distance(a,b),where=label+' / '+street
 assert(index>=0&&end>index&&end<points.length&&length<35,where)
 assert(street&&street.trim()===street,where)
 if(!striped){
  const h=g.nearest(x,z,s=>s.road.n===street)
  assert(h&&h.d<1.33&&h.s.w<4.1&&length<15,where+' minor crossing')
  assert(min(h.t,h.s.len-h.t)<19,where+' at intersection')
 }else if(g.cambridge(x,z)){
  // In Cambridge the crosswalks come from GIS triangles. Require white
  // stripes intersecting our walk, not just a nearby dropped curb.
  const strips=intervals(x,z,(a.z-b.z)/length,(b.x-a.x)/length,6)
    .filter(([,lo,hi])=>lo>-length/2&&hi<length/2)
  const zebra=strips.length>=2&&strips.reduce((s,[,lo,hi])=>s+hi-lo,0)>.82
  // Harvard has parallel lines on the Dunster and Holyoke mouths.
  // Check paint on both sides of the walk at several points across.
  if(!zebra){
   const dx=(b.x-a.x)/length,dz=(b.z-a.z)/length
   for(const t of [-.75,0,.75]){
    const bars=intervals(x+t*dx,z+t*dz,dx,dz,6).filter(([,l,r])=>r-l>.23)
    assert(bars.some(([,l,r])=>l> -4.5&&r<0)&&bars.some(([,l,r])=>l>0&&r<4.5),
      where+' parallel paint')
   }
  }
 }else{
  // Elsewhere use the same measured offsets passed to paintMouth.
  const h=g.nearest(x,z,s=>s.paint&&s.road.n===street)
  assert(h&&h.d<h.s.w,where+' road')
  const {s,t}=h
  assert(s.paint[0]&&abs(t-.01*s.paint[0])<1.05||
    s.paint[3]&&abs(s.len-t-.01*s.paint[3])<1.05,where+' paint')
 }
 crossed++
 if(striped)marked++
}
function carAt(link,dir,branch){
 const {station:id,gate,line,steps:[start]}=link
 const car={}
 let gateOnStreet
 if(line==='green'){
  const p=platformView(g.rail,id,dir,branch)
  assert(p,id+' platform '+dir+' '+branch)
  spawn(car,railParking(g,p))
  gateOnStreet=gateAt(start)
 }else{
  const {path,gates}=g.rapid.resolve(line),stop=path.lookup.get(id)
  assert(stop,id+' stop')
  spawn(car,gates.park(stop,dir))
  gateOnStreet=gates.door(start)
 }
 assert.equal(gateOnStreet?.id,id)
 assert.equal(gateOnStreet?.key,gate)
 assert(!gateOnStreet.dir||gateOnStreet.dir===dir)
 assert(g.inBounds(car.x,car.z)&&Number.isFinite(car.yaw))
 return car
}
// E uses the closest available activity. Two overlapping radii must not
// send the player through a different door when guidance stops.
function checkDoor(p,place,code){
 let closest=null,d=20
 for(const a of g.activities){
  const dist=distance(p,a)
  if(dist<d&&dist<a.r&&(!a.available||a.available(p))){closest=a;d=dist}
 }
 if(place==='pub'){
  assert(!closest&&distance(p,pubEntry.entrance)<2.56,code+' pub entry')
 }else assert.equal(closest?.place?.id,place,code+' entry')
}
// Run the same guided substeps as walking.js through the actual static
// scene, at deliberately low frame rates. Every curb needs a fresh press.
function walkSlowFrames({place,steps:points,crossings},car,code,hz,speed){
 const path=trace({points,crossings}),guide=follow(path)
 const p=g.onFoot={...points[0]}
 let curbs=0
 const limit=ceil(path.length*hz/speed)+points.length*3+crossings.length*2
 for(let tick=0;tick<=limit;tick++){
  const move=guide.steer(p,true,false)
  frames++
  if(move.end){
   assert(distance(p,points.at(-1))<.075,code+' finish')
   assert.equal(curbs,crossings.length,code+' curb pauses')
   checkDoor(p,place,code)
   g.onFoot=null
   return
  }
  if(move.message){
   assert(guide.curb&&distance(p,points[crossings[curbs].index])<.12,code+' curb')
   guide.steer(p,false,false)
   curbs++
   continue
  }
  const travel=min(speed/hz,move.distance),n=Math.max(1,ceil(travel/.048))
  const dx=-Math.sin(move.heading)*travel/n,dz=-Math.cos(move.heading)*travel/n
  for(let j=0;j<n;j++){
   if(!pavement(g,car,p.x+dx,p.z+dz))assert.fail(code+' blocked at '+hz+' Hz near '+p.x+', '+p.z)
   p.x+=dx;p.z+=dz
   g.walkLevel(p)
  }
 }
 assert.fail(code+' stalled at '+hz+' Hz')
}
for(const link of walkLinks){
 const {station,line,place,gate,dir,steps:points,crossings,door}=link
 const code=[line,station,gate,dir,place].join('/')
 assert(!keys.has(code),code);keys.add(code);visits.add(place)
 assert(walksFrom(station,line,dir).includes(link))
 if(dir)assert(!walksFrom(station,line,-dir).includes(link))
 const q=places.get(place),target=door?q?.extraDoors?.[door-1]:q
 assert(target,code)
 assert(distance(points.at(-1),target.entrance)<(place==='pub'?2.56:target.r||q.radius||3.24)-.055,code+' E prompt')
 assert(points.length>1)
 let cars=[]
 const branches=line==='green'&&!link.branch?
  g.rail.locations.get(station).lines.map(r=>r.line):[link.branch]
 for(const d of dir?[dir]:[-1,1])for(const branch of branches){
  const car=carAt(link,d,branch)
  const route=footRoute(g,car,link)
  assert(route,code+' blocked '+d+' '+branch)
  assert.deepEqual(route.points,points)
  assert.deepEqual(route.goal,points.at(-1))
  assert.equal(route.metres,link.metres)
  assert(Number.isFinite(route.start.yaw)&&distance(route.start,points[0])===0)
  if(!cars.some(c=>distance(c,car)<.001))cars.push(car)
  launches++
 }
 for(const c of crossings)checkPaint(points,c,code)
 const p=g.onFoot={...points[0]},car=cars[0]
 let length=0,y=g.walkY(p)
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],len=distance(a,b),n=ceil(len/.036)
  const crossing=crossings.find(c=>i>c.index&&i<=c.end)
  assert(len>.12&&Number.isFinite(len),code+' point '+i)
  length+=len;legs++
  let road=0
  for(let j=0;j<=n;j++){
   const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
   const fail=why=>assert.fail(code+' #'+i+' '+why+' at '+x.toFixed(2)+', '+z.toFixed(2))
   // Match walking.js. It tests X then Z separately, even at corners.
   if(!pavement(g,car,x,p.z)||!pavement(g,car,x,z))fail('walker blocked')
   p.x=x;p.z=z;g.walkLevel(p)
   const h=g.walkY(p)
   if(p.deck||!Number.isFinite(h)||abs(y-h)>.126)fail('level change')
   y=h
   if(obstructed(x,z,.347))fail('furniture, water or parked car')
   for(const c of cars)if(atCar(x,z,c,.425))fail('Highlander')
   if(g.onRailBed(x,z,.38)||g.rail.noWalk(x,z))fail('tracks')
   const major=g.nearest(x,z,highway)
   if(major&&major.d<major.s.w+.41)fail('highway')
   const cam=g.cambridge(x,z)?surface(x,z):0
   if(cam===5)fail('planting')
   if(cam===1||g.surfaceRoad(x,z)){
    if(!crossing||!j||j===n)fail('unannounced roadway')
    road+=len/n
   }
  }
  if(crossing)assert(road>1.8,code+' empty crossing')
 }
 g.onFoot=null
 assert.equal(Math.round(length),link.metres)
 total+=length
 walkSlowFrames(link,car,code,12,5.22)
 walkSlowFrames(link,car,code,7,2.28)
}
// Dorchester would require crossing the I-93 ramps on the same plane.
assert.deepEqual(visits,new Set([...places.keys()].filter(id=>id!=='dot')))
assert(!walksFrom('unknown').length)
const sample=walksFrom('cntsq','red',1).find(p=>p.place==='manray')
const testCar=carAt(sample,1),original=footRoute(g,testCar,sample)
assert(footRoute(g,testCar,sample,original.start))
assert.equal(footRoute(g,testCar,sample,original.goal),null)
assert.equal(footRoute(g,{...testCar,...sample.steps[1]},sample),null)
g.trafficNear=()=>true
assert.equal(footRoute(g,testCar,sample),null)
delete g.trafficNear
assert.equal(footRoute(g,testCar,null),null)
const fittings=g.streetProps.rows.filter(p=>p.x< -1800&&p.x> -1950&&p.z>630&&p.z<758)
const coords=fittings.map(p=>[p.x,p.z])
reserveFootways(g)
assert.deepEqual(fittings.map(p=>[p.x,p.z]),coords,'fixture relocation is idempotent')
const moved=[['hydrant',-1932.48,736.79],['sign',-1930.88,734.75],['sign',-1896.09,689.89]]
for(const [name,x,z]of moved){
 const p=fittings.find(q=>q.x===x&&q.z===z)
 assert.equal(p?.def.name,name)
 assert(g.streetProps.enabled(p))
 assert(!g.surfaceRoad(p.x,p.z))
 assert([...g.streetProps.grid.within(p.x,p.z,.001)].includes(p),'fixture stays indexed')
}
console.log('Public walks · '+visits.size+' places · '+walkLinks.length+' links · '+launches+' launches · '+
 Math.round(total)+' m · '+legs+' legs · '+marked+'/'+crossed+' painted crossings · '+frames+' guided frames at 7 / 12 Hz')
