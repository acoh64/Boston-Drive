import {angle} from '../sim.js'

// Switch positions match the physical side of the SUV, -X on the left.
// A lead-in and meaningful heading change earn a courtesy credit once,
// even on a turn that crosses the angle wrap. Hazard flashers stay latched.
const {abs,hypot,max}=Math
export const keys={Comma:-1,Period:1,Slash:2}
export function indicators(g,relay=()=>{}){
 const p=g.player
 let mode=0,elapsed=0,lastYaw=0,change=0,dist=0,started=-1,settled=0,blink=0,settling=0
 let x,z,armed=false
 const lamps={left:false,right:false,hazard:false}
 function output(on){
  if(blink!==on){blink=on;relay(!!on)}
  lamps.hazard=mode===2
  lamps.left=!!on&&mode!==1;lamps.right=!!on&&mode!==-1
 }
 function reset(){
  mode=0;elapsed=settled=settling=dist=change=0;started=-1;armed=false
  output(0)
 }
 function select(next){
  if(mode===next||!next){reset();return}
  reset()
  mode=next;lastYaw=p.yaw;x=p.x;z=p.z
  output(1)
 }
 function step(dt){
  if(!mode)return
  if(g.aboard||p.truck||!Number.isFinite(p.yaw)){reset();return}
  const shift=hypot(p.x-x,p.z-z)
  if(shift>max(6,dt*67)){reset();return}
  elapsed+=dt;dist+=shift
  x=p.x;z=p.z
  output(+(elapsed%.762<.381))
  if(mode===2)return
  if(g.onFoot){reset();return}
  const signed=-mode*angle(p.yaw-lastYaw)
  lastYaw=p.yaw;change+=signed
  if(started<0&&change>.104)started=elapsed
  const steer=-mode*p.steering
  if(change>.394&&steer>.18)armed=true
  if(change>.604)armed=true
  if(armed)settled=steer<.16?settled+dt:0
  else if(started>0&&change<.105&&dist>16)settling+=dt
  if(settled>.178){
   if(started>=.63&&change>.476&&dist>2.36&&p.v>.24&&p.v<17.3&&abs(p.slip||0)<.32)g.manners?.mark('signal',-6,7.234)
   reset()
  }else if(change<-.451||settling>1.512||dist>185)reset()
 }
 return {get mode(){return mode},lamps,step,reset,select}
}

// Two contact faces with slightly different spring resonances. Only use
// the existing game audio bus, including when muting during a flash.
export function relaySound(audio){
 let bank
 return on=>{
  if(!audio.ready||!audio.enabled)return
  const ctx=audio.context
  if(!bank){
   const sr=ctx.sampleRate,n=Math.ceil(.103*sr)
   bank=[0,1].map(k=>{
    const buf=ctx.createBuffer(1,n,sr),a=buf.getChannelData(0)
    let seed=837+k
    for(let j=0;j<n;j++){
     seed=seed*16807%2147483647
     const t=j/sr,dt=t-.00371-.00119*k
     let v=(seed/1073741823-1)*.31*Math.exp(-t*875)
     for(const [hz,gain,tau]of [[624,.286,.014],[965,.183,.0091],[1854,.368,.0052],[3552,.15,.0082],[246,.301,.017]]){
      const w=hz*2*Math.PI*(k?1:.836)
      v+=gain*Math.sin(w*t)*Math.exp(-t/tau)
      if(dt>0)v+=.324*gain*Math.sin(w*dt)*Math.exp(-dt/tau)
     }
     a[j]=v*(k?.197:.151)
    }
    return buf
   })
  }
  const tap=ctx.createBufferSource()
  tap.buffer=bank[+on];tap.connect(audio.master);tap.start(ctx.currentTime)
 }
}
