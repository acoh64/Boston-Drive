// Run with node tools/driverVoices.test.js. The voice bank is local.
// Simulate Web Audio, network failures and delayed decodes without a speaker.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {drivers,bankSize} from '../driverLines.js'
import {driverLines,driverVoices} from '../driverVoices.js'
import {motor} from '../audio.js'

const file=readFileSync(new URL('../dist/drivers-v4.bin',import.meta.url))
assert.equal(file.length,bankSize)
assert.equal(drivers.length,6)
const clips=[]
for(const driver of drivers)for(const reason of ['crash','cutoff','blocked','horn','pickup']){
 const group=driver[reason]
 assert.equal(group.length,reason==='pickup'?6:18)
 assert.equal(new Set(group.map(c=>c.text)).size,group.length)
 clips.push(...group)
}
assert.equal(new Set(clips.map(c=>c.text)).size,clips.length)
let offset=0
for(const {text,start,end,duration} of clips.sort((a,b)=>a.start-b.start)){
 assert.ok(text.trim()&&Number.isFinite(duration)&&duration>0)
 assert.equal(start,offset)
 assert.ok(Number.isInteger(end)&&end>start&&end<=bankSize)
 assert.ok(file.toString('ascii',start,start+3)==='ID3'||(file.readUInt16BE(start)&0xffe0)===0xffe0,
  'Missing MP3 header at '+start)
 offset=end
}
assert.equal(offset,bankSize)

// Even when the RNG keeps picking the same index, remember each driver and
// situation independently across interleaved calls from other vehicles.
const random=Math.random
try{
 const pick=driverLines(),last=new Map(),round=new Map()
 for(const value of Array.from({length:64},(_,i)=>[0,.5,.999999][i%3])){
  Math.random=()=>value
  for(const [i,set] of drivers.entries())for(const reason of Object.keys(set)){
   const group=set[reason],line=pick(i,reason)
   assert.ok(group.includes(line))
   assert.notEqual(last.get(group),line.text)
   last.set(group,line.text)
   if(!round.has(group))round.set(group,new Set())
   const seen=round.get(group)
   assert.ok(!seen.has(line),'Repeated a line before finishing the round')
   seen.add(line)
   if(seen.size===group.length)seen.clear()
  }
 }
}finally{Math.random=random}

const flush=()=>new Promise(resolve=>setImmediate(resolve))
const requests=[],decoded=[],played=[],tones=[]
const bytes=file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength)
let response={ok:true,arrayBuffer:async()=>bytes},pending,ctx
globalThis.fetch=async url=>{requests.push(url);return response}
function param(){
 function set(value){this.value=value}
 return {setValueAtTime:set,setTargetAtTime:set,linearRampToValueAtTime:set,exponentialRampToValueAtTime:set}
}
function node(props={}){
 return {...props,outputs:[],connect(dest){this.outputs.push(dest)},disconnect(){this.outputs=[]},
  start(at){this.at=at;if(this.buffer?.voice)played.push(this)},
  stop(at){this.stopped=at}}
}
class Audio{
 constructor(){this.sampleRate=24000;this.currentTime=1;this.destination=node();ctx=this}
 async resume(){}
 createBuffer(){return {getChannelData:()=>new Float32Array(32)}}
 createGain(){return node({gain:param()})}
 createBiquadFilter(){return node({Q:param(),frequency:param()})}
 createBufferSource(){return node({playbackRate:param()})}
 createOscillator(){const o=node({frequency:param()});tones.push(o);return o}
 createStereoPanner(){return node({pan:param()})}
 createDelay(){return node({delayTime:param()})}
 async decodeAudioData(chunk){
  decoded.push(Buffer.from(chunk))
  if(pending)await pending
  return {voice:true}
 }
}
globalThis.window={AudioContext:Audio}
globalThis.AudioContext=Audio
const sound=motor(),clip=drivers[1].cutoff[1]
sound.rage(clip,-1,1)
sound.horn()
assert.equal(sound.context,undefined)
assert.equal(tones.length,0)
assert.equal(sound.toggle(false),true)
// An ongoing honk must fade with the city when F or pause interrupts it.
// Routing to the hardware destination directly would bypass the mute switch.
const initial=tones.length
sound.horn()
assert(tones.length>initial)
for(const tone of tones.slice(initial))assert.equal(tone.outputs[0].outputs[0],sound.master)
const engine=tones.length
sound.rage(null,-1,1)
assert.ok(tones.length>engine)
assert.equal(requests.length,0)
assert.equal(decoded.length,0)
assert.equal(sound.toggle(),false)
const quiet=tones.length
assert.equal(sound.master.gain.value,0)
sound.horn()
sound.rage(clip,1,1)
assert.equal(tones.length,quiet)
assert.equal(sound.toggle(),true)
sound.rage(clip,-1,1,2)
await flush()
assert.deepEqual(requests,['drivers-v4.bin'])
assert.equal(decoded.length,1)
assert.ok(decoded[0].equals(file.subarray(clip.start,clip.end)))
assert.equal(played.length,1)
const first=played[0]
assert.ok(first.at>ctx.currentTime)
function signal(source){
 const [filter]=source.outputs,[volume]=filter.outputs
 const direct=volume.outputs.find(n=>n.pan),reflection=volume.outputs.find(n=>n.delayTime)
 assert.ok(direct.pan.value*reflection.outputs[0].outputs[0].pan.value<0)
 return {pan:direct.pan.value,level:volume.gain.value,cutoff:filter.frequency.value}
}
const near=signal(first)
assert.ok(near.pan<0)
sound.rage(clip,1,1,34)
await flush()
assert.ok(first.stopped>=ctx.currentTime)
first.onended()
assert.equal(first.outputs.length,0)
assert.equal(played.length,2)
const far=signal(played[1])
assert.ok(far.pan>0&&far.level<near.level&&far.cutoff<near.cutoff)
sound.update(0,false,true)
assert.ok(played[1].stopped>=ctx.currentTime)
const paused=tones.length
assert.equal(sound.master.gain.value,0)
sound.horn()
sound.rage(clip,1,1)
assert.equal(tones.length,paused)
sound.update(0,false,false)

// A late decode must stay cancelled even if the mute or pause is brief.
for(const interrupt of [
 ()=>{sound.toggle();sound.toggle()},
 ()=>{sound.update(0,false,true);sound.update(0,false,false)},
 ()=>sound.silence(),
 ()=>sound.rage(null,1,1),
 ()=>{ctx.currentTime+=2}
]){
 const before=decoded.length
 let finish
 pending=new Promise(resolve=>{finish=resolve})
 sound.rage(clip,1,1)
 await flush()
 assert.equal(decoded.length,before+1)
 interrupt()
 finish();pending=null
 await flush()
 assert.equal(played.length,2)
}
assert.equal(requests.length,1)

// Fail closed on an unavailable or partial bank. Subsequent attempts can
// recover, including on a device without a stereo panner.
ctx.createStereoPanner=null
const voices=driverVoices(ctx,ctx.destination)
response={ok:false}
assert.equal(await voices.preload(),null)
response={ok:true,arrayBuffer:async()=>bytes.slice(1)}
assert.equal(await voices.preload(),null)
response={ok:true,arrayBuffer:async()=>bytes}
const fetching=Promise.withResolvers()
response.arrayBuffer=()=>fetching.promise
const waiting=voices.call(clip,1,0,.4)
voices.stop()
fetching.resolve(bytes)
await waiting
assert.equal(played.length,2)
await voices.call(clip,1,0,.4)
assert.equal(played.length,3)
voices.stop()
assert.ok(played[2].stopped>=ctx.currentTime)
console.log('Driver voices passed · '+clips.length+' clips, rotation, horns, pan, distance, interruption and retries')
