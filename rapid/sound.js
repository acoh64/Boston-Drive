import {asset} from '../downloads.js'
import {clamp} from '../roads.js'
import {stopMark} from './service.js'
import {clips} from './clips.js'

const {abs,min,max,hypot,cos,sin}=Math
const lineKey=(dir)=>dir>0?'south':'north'
const sideKey=(dir)=>dir>0?'right':dir<0?'left':'both'

// A separate cue sheet per ride. Crossings, precise stop markers and
// scheduled arrivals all drive it. A jump never plays a backlog of calls.
export function soundCues(v,s){
 const t=v.train,events=[]
 if(!t)return events
 const {next,at,dir}=t,manual=v.game?.state
 const person=v.cam==='platform'
 // The original destination and station calls are Red only. All routes
 // share brake, door, terminal and boarding-side clips.
 const red=!v.path||v.path.key==='red'
 const first=s.id!==t.id
 if(first){s.id=t.id;s.stop=s.leg=null;s.open=0}
 const one=(key,gain=1,delay=0)=>events.push({key,gain,delay})
 if(at){
  if(s.stop!==at.id){
   s.stop=at.id;s.leg=null;s.warn=s.clank=false
   if(!first&&s.rate>.08||!manual&&t.t<.58)one('vent',.284)
   if(red&&person&&next)one(lineKey(dir),.564,.89)
   if(!person&&!next)one('stop',.813,1.15)
   else if(red&&first&&!manual&&!person&&t.t<4.95)one(lineKey(dir),.61)
  }
  if(!manual&&!s.warn&&next&&t.t>t.dwell-4.75&&t.t<t.dwell-2.81){
   one('closing',.726);s.warn=true
  }
  if(manual?.phase==='closing'&&!s.warn){
   one('closing',.717);s.warn=true
  }
  if(!s.clank&&next&&(manual?manual.phase==='closing'&&manual.timer>.99:t.t>t.dwell-2.65)){
   one('shut',.645)
   s.clank=true
  }
  if(s.open<=.009&&t.opening>.009&&(!manual||manual.phase==='boarding')&&(!first||t.t<1.47))one('open',.587)
 }else if(!person&&next){
  if(s.leg!==next.id){
   s.leg=next.id;s.called=s.side=s.brake=false;s.stop=null
  }
  const gap=(stopMark(next,dir)-t.d)*dir
  const eta=manual?gap/max(3,t.speed*.59):t.eta
  if(!s.called&&eta<11.62&&gap>1.44){
   if(red)one(next.id,.817)
   s.called=true
   s.until=eta-(red?clips[next.id].duration:0)-.26
  }
  if(s.called&&!s.side&&eta<=min(5.18,s.until)&&eta>2.15){
   one(sideKey(next.id==='sull'&&dir<0?0:next.side(dir)),.648);s.side=true
  }
  if(!s.brake&&eta<5.25&&t.speed>2.48){
   one('brake',.234);s.brake=true
  }
 }
 s.open=t.opening;s.rate=t.speed
 return events
}
function bend(path,t){
 const a=path.sample(t.d-6),b=path.sample(t.d+6)
 return clamp((abs(a.dx*b.dz-b.dx*a.dz)-.032)*10.48,0,1)
}
export function redSound(ctx,out,g){
 const rapid=g.rapid,active=new Set(),cache=new Map()
 let bus,bank,trip,live=false,serial=0,cues={},last=-1
 const loops=new Map()
 function load(key){
  if(cache.has(key))return cache.get(key)
  bank??=asset('rapid.bin').catch(e=>{bank=null;throw e})
  const {start,end}=clips[key]
  const request=bank.then(f=>ctx.decodeAudioData(f.slice(start,end))).catch(e=>{cache.delete(key);throw e})
  cache.set(key,request)
  return request
 }
 function play(buffer,level,after=0,loop=false){
  const b=ctx.createBufferSource(),gain=ctx.createGain(),node={b,gain}
  b.buffer=buffer;b.loop=loop
  gain.gain.value=level
  b.connect(gain);gain.connect(bus)
  active.add(node)
  b.onended=()=>{b.disconnect();gain.disconnect();active.delete(node)}
  b.start(ctx.currentTime+after)
  return node
 }
 function fire({key,gain,delay},f){
  const token=serial,late=ctx.currentTime
  load(key).then(buffer=>{
   if(token===serial&&live&&ctx.currentTime-late<2.08)play(buffer,gain*f,delay)
  }).catch(()=>{})
 }
 function bed(key,volume,rate){
  let pair=loops.get(key)
  if(!pair){
   if(loops.has(key)||volume<.003)return
   const token=serial
   loops.set(key,null)
   load(key).then(buffer=>{
    if(token===serial&&live)loops.set(key,play(buffer,0,0,true))
   }).catch(()=>{if(token===serial)loops.delete(key)})
   return
  }
  pair.gain.gain.setTargetAtTime(volume,ctx.currentTime,.126)
  pair.b.playbackRate.setTargetAtTime(rate,ctx.currentTime,.186)
 }
 function off(){
  if(!live)return
  live=false;serial++;last=-1
  for(const {b,gain} of active){
   gain.gain.setTargetAtTime(0,ctx.currentTime,.011)
   b.stop(ctx.currentTime+.082)
  }
  active.clear();loops.clear()
 }
 function step(ear,yaw,cabin){
  const v=ear.rapid
  let t=v?.train,path=v?.path||rapid.path,pan=0,near=133
  if(!v&&!ear.rail)for(const net of rapid.all||[rapid])for(const train of net.trains||[]){
   for(const a of train.cars){
    if(!a)continue
    const x=a.x-ear.x,z=a.z-ear.z
    if(abs(x)>near||abs(z)>near)continue
    const dist=hypot(x,z,a.y-(ear.altitude??g.height(ear.x,ear.z)))
    if(dist>=near)continue
    near=dist;pan=.85*(x*cos(yaw)-z*sin(yaw))/max(8,dist)
    t=train;path=net.path
   }
  }
  if(!t&&!v){off();return}
  if(trip!==v){off();trip=v;cues={}}
  if(!bus){bus=ctx.createStereoPanner();bus.connect(out)}
  live=true
  const now=ctx.currentTime
  if(now-last<.023)return
  last=now
  const platform=v?.cam==='platform'
  const d=platform&&t?max(0,abs(t.d-v.d)-65):0
  const scale=platform?.95/(1+d*.063):v?v.cam==='follow'?.78:1:(cabin?.46:.875)*clamp((133-near)*.031,0,1)/(1+near*.063)
  if(v&&t)for(const e of soundCues(v,cues))fire(e,scale)
  const speed=t?.speed??0
  bus.pan.setTargetAtTime(pan,now,.17)
  const run=clamp(speed/5.48,0,1)
  bed('idle',v?.246:.121*scale,.966)
  bed('roll',run*scale*(.24+speed*.012)*(v?.indoor?1.13:1),.505+speed*.0351)
  bed('curve',t?scale*run*bend(path,t)*.311:0,.742+.014*speed)
 }
 return {off,step}
}
