import * as T from 'three'
import {distance,dot,trip,tripDistance,fraction} from './common.js'
import {inside,pickup,stopAt} from './stops.js'
import {friends,banter} from './friends.js'
import {aboard} from './ride.js'
import {bar,label,badge,gray,mint,gold,white,red} from './status.js'
import {rect} from '../panels.js'
import {angle} from '../sim.js'

const {max,abs,min,cos,sin,hypot,round}=Math
const stopsAt=[
 [1473,-833,'Union Street','Bell in Hand'],
 [1031,-1182,'Causeway Street','The Harp'],
 [353,-712,'Charles Street','Beacon Hill Pub',-1],
 [-3371,-2044,'Massachusetts Avenue','Hong Kong',-1],
 [-2344,-1350,'Prospect Street','Tasty Burger',-1]
]
const deadlines=[83,114,147,414,189]
const full=deadlines.reduce((a,b)=>a+b)
function panel(c,s,talk){
 rect(c,0,0,600,214,'#0b1629ef',24)
 const i=s.checkpoint
 for(const [k,a] of friends.entries()){
  const seated=k<i,here=i===k&&s.boarding>0,on=seated||here
  const x=22+k*143,col=on?a.color:i===k?white:'#8a94a2',bg=on?'#253751':i===k?'#384455':'#192839'
  rect(c,x,19,124,85,bg,14)
  label(c,a.name,x+62,45,27,col,108,'center')
  if(!on)label(c,i===k?'NEXT':'WAITING',x+62,79,18,col,102,'center')
  else if(talk.isSpeaking(a.key)){
   for(let j=-7;j<=7;j++){
    const h=6+abs(sin(j*5.47+s.elapsed*12.27))*19
    rect(c,x+59+j*6,78-h*.5,4,h,col,2)
   }
  }else{
   for(const j of [-1,0,1]){
    const mid=78+sin(s.elapsed*4.05+k+j)*4.4
    c.beginPath();c.arc(x+62+j*16,mid,4.4,0,2*Math.PI)
    c.fillStyle=col;c.fill()
   }
  }
 }
 const uneasy=s.spin>.686,tight=s.allow-s.waited<18
 label(c,i<4?'PATIENCE':'TILL CLOSE',25,139,21,tight?red:gray,123)
 bar(c,162,133,287,1-s.waited/s.allow,tight?red:mint)
 label(c,Math.ceil(max(0,s.allow-s.waited))+'s',558,137,26,tight?red:mint,91,'right')
 label(c,'THE SPINS',25,179,21,uneasy?red:gray,123)
 bar(c,162,174,287,s.spin,uneasy?red:gold)
 badge(c,s.cool?'WATER':!i?'EMPTY':uneasy?'QUEASY':'OK',466,164,uneasy?red:gold,103)
}
export function lastCall(g,p,seed=round(Math.random()*2147483646)){
 const stops=stopsAt.map(q=>stopAt(g,q)),initial=stopAt(g,[1716,-1126,'Hanover Street','North End',1,true])
 const start={x:initial.x,z:initial.z,yaw:initial.yaw}
 const {s,tick,info:status,end,bump,flash,remaining}=trip(full)
 Object.assign(s,{cabin:false,waited:0,allow:0,spin:0,cool:0,boarding:0,lastV:0,seatTime:0,
  approved:0,high:0,saved:0,water:0,totalWait:0,overload:0})
 const talk=banter(g,s,seed),riders=[]
 let curb
 function show(){
  const i=s.checkpoint,a=friends[i],q=stops[i]
  s.q=q;s.near=false;s.ready=false;s.paused=false;s.boarding=0
  s.leg=max(1,distance(p,q))
  s.waited=0;s.allow=deadlines[i]+min(13,s.saved*.085)
  s.totalWait+=s.allow
  if(a){
   curb.show(q,a.name,q.label.toUpperCase(),{...a.opt,pose:i%2?'phone':'wave'},a.seed)
   talk.phone(i)
  }else curb.show(q,'Tasty Burger','EVERYBODY OUT')
 }
 function begin({root}){
  g.reserved=(x,z)=>stops.some(q=>abs(q.x-x)<10&&abs(q.z-z)<10)
  g.noWalk=(x,z)=>stops.some(q=>abs(q.wait.x-x)<1.39&&abs(q.wait.z-z)<1.39)
  g.dialogue?.preload()
  curb=pickup(root,g,{color:'#f7ce63'})
  show()
 }
 function impact(hit){
  if(s.paused||!bump(hit,1.41,.676))return
  s.penalty+=4;s.waited+=4
  if(s.checkpoint){
   s.spin=min(1.16,s.spin+.073+min(hit.speed*.0164,.377))
   talk.reaction('hit')
  }
  flash('Impact   /   +4 s')
 }
 function water(){
  if(!s.checkpoint||s.cool||s.paused||s.done)return
  if(hypot(p.v,p.slip)>1.221){flash('Stop for a water break');return}
  s.cool=2.662;s.paused=true;s.water++
  p.v=p.slip=p.spin=p.yawSpeed=0
  s.lastV=0
  flash('Passing around water',2.5)
 }
 function arrive(){
  if(s.done||s.paused||!s.ready)return
  const i=s.checkpoint
  if(i===4){
   s.saved+=max(0,s.allow-s.waited)
   s.checkpoint=5
   end('Everybody made it!',true)
   return
  }
  s.boarding=.001;s.paused=true;s.near=s.ready=false
  s.cabin=false;p.v=p.yawSpeed=p.spin=p.slip=0;s.lastV=0
  s.saved+=max(0,s.allow-s.waited)
  s.approved+=s.waited<s.allow*.83?1:0
  talk.atDoor(i);curb.hide()
  s.notice=''
 }
 function board(){
  const a=friends[s.checkpoint]
  const rider=aboard(g,a.seed,{...a.opt,unsteady:a.unsteady},a.seat)
  riders.push(rider)
  s.spin=min(.739,s.spin+.147*a.unsteady)
  s.lastV=0;s.checkpoint++;s.seatTime=s.elapsed
  flash(a.name+' buckled in',1.872)
  show()
 }
 function action(code){
  if(code==='KeyJ'){
   if(!s.checkpoint||s.boarding)return true
   if(abs(p.v)>2.1)flash('Stop to check on everyone')
   else{s.cabin=!s.cabin;s.notice=''}
  }else if(code==='KeyX')water()
  else if(code==='KeyE')arrive()
  else return false
  return true
 }
 function step(dt){
  if(!tick(dt))return
  if(abs(p.v)>2.1)s.cabin=false
  if(s.boarding){
   if((s.boarding+=dt)>2.635)board()
   return
  }
  const i=s.checkpoint,d=distance(s.q,p),v=hypot(p.v,p.slip)
  s.waited+=dt
  if(s.waited>=s.allow){
   talk.bad(i)
   end(i<4?friends[i].name+' took a cab':'The kitchen closed!')
   return
  }
  s.near=inside(p,s.q,2.97,6.72)&&!g.under&&!g.over
  s.ready=s.near&&v<1.034&&!s.paused
  s.progress=(i+fraction(1-d/s.leg)*.928)/5
  if(i){
   if(s.cool){
    s.cool=max(0,s.cool-dt)
    s.spin=max(.04,s.spin-dt*.36)
    if(s.cool===0){s.paused=false;flash('All set   /   Keep it smooth')}
   }else{
    const lateral=abs(p.v*p.yawSpeed),acc=abs(p.v-s.lastV)/dt
    const spinup=.025*max(0,lateral-4.76)+.0096*max(0,acc-6.17)+.0036*max(0,v-26.1)+.037*max(0,abs(p.slip)-1.81)
    s.spin=max(.055,min(1.12,s.spin+dt*(spinup*(.9+i*.064)-(spinup?.002:.0106))))
    if(lateral>9.781)talk.reaction('turn')
    else if(v>31.354)talk.reaction('fast')
    else if(s.spin>.673)talk.reaction('easy')
   }
   s.high=max(s.high,s.spin)
   if(s.spin>=1&&!s.cool){
    if((s.overload+=dt)>3.666){end('Back seat disaster!');return}
   }else s.overload=0
  }
  s.lastV=p.v
  talk.advance(d)
 }
 function paint(dt){
  const i=s.checkpoint,a=friends[i]
  curb.paint(s.elapsed,dt,s.ready,!!a&&talk.isSpeaking(a.key),a?.unsteady||0)
  if(s.boarding&&curb.actor){
   // A brief curbside view before the actor reappears in the correct seat.
   const o=curb.actor.root,q=s.q.wait
   const towards=Math.atan2(q.x-p.x,q.z-p.z)
   const walk=fraction((s.boarding-.484)/2.131)
   const d=min(1.31,distance(q,p)-1.179)*walk
   o.position.x-=sin(towards)*d
   o.position.z-=cos(towards)*d
   o.position.y+=.086*abs(sin(s.boarding*6.86))-.26*walk**5
   o.rotation.y+=angle(towards-o.rotation.y)*walk
  }
  for(const [j,rider]of riders.entries())rider.update(s.elapsed,talk.isSpeaking(friends[j].key))
 }
 function pickupCamera(cam){
  if(s.cabin){
   const root=g.car.root
   if(riders.length>1){
    cam.position.set(0,1.339,.387)
    cam.rotation.set(-.167,Math.PI,0,'YXZ')
    cam.fov=85
   }else{
    cam.position.set(-.146,1.32,-.458)
    cam.rotation.set(-.147,-2.213,0,'YXZ')
    cam.fov=66
   }
   cam.position.applyQuaternion(root.quaternion).add(root.position)
   cam.quaternion.premultiply(root.quaternion);cam.near=.029;cam.updateProjectionMatrix()
   return
  }
  if(!s.boarding)return
  const q=s.q.wait,a=g.height(q.x,q.z)
  const orientation=Math.atan2(q.x-p.x,q.z-p.z)
  const u=sin(orientation),v=cos(orientation),r=.74*s.q.sideOfStreet
  const y=.081*cos(s.elapsed*1.9)
  cam.position.set(q.x-u*2.143+v*r,a+1.591+y,q.z-v*2.143-u*r)
  cam.lookAt(q.x-u*.383,a+1.259,q.z-v*.383)
  cam.fov=53;cam.near=.041;cam.updateProjectionMatrix()
 }
 function info(){
  const i=s.checkpoint,a=friends[i],d=distance(s.q,p)
  let hint='Follow the route  ·  E to pick up at the curb',key='',use
  if(s.done)hint=''
  else if(s.boarding)hint=a.name+' is getting in…'
  else if(s.cabin){key='J';hint='Look back at the road';use=()=>action('KeyJ')}
  else if(s.cool)hint='A little fresh air and water…'
  else if(s.ready){
   hint=i===4?'Get everybody inside for burgers':'Pick up '+a.name
   key='E';use=arrive
  }else if(s.spin>.628){
   key='X';use=water
   hint=s.overload?'Pull over NOW for water':'Feeling queasy  ·  Stop for water'
  }else if(s.near)hint='Stop inside the blue box'
  else if(d<46)hint='Pull into the blue box on the '+(s.q.sideOfStreet>0?'right':'left')
  else if(i&&abs(p.v)<2.1&&s.elapsed-s.seatTime<10){key='J';hint='Check on the passengers   ·   X for water';use=()=>action('KeyJ')}
  else if(i===4)hint='One last stop  ·  Tasty Burger in Central'
  else if(i&&s.elapsed-s.seatTime<10)hint='Easy on the turns  ·  Stop and press X for water'
  else if(i)hint='Meet '+a.name+' before patience runs out'
  return status(s.boarding?a.name+'  /  Last call':s.q.label,
   (s.boarding?'Getting in':a?a.name+' waits':'Burgers')+'   ·   '+tripDistance(d),
   min(4,i)*597+s.saved*3.84+remaining()*2.58+s.approved*135+(1-s.high)*504-s.bumps*72,
   min(4,i)+' of 4 picked up   ·   '+s.water+' water breaks   ·   '+s.bumps+' bumps',
   {target:s.boarding?null:s.q.target,hint,key,use,ready:s.ready||!!s.cool,warn:!s.cool&&!s.ready&&s.spin>.69})
 }
 return {s,start,stops,begin,step,info,action,paint,impact,pickupCamera,riders,talk,
  weather:{condition:'clear',hour:1.52},chart:c=>dot(c,s.q),draw:c=>panel(c,s,talk),
  clear(){curb.clear();for(const q of riders)q.clear()}}
}
