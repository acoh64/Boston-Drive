// A short pawl impact repeats with hub rotation, not frame rate. Tyre
// noise, pad squeal and the ratchet share the exterior mute and pause bus.
export function coasting(ctx,out){
 const {abs,min,max,PI,exp,sin}=Math
 const sample=ctx.sampleRate
 let seed=175
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
 function loop(seconds,signal,type,freq){
  const buf=ctx.createBuffer(1,Math.round(sample*seconds),sample)
  const data=buf.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=signal(i/sample)
  const source=ctx.createBufferSource(),band=ctx.createBiquadFilter(),gain=ctx.createGain()
  source.buffer=buf;source.loop=true
  band.type=type;band.frequency.value=freq
  gain.gain.value=0
  source.connect(band);band.connect(gain);gain.connect(out)
  source.start()
  return (level,rate=1)=>{
   gain.gain.setTargetAtTime(level,ctx.currentTime,.042)
   source.playbackRate.setTargetAtTime(rate,ctx.currentTime,.032)
  }
 }
 const road=loop(1.1,random,'bandpass',1170)
 const ratchet=loop(.4,t=>{
  const k=t%.025
  return (.38*sin(2*PI*2354*k)+.217*sin(2*PI*1433*k)+.68*random())*exp(-986*k)
 },'highpass',940)
 const brake=loop(.4,t=>.7*random()+.28*sin(2*PI*1575*t),'bandpass',1356)
 return b=>{
  const v=abs(b?.speed||0),roll=min(1,v/8)
  road(.026*roll,.74+.45*roll)
  ratchet(v>.46?.056*(1-min(1,b.effort*1.64))*min(1,v*.54):0,max(.45,v*.182))
  brake((b?.brake||0)*roll*.034,1.07-.23*roll)
 }
}
