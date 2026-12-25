import {clamp} from './roads.js'
import {struts} from './ride/struts.js'
import {rolling} from './surface/rolling.js'
import {depression} from './potholes.js'

const {abs,sin,cos,min,max,exp}=Math
// Four independent tire contacts in local FL, FR, RL, RR order. Integrate
// at the fixed handling cadence. Chassis planes fit the four sprung corners.
// Wheel hubs express suspension travel relative to that moving plane.
export function suspension(g,audio){
 const springs=Array.from({length:4},()=>({y:0,v:0,u:0,last:null,curb:0}))
 let cold=true,cooldown=0
 const profile=g.desktop?rolling(g):null
 const chassis=struts(),profileRoad=[0,0,0,0],tireY=[0,0,0,0]
 const ride={profile,y:0,pitch:0,roll:0,travel:[0,0,0,0],heaveSpeed:0,pitchRate:0,rollRate:0,
  contact:[1,1,1,1],powder:[0,0,0,0],street:[true,true,true,true],step,reset}
 function reset(){
  cold=true;cooldown=0;profile?.reset()
  ride.y=ride.pitch=ride.roll=0
  ride.travel.fill(0);ride.contact.fill(1);ride.powder.fill(0);ride.street.fill(true)
  ride.heaveSpeed=ride.pitchRate=ride.rollRate=0
 }
 function step(p,dt){
  const r=p.truck,L=r?.wheelbase||2.715,W=r?.track||1.575,offset=r?.frontOffset||0
  const S=sin(p.yaw),C=cos(p.yaw),raised=g.under||g.over
  const city=raised?null:g.damageField?.local(p.x,p.z)
  const course=raised?null:g.job?.pits?.local(p.x,p.z)
  const independent=g.desktop&&!r
  const speed=abs(p.v),gain=1-exp(-dt*(r?38:61))
  profile?.start(p,raised,cold)
  cooldown-=dt
  let peak=0
  for(let i=0;i<4;i++){
   const w=springs[i],a=(i%2-.5)*W,b=(i<2?.5:-.5)*L+offset
   const x=p.x+C*a-S*b,z=p.z-S*a-C*b
   const street=raised||g.onRoad(x,z,.074)||!!g.job?.pavement?.(x,z,.074)
   ride.street[i]=!!street
   ride.powder[i]=0
   const curb=raised?0:g.rim?.contact(x,z,street,g.weather?.snow?ride.powder:null,i)??(street?0:.086)
   let q=null,d=0
   for(let j=0;j<2;j++){
    const list=j?course:city
    if(!list)continue
    for(const k of list){
     const drop=depression(k,x,z)*k.depth
     if(drop>d){d=drop;q=k}
    }
   }
   // A tire compresses the snow and rides on a thin packed layer.
   const contact=curb+.061*ride.powder[i]-d+(profile?profile.sample(i,x,z,speed,street):0)
   if(independent){
    profileRoad[i]=contact
    tireY[i]=g.driveHeight?.(x,z)??0
   }
   if(cold){
    w.y=w.u=contact;w.v=0
   }else{
    const ledge=abs(curb-w.curb)
    if(speed>.85&&(q&&q!==w.last||ledge>.009)){
     const size=max(ledge,q?.depth||0)
     const force=size*clamp((speed-.85)*.094,0,2.315)
     peak=max(peak,force)
     if(size>.026)g.job?.wheel?.(q,i,speed,force)
    }
    // A rolling tire bridges very short voids. Limit rebound and compression
    // before applying the spring and a smaller high-speed bump response.
    if(!independent){
     const delta=(contact-w.u)*gain
     w.u+=delta
     w.v+=delta*min(5,speed*.57)
     w.v+=((w.u-w.y)*(r?103:157)-(r?10.8:13.91)*w.v)*dt
     w.y+=w.v*dt
    }
   }
   w.last=q;w.curb=curb
  }
  if(peak>.013&&cooldown<=0){audio?.thud?.(min(1,peak*7.625));cooldown=.077}
  if(independent){
   // Stance already fits a plane to the four road heights. Preserve only
   // its diagonal residual so a crest can flex the suspension once.
   const twist=clamp((tireY[0]-tireY[1]-tireY[2]+tireY[3])*.25,-.079,.079)
   profileRoad[0]+=twist;profileRoad[3]+=twist
   profileRoad[1]-=twist;profileRoad[2]-=twist
   chassis.step(p,dt,profileRoad,cold,ride)
   cold=false
   return
  }
  cold=false
  const l=springs[0].y,h=springs[1].y,a=springs[2].y,b=springs[3].y
  ride.pitch=(l+h-a-b)*.5/L
  ride.roll=(h+b-l-a)*.5/W
  ride.y=(l+h+a+b)*.25-offset*ride.pitch
  for(let i=0;i<4;i++){
   const y=ride.y+(ride.pitch+p.pitch)*((i<2?.5:-.5)*L+offset)+(ride.roll+p.roll)*(i%2-.5)*W
   ride.travel[i]=clamp(springs[i].u-y,-.129,.129)
  }
 }
 return ride
}
