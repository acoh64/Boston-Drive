import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {houseAudio} from '../sounds.js'
import {tracks} from './tracks.js'
import {player} from './player.js'
import {mix} from '../phoenix/night.js'
import {music} from '../sojuba/music.js'

const data=readFileSync(new URL('../../dist/nightlife.bin',import.meta.url))
const bytes=data.buffer.slice(data.byteOffset,data.byteOffset+data.length)
let end=0
for(const [name,c] of Object.entries(tracks)){
 assert.equal(c.start,end)
 assert.ok(c.duration>=8&&c.pickup<.1)
 assert.ok(data.subarray(c.start,c.start+256).includes('Info'),name)
 if(!['pop','elements'].includes(name))assert.equal(c.duration,8)
 end=c.end
}
assert.equal(end,data.length)
assert.ok(data.length<2.5e6)

const starts=[],cuts=[],decodes=[]
const connect=()=>({context:ctx,connect(){},disconnect(){this.closed=true}})
const ctx={currentTime:0,destination:{},
 createGain(){return {...connect(),gain:{setTargetAtTime(v,t,d){assert([v,t,d].every(Number.isFinite));this.value=v}}}},
 createBufferSource(){return {...connect(),
  start(at,offset){assert(this.loop&&offset>=this.loopStart&&offset<this.loopEnd);starts.push({at,offset,src:this})},
  stop(t){cuts.push({t,src:this})}}},
 async decodeAudioData(b){
  const c=Object.values(tracks).find(c=>b.byteLength===c.end-c.start)
  assert(c)
  decodes.push(c)
  return {duration:c.duration+(ctx.padded?.041:0)}
 }}
const audio={enabled:false,context:ctx},sound=houseAudio(audio)
let loads=0
const file=async()=>{loads++;return bytes}
const booth=player(sound,file),first=['rhythm0','bass0','keys0'],next=['rhythm0','bass1','keys1']
booth.step(first,0,.8)
assert.equal(loads,0)
audio.enabled=true
const frame=(x=t,ids=first,queued=null)=>{ctx.currentTime=x;booth.step(ids,x,.78,queued)}
let t=.2
frame()
await booth.ready
frame()
assert.equal(starts.length,3)
assert.equal(decodes.length,3)
assert.equal(new Set(starts.map(q=>q.at)).size,1)
assert.ok(starts.every(q=>Math.abs(q.offset-(.2+.009+.03))<.00001))
for(let i=0;i<110;i++)frame(t+=.016,first,next)
await booth.ready
assert.equal(decodes.length,5)
assert.equal(starts.length,3)
frame(2,next)
assert.equal(starts.length,5);assert.equal(cuts.length,2)
assert.equal(cuts.filter(q=>q.src===starts[0].src).length,0,'retain the unchanged rhythm')
assert.equal(starts[3].at,starts[4].at)
sound.route(false)
assert.equal(cuts.length,5)
frame(44,next)
await booth.ready
frame(44.015,next)
assert.equal(starts.length,8)
audio.enabled=false
frame(45)
assert.equal(cuts.length,8)
audio.enabled=true
let release
const gate=new Promise(resolve=>release=resolve)
const slow=player(sound,()=>gate)
slow.step(first,1,.7)
const wait=slow.ready
slow.stop()
release(bytes);await wait
assert.equal(decodes.length,8)
assert.equal(starts.length,8)
const broken=player(sound,async()=>{throw Error('connection lost')})
broken.step(next,3,.6);await broken.ready;broken.step(next,3.06,.6);broken.stop()
assert.equal(starts.length,8)
ctx.padded=true
const pub=player(sound,file),v={current:true,sound,ui:{},plan:{name:'The Phoenix Landing'}}
const original=globalThis.document
const node={children:[],style:{},querySelector(){return{}},replaceChildren(...a){this.children=a},setAttribute(){}}
node.firstChild=node.lastChild=node;v.ui.layer=node
globalThis.document={createElement:()=>node}
const gig=mix(v,pub)
gig.night()
gig.step(.016,10)
await pub.ready;gig.step(.016,10.016)
assert.equal(starts.length,9)
assert.ok(starts.at(-1).src.loopStart>0)
assert.equal(starts.at(-1).src.loopEnd-starts.at(-1).src.loopStart,tracks.elements.duration)
gig.kickoff()
assert.equal(cuts.length,9)
gig.leave()
globalThis.document=original
const bar=player(sound,file),tempo={value:{}},step=music(v,{uniforms:{tempo}},bar)
step(1)
await bar.ready;step(1.016)
assert.equal(starts.length,10)
assert.equal(starts.at(-1).src.loopEnd-starts.at(-1).src.loopStart,tracks.pop.duration)
assert(tempo.value.y>=0&&tempo.value.y<=1)
v.current=false;step(1.1)
assert.equal(cuts.length,10)
console.log('11 stereo tracks, aligned starts, bar changes, pause, mute, exit, pending requests and encoder padding passed.')
