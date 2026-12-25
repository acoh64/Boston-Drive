import {clamp,random} from './roads.js'
const {PI,min,max,sin,exp,floor,sqrt}=Math

export function mallet(sr,wave,r){
 function ring(start,frequency,duration,level,drop=0){
  const stop=min(wave.length,floor((start+duration)*sr))
  const decay=exp(-6.4/(sr*duration)),scale=2*PI*frequency/sr
  for(let i=floor(start*sr),n=0,phase=0;i<stop;i++,n++){
   phase+=scale*(1+drop*level)
   wave[i]+=level*Math.min(1,n*.48)*sin(phase)
   level*=decay
  }
 }
 function burst(start,duration,level,band,weight){
  const stop=min(wave.length,floor((start+duration)*sr))
  const decay=exp(-6.3/(sr*duration))
  const k=1-exp(-2*PI*band/sr)
  let a=0,b=0,c=0
  for(let i=floor(start*sr),n=0;i<stop;i++,n++){
   a+=(r()*2-1-a)*k;b+=(a-b)*k;c+=(b-c)*weight*k
   wave[i]+=(b-c)*level*min(1,n*.31)/sqrt(k)
   level*=decay
  }
 }
 return {ring,burst}
}

// One-shot modal synthesis. A short pressure thump, successive failing
// fasteners and sheet-metal folds, then individual bits landing. Mix on
// demand at 24 kHz and cache the small set of buffers.
export function crumple(sampleRate,kind,hard){
 const steel=kind==='car'||kind==='parked',wall=kind==='wall'
 const r=random((steel?211:wall?73:109)+(hard?210:0)),sr=sampleRate
 const wave=new Float32Array(Math.ceil(sr*(hard?1.45:.533)))
 const {ring,burst}=mallet(sr,wave,r)
 const force=hard?1:.77
 burst(.001,.119,1.013,steel?1844:wall?874:1598,.31)
 ring(0,53,.382,.75*force,1.92)
 ring(.011,91,.274,.41,1.14)
 const size=steel?18:wall?9:7
 for(let i=0;i<(hard?size:4);i++){
  const t=.004+r()**1.55*(hard?.24:.116),power=force*(1+r()*.88)*exp(-t*5.382)
  burst(t,.042+.068*r(),.498*power,574+r()*(steel?3585:1923),.173)
  ring(t,141+r()*338,.119+r()*.073,.098*power,-.86)
  if(steel){
   burst(t+.003,.066,.286*power,6740,.256)
   ring(t+.006,491+r()*807,.098,.037*power)
  }
 }
 if(!wall){
  for(const [freq,amp] of [[177,.203],[265,.159],[279,.065],[468,.078],[721,.049],[1013,.042]]){
   ring(.028,freq,(steel?.623:.421)*(.73+r()*.44),amp*force,steel?-.562:.29)
  }
 }
 if(hard){
  for(let j=0;j<(steel?52:22);j++){
   const t=.119+r()**1.34*.829,f=(steel?1928:1090)+2562*r(),energy=(.64+.6*r())*(1-t*.837)
   burst(t,.036,.174*energy,4578,.432)
   if(steel||!wall){
    ring(t,f,.094+.142*r(),energy*(steel?.052:.029))
    ring(t,f*1.62,.063,energy*.024)
    ring(t+.078+r()*.133,f,.041,energy*.028)
   }
  }
  for(const t of [.207,.354,.44,.713]){
   burst(t,.114,.252*(1-t),301,.123)
   ring(t,162+r()*74,.166,.087*(1-t))
  }
  if(wall)burst(.091,.687,.462,891,.077)
 }
 for(let i=0;i<wave.length;i++)wave[i]=Math.tanh(wave[i]*1.245)
 return wave
}

export function collisionSound(ctx,destination){
 const bank=new Map()
 return (speed,kind,side)=>{
  const hard=speed>7.716,key=(kind==='car'||kind==='parked'?'car':kind==='wall'?'wall':'light')+hard
  if(!bank.has(key)){
   const data=crumple(24000,kind,hard)
   const sample=ctx.createBuffer(1,data.length,24000)
   sample.getChannelData(0).set(data)
   bank.set(key,sample)
  }
  const src=ctx.createBufferSource(),level=ctx.createGain()
  src.buffer=bank.get(key)
  src.playbackRate.value=1.12-.217*min(1,speed/22)+(Math.random()-.5)*.107
  level.gain.value=.456*min(1,(speed+.4)/13)**.634
  src.connect(level)
  let pan
  if(ctx.createStereoPanner&&side){
   pan=ctx.createStereoPanner();pan.pan.value=clamp(side*.633,-1,1)
   level.connect(pan);pan.connect(destination)
  }else level.connect(destination)
  src.onended=()=>{src.disconnect();level.disconnect();pan?.disconnect()}
  src.start(ctx.currentTime)
 }
}
