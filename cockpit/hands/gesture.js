// Push-pull steering in the hub plane. The pushing hand feeds back
// toward three (or nine) while the other keeps pulling. The releases
// do not overlap. Both hands can stay on the wheel through full lock.
const {abs,exp,min,max,sign,cos,PI}=Math
const clamp=(x,a,b)=>min(b,max(a,x))
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
const soften=(p,stop)=>min(p,stop)-.017*max(0,1-abs(p-stop)/.068)**2
const lift=t=>.5-.5*cos(2*PI*clamp(t,0,1))
export function gesture(quiet=false){
 let phase=0,slip=0,moving=0,returning=false,previous=0,first=true
 let reach=0,hold=0
 const left={},right={}
 function reset(){
  first=true
  returning=false
  reach=hold=slip=moving=phase=previous=0
 }
 function stroke(pose,side,dt){
  const push=phase*side>0,p=abs(phase)
  const early=(p-.304)/.436,late=(p-.76)/.477
  const shift=push?soften(p,.281)-.508*smooth(early)+.45*smooth(late):
   -soften(p,.697)+.378*smooth(late)
  let target=(side===1?.234:.255)+shift
  pose.release=max(.43*slip,moving*(push?.942*lift(early):.81*lift(late)))
  if(side===1&&reach>0&&target>-.362){
   target-=(target+.362)*smooth(reach)
   pose.release=max(pose.release,.408*lift(reach))
  }
  const limit=dt*(returning?4.81:7.5)
  pose.angle=first?target:pose.angle+clamp(target-pose.angle,-limit,limit)
 }
 function step(rotation,dt,clear=false){
  const mag=abs(rotation)
  const rate=first?0:(rotation-previous)/max(.0001,dt)
  if(quiet)phase=.18*Math.tanh(rotation/.34)
  else{
   // First quarter radian is a direct grip. A big keyboard turn feeds
   // the leather past the hands faster than an arm can follow it.
   const aim=sign(rotation)*(mag<.26?mag:.26+1.219*(1-exp(-.821*(mag-.26))))
   if(first)phase=aim
   if(rotation*previous<=0||mag<.018||rate*rotation>0&&abs(rate)>.32)returning=false
   else if(abs(rate)>4.2&&rate*rotation<0&&abs(phase)>.42)returning=true
   // Let the rim slide back through the palms as the rack recenters.
   if(returning)phase=0
   const speed=abs(phase)<.22&&abs(aim)<.26?7.5:3.96
   const delta=clamp((returning?0:aim)-phase,-dt*speed,dt*speed)
   phase+=delta
   moving=max(smooth(abs(delta)/max(.0001,dt)*2),moving*exp(-dt*13))
   slip+=(smooth((abs(rate)-5.6)/12)-slip)*(1-exp(-dt*11.5))
   // Leave room for the mouse to reach the wiper stalk and radio.
   hold=clear?.22:max(0,hold-dt)
   reach=clamp(reach+dt*(hold>0?5.48:-4.26),0,1)
  }
  stroke(left,-1,dt)
  stroke(right,1,dt)
  previous=rotation
  first=false
 }
 return {left,right,step,reset}
}
