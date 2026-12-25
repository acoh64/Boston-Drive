import {asset} from '../../downloads.js'
import {tracks} from './tracks.js'

// Share the verified 2.3 MB packet across visits. Keep decoded audio only
// for the current room and discard it when the room or sound bus closes.
let file
function library(){
 return file??=asset('nightlife.bin').catch(e=>{file=null;throw e})
}

export function player(sound,load=library){
 let bus=null,off,bank=new Map()
 const live=new Map()
 function quit(item,now,hard=false){
  const {src,node}=item
  if(hard){src.stop();node.disconnect();return}
  node.gain.setTargetAtTime(0,now,.008)
  src.onended=()=>node.disconnect()
  src.stop(now+.051)
 }
 function stop(){
  if(!bus)return
  for(const item of live.values())quit(item,0,true)
  live.clear();bank=new Map();bus=null
  off?.();off=null
 }
 function entry(id){
  if(bank.has(id))return bank.get(id)
  const clip=tracks[id],port=bus,cache=bank,record={}
  const ctx=port.context
  bank.set(id,record)
  // The frame loop alone can start a source. A response arriving after
  // a pause, a missed mix or a room change cannot start playing by itself.
  record.ready=load().then(bytes=>{
   if(cache!==bank)return
   return ctx.decodeAudioData(bytes.slice(clip.start,clip.end))
  }).then(buffer=>{
   if(cache===bank&&buffer)record.buffer=buffer
  }).catch(()=>{if(cache===bank)record.failed=true})
  return record
 }
 function step(ids,t,volume,preload){
  const next=sound?.enabled&&sound.input
  if(!next){stop();return}
  if(bus!==next){
   stop();bus=next
   off=sound.onDetach?.(stop)
  }
  const ctx=bus.context,now=ctx.currentTime
  let ready=true
  for(const id of ids){
   const q=entry(id)
   if(!q.buffer&&!q.failed)ready=false
  }
  if(preload)for(const id of preload)entry(id)
  if(!ready)return
  for(const [id,item] of live){
   if(!ids.includes(id)||Math.abs(item.origin-(t-now))>.105){
    quit(item,now)
    live.delete(id)
   }else if(Math.abs(volume-item.volume)>.001){
    item.node.gain.setTargetAtTime(volume,now,.058)
    item.volume=volume
   }
  }
  const at=now+.009
  for(const id of ids){
   if(live.has(id))continue
   const {buffer}=entry(id)
   if(!buffer)continue
   const {duration,pickup}=tracks[id],src=ctx.createBufferSource(),node=ctx.createGain()
   // Some WebKit builds expose the encoder's 1105-sample delay instead
   // of honoring the MP3 gapless header. Trim only untrimmed decodes.
   const begin=buffer.duration-duration>.024?1105/44100:0
   const length=Math.min(duration,buffer.duration-begin)
   src.buffer=buffer;src.loop=true;src.loopStart=begin;src.loopEnd=begin+length
   node.gain.value=0;node.gain.setTargetAtTime(volume,at,.008)
   src.connect(node);node.connect(bus)
   src.start(at,begin+((t+at-now+pickup)%length+length)%length)
   live.set(id,{src,node,origin:t-now,volume})
  }
 }
 return {step,stop,get ready(){return Promise.all(Array.from(bank.values(),q=>q.ready))}}
}
