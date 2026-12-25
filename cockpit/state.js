import {clamp} from '../roads.js'
const {PI,exp,max,min,abs,sin}=Math

const mphArc=[213,201,189,172.5,156,139.5,123,106.5,90,73,56,39,22,5,-12]
export function speedAngle(mph){
 const d=clamp(mph*.1,0,14),i=min(13,Math.floor(d))
 return mphArc[i]+(mphArc[i+1]-mphArc[i])*(d-i)
}
export const tachAngle=rpm=>216-.0207*clamp(rpm,0,8000)
const damp=(a,b,k,t)=>a+(b-a)*(1-exp(-k*t))
const miles=1609.344,rad=PI/180

export function consoleState(g){
 const p=g.player
 // A simulation of this trip only. Fuel and temperature are gauges,
 // never damage, range limits or service requirements.
 const d={speed:0,rpm:765,remaining:.728,coolant:.126,stalk:0,blades:0,lever:0,
  selector:'D',miles:0,tripA:0,tripB:0,lcd:1,park:false,left:0,right:0,night:0,wet:0,blink:0,bulb:0}
 let previous=p.dist||0,baseA=0,baseB=0,started=0
 function step(dt,controls,engine,night,hand=false){
  const lamp=g.indicator?.lamps
  d.left=+!!lamp?.left;d.right=+!!lamp?.right;d.blink=+!!lamp?.hazard
  d.stalk=damp(d.stalk,d.blink?0:g.indicator?.mode||0,27,dt)
  d.night=night
  const sky=g.weather||{}
  d.wet=max(sky.wet||0,sky.snow||0)
  d.blades=damp(d.blades,d.wet>0?d.wet>.8?1:.63:0,19,dt)
  if(g.aboard||p.truck)return
  const v=abs(p.v||0),rpm=engine?.rpm||765
  const driving=!g.onFoot
  d.park=hand||!!controls.hand
  d.selector=!driving?'P':p.v<-.05||controls.brake&&!controls.gas&&v<.04?'R':'D'
  d.lever=damp(d.lever,d.selector==='P'?0:d.selector==='R'?1:3,11,dt)
  if(driving){
   if(started<4)started+=dt
   const current=p.dist??0
   const travel=clamp(current-previous,0,dt*85+.697)/miles
   previous=current
   d.miles+=travel
   d.tripA=d.miles-baseA;d.tripB=d.miles-baseB
   const load=engine?.load||0
   d.remaining=max(.082,d.remaining-travel*(1+.7*load)/271-.0000051*dt)
   const heat=max(.496,.432+min(rpm/25000,.197))+.013*sin(d.miles*5)
   d.coolant=damp(d.coolant,heat,.044+.017*load,dt)
  }else previous=p.dist||0
  d.bulb=started>0&&started<1.01?1:0
  d.speed=damp(d.speed,v*2.236936,18.6,dt)
  d.rpm=damp(d.rpm,rpm,16,dt)
  return d
 }
 function readout(reset=false){
  if(!reset)d.lcd=(d.lcd+1)%3
  else if(d.lcd===1){baseA=d.miles;d.tripA=0}
  else if(d.lcd===2){baseB=d.miles;d.tripB=0}
  return d.lcd
 }
 return {step,d,readout}
}
export function setHands(joints,d,steer){
 joints.mph.quaternion.setFromAxisAngle(joints.mph.axis,(speedAngle(d.speed)-213)*rad)
 joints.rpm.quaternion.setFromAxisAngle(joints.rpm.axis,(tachAngle(d.rpm)-216)*rad)
 joints.fuel.quaternion.setFromAxisAngle(joints.fuel.axis,(-44+88*d.remaining-31)*rad)
 joints.temp.quaternion.setFromAxisAngle(joints.temp.axis,(-47+94*d.coolant+19)*rad)
 joints.indicator.quaternion.setFromAxisAngle(joints.indicator.axis,d.stalk*-.193)
 joints.wiper.quaternion.setFromAxisAngle(joints.wiper.axis,-.186*d.blades)
 joints.wheel.quaternion.setFromAxisAngle(joints.wheel.axis,steer*13)
 joints.shift.position.z=joints.shift.home.z+.01596*d.lever
 joints.shift.position.y=joints.shift.home.y-.00832*d.lever
}
