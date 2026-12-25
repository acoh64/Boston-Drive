// No renderer or private recordings needed for timeline and subtitle checks.
// Pass the local asset directory to verify the full set of captured files too.
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {join} from 'node:path'
import {sources,credit,invitation} from './sources.js'
import {plates,fps,frame,cuts,runtime,shortCuts,shortRuntime,frameInfo} from './cut.js'
import {takes} from './takes.js'
import {jaw} from './speech.js'
import {routes} from './watch/scenes.mjs'
import {idleCheck} from './idle.mjs'
import {Scene,PerspectiveCamera,LOD} from 'three'
import {skylineCamera} from './skyline.js'

// A long sleep between 2 s polls should not throw away a film. A camera
// that really stops after the machine wakes must still time out normally.
for(const limit of [60000,160000]){
 const stalled=idleCheck(limit,0)
 assert.equal(stalled(0,2000),false)
 assert.equal(stalled(0,1250000),false)
 for(let i=2000;i<=limit;i+=2000)assert.equal(stalled(0,1250000+i),false)
 assert.equal(stalled(0,1250000+limit+2000),true)
 assert.equal(stalled(1250000+limit+3000,1250000+limit+4000),false)
}

// Model the same 62 m shop cell and retain radius as shops/districts.js.
// The crane starts outside the load range. A cold start used to bring
// the cream office facade into view only when the camera passed the trees.
for(const vertical of [false,true]){
 const cam=new PerspectiveCamera(),scene=new Scene(),shops=new LOD()
 shops.name='Shopping streets | Boston'
 scene.add(shops)
 let loaded=false,visits=0
 shops.update=probe=>{
  const m=probe.matrixWorld.elements
  const dist=Math.hypot(Math.max(0,Math.abs(m[12]-31)-31),Math.max(0,Math.abs(m[14]-341)-31))
  loaded=dist<(loaded?248:196)
  visits++
 }
 const track=skylineCamera({name:'trinity',cam,scene,vertical,
  aim(pos,target,fov){cam.position.fromArray(pos);cam.updateMatrixWorld(true);assert.equal(fov,vertical?68:44)},
  lerp:(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u)})
 assert.equal(visits,1)
 assert.deepEqual(cam.position.toArray(),[0,0,0])
 assert.ok(loaded,'501 Boylston must be ready before the first exposure')
 for(let i=0;i<126;i++){
  track.view(i,i/125)
  shops.update(cam)
  assert.ok(loaded,'Facade lost on frame '+i)
 }
}

const root=process.argv[2]
const history=readFileSync(new URL('./history.md',import.meta.url),'utf8')
assert.deepEqual(Object.keys(sources).sort(),Object.keys(plates).sort())
for(const key of Object.keys(plates)){
 const {url,collection,by}=sources[key]
 assert.equal(credit(key),by+'  ·  '+collection)
 assert.ok(collection&&by&&history.includes(url),key)
 assert.match(url,/^https:\/\/(www\.loc\.gov|commons\.wikimedia\.org)\//)
}
for(const cut of [...cuts,...shortCuts]){
 assert.equal(Boolean(credit(cut.source)),typeof cut.source==='string',cut.id)
 if(cut.id==='warning'||cut.id==='lamp')assert.equal(credit(cut.source),'')
}
assert.match(invitation.join(' '),/Walk.*bike.*drive.*the T.*Boston.*minigames/)
const clip=t=>frameInfo(frame(t))
assert.equal(fps,30)
assert.equal(frame(runtime),2730)
assert.equal(cuts[0].start,0)
assert.equal(cuts.at(-1).end,2730)
assert.throws(()=>frameInfo(-1))
assert.throws(()=>frameInfo(2730))
assert.equal(frameInfo(19,true).file,'shots/cover/0019.png')
assert.throws(()=>frameInfo(57,true))
assert.equal(new Set(cuts.map(c=>c.id)).size,cuts.length)
for(const [index,c] of cuts.entries()){
 if(index)assert.equal(c.start,cuts[index-1].end)
 assert.ok(c.end>c.start+1)
 assert.equal(frameInfo(c.start).u,0)
 assert.equal(frameInfo(c.end-1).u,1)
}
for(let i=0;i<frame(runtime);i++){
 const f=frameInfo(i)
 if(typeof f.source==='number'){
  const sourceIndex=Number(f.file.slice(-8,-4))
  assert.ok(sourceIndex>=0&&sourceIndex<frame(takes[f.shot][1]),f.file)
 }
 if(root)assert.ok(statSync(join(root,f.file)).size>10000,f.file)
}
assert.equal(clip(23.4).incoming,'shots/signal/0000.png')
assert.equal(clip(24).file,'shots/lamp/0095.png')
assert.equal(clip(24.8).file,'shots/reaction/0000.png')
assert.equal(clip(29).file,'shots/signal/0060.png')
assert.equal(clip(66.4).file,'shots/bat/0026.png')
assert.equal(clip(79.7).file,'shots/crunch/0059.png')
assert.equal(jaw.length,frame(4.2))
assert.ok(jaw.every(x=>x>=0&&x<=1))
for(const [index,vertical] of [false,true].entries()){
 const at=(sec)=>frameInfo(frame(sec-10*index),false,vertical)
 let last=0
 for(let i=0;i<28;i++){
  const f=at(23.4+i/fps)
  assert.equal(f.id,'lamp')
  assert.ok(f.cross>last&&f.cross<1)
  last=f.cross
  assert.ok(f.incoming.endsWith('/signal/'+String(i).padStart(4,'0')+'.png'))
  if(root)assert.ok(statSync(join(root,f.incoming)).size>10000)
 }
 assert.equal(at(24+10/fps).cross,undefined)
 assert.equal(at(24+10/fps).id,'signal')
 assert.equal(at(24.8).id,'reaction')
 assert.ok(at(29-1/fps).file.endsWith('/reaction/0125.png'))
 assert.equal(at(29).id,'blink')
 // A visible sail precedes “Two” and stays there through the end of “sea”.
 const sea=vertical?23.60:35.60
 for(let i=frame(sea)-3;i<frame(sea+1.66);i++){
  assert.equal(frameInfo(i,false,vertical).id,'regatta')
 }
}
if(root){
 const records=shot=>JSON.parse(readFileSync(join(root,'shots',shot,'done.json'))).records
 assert.equal(records('signal').find(r=>r.flashing).i,60)
 const chase=records('storrow'),low=records('crunch')
 assert.equal(low.find(r=>r.hit).i,59)
 for(let i=44;i<104;i++){
  assert.equal(low[i].hit,chase[i].hit)
  assert.deepEqual(low[i].car,chase[i].car)
 }
}
const stamps=t=>t.split(/[:,]/).map(Number).reduce((sum,x,i)=>sum*(i===3?1000:60)+x,0)
function checkCaptions(file,duration,limit){
 const captions=readFileSync(new URL(file,import.meta.url),'utf8').trim().split(/\n\n+/)
 let last=0
 for(const [i,cue] of captions.entries()){
  const [number,timing,...text]=cue.split('\n')
  assert.equal(+number,i+1)
  const [start,end]=timing.split(' --> ').map(stamps)
  assert.ok(last<=start&&start<end&&end<=duration*1000)
  assert.ok(text.length>0&&text.length<=2&&text.every(s=>s.length<=limit),cue)
  last=end
 }
 const lines=captions.map(cue=>cue.split('\n').slice(2).join(' '))
 assert.ok(lines.includes('But not anymore.'))
 assert.ok(!/trolley bell/i.test(lines.at(-1))&&lines.at(-1).endsWith('Park Street.'))
 const numberCues=captions.filter(c=>/\n(One if|Two if|Three,)/.test(c))
 const marks=numberCues.map(c=>stamps(c.split('\n')[1].split(' --> ')[0]))
 const offset=duration===shortRuntime?12000:0
 assert.deepEqual(marks.map(m=>m+offset),[32900,35600,38300])
 for(const [i,id] of ['magazine','regatta','green'].entries()){
  assert.equal(frameInfo(frame(marks[i]/1000),false,!!offset).id,id)
 }
 return captions.length
}
for(let i=0;i<frame(shortRuntime);i++){
 const f=frameInfo(i,false,true)
 if(typeof f.source==='number'){
  const j=f.source+Math.min(i-f.start,f.id==='lamp'?95:Infinity)
  assert.ok(j>=0&&j<frame(takes[f.shot][1]))
  assert.equal(f.file,'portrait/'+f.shot+'/'+String(j).padStart(4,'0')+'.png')
 }
 if(root)assert.ok(statSync(join(root,f.file)).size>10000,f.file)
}
assert.equal(frameInfo(frame(14)-1,false,true).file,'portrait/lamp/0095.png')
assert.equal(frameInfo(frame(14),false,true).incoming,'portrait/signal/0018.png')
assert.equal(frameInfo(frame(38.77),false,true).file,'portrait/bat/0026.png')
assert.equal(frameInfo(frame(44.2),false,true).file,'portrait/crunch/0059.png')
assert.equal(checkCaptions('./signals.en.srt',runtime,42),26)
assert.equal(checkCaptions('./phone.en.srt',shortRuntime,30),21)
for (const [index,timeline] of [cuts,shortCuts].entries()){
 const table=routes[index]
 const required='magazine dome regatta green commute rising trinity prospect basket billiard thacher hanover monster bat'.split(' ')
 assert.deepEqual(timeline.map(c=>c.id).filter(id=>required.includes(id)),required)
 assert.equal(timeline.at(-1).end,index?1560:2730)
 for(const [id,landing] of [['prospect','tasty/order'],['basket','tasty/order'],['billiard','tasty/pool'],['thacher','regina/order']]){
  assert.ok(table[timeline.findIndex(c=>c.id===id)][2].endsWith('#enter='+landing))
 }
 assert.equal(table.length,timeline.length)
 for (const [i,cut] of timeline.entries()){
  const [start,title,target,match,ratio]=table[i]
  assert.equal(frame(start),cut.start)
  const other=(index?cuts:shortCuts).find(item=>item.start===frame(match))
  assert.ok(other)
  if(other.id===cut.id){
   for(let j=0;j<cut.end-cut.start;j++){
    const second=match+j/fps*ratio
    assert.ok(second*fps>=other.start-1e-6&&second*fps<other.end)
    if(['lamp','signal','reaction','blink'].includes(cut.id))
     assert.equal(frame(second),cut.start+j+(index?300:-300))
    const [, , ,back,scale]=routes[1-index].find(row=>row[0]===match)
    assert.equal(frame(back+(second-match)*scale),cut.start+j)
   }
  }else assert.equal(ratio,0)
  assert.ok(title.length<=20,title)
  assert.match(target,/^[?#][a-z0-9_.,=/?&-]+(?:#[a-z0-9_.,=/-]+)?$/i)
  assert.ok(Object.values(takes).some(([start])=>start===target),target)
  if(cut.id==='reaction')assert.equal(target,takes.signal[0])
  if(cut.id==='blink')assert.equal(target,takes.signal[0])
  if(cut.id==='lamp')assert.equal(target,'#play=lantern')
  if(cut.id==='crunch')assert.equal(target,takes.storrow[0])
  if(cut.id==='river')assert.equal(target,takes.chase[0])
 }
}
assert.equal(new Set(routes.flat().map(row=>row[2])).size,27)
console.log('Checked '+(cuts.length+shortCuts.length)+' shots, '+frame(runtime+shortRuntime)+' frames and 47 cues.')
