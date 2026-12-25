import {collisionSound} from './collisionSound.js'
import {engines} from './engine.js'
import {driverVoices} from './driverVoices.js'
export function motor(){
 let ctx,hardContact,driveSound,bus,skid,noise,muted=true,stopped=false,voices
 function init(){
  if(ctx||!window.AudioContext)return
  ctx=new AudioContext()
  bus=ctx.createGain();bus.connect(ctx.destination)
  voices=driverVoices(ctx,bus)
  noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  hardContact=collisionSound(ctx,bus)
  driveSound=engines(ctx,bus,noise)
  const rubber=ctx.createBufferSource(),band=ctx.createBiquadFilter()
  skid=ctx.createGain();skid.gain.value=0;skid.connect(bus)
  rubber.buffer=noise;rubber.loop=true;rubber.connect(band)
  band.type='bandpass';band.frequency.value=1650;band.Q.value=6;band.connect(skid);rubber.start()
 }
 function tone(f,volume,len,at=0,end=f,shape='sine',dest=bus){
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+at
  o.type=shape;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+len)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.012)
  g.gain.setTargetAtTime(.00001,t+len,.026)
  o.connect(g);g.connect(dest);o.start(t);o.stop(t+len+.18)
 }
 function honk(f,len,at,gain,dest){
  for(const n of [1,1.238]){
   tone(f*n,gain,len,at,f*n*.98,'triangle',dest)
   tone(f*n*2,gain*.31,len,at,f*n*2.01,'sawtooth',dest)
  }
 }
 const ready=()=>ctx&&!muted&&!stopped
 return {get context(){return ctx},get master(){return bus},get ready(){return !!ready()},get enabled(){return !!ctx&&!muted},silence:()=>voices?.stop(),toggle(talk=true){
   init();if(!ctx)return false
   ctx.resume();muted=!muted
   bus.gain.setTargetAtTime(muted||stopped?0:1,ctx.currentTime,.012)
   if(muted)voices.stop()
   else if(talk)voices.preload()
   return !muted
  },update(mps,drive,stop,slide=0,engine=true,gearbox,weather,inside=false,tunnel=false){
   if(!ctx)return
   if(stop&&!stopped)voices.stop()
   stopped=stop
   const t=ctx.currentTime
   bus.gain.setTargetAtTime(ready()?1:0,t,.014)
   skid.gain.setTargetAtTime(0,t,.022)
   driveSound(ready()&&engine,mps,drive,slide,gearbox,weather,inside,tunnel)
  },ride(speed,hit=false){
   if(!ready())return
   const t=ctx.currentTime
   driveSound(false,0,false,0)
   skid.gain.setTargetAtTime(speed*.021,t,.045)
   if(hit){
    tone(336,.12,.1,0,176,'triangle')
    tone(874,.037,.16,0,651)
   }
  },quack(cheer=false){
   if(!ready())return
   for(let i=0;i<(cheer?8:2);i++){
    const f=i<2?271:212+Math.random()*139
    const t=ctx.currentTime+(i<2?.209*i:.401+Math.random()*.358)
    const o=ctx.createOscillator(),v=ctx.createGain(),b=ctx.createBiquadFilter()
    b.type='bandpass';b.Q.value=2.126
    b.frequency.setValueAtTime(f*2.82,t);b.frequency.linearRampToValueAtTime(f*5.328,t+.058)
    b.frequency.exponentialRampToValueAtTime(f*1.821,t+.188)
    o.type='sawtooth'
    o.frequency.setValueAtTime(f*.73,t);o.frequency.linearRampToValueAtTime(f*1.48,t+.036)
    o.frequency.exponentialRampToValueAtTime(f*.52,t+.17)
    v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(i<2?.38:.106,t+.034)
    v.gain.exponentialRampToValueAtTime(.0001,t+.237)
    o.connect(b);b.connect(v);v.connect(bus);o.start(t);o.stop(t+.246)
   }
  },splash(){
   if(!ready())return
   for(let i=0;i<4;i++){
    const src=ctx.createBufferSource(),v=ctx.createGain(),b=ctx.createBiquadFilter(),t=ctx.currentTime+i*.152
    b.type='bandpass';b.Q.value=.618;b.frequency.setValueAtTime(231+522*i,t)
    b.frequency.exponentialRampToValueAtTime(219+104*i,t+.68)
    v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(.297-.049*i,t+.041)
    v.gain.exponentialRampToValueAtTime(.0001,t+1.355)
    src.buffer=noise;src.loop=true
    src.connect(b);b.connect(v);v.connect(bus);src.start(t,.171*i);src.stop(t+1.37)
   }
  },bell(){
   if(!ready())return
   const t=ctx.currentTime
   for(const [i,f] of [961,1441,1930,2497,2974,4231].entries()){
    const a=ctx.createOscillator(),v=ctx.createGain()
    const start=t+(i%2)*.007
    a.frequency.value=f
    v.gain.setValueAtTime(.00001,start)
    v.gain.exponentialRampToValueAtTime(.083/(i*.55+1),start+.009)
    v.gain.exponentialRampToValueAtTime(.00001,start+1.76-i*.21)
    a.connect(v);v.connect(bus)
    a.start(start);a.stop(start+1.81)
   }
  },horn(){
   if(!ready())return
   ctx.resume();honk(350,.22,0,.086,bus)
  },commuter(pan,distance,pitch,long){
   if(!ready())return
   const dest=ctx.createStereoPanner?.()||bus
   if(dest!==bus){dest.pan.value=pan;dest.connect(bus)}
   const gain=.041/(1+distance*.039)
   honk(pitch,long?.389:.137,0,gain,dest)
   if(!long)honk(pitch,.218,.214,gain*.82,dest)
  },rage(clip,pan,preset,distance=0,heat=0){
   if(!ready())return
   const f=[310,382,435,271,345,407][preset]
   const level=1/(1+distance*.028)
   let dest=bus
   if(ctx.createStereoPanner){dest=ctx.createStereoPanner();dest.pan.value=pan*.83;dest.connect(bus)}
   const tail=[.18,.29,.15,.38,.25,.19][preset]+heat*.163
   honk(f,.125+heat*.028,0,.075*level,dest)
   honk(f,tail,.186,.065*level,dest)
   if(clip)voices.call(clip,pan,distance,.22+tail+Math.random()*.06)
   else voices.stop()
  },thud(force){
   if(!ready())return
   tone(87,.219*force,.082,0,37)
   tone(137,.112*force,.041,.048,58,'triangle')
   tone(361,.025*force,.019,.018,234,'triangle')
  },crash(speed,kind,side){
   if(!ready())return
   if(kind){hardContact(speed,kind,side);return}
   const gain=Math.min(1,speed/10)
   tone(133,.23*gain,.15,0,32,'triangle')
   tone(84,.25*gain,.13,.068,37)
   const n=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain(),t=ctx.currentTime
   n.buffer=noise;filter.type='lowpass';filter.frequency.value=2400;filter.frequency.exponentialRampToValueAtTime(110,t+.31)
   n.connect(filter);filter.connect(env);env.connect(bus)
   env.gain.value=.49*gain;env.gain.exponentialRampToValueAtTime(.001,t+.42)
   n.start();n.stop(t+.43)
  },cue(which){
   const final=which==='win'||which==='loss'
   if(!ctx||muted||stopped&&!final)return
   const melody={tick:[489],go:[978],gate:[660,880],win:[494,622,740,988],loss:[330,262,196],yield:[930,930]}[which]
   melody.forEach((f,i)=>tone(f,.078,i===melody.length-1&&(final||which==='go')?.31:.08,i*.122,f,'sine',final?ctx.destination:bus))
  }}
}
