import {pavementGrip} from '../dynamics/surface.js'

const {abs,hypot,min,max,sign,sqrt}=Math

// Two axle patches on a struck car. A parked car scrubs on locked tires.
// A driver braking has more lateral authority until the car is broadside.
// Keep the existing yield limit as a hard cap on the resulting velocity.
export function brakeLoose(c,g,dt,limit=Infinity){
 const {fx,fz,vx,vz,halfLength:l,halfWidth:w,spin}=c
 const speed=hypot(vx,vz)
 const {wet,snow}=g.weather||{}
 const dry=!(wet||snow)||g.under||g.submerged?.(c.x,c.z)||g.departures?.roof(c.x,c.z)
 const budget=9.81*dt*(dry?1:pavementGrip(wet,snow,speed))
 // The axle arm stays within the radius of gyration. Removing all slip
 // at both patches cannot reverse a spin, even at the last step to rest.
 const inertia=(w*w+l*l)/3,arm=min(.61*l,sqrt(inertia))
 const forward=fx*vx+fz*vz,side=fx*vz-fz*vx
 const long=forward*(c.parked?.89:.29)
 const front=side-arm*spin,rear=side+arm*spin
 const a=front*min(1,budget/(hypot(front,long)||1))
 const b=rear*min(1,budget/(hypot(rear,long)||1))
 const lateral=side-(a+b)*.5
 c.spin=spin+(a-b)*.5*arm/inertia
 // Braking can spend only what remains of each axle's friction circle.
 const remaining=sqrt(max(0,budget*budget-a*a))+sqrt(max(0,budget*budget-b*b))
 const u=sign(forward)*max(0,abs(forward)-remaining*(c.parked?.425:.37))
 const k=min(1,max(0,limit)/(hypot(u,lateral)||1))
 c.vx=(fx*u-fz*lateral)*k;c.vz=(fz*u+fx*lateral)*k
 if(abs(c.spin)<.002)c.spin=0
 if(abs(c.vx)+abs(c.vz)<.004)c.vx=c.vz=0
}
