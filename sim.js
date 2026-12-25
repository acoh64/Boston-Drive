import {traction} from './drivetrain.js'
import {highlander} from './dynamics/highlander.js'
import {wallResponse} from './impact.js'
import {PI,abs,clamp,hypot,sin,cos} from './roads.js'
export const angle=a=>Math.atan2(sin(a),cos(a))
export function spawn(s,hit,reverse=hit.reverse){
 const yaw=angle(hit.yaw+(reverse?PI:0))
 const {w,road}=hit.s
 const lateral=hit.s.bridge&&road.o?0:w<=3?0:road.o?(w>4.8?1.65:0):Math.min(w*.37,Math.max(1.28,w-3.6),1.86)
 Object.assign(s,{x:hit.x+cos(yaw)*lateral,z:hit.z-sin(yaw)*lateral,yaw,v:0,steer:0,roll:0,pitch:0,brake:false,steering:0,delay:0,yawSpeed:0,spin:0,slip:0,loose:0,burnout:0,staged:0,spinBlock:false,frontSpin:0,rearSpin:0,lock:0,dynamics:null})
}
// Set the axle spacing and the full collision envelope together. Sweeping
// five overlapping footprints also keeps the centre of a long body from
// passing through a bollard while both axles go around it.
export function haul(p,truck){
 p.dynamics=null
 if(!truck){
  for(const k of ['truck','halfWidth','halfLength','mass'])delete p[k]
  return
 }
 const {halfWidth,halfLength,mass}=truck,L=halfLength-halfWidth
 Object.assign(p,{halfWidth,halfLength,mass,truck:{...truck,probes:[0,L,-L,L/2,-L/2]}})
}

// The rental trucks and amphibious vehicles have separate power curves,
// steering racks and course clearances. Keep their long-wheelbase controls.
function truckMotion(p,c,g,road,grade,dt){
 const {gas,brake,hand,turn=0}=c
 const speed=abs(p.v),v=p.v,rig=p.truck
 const grip=g.under||g.submerged?.(p.x,p.z)?1:1-.224*(g.weather?.wet||0)-.48*(g.weather?.snow||0)
 const gravity=9.81*sin(grade)
 const drag=road?.475+.00374*speed*speed:1.131+.0147*speed*speed
 traction(p,gas,brake,hand,speed,grip,road,dt)
 if((brake&&v>.08)||(gas&&v<-.08)||hand){
  p.v=Math.sign(v)*Math.max(0,speed-dt*grip*(hand?9.9:6.748))
  p.delay=brake&&!gas&&!hand?.24:0
 }else if(gas&&!brake){
  const thrust=(rig.thrust||4.25)/(1+speed*.022)
  p.v+=dt*(Math.min(thrust,grip*7.08)-drag-gravity)
  p.delay=0
 }else if(brake&&!gas){
  if(p.delay>0){p.v=0;p.delay-=dt}
  else p.v=Math.max(-5.91,p.v-dt*Math.max(.2,3-drag+gravity))
 }else{
  p.v=Math.sign(v)*Math.max(0,speed-dt*(drag+Math.sign(v)*gravity))
  p.delay=0
 }
 p.v=clamp(p.v,-5.91,rig.limit||27)
 p.brake=!!(brake||hand)
 const rate=turn===0?5.45:3.18
 p.steering+=clamp(turn-p.steering,-dt*rate,dt*rate)
 const target=.707/(1+.0052*speed*speed)*p.steering
 p.steer+=(target-p.steer)*(1-Math.exp(-dt*16))
 p.spin=(p.spin||0)*Math.exp(-dt*4.2)
 const yawRate=p.v*Math.tan(p.steer)/(rig.wheelbase??2.715)*(hand?1.182:1)
 p.yawSpeed=clamp(yawRate+p.spin,-2.15,2.15)
 const drift=yawRate*(hand?.26:Math.min(1,speed*.054)*(1-grip)*.76)+p.spin
 p.slip=clamp(((p.slip||0)+p.v*drift*dt)*Math.exp(-dt*grip*(hand?1.18:road?5.7:3.6)),-13,13)
 if(abs(p.slip)<.004)p.slip=0
 if(abs(p.spin)<.002)p.spin=0
 p.pitch+=(clamp((p.v-v)/dt,-10,7)*.0028-p.pitch)*(1-Math.exp(-dt*8))
 p.roll+=(-p.yawSpeed*v*.0029-p.roll)*(1-Math.exp(-dt*7))
}
const suvProbes=[0,1.36,-1.36]
function step(p,controls,g,dt){
 const rig=p.truck,wheelbase=rig?.wheelbase??2.715
 const road=g.onRoad(p.x,p.z,.75)||!!g.job?.pavement?.(p.x,p.z,.75)
 const x0=p.x,z0=p.z,s=sin(p.yaw),c=cos(p.yaw)
 const dx=wheelbase*.5*s,dz=wheelbase*.5*c
 const height=g.driveHeight||g.height
 const grade=height?Math.atan((height(x0-dx,z0-dz)-height(x0+dx,z0+dz))/wheelbase):0
 let move,slide,dyaw
 if(rig){
  truckMotion(p,controls,g,road,grade,dt)
  move=p.v*dt;slide=p.slip*dt;dyaw=p.yawSpeed*dt
 }else{
  const bank=height?Math.atan((height(x0+.7875*c,z0-.7875*s)-height(x0-.7875*c,z0+.7875*s))/1.575):0
  const d=highlander(p,controls,g,road,grade,bank,dt)
  move=d.move;slide=d.slide;dyaw=d.dyaw
 }
 const mid=p.yaw+dyaw*.5,yaw=angle(p.yaw+dyaw)
 const heading=rig?mid+Math.atan(.49*Math.tan(p.steer)):mid
 const run=move*cos(grade),lateral=rig?yaw:mid
 const x=p.x-sin(heading)*run+slide*cos(lateral),z=p.z-cos(heading)*run-slide*sin(lateral)
 if(abs(move)+abs(slide)+abs(dyaw)>.000001){
  if(!g.inBounds(x,z)){p.v=p.slip=p.spin=p.yawSpeed=0;return 'edge'}
  let sliding=false
  for(const d of rig?.probes||suvProbes){
   const X=x-d*sin(yaw),Z=z-d*cos(yaw)
   if(!rig?.pass?.(X,Z)&&g.collides(X,Z,p.halfWidth)){
    sliding=wallResponse(p,g,X,Z,x,z,yaw,d)
    if(!sliding)return 'wall'
    break
   }
  }
  if(!sliding){
   p.x=x;p.z=z;p.yaw=yaw
   p.dist=(p.dist||0)+hypot(move,slide);p.wheel=(p.wheel||0)+move/(rig?.radius||.36)
  }
  g.driveLevel?.(p)
  g.resolveTraffic?.(p)
  g.streetProps?.impact(p)
  g.cycles?.wands.impact(p)
 }
 g.ride?.step?.(p,dt)
 return null
}
const idle={}
export function physics(p,controls,g,dt){
 if(!(dt>0)||!Number.isFinite(dt))return null
 const n=Math.ceil(dt*100)
 for(let i=0;i<n;i++){
  const result=step(p,controls||idle,g,dt/n)
  if(result)return result
 }
 return null
}
