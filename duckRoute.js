import {physics,angle,haul} from './sim.js'
import {clamp} from './roads.js'
import {course} from './course.js'
import {craigie as lock,launchAxis as ramp} from './northPoint.js'
import {afloat,advance,raceCourse,raceState,progressRace,marker,bearing,mix,smooth,KNOTS} from './waterPhysics.js'
import {longPiers} from './longfellow.js'

const {sin,cos,hypot,abs,sign,round,max,min,exp,PI}=Math
export const duckSize={halfWidth:1.303,halfLength:5.82,wheelbase:5.424,track:2.179,radius:.524,mass:10.7,lights:[.849,1.749,5.937,.953,1.352,5.509],clearance:3.793,thrust:3.845,limit:23}
const tourTime=345
const mileposts=new Set(['Museum Way','Education Street','Splashdown','Zakim Bridge','Craigie Bridge','Science Park','Longfellow Bridge','Community Boating'])
export function duckCourse(g){
 const {origin:start,entry,pickup}=g.north
 const trail=[start],rows=[]
 function add(p,name,w=6.2){
  trail.push(p)
  if(name)rows.push([p.x??p[0],p.z??p[1],name,w])
 }
 for(let d=171;d>=7;d-=4)add(pickup.sample(d),d===91?'Science Park':null,4.92)
 add(pickup.sample(.5))
 add([236.7,-1636.486],'Turn right ahead',6.38)
 add([229.884,-1643.903])
 add([227.8,-1648.561]);add([229.256,-1654.453])
 add([260.014,-1698.129],'Museum Way',5.851)
 add([287.4,-1737.5],'Right at Education',5.902)
 add([295.739,-1749.454]);add([299.816,-1751.222])
 add([304.138,-1751.026])
 add([333.08,-1731.062],'Education Street',6.024)
 add([348.4,-1720.376]);add([353.184,-1718.988]);add([358.1,-1719.13]);add([364.452,-1720.955])
 add([432.886,-1757.287],'North Point Park',6.755)
 add([528.361,-1809.489],'Straight to launch',6.815)
 for(const p of entry.points.slice(1,-2))add(p,p===entry.points[2]?'Bend right':p===entry.points[7]?'Stay on the ramp':null,5.096)
 add(ramp.point(-10),'Line up straight',4.482)
 const landCount=rows.length
 add(ramp.point(0))
 add(ramp.point(16),'Splashdown',4.146)
 add(ramp.point(35))
 add(ramp.point(47),'Hard right ahead',6.262)
 add([716,-1690]);add([715.12,-1681.85]);add([709.72,-1673.686])
 add([685.386,-1652.32],'Zakim Bridge',21.12)
 add([589,-1577.432],'Lower Basin',22.65)
 add(lock.point(-.55,-71),'Aim for the lock',11.911)
 add(lock.point(-.55,-39),'Craigie Bridge',5.421)
 add(lock.point(-.55,62),'Old lock',5.089)
 add(lock.point(-.55,155),'Museum of Science',6.782)
 add([313.673,-1254.866],'Lechmere Canal',26.86)
 add([152,-1129],'Charlesbank',35.5)
 add([17.941,-986.57],'Salt and pepper',38.738)
 add([-29.064,-887.747],'Longfellow Bridge',25.843)
 add([-34.275,-835.834])
 add([-30.175,-780.97],'Charles Circle',29.72)
 add([40.974,-669.134],'Community Boating',20.363)
 const path=course(trail)
 const race=raceCourse(start,rows,6)
 for(const q of race.gates){
  const d=path.project(q.x,q.z).d
  const at=path.sample(d,0,9)
  Object.assign(q,{u:at.dx,v:at.dz,yaw:at.yaw,station:d,land:q.index<landCount,quack:mileposts.has(q.name)})
 }
 return {...race,path,landCount,waterAt:path.project(ramp.x,ramp.z).d}
}
const pass=(x,z)=>abs(ramp.side(x,z))<3.488&&abs(ramp.dist(x,z))<10.4
const alongside=(x,z)=>{
 const d=ramp.dist(x,z)
 return d> -12&&d<12&&abs(ramp.side(x,z))<5.1
}
export function duckHull(g){
 const [L,H,U]=g.bridges
 const piles=[4,...Array.from({length:23},(_,i)=>29.036+24.485*i)]
 function clear(x,z,r){
  if(alongside(x,z)&&ramp.dist(x,z)<6.45)return abs(ramp.side(x,z))>4.612-r?'Ramp edge':null
  if(!g.water.contains(x,z))return 'Shore'
  if(g.moorings.hit(x,z,r))return 'Mooring'
  if(z< -1111){
   const v=lock.side(x,z),d=lock.dist(x,z)
   if(v<152&&v> -46&&abs(d)<45&&abs(d+.524)>6.712-r)return 'Lock wall'
   // The rail crossing at North Station marks the edge of this basin.
   if(x>839-z*.095-r||x>742&&z< -1751||z< -1840)return 'Rail crossing'
  }
  if(abs(L.side(x,z))<20.6+r){
   const d=L.dist(x,z)
   for(const v of longPiers)if(abs(d-v)<(v===2.66||v===-70.82?11.8:9.2)+r)return 'Bridge pier'
  }
  if(abs(H.side(x,z))<16.4+r){
   const d=H.dist(x,z)
   for(const v of piles)if(abs(d-v)<3+r)return 'Bridge pier'
  }
  if(U.side(x,z)>-42-r)return 'Railway bridge'
  return null
 }
 return (x,z,a)=>{
  const f=sin(a),h=cos(a)
  for(const d of [0,4.664,-4.694,2.33,-2.33]){
   const X=x-f*d,Z=z-h*d
   const hit=clear(X,Z,1.26)
   if(hit)return hit
   for(const w of [-1.21,1.21])if(clear(X+w*h,Z-w*f,.11))return 'Shore'
  }
 }
}
// Set down the bow before the stern. Once the water supports the
// hull, rpm and speed decouple and the rudder takes over from the tires.
export function immersion(p){
 const d=ramp.dist(p.x,p.z)
 if(abs(d)>23||abs(ramp.side(p.x,p.z))>9)return null
 return smooth(-5.331,5.658,d)
}
function advice(p,s){
 const q=s.race.gates[s.checkpoint]
 if(!q||s.cruise)return null
 const p0=marker(p,q),route=s.race.path
 const near=route.project(p.x,p.z,max(0,q.station-q.d-40),q.station)
 let d=p0.distance
 const along=max(0,q.station-near.d)
 const lost=near.distance>21
 const off=abs(p0.side)>q.w*.87
 const back=p0.d>0&&off
 const cut=s.water?clamp(abs(p.v)*2.762,10.363,29.441):clamp(abs(p.v)*1.027,9.841,23.912)
 const k=back?q.station-7:min(q.station+(off?0:cut*.455),near.d+cut)
 const target=route.sample(k)
 const aim=bearing(p,target),delta=angle(aim-p.yaw)
 if(along>d&&!lost)d=along
 const quack=q.quack&&p0.distance<(s.water?42:35)&&!s.cheers.has(q.index)
 let hint=abs(delta)<.085?'Straight':(abs(delta)<.411?'Tap ':'Turn ')+(delta>0?'A':'D')
 if(p.v<.22)hint=s.water?'W · Propeller':'W · Accelerate'
 if(q.name==='Hard right ahead'&&d<19)hint='Hold D at the flags'
 if(!s.water&&p.v>11&&d<27&&abs(angle(route.sample(q.station+23).yaw-p.yaw))>.45)hint='Brake before turn'
 if(quack)hint='H · Quack!'
 if(lost||back)hint='Q · Recover'
 if(s.bump>.25)hint='S · Back up   Q · Recover'
 return {q,aim,delta,d,quack,hint,lost}
}
function afloatStep(p,s,controls,dt,wall){
 const {gas,brake,turn,hand}=controls
 const throttle=hand?0:brake?-1:gas?1:0
 p.steering=mix(p.steering,turn,1-exp(-dt*6.18))
 p.steer=p.steering*.355
 const boost=s.cheer+.093<s.elapsed&&s.cheer+8>s.elapsed
 const v=throttle>0?(boost?8.08:6.579):throttle<0?-3.58:0
 const response=hand?1.665:throttle*p.v<0?1.07:throttle?.623:.249
 p.v=mix(p.v,v*(1-abs(p.steering)*.215),1-exp(-dt*response))
 const steer=(sign(p.v)||sign(throttle)||1)*(.097+min(.539,abs(p.v)*.116))*p.steering
 p.yawSpeed=mix(p.yawSpeed,steer,1-exp(-dt*5.951))
 p.slip=mix(p.slip,.34*p.v*p.yawSpeed,1-exp(-dt*3.429))
 p.roll=mix(p.roll,.01*sin(s.elapsed*2.046)-.028*p.v*p.yawSpeed,1-exp(-dt*4.938))
 p.pitch=mix(p.pitch,.00866*sin(s.elapsed*1.852)+.003*p.v,1-exp(-dt*2.741))
 p.brake=!!(brake||hand)
 p.wheel+=p.v*(1-s.wet)*dt/duckSize.radius
 advance(p,s,wall,.237,dt)
}

export function duckRun(g){
 const race=duckCourse(g),wall=duckHull(g)
 const s={...raceState(race,tourTime),water:false,wet:0,cheer:-10,lastCall:-10,cheers:new Set(),
  resets:0,transition:-10,id:'duck',ramp:false,high:0}
 function launch(p){
  afloat(p);haul(p,{...duckSize,pass:(x,z)=>!g.under&&!g.over&&pass(x,z)})
  Object.assign(p,race.start,{wheel:0})
  g.locateDeck(p,g.nearest(p.x,p.z,r=>r.road.n==='Science Park',true))
  s.advice=advice(p,s)
 }
 function quack(){
  if(s.elapsed-s.lastCall<.68)return
  s.lastCall=s.elapsed
  if(!s.advice?.quack||s.cruise||s.done)return false
  s.cheer=s.elapsed
  s.cheers.add(s.checkpoint)
  s.limit+=4;s.remaining+=4
  s.advice.quack=false
  return true
 }
 function recover(p,station){
  if(s.done||station==null&&s.elapsed-(s.recovery??-1) < .846)return
  const q=race.gates[s.checkpoint]
  const path=race.path
  const near=path.project(p.x,p.z)
  const last=race.gates[s.checkpoint-1]
  // Never jump to a marker that has not been passed. In free cruise
  // return to the mouth of the slip or the boarding lane on dry land.
  const d=s.cruise?(station??(s.water?race.waterAt+21:0)):clamp(near.d,max(0,(last?.station||0)-6),q.station-18)
  const at=path.sample(d,0,7.1)
  if(d>race.waterAt-29&&d<race.waterAt+41){
   [at.x,at.z]=ramp.point(d-race.waterAt)
   at.yaw=Math.atan2(-ramp.u,-ramp.v)
  }
  afloat(p);Object.assign(p,{x:at.x,z:at.z,yaw:at.yaw})
  p.wheel=0
  s.water=d>=race.waterAt
  s.wet=immersion(p)??Number(s.water)
  g.over=g.under=null;g.driveHeight=g.height
  g.tubeVisibility?.();g.weather?.invalidate()
  if(!s.water)g.driveLevel(p)
  s.recovery=s.elapsed
  if(!s.cruise){
   s.prev=marker(p,q)
   s.resets++
   s.limit-=4;s.remaining=max(0,s.limit-s.elapsed)
  }
  s.bump=0;s.advice=advice(p,s)
 }
 function step(p,c,dt){
  if(s.done||dt<=0)return
  if(s.water)afloatStep(p,s,c,dt,wall)
  else{
   const speed=abs(p.v)
   const hit=physics(p,c,g,dt)
   s.bump=max(0,s.bump-dt)
   if(hit&&!s.bump){s.collisions++;s.bump=1.825;s.impact=speed;s.hit='Road'}
  }
  const wet=g.under||g.over?null:immersion(p)
  s.ramp=wet!=null;s.wet=wet??Number(s.water)
  if(s.ramp&&(!s.water&&s.wet>.419||s.water&&s.wet<.334)){
   s.water=!s.water
   s.transition=s.elapsed
   p.spin=p.slip=p.delay=0
   p.v=clamp(p.v,-4.147,s.water?9.672:5.213)
   if(!s.water)g.driveLevel(p)
  }
  s.high=max(s.high,abs(p.v))
  progressRace(s,p,dt)
  s.advice=advice(p,s)
 }
 function info(){
  const q=s.advice?.q,cheers=s.cheers.size
  const rating=max(0,1200-65*s.collisions-s.resets*42+cheers*220)
  const score=round(rating+s.remaining*7)
  const count=cheers+' / '+mileposts.size+' quacks'
  const speed=s.water?(abs(g.player.v)*KNOTS).toFixed(1)+' kn':'Road mode'
  let detail=s.cruise?s.water?'Explore the Charles or return up the ramp':'Go anywhere · Launch at North Point':
   s.elapsed-s.cheer<2.685?'QUACK!    +220 pts   +4 s':
   s.advice?.quack?'Hit H for a quack bonus':s.elapsed<7?'Follow the gold flags  ·  H to quack':speed+'   ·   '+count
  if(s.elapsed-s.transition<3.218)detail=s.water?'Splash!  Propeller engaged':'Back on six wheels'
  if(s.elapsed-s.recovery<2.217)detail=s.cruise?s.location||'Back on course':'Recovered   ·   −4 s'
  if(s.bump>.12)detail=s.hit+'  ·  Reverse or Q to recover'
  return {title:q?(q.index+1)+' / '+race.gates.length+'   '+q.name:'Duck Boat  ·  '+speed,
   time:s.cruise?s.elapsed:s.remaining,detail,progress:s.cruise?0:s.progress,elapsed:s.cruise,
   checkpoint:s.checkpoint,done:s.done,score,verdict:s.done==='win'?'Tour complete!':'Missed the dock',
   summary:s.checkpoint+' of '+race.gates.length+' gates   ·   '+count+'   ·   '+s.resets+' recoveries'}
 }
 return {s,launch,step,quack,info,recover}
}
