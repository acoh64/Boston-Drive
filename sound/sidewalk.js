import {asset} from '../downloads.js'
import {clamp,random} from '../roads.js'
import {source} from '../streets/resonance.js'
import {mallet} from '../collisionSound.js'
import {gain,hz,wave} from './kernels.js'
import {nightMix} from '../nightState.js'
import {air} from '../atmosphere.js'

const {sin,cos,PI,min,hypot}=Math
// Independent stereo field beds, loaded together on the first audible walk.
// Decode only what's needed at the listener and release distant beds.
export const recordings={
 city:[0,249021],park:[249021,499050],air:[499050,709767],water:[709767,955764]
}

// Crossfade *after* decoding to avoid looping MP3 frame padding. The last
// sample of the body is adjacent to the first sample of the folded tail.
export function fold(ctx,track,seconds=.97){
 const rate=track.sampleRate,skip=Math.round(rate*.103),overlap=Math.round(rate*seconds)
 const size=track.length-skip*2-overlap
 if(size<overlap)throw Error('Truncated soundscape')
 const out=ctx.createBuffer(track.numberOfChannels,size,rate)
 for(let ch=0;ch<out.numberOfChannels;ch++){
  const a=track.getChannelData(ch),b=out.getChannelData(ch)
  b.set(a.subarray(skip,skip+size))
  for(let j=0;j<overlap;j++){
   const f=j*(PI*.5)/overlap
   b[j]=sin(f)*b[j]+cos(f)*a[skip+size+j]
  }
 }
 return out
}

// Measure nearby shore and tree cover on a small compass rose. A single
// polygon test at the player's feet would always say dry land at the river.
const rays=Array.from({length:8},(_,i)=>[cos(i*PI/4),sin(i*PI/4)])
export function soundscape(g,p,night=nightMix.value,snow=air.bdSnow.value,rain=air.bdRain.value){
 const {x,z}=p
 const park=(u,v)=>g.parks?.contains(u,v)||g.common?.inside?.(u,v)||g.garden?.inside?.(u,v)
 const lawn=!!park(x,z)
 let trees=lawn?4:0
 let water=g.water?.contains(x,z)?1:0
 for(const [a,b] of rays){
  if(park(x+12*a,z+12*b))trees++
  for(const d of [3,8,15,26,42]){
   const level=(49-d)/48
   if(level<=water)break
   if(g.water?.contains(x+d*a,z+d*b)){water=level;break}
  }
 }
 const parkMix=trees/12
 const winter=air.bdSeason.value>2.5
 const damp=(1-.32*snow)*(1-.31*rain)
 // The Frog Pond rink and its skaters replace the open water in winter.
 const ice=winter&&g.common?.pondDistance?.(x,z)<46
 const surf=ice?0:water*water
 const shade=parkMix*(1-.79*night)*(winter?.37:1)
 return {
  city:(.306-.251*parkMix)*(1-.58*night)*damp*(1-.65*surf),
  park:.239*shade*damp,
  air:(.093+.053*night+.018*parkMix)*damp,
  water:.158*surf*(1-.14*rain),
  surface:snow>.38?'snow':p.deck?'wood':lawn&&!g.onRoad?.(x,z,1)?'grass':'paving'
 }
}

// Heel, toe roll and a short sole scuff. No repeating sample clock. The
// avatar calls this at the actual foot plant, including in first person.
export function sole(surface,variation=0){
 const r=random(6417+431*variation),w=wave(.31)
 const {burst,ring}=mallet(hz,w,r)
 const powder=surface==='snow',turf=surface==='grass',wood=surface==='wood',soft=powder||turf
 const weight=.89+.2*r(),hit=.006+r()*.004,toe=.059+.019*r()
 burst(hit,soft?.148:.105,1.26,161,.48)
 burst(hit+.002,.093,soft?.305:.53,687,.41)
 burst(toe,.122,.56,271,.34)
 if(wood){
  ring(hit,119+11*r(),.163,.182,.23)
  ring(hit,239+17*r(),.11,.068)
 }
 if(soft){
  for(let i=0;i<(powder?33:15);i++){
   const t=hit+(r()**1.6)*.119
   burst(t,.018+.044*r(),.035+.076*r(),(powder?900:1500)+r()*2790,.54)
  }
 }else{
  burst(hit,.066,.163,2037,.31)
  burst(toe+.008,.098,.156,3300,.5)
 }
 burst(.114,.142,.087,1913,.26)
 return gain(w,(soft?.068:.082)*weight)
}

export function sidewalk(ctx,out,g,board,download=asset){
 let next=0,bank,surface='paving',here=false,x=1e6,z=1e6,walked=0,retry=0
 const layers=new Map()
 const load=key=>{
  const [lo,hi]=recordings[key],item={quiet:null}
  layers.set(key,item)
  bank??=download('sidewalk.bin').catch(err=>{bank=null;throw err})
  bank.then(bytes=>ctx.decodeAudioData(bytes.slice(lo,hi))).then(decoded=>{
   if(layers.get(key)!==item)return
   item.clip=fold(ctx,decoded)
   next=0
  }).catch(()=>{
   // A missing ambience never interrupts driving, footsteps or announcements.
   if(layers.get(key)!==item)return
   layers.delete(key);retry=ctx.currentTime+20
  })
  return item
 }
 function silence(){
  if(!here)return
  here=false
  for(const v of layers.values())v.voice?.end()
  layers.clear()
  next=0
 }
 function update(ear){
  if(!g.onFoot||g.onFoot!==ear||g.cyclist||g.transit?.riding){silence();return}
  const now=ctx.currentTime
  if(now<next&&hypot(ear.x-x,ear.z-z)<4)return
  const jump=hypot(ear.x-x,ear.z-z)>34||!here
  x=ear.x;z=ear.z;here=true;next=now+.205
  const mix=soundscape(g,ear);surface=mix.surface
  for(const key of Object.keys(recordings)){
   const amp=mix[key],audible=amp>.007
   let item=layers.get(key)
   if(!item){
    if(!audible||now<retry)continue
    item=load(key)
   }
   if(!audible){
    item.quiet??=now
    if(now-item.quiet>2.44){
     item.voice?.end();layers.delete(key)
    }else item.voice?.level.setTargetAtTime(0,now,.346)
    continue
   }
   item.quiet=null
   if(!item.clip)continue
   if(!item.voice){
    // Different loop lengths, slight rate variation and an independent phase
    // on re-entry keep repeated walks from starting on the same passing car.
    item.voice=source(ctx,out,item.clip,true,0,0,.984+.027*Math.random(),Math.random()*item.clip.duration)
   }
   item.voice.level.setTargetAtTime(amp,now,jump?.124:.356)
  }
 }
 function step(side,speed){
  if(!here||!side||speed<.17)return
  walked++
  const kind=surface,n=(walked*7+Math.floor(walked/5))%5
  const run=clamp((speed-2.28)/2.94,0,1)
  const force=(.269+.12*run)*min(1,speed*.88)
  board.shot('sole:'+kind+':'+n,()=>sole(kind,n),force,side*.119,.938+.032*n+run*.123)
 }
 return {update,step,silence}
}
