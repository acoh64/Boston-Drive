import {asset} from './downloads.js'
import {drivers,bankSize} from './driverLines.js'

// Give each driver a separate rotation for each situation. Draw without
// replacement and keep the last line out of the first draw of the next round.
export function driverLines(){
 const rotations=new Map()
 return (driver,reason,temper=0)=>{
  const set=drivers[driver]||drivers[0]
  const choices=set[reason]||set.blocked
  if(!rotations.has(choices))rotations.set(choices,{left:[],last:null})
  const rotation=rotations.get(choices)
  const {left,last}=rotation
  if(!left.length)left.push(...choices)
  const available=left.length>1?left.filter(c=>c!==last):left
  // Save some of the sharper replies for repeat offenders. All lines still
  // come up once per cycle, even for a driver who never loses their cool.
  const sharp=temper>.54
  const match=available.filter(c=>(choices.indexOf(c)>=Math.max(choices.length-5,Math.ceil(.6*choices.length)))===sharp)
  const pool=match.length&&Math.random()<.8?match:available
  const choice=pool[Math.floor(Math.random()*pool.length)]
  rotation.last=left.splice(left.indexOf(choice),1)[0]
  return rotation.last
 }
}

// A single bank of independently encoded MP3s. Fetch once on sound opt-in,
// decode just the current line and let the browser release it when it ends.
export function driverVoices(ctx,output){
 let bank,active,ticket=0
 function preload(){
  if(!bank)bank=asset('drivers-v4.bin').then(data=>{
   if(data.byteLength!==bankSize)throw Error('Incomplete voice bank')
   return data
  }).catch(()=>{bank=null;return null})
  return bank
 }
 function stop(){
  ticket++
  if(!active)return
  const t=ctx.currentTime
  active.volume.gain.setTargetAtTime(0,t,.006)
  active.source.stop(t+.03)
  active=null
 }
 async function call(clip,pan,distance,delay){
  stop()
  const id=ticket,at=ctx.currentTime+delay
  // If loading took too long, leave the horns and caption on their own.
  // A stale shout should never follow a trip, a pause or a later driver.
  const missed=()=>ticket!==id||ctx.currentTime>at+.42
  try{
   const bytes=await preload()
   if(!bytes||missed())return
   const buffer=await ctx.decodeAudioData(bytes.slice(clip.start,clip.end))
   if(missed())return
   const source=ctx.createBufferSource(),volume=ctx.createGain()
   source.buffer=buffer
   source.playbackRate.value=.985+Math.random()*.03
   // Glass, air and the distance to the other car take the edge off the
   // highest frequencies. Keep speech intelligible above the engine.
   const d=Math.min(36,Math.max(0,distance))
   const filter=ctx.createBiquadFilter()
   filter.type='lowpass';filter.Q.value=-3
   filter.frequency.value=7600/(1+d*.043)
   volume.gain.value=.98/(1+.037*d)
   source.connect(filter);filter.connect(volume)
   const nodes=[source,filter,volume]
   function place(input,side){
    if(!ctx.createStereoPanner){input.connect(output);return}
    const panner=ctx.createStereoPanner()
    panner.pan.value=side
    input.connect(panner);panner.connect(output)
    nodes.push(panner)
   }
   place(volume,pan*.81)
   // A short reflection off the opposite side of the street.
   const wall=ctx.createDelay(.12),bounce=ctx.createGain()
   wall.delayTime.value=.048+d*.0007
   bounce.gain.value=.105
   volume.connect(wall);wall.connect(bounce);place(bounce,-pan*.54)
   nodes.push(wall,bounce)
   active={source,volume}
   source.onended=()=>{
    if(active?.source===source)active=null
    for(const node of nodes)node.disconnect()
   }
   source.start(Math.max(at,ctx.currentTime))
  }catch{
   // An unavailable codec or interrupted context leaves captions usable.
  }
 }
 return {preload,stop,call}
}
