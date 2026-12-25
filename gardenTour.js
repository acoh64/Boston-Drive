import {clamp,abs,sin,cos} from './roads.js'
import {angle} from './sim.js'
import {site} from './publicWorks.js'
import {pier,crossing,nearBridge,apronEdge} from './lagoon.js'
import {afloat,advance,mix,bearing,marker,raceCourse,raceState,progressRace} from './waterPhysics.js'

const {min,max,exp,round,sign}=Math
// The same narrow opening is used on the out-and-back. Give each pass
// a separate target and remove the spent gate to avoid doubled buoys.
export const loop=[
 [456.94,27.83,'Cast off',6.6],[475.7,64.041,'South shore',8.1],
 [445,115,'Swan house',7.1],[420.5,92.2,'West cove',6.893],
 [444.17,52.92,'Willows',7.661],[425.22,4.833,'Riverside walk',6.55],
 [418.45,-13.95,'Center span',4.136],[406.818,-45.914,'Under the willows',6.48],
 [373.014,-63.229,'The benches',6.435],[365.51,-93.002,'North inlet',7.733],
 [379.031,-64.107,'Duck Island',5.949],[407.209,-44.021,'Garden lamps',6.619],
 [418.45,-13.95,'Center span',4.136],[425.491,12.632,'Landing',6.531]
]
export const stops=new Set([2,4,6,8,10,12])
export const tourLimit=234
export function lagoonWall(g){
 const bridge=site(null,g,...crossing),D=site(null,g,...pier)
 function hit(x,z){
  if((x-392)**2+(z+76.622)**2<6.52**2)return 'Duck Island'
  if(!g.water.contains(x,z))return 'Shore'
  if(nearBridge(x,z)){
   const [u,v]=bridge.local(x,z)
   if(abs(v)<3.183&&abs(u)>6.158)return 'Bridge'
   if(abs(v)<6.434&&abs(u)>11.31||v>=6.32&&v<(u>0?16.222:11.88)&&abs(u)>apronEdge(u>0,v))return 'Stone walk'
  }
  if(x>422&&x<460&&z>-23&&z<25){
   const [X,Z]=D.local(x,z)
   if(X> -3.901&&Z> -12.523&&Z<18.077&&X< -2.072||X>-3.909&&X<4.091&&abs(Z)<3.412)return 'Pier'
   if(abs(X+5.495)<1.239&&abs(Z+7.161)<4.624)return 'Other boat'
  }
  if(x>432&&x<439&&z>97&&z<103)return 'Swan house'
 }
 return (x,z,a)=>{
  const u=cos(a),v=sin(a)
  for(const k of [-4.588,-2.416,0,2.439,4.416]){
   const X=x+k*v,Z=z+k*u
   const r=abs(k)>4?.917:1.253
   for(const s of [-r,0,r]){
    const q=hit(X+s*u,Z-s*v)
    if(q)return q
   }
  }
 }
}
function guide(p,s){
 const q=s.race.gates[s.checkpoint]
 if(!q||s.cruise)return null
 const pos=marker(p,q),d=pos.distance
 const across=abs(pos.side)<q.w*1.3
 const lead=across?(pos.d>0?-1:1)*min(2.98,q.d*.136):0
 const at={x:q.x+q.u*lead,z:q.z+q.v*lead}
 const aim=bearing(p,at),delta=angle(aim-p.yaw)
 const bell=stops.has(q.index)&&!s.bells.has(q.index)&&d<14.72
 let hint=abs(delta)<.093?'Hold course':(abs(delta)<.374?'Tap ':'Turn ')+(delta>0?'A':'D')
 if(s.bump>.22)hint=s.hit+' · S to back up'
 else if(bell)hint='Ring the bell · H'
 else if(p.v<.45)hint='Hold W to pedal'
 return {aim,delta,q,d,bell,hint}
}
export function gardenTour(g){
 const berth=g.garden.berth
 const race=raceCourse(berth.start,loop,7)
 const s={...raceState(race,tourLimit),berth,id:'swan',crank:0,cadence:0,cheer:-10,comfort:1,high:0,
  bells:new Set(),lastRing:-10,impact:0,bonus:0}
 const obstacle=lagoonWall(g)
 function launch(p){
  afloat(p);Object.assign(p,berth.start)
  s.advice=guide(p,s)
 }
 function chime(){
  if(s.elapsed-s.lastRing<.714)return
  s.lastRing=s.elapsed
  if(!s.advice?.bell||s.done||s.cruise)return 0
  s.cheer=s.elapsed;s.bells.add(s.checkpoint)
  s.bonus+=225
  s.limit+=3;s.remaining+=3
  s.advice.bell=false
  return 225
 }
 function step(p,c,dt){
  if(dt<=0||s.done)return
  const {turn,gas,brake,hand}=c
  const effort=hand?0:brake?-1:gas?1:0
  const direction=sign(p.v)||sign(effort)||1
  p.steering=mix(p.steering,turn,1-exp(-5.817*dt))
  const target=effort>0?3.373:effort<0?-1.448:0
  const v=target*(1-.218*abs(p.steering))
  const response=hand?2.43:effort*p.v<0?1.047:effort?.571:.224
  p.v=mix(p.v,v,1-exp(-dt*response))
  s.cadence=mix(s.cadence,effort*(.78+abs(p.v)*.067),1-exp(-dt*5))
  s.crank+=s.cadence*dt*5.836
  p.yawSpeed=p.steering*direction*(.069+min(.377,.175*abs(p.v)))
  p.slip=mix(p.slip,.347*p.yawSpeed*p.v,1-exp(-dt*4.217))
  p.pitch=.0071*sin(s.elapsed*2.307)+.003*p.v
  p.roll=-.019*p.yawSpeed*p.v+.006*sin(s.elapsed*2.693)
  const prev=s.collisions
  advance(p,s,obstacle,.342,dt)
  const force=abs(p.v*p.yawSpeed),jostle=max(0,force-1.147)*dt*.073
  s.comfort=clamp(s.comfort-jostle-(prev<s.collisions?.108:0)+dt*.00071,0,1)
  s.high=max(s.high,p.v)
  progressRace(s,p,dt)
  s.advice=guide(p,s)
 }
 function info(){
  const q=s.advice?.q
  const bonus=s.bells.size
  const score=max(50,round(s.remaining*8+1125*s.comfort+s.bonus-s.collisions*51))
  const stats=bonus+' / '+stops.size+' bells   ·   '+round(s.comfort*100)+'% comfort'
  let detail=s.cruise?'Explore the lagoon at your pace':s.elapsed-s.cheer<2.631?'Bell!  +225 pts  ·  +3 s':
   s.advice?.bell?'Tap H for +225 pts and +3 s':s.elapsed<8.447?'Pedal between the orange flags':stats
  if(s.bump>.2)detail='Back away and steer clear'
  return {title:q?(q.index+1)+' / '+race.gates.length+'   '+q.name:'Swan Boat cruise',
   time:s.cruise?s.elapsed:s.remaining,detail,progress:s.cruise?0:s.progress,elapsed:s.cruise,
   checkpoint:s.checkpoint,done:s.done,score,verdict:s.done==='win'?bonus===6?'All six bells!':'Back at the pier!':'Time expired',
   summary:s.checkpoint+' of '+loop.length+' gates. '+stats+'.'}
 }
 return {launch,s,step,chime,info}
}
