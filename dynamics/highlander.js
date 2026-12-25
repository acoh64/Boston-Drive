import {clamp} from '../roads.js'
import {driveState,driveStep,traction} from '../drivetrain.js'
import {limitPlayerSpeed} from '../impact.js'
import {base,offset,mass,g0,inertia,smooth,tire,normalLoads,contactForces,rotateWheels} from './tires.js'

const {abs,min,max,sin,cos,exp,sign,tan,hypot}=Math

function start(){
 return {drive:driveState(),wheels:[0,1,2,3].map(tire),grade:0,bank:0,
  transferX:0,transferY:0,ax:0,ay:0,grip:1,abs:0,tc:0,scrub:0,
  rollRate:0,pitchRate:0,rate:0,spin:0,move:0,slide:0,dyaw:0,catch:0}
}

// A small initial steering rate gives keyboard taps a usable centre.
// A full hold at crawling speed can still reach the mechanical lock.
function rack(p,turn,speed,dt){
 const rate=turn===0?5.45:3.18
 p.steering+=clamp(turn-p.steering,-dt*rate,dt*rate)
 const highway=smooth(22,28,speed)
 const parking=.585-.026*max(0,speed-1)
 const stop=parking+smooth(4.2,6.5,speed)*(.56/(1+.0106*speed*speed)-parking)
 const input=abs(p.steering)
 const gain=1+1.46*highway*(1-input)/(1+.5*input)
 p.steer+=(stop*gain*p.steering-p.steer)*(1-exp(-dt*(16+9*highway)))
}

// Resolve the longitudinal pedal request independently of available grip.
// The old governor and acceleration curve remain game tuning. Only the
// actual rolling and air losses remain at lift-off, without governor drag.
function pedals(d,p,c,road,dt){
 const {gas,hand,brake}=c
 const speed=abs(p.v),opposite=(brake&&p.v>.08)||(gas&&p.v<-.08)
 const resistance=opposite?.128:.66
 const rough=opposite?.68+.0005*speed*speed:min(5.78,2.45+.022*speed*speed)
 const drag=road?resistance+(.00033+.00042*d.snow)*speed*speed:rough
 const decel=sign(p.v)*drag
 d.braking=!!(hand||opposite)
 d.hold=false
 d.drag=decel
 p.brake=!!(brake||hand)
 if(d.braking){
  p.delay=brake&&!gas&&!hand?.24:0
  return -sign(p.v)*max(0,9.45-drag)
 }
 if(brake&&!gas){
  if(p.delay>0){p.delay=max(0,p.delay-dt);d.hold=true;return 0}
  // Reverse with substantial lock is inherently unstable once the
  // steering axle starts to slide. Lift before demanding a tighter circle
  // than the surface allows, retaining full torque for straight hill starts.
  const corner=speed*speed*abs(tan(p.steer))/(base*g0*max(.1,d.grip))
  return -max(.2+drag,3.73)*(1-.99*smooth(.65,.94,corner))
 }
 p.delay=0
 if(gas&&!brake){
  const t=d.drive
  // Mild midrange torque rise offsets the two changes en route to 60 mph.
  const torque=6+.112*smooth(9,14,speed)*(1-smooth(24,28,speed))
  const power=road?torque/(1+speed*.0125)-.00237*speed*speed:5.6/(1+speed*.019)
  const response=1-(.15+.49*d.snow)*(1-t.throttle)
  return power*t.transfer*response+p.burnout*1.071
 }
 if(!p.v)d.hold=true
 return 0
}

function body(p,d,dt){
 // Pitch under drive and dive, and roll outwards in turns. The sprung
 // response and the rapid geometric part of lateral transfer have different
 // time scales. Gravity alone doesn't compress the suspension downhill.
 const pitch=clamp(d.ax,-11,7)*.00363
 const roll=-clamp(d.ay,-11,11)*.00521
 d.pitchRate+=dt*((pitch-p.pitch)*116-13.4*d.pitchRate)
 d.rollRate+=dt*((roll-p.roll)*94-11.38*d.rollRate)
 p.pitch+=dt*d.pitchRate;p.roll+=dt*d.rollRate
 d.transferX=.55*d.ax+.45*p.pitch/.00363
 d.transferY=.46*d.ay-.54*p.roll/.00521
}

// Space is deliberately more forceful than a parking brake in the game.
// Retain the controllable slide, with a lower yaw cap on loose surfaces
// and a progressively slipping rear axle. Releasing it restores tire forces.
function handbrake(p,d,powered,dt){
 const speed=abs(p.v),grip=max(.1,d.grip),coefficient=powered?5.91:12.6
 const v=sign(p.v)*max(0,speed-dt*(grip*coefficient+sign(p.v)*g0*sin(d.grade)))
 const steering=v*tan(p.steer)/base
 const yaw=clamp(steering*(1.83+.08*smooth(4,10,speed)+.28*p.loose)*(.63+.37*grip)+p.spin,-2.15,2.15)
 const sideways=(p.slip+(p.v*yaw-d.fy/mass)*dt)*exp(-dt*grip*.93)
 const limit=max(2.37,abs(v)*.49)
 const slide=clamp(sideways,-limit,limit)
 const active=smooth(1.6,3.6,speed)
 p.slip=clamp(slide*active-.5*base*steering*(1-active),-13,13)
 d.catch=max(d.catch,active)
 d.dyaw=yaw*dt
 d.move=v*dt
 d.slide=p.slip*dt
 p.yawSpeed=yaw
 p.v=v
 d.ax=(v-d.u0)/dt+(v?g0*sin(d.grade):0)
 d.ay=d.fy/mass
}

// At parking speed, seek the no-slip velocity only as far as the tire
// reactions will allow. Intersect the line a + t*change with the traction
// circle. A fast reversal of the wheel on snow can then break the car loose.
function remaining(t,ax,ay,x,y,limit){
 if((ax+t*x)**2+(ay+t*y)**2<=limit*limit)return t
 const a=x*x+y*y,b=ax*x+ay*y
 if(a<1e-10)return 0
 const k=b*b-a*(ax*ax+ay*ay-limit*limit)
 return clamp((Math.sqrt(max(0,k))-b)/a,0,t)
}

function roll(p,d,command,dt){
 const u=p.v,r=d.rate,slip=p.slip
 const gravity=g0*sin(d.grade)
 let ax=d.fx/mass-d.drag,ay=d.fy/mass
 const speed=hypot(u,slip)
 const catchRate=d.catch*14
 let yawRate=clamp((r+d.moment/inertia*dt)*exp(-dt*catchRate),-2.15,2.15)
 let vx=u+(ax-gravity)*dt
 let vy=-slip+r*offset+(ay+g0*sin(d.bank))*dt
 // The parking solution is the no-side-slip limit of the tire model. Blend
 // away from it before road speeds and whenever an impact breaks traction.
 const loose=smooth(.67,.36,d.grip)
 const roll=smooth(4.65-1.35*loose,7.2-1.56*loose,speed)
 const hit=smooth(.32,1.6,abs(p.spin)+abs(slip+base*r*.5))
 const relax=max(roll,hit)
 if(relax<1){
  const stick=relax?1-exp(-dt*18*(1-relax)/relax):1
  const crawl=d.braking||!command?ax:clamp(command,-d.available,d.available*d.powerLimit)-d.drag
  const low=d.hold?0:u+(crawl-gravity)*dt
  const park=low*tan(p.steer)/base,vi=(base*.5+offset)*park
  const shift=(r+park)*.5*dt
  const x=(cos(shift)*low-sin(shift)*vi-vx)/dt
  const y=(sin(shift)*low+cos(shift)*vi-vy)/dt
  const k=remaining(stick,ax,ay,x,y,d.available)
  vx+=k*x*dt;vy+=k*y*dt
  ax+=k*x;ay+=k*y
  yawRate+=(park-yawRate)*k
 }
 // Apply the impulse, then rotate velocity into the new body axes. Unlike
 // Euler integration of the yaw cross terms, rotation cannot add energy.
 const delta=(r+yawRate)*.5*dt
 let next=cos(delta)*vx+sin(delta)*vy
 let side=sin(delta)*vx-cos(delta)*vy+yawRate*offset
 if(d.hold||(!command||d.braking)&&u*next<0)next=0
 if(command&&abs(u)<.08&&!d.braking)next=sign(command)*max(0,sign(command)*next)
 next=limitPlayerSpeed(next)
 if(abs(side)<.0001)side=0
 if(abs(yawRate)<.00001)yawRate=0
 p.slip=clamp(side,-13,13)
 p.yawSpeed=yawRate
 p.v=next
 d.dyaw=(r+yawRate)*.5*dt
 d.move=(u+next)*.5*dt
 d.slide=(slip+p.slip)*.5*dt
 d.ax=d.hold?0:ax
 d.ay=d.hold?0:ay
 d.catch*=exp(-dt*4.32)
}

export function highlander(p,c,g,road,grade,bank,dt){
 const d=p.dynamics??=start()
 d.grade=grade;d.bank=bank
 p.v??=0
 const speed=abs(p.v)
 const inside=g.under||g.submerged?.(p.x,p.z)||g.departures?.roof?.(p.x,p.z)
 const wet=inside?0:clamp(g.weather?.wet||0,0,1),snow=inside?0:clamp(g.weather?.snow||0,0,1)
 p.spin??=0;p.slip??=0;p.yawSpeed??=0
 p.steer??=0;p.steering??=0;p.roll??=0;p.pitch??=0
 if(!p.v&&!p.slip&&!p.spin)p.yawSpeed=0
 const added=p.yawSpeed===d.rate?p.spin-d.spin:0
 d.rate=p.yawSpeed+added
 d.u0=p.v
 normalLoads(d,g.ride,wet,snow,speed,road)
 const powered=traction(p,c.gas,c.brake,c.hand,speed,max(.25,d.grip),road,dt)
 driveStep(d.drive,p,c,dt)
 const command=pedals(d,p,c,road,dt)
 rack(p,clamp(c.turn||0,-1,1),speed,dt)
 contactForces(d,p,d.rate,command,d.braking,dt)
 p.spin*=exp(-dt*4.2)
 if(abs(p.spin)<.002)p.spin=0
 if(c.hand)handbrake(p,d,powered,dt)
 else roll(p,d,command,dt)
 d.rate=p.yawSpeed;d.spin=p.spin
 rotateWheels(d,d.move,dt)
 body(p,d,dt)
 return d
}
