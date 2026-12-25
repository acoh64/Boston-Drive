import {asset} from './downloads.js'
import {lines,dialogueSize} from './dialogueLines.js'

// Passengers, counter staff and visitors all share a small, interruptible
// dialogue channel. The script and subtitles work even with audio off.
export function conversation(g,audio){
 const box=document.getElementById('dialogue'),speaker=box.querySelector('b'),caption=box.querySelector('span')
 let file,node,volume,serial=0,left=0,current=''
 function preload(){
  if(!audio.enabled)return
  return file??=asset('dialogue.bin').then(buf=>{
   if(buf?.byteLength!==dialogueSize){file=null;return null}
   return buf
  }).catch(()=>{file=null;return null})
 }
 function silence(){
  serial++
  if(!node)return
  const now=audio.context.currentTime
  volume.gain.setTargetAtTime(.00001,now,.012)
  node.stop(now+.06)
  node=null
 }
 function stop(){
  silence()
  box.hidden=true
  current='';left=0
 }
 async function start(r,id){
  const data=await preload()
  if(!data||id!==serial||!audio.enabled)return
  const ctx=audio.context
  const buffer=await ctx.decodeAudioData(data.slice(r.start,r.end))
  if(id!==serial||!audio.enabled)return
  node=ctx.createBufferSource()
  node.buffer=buffer
  volume=ctx.createGain()
  volume.gain.value=.89
  if(current.startsWith('mb_')){
   const amp=ctx.createBiquadFilter(),high=ctx.createBiquadFilter()
   amp.type='lowpass';amp.frequency.value=4184
   high.type='highpass';high.frequency.value=341
   node.connect(high);high.connect(amp);amp.connect(volume)
   volume.gain.value=.776
  }else node.connect(volume)
  volume.connect(ctx.destination)
  node.start()
  left=Math.max(left,buffer.duration+.38)
  g.radio?.duck(left+.34)
 }
 function say(key,force=false){
  const r=lines[key]
  if(!r||!force&&left>0)return false
  silence()
  current=key
  left=Math.max(2.17,r.duration+.38,r.text.length/19)
  speaker.textContent=r.name
  caption.textContent=r.text
  box.hidden=false
  if(audio.enabled){
   audio.silence()
   start(r,serial).catch(()=>{})
  }
  return true
 }
 function step(dt){
  if(!left)return
  if(node&&!audio.enabled)silence()
  if((left-=dt)<=0)stop()
 }
 return {say,preload,stop,step,get active(){return current},get remaining(){return left}}
}
