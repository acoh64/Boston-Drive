import {trip,tripDistance,numbered,distance,fraction,forward,target,street,dot,ribbon} from './common.js'
import {white,label} from './status.js'
import {rect} from '../panels.js'
import {challengeArt} from '../challengeProps.js'
import {aboard} from './ride.js'

const {abs,hypot,max,min,round}=Math
const choices=[
 [2,'MIA','AA 1439'],[4,'DCA','AA 1022'],[7,'SFO','UA 2241'],[10,'DEN','UA 0937'],[12,'BWI','WN 0712'],[13,'BNA','WN 1825']
]
export function airportPath(g){
 const entry=numbered(g,12476,12477,12433,12434,12623,12670,12362,12288,12378)
 const ted=g.tubes[0],exit=numbered(g,14788,14971,14972,14973,14888)
 return {entry,ted,exit,deck:g.departures}
}

function ticket(c,s){
 const {door,city,code}=s
 const accent=door.airline==='American'?'#215b90':door.airline==='United'?'#1646a4':'#39378a'
 rect(c,13,12,574,190,'#f5f4ea',14)
 rect(c,13,12,574,48,accent,14)
 rect(c,13,42,574,18,accent)
 label(c,door.airline.toUpperCase(),33,36,23,white,180)
 label(c,code,310,36,23,white,142,'right')
 label(c,s.landed?'ON BOARD':'FINAL CALL',566,36,22,'#ffe995',158,'right')
 label(c,'BOS',33,100,56,accent,124)
 c.save();c.translate(191,101)
 c.beginPath()
 const wing=[[0,0],[49,0],[49,-5],[35,-9],[13,-30],[6,-30],[15,-7],[-12,-6],[-21,-13],[-26,-13],[-20,0]]
 for(const [x,y] of wing.concat(wing.slice().reverse().map(([x,y])=>[x,-y])))c.lineTo(x*.87,y*.84)
 c.fillStyle=accent;c.fill();c.restore()
 label(c,city,243,100,56,accent,130)
 label(c,'C U R B    D O O R',484,81,19,'#475970',149,'center')
 label(c,door.number,484,126,51,'#1b2e42',161,'center','Digits')
 rect(c,388,68,2,116,'#cdcfc9')
 label(c,s.curb?'PULL OVER ON THE RIGHT':'DEPARTURES  /  UPPER ROAD',34,143,19,'#415766',329)
 label(c,s.passes+' clean passes   ·   '+s.bumps+' impacts',34,175,22,'#27364f',326)
 // Fictional check-in stub
 let x=416
 for(let i=0;x<549;i++){
  const w=[2,4,3,1,5,2,3][i%7]
  rect(c,x,163,w,18,'#263548');x+=w+1+i%3
 }
}

export function airport(g,p,seed=Math.floor(Math.random()*choices.length)){
 const {entry,ted,exit,deck}=airportPath(g)
 const [index,city,code]=choices[seed%choices.length],door=deck.doors[index],D=deck.path
 const {s,tick,end,bump,remaining,flash,info:status}=trip(284+round((door.d-400)/19))
 const start=entry.sample(10,1.86,4),a=entry.length,b=a+ted.length,c=b+exit.length
 const gate=target(street(g,door.x,door.z,null,h=>h.bridge===deck),door.number+' · Departures')
 const length=c+door.d,passed=new WeakMap(),spoken=new Set()
 let rider,glow,switchStage,deckMarks
 Object.assign(s,{door,city,code,passes:0,d:start.d,station:start.d,brisk:0,wrong:false,
  extra:0,curb:false,landed:0,talk:-12,watched:0,side:1.86})
 function begin(args){
  const {root}=args
  switchStage=args.switchStage
  g.raceTraffic=()=>true
  g.reserved=(x,z)=>hypot(x-start.x,z-start.z)<11||hypot(x-door.x,z-door.z)<16||hypot(x-4167,z+1358)<21
  rider=aboard(g,63,{name:'Tess',coat:0x507596,skin:0xac6847,hair:0x281d18,eyes:0x714635,long:true,fringe:true,lip:0xb75654,tee:0xdcc3ab,build:.917,luggage:true,pose:'phone',shorts:false,size:.935})
  glow=challengeArt(root,deck.height).bay(door,{length:14.2,width:2.83})
  deckMarks=root
  g.dialogue?.preload()
 }
 function say(id,force=false){
  if(spoken.has(id)||!force&&s.elapsed-s.talk<8.5)return
  if(g.dialogue?.say('flight_'+id,force)){
   spoken.add(id);s.talk=s.elapsed
  }
 }
 function impact(hit){
  if(!s.landed&&bump(hit,2.05,1.87)){
   s.penalty+=4;flash('Impact   /   −4 seconds')
   say(s.bumps%2?'bump':'crash',s.elapsed-s.talk>2.12)
  }
 }
 function drop(){
  if(s.done||s.landed)return
  if(s.wrong){
   s.penalty+=10
   s.wrong=false;s.checkpoint=2
   flash('Back at the split   /   −10 s',2.55)
   switchStage(exit.sample(exit.length-68,1.5,4))
   return
  }
  if(s.near&&abs(p.v)<.85){
   s.landed=s.elapsed
   rider.rider.visible=false
   say(s.extra>0?'bye':remaining()>69?'fast':'thanks',true)
   s.paused=true;s.checkpoint=4
   p.v=p.slip=p.yawSpeed=0
   flash('Curbside   /   Bag unloaded',4.6)
  }
 }
 function action(code){
  if(code!=='KeyE')return false
  drop()
  return true
 }
 function step(dt,controls){
  if(s.landed){
   s.elapsed+=dt
   if(s.elapsed-s.landed>3.96)end('Tess made the flight!',true)
   return
  }
  if(!tick(dt))return
  if(s.elapsed<2)say('load')
  if(controls.brake&&p.v>18)s.brisk+=dt
  else s.brisk=0
  if(s.brisk>.627)say('brake')
  if(remaining()<23)say('late')
  else if(remaining()<59)say('panic')
  let q
  const inTube=g.under===ted,up=g.over===deck
  if(inTube){
   const h=g.underground(p.x,p.z,ted)
   if(!h)return
   s.station=h.s.offset+h.t
   s.d=a+s.station
   s.checkpoint=max(s.checkpoint,1)
   if(s.station<614)say('tube')
   else if(s.station<1156)say(seed%2?'signal':'dark')
   else if(s.station<1970)say(seed%3?'bags':'coffee')
  }else if(up||!g.under&&p.x>4348&&p.z< -654){
   q=D.project(p.x,p.z)
   s.station=q.d;s.d=c+q.d;s.side=q.side
   s.wrong=!up&&q.d>71
   if(s.wrong){if(!s.extra)say('arrive',true);s.extra++}
   if(up){
    s.checkpoint=3
    if(q.d>183)say(door.airline.toLowerCase(),q.d<190)
    if(q.d>door.d+14)say('miss',true)
   }
  }else if(!g.under&&p.x>3990){
   q=exit.project(p.x,p.z)
   s.station=q.d;s.d=b+q.d;s.wrong=false
   s.checkpoint=max(s.checkpoint,2)
   if(q.d>44)say('right',true)
  }else{
   q=entry.project(p.x,p.z)
   s.station=s.d=q.d;s.wrong=false
   if(q.d>151&&q.d<410)say('start')
   else if(q.d>530)say('rush')
  }
  s.near=up&&abs(s.station-door.d)<7&&s.side>1.54&&distance(door,p)<7.4
  s.curb=up&&s.station>deck.enter-49
  s.progress=min(.992,fraction(s.d/length))
 }
 function countPass(c){
  if(c.detached||c.parked||c.alpha<.42)return
  const d=forward(c,p)
  if(d>9&&d<56&&!passed.has(c))passed.set(c,s.bumps)
  if(d< -5&&d> -27&&passed.get(c)===s.bumps&&p.v>13){
   passed.set(c,-1)
   s.bonus+=1.5;s.passes++
   flash('Clean pass   /   +1.5 seconds',1.16)
  }
 }
 function paint(){
  if(!rider)return
  rider.update(s.elapsed,!!g.dialogue?.active)
  deckMarks.visible=!g.under&&g.over===deck
  glow(s.near,s.elapsed)
  if(g.under===ted&&!s.done)g.traffic?.forEachVisible(countPass)
 }
 function info(){
  const left=round(length-s.d)
  const atDoor=s.near&&abs(p.v)<.85
  let hint='',key='',use=null,warn=false,ready=false
  if(s.landed){hint='Door closed. See you at baggage claim!';ready=true}
  else if(s.wrong){hint='Arrivals! Retry the upper ramp  ·  −10 s';key='E';use=drop;warn=true}
  else if(s.near){
   key=atDoor?'E':'';ready=atDoor
   hint=atDoor?'Drop Tess at '+door.number:'Come to a full stop in the blue bay'
   if(atDoor)use=drop
  }else if(g.over===deck){
   if(left< -7){hint='Missed the door! Reverse to the blue bay.';warn=true}
   else if(left<96)hint='Right curb  ·  Stop in the blue bay  ·  '+tripDistance(left)
   else if(s.station<351)hint='Take the upper road into the garage'
   else if(door.d>deck.enter+245&&s.station<deck.exit-259)hint='Continue around the garage to '+door.airline
   else hint=door.airline+'   ·   '+tripDistance(left)+' to the door'
  }else if(s.d>b+45)hint='Bear right for Departures  ·  Take the ramp'
  else if(s.d>b-237){hint='Slow down! Sharp right just outside the tunnel';warn=true}
  else if(g.under===ted)hint='Pass traffic cleanly to earn extra time'
  else if(s.d<119)hint='Right on West Service Road  ·  '+tripDistance(113-s.d)
  else if(s.d<524)hint='Left onto Haul Road  ·  '+tripDistance(518-s.d)
  else hint='Follow I-90 into the Ted Williams Tunnel'
  const dist=tripDistance(left)
  return status('Logan  ·  Terminal B',door.number+'  /  '+door.airline+'  /  '+dist,
   1440+s.passes*85+remaining()*9.7-72*s.bumps,
   code+' to '+city+'   ·   '+s.passes+' clean passes   ·   '+s.bumps+' impacts',
   {hint,key,use,ready,warn,target:gate})
 }
 function chart(ctx){
  if(!g.under&&p.x>4120){
   ribbon(ctx,D,max(0,D.project(p.x,p.z).d-4),door.d)
   dot(ctx,door,s.near?'#73fbac':'#ffd76b')
  }
 }
 return {s,start,express:ted,begin,step,paint,draw:ctx=>ticket(ctx,s),info,impact,action,chart,clear(){rider?.clear()}}
}
