import {clamp} from '../roads.js'
import {pavementGrip} from './surface.js'

export const base=2.715,mass=1760,front=.558,offset=base*(front-.5),radius=.36
export const g0=9.81,inertia=mass*1.31**2
const cg=.625,rollSplit=.612
const {min,max,sin,cos,atan2,abs,sign,sqrt,exp,PI}=Math
export function smooth(a,b,x){
 const u=clamp((x-a)/(b-a),0,1)
 return u*u*(3-2*u)
}

export function tire(i){
 const steerable=i<2
 const y=(i%2?-1:1)*(steerable?.79:.7825)
 return {steerable,y,x:(steerable?.5:-.5)*base-offset,rest:mass*g0*(steerable?front:1-front)*.5,
  load:0,grip:1,steer:0,extra:0,use:0,scrub:0,slipAngle:0,slipRatio:0,abs:0,tc:0,fx:0,fy:0,omega:0,
  powder:0,pileDrag:0}
}

// Front load rises on braking. With positive lateral acceleration the
// outside (right) tires carry more weight. Apply the geometric + delayed
// sprung transfer before the suspension's local road input, once per step.
export function normalLoads(d,ride,wet,snow,speed,road){
 const normal=mass*g0*cos(d.grade)*cos(d.bank)
 const nose=clamp(front*normal-mass*cg*d.transferX/base,.21*normal,.87*normal)
 const side=mass*cg*d.transferY
 const kind=ride?.profile?.kind||0,wear=ride?.profile?.wear||0
 const paved=pavementGrip(wet,snow,speed,kind,wear)
 const dirt=pavementGrip(wet,snow,speed,6)
 let total=0,grip=0
 for(let i=0;i<4;i++){
  const w=d.wheels[i],f=w.steerable
  const half=.5*(f?nose:normal-nose)
  const shift=clamp(side*(f?rollSplit:1-rollSplit)/(2*w.y),-half,half)
  const surface=(ride?.street?.[i]??road)?paved:dirt
  const load=w.load=(half-shift)*clamp(ride?.contact?.[i]??1,0,2.38)
  w.powder=snow*clamp(ride?.powder?.[i]??0,0,1)
  // Load-sensitive peak friction. Doubling Fz less than doubles the
  // available grip, so the gain outside never quite covers the loss inside.
  w.grip=surface*clamp(1-.085*(load/w.rest-1),.77,1.085)*(1-.085*w.powder)
  total+=load;grip+=load*w.grip
 }
 d.grip=total?grip/total:0
 d.available=grip/mass
 d.normal=normal
 d.snow=snow
}

// Resolve forces in each tire's frame, then sum forces and moment at the
// mass centre. +x forward, +y left, positive yaw turns toward the driver.
export function contactForces(d,p,rate,longitudinal,braking,dt){
 const u=p.v,v=-p.slip+rate*offset,tan=Math.tan(p.steer)
 const r=abs(u),speed=sqrt(u*u+v*v)
 const moving=smooth(.8,3.5,speed)
 const rolling=smooth(2.75,5.25,r)
 const limitYaw=.9*d.grip*g0/max(r,2)
 const w0=rate-clamp(u*tan/(base+.0012*u*u),-limitYaw,limitYaw)
 const beta=atan2(v-rate*base*front,max(2,r))
 // Stability assistance requests outside-front braking when the rear
 // swings wide. Taper the intervention away on deliberate handbrake turns.
 const correction=clamp(1.3*w0*sign(u)-4.1*beta,-1,1)*rolling*(1-p.lock)*smooth(.041,.114,abs(beta))
 const force=longitudinal*mass
 const dragMoment=abs(correction)*.211*mass*g0
 // Leave some grip available for corrections on snow. The coupling
 // still limits each wheel individually over uneven or split surfaces.
 const powerLimit=d.powerLimit=!braking&&force>0?1-.205*d.snow:1
 let fx=0,fy=0,mz=0,absLevel=0,tc=0,scrub=0
 for(let i=0;i<4;i++){
  const w=d.wheels[i],f=w.steerable
  const steer=w.steer=f?atan2(tan,1-w.y*tan/base):0
  const c=cos(steer),s=sin(steer)
  const ux=u-rate*w.y,vy=v+rate*w.x
  const along=ux*c+vy*s,cross=vy*c-ux*s
  const angle=w.slipAngle=atan2(-cross,max(abs(along),1.5))
  const limit=w.load*w.grip
  const lock=f?0:p.lock
  // Electronic brake distribution follows axle load. The centre coupling
  // shares engine torque between axles, equal across each open differential.
  const split=braking?w.load/d.normal:f?.263:.237
  const stability=f&&w.y*correction<0?dragMoment:0
  const demand=force*split-sign(along)*stability
  const requested=demand/max(1,limit)
  const drive=clamp(requested,-1,powerLimit)
  // A saturating slip curve with softer post-peak sliding friction. Scale
  // stiffness independently from peak, so the tire breaks away earlier on
  // snow. A locked rear contact loses most of its cornering authority.
  const stiffness=(f?20.8:23.8)*(.355+.645*w.grip)
  const stretch=angle*stiffness/max(.1,w.grip)
  const y=stretch/sqrt(sqrt(1+stretch**4))*(1-.18*smooth(.13,.58,abs(angle)))*(1-.92*lock)
  // Pressure dumps more quickly than it returns. The proportion of each
  // apply/release cycle spent below peak rises with locking tendency.
  const demandRatio=sqrt((requested/powerLimit)**2+y*y)
  const severity=clamp(demandRatio-1,0,1)*moving
  const release=braking?severity*(1-lock):0
  w.abs+=(release-w.abs)*(1-exp(-dt*(release>w.abs?52:18)))
  w.tc+=((!braking&&force*demand>0?severity:0)-w.tc)*(1-exp(-dt*24))
  const pulse=.5+.5*sin(d.drive.time*PI*24+(f?0:PI))
  const x=drive*(1-w.abs*(.028+.105*pulse))
  const use2=x*x+y*y,scale=1/sqrt(max(1,use2))
  const X=w.fx=limit*x*scale,Y=w.fy=limit*y*scale
  // Displacing piled snow does work even with the brakes released. A
  // wheel in a bank pulls the nose towards that side. The drag builds
  // with speed and fades to zero while manoeuvring into a parking bay.
  const plow=w.pileDrag=sign(along)*min(w.load,w.rest)*w.powder*.16*smooth(3.5,19,abs(along))
  const forward=(X-plow)*c-Y*s,left=(X-plow)*s+Y*c
  fx+=forward;fy+=left;mz+=w.x*left-w.y*forward
  const use=w.use=min(1,sqrt(use2))
  const wheelSpin=f?p.burnout:0
  const ratio=(1-lock)*x*scale*(.025+.081*use**3+.104*w.tc)*(1-.35*w.abs*pulse)
  w.slipRatio=ratio-lock*sign(along)
  w.omega=(along*(1-lock)+abs(along)*ratio)/radius+wheelSpin*42.98
  const scrubAngle=smooth(.038,.2,abs(angle))*smooth(.57,.99,use)
  w.scrub=max(wheelSpin,moving*max(lock,scrubAngle,w.abs*.24,w.tc*.28))*min(1,w.load/w.rest*2)
  absLevel=max(absLevel,w.abs);tc=max(tc,w.tc);scrub=max(scrub,w.scrub)
 }
 d.abs=absLevel;d.tc=tc;d.scrub=scrub;d.stability=correction
 d.fx=fx;d.fy=fy;d.moment=mz
}

export function rotateWheels(d,move,dt){
 for(const w of d.wheels)w.extra=(w.extra+w.omega*dt-move/radius)%(2*PI)
}
