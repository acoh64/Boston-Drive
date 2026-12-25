import {course} from '../../course.js'
import {distance,forward,mph,side,trip,tripDistance,fraction} from '../common.js'
import {runs,position} from './dispatches.js'

const {abs,hypot,min,max,cos,sin}=Math
const duration=240,exchange=2.63
function directions(g,path){
 const turns=[]
 if(!path)return turns
 for(let i=1;i<path.points.length-1;i++){
  const a=path.points[i-1],b=path.points[i]
  const turn=Math.atan2(a.dx*b.dz-a.dz*b.dx,a.dx*b.dx+a.dz*b.dz)
  if(abs(turn)<.76)continue
  const n=path.sample(b.d+min(b.len*.7,8))
  const name=g.nearest(n.x,n.z)?.s.road.n||'Next turn'
  const street=name.replace(/ Street$/,' St').replace(/ Avenue$/,' Ave')
  turns.push({d:b.d,dir:turn>0?'Right':'Left',street,limit:abs(turn)>2?9:abs(turn)>1.46?11:15})
 }
 return turns
}
export function service(g,p,seed){
 const assignments=runs(g,seed)
 const {s,tick,end,remaining,flash,bump,info:status}=trip(duration)
 let sound,place,curb
 Object.assign(s,{tips:0,mistakes:0,precise:0,redrives:0,lastTry:-2})
 function send(run){
  const route=g.route(g.nearest(run.start.x,run.start.z,null,true),run.target,run.start.yaw)
  const path=route.length>1?course(route):null
  const turns=directions(g,path)
  Object.assign(s,{run,path,togo:path?.length||0,turns,turn:turns[0],gap:turns[0]?.d,
   paused:false,ready:false,near:false,clock:0,stalled:0,gridlock:false,
   settle:0,tip:0,spot:null,hits:s.bumps,goofs:s.mistakes,retries:s.redrives,
   served:0,notice:'',until:-1,lastTry:-2,wrong:null,preciseStop:false,quiet:true,approached:false,view:false})
  // Reserve only the active curb. Traffic can still pass in the next
  // lane. The brief spawn clearance also covers a second try.
  const half=run.pitch*(run.count-1)*.5+12
  g.reserved=(x,z)=>{
   if(s.clock<3.6&&(x-run.start.x)**2+(z-run.start.z)**2<14**2)return true
   if(abs(x-run.center.x)>half+6||abs(z-run.center.z)>half+6)return false
   const spot={x,z}
   return abs(forward(spot,run.center))<half&&abs(side(spot,run.center))<(s.served?3.3:1.24)
  }
  g.noWalk=(x,z)=>run.bays.some(q=>(x-q.wait.x)**2+(z-q.wait.z)**2<1.32**2||
   (x-q.stand.x)**2+(z-q.stand.z)**2<1.28**2)
  curb?.show(run,s.checkpoint)
 }
 function begin({audio,switchStage},art){
  sound=audio;place=switchStage;curb=art
  send(assignments[0])
 }
 function impact(hit){
  if(s.paused||!bump(hit,1.8,.81))return
  s.penalty+=3
  flash('Bump   ·   −3 s')
 }
 // Some North End turns are barely two cars wide. If a queue is
 // motionless directly in front, let the player retry this block in
 // place. No automatic resets, penalties or movement past traffic.
 function queued(){
  let blocked=false
  g.traffic?.forEachVisible?.(c=>{
   if(blocked||c.deck||c.alpha<.23||c.parked&&!c.source)return
   if((c.source?hypot(c.vx,c.vz):c.speed)>.48)return
   const d=forward(c,p)
   if(d<.1||d>15)return
   const angle=c.yaw-p.yaw
   const reach=abs(cos(angle))*c.halfWidth+abs(sin(angle))*c.halfLength
   if(abs(side(c,p))<reach+(p.halfWidth||.935)+.24)blocked=true
  })
  return blocked
 }
 function restart(){
  if(s.done||s.paused||s.clock<3)return
  s.stalled=0
  if(s.gridlock){
   s.gridlock=false
   place({x:p.x,z:p.z,yaw:p.yaw})
   flash('Back in traffic   ·   No penalty')
   return
  }
  s.redrives++;s.penalty+=7
  s.clock=s.settle=0;s.ready=s.near=s.approached=s.view=false
  s.spot=s.wrong=null;s.togo=s.path?.length||0
  s.turn=s.turns[0];s.gap=s.turn?.d
  s.progress=s.checkpoint/3
  place(s.run.start)
  flash('Another approach   ·   −7 s')
 }
 function exchangeKeys(){
  if(s.done||s.paused||!s.ready||s.elapsed-s.lastTry<1)return
  s.lastTry=s.elapsed
  if(s.spot.i!==s.run.winner){
   if(s.wrong===s.spot.q)return
   s.wrong=s.spot.q;s.ready=false
   s.mistakes++;s.penalty+=6
   sound?.cue?.('yield')
   flash('Wrong guest!   ·   −6 s',1.72)
   return
  }
  // Three visible tip bonuses. A missed number never restarts a leg.
  s.preciseStop=abs(s.spot.across)<.38&&s.spot.lead<1.15&&cos(s.spot.theta)>.995
  if(s.preciseStop)s.precise++
  s.tip=5+(s.preciseStop?5:0)+(s.hits===s.bumps&&s.quiet?5:0)+
   (s.goofs===s.mistakes&&s.retries===s.redrives?5:0)
  s.tips+=s.tip
  s.served=.001;s.paused=true;s.near=s.ready=false
  s.checkpoint++;s.progress=s.checkpoint/3;s.notice='';s.until=0
  p.v=p.slip=p.spin=p.yawSpeed=0
 }
 function step(dt){
  if(s.done||dt<=0)return
  if(s.served){
   if((s.served+=dt)<exchange)return
   if(s.checkpoint===assignments.length){
    end(s.tips===60?'Five-star valet!':'Dinner rush done!',true)
   }else{
    send(assignments[s.checkpoint])
    place(s.run.start)
   }
   return
  }
  if(!tick(dt))return
  s.clock+=dt
  const {run,path}=s
  const dist=distance(p,run.center)
  s.spot=position(p,run)
  const spot=s.spot,level=!g.over&&!g.under
  s.view=level&&dist<run.pitch*run.count/2+31&&abs(spot.across)<15
  const speed=hypot(p.v,p.slip||0)
  s.near=s.view&&!!spot.q&&abs(spot.across)<3.45
  s.approached||=s.near
  // Remain at 10 mph or less in the handoff lane for the smooth tip.
  if(s.view&&abs(spot.across)<1.38&&spot.d>run.bays[0].d-run.length*.5&&
    spot.d<run.bays.at(-1).d+run.length*.5&&mph(speed)>10&&s.quiet){
   s.quiet=false;flash('Fast at the curb   ·   No smooth tip',1.32)
  }
  s.settle=s.near&&spot.inside&&speed<.46?s.settle+dt:0
  s.ready=s.settle>=.13&&s.wrong!==spot.q
  s.stalled=level&&!s.near&&speed<.74&&queued()?s.stalled+dt:0
  s.gridlock=s.stalled>=6&&g.surfaceRoad(p.x,p.z)
  if(path){
   const here=path.project(p.x,p.z)
   s.togo=here.distance+path.length-here.d
   s.turn=here.distance<10?s.turns.find(t=>t.d>here.d-2):null
   s.gap=s.turn?max(0,s.turn.d-here.d):Infinity
   s.progress=max(s.progress,(s.checkpoint+fraction(1-s.togo/path.length)*.9)/3)
  }else s.togo=dist
 }
 function action(code){
  if(code==='KeyE')exchangeKeys()
  else if(code==='KeyX')restart()
  else return false
  return true
 }
 function info(){
  const {run,spot}=s
  let key='',hint='',use=null,warn=false
  const ticket='#'+run.guest.code
  const note=s.run.route
  const lost=s.clock>3&&(s.approached&&!s.near&&(!s.view||spot.d>run.bays.at(-1).d+8)||
   s.togo>(s.path?.length||300)+90)
  if(s.served)hint=s.tip===20?'Perfect service!   ·   $20 tip':'Keys returned   ·   $'+s.tip+' tip'
  else if(s.gridlock){key='X';hint='Gridlock? Retry this block for free';use=restart}
  else if(lost){key='X';hint='Missed it? Retry this run for −7 s';use=restart}
  else if(s.near&&spot.q===s.wrong){
   hint=(spot.i<run.winner?'Move forward':'Back up')+' to '+ticket
   warn=true
  }
  else if(s.ready){key='E';hint='Return keys to #'+spot.q.code;use=exchangeKeys}
  else if(s.view&&cos(spot.theta)<-.38)hint='Face the other way   ·   Curb on the right'
  else if(s.near&&spot.inside){key='Space';hint='Hold still at #'+spot.q.code}
  else if(s.near&&spot.lead<run.length/2){
   if(!spot.aligned){hint='Straighten up along the curb'}
   else if(spot.excessX>.22)hint=spot.across<0?'Pull farther right':'Move left a bit'
   else hint=spot.d<spot.q.d?'Ease forward':'Back up a bit'
  }else if(s.view){
   warn=mph(p.v)>10&&abs(spot.across)<2.5
   hint=warn?'Slow to 10 mph for a better tip':'Find '+ticket+' on the right   ·   Stop in the box'
  }else if(s.turn&&s.gap<40){
   warn=mph(p.v)>s.turn.limit+3
   hint=s.turn.dir+' onto '+s.turn.street+'   ·   Aim for '+s.turn.limit+' mph'
  }else if(s.clock<6)hint=note+'   ·   Look for '+ticket
  else hint='Match your ticket   ·   Stop by your guest and press E'
  const title=s.served?'Thank you!':run.label
  const detail=s.served?'Claim '+ticket+' closed':ticket+'   ·   '+(s.view?'Right curb':tripDistance(s.togo))
  const score=s.checkpoint*470+s.tips*54+remaining()*7-s.bumps*45-s.mistakes*55-s.redrives*63
  const summary=s.checkpoint+' of 3 returned   ·   $'+s.tips+' in tips   ·   '+s.precise+' perfect stops'
  return status(title,detail,score,summary,{hint,key,use,warn,ready:s.ready||!!s.served,target:s.served?null:run.target})
 }
 return {s,start:assignments[0].start,assignments,begin,step,action,impact,info,
  weather:{condition:'clear',season:2,hour:18.52}}
}
