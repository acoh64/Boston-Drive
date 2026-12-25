import * as T from 'three'
import {trip,tripDistance,distance,numbered,fraction,dot,ribbon} from './common.js'
import {white,mint,gold,gray,red,ice,label,badge,bar} from './status.js'
import {workSite} from './work.js'
import {directions} from '../centralBore.js'
import {rect} from '../panels.js'

const {abs,min,max,round}=Math
// The third dispatch can call for the through lanes. The first and second
// always require finding an exit, with a new roadwork pattern on each call.
export function digRuns(g,seed){
 const R=g.artery
 function run(id,from,side,works){
  const t=R[id],m=t.main||t,T=m.track
  const bridge=from<0?numbered(g,9975,9971,9974,9923):null
  const start=bridge?bridge.sample(bridge.length+from,-1.81,7):{...T.sample(from,-side*1.805,7),tube:m}
  const [number,name,secondary]=directions[id]||['93 N','Zakim Bridge','Keep left']
  const fork=t.fork||T.length
  return {t,m,T,bridge,name,number,secondary,from,start,fork,span:fork-from+(t.main?t.length:0),
   sites:works.map((d,i)=>({d,side:i%2?-side:side})),through:!t.main}
 }
 const a=seed&8?1:-1,b=seed&16?1:-1,c=seed&32?1:-1
 return [
  seed&1?run('n17',434,a,[705,1026]):run('s17',-293,1,[89]),
  seed&2?run('s16A',724,b,[936,1171]):run('s16B',363,b,[576,789,997]),
  seed&4?run('north',694,c,[888,1115,1463,1858,2257]):run('n18',832,c,[1023,1253,1497,1818])
 ]
}
function station(g,p){
 const h=g.under&&g.underground(p.x,p.z,g.under)
 if(!h)return null
 return {d:h.s.offset+h.t,side:(p.z-h.z)*h.s.dx-(p.x-h.x)*h.s.dz}
}
function gauge(c,s){
 const a=s.a
 badge(c,'RUN  '+(s.index+1)+'/3',25,20,ice,139)
 label(c,s.ramp?'ON RAMP':a.through?'I-93 NORTH':'EXIT '+a.number,191,35,23,mint,195)
 label(c,a.name,23,91,48,white,375)
 label(c,s.ramp||a.through?'TO DAYLIGHT':'TO FORK',574,35,20,gray,174,'right')
 label(c,tripDistance(s.left),574,88,44,gold,177,'right','Digits')
 rect(c,25,126,552,2,'#ffffff33')
 for(let i=0;i<3;i++)bar(c,25+i*185,145,177,s.checkpoint>i?1:s.index===i?s.frac:0,mint,11)
 label(c,s.pass?'Correct exit':s.restart?'Missed turn':s.next?.left<164?'Road crew ahead':'I-93   •   '+(a.m.id==='north'?'Northbound':'Southbound'),24,185,25,s.restart?red:s.pass?mint:white,320)
 label(c,'CLEAN  '+s.clean+' / '+s.total,574,185,23,gray,207,'right')
}
export function dig(g,p,seed=Math.floor(Math.random()*64)){
 const {s,tick,bump,remaining,info:status,flash,end}=trip(250)
 const stages=digRuns(g,seed)
 let relocate,sound
 s.clean=0;s.misses=0;s.total=stages.reduce((n,a)=>n+a.sites.length,0)
 function reset(index,resume){
  const a=stages[index]
  const pos=resume?max(a.from,resume):a.from
  const first=resume?{...a.T.sample(pos,1.804,5),tube:a.m}:a.start
  Object.assign(s,{a,index,entry:pos>0,d:pos,age:0,left:a.fork-pos,paused:false,restart:0,
   pass:false,ramp:false,next:null,frac:fraction((pos-a.from)/a.span),first,notice:''})
  for(const stage of stages)if(stage.root)stage.root.visible=stage===a
  g.reserved=(x,z)=>{
   if((s.age<3.5&&(x-first.x)**2+(z-first.z)**2<27**2))return true
   if(g.under!==a.m)return !!g.under
   const h=station(g,{x,z})
   return h&&(h.d>a.fork-39&&!a.through||a.sites.some(o=>o.trouble?.(h.d,h.side,1.28)))
  }
 }
 function begin({root,switchStage,audio}){
  relocate=switchStage;sound=audio
  for(const a of stages){
   a.root=new T.Group();root.add(a.root)
   for(const o of a.sites)Object.assign(o,workSite(a.root,a.T,o.d,o.side,(x,z,d)=>a.m.level(d)))
  }
  reset(0)
 }
 function impact(h){
  if(s.paused||!bump(h,2.08))return
  s.penalty+=2;flash('Scrape  ·  −2 seconds')
 }
 function stop(pass,at){
  s.age=0;s.paused=true;s.pass=pass
  if(pass){
   s.checkpoint++;s.frac=1;s.progress=s.checkpoint/3
   s.left=0
  }else{
   s.penalty+=10;s.misses++
   s.restart=max(43,min(at-237,s.a.fork-258))
  }
  p.v=p.spin=p.slip=0;p.brake=true
 }
 function step(dt){
  if(dt<=0||s.done)return
  s.age+=dt
  if(s.paused){
   p.v=p.spin=p.slip=0;p.brake=true
   if(s.age<1.67)return
   if(s.checkpoint===3){end('Out of the Dig!',true);return}
   if(remaining()<=0){end('Out of time');return}
   reset(s.checkpoint,s.restart)
   relocate(s.first)
   return
  }
  if(!tick(dt))return
  const {a}=s,q=station(g,p)
  s.ramp=g.under===a.t&&!a.through
  if(q){
   s.entry=true
   if(g.under!==a.m&&!s.ramp){stop(false,g.under.fork||s.d);return}
   s.d=q.d+(s.ramp?a.fork:0)
   if(!s.ramp&&!a.through&&s.d>a.fork+18){stop(false,s.d);return}
  }else if(!s.entry){
   s.d=a.bridge.project(p.x,p.z).d-a.bridge.length
   if(s.age>32&&s.d< -30)flash('Head south from the bridge')
  }else{
   const goal=a.t.track.sample(a.t.length)
   stop(distance(goal,p)<15,s.d)
   return
  }
  s.left=a.fork-s.d+(s.ramp?a.t.length:0)
  s.frac=fraction((s.d-a.from)/a.span)
  s.progress=(s.index+s.frac)/3
  s.next=null
  for(const o of a.sites){
   const left=o.d-s.d
   if(!o.passed&&left< -o.length-2){
    o.passed=true
    if(!o.hit)s.clean++
   }
   if(o.passed||left>239)continue
   if(!s.next)s.next={left,side:o.side}
   if(!o.hit&&q&&!s.ramp&&o.trouble(q.d,q.side,.866)){
    s.penalty+=6;o.hit=true
    flash('Work zone  ·  −6 seconds',2.2)
    sound?.crash(6.7)
    p.v*=.495;p.spin+=o.side*.15
   }
  }
 }
 function info(){
  const {a}=s,n=a.through?'I-93 North':'Exit '+a.number
  const warn=s.next?.left<143
  const skip=!s.ramp&&a.m.exits.find(r=>r!==a.t&&r.fork>s.d-10&&r.fork<s.d+159)
  const approaching=s.left<166&&!a.through&&!s.ramp
  let hint='Read the green signs. Avoid orange barrels.'
  if(s.pass)hint=s.checkpoint===3?'All three runs complete':'Through! Next up  ·  '+stages[s.checkpoint].name
  else if(s.restart)hint='Wrong way  ·  −10 s. Back to the fork.'
  else if(warn)hint='Road work  ·  Keep '+(s.next.side>0?'left':'right')+(s.next.left>58?' in '+tripDistance(s.next.left-37):' now')
  else if(skip)hint='Pass Exit '+directions[skip.id][0]+'. Stay in the through lanes.'
  else if(s.ramp)hint='Correct ramp! Follow it to daylight.'
  else if(approaching)hint='Move all the way right into '+n+'.'
  else if(s.d<0)hint='Enter the O’Neill Tunnel on I-93 South.'
  else if(a.through)hint='Stay on I-93. Skip both exits.'
  const score=s.checkpoint*1040+s.clean*154+max(0,remaining()*8-58*s.bumps-86*s.misses)
  return status(a.name,n+'  ·  '+a.secondary,score,s.checkpoint+' of 3 routes   ·   '+s.clean+' clean work zones   ·   '+s.misses+' missed turns',
    {hint,warn:warn||!!s.restart,ready:s.pass||s.ramp||approaching})
 }
 function chart(c){
  const {a,d}=s
  if(d<0)ribbon(c,a.bridge,a.bridge.length+d-41,a.bridge.length)
  ribbon(c,a.T,max(0,d-66),min(a.fork,d+271),ice,7)
  for(const r of a.m.exits){
   if(d<r.fork-250||d>r.fork+r.length+195)continue
   ribbon(c,r.track,max(0,d-r.fork-125),min(r.length,d-r.fork+284),r===a.t?mint:red,6)
   if(r===a.t)dot(c,r.track.sample(23),mint,9)
  }
  for(const o of a.sites)if(abs(o.d-d)<180)dot(c,o.point,gold,6)
 }
 function paint(){
  const {a}=s
  a.root.visible=!s.entry||g.under===a.m
  for(const o of a.sites)o.update(s.elapsed)
 }
 reset(0)
 return {s,start:s.first,stages,begin,step,impact,info,draw:c=>gauge(c,s),paint,chart}
}
