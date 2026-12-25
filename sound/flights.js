import {clamp} from '../roads.js'
import {wave,bands,loop,hz} from './kernels.js'
const {PI,sin,cos,sqrt,hypot,exp,max}=Math

// Source and listener in world metres. For a moving source the arrival
// direction points to the position at emission, slightly behind the plane.
export function approach(jet,listener,yaw,out={}){
 const c=343,u=jet.vx,v=jet.vy,w=jet.vz
 const {x,y,z}=jet
 let dx=x-listener.x,dy=y-listener.y,dz=z-listener.z
 const dot=u*dx+v*dy+w*dz
 const rr=dx*dx+dy*dy+dz*dz
 const delay=rr/max(.001,dot+sqrt(dot*dot+(c*c-u*u-v*v-w*w)*rr))
 dx-=delay*u;dy-=delay*v;dz-=delay*w
 const r=max(1,hypot(dx,dy,dz))
 const closing=(dx*u+dy*v+dz*w)/r
 const listenerSpeed=(dx*listener.vx+dy*listener.vy+dz*listener.vz)/r
 out.distance=r
 out.towards=-closing/max(1,hypot(u,v,w))
 out.delay=delay
 out.pitch=clamp((c+listenerSpeed)/(c+closing),.68,1.576)
 out.pan=clamp((dx*cos(yaw)-dz*sin(yaw))/r,-.923,.923)
 return out
}

// Low-frequency jet wash and the much more directional compressor
// whine. The two spools run fractionally out of sync.
export function turbine(exhaust){
 const t=exhaust?4.796:3.974
 const w=wave(t)
 if(exhaust)bands(w,8603,[37,.695,.76],[73,1.08,.964],[124,.94,.86],[231,.76,.614],
  [494,1.247,.381],[881,.766,.28],[2471,1.044,.176],[5691,.763,.061])
 else bands(w,4587,[241,.54,.682],[618,.832,.931],[1621,.76,.715],[2547,1.91,.698],
  [3984,.83,.651],[6013,1.048,.293],[8023,1.167,.135])
 const airy=bands(wave(t),456,[4,.716,1],[13,.872,.61],[31,.771,.32])
 let phase=.13,other=2.17
 for(let k=0;k<w.length;k++){
  const s=k/hz,power=.849+.149*sin(s*3.56)+.073*airy[k]
  const a=2*PI/hz
  phase+=a*(71.16+.248*sin(12.9*s)+.189*airy[k])
  other+=a*(71.93+.201*sin(9.211*s)+.082*airy[k])
  if(exhaust){
   const fan=.27*(sin(phase)+sin(other))+.179*sin(phase*2)+.147*sin(other*3)
   w[k]=w[k]*(1.27+.205*airy[k])+fan*power*2.342
  }else{
   const blade=sin(phase*24)*.237+sin(other*24)*.227+sin(phase*48)*.072+sin(phase*23)*.055
   let whirr=sin(phase*5.81)*.439+sin(other*11.47)*.263
   for(let j=3;j<12;j++)whirr+=.464*(sin(j*phase)+sin(j*other+.5*j))/sqrt(j)
   w[k]=w[k]*(.794+.125*airy[k])+(blade+whirr)*power
  }
 }
 return loop(w)
}
const rumble=()=>turbine(true),inlet=()=>turbine(false)
export function flightSound(g,board){
 const listener={},value={}
 return (ear,cam,yaw,cabin,sheltered)=>{
  if(!g.flights)return
  const speed=ear===g.player?ear.v||0:0
  listener.x=ear.x;listener.z=ear.z
  listener.y=cam.position.y
  listener.vx=-sin(ear.yaw||0)*speed;listener.vz=-cos(ear.yaw||0)*speed;listener.vy=0
  const floor=sheltered?.04:cabin?.581:1
  for(let i=0;i<g.flights.length;i++){
   const q=g.flights[i]
   const {pan,delay,pitch,towards,distance:r}=approach(q,listener,yaw,value)
   const power=floor*clamp((1320-r)/525,0,1)/(1+(r/159)**1.39)
   const wash=.354*power*(1.107-.282*towards)*(q.landing?.89:1.29)
   const hum=.208*power*(cabin?.563:1)*exp(-delay*.147)*(1+.456*towards)
   const scale=(q.landing?.9:1.096)*pitch
   board.player(i*2,'jet wash',rumble,wash,.855*pan,scale,.119)
   board.player(i*2+1,'jet fan',inlet,hum,.923*pan,scale,.091)
  }
 }
}
