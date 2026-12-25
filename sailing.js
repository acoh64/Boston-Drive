import {clamp,hypot,sin,cos,abs,PI} from './roads.js'
import {angle} from './sim.js'
import {afloat,advance,smooth,mix,range,bearing,marker,basin,raceCourse,raceState,progressRace,KNOTS} from './waterPhysics.js'

const {max,min,atan2,exp,sign,round}=Math
const deg=PI/180
export const courses={
 cbi:{limit:285,from:-.166,knots:15.56,rows:[[16,-688,'Clear the docks',14],[-28,-590,'Hatch Shell'],[-141,-513,'Back Bay'],[-242,-594,'Kendall reach'],[-121,-661,'Longfellow'],[4,-644,'Finish',16]]},
 mit:{limit:330,from:.233,knots:16.46,rows:[[-1007,-402,'Off the dock',14],[-911,-273,'Boston reach'],[-810,-372,'The basin'],[-927,-329,'Come about'],[-952,-471,'Upwind mark',23],[-1034,-407,'Finish',16]]}
}
const noGo=36.8*deg
export function pointOfSail(relative){
 const a=abs(relative)/deg
 return a<36.8?'In irons':a<56?'Close-hauled':a<79?'Close reach':a<105?'Beam reach':a<147?'Broad reach':'Running'
}
export function breeze(course,x,z,t,weather){
 const w=weather?.condition
 const bad=w==='storm'?1:w==='rain'?.51:w==='fog'?-.317:0
 const direction=course.from+.077*sin(t*.088-x*.006)+.058*sin(t*.162-z*.011)+.027*sin(t*.36)
 const puff=sin(t*.29+z*.029+x*.021)*.067+cos(z*.041-t*.123)*.042+.064*sin(.121*t+x*.015)
 const strength=(course.knots/KNOTS)*(1+puff+bad*.201)
 return {direction,strength}
}
function polar(sloop,relative){
 // Speed/wind ratio on successive points of sail. Slow to a stop in
 // irons, build lift on a close reach, and lose pressure dead downwind.
 // Let a filled sail lift the hull onto a plane across the breeze.
 // Keep a slower displacement run when heading directly downwind.
 const a=abs(relative)/deg,peaks=sloop?[0,.496,.682,.842,.801,.63,.503]:[0,.477,.645,.791,.746,.594,.467]
 if(a<=36.8)return 0
 const knots=[36.8,48,71,101,129,153,180]
 for(let i=1;i<knots.length;i++)if(a<=knots[i])return mix(peaks[i-1],peaks[i],smooth(knots[i-1],knots[i],a))
 return peaks.at(-1)
}
export function coach(p,s){
 const q=s.race.gates[s.checkpoint]
 if(!q||s.cruise)return null
 const d=range(p,q),pos=marker(p,q)
 // Steer beyond the gate, never at a point that can swing back round
 // the stern. Compensate for the slight sideways drift on a beat.
 const near=1-smooth(q.w,3.19*q.w,abs(pos.side))
 const shift=pos.d>0?-1:1
 const aimPoint={x:q.x+q.u*shift*near*12.43,z:q.z+q.v*shift*near*12.43}
 const target=bearing(p,aimPoint),direct=angle(target-p.yaw)
 const mark=angle(target-s.wind.direction)
 const into=abs(mark)<noGo+.076
 let path=target+clamp(p.slip/max(p.v,1.9),-.088,.088)
 // Beat toward the mark by laying two headings 49 degrees off the
 // breeze. Choose the first tack by current bow angle, and keep it
 // until the opposite layline is reached. Never flip the cue rapidly.
 if(into||s.board){
  if(!s.board)s.board=sign(angle(p.yaw-s.wind.direction))||sign(mark)||1
  if(mark*s.board<-.928)s.board=0
  if(s.board)path=s.wind.direction+.894*s.board
 }
 const delta=angle(path-p.yaw)
 const error=abs(delta)
 const stuck=abs(s.relative)<noGo
 if(stuck&&error<.13)path=s.wind.direction-sign(s.relative||1)*.91
 const yaw=angle(path-p.yaw)
 const dir=yaw>0?'A':'D'
 const pointing=abs(yaw)<.092,needsTrim=!s.auto&&s.power<.52&&!stuck
 let hint=pointing?'Hold course':(abs(yaw)>.404?'Turn ':'Tap ')+dir
 if(s.bump>.19)hint=s.hit+' · steer away'
 else if(stuck)hint='Into wind · hold '+dir
 else if(needsTrim)hint='Press Q for auto trim'
 else if(s.board)hint=pointing?'Hold this tack':'Tack · '+hint.toLowerCase().replace(/ [ad]$/,m=>m.toUpperCase())
 return {q,d,delta:yaw,direct,into,stuck,hint,dir,aim:angle(path)}
}
export function sailing(g,id,doCheck=true){
 const berth=g.moorings.launch[id],rules=courses[id],profile=berth.boat
 const race=raceCourse(berth.start,rules.rows,id==='mit'?20:19)
 const obstacle=doCheck?basin(g,profile):()=>false
 const s={...raceState(race,rules.limit),id,berth,wind:breeze(rules,berth.start.x,berth.start.z,0),board:0,relative:0,apparent:0,boom:0,trim:.41,
  targetTrim:.5,power:0,auto:true,hike:0,tack:0,lastSign:0,high:0,helm:0}
 function launch(p){
  afloat(p)
  Object.assign(p,berth.start,{v:2.43})
  s.relative=angle(s.wind.direction-p.yaw)
  s.boom=sign(s.relative)*max(.296,abs(s.relative)*.464)
  s.lastSign=sign(s.relative)
  s.advice=coach(p,s)
 }
 function sheet(dir){
  if(s.auto)s.trim=s.targetTrim
  s.auto=false;s.trim=clamp(s.trim+dir*.059,.089,1.492)
 }
 function step(p,controls,dt){
  if(!(dt>0)||s.done)return
  const {turn,hand,gas,brake}=controls
  const wind=s.wind=breeze(rules,p.x,p.z,s.elapsed,g.weather)
  const a=s.relative=angle(wind.direction-p.yaw)
  const cross=wind.strength*sin(a)-p.slip,parallel=wind.strength*cos(a)+p.v
  const beta=s.apparent=atan2(cross,parallel)
  const eased=abs(beta)
  const ideal=s.targetTrim=clamp(.098+.376*eased+.029*eased**2,.105,1.458)
  if(s.auto)s.trim=ideal
  // Keep the boom on one side when dead downwind, even through small
  // wind shifts. Cross smoothly through a tack, with a brief loss of drive.
  const side=eased>3.035?s.lastSign:sign(beta)||1
  if(side!==s.lastSign){s.lastSign=side;s.tack=1}
  s.tack=max(0,s.tack-dt)
  const efficiency=exp(-2.84*(ideal-s.trim)**2)
  const filling=smooth(noGo-.019,noGo+.202,abs(a))
  const sheetOut=brake||hand
  s.boom=mix(s.boom,side*(sheetOut?min(eased,1.551):s.trim)*(.21+.79*filling),1-exp(-dt*4.981))
  s.hike=mix(s.hike,gas&&!sheetOut?1:0,1-exp(-dt*3))
  s.power=efficiency*filling*(1-.322*s.tack)*(sheetOut?.034:1)
  const rudderSpeed=min(1,.261+abs(p.v)*.426)
  p.steering=mix(p.steering,turn,1-exp(-dt*(turn===0?8.419:5.7)))
  p.yawSpeed=p.steering*rudderSpeed*(profile.sloop?.679:.799)
  const windDrift=sin(a)*.028*wind.strength*(1-s.hike*.22)
  p.slip=mix(p.slip,windDrift*(.7+.3*s.power),1-exp(-dt*2.6))
  s.helm=p.steering
  const hullSpeed=wind.strength*polar(profile.sloop,a)
  const speed=hullSpeed*efficiency*(1-.37*s.tack)*(1-abs(p.steering)*.151)*(1+.158*s.hike)
  const v=sheetOut?0:s.bump>1.166?-.56:speed
  // Pick up promptly after a tack. Let the sail luff in irons and give
  // a held sheet release enough drag to stop at the same dock as before.
  const response=hand?2.8:brake?1.47:s.bump>1.166?.97:p.v<v?.492:.51
  p.v=mix(p.v,v,1-exp(-dt*response))
  if(hand)p.slip*=exp(-dt*4.11)
  const heel=clamp(-cross*abs(cross)*.005268*s.power*(1-.57*s.hike),-.349,.349)
  p.roll=mix(p.roll,heel+sin(s.elapsed*3.48+p.z*.72)*.019,1-exp(-dt*3.35))
  p.pitch=sin(s.elapsed*3.765+p.x*.414)*.017+.005*abs(p.v)
  advance(p,s,obstacle,.254,dt)
  s.high=max(s.high,p.v)
  const start=s.checkpoint
  progressRace(s,p,dt)
  if(s.checkpoint!==start)s.board=0
  s.advice=coach(p,s)
 }
 function info(){
  const a=s.advice,q=a?.q
  const elapsed=s.elapsed
  const score=max(35,round(s.remaining*12+1550+s.high*34-s.collisions*128))
  const time=round(elapsed)
  const detail=!a?pointOfSail(s.relative):a.stuck?'Turn out of the red sector':a.into||s.board?'Follow the green tack marker':
   q.index===0?'Pass between the orange buoys':q.finish?'Between the checkered flags':
   s.elapsed-s.split<3.8?'Gate cleared  ·  '+(s.times.at(-1)-(s.times.at(-2)||0)).toFixed(1)+' s':
   s.hike>.7?'Hiking out  ·  Extra speed':'Hold W to hike out'
  return {title:q?(q.index+1)+' / '+s.race.gates.length+'   '+q.name:'Free sail',detail,
   progress:s.cruise?0:s.progress,time:s.cruise?elapsed:s.remaining,elapsed:s.cruise,checkpoint:s.checkpoint,
   done:s.done,score,verdict:s.done==='win'?'Across the line!':'Time expired',
   summary:s.checkpoint+' of '+race.gates.length+' gates in '+Math.floor(time/60)+'m '+time%60+'s. Top speed '+(s.high*KNOTS).toFixed(1)+' kn. '+s.collisions+' contact'+(s.collisions===1?'':'s')+'.'}
 }
 return {s,launch,step,sheet,info}
}
