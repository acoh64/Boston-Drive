// Verify the cut even when the local movie and offline export are absent.
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {join} from 'node:path'
import {runInNewContext} from 'node:vm'
import {stops,sample,tour} from './tour.js'
import {takes} from '../takes.js'

const index=[]
let cursor=0
for(const [,frames,label,p,q] of stops){
 assert(frames>0&&Number.isInteger(frames))
 assert(p.length===7&&q.length===7&&[...p,...q].every(Number.isFinite))
 assert(label.length>0)
 index.push([cursor/30,label])
 cursor+=frames
}
assert.equal(cursor,907)
for(const name of Object.keys(tour)){
 assert(!Object.hasOwn(takes,name))
 const ids=sample(name)
 assert.equal(ids[0],0)
 assert.equal(ids.at(-1)+1,Math.round(tour[name][1]*30))
 assert.equal(ids.length,new Set(ids).size)
}
assert(!sample('signal'))
console.log('West Street · 11 camera moves, 33 proof frames and two distinct reels')
const dir=process.argv[2]
if(!dir)process.exit(0)
const html=readFileSync(join(dir,'Visit Brattle.html'),'utf8')
const hrefs=new Set()
for(const [,value] of html.matchAll(/(?:href|poster|src)="([^"]+)"/g)){
 if(value.startsWith('#')||value.startsWith('data:'))continue
 assert(!/^(?:[a-z]+:|\/)/i.test(value))
 const pathname=decodeURIComponent(value.split(/[?#]/)[0])
 assert(statSync(join(dir,pathname)).size>0,pathname)
 hrefs.add(value)
}
for(const link of ['car','street','browse','rare','maps','yard'])
 assert([...hrefs].some(s=>s.endsWith('#enter=brattle/'+link)))
assert([...hrefs].some(s=>s.endsWith('#transit=brattle/harsq')))
assert([...hrefs].some(s=>s.endsWith('21.4#enter=brattle/yard')))
const script=html.split('<script>')[1].split('</script>')[0]
const ids=['reel','theater','toggle','position','big','clock','caption','controls']
class Element extends EventTarget{
 constructor(){super();this.style={setProperty(){}}}
 setAttribute(k,v){this[k]=v}
 querySelector(){return this.use??=new Element()}
}
for(const matches of [true,false]){
 const fields=Object.fromEntries(ids.map(id=>[id,new Element()]))
 const {reel,toggle,position,caption,big}=fields
 reel.duration=907/30;reel.currentTime=0;reel.paused=true
 reel.play=()=>{reel.paused=false;reel.dispatchEvent(new Event('play'));return Promise.resolve()}
 reel.pause=()=>{reel.paused=true;reel.dispatchEvent(new Event('pause'))}
 const root=new EventTarget(),pref=new EventTarget()
 root.getElementById=k=>fields[k]
 pref.matches=matches
 runInNewContext(script,{document:root,matchMedia:()=>pref,addEventListener(){}})
 assert.equal(reel.paused,matches)
 for(const [t,name] of index){
  position.value=t+.005;position.oninput()
  assert.equal(caption.textContent,name)
  assert.equal(reel.currentTime,t+.005)
 }
 toggle.onclick()
 assert.equal(reel.paused,!matches)
 reel.onclick()
 assert.equal(reel.paused,matches)
 pref.matches=true;pref.dispatchEvent(Object.assign(new Event('change'),{matches:true}))
 assert(reel.paused)
 root.fullscreenElement=fields.theater;root.dispatchEvent(new Event('fullscreenchange'))
 assert.equal(big['aria-label'],'Exit full screen')
 reel.onerror()
 assert(reel.controls&&fields.controls.hidden)
}
console.log('Venue index · all shortcuts, playback, seeks, reduced motion and media fallback passed')
