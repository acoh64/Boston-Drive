// Pedestrians use local meters, just like the tires. A walk follows the curb
// offset of its source street. Only a valid junction can connect opposite sides.
import {goTime} from './streets/controls.js'
import {crowd} from './crowd/render.js'
import {dogWalk} from './crowd/leads.js'
import {supporter} from './crowd/jerseys.js'
import {phoneKit} from './crowd/prints.js'
import {sidewalkKit} from './crowd/streetwear.js'
import {cast,faceLandmark,takingIn,pass,bend,curb,project} from './crowd/routes.js'
import {clamp,random} from './roads.js'
import {nearby} from './nearby.js'
const {abs,sin,cos,atan2,sqrt,min,max,PI,hypot}=Math
const skins=[0xffcea5,0xcd8962,0x925639,0xf4b287,0x653c34,0xd9a07e,0xeabe99]
const hair=[0x221b20,0x402824,0x241f22,0xa05230,0xd49651,0x5e3728,0xb5aba0]
const jackets=[0xa22736,0x27446b,0xe48d22,0x146f68,0x75416b,0x2c363e,0xe4c09b,0xd24d34,0x327cb2,0x5c7452,0x5e6a9b,0xe9dfd0]
const pants=[0x33496a,0x202534,0x38323b,0x9d8263,0x202b36,0x345885]
const ink=0x1d212c,white=0xf1e9d8
export function dresser(r){
 const pick=a=>a[Math.floor(r()*a.length)]
 return {scale:.914+.16*r(),build:.88+.28*r(),skin:pick(skins),hair:pick(hair),jacket:pick(jackets),
  pants:pick(pants),accent:pick(jackets),shoes:r()<.62?ink:white,bag:r()<.44,hat:r(),style:r(),scarf:r()<.25,
  shades:r()<.19,beard:r()<.14}
}

function origins(g){
 const starts=nearby([],64),shops=nearby(g.shops||[],32)
 let seed=58019
 for(const s of g.segments){
  const {road,a,b,len}=s
  if(road.n!=='Terminal B'&&a.x>4050&&a.x<4900&&a.z>-1650&&a.z< -690)continue
  if(!road.n||road.b||road.u||road.n==='I-90'||road.n==='Airport Road'||/service|motorway|trunk|_link/.test(road.t)||
     /expressway|parkway|highway|\bbridge\b|tunnel|^Route |Storrow|Soldiers Field|Massachusetts Turnpike/i.test(road.n))continue
  const lo=s.walkA??a.cut+1.14,hi=len-(s.walkB??b.cut+1.14)
  if(hi-lo<3)continue
  const r=random(seed++),center=project(s,len/2,0)
  const main=road.t==='primary'||road.t==='secondary'
  const busy=!shops.within(center.x,center.z,min(80,len*.5+22)).next().done
  const spacing=busy?10:main?14:road.t==='residential'?33:21
  for(const sign of [-1,1]){
   // Short segments have a proportionally smaller chance of a starting point.
   const n=Math.floor((hi-lo+1)/spacing+r())
   for(let i=0;i<n;i++){
    const t=lo+(hi-lo)*(i+.13+r()*.74)/n
    starts.add({...project(s,t,sign*(curb(s,t,sign)+1.22)),seed:seed++,s,sign,t,lo,hi,busy})
   }
  }
 }
 return starts
}

function clear(g,x,z){
 return !g.noWalk?.(x,z)&&!g.rail?.noWalk(x,z)&&!g.sidewalkClaim?.(x,z)&&!g.pedBlocked?.(x,z)&&!g.onRoad(x,z,.36)&&!g.collides(x,z,.37)&&
  (!g.sightlines||g.sightlines.within(x,z,.47).next().done)
}
function facing(p){
 const {dx,dz}=p.s
 if(p.cross||p.wait>0)return atan2(p.sign*dz,-p.sign*dx)
 if(p.join)return atan2(p.join.x-p.x,p.join.z-p.z)
 if(p.pause>0&&p.focus)return faceLandmark(p)
 if(p.pause>0&&!p.phone&&!p.leash&&p.role!=='runner')return atan2(-p.sign*dz,p.sign*dx)
 return atan2(p.dir*dx,p.dir*dz)
}
function street(p,g){
 // The approach limits are the painted walk centers on surveyed roads.
 const {s,dir,t,sign,lane}=p
 const node=dir>0?s.b:s.a
 if(s.paint&&!s.paint[dir>0?3:0])return false
 if(!node.junction||s.w<=2.65||(dir>0&&p.hi-p.lo<4.72))return false
 const far=g.desktop?curb(s,t,-sign)+p.offset:lane
 const dest=project(s,t,-sign*far)
 if(!clear(g,dest.x,dest.z))return false
 // Enter a signalised crossing on the red phase for this street.
 let pace=0
 if(node.light&&g.walkPhase){
  const t=g.walkPhase(node,s.dx,s.dz)
  if(t>=goTime)return false
  pace=(far+lane)/(13.49-t)
  if(pace>2.74)return false
 }else if(node.light&&g.signalSpeed){
  const d=10+node.w
  if(!Number.isFinite(g.signalSpeed(node.x-dir*s.dx*d,node.z-dir*s.dz*d,dir*s.dx,dir*s.dz,2.3)))return false
 }
 for(let f=1;f<lane+far;f+=1.5){
  const {x,z}=project(s,t,sign*(lane-f))
  if(g.noWalk?.(x,z)||g.rail?.noWalk(x,z)||g.water.contains(x,z)||g.solids.contains(x,z)||g.trafficNear?.(x,z,.58,1.8))return false
  const player=g.player,a=-sin(player.yaw),b=-cos(player.yaw)
  const along=(x-player.x)*a+(z-player.z)*b,lateral=(x-player.x)*b-(z-player.z)*a
  if(abs(lateral)<1.85&&abs(along-clamp(along, min(0,player.v*1.55),max(0,player.v*1.55)))<3.9)return false
 }
 if(g.desktop){p.homeLane=lane;p.lane=far;p.crossPace=pace}
 return true
}

function step(p,dt,g,people){
 const {s,dir,sign,lane}=p
 const player=g.player
 const X=p.x-player.x,Z=p.z-player.z
 p.range=g.onFoot?hypot(g.onFoot.x-p.x,g.onFoot.z-p.z):hypot(X,Z)
 const a=-sin(player.yaw),b=-cos(player.yaw)
 const fore=X*a+Z*b,side=X*b-Z*a
 const alarm=abs(side)<2.15&&abs(fore)<4+abs(player.v)*1.18&&fore*player.v>1
 p.react=max(0,p.react-dt)
 if(alarm||p.honk){
  if(p.react===0&&p.cool<=0){p.react=1.52;p.cool=3.3}
  if(!p.cross&&p.cool>2.7&&p.wait<=0){
   // Step back from the curb and turn to look at the driver.
   p.pause=max(p.pause,.52);p.phone=false
   if(!p.join&&(fore*player.v<=0||abs(side)>1.52))p.retreat=.39
  }
  p.honk=false
 }
 p.cool-=dt
 if(g.desktop)takingIn(p,dt,g)
 let x=p.x,z=p.z,t=p.t,d=p.d,turn=null,atEnd=false,finished=false
 const hurry=p.cross&&(p.react>0||alarm)
 const distance=(hurry?3.24:p.cross?max(p.pace+.34,p.crossPace||0):p.pace)*dt
 if(p.join&&p.pause<=0){
  const j=p.join,dx=j.x-p.x,dz=j.z-p.z,L=hypot(dx,dz)
  finished=L<=distance
  turn=finished?j:{x:p.x+dx*distance/L,z:p.z+dz*distance/L}
 }else if(p.cross){
  d-=distance
  if(d<=-lane)d=-lane
 }else if(p.wait>0){
  p.wait-=dt
  if(p.wait<=0){
   if(street(p,g))p.cross=true
   else if(!g.desktop||!bend(p,g,clear)){p.dir*=-1;p.pause=.5}
  }
 }else if(p.pause>0){
  p.pause-=dt
  if(p.retreat>0)d+=min(p.retreat,dt*.97)
  if(p.pause<=0)p.retreat=0
 }else{
  let wanted=lane
  if(g.desktop)wanted=pass(p,people,g,clear,dt)
  else if(g.pedBlocked){
   const ahead=clamp(t+dir*.842,p.lo,p.hi),probe=project(s,ahead,sign*lane)
   if(g.pedBlocked(probe.x,probe.z,.49)){
    for(const span of [.595,-.595,.957,-.94]){
     if(lane+span<s.w+.488)continue
     const q=project(s,ahead,sign*(lane+span))
     if(clear(g,q.x,q.z)){wanted=lane+span;break}
    }
   }
  }
  const limit=g.desktop?dt*min(1.951,p.pace*.79):dt*1.16
  d+=clamp(wanted-d,-limit,limit)
  const along=g.desktop?sqrt(max(0,distance*distance-(d-p.d)**2)):distance
  t=clamp(t+dir*along,p.lo,p.hi)
  atEnd=t===p.lo||t===p.hi
  if(!g.desktop&&atEnd){
   const node=dir>0?s.b:s.a
   if(node.junction&&p.rand()<.78)p.wait=.45+p.rand()*1.2
   else{p.dir*=-1;p.pause=.44+p.rand()*1.4;p.phone=p.rand()<.49}
  }
 }
 const next=turn||(p.join?p:project(s,t,sign*d))
 x=next.x;z=next.z
 const occupied=(X,Z)=>abs(X*a+Z*b)<2.99&&abs(X*b-Z*a)<1.54
 let blocked=occupied(x-player.x,z-player.z)||g.onFoot&&hypot(x-g.onFoot.x,z-g.onFoot.z)<.59||g.trafficNear?.(x,z,.34,.1)
 if(!blocked)for(const q of people){
  if(q!==p&&(q.x-x)**2+(q.z-z)**2<.66**2&&(q.x-x)**2+(q.z-z)**2<(q.x-p.x)**2+(q.z-p.z)**2){
   blocked=true;break
  }
 }
 if(!p.cross&&!blocked&&(x!==p.x||z!==p.z)&&!clear(g,x,z))blocked=true
 if(blocked){
  // Turn away from obstacles. In a crossing, go back toward the free curb
  // if blocked by a newly parked vehicle, never walk through it.
  p.stuck+=dt
  if(p.cross&&p.stuck>.78){
   p.sign*=-1;p.d*=-1;p.stuck=0
   if(g.desktop){const d=p.lane;p.lane=p.homeLane;p.homeLane=d}
  }
  else if(p.join&&p.pause<=0){
   // If two people meet on a corner, retrace the partial connector.
   // Snapping to the old sample could move metres in a single tick.
   const dest=project(s,t,sign*d)
   p.join={...dest,dir:-dir,scan:0}
   p.pause=.23+.344*p.rand()
  }else if(!p.cross&&p.pause<=0){
   p.scan=0
   p.dir*=-1;p.wait=0;p.retreat=0;p.pause=.7+p.rand()*.78
   if(p.stuck>2.4){p.lane=curb(s,t,sign)+.82+p.rand()*1.05;p.stuck=0}
  }
  if(p.retreat>0)p.retreat=0
 }else{
  const travelled=hypot(p.x-x,p.z-z)
  if(travelled>.00001){
   p.stuck=0;p.phase+=travelled*(p.role==='runner'?3.716:4.78)/p.scale
   if(p.retreat>0)p.retreat=max(0,p.retreat-travelled)
  }
  p.x=x;p.z=z;p.t=t;p.d=d
  if(finished){
   Object.assign(p,p.join)
   p.join=null
  }else if(g.desktop&&atEnd){
   const node=dir>0?s.b:s.a
   p.lane=p.d
   if(node.junction&&p.rand()<.573)p.wait=.45+p.rand()*1.2
   else if(!bend(p,g,clear)){
    if(node.junction)p.wait=.45+p.rand()*1.2
    else{
     p.dir*=-1;p.pause=p.role==='runner'?.17:.441+p.rand()*1.398
     p.phone=!p.leash&&p.role!=='runner'&&p.rand()<.524
    }
   }
  }else if(p.cross&&d<=-lane){
   p.cross=false;p.sign*=-1;p.d=lane;p.dir*=-1;p.pause=.29;p.scan=0
  }
 }
 const moving=!blocked&&(p.cross||(p.pause<=0&&p.wait<=0)||p.retreat>0)
 p.motion+=clamp((moving?1:0)-p.motion,-dt*6,dt*6)
 const target=p.react>0&&!p.cross?atan2(-X,-Z):facing(p)
 p.yaw+=clamp(atan2(sin(target-p.yaw),cos(target-p.yaw)),-dt*5,dt*5)
}

export function pedestrians(scene,g,mobile=false){
 const limit=mobile?36:g.desktop?88:64,radius=mobile?78:104
 const starts=origins(g),active=new Set(),people=[],render=crowd(scene,limit,{kit:g.desktop?sidewalkKit:phoneKit})
 let lastX=Infinity,lastZ=Infinity,clock=0,notify=0
 const pets=g.desktop?dogWalk(scene,limit):null,draw=()=>render(people,g,clock)
 function paint(dt){
  if(pets)pets(people,g,clock,dt,draw)
  else draw()
 }
 function populate(x,z,fresh){
  const candidates=[]
  for(const o of starts.within(x,z,radius+5)){
   if(active.has(o))continue
   const range=hypot(x-o.x,z-o.z)
   if(range<3.8||(!fresh&&range<radius*.32))continue
   candidates.push({o,range})
  }
  candidates.sort((a,b)=>a.range-b.range)
  for(const {o,range} of candidates){
   if(people.length>=limit)break
   const {s,sign,t}=o,r=random(o.seed*48391)
   for(const offset of [1.03+r()*.86,.8,1.94]){
    const lane=(g.desktop?curb(s,t,sign):s.w)+offset,{x:X,z:Z}=project(s,t,sign*lane)
    if(!clear(g,X,Z)||g.trafficNear?.(X,Z,.44,0)||people.some(q=>(X-q.x)**2+(Z-q.z)**2<2.2**2))continue
    const pause=r()<(o.busy?.27:.13)?3+r()*15:0
    const p={...o,...dresser(r),origin:o,x:X,z:Z,d:lane,lane,dir:r()<.5?-1:1,rand:r,range,phase:r()*2*PI,
     cam:g.cambridge(X,Z),pace:1.04+r()*.62,motion:pause?0:1,cross:false,stuck:0,wait:0,react:0,cool:0,
     age:fresh?1:0,pause,phone:r()<.53,retreat:0}
    if(g.desktop){
     p.offset=offset;p.track=lane;p.scan=0
     cast(p,g)
    }
    supporter(p,p.seed,X,Z)
    p.yaw=facing(p)
    people.push(p);active.add(o);break
   }
  }
  lastX=x;lastZ=z
 }
 function reset(){
  people.length=0;active.clear();lastX=lastZ=Infinity;notify=clock=0
  paint(0)
 }
 function update(dt=0){
  if(!g.player||!Number.isFinite(g.player.x))return
  const {x,z}=g.onFoot||g.player
  dt=clamp(dt,0,.1)
  if(hypot(x-lastX,z-lastZ)>radius*.65)reset()
  clock+=dt
  if(hypot(x-lastX,z-lastZ)>7){
   for(let i=people.length-1;i>=0;i--){
    const p=people[i]
    if(hypot(x-p.x,z-p.z)>radius+3||g.noWalk?.(p.x,p.z)){
     active.delete(p.origin);people.splice(i,1)
    }
   }
   populate(x,z,!Number.isFinite(lastX))
  }
  for(const p of people){
   if(dt>0)step(p,dt,g,people)
   p.age+=dt
   p.alpha=clamp(min(p.age*2.3,(radius-p.range)/15),0,1)
  }
  paint(dt)
 }
 function horn(){
  for(const p of people)if(p.range<18)p.honk=true
 }
 g.bikeBell=(rider)=>{
  const a=-sin(rider.yaw),b=-cos(rider.yaw)
  for(const p of people){
   if(p.range>13)continue
   const x=p.x-rider.x,z=p.z-rider.z
   if(x*a+z*b>-.4&&abs(x*b-z*a)<2.64)p.honk=true
  }
 }
 // Distance from the bumper to a protected corridor in front of the car.
 // Include the next step of a crossing walker but leave adjacent sidewalks free.
 function clearance(x,z,fx,fz,half,width,maxDist){
  let gap=Infinity
  for(const p of people){
   const X=p.x-x,Z=p.z-z
   const along=X*fx+Z*fz
   if(along<0||along>maxDist+half+1)continue
   const across=X*fz-Z*fx
   if(abs(across)<width||p.cross&&abs(across)<width+1.2&&across*p.sign*(p.s.dx*fx+p.s.dz*fz)<0)
    gap=min(gap,along-half-.88)
  }
  return gap
 }
 g.walkerOccupied=(x,z,yaw,halfLength,halfWidth)=>{
  const a=sin(yaw),b=cos(yaw)
  if(g.onFoot&&!g.transit?.riding){
   const X=g.onFoot.x-x,Z=g.onFoot.z-z
   if(abs(X*a+Z*b)<halfLength+.37&&abs(X*b-Z*a)<halfWidth+.37)return true
  }
  for(const p of people){
   const X=p.x-x,Z=p.z-z
   if(abs(X*a+Z*b)<halfLength+.37&&abs(X*b-Z*a)<halfWidth+.37)return true
  }
  return false
 }
 g.walkerLimit=(x,z,fx,fz,half)=>{
  let gap=clearance(x,z,fx,fz,half,1.63,23)
  if(g.onFoot&&!g.transit?.riding){
   const X=g.onFoot.x-x,Z=g.onFoot.z-z,f=X*fx+Z*fz
   if(f>0&&abs(X*fz-Z*fx)<1.76)gap=min(gap,f-half-.94)
  }
  return gap===Infinity?gap:min(max(0,gap*1.5),sqrt(max(0,gap)*12))
 }
 // The Highlander gets a crossing warning only. AI traffic uses walkerLimit.
 function warn(p,controls,dt){
  if(!(dt>0)||clock<notify)return
  const speed=abs(p.v),direction=speed>.001?Math.sign(p.v):controls.brake?-1:1
  const range=speed*speed/21+speed*dt+1.65
  const gap=clearance(p.x,p.z,-sin(p.yaw)*direction,-cos(p.yaw)*direction,2.39,1.48,range)
  // Handbrake slides and impacts can also send the car sideways.
  let sliding=false
  if(abs(p.slip)>.04){
   const side=Math.sign(p.slip)
   const edge=clearance(p.x,p.z,cos(p.yaw)*side,-sin(p.yaw)*side,.95,2.79,4)
   sliding=edge<.22+p.slip*p.slip/32
  }
  if(sliding||gap<=range&&(speed>.6||controls.brake||controls.gas)){
   g.onYield?.()
   notify=clock+.8
  }
 }
 return {update,horn,reset,warn,forEach:fn=>people.forEach(fn)}
}
