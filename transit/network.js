import {course} from '../course.js'
import {greenPoint,greenY,greenStart,track} from '../greenRoute.js'
import {profile} from '../decks.js'
import {clamp} from '../roads.js'
import {aperture,roofOpenings} from '../storrowTunnel.js'
import {branches} from './survey.js'
import {timetable} from './service.js'

const {abs,min,max,floor,sqrt,atan2,hypot}=Math
const ease=v=>(v=clamp(v,0,1),v*v*(3-2*v))
// Rail-head elevations, in game metres. Fixed vertical clearances where
// the Highland branch and GLX run through cuts or above a city street.
const grades={
 D:[[0,-3.49],[142,-2.54,.002],[178,-2.49],[264,-.69,.023],[395,1.83],[563,1.65],[747,1.8],[817,1.46,-.013],[910,-1.18],[953,-1.14],[1090,1.4,.016],[1220,2.51]],
 U:[[0,5.232,-.011],[98,3.92,-.017],[265,-1.73,-.022],[367,-3.39],[455,-3.24,.003],[532,.77,.058],[653,8.97,.016],[718,9.18],[930,3.43,-.007],[1080,2.91],[1240,2.91]],
 M:[[0,5.232,-.011],[105,4.97],[347,5.55],[541,6.36,.011],[752,10.88,.01],[855,11.61,.005],[977,11.84],[1066,9.43,-.039],[1221,3.1],[1407,5.51,.006],[1687,7.12,.003],[1817,7.48],[2066,7.71],[2364,7.79],[2552,8.22],[2921,6.57],[3185,5.49],[3423,5.55],[3736,4.49],[3910,4.64,.004],[4118,10.57,.041],[4225,14.32,.015],[4278,14.45],[4486,9.61,-.021],[4697,7.25],[4799,7.04],[4973,8.19],[5121,8.39]]
}
const overpasses={
 D:[[162,14],[928,11]],U:[[422,32]],
 M:[[1231,11],[1421,32],[1713,9],[1885,12],[2125,11],[2407,10],[2548,10],[2996,10],[3503,11],[3791,14],[4791,15]]
}
function alignment(key,g){
 const spec=branches[key],path=course(spec.points),{length}=path
 const north=key==='U'||key==='M',median='BCE'.includes(key)
 const terminal=north?spec.stops.at(-1)[2]:Infinity
 function sample(d,l=0,s=2.9){
  if(!north||d>=0)return path.sample(d,l,s)
  const p=greenPoint(greenStart-d,-l,s)
  return {...p,dx:-p.dx,dz:-p.dz,yaw:atan2(p.dx,p.dz),d}
 }
 function spacing(d){
  if(!north)return key==='D'?1.946:1.759
  if(d<0)return track(greenStart-d)
  let split=0
  for(const [, ,u] of spec.stops)split=max(split,ease((99-abs(d-u))/58))
  return 1.935+2.726*split
 }
 function offset(d,dir){
  if(north&&dir<0&&d>terminal-176)return spacing(d)*(2*ease((d-terminal+176)/62)-1)
  return spacing(d)*dir
 }
 const ground=(d,l=0)=>{
  const p=sample(d,l)
  return g.height(p.x,p.z)
 }
 function y(d){
  if(north&&d<0)return greenY(greenStart-d)
  if(!median)return profile(grades[key],d)
  // The three street-running reservations emerge from their subway
  // portals on a ramp, then follow the existing streets and hills.
  const ramp=key==='E'?147:106
  const grade=key==='B'?6.46*min(ease((d-936)/78),ease((1165-d)/104)):0
  return ground(d)+.184+grade-6.85*(1-ease((d+18)/(ramp+18)))
 }
 function pose(d,dir,len){
  const u=d-len/2,v=d+len/2
  const a=sample(u,offset(u,dir)),b=sample(v,offset(v,dir))
  const A=y(u),B=y(v)
  return {x:(a.x+b.x)/2,y:(A+B)/2,z:(a.z+b.z)/2,
   angle:atan2((b.z-a.z)*dir,(b.x-a.x)*dir),
   pitch:atan2((B-A)*dir,hypot(b.x-a.x,b.z-a.z))}
 }
 const crossing=(d,r=0)=>spec.crossings.some(([c,w])=>abs(d-c)<w+1.7+r)
 const bridge=(d,r=0)=>overpasses[key]?.some(([c,w])=>abs(d-c)<w+r)
 const trench=d=>!median||d<(key==='E'?150:110)
 const width=d=>spacing(d)+(median?1.78:north?2.71:4.56)
 const r={...spec,...path,key,north,median,pose,y,ground,sample,spacing,offset,terminal,
  crossing,bridge,trench,width,overpasses:overpasses[key]||[]}
 return r
}

const cell=(x,z)=>floor(x/48)*10000+floor(z/48)
function reservation(g,routes){
 const cells=new Map()
 const cuts=[]
 function add(item){
  for(let x=floor((item.l-15)/48);x<=floor((item.r+15)/48);x++){
   for(let z=floor((item.t-15)/48);z<=floor((item.b+15)/48);z++){
    const k=10000*x+z
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push(item)
   }
  }
 }
 for(const r of routes){
  for(let d=0;d<r.length;d+=48){
   const end=min(d+48,r.length),a=r.sample(d),b=r.sample(end)
   add({l:min(a.x,b.x),r:max(a.x,b.x),t:min(a.z,b.z),b:max(a.z,b.z),from:d,to:end,route:r})
  }
  if(!g.height)continue
  for(let d=0;d<r.length&&r.trench(d);d+=192){
   const spans=[]
   const limit=min(r.length,d+192)
   for(let j=d;j<limit&&r.trench(j);j+=6){
    const u=max(0,j-.035),v=min(r.length,j+6.035)
    if(r.y(j+3)>r.ground(j+3)+1.6)continue
    const w=r.width(u),W=r.width(v)
    spans.push(aperture([r.sample(u,-w),r.sample(v,-W),r.sample(v,W),r.sample(u,w)]))
   }
   if(!spans.length)continue
   const cut=roofOpenings(spans)
   cuts.push({l:min(...spans.map(s=>s.l)),t:min(...spans.map(s=>s.t)),r:max(...spans.map(s=>s.r)),b:max(...spans.map(s=>s.b)),
    cut:(bin,id)=>['lawn','stone','grass','walk'].includes(id)?cut(bin,id):bin.idx})
  }
 }
 g.railCuts=cuts
 function near(x,z,maxDistance=11){
  const rows=cells.get(cell(x,z))
  if(!rows)return
  let best
  for(const q of rows){
   if(x<q.l-maxDistance||x>q.r+maxDistance||z<q.t-maxDistance||z>q.b+maxDistance)continue
   const p=q.route.project(x,z,q.from,q.to)
   if(p&&p.distance<maxDistance&&(!best||p.distance<best.distance))best={...p,route:q.route}
  }
  return best
 }
 function clear(x,z,r=0){
  const a=near(x,z,12)
  if(!a)return false
  const {route,d,distance}=a
  const station=route.stops.some(([, ,u,v])=>abs(d-(a.side<0?v:u))<32+r)
  return distance<(station?max(route.width(d),6.1):route.width(d))+r
 }
 return {near,clear}
}

// The map includes outlines of the old shelters and stair roofs. Remove
// their generic extruded boxes before the collision index is created.
export function replaceShelters(data,blocks){
 const removed=new Set([17115,17240,17254,49192,49208,67601,67638,67644,67699,71071])
 for(const id of removed)data.buildings[id].retired=true
 // These four shells are rebuilt at street level. Keep the solid walls
 // at Park Street and Government Center, but walk under the bus canopy.
 for(const id of [66575,66576,60010,61260])removed.add(id)
 data.buildings[61260].footprints=[
  [[-1722.64,572.28],[-1682.61,571.69],[-1682.61,571.27],[-1722.64,571.86]],
  [[-1706.55,569.93],[-1688.95,569.59],[-1689.02,566.56],[-1706.63,566.89]]
 ]
 for(const b of blocks){
  if(!b.rows.some(row=>removed.has(row.id)))continue
  b.rows=b.rows.filter(row=>{
   if(!removed.has(row.id))return true
   b.nv-=row.nv;b.facets-=row.nf
   return false
  })
 }
}

export function railway(g){
 const routes=Object.keys(branches).map(key=>alignment(key,g))
 const {near,clear}=reservation(g,routes)
 const run=timetable(routes),locations=new Map()
 function add(route,id,name){
  const place=locations.get(id)||{route,id,name,lines:[]}
  place.lines.push(route);locations.set(id,place)
 }
 for(const r of routes)for(const [id,name] of r.stops)add(r,id,name)
 for(const [id,name] of [['spmnl','Science Park/West End'],['lech','Lechmere']]){
  for(const r of routes.slice(-2).reverse())add(r,id,name)
 }
 for(const r of [run.paths[2],run.paths[3],run.paths[0],run.paths[1]]){
  for(const [id,name] of r.stops)add(r,id,name)
 }
 let clock=102.352,trains=[],nearby=[]
 function advance(dt,x,z){
  clock+=dt
  trains=[]
  run.trains(clock,trains,!!rail.watch)
  rail.watch?.game?.dispatch(dt,trains,clock)
  nearby=trains.filter(a=>a.d>0&&a.route.median&&(a.x-x)**2+(a.z-z)**2<335**2)
  return trains
 }
 function focus(id,side=1,line){
  const p=locations.get(id)
  if(!p)return
  const route=line?p.lines.find(r=>r.line===line):p.route
  if(!route)return
  const visit=route.service.visits.find(v=>v.id===id&&v.dir===side)
  clock=visit.time-4.15
  return {...p,route,d:visit.d,side}
 }
 function occupied(p,margin=0,seconds=0,atSide=null){
  for(const train of nearby){
   if(train.route!==p.route||atSide!=null&&abs(p.side-p.route.offset(p.d,train.dir))>=1.36+atSide)continue
   const gap=(p.d-train.d)*train.dir
   if(gap>=-23-margin&&gap<23+margin+train.speed*seconds)return train
  }
 }
 function blocks(x,z,r){
  const p=near(x,z,9)
  if(!p)return false
  const {route,d,distance}=p
  if(route.crossing(d,r)){
   return !!occupied(p,r,0,r)
  }
  if(route.bridge(d,2)||abs(route.y(d)-g.height(x,z))>4&&g.onRoad(x,z,2))return false
  if(route.median&&route.stops.some(([, ,u,v])=>abs(d-(p.side>0?u:v))<27))return distance<5.214+r
  return distance<route.width(d)+r-.33
 }
 const before=g.clearFixture
 g.clearFixture=(x,z)=>clear(x,z,.3)||before?.(x,z)
 const old=g.deckWall
 g.deckWall=(x,z,r,deck)=>!deck&&blocks(x,z,r)?true:old?.(x,z,r,deck)
 // Only cross traffic yields. Vehicles on the parallel carriageways
 // and on bridges keep moving normally, including during station dwell.
 function limit(c){
  if(!nearby.length)return Infinity
  const ahead=clamp(4+c.speed*1.75,6,26)
  const p=near(c.x+c.fx*ahead,c.z+c.fz*ahead)
  if(!p||!p.route.median||abs(p.dx*c.fx+p.dz*c.fz)>.82||!p.route.crossing(p.d,6))return Infinity
  if(!occupied(p,2,2.9))return Infinity
  const angle=c.fz*p.dx-c.fx*p.dz
  const remaining=ahead-p.side/angle
  if(remaining<2.6)return Infinity
  return sqrt(max(0,(remaining-8.5)*7.1))
 }
 function noWalk(x,z){
  const p=near(x,z,9)
  if(!p)return false
  const {route,d}=p
  if(route.bridge(d,2)||abs(route.y(d)-g.height(x,z))>4&&g.onRoad(x,z,2))return false
  if(route.crossing(d))return !!occupied(p,2,3.4)
  return clear(x,z,.46)
 }
 const rail={routes,paths:run.paths,locations,near,clear,blocks,noWalk,limit,advance,focus,get trains(){return trains},get clock(){return clock}}
 return rail
}
