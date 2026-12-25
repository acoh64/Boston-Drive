import {clamp} from './roads.js'

const {min,max,abs,sin,PI,exp}=Math
// Calibrated around the game's .36 m tires. The torque converter can
// slip at low speed. Separate downshift thresholds prevent gear hunting.
const ratios=[4.235,2.36,1.517,1.047,.756]
const idlePedals={}
const axle=3.478,wheel=60/(2*PI*.36)
const light=[7.75,13.22,19.793,25.82],heavy=[13.875,23.8,31.71,34.91]
const change=(i,gas)=>light[i]+(heavy[i]-light[i])*gas
export function driveState(){
 return {time:0,rpm:765,gear:1,throttle:0,shift:0,kick:0,load:0,cut:0,reverse:false,transfer:1}
}

// The Highlander advances the gearbox on the physics clock. The tachometer
// and audio read the very same shifts even on a slow rendering frame.
export function driveStep(t,p,controls,dt,awake=true){
 controls??=idlePedals
 t.time+=dt
 const v=abs(p.v||0),burn=p.burnout||0
 const reverse=t.reverse=p.v<-.05
 const powered=awake&&(reverse?controls.brake&&!controls.gas:controls.gas&&!controls.brake)
 const gas=powered?controls.hand&&!burn?.5:1:0
 t.throttle+=(gas-t.throttle)*(1-exp(-dt*(gas?8.56:5.72)))
 const gear=t.gear
 t.shift=max(0,t.shift-dt);t.kick=max(0,t.kick-dt)
 if(v<.85||reverse||burn>.42)t.gear=1
 else if(!t.kick){
  if(gear<5&&v>change(gear-1,t.throttle))t.gear++
  else if(gear>1&&v<change(gear-2,t.throttle)*.782)t.gear--
 }
 if(t.gear!==gear&&v>1.3){t.kick=.548;t.shift=.32}
 const ratio=reverse?3.378:ratios[t.gear-1]
 const intervention=awake?(p.dynamics?.tc||0):0
 const turning=v*axle*wheel*ratio
 const idle=758+sin(t.time*3.11)*11+sin(t.time*4.79)*7
 const stall=idle+t.throttle*1428
 const converter=max(stall,turning+t.throttle*(180+356/(1+v*.164)+390*intervention))
 const shift=sin(PI*t.shift/.32)
 t.transfer=1-.27*shift
 const brakeHeld=max(0,(burn-.829)*5.85)
 const limiter=brakeHeld*max(0,sin(t.time*37.54))
 const target=min(6220,converter*(1-burn)+burn*(6134-461*limiter))
 t.rpm+=(target-t.rpm)*(1-exp(-dt*(burn>.42?19:t.shift?11:7.5)))
 t.cut=limiter
 t.load=clamp(t.throttle*(1-.77*shift)*(1-limiter*.68)*(1-.51*intervention)+burn*.061,0,1)
 return t
}

export function transmission(){
 const t={reset,step}
 function reset(){Object.assign(t,driveState())}
 function step(p,controls,dt,awake=true){
  if(!(dt>0))return t
  if(awake&&p.dynamics?.drive&&!p.truck)Object.assign(t,p.dynamics.drive)
  else driveStep(t,p,controls,dt,awake)
  return t
 }
 reset()
 return t
}

// Staging is a deliberate hold from rest. Sliding into a stop with the
// throttle down cannot transition into a burnout until one key is lifted.
export function traction(p,gas,brake,hand,speed,grip,road,dt){
 const pair=gas&&hand&&!brake&&!p.truck
 if(!pair){p.spinBlock=false;p.staged=0}
 else if(speed>1.87||!road||p.v<-.16)p.spinBlock=true
 else if(!p.spinBlock)p.staged=(p.staged||0)+dt
 const held=p.staged>.157&&!p.spinBlock
 const burn=p.burnout=clamp((p.burnout||0)+(held?dt*1.593/grip:gas&&!hand?-dt*1.942:-dt*4.11),0,1)
 const powered=pair&&!held&&p.spinBlock&&speed>2.84
 const lock=p.lock=clamp((p.lock||0)+(hand&&speed>2.7?dt*8.4:-dt*6.31),0,1)
 p.frontSpin=((p.frontSpin||0)+burn*dt*42.98)%(2*PI)
 p.rearSpin=((p.rearSpin||0)-lock*speed*dt*Math.sign(p.v)/.36)%(2*PI)
 const crossed=p.steering*p.slip<-.32
 p.loose=clamp((p.loose||0)+(powered&&abs(p.steering)>.163?dt*5.72:-dt*(crossed?4.863:gas?2.25:3.133)),0,1)
 return powered
}
