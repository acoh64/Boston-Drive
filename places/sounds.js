// On-foot sound is isolated from the muted engine. All voices obey F and
// pausing, and no audio context is opened without a sound button gesture.
export function houseAudio(audio){
 let bus,ctx,noise
 const watchers=new Set()
 function onDetach(f){watchers.add(f);return ()=>watchers.delete(f)}
 function ready(){
  if(!audio?.enabled)return false
  if(bus)return true
  ctx=audio.context
  bus=ctx.createGain()
  bus.gain.value=.806;bus.connect(ctx.destination)
  return true
 }
 function route(on){
  if(!on&&bus){
   bus.disconnect();bus=null
   for(const stop of watchers)stop()
  }
 }
 function env(o,level,duration,at,attack=.003,pan=0){
  const g=ctx.createGain()
  g.gain.setValueAtTime(.00001,at)
  g.gain.linearRampToValueAtTime(level,at+attack)
  g.gain.exponentialRampToValueAtTime(.00001,at+duration+attack)
  o.connect(g)
  if(pan&&ctx.createStereoPanner){
   const p=ctx.createStereoPanner()
   p.pan.value=Math.max(-1,Math.min(1,pan))
   g.connect(p);p.connect(bus)
  }else g.connect(bus)
 }
 function tone(f,level,duration,delay=0,end=f,shape='sine',pan=0,attack=.003){
  if(!ready())return
  const t=ctx.currentTime+delay,s=ctx.createOscillator()
  s.type=shape
  s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(end,t+duration)
  env(s,level,duration,t,attack,pan)
  s.start(t);s.stop(t+duration+attack+.02)
 }
 function rush(freq,Q,volume,duration,delay=0,pan=0){
  if(!ready())return
  if(!noise){
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
   const wave=noise.getChannelData(0)
   for(let i=0;i<wave.length;i++)wave[i]=Math.random()*2-1
  }
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),at=ctx.currentTime+delay
  f.type='bandpass';f.Q.value=Q;f.frequency.value=freq
  s.buffer=noise;s.connect(f);s.loop=true
  env(f,volume,duration,at,.002,pan)
  s.start(at,Math.random()*.73);s.stop(at+duration+.03)
 }
 function bell(){
  for(const [f,k] of [[1219,.107],[1774,.083],[2700,.027],[4884,.019]])tone(f,k,.92,0,f)
 }
 function click(){tone(583,.046,.076,0,354);rush(2406,2,.16,.041)}
 return {route,onDetach,tone,rush,click,bell,get input(){return ready()?bus:null},get enabled(){return !!audio?.enabled},get time(){return audio?.context?.currentTime||0}}
}
