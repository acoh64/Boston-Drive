import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {schedule,broadcast} from '../radio.js'
import {station} from '../programs.js'
import {patriots} from '../patriots.js'
const football=readFileSync(new URL('../dist/foxboro.bin',import.meta.url))
assert.equal(patriots.length,32)
let n=0
for(const show of patriots){
 assert.equal(show.start,n)
 assert.equal(show.type,'Pats')
 assert.equal(show.bank,'foxboro.bin')
 assert.equal(football.toString('ascii',n,n+3),'ID3')
 assert(show.end>n&&show.duration>5)
 n=show.end
}
assert.equal(n,football.length)
assert(patriots.reduce((a,t)=>a+t.duration,0)>510)
const bytes=readFileSync(new URL('../dist/rotary.bin',import.meta.url))
let end=0,seconds=0
for(const show of station){
 assert.equal(show.start,end)
 assert.equal(bytes.toString('ascii',show.start,show.start+3),'ID3')
 assert(show.end>show.start&&show.duration>.3)
 end=show.end;seconds+=show.duration
}
assert.equal(end,bytes.length)
assert(seconds>995)
const next=schedule(()=>0)
assert.equal(next().type,'Intro')
const seq=Array.from({length:54},()=>next({mode:'move',weather:'snow'}))
assert.equal(seq[1].title,'Moving day')
assert.equal(seq[5].title,'Snow')
const discussions=seq.filter((s,i)=>i%3===0)
assert.equal(new Set(discussions).size,18)
assert.equal(seq.filter(s=>s.type==='Ad').length,9)
const rounds=schedule(()=>.42)
rounds()
const talks=Array.from({length:28},()=>rounds({},true))
assert.equal(new Set(talks).size,28)
assert.equal(talks.filter(s=>s.bank==='foxboro.bin').length,14)
const footballSchedule=schedule(()=>.7)
const draw=Array.from({length:32},()=>footballSchedule({},false,true))
assert.deepEqual(new Set(draw),new Set(patriots))
assert.notEqual(footballSchedule({},true,true),draw.at(-1))
const flush=()=>new Promise(resolve=>setImmediate(resolve))
let requests=0,live,level,decode
globalThis.fetch=async url=>{
 requests++
 return {ok:true,arrayBuffer:async()=>new Uint8Array(url.includes('foxboro')?football:bytes).buffer}
}
const audio={ready:true,context:{
 currentTime:0,createGain:()=>({connect(){},gain:{setTargetAtTime(v){level=v}}}),
 async decodeAudioData(chunk){
  if(decode)await decode
  assert.equal(new Uint8Array(chunk)[0],73)
  return {}
 },
 createBufferSource:()=>({connect(){},disconnect(){},start(t,cursor){this.cursor=cursor;live=this},stop(){live=null}})
}}
let label
const show=broadcast(audio,s=>label=s?.title,()=>({mode:'move'}))
show.update(false)
assert(!requests)
show.toggle()
await flush()
assert(live)
assert.equal(label,'The Rotary')
assert.equal(requests,1,'No football download on boot or during intro')
audio.context.currentTime=2.1;show.update(true)
assert(!live)
show.update(false);await flush()
assert.equal(live.cursor,2.1)
show.duck(3);show.update(false);assert(level<.3)
audio.context.currentTime+=3.5;show.update(false);assert(level>.9)
live.onended();await flush()
assert.notEqual(label,'The Rotary')
show.skip();await flush()
assert.equal(live.cursor,0)
let done
decode=new Promise(r=>done=r)
show.skip();await flush()
show.toggle();done();await flush()
assert(!live&&!show.enabled)
assert.equal(requests,2)
show.preset();await flush()
assert(live&&show.enabled&&show.patsOnly&&patriots.includes(show.now))
const caller=label
show.update(true)
show.skip();await flush()
assert(!live&&label!==caller&&patriots.includes(show.now))
show.update(false);await flush()
assert(live)
show.preset();await flush()
assert(live&&!show.patsOnly&&station.includes(show.now))
assert.equal(requests,2)
console.log('Radio passed ·',station.length,'segments,',Math.round(seconds),'s · rotation, weather, caller mixing, pause and pending skip')
