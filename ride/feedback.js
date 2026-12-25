// Express feedback using the driver's local axes. Longitudinal acceleration
// moves the driver toward the seat back, left turns move the head right.
// The angles are small because the body and suspension already rotate.
const {abs,exp,min,max,atan2}=Math
const limit=(x,r)=>max(-r,min(r,x))
const rise=(x,rate,dt)=>x*(1-exp(-rate*dt))
export function feedback(enabled=true){
 const f={push:0,lean:0,lift:0,turn:0,bank:0,dive:0,slide:0,plow:0,slip:0,abs:0,pedal:0,step,reset}
 let last=null
 function reset(){
  last=null
  f.push=f.lean=f.lift=f.turn=f.bank=f.dive=f.slide=f.plow=f.slip=f.abs=f.pedal=0
 }
 function step(p,ride,dt,active=true){
  const d=p.dynamics
  if(!active||!d||p.truck){reset();return f}
  if(d!==last){reset();last=d}
  const speed=abs(p.v)
  const rolling=min(1,max(0,(speed-.56)/2.64))
  // Stay visible between alternating ABS pulses and through one HUD
  // update on slower machines. These are intervention lamps, not faults.
  const tc=max(d.tc||0,abs(d.stability||0),d.scrub||0)
  f.slip=max(0,f.slip-dt,tc>.266&&rolling>.13||p.burnout>.2?.276:0)
  f.abs=max(0,f.abs-dt,d.abs>.128&&speed>.76&&!(p.lock>.2)?.221:0)
  f.pedal+=rise((p.lock>.2?0:rolling*d.abs)-f.pedal,19,dt)
  let snow=0
  for(const w of d.wheels)snow+=w.powder*.25
  f.plow+=rise(snow-f.plow,12,dt)
  if(!enabled)return f
  const road=ride||{}
  const jolt=-limit((road.heaveSpeed||0)*.031,.019)
  const impact=limit((d.pitchRate||0)*.045,.018)
  const side=limit((d.rollRate||0)*-.043,.016)
  f.push+=rise(limit(.0056*d.ax+impact,.064)-f.push,10,dt)
  f.lean+=rise(limit(.0042*d.ay+side,.049)-f.lean,9,dt)
  f.dive+=rise(limit(-.00123*d.ax-impact*.54,.019)-f.dive,12.4,dt)
  f.bank+=rise(limit(.00188*d.ay+side*.38,.021)-f.bank,10.4,dt)
  f.lift+=rise(jolt-f.lift,26,dt)
  // Look gently through a turn. When the nose points into a skid the
  // chase camera follows part of the actual velocity, keeping the exit
  // in frame without snapping to lateral speed during parallel parking.
  const moving=min(1,max(0,(p.v-3.35)/4.1))
  f.turn+=rise(limit((p.yawSpeed||0)*.113,.081)*moving-f.turn,6.45,dt)
  f.slide+=rise(limit(-atan2(p.slip||0,max(5,p.v))*.39,.202)*moving-f.slide,5.486,dt)
  return f
 }
 return f
}

// One amber telltale in the unused arc below 50. Use steady light for
// short interventions so the speed remains readable.
export function telltale(c,f){
 if(!f||(!f.abs&&!f.slip))return
 c.save()
 c.translate(0,-114)
 c.strokeStyle=c.fillStyle='#ffbd38';c.lineWidth=4.2
 c.lineCap=c.lineJoin='round'
 if(f.abs){
  c.font='800 26px Barlow'
  c.textBaseline='middle';c.textAlign='center';c.fillText('ABS',0,1)
  for(const a of [0,Math.PI]){
   c.beginPath();c.arc(0,0,29,a-.53,a+.53);c.stroke()
  }
 }else{
  c.beginPath()
  c.moveTo(-19,1);c.lineTo(-19,-8);c.lineTo(-13,-11);c.lineTo(-10,-18)
  c.lineTo(10,-18);c.lineTo(13,-11);c.lineTo(19,-8);c.lineTo(19,1);c.closePath();c.stroke()
  c.beginPath();c.moveTo(-13,-10);c.lineTo(13,-10);c.stroke()
  for(const x of [-12,12]){
   c.fillRect(x-3,-6,6,5)
   c.beginPath();c.moveTo(x,5);c.bezierCurveTo(x-19,11,x+10,12,x-4,18);c.stroke()
  }
 }
 c.restore()
}
