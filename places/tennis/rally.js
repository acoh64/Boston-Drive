import {banks,courts} from './plan.js'
import {clamp,random} from '../../roads.js'

const {abs,min,max,sqrt,hypot}=Math
const lerp=(a,b,r)=>a+(b-a)*r
const G=9.81
export const radius=.0335
export const net=x=>.914+.156*(x/6.4)**2
export const side=i=>i===0?1:-1
const copy=p=>({x:p.x,y:p.y,z:p.z})
const step=t=>Math.max(0,Math.min(1,t))
const smooth=t=>step(t)*step(t)*(3-2*step(t))

// Drag over a single flight is approximated by a first-order loss of
// horizontal speed. Solve the parabola through the racquet, the requested
// net clearance and the chosen bounce. The elastic rebound preserves the
// incoming velocity, less the impact loss and spin transfer.
export function flight(start,x,z,type='drive',strength=.56,spin=0,paced=false){
 const service=type==='serve',top=type==='topspin',lob=type==='lob',chip=type==='chip'
 const drop=G+(top?3.34:service?.69:chip?-.57:lob?.334:1.19)
 const drag=service?.114:lob?.125:.096
 const q=start.z/(start.z-z),b=1+drag
 const fraction=2*q/(b+sqrt(b*b-4*drag*q))
 const clear=service?1.439-strength*.19:top?1.54-.324*strength:lob?3.85-strength*.66:chip?1.85:1.847-strength*.5
 const h=lerp(start.y,radius,fraction)
 // Pace changes the actual travel time. Keep a margin over the cable
 // even when hitting a low, hard ball from close to the net.
 const timeFor=height=>sqrt(2*max(.076,height-h)/(drop*fraction*(1-fraction)))
 const base=max(service?.55:top?.753:.823,timeFor(clear))
 const bounce=paced?max(timeFor(1.138),base*(1.267-.39*strength)):base
 const height=(u,r)=>lerp(start.y,radius,r)+drop*u*(bounce-u)*.5
 const v=(1-drag)/bounce*(top?.864:chip?.672:.791)
 const vx=(x-start.x)*v-spin/bounce,vz=(z-start.z)*v
 const vy=((start.y-radius)/bounce+drop*bounce*.5)*(service?.697:top?.706:chip?.613:lob?.589:.724)
 const land=2*vy/G
 const bounceAt={x,y:radius,z}
 const post=t=>t*(1-.079*t)
 const horizon=land*.511
 const centerTime=(12.32-abs(z))/abs(vz)
 const pick=clamp(centerTime,service?.241:lob?.176:.197,min(.396,horizon))
 const eta=bounce+pick
 function at(t,target={}){
  const dt=t-bounce
  if(dt<=0){
   const r=t/bounce
   const s=r+drag*r*(1-r)
   target.x=lerp(start.x,x,s)+spin*r*(1-r)
   target.y=height(t,r)
   target.z=lerp(start.z,z,s)
  }else{
   const u=post(min(land,dt))
   target.x=x+vx*u;target.z=z+vz*u
   target.y=max(radius,radius+dt*(vy-.5*G*dt))
  }
  return target
 }
 // Invert the horizontal trajectory to meet a moving player, including
 // a volley before the first bounce and a return behind the baseline.
 function intercept(zTarget){
  if(zTarget<=z){
   const u=step((zTarget-start.z)/(z-start.z))
   return bounce*2*u/(b+sqrt(b*b-4*drag*u))
  }
  const s=(zTarget-z)/vz
  return bounce+min(land,2*s/(1+sqrt(max(.001,1-.316*s))))
 }
 const contact=at(eta),cross=at(fraction*bounce)
 return {start,service,type,bounce,contact,cross,eta,bounceAt,at,land,spin,intercept,
  mph:Math.round(Math.hypot(x-start.x,z-start.z)*b/bounce*2.23694)}
}

export function heightOf(index){
 return [.99,1.048,.964,1.021,.935,1.037,1.013,.981,1.045,.957,1.013,.959][index%12]+(index>=12?.009:0)
}
function tennisPlayer(number,s){
 return {number,s,x:0,z:12.72*s,vx:0,vz:0,scale:heightOf(number),phase:(number*.876)%6,hit:null,
  incoming:null,run:null,load:0}
}
function move(p,x,z,start,end,limit=100){
 const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz),r=d<.001?1:min(1,limit/d)
 p.run={a:p.x,b:p.z,dx:dx*r,dz:dz*r,d:d*r,start,end,previous:0}
 return r
}
function position(p,t){
 const r=p.run
 if(!r)return
 const u=step((t-r.start)/(r.end-r.start))
 // A short plant at each end and near-linear travel during a long chase.
 const blend=.47+.39/(1+.84*r.d)
 const f=lerp(u,smooth(u),blend),speed=u>0&&u<1?lerp(1,6*u*(1-u),blend)/(r.end-r.start):0
 p.vx=r.dx*speed;p.vz=r.dz*speed
 p.x=r.a+r.dx*f;p.z=r.b+r.dz*f
 p.phase+=r.d*(f-r.previous)*2.874;r.previous=f
 if(u===1)p.run=null
}
function preparation(server,stripe,players,walkingFrom=null){
 for(let i=0;i<2;i++){
  const p=players[i],s=p.s,serving=i===server
  const x=stripe*s*(serving?1.247:2.034),z=(serving?12.406:13.077)*s
  if(walkingFrom!=null){
   move(p,x,z,walkingFrom+.067,walkingFrom+1.579)
   continue
  }
  p.x=x;p.z=z
  p.hit=p.incoming=p.run=null
  p.vx=p.vz=0
 }
}
export function serviceReach(p){
 return {x:p.x+p.s*.285*p.scale,y:2.354*p.scale+.091,z:p.z-p.s*.172*p.scale}
}
export function toss(p,remaining){
 const end=serviceReach(p),s=p.s,k=p.scale
 const t=.611-remaining
 if(t<0){
  const u=smooth(1+t/.39)
  return {x:p.x+s*lerp(-.249,-.066,u)*k,y:lerp(1.018,1.889,u)*k,z:p.z-s*lerp(.391,.274,u)*k}
 }
 const r=t/.611
 return {x:lerp(p.x-.066*s*k,end.x,r),y:lerp(1.889*k,end.y,r)+.5*G*t*(.611-t),z:lerp(p.z-.274*s*k,end.z,r)}
}
function landingSide(target,p){
 const delta=p.s*(target.x-p.x)
 if(Math.abs(target.x)>4.12)return Math.sign(target.x)*p.s
 return delta<-.39?-1:1
}

export const timing={open:.342,green:.177,late:.052}
export function zone(t){
 if(t>timing.open)return 'wait'
 if(t< -timing.late)return 'late'
 return t>timing.green?'safe':'sweet'
}
export const tieWinner=(a,b)=>max(a,b)>=7&&abs(a-b)>=2?(a>b?0:1):-1

// One deterministic point engine runs spectators' matches, the rally
// trainer and a first-to-seven tiebreak. An optional assisted chase can
// be overridden at any moment by moving the near player with the arrows.
export function match(index,mode='watch',signal=()=>{},seed=85561+index*1933){
 const rand=random(seed),watch=mode==='watch',training=mode==='rally'
 const fence=banks[index<6?0:1].map(([x,z],i,list)=>{
  const [X,Z]=list[(i+1)%list.length],d=hypot(X-x,Z-z)
  return {x:x-courts[index],z,u:(Z-z)/d,v:(x-X)/d}
 })
 const players=[tennisPlayer(index*2,1),tennisPlayer(index*2+1,-1)]
 const ball={x:0,y:0,z:0},score=[0,0]
 let phase='ready',server=0,receiver=1,now=0,anchor=0,stripe=1,rally=0
 let path,returned=null,miss,wall,bounced=false,winner=-1,pressure=0,best=0,reads=0
 let aim=0,choice='drive',timed=0,cause='',lastWinner=-1,previousAim=0
 let steerX=0,steerZ=0,free=false,assist=true,contactTime=0,reason=''
 let stretched=false
 let load=null,serviceShot=null,committed=null
 const maxReach=()=>max(3,5.177+rand()*.83-.088*min(13,rally))
 function setup(){
  const n=score[0]+score[1]
  server=training?1:Math.floor((n+1)/2)%2;receiver=1-server
  stripe=n%2===0?1:-1
  phase='ready';anchor=now
  free=false;load=serviceShot=committed=null;reason=''
  path=returned=null
  bounced=false;miss=false;pressure=0;rally=timed=reads=0;previousAim=0
  preparation(server,stripe,players)
  Object.assign(ball,toss(players[server],1.164))
  if(watch)begin()
 }
 function begin(){
  if(phase!=='ready')return false
  phase='toss';anchor=now
  players[server].incoming={at:anchor+1.017,side:1,serve:true,point:serviceReach(players[server])}
  return true
 }
 function getLeft(){return phase==='flight'?anchor+contactTime-now:Infinity}
 function input(x,mode='drive'){
  aim=clamp(x,-1,1)
  choice=mode
 }
 // A tap is a soft stroke. The charge may be released in advance, or
 // held until contact. Lock aim and pace once per stroke, including serves.
 function aimPoint(serve=phase==='ready'&&server===0||phase==='toss'&&server===0){
  const u=serve?serviceShot:returned
  const x=u?.aim??aim,k=u?.choice??choice
  const long=k==='deep'||k==='topspin',short=k==='short'
  return serve?{x:-2.117*stripe+1.596*x,z:long?-6.137:short?-4.413:-5.49}:
   {x:x*(short?3.551:3.719),z:long?-11.116:short?-5.736:-8.941}
 }
 function energy(){return load==null?0:clamp((now-load)/.673,0,1)}
 function charge(){
  if(watch||load!=null)return false
  if(phase==='ready'||phase==='break'){
   if(!press())return false
  }
  if(phase==='toss'&&server===0&&!serviceShot||phase==='flight'&&!returned&&!miss||
     phase==='toss'&&server===1){
   load=now
   return true
  }
  return false
 }
 function release(){
  if(load==null)return false
  const power=energy()
  const shot={aim,choice,power,pace:.15+.85*power,timed:1}
  load=null
  if(phase==='toss'&&server===0){
   serviceShot=shot
   return true
  }
  if(phase==='flight'&&receiver===0&&!returned&&!miss){
   returned=shot
   signal('timed',shot)
   return true
  }
  return false
 }
 function steer(x,z){
  steerX=clamp(x,-1,1);steerZ=clamp(z,-1,1)
 }
 function help(on){
  assist=!!on
  if(!assist)players[0].run=null
 }
 function clear(){
  steer(0,0);input(0);load=null
 }
 function press(){
  if(phase==='ready')return begin()
  if(phase==='break'&&now-anchor>.426){
   setup()
   if(!watch)begin()
   return true
  }
  if(phase!=='flight'||receiver!==0||returned||miss)return false
  const t=getLeft(),q=zone(t)
  if(q==='wait'||q==='late'){
   signal('early',{left:t})
   return false
  }
  timed=q==='sweet'?1:clamp(1.118-t*1.787,.478,.789)
  returned={aim,choice,timed}
  signal('timed',returned)
  return true
 }
 function aimStroke(i,isServe){
  const p=players[i],s=p.s
  const user=i===0&&!watch
  if(isServe){
   if(user){
    const q=aimPoint(true)
    return [q.x,q.z,'serve',serviceShot?.pace??.79,stripe*.282]
   }
   const corner=.774+rand()*2.74
   return [-s*stripe*corner,-s*(5.14+rand()*.945),'serve',.543+.37*rand(),stripe*.282]
  }
  if(user){
   const {timed:t,aim:x,choice:k}=returned
   if(returned.pace!=null){
    const q=aimPoint(false)
    const type=k==='short'?'chip':k==='deep'?'topspin':'drive'
    return [q.x,q.z,type,returned.pace,-x*.61]
   }
   const wide=min(3.951,1.762+t*1.977)
   const target=x*wide+(rand()-.5)*.216
   const deep=k==='lob'?10.15:k==='topspin'?9.649:9.3
   const type=t<.652?'chip':k
   return [target,-s*(deep+.982*t+rand()*.34),type,t,-x*.694]
  }
  const chase=players[1-i]
  // A third consecutive sitter lets the opponent step into a short angle.
  if(!watch&&!training&&reads>=3){
   const which=chase.x>0?-1:1
   return [which*3.933,-s*6.37,'topspin',1,-which*.67]
  }
  const base=rally<4?.18:.419
  const inside=abs(chase.x)>1.52&&rand()<(base+.344)
  const outside=inside?-Math.sign(chase.x):rand()<.5?1:-1
  const wing=training?2.104:3.792
  const target=outside*max(.34,(.28+rand()*.702)*wing-pressure*1.576)
  const kind=training?'drive':pressure>.72?'chip':rand()<.116?'lob':rand()<(watch?.5:.33)?'topspin':'drive'
  const strength=training?.29:clamp(.478+.479*rand()-.28*pressure,0,1)
  return [target,-s*(8.07+rand()*2.97),kind,strength,.87*(rand()-.5)]
 }
 function play(i,contact,isServe=false){
  const p=players[i],q=players[1-i]
  const wing=p.incoming?.side??1
  p.hit={at:now,serve:isServe,side:wing,point:copy(contact)}
  p.incoming=null
  const [x,z,kind,pace,spin]=aimStroke(i,isServe)
  const deliberate=!watch&&i===0&&(isServe?serviceShot:returned?.pace!=null)
  path=flight(contact,x,z,kind,pace,spin,!!deliberate)
  contactTime=path.eta
  free=false;stretched=false;reason=''
  if(!watch&&i===0)committed=isServe?serviceShot:returned
  if(i===0)load=null
  receiver=1-i;phase='flight';anchor=now
  if(!isServe)rally++
  if(!watch&&i===0&&!isServe){
   best=max(best,Math.ceil(rally*.5))
   if(training&&best===10&&rally===19)signal('ten',{best})
  }
  signal('hit',{i,kind,pace,rally,ball:contact,mph:path.mph})
  const t=path.eta,end=now+t,goal=path.contact
  const hand=landingSide(goal,q)
  const feetX=goal.x-hand*q.s*(hand<0?.771:.891)*q.scale,feetZ=goal.z+q.s*.363*q.scale
  const distance=hypot(q.x-feetX,q.z-feetZ)
  const stress=distance/(t*5.57)
  pressure=clamp(stress*.82+pace*.251-(kind==='lob'?.232:0),0,1)
  const budget=maxReach()*max(.51,t-.167)
  const manual=receiver===0&&!watch
  const reach=manual||training||isServe?Infinity:budget
  const far=distance>reach+.187
  const attack=!watch&&i===0&&returned?.timed===1
  const mixed=attack&&previousAim*returned.aim<0
  const hazard=watch?.031+pressure*.052:attack?.018+pressure*.113+(mixed?.126:0):.009+pressure*.016
  miss=!isServe&&!training&&!manual&&(far||rand()<hazard||watch&&rally>20)
  if(!watch&&!training&&!isServe){
   if(i===0){
    if(returned.timed<.65||rally>1&&previousAim===returned.aim)reads++
    else reads=0
    previousAim=returned.aim
   }
  }
  if(!miss){
   if(!manual||assist&&!steerX&&!steerZ){
    // A repeated target lets the opponent find a sharp angle. A runner
    // who anticipated it can still make the shot, even with help on.
    const chase=manual&&!training&&!isServe
    const delay=chase?(reads>=3?.303:.174):.116
    const cap=chase?5.35*max(.44,t-delay-.052):Infinity
    stretched=move(q,feetX,feetZ,now+delay,end-.052,cap)<1
   }else{free=true;q.run=null}
   q.incoming={at:end,side:hand,serve:false,point:copy(goal)}
  }else{
   // Even on a clean winner the other player starts toward the bounce.
   move(q,feetX,feetZ,now+.143,end+.071,min(reach,distance*.652))
   q.incoming=null
  }
  if(i!==0||watch||assist&&!steerX&&!steerZ)move(p,p.x*.439,p.z*.30+p.s*8.954,now+.319,end-.057,2.59)
  else p.run=null
  returned=null;bounced=false;timed=0
 }
 function finish(i,reason){
  load=serviceShot=committed=null
  lastWinner=i;score[i]++
  phase='break';anchor=now;cause=reason
  signal('point',{i,rally,cause,score:[...score]})
  if(!training){
   winner=tieWinner(...score)
   if(winner>=0&&!watch){
    phase='over'
    signal('match',{i:winner,score:[...score]})
    return
   }
  }
  const n=winner>=0?0:score[0]+score[1]
  preparation(training?1:Math.floor((n+1)/2)%2,n%2===0?1:-1,players,now)
 }
 function missBall(){
  phase='miss';anchor=now
  const start=path.at(contactTime),next=path.at(contactTime+.005)
  const vec=k=>(next[k]-start[k])*200
  wall={x:vec('x'),y:vec('y'),z:vec('z'),hit:false}
  const q=players[receiver]
  if(!miss&&!reason)q.hit={at:now+.19,side:q.incoming?.side??1,serve:false,point:{...start,y:1.02}}
  q.incoming=null
 }
 function late(dt){
  ball.x+=dt*wall.x;ball.z+=dt*wall.z
  ball.y+=dt*(wall.y-.5*G*dt);wall.y-=G*dt
  // Resolve the actual angled corners too. A missed baseline shot can
  // carom off two fence panels before its second bounce.
  for(const {x,z,u,v}of fence){
   const depth=(ball.x-x)*u+(ball.z-z)*v
   if(depth>=radius)continue
   ball.x+=u*(radius-depth);ball.z+=v*(radius-depth)
   const speed=min(0,u*wall.x+v*wall.z)
   wall.x=wall.x*.491-.729*u*speed
   wall.z=wall.z*.491-.729*v*speed
   if(!wall.hit)signal('screen',{ball})
   wall.hit=true
  }
  if(ball.y<radius){
   ball.y=radius;wall.y*=-.56
   wall.z*=.747;wall.x*=.76
   if(phase==='miss'){
    finish(1-receiver,reason||(miss?receiver===0&&reads>=3?'Passing shot':'Winner':'Second bounce'))
    signal('bounce',{ball})
   }
  }
 }
 // On a manual chase there is no baseline teleport. Predict contact
 // from the depth of the player's racquet, and test reach at that time.
 function footwork(dt){
  const p=players[0],moving=steerX||steerZ
  const between=phase==='break'||phase==='over'
  const serving=server===0&&(phase==='ready'||phase==='toss')
  if(watch||between||serving&&phase==='toss'){position(p,now);return}
  const receiving=phase==='flight'&&receiver===0&&!miss
  if(moving||!assist){p.run=null;free=true}
  if(!free){
   position(p,now)
   return
  }
  let dx=steerX,dz=steerZ
  const n=max(1,hypot(dx,dz))
  const speed=serving?4.1:7.72
  dx*=speed/n;dz*=speed/n
  if(!moving&&assist&&receiving){
   // Ease back into a chase after the player releases the arrows. There
   // is a finite distance the player can cover before the ball arrives.
   const wing=landingSide(path.contact,p)
   const x=path.contact.x-(wing<0?-.771:.891)*p.scale
   const z=path.contact.z+.363*p.scale
   const r=min(13,speed/max(.001,hypot(x-p.x,z-p.z)))
   dx=(x-p.x)*r;dz=(z-p.z)*r
  }
  const gain=1-Math.exp(-dt*(moving?14:21))
  p.vx=lerp(p.vx,dx,gain);p.vz=lerp(p.vz,dz,gain)
  const x=p.x,z=p.z
  p.x=clamp(x+p.vx*dt,serving?(stripe>0?.33:-3.86):-5.727,serving?(stripe>0?3.86:-.33):5.727)
  p.z=clamp(z+p.vz*dt,serving?12.141:1.692,14.839)
  p.vx=(p.x-x)/dt;p.vz=(p.z-z)/dt
  p.phase+=hypot(p.x-x,p.z-z)*2.874
  if(phase==='ready'&&serving)Object.assign(ball,toss(p,1.164))
  if(!receiving)return
  // A serve must bounce. Only an ordinary rally ball can be volleyed.
  const t=path.intercept(p.z-.414)
  // Get underneath a low ball a little earlier, instead of trying to
  // make contact exactly on the court surface.
  contactTime=path.service?max(path.bounce+.048,t):
   t<path.bounce+.031&&t>path.bounce-.081?path.bounce-.081:t
  const reach=path.at(contactTime)
  p.incoming={at:anchor+contactTime,point:reach,side:reach.x<p.x?-1:1,serve:false}
 }
 function tick(dt){
  now+=dt
  position(players[1],now)
  footwork(dt)
  const elapsed=now-anchor
  if(phase==='toss'){
   const remaining=1.017-elapsed
   Object.assign(ball,toss(players[server],max(0,remaining)))
   if(remaining<=.000001){
    if(server===0&&!watch)release()
    play(server,copy(ball),true)
   }
  }else if(phase==='flight'){
   path.at(elapsed,ball)
   if(!bounced&&elapsed>=path.bounce){
    bounced=true;signal('bounce',{ball:path.bounceAt})
   }
   if(elapsed>=contactTime-.000001){
    const mine=receiver===0&&!watch,p=players[0]
    if(mine&&load!=null)release()
    if(mine&&!miss){
     if(!returned)reason='Press Space to return'
     else if((free||stretched)&&(abs(ball.x-p.x)>1.25*p.scale||abs(p.z-ball.z)>.98||ball.y>1.86*p.scale||elapsed>=path.bounce+path.land-.00001)){
      reason=reads>=3?'Try changing sides':'Out of reach'
     }
    }
    if(miss||reason)missBall()
    else play(receiver,copy(ball))
   }
  }else if(phase==='miss'||phase==='break'||phase==='over'){
   late(dt)
   if(phase==='break'&&elapsed>(watch?1.613:1.817)){
    if(winner>=0)score[0]=score[1]=0
    setup()
   }
  }
 }
 function step(dt){
  let remain=dt
  while(remain>.000001){
   const pace=!watch?training?.743:.886:1
   // Let the swing window pass the same way on a 30 Hz laptop and a
   // 120 Hz display. Resolve impacts exactly, not on the following frame.
   const edge=phase==='toss'?1.017+anchor-now:getLeft()
   const d=min(.019,remain*pace,max(.000001,edge))
   tick(d)
   remain-=d/pace
  }
 }
 function reset(){
  winner=-1;cause='';lastWinner=-1;clear()
  score[0]=score[1]=0;best=0;aim=0;choice='drive'
  setup()
 }
 reset()
 if(watch)step(.638+rand()*12.335)
 return {players,score,ball,index,mode,step,input,press,reset,steer,help,charge,release,clear,target:aimPoint,
  get assist(){return assist},get holding(){return load!=null},get free(){return free},
  get power(){return load!=null?energy():((phase==='toss'?serviceShot:phase==='flight'&&receiver===0?returned:committed)?.power??0)},
  get locked(){return phase==='toss'?serviceShot:phase==='flight'&&receiver===0?returned:null},
  get phase(){return phase},get time(){return now},get started(){return anchor},
  get aim(){return aim},get choice(){return choice},get swing(){return returned},
  get rally(){return rally},get best(){return best},get stripe(){return stripe},get cause(){return cause},
  get server(){return server},get receiver(){return receiver},get path(){return path},
  get winner(){return winner},get lastWinner(){return lastWinner},
  get left(){return getLeft()},get reads(){return reads},get beaten(){return miss},
  get ready(){return phase==='flight'&&receiver===0&&!returned&&!miss}}
}
