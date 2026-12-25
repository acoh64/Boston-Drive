// Run with node tools/pubSing.test.js. All sound and microphone input is synthetic.
import assert from 'node:assert/strict'
import {songbook,pubSing,vocalPitch,pitchDifference,lyricBeats,tapPoints} from '../pubSing.js'

function voice(out,rate,note){
 const step=2*Math.PI*440*2**((note-69)/12)/rate
 for(let i=0;i<out.length;i++){
  const phase=step*i
  out[i]=.12*Math.sin(phase)+.055*Math.sin(2*phase)+.025*Math.sin(3*phase)+.03
 }
}
import {loungeBook} from '../places/loungeSongs.js'
const notes=new Set()
for(const song of [...songbook,...loungeBook]){
 assert(song.bpm>=90&&song.bpm<=155)
 assert(song.bars.length>=4)
 for(const line of song.bars){
  const beats=lyricBeats(line)
  assert.equal(beats.length,8)
  assert.equal(line.length,11)
  assert.equal(beats.map((b,i)=>((b.join||!i)?'':' ')+b.syll).join(''),line[0].replaceAll('~',''))
  for(const n of line.slice(3))notes.add(n)
 }
}
for(const rate of [22050,44100,48000,96000]){
 const samples=new Float32Array(rate>64000?4096:2048),scratch=new Float32Array(samples.length)
 assert.equal(vocalPitch(samples,rate,scratch),null)
 for(const step of notes)for(const octave of [-12,0,12])for(const offset of [0,2]){
  voice(samples,rate,step+octave+offset)
  const heard=vocalPitch(samples,rate,scratch)
  assert(heard!==null)
  assert(Math.abs(pitchDifference(heard,step)-offset)<.12)
 }
}
assert.deepEqual([0,1.12,4.2,5.39,8.5].map(tapPoints),[100,100,75,45,0])

// Drive the UI on a deterministic fake audio clock. No audio hardware,
// permission dialogs, actual microphone samples or real timers are used.
const noop=()=>{}
const events={},elements=new Map(),ctx2d=new Proxy({},{get:()=>noop})
function node(){
 return {style:{},dataset:{},clientWidth:402,clientHeight:80,append:noop,remove:noop,
  focus(){document.activeElement=this},setAttribute:noop,getContext:()=>ctx2d,
  querySelectorAll:selector=>Array.from({length:selector==='b'?8:3},node),
  querySelector(selector){
   if(!elements.has(selector))elements.set(selector,node())
   return elements.get(selector)
  }}
}
let raf,now=0,stops=0,closes=0,requests=0,exit=0,oscillators=0,note=55,pending
const gain={setValueAtTime:noop,linearRampToValueAtTime:noop,exponentialRampToValueAtTime:noop}
const processor=()=>({gain,frequency:gain,connect:noop,disconnect:noop,start:noop,stop:noop})
class Audio{
 get currentTime(){return now}
 constructor(){this.sampleRate=48000;this.destination={}}
 async resume(){}
 async close(){closes++}
 createBuffer(){return {getChannelData:()=>new Float32Array(32)}}
 createGain(){return processor()}
 createBufferSource(){return processor()}
 createBiquadFilter(){return processor()}
 createOscillator(){oscillators++;return processor()}
 createAnalyser(){return {getFloatTimeDomainData(out){voice(out,48000,note)}}}
 createMediaStreamSource(){return processor()}
}
const mic={getTracks(){return [{stop(){stops++}}]}}
Object.assign(globalThis,{
 window:{devicePixelRatio:2,AudioContext:Audio},
 requestAnimationFrame:fn=>{raf=fn;return 1},cancelAnimationFrame:()=>{raf=null},
 setInterval:()=>0,clearInterval:noop,
 addEventListener:(k,fn)=>{events[k]=fn},removeEventListener:k=>{delete events[k]},
 document:{createElement:node,body:node()}
})
Object.assign(document,{addEventListener,removeEventListener})
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{
 mediaDevices:{async getUserMedia(){requests++;return pending||mic}}
}})
const game=pubSing()
const el=k=>elements.get('.s-'+k)
const key=code=>events.keydown({code,preventDefault:noop,stopPropagation:noop})
game.open(()=>exit++)
assert.equal(game.beat,null)
assert.equal(requests,0)
key('Digit3')
await el('tap').onclick()
assert(oscillators>0&&game.beat<0)
const song=songbook[2],beat=60/song.bpm,count=song.bars.length*8
for(let i=0;i<count;i++){
 now=.085+(4+i)*beat
 key('Space');key('Space');raf()
 assert.equal(el('points').textContent,String((i+1)*100))
}
now+=beat*3
raf()
assert.equal(game.beat,null)
assert.equal(requests,0)
assert.equal(closes,1)
assert(el('deck').innerHTML.includes('Standing ovation'))
el('change').onclick()
key('Digit1')
now=0
await el('voice').onclick()
assert.equal(requests,1)
const interval=60/songbook[0].bpm
for(let i=0;i<8;i++){
 note=songbook[0].bars[0][i+3]+12
 for(const t of [.13,.2,.27]){now=.085+(4+i)*interval+t;raf()}
 assert.equal(el('points').textContent,String(100*(i+1)))
}
events.pagehide({type:'pagehide'})
assert.equal(stops,1);assert.equal(closes,2);assert.equal(game.beat,null)
let grant
pending=new Promise(resolve=>{grant=resolve})
const play=el('voice').onclick()
await Promise.resolve()
assert.equal(requests,2)
key('Escape');game.close()
grant(mic)
await play
assert.equal(exit,1);assert.equal(stops,2);assert.equal(closes,3);assert(!raf)
assert.equal(Object.keys(events).length,0)
// A refused mic request should immediately restore the mic-free path.
navigator.mediaDevices.getUserMedia=async()=>{throw new Error('denied')}
game.open(()=>exit++)
await el('voice').onclick()
assert(el('deck').innerHTML.includes('Sing & tap'))
assert.equal(game.beat,null)
await el('tap').onclick()
assert(game.beat<0)
game.close()
assert.equal(exit,2)
assert.equal(Object.keys(events).length,0)
console.log('Karaoke passed · song timing, pitch, tap scoring, count-in, replay, mic cleanup and delayed permission')
