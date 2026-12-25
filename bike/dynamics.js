// Wheel separation and tyre radius match the model. Distances in metres,
// positive yaw to the left, with the bike pointing down -Z at zero.
import {clamp} from '../roads.js'
import {angle} from '../sim.js'

const {sin,cos,abs,min,max,hypot,atan2,exp,tan,sign,ceil}=Math
const axle=.555, gravity=9.81
const ease=(n,target,k,dt)=>n+(target-n)*(1-exp(-k*dt))

export function bicycleState(){
 return {speed:0,steer:0,lean:0,pitch:0,grade:0,spin:0,crank:.11,effort:0,brake:0,bell:0,
  distance:0,peak:0,climb:0,energy:1,time:0,rest:0,stopped:0,hit:0,skid:0}
}

export function incline(p,height){
 const dx=axle*sin(p.yaw),dz=axle*cos(p.yaw)
 return clamp(atan2(height(p.x-dx,p.z-dz)-height(p.x+dx,p.z+dz),axle*2),-.365,.365)
}

// The world adapter keeps this testable without a WebGL context. It must
// advance the current deck only for accepted positions (bridges can cross
// other trails, streets or open water at the very same map coordinates).
export function pedal(p,b,controls,world,seconds){
 if(!(seconds>0))return
 const {turn=0,gas=false,brake=false,hand=false,sprint=false}=controls
 const {height,free,advance,wet=0,snow=0}=world
 const grip=clamp(1-.217*wet-.465*snow,.38,1)
 const grade=incline(p,height)
 b.grade=grade
 b.pitch=ease(b.pitch,grade,8.2,seconds)
 b.hit=max(0,b.hit-seconds)
 b.bell=max(0,b.bell-seconds*3.33)
 // Hold the brake at a full stop. S for a little longer backs the bike up
 // with a foot on the ground, useful when leaving a crowded station.
 const stop=hand||brake&&b.speed>0||gas&&b.speed<0
 if(!brake||gas||hand||b.speed>.001)b.stopped=0
 else b.stopped+=seconds
 const back=b.stopped>.33
 const push=gas&&!brake&&!hand
 const burst=push&&sprint&&b.energy>0?min(1,b.energy*4):0
 b.brake=ease(b.brake,stop?1:0,18,seconds)
 b.effort=ease(b.effort,push?.67+.33*burst:0,10,seconds)
 const count=ceil(seconds*96),dt=seconds/count
 let distance=0
 for(let step=0;step<count;step++){
  const v=b.speed,s=abs(v)
  b.steer=ease(b.steer,turn*.737/(1+.054*s*s),turn?9.5:14,dt)
  // Aerodynamic drag grows with v². Pull at the wheel is force-limited
  // at launch, then power-limited. Freewheeling won't roll backwards.
  const resist=.125+.0115*s*s+snow*.42,gravityAlong=gravity*sin(grade)
  if(hand||brake&&v>0||gas&&v<0)b.speed=sign(v)*max(0,s-dt*grip*(hand?7.43:5.18))
  else if(back)b.speed=max(-1.43,v-dt*2.35)
  else if(v<0)b.speed=min(0,v+dt*3.84)
  else if(push){
   const pull=(2.92+burst*1.31)/(1+.049*s*s)
   b.speed=clamp(v+dt*(min(grip*5.41,pull)-resist-gravityAlong),0,16.7)
  }else if(s>.006)b.speed=max(0,min(16.7,s-dt*(resist+gravityAlong)))
  else b.speed=0

  // At walking speed, put one foot down to pivot. When rolling use the
  // wheelbase and steering lock, limiting lateral force on slick roads.
  const rate=b.speed*tan(b.steer)/(2*axle)
  const limit=min(1.96,(6.39*grip+.41)/max(1,s))
  const yawRate=clamp(rate,-limit,limit)+turn*1.61*max(0,1-s/1.32)
  const yaw=angle(p.yaw+dt*yawRate)
  const lean=clamp(atan2(b.speed*yawRate,gravity),-.51,.51)
  b.lean=ease(b.lean,lean,8.61,dt)
  b.skid=ease(b.skid,hand&&s>3.2?min(1,s/8):0,14,dt)
  p.yaw=yaw
  if(!b.speed)continue
  const d=b.speed*dt,fx=-sin(yaw),fz=-cos(yaw)
  let x=p.x+d*fx,z=p.z+d*fz
  const over=sign(d)*axle,leadX=x+fx*over,leadZ=z+fz*over
  if(!free(x,z)||!free(leadX,leadZ)){
   // Only deflect grazing contact. A head-on hit stops the bike. A
   // stopped rider can rotate or push off backwards from the same place.
   if(abs(fz)>.87&&free(p.x,z)&&free(leadX-d*fx,leadZ))x=p.x
   else if(abs(fx)>.87&&free(x,p.z)&&free(leadX,leadZ-d*fz))z=p.z
   else {
    if(abs(b.speed)>1.56&&!b.hit){world.bump?.(s);b.hit=.72}
    b.speed=0
    continue
   }
   b.speed*=.992
  }
  const moved=hypot(p.x-x,p.z-z)
  p.x=x;p.z=z
  advance?.(p)
  distance+=moved
  b.spin+=sign(d)*moved
  b.climb+=max(0,sin(grade)*sign(d)*moved)
  b.peak=max(b.peak,abs(b.speed))
 }
 if(distance>0)b.time+=seconds
 b.distance+=distance
 if(burst&&distance>.0001){b.energy=max(0,b.energy-seconds*.096);b.rest=1.4}
 else if(b.rest>0)b.rest-=seconds
 else b.energy=min(1,b.energy+seconds*(push?.057:.127))
 // Relax the cadence as the auto hub shifts up. The rear hub disengages
 // while coasting and the pedals keep their last position.
 b.crank+=min(distance*2.35,seconds*(6.91+burst*2.77))*min(1,b.effort*1.62)
}
