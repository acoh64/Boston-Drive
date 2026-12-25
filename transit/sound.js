import {asset} from '../downloads.js'
import {clamp,random} from '../roads.js'
import {announcements} from './publicAddress.js'
const {abs,min,max,cos,sin,hypot}=Math

const terminals=['Boston College','Government Center','Cleveland Circle','Riverside','Union Square','Heath Street','Medford/Tufts']
function announcementPlayer(ctx,out){
 let file,source,serial=0,last=-10
 function cancel(){
  serial++
  if(source){
   source.onended=null
   source.stop();source.disconnect();source=null
  }
  last=-10
 }
 async function play(key){
  const row=announcements[key]
  if(!row||ctx.currentTime-last<2.9)return
  const id=++serial
  last=ctx.currentTime
  try{
   file??=asset('trolley.bin').catch(e=>{file=null;throw e})
   const bank=await file
   if(serial!==id)return
   const clip=await ctx.decodeAudioData(bank.slice(row.start,row.end))
   if(serial!==id)return
   const b=source=ctx.createBufferSource(),gain=ctx.createGain()
   b.buffer=clip;b.connect(gain);gain.connect(out);gain.gain.value=.76
   b.onended=()=>{b.disconnect();gain.disconnect();if(source===b)source=null}
   b.start()
  }catch{if(serial===id)file=null}
 }
 return {play,cancel}
}

// Inharmonic modes of a struck bronze gong, with a slightly quieter
// second hammer strike. No downloaded samples or recordings of staff.
function bell(ctx,out,pan,level){
 const stereo=ctx.createStereoPanner()
 stereo.pan.value=pan;stereo.connect(out)
 let active=0
 for(const delay of [0,.273]){
  for(const [f,a,decay] of [[524,.92,1.85],[532,.59,1.116],[831,.44,.79],[1222,.419,1.261],[1877,.347,.652],[2971,.133,.25],[3541,.344,.036]]){
   const t=ctx.currentTime+delay
   const o=ctx.createOscillator(),g=ctx.createGain()
   o.frequency.value=f;o.connect(g);g.connect(stereo)
   g.gain.setValueAtTime(.000001,t)
   g.gain.linearRampToValueAtTime(max(.00003,level*a*(delay?.79:1)),t+.004)
   g.gain.exponentialRampToValueAtTime(.00001,t+decay)
   active++;o.onended=()=>{if(!--active)stereo.disconnect()}
   o.start(t);o.stop(t+decay+.02)
  }
 }
}
// A pair of flange resonances appears as the bogies negotiate sharp
// curves. Vary them with curvature, speed and wheel rotation rather
// than triggering a fixed sound at a single coordinate.
export function bend(train){
 if(train.speed<1)return 0
 const p=train.path,d=train.distance
 let peak=0
 for(const a of [-14,0,14]){
  const left=p.sample(d+a-6),right=p.sample(d+a+6)
  peak=max(peak,abs(left.dx*right.dz-left.dz*right.dx))
 }
 return clamp((peak-.143)*3.86,0,1)*clamp((train.speed-1)*.233,0,1)
}
function wheelset(ctx,out){
 const stereo=ctx.createStereoPanner(),level=ctx.createGain(),rumble=ctx.createBufferSource()
 const rail=ctx.createBiquadFilter(),motor=ctx.createOscillator(),power=ctx.createGain()
 level.connect(stereo);stereo.connect(out);level.gain.value=power.gain.value=0
 const y=ctx.createBuffer(1,2*ctx.sampleRate,ctx.sampleRate),x=y.getChannelData(0),rand=random(109)
 let low=0
 for(let i=0;i<x.length;i++){
  low+=.112*(rand()-.5-low)
  const t=i/ctx.sampleRate
  const click=max(0,(1-t%.5*47),1-((t+.352)%.5)*51)
  x[i]=low*1.76+(.076+.843*click)*(rand()-.5)
 }
 rail.type='lowpass';rail.frequency.value=830
 rumble.buffer=y;rumble.loop=true;rumble.connect(rail);rail.connect(level)
 const squeal=ctx.createGain(),echo=ctx.createDelay(.2),walls=ctx.createGain()
 squeal.gain.value=walls.gain.value=0;squeal.connect(level)
 const tones=[1134,1697,2801].map((f,i)=>{
  const g=ctx.createGain(),wave=ctx.createOscillator()
  wave.type='sine';wave.frequency.value=f
  g.gain.value=[.063,.026,.009][i]
  wave.connect(g);g.connect(squeal);wave.start()
  return {wave,f}
 })
 const rasp=ctx.createBiquadFilter()
 rasp.type='bandpass';rasp.Q.value=6.3;rasp.frequency.value=2045
 rumble.connect(rasp);rasp.connect(squeal)
 // Short, dark early reflections on concrete, faded out at the portals.
 echo.delayTime.value=.101
 const filter=ctx.createBiquadFilter()
 filter.type='lowpass';filter.frequency.value=1748
 stereo.connect(filter);filter.connect(echo);echo.connect(walls);walls.connect(out)
 motor.type='triangle';motor.connect(power);power.connect(level)
 motor.start();rumble.start()
 return (speed,volume,pan,curve=0,underground=false)=>{
  const t=ctx.currentTime
  stereo.pan.setTargetAtTime(pan,t,.079)
  walls.gain.setTargetAtTime(underground?.298:0,t,.344)
  squeal.gain.setTargetAtTime(curve*(.566+.241*sin(t*11)+.19*sin(t*23)),t,.113)
  if(curve>0)for(const {wave,f} of tones){
   wave.frequency.setTargetAtTime(f*(.983+.0015*speed+.013*curve+.0062*sin(t*8+f)),t,.067)
  }
  level.gain.setTargetAtTime(volume*(.067+speed*.043),t,.084)
  power.gain.setTargetAtTime(.041+.119*min(1,speed/5.8),t,.17)
  motor.frequency.setTargetAtTime(79+speed*24.41,t,.082)
  rail.frequency.setTargetAtTime(291+speed*102,t,.12)
  rumble.playbackRate.setTargetAtTime(.11+speed*.054,t,.195)
 }
}
// A restart on the same branch reuses the train number. Track a manual
// run by its shift object so the new trip gets its own announcements.
export function trolleyPA(pa){
 let inside,closing,stop,bound
 function reset(){
  if(inside)pa.cancel()
  inside=stop=closing=null
 }
 function step(train,shift,clock){
  const {route,dir,d}=train,id=shift||train.number
  if(inside!==id||bound!==train.destination){
   reset()
   inside=id;bound=train.destination
   if(!train.closing)pa.play('head'+terminals.indexOf(train.destination))
  }
  const approach=route.service.visits.find(s=>s.dir===dir&&(s.d-d)*dir>=0&&(s.d-d)*dir<32)
  if(approach&&stop!==approach.id){
   stop=approach.id;closing=null
   if(!train.closing)pa.play(approach.id==='gover'&&!train.path.extension&&dir<0?'pafinal':'pa'+approach.id)
  }
  if(!train.stop||closing===train.stop)return
  if(train.manual){
   // An immediate departure can fall inside the usual PA cooldown.
   // Give the existing warning priority over the destination announcement.
   if(train.closing){pa.cancel();pa.play('standclear');closing=train.stop}
   return
  }
  const visit=route.service.visits.find(v=>v.id===train.stop&&v.dir===dir)
  const age=(clock-visit.time)%route.service.interval
  if((age+route.service.interval)%route.service.interval>visit.dwell-3.226){
   pa.play('standclear');closing=train.stop
  }
 }
 return {step,reset}
}

export function trolleySound(ctx,out,g){
 const pa=trolleyPA(announcementPlayer(ctx,out))
 let roll,lastBell=-10,lastSpeed=0
 function off(){
  roll?.(0,0,0);pa.reset();lastSpeed=0
 }
 function step(ear,yaw,cabin){
  const ride=ear.rail?.ride&&ear.rail.number
  if(!ride)pa.reset()
  let train,dist=117,pan=0
  for(const t of g.rail.trains){
   if(!!t.route.metro!==!!ear.rail?.tunnel&&!ride)continue
   if(ride&&t.number!==ride)continue
   const x=t.x-ear.x,z=t.z-ear.z
   if(abs(x)>150||abs(z)>150)continue
   const a=clamp(-x*t.dx-z*t.dz,-21,21)
   const X=x+t.dx*a,Z=z+t.dz*a
   const h=t.path.level(t.distance,t.direction)-(ear.altitude??g.height(ear.x,ear.z))
   const range=hypot(X,Z,h)
   if(dist>range){
    train=t;dist=range
    pan=ride?0:clamp((X*cos(yaw)-Z*sin(yaw))/max(7,dist),-.91,.91)
   }
  }
  if(!train){
   if(roll&&lastSpeed>=0){roll(0,0,0);lastSpeed=-1}
   return
  }
  const f=ride?.73:(cabin?.49:1)*clamp((117-dist)/44,0,1)/(1+dist*.078)
  roll??=wheelset(ctx,out)
  roll(train.speed,f,pan,bend(train),!!train.route.metro)
  const {speed,route,dir,d}=train
  const crossed=route.median&&route.crossings.some(([u])=>{const gap=(u-d)*dir;return gap>36&&gap<44})
  const leaving=speed>.076&&speed<.85
  if(ctx.currentTime-lastBell>6.7&&(crossed&&speed>3||leaving&&lastSpeed>=0&&lastSpeed<speed)){
   bell(ctx,out,pan,.127*f);lastBell=ctx.currentTime
  }
  lastSpeed=speed
  if(ride)pa.step(train,ear.rail.game,g.rail.clock)
 }
 return {step,off}
}
