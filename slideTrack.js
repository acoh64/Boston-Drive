import * as T from 'three'

// Local metres. Centred in the pipe, then above the open runout. One
// arc-length parameter drives the shell, the rider and the chase cameras.
export const radius=.55
export const opening=.565
const curve=new T.CatmullRomCurve3([
 [-4.68,6.6,-2.7],[-4,6.51,-2.7],[-2.74,5.84,-2.59],
 [-1.57,5.24,-2.18],[-.77,4.74,-1.28],[-.46,4.33,-.21],
 [.29,3.97,.44],[1.48,3.49,.8],[2.48,3.11,1.55],
 [4.99,1.66,4.07],[5.99,1.13,5.04],[6.64,.877,5.56],[7.18,.85,5.97],[7.8,.85,6.43]
].map(p=>new T.Vector3(...p)))
curve.arcLengthDivisions=512
export const trackLength=curve.getLength()
const up=new T.Vector3(0,1,0)
export function track(u){
 u=T.MathUtils.clamp(u,0,1)
 const center=curve.getPointAt(u),forward=curve.getTangentAt(u)
 const right=forward.clone().cross(up).normalize()
 return {center,forward,right,up:right.clone().cross(forward)}
}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const samples=Array.from({length:201},(_,i)=>track(i/200))
const sections=samples.map(({forward,right},i)=>{
 const a=samples[Math.max(0,i-5)],b=samples[Math.min(200,i+5)]
 return {slope:-forward.y,bend:b.forward.clone().sub(a.forward).dot(right)/a.center.distanceTo(b.center)}
})
// Arcade time dilation leaves room to react to the elbows and the landing.
// The indicated speed is simulated speed along the track, before slowing time.
export function newRide(){
 return {phase:'ready',t:0,u:0,speed:0,peak:0,lean:0,roll:0,spin:0,bumps:0,
  balance:0,launch:0,braced:false,grip:0,air:0,height:.30,rise:0,run:0,land:0,
  cooldown:0,clean:false,score:0}
}
export const power=t=>1-Math.abs((t*1.33)%2-1)
export const braceStart=.81,braceEnd=.965
export function pressRide(r){
 if(r.phase==='ready'){
  r.launch=power(r.t);r.speed=1.6+3.8*r.launch;r.phase='tube';r.t=0
 }else if(r.phase==='open'&&!r.braced){
  r.braced=true
  r.grip=clamp(1-Math.abs(r.u-(braceStart+braceEnd)*.5)/.155,0,1)
 }
}
export function stepRide(r,dt,input){
 if(dt<=0||r.phase==='done')return
 if(r.phase==='ready'){r.t+=dt;return}
 // Separate step size from display frame rate. Integrate along the slope
 // and project centrifugal acceleration onto the bank of the steel tube.
 dt*=r.phase==='tube'?.39:r.phase==='open'?.235:r.phase==='air'?.39:.7
 r.t+=dt
 r.cooldown=Math.max(0,r.cooldown-dt)
 if(r.phase==='open'||r.phase==='tube'){
  const {slope,bend}=sections[Math.round(r.u*200)]
  r.lean+=(input-r.lean)*(1-Math.exp(-26*dt))
  r.speed+=dt*(9.81*slope-.34-.005*r.speed*r.speed-.54*Math.abs(r.roll))
  r.peak=Math.max(r.peak,r.speed)
  r.spin+=dt*(16*r.lean-21*Math.sin(r.roll)-5*r.spin-1.23*bend*r.speed*r.speed)
  r.roll+=dt*(r.spin+.34*r.lean)
  if(Math.abs(r.roll)>.91){
   r.roll=Math.sign(r.roll)*.91;r.spin*=-.35
   if(!r.cooldown){r.bumps++;r.speed*=.87;r.cooldown=.3}
  }
  const ds=dt*r.speed/trackLength
  r.balance+=ds*(1-Math.abs(r.roll))
  r.u=Math.min(1,r.u+ds)
  if(r.u>=opening)r.phase='open'
  if(r.u>=1){
   r.phase='air';r.clean=r.grip>=.5&&Math.abs(r.roll)<.51
   r.rise=.45+Math.abs(r.roll)*1.4+(r.clean?0:.62)
  }
 }else if(r.phase==='air'){
  r.air+=dt;r.run+=dt*r.speed
  r.height+=dt*(r.rise-4.905*dt);r.rise-=9.81*dt
  if(r.height<=0){r.height=0;r.phase='skid';r.speed*=r.clean?.54:.73}
 }else if(r.phase==='skid'){
  r.run+=r.speed*dt;r.land+=dt
  r.speed=Math.max(0,r.speed-9.6*dt)
  if(!r.speed&&r.land>1.05){
   r.phase='done'
   const {launch,balance,landing,penalty}=breakdown(r)
   r.score=clamp(launch+balance+landing-penalty,0,1000)
  }
 }
}

// Show the player where the rider is headed. A short look ahead makes it
// possible to release the key before crossing centre, even at full speed.
export function leanCue(r){
 // Project a quarter of a simulated second with the keys released.
 // The hint anticipates the next bend. It never steers for the player.
 let roll=r.roll,spin=r.spin
 const dt=.04,du=dt*r.speed/trackLength
 for(let i=0;i<6&&r.u+i*du<1;i++){
  const {bend}=sections[Math.round(200*(r.u+i*du))]
  spin+=dt*(-21*Math.sin(roll)-5*spin-1.23*bend*r.speed*r.speed)
  roll+=dt*spin
 }
 const drift=roll+.1*spin
 return Math.abs(drift)<.2?0:drift>0?-1:1
}
export function breakdown(r){
 return {launch:Math.round(250*r.launch),balance:Math.round(450*clamp(r.balance,0,1)),
  landing:r.clean?Math.round(300*r.grip):0,penalty:45*r.bumps}
}
