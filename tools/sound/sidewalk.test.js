import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {recordings,sidewalk,fold,soundscape,sole} from '../../sound/sidewalk.js'
import {level} from '../../sound/kernels.js'
import {air} from '../../atmosphere.js'
const wav=readFileSync(new URL('../../dist/sidewalk.bin',import.meta.url))
let tail=0
for(const [lo,hi] of Object.values(recordings)){
 assert.equal(lo,tail)
 assert(hi>lo+160000&&hi<=wav.length)
 assert.equal(wav.toString('ascii',lo,lo+3),'ID3')
 tail=hi
}
assert.equal(wav.length,tail)
const g={water:{contains:(x,z)=>z>0},parks:{contains:(x,z)=>x>0},common:{pondDistance:()=>2}}
const city=soundscape(g,{x:-50,z:-60}),woods=soundscape(g,{x:50,z:-60})
const shore=soundscape(g,{x:50,z:-1}),night=soundscape(g,{x:50,z:-1},1)
assert(city.city>3*woods.city&&city.park===0&&woods.park>.15)
assert(shore.water>.13&&night.park<shore.park*.33&&city.water===0)
assert(soundscape(g,{x:50,z:-14}).water<shore.water)
air.bdSeason.value=3
assert.equal(soundscape(g,{x:50,z:-1}).water,0)
air.bdSeason.value=2
assert.equal(soundscape(g,{x:50,z:-1},0,.9).surface,'snow')
for(const floor of ['grass','paving','wood','snow']){
 const prints=Array.from({length:5},(_,i)=>sole(floor,i))
 for(const sample of prints){
  assert(level(sample)>.04&&level(sample)<.105)
  assert(sample.every(n=>Number.isFinite(n)&&Math.abs(n)<=1))
 }
 assert.notDeepEqual(prints[1],prints[3])
}
const param=()=>({setTargetAtTime(t){this.value=t}})
let ringing=0,calls=0,prints=0
const mock={connect(){},disconnect(){}}
const ctx={
 currentTime:0,
 createBuffer(n,size,rate){
  const channels=Array.from({length:n},(_,i)=>Float32Array.from({length:size},(_,j)=>Math.sin(j*.021+i)))
  return {getChannelData:i=>channels[i],sampleRate:rate,length:size,duration:size/rate,numberOfChannels:n}
 },
 async decodeAudioData(){return this.createBuffer(2,5000,1000)},
 createBufferSource(){return {...mock,start(){ringing++},stop(){ringing--},playbackRate:param()}},
 createGain:()=>({...mock,gain:param()}),createStereoPanner:()=>({...mock,pan:param()})
}
const loop=fold(ctx,await ctx.decodeAudioData())
for(let c=0;c<2;c++){
 const channel=loop.getChannelData(c)
 assert(Math.abs(channel[0]-channel.at(-1))<.023)
}
const step=sidewalk(ctx,{},g,{shot(){prints++}},async file=>{
 assert.equal(file,'sidewalk.bin');calls++;return wav
})
const p={x:-50,z:-60}
const tick=async()=>{
 ctx.currentTime+=.5
 step.update(p)
 await new Promise(resolve=>setImmediate(resolve))
}
await tick()
assert.equal(calls,0)
g.onFoot=p
await tick()
step.silence()
await tick()
await tick()
assert.equal(ringing,2)
assert.equal(calls,1)
step.step(0,0);step.step(1,2.3);step.step(-1,3.2)
assert.equal(prints,2)
p.x=50;p.z=-1
await tick()
await tick()
assert.equal(ringing,4)
p.x=-50;p.z=-60
for(let i=0;i<7;i++)await tick()
assert.equal(ringing,2)
g.transit={riding:true}
await tick()
assert.equal(ringing,0)
step.step(1,2.3);assert.equal(prints,2)
g.transit.riding=false
g.cyclist=p
await tick();await tick()
assert.equal(ringing,0)
g.cyclist=null
await tick();await tick()
assert.equal(ringing,2)
g.onFoot=null
await tick()
assert.equal(ringing,0)
assert.equal(calls,1)
console.log('Footfall materials, park, winter rink, shoreline, loop seams, boarding, cancellation and mute passed.')
