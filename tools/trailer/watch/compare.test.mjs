// Exercise the local comparison with a deterministic pair of media clocks.
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {resolve} from 'node:path'
import {runInNewContext} from 'node:vm'
import {cuts} from '../cut.js'

const root=resolve(process.argv[2],'../Trailer/Signals VI/Review')
const html=readFileSync(resolve(root,'Compare.html'),'utf8')
assert.ok(html.includes('<title>Boston Drive · Signals V and VI</title>'))
const films=[...html.matchAll(/<video id="(old|fresh)"[^>]* src="([^"]+)"/g)]
assert.deepEqual(films.map(([,key,url])=>[key,decodeURIComponent(url)]),[
 ['old','../../Signals V/Boston Drive - Signals V.mp4'],
 ['fresh','../Boston Drive - Signals VI.mp4']
])
for(const [,value] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
 if(value.startsWith('data:')||value[0]==='#')continue
 assert(!/^(?:[a-z]+:|\/)/i.test(value))
 assert(statSync(resolve(root,decodeURIComponent(value))).size)
}
const code=html.split('<script>')[1].split('</script>')[0].trim()
assert.equal(code,readFileSync(new URL('./compare.js',import.meta.url),'utf8').trim())
class Element extends EventTarget{
 constructor(){
  super()
  this.attr={}
  this.dataset={}
  this.classList={toggle:(k,b)=>this[k]=b}
  this.style={setProperty:(k,v)=>this[k]=v}
  this.parentElement=this
  this.playbackRate=1;this.readyState=0
 }
 setAttribute(k,v){this.attr[k]=v}
 play(){this.paused=false;return Promise.resolve()}
 pause(){this.paused=true}
}
const nodes=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],new Element()]))
const shots=[...html.matchAll(/<button type="button" data-shot="[^"]+"[^>]*>/g)].map(([tag])=>{
 const el=new Element()
 for(const [,k,v] of tag.matchAll(/data-(\w+)="([^"]+)"/g))el.dataset[k]=v
 return el
})
// Cover the six prints, the church shot that lost its byline, the entire
// arm movement and the new State House. Exclude the unchanged dissolve.
const edits={
 credits:['harbor','party','chests'], lights:['warning'], map:['crossing'],
 prints:['lexington','concord','declaration'], driver:['reaction'], common:['rising']
}
assert.deepEqual(shots.map(s=>s.dataset.shot),Object.keys(edits))
for(const {dataset:{shot,start,end,at}} of shots){
 const span=cuts.filter(c=>c.end>+start&&c.start<+end)
 assert.deepEqual(span.map(c=>c.id),edits[shot])
 assert.equal(+start,span[0].start)
 assert.equal(+end,span.at(-1).end)
 assert.ok(+at>+start&&+at<+end)
}
const document=Object.assign(new EventTarget(),{getElementById:id=>nodes[id],querySelectorAll:()=>shots})
let raf
const window=new EventTarget()
runInNewContext(code,{document,window,location:{hash:'#driver'},requestAnimationFrame:fn=>{raf=fn;return 1},
 cancelAnimationFrame:()=>{raf=null}})
const {old,fresh,scrub,play}=nodes
for(const m of [old,fresh]){
 m.readyState=2
 m.dispatchEvent(new Event('loadedmetadata'))
}
function at(f){
 assert.equal(Math.floor(fresh.currentTime*30),f)
 assert.equal(fresh.currentTime,old.currentTime)
 assert.equal(+scrub.value,f)
}
at(831)
old.currentTime=0
old.seeking=true
old.dispatchEvent(new Event('canplay'))
assert.equal(old.currentTime,0)
old.seeking=false
old.dispatchEvent(new Event('canplay'))
at(831)
assert(old.muted&&!fresh.muted)
nodes.hearOld.onclick()
assert(!old.muted&&fresh.muted)
nodes.hearNew.onclick()
nodes.wipe.onclick()
assert(nodes.picture.wipe&&!nodes.wipeControl.hidden)
nodes.split.value=31;nodes.split.oninput()
assert.equal(nodes.picture['--divide'],'31%')
nodes.side.onclick()
assert(!nodes.picture.wipe&&nodes.wipeControl.hidden)
nodes.speed.onclick()
assert.equal(old.playbackRate,.5)
assert.equal(fresh.playbackRate,.5)
nodes.speed.onclick()
for(const button of shots){
 const {at:focus,start,end}=button.dataset
 button.onclick()
 assert.equal(button.attr['aria-current'],'true')
 at(+focus)
 nodes.back.onclick();at(focus-1)
 nodes.next.onclick();at(+focus)
 scrub.value=+end+6;scrub.oninput();at(end-1)
 nodes.next.onclick();at(end-1)
 scrub.value=+start;scrub.oninput()
 nodes.back.onclick();at(+start)
 nodes.mark.onclick();at(+focus)
 await play.onclick();at(+start)
 assert(!fresh.paused&&!old.paused)
 fresh.currentTime+=.11
 const running=fresh.currentTime
 fresh.dispatchEvent(new Event('canplay'))
 assert.equal(fresh.currentTime,running)
 raf()
 assert.equal(old.currentTime,fresh.currentTime)
 await play.onclick()
 assert(old.paused&&fresh.paused&&!raf)
 await play.onclick()
 fresh.currentTime=(+end+.1)/30;raf();at(end-1)
 assert(old.paused&&fresh.paused&&!raf)
}
const pending=play.onclick()
nodes.mark.onclick()
await pending
assert(!raf&&old.paused&&fresh.paused)
console.log('Signals V and VI ·',shots.length,'paired scenes, shot boundaries, key frames, stepping, audio, wipe, slow motion, resync and replay passed')
