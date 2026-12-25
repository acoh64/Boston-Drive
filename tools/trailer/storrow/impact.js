// All distances are metres and time is in seconds. The bridge frame is
// level, with +Z pointing up the approach and the strike plate at Z = 0.
import {vanSize} from '../../../freight.js'

const {min,max,cos,sin,atan,exp,abs,PI}=Math
export const HIT=59,FRONT=-3.79,BACK=5.053,HEIGHT=4.115,HALF=1.263
export const clamp=x=>min(1,max(0,x))
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}

// Survey the game geometry rather than using the early game-over trigger.
// The game checks the bumper envelope and the posted limit. The visible
// over-cab box actually reaches the bridge later, and the steel slopes.
export function crossing(scene,g,danger){
 const bridge=g.trails.find(t=>t.name===danger.name+' Overpass')
 const d=bridge.project(danger.x,danger.z).d
 const [sign]=bridge.signs.find(([s,side])=>side<0&&abs(s-d)<2)
 const {x,z,dx,dz}=bridge.sample(sign)
 // Follow the westbound right lane. Its center line turns slightly
 // away from the bridge normal over the last thirty metres.
 const lateral=1.95
 const yaw=Math.atan2(dz,-dx)
 let plate=-Infinity,low=Infinity,edge=0
 const points=scene.getObjectByName(bridge.name+' · steel rails and signs').geometry.attributes.position
 for(let i=0;i<points.count;i++){
  const X=points.getX(i)-x,Z=points.getZ(i)-z,Y=points.getY(i)
  const right=-dx*X-dz*Z,back=dz*X-dx*Z
  if(abs(right)>2.05||back<bridge.width(d)||Y>=bridge.y(d))continue
  plate=max(plate,back);low=min(low,Y);edge=max(edge,right)
 }
 if(!Number.isFinite(plate))throw Error('Missing Dartmouth clearance plate')
 const X=x+dz*plate-dx*lateral,Z=z-dx*plate-dz*lateral
 const ground=g.height(X,Z)
 const toWorld=(u,h,v)=>[X-dx*u+dz*v,ground+h,Z-dz*u-dx*v]
 const road=(u,v)=>g.height(X-dx*u+dz*v,Z-dz*u-dx*v)-ground
 const structure=scene.getObjectByName(bridge.name+' · deck and structure').geometry.attributes.position
 let flange=-Infinity,soffit=Infinity
 for(let i=0;i<structure.count;i++){
  const u=structure.getX(i)-X,v=structure.getZ(i)-Z,y=structure.getY(i)-ground
  if(abs(dx*u+dz*v)>2.12||y<3.36||y>low-ground-.014)continue
  flange=max(flange,u*dz-v*dx);soffit=min(soffit,y)
 }
 if(!(flange<0&&flange>-.3&&HEIGHT>low-ground))throw Error('Moving box must strike the overpass')
 return {X,Z,yaw,ground,road,toWorld,soffit,plateY:low-ground,edge:edge-lateral,flange}
}

const approach=19.85,mass=1000*vanSize.mass,dt=1/600
export function clock(i){
 const t=(i-HIT)/30
 // A short speed ramp gives the peel time to read without a freeze frame.
 return t<0?t:.47*t+.0265*(1-exp(-20*t))+.19*max(0,t-.33)**2
}
function advance(s,t){
 let {v,run,pitch,spin,roll,sway,heave,lift}=s
 const h=min(dt,t-s.time)
 const brake=smooth((s.time-.116)/.118)
 // The header, the roof bows at 690 mm spacing, and the two longitudinal
 // rails resist the cut. The cab and chassis are still moving after impact.
 const bow=(.5+.5*cos(2*PI*run/.69))**5
 const force=v>0?125000+134000*exp(-s.time/.030)+43000*bow+55000*smooth((run-4.25)/1.68):0
 const next=max(0,v-h*(force/mass+brake*7.45))
 run+=h*.5*(v+next)
 // The force above the axles pitches the nose up. The brakes then load
 // the front springs as the truck comes to rest against the bunched metal.
 const load=force/168000
 const torque=.026*load-.012*brake*clamp(v/6)
 spin+=h*(217*(torque-pitch)-13.3*spin)
 lift+=h*(318*(-.028*load-heave)-15.8*lift)
 sway+=h*(261*((.0048+.0037*bow)*load-roll)-12.1*sway)
 Object.assign(s,{v:next,run,pitch:pitch+spin*h,spin,heave:heave+lift*h,lift,roll:roll+sway*h,sway,time:s.time+h})
}
export function motion(t){
 const s={time:min(0,t),v:approach,run:min(0,t)*approach,pitch:0,spin:0,roll:0,sway:0,heave:0,lift:0}
 while(s.time<t-1e-9)advance(s,t)
 return s
}

export function truckPose(site,frame){
 const s=motion(clock(frame))
 const base=-FRONT-s.run
 const {road}=site
 const fl=road(-.944,base-4.31),fr=road(.944,base-4.31)
 const rl=road(-1.087,base+1.85),rr=road(1.087,base+1.85)
 const slope=atan((fl+fr-rl-rr)*.5/vanSize.wheelbase)
 const bank=atan(((fr-fl)/1.888+(rr-rl)/2.174)*.5)
 const pitch=s.pitch+slope,roll=s.roll+bank
 const ch=cos(pitch),sh=sin(pitch),cr=cos(roll),sr=sin(roll)
 // Measure from the projected leading edge of the box, not the bumper.
 const z=base-FRONT*(cos(slope)-1)-sin(slope)*(HEIGHT*cos(bank)-abs(sr*HALF))
 const y=.5*(rl+rr)+1.85*Math.tan(slope)+s.heave
 const rigid=(x,h,w)=>[cr*x-sr*h,y+ch*(cr*h+sr*x)-sh*w,z+sh*(cr*h+sr*x)+ch*w]
 return {...s,y,z,pitch,roll,rigid,site,frame}
}
