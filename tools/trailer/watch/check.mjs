// Exercise the public or standalone player with a local media stub.
// No browser, timers, network requests or application state are required.
import {existsSync, readFileSync, statSync} from 'node:fs'
import {dirname, resolve} from 'node:path'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {routes} from './scenes.mjs'
import {sources} from '../sources.js'

const web=process.argv[2]==='--web'
const src=web?resolve('dist/trailer/index.html'):resolve(process.argv[2],'Play and watch.html')
const page=readFileSync(src,'utf8')
assert.ok(page.includes('<title>Boston Drive · Signals VI</title>'))
const code=page.split('<script>')[1].split('</script>')[0]
const tag=(name,id)=>page.match(new RegExp('<'+name+' id="'+id+'"[^>]*>'))[0]
const field=(markup,key)=>markup.match(new RegExp(' '+key+'="([^"]+)"'))[1]
function file(target){
 assert.ok(!/^(?:[a-z]+:|\/)/i.test(target))
 let location=resolve(dirname(src),decodeURIComponent(target.split(/[?#]/)[0]))
 if(statSync(location).isDirectory())location=resolve(location,'index.html')
 assert.ok(statSync(location).size>0,location)
 return location
}
const credits=new Set(web?Object.values(sources).map(s=>s.url):[])
if(web){
 assert.equal(credits.size,6)
 assert.match(readFileSync(file('../'),'utf8'),/id="watchTrailer" href="trailer\/"/)
 assert.doesNotMatch(page,/\.zip"|\/users\/| master\.mp4|sandbox:/i)
 assert.ok(code.includes(readFileSync(new URL('stream.js',import.meta.url),'utf8').trim()))
}else{
 const comparison=existsSync(resolve(dirname(src),'../Copley Square/Compare.html'))
 assert.ok(page.includes(comparison?'href="../Copley%20Square/Compare.html"':'href="Boston%20Drive/Play%20Boston%20Drive.html#challenges"'))
}
assert.ok(code.endsWith(readFileSync(new URL('watch.js',import.meta.url),'utf8')))
for(const [,target] of page.matchAll(/(?:src|href|poster|data-save|data-file)="([^"]+)"/g)){
 if(credits.delete(target.replaceAll('&amp;','&')))continue
 if(!target.startsWith('#')&&!target.startsWith('data:'))file(target)
}
assert.equal(credits.size,0)
assert.ok(!page.includes('file:///'))
assert.ok(page.includes('Widescreen <span>1:31</span>'))
assert.ok(page.includes('Vertical <span>0:52</span>'))
const chapters=Array.from(page.matchAll(/<button class="cue"[^>]*>/g),m=>m[0])
assert.equal(chapters.length,8)
const buttonNames=['wide','phone']
class Element extends EventTarget{
 constructor(id,data={}){
  super();this.id=id;this.dataset=data;this.attributes={};this.hidden=false
 }
 setAttribute(key,value){this.attributes[key]=value}
 removeAttribute(key){delete this.attributes[key]}
 querySelector(key){assert.equal(key,'time');return this.time??={}}
 fire(event){this.dispatchEvent(new Event(event))}
}
function run(native,proxy=false){
 class Film extends Element{
  constructor(id){
   const node=tag('video',id)
   super(id,{save:field(node,'data-save')})
   this.src=field(node,'src')
   assert.equal(field(node,'aria-label'),'Signals VI, '+(id==='wide'?'widescreen':'vertical'))
   if(web){
    assert.equal(this.src,id==='wide'?'signals-vi.mp4':'signals-vi-vertical.mp4')
    assert.equal(this.src,this.dataset.save)
    assert.equal(field(node,'preload'),'none')
    const bytes=statSync(file(this.src)).size
    assert.ok(bytes>1024**2 && bytes<100*1024**2)
   } else {
    const path='../Trailer/Signals VI/Boston Drive - Signals VI'
    assert.equal(decodeURIComponent(this.src),path+(id==='wide'?'.mp4':' - Vertical master.mp4'))
    assert.equal(decodeURIComponent(this.dataset.save),path+(id==='wide'?' - Share.mp4':' - Vertical.mp4'))
    assert.notEqual(this.src,this.dataset.save)
    assert.ok(statSync(file(this.src)).size>statSync(file(this.dataset.save)).size)
   }
   this.textTracks=Object.assign([],{addEventListener(){}})
   if(native)this.textTracks.push({kind:'subtitles',mode:'disabled'})
   this.currentTime=0;this.paused=true;this.readyState=1
  }
  addTextTrack(kind){
   assert.ok(!native)
   const track={kind,cues:[],addCue(c){this.cues.push(c)}}
   this.textTracks.push(track)
   return track
  }
  load(){this.currentTime=0}
  seek(seconds){this.currentTime=seconds;this.fire('seeked')}
  pause(){this.paused=true;this.fire('pause')}
  async play(){this.ended=false;this.paused=false;this.fire('play')}
 }
 const els=Object.fromEntries(['start','cc','error','here','tip','save'].map(id=>[id,new Element(id)]))
 els.here.dataset.file=field(tag('a','here'),'data-file')
 els.here.firstElementChild={}
 els.save.href=field(tag('a','save'),'href')
 const modes=buttonNames.map(mode=>new Element('mode',{mode}))
 const cues=chapters.map(t=>new Element('cue',{wide:field(t,'data-wide'),phone:field(t,'data-phone')}))
 for(const id of buttonNames)els[id]=new Film(id)
 const document={getElementById:id=>els[id],querySelectorAll:q=>({'.cue':cues,'[data-mode]':modes,video:[els.wide,els.phone]})[q]}
 const VTTCue=class{constructor(startTime,endTime,text){Object.assign(this,{startTime,endTime,text,line:'auto'})}}
 const win=Object.assign(new EventTarget(),{VTTCue})
 const location={hostname:proxy?'boston-drive.aecohen.chatgpt.site':'localhost'}
 runInNewContext(code,{document,window:win,VTTCue,location},{timeout:1500})
 if(proxy)for(const movie of [els.wide,els.phone]){
  assert.equal(movie.src,'https://acoh64.github.io/Boston-Drive/trailer/'+movie.dataset.save)
  movie.fire('error')
  assert.equal(movie.src,movie.dataset.save)
 }
 els.cc.fire('click')
 assert.equal(els.wide.textTracks[0].mode,'showing')
 for(const [i,id] of buttonNames.entries()){
  const current=els[id]
  if(i)modes[i].fire('click')
  assert.equal(els.save.href,current.dataset.save)
  assert.equal(current.textTracks[0].mode,'showing')
  if(!native){
   const subs=current.textTracks[0].cues
   assert.equal(subs.length,i?21:26)
   assert.equal(subs[2].line,0)
   assert.equal(subs.at(-1).line,0)
   assert.match(subs.at(-1).text,/Park Street/)
  }
  assert.equal(cues.at(-1).time.textContent,i?'0:37':'1:02')
  for(const cue of cues){
   cue.fire('click')
   assert.equal(current.currentTime,Number(cue.dataset[id]))
   assert.equal(current.paused,false)
   current.fire('timeupdate')
   assert.equal(cue.attributes['aria-current'],'true')
  }
  current.pause()
  for(const [start,label,target,match] of routes[i]){
   current.seek(start)
   if(!start)continue
   assert.equal(els.here.hidden,false)
   assert.equal(els.here.href,els.here.dataset.file+target)
   assert.equal(els.here.firstElementChild.textContent,label)
   file(els.here.href)
   modes[1-i].fire('click')
   assert.equal(els[buttonNames[1-i]].currentTime,match)
   modes[i].fire('click')
  }
  current.ended=true;current.fire('ended')
  assert.equal(els.start.hidden,false)
  els.start.fire('click')
  assert.equal(current.currentTime,0)
  assert.equal(current.paused,false)
  win.dispatchEvent(new Event('pagehide'))
  assert.equal(current.paused,true)
 }
}
run(false);run(true)
if(web)run(false,true)
console.log(web?'Web player · 6 sources and streaming fallback':'Local player', '· 8 chapters per cut,',routes.flat().length,'scene cues, subtitles, switching, replay and download selections passed')
