// Verify the pre-bundle fallback and the same events that move the SUV in play.js.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {buildNow,assemble} from '../construction.js'
import {progressCar} from '../arrival.js'
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8')
const html=read('dist/index.html'),css=read('dist/drive.css'),game=read('game.js')
const art=html.slice(html.indexOf('<div id="boot">'),html.indexOf('<script id="loadingSupport">'))
const early=html.split('<script id="loadingSupport">')[1].split('</script>')[0]
const controls=game.slice(game.indexOf("function failed(e,driving=false)"),game.indexOf('async function loadCity'))
const nodes=()=>Object.fromEntries(Array.from(art.matchAll(/<[^>]*?\bid="([^"]+)"[^>]*>/g),([tag,id])=>
 [id,{dataset:{},hidden:tag.includes(' hidden'),textContent:'',style:{setProperty(k,v){this[k]=v}}}]))
const ids=nodes()
assert.equal(Object.keys(ids).length,[...art.matchAll(/ id="/g)].length)
for(const [,id] of art.matchAll(/(?:href="#|url\(#)([\w-]+)/g))assert.ok(ids[id],id)
assert.doesNotMatch(art,/https?:\/\/(?!www.w3.org\/2000\/svg)|<image |<script/)
assert.match(art,/<progress .*aria-label=/)
assert.match(art,/<div class="arrival-fill"/)
assert.match(art,/<div class="arrival-marker"/)
assert.equal((art.match(/<div class="arrival-train/g)||[]).length,2)
// Both trains use one clock, with no delay specific to either direction.
// A six-car consist (including the light) fits in half the artwork. Its
// unoccupied half-cycle must stay outside even an ultrawide viewport.
assert.match(css,/\.arrival-train\.returning\{animation-direction:reverse\}/)
assert.doesNotMatch(css,/\.arrival-train\.returning\{[^}]*animation-delay/)
assert.match(art,/href="#arrivalRedLine" transform="translate\(1200 0\) scale\(-1 1\)"/)
assert.match(css,/@keyframes cross-bridge\{\s*0%\{transform:translate3d\(calc\(-50vw - 1%\),0,0\)\}\s*50%,100%\{transform:translate3d\(calc\(51% \+ 50vw\),0,0\)\}/)
assert.match(css,/\.arrival-marker\{[^}]+translate3d\(var\(--trip\)/)
assert.match(css,/\.arrival-fill\{[^}]+scaleX\(/)
assert.match(css,/@media \(prefers-reduced-motion:no-preference\)[^]*\.arrival-train\{animation:/)
assert.ok(Buffer.byteLength(art)<24000)
assert.equal(art.match(/class="arrival-sail"/g).length,5)
assert.match(css,/@media \(prefers-reduced-motion:no-preference\)[^]*\.arrival-spokes\{[^}]+var\(--travel/)
function setup(failed=false){
 const n={...nodes(),hud:{hidden:true},gameSource:{dataset:{failed},addEventListener(k,f){this[k]=f}}}
 n.progress.value=5
 const $=id=>n[id]
 let reloads=0
 const q=new Map()
 const ctx={$,progressCar,document:{getElementById:$,querySelectorAll:()=>[]},location:{reload:()=>reloads++},
  stopped:false,graphicsLost:false,loadTimer:null,performance:{now:()=>0},wait:async()=>{},
  setTimeout(fn,ms){q.set(ms,fn);return ms},clearTimeout(k){q.delete(k)},
  counts:{failure:reason=>{ctx.failure=reason}},AssetError:Error,console:{error(){}}}
 runInNewContext(early,ctx)
 return {n,q,ctx,reloads:()=>reloads}
}
for(const type of ['timeout','early','late']){
 const {n,q,reloads}=setup(type==='early')
 if(type==='timeout'){assert.ok(n.retry.hidden);q.get(24000)()}
 if(type==='late')n.gameSource.error()
 assert.ok(!n.retry.hidden && n.status.textContent)
 n.retry.onclick()
 assert.equal(reloads(),1)
}
// Tools that build a whole city synchronously and the browser in multiple
// frames must reach the same result, including the work after the last yield.
function* parts(){
 const built=[]
 for(const n of [1,2,3]){built.push(n);yield n/4}
 return [...built,4]
}
const painted=[]
assert.deepEqual(await assemble(parts(),async p=>painted.push(p),84,86),buildNow(parts()))
assert.deepEqual(painted,[84.5,85,85.5])
// A blocked rAF, normal frame, and hidden page all release the builder
// exactly once. Normal startup must keep the post-paint task boundary.
for(const state of ['visible','hidden','covered','restore']){
 const {ctx,q}=setup()
 let paint,cancelled=false
 ctx.document.hidden=state==='hidden'||state==='restore'
 let listener
 ctx.document.addEventListener=(k,f)=>{assert.equal(k,'visibilitychange');listener=f}
 ctx.document.removeEventListener=(k,f)=>{assert.equal(k,'visibilitychange');assert.equal(listener,f);listener=null}
 ctx.requestAnimationFrame=fn=>{paint=fn;return 13}
 ctx.cancelAnimationFrame=n=>{assert.equal(n,13);cancelled=true}
 const waiting=runInNewContext(game.slice(game.indexOf('const wait=()=>'),game.indexOf('const controls='))+';wait()',ctx)
 if(state==='covered'){
  q.get(80)()
  assert.ok(cancelled)
 }else{
  if(state==='visible'){assert(!q.has(0));paint()}
  assert.ok(!q.has(80))
  if(state==='restore'){
   ctx.document.hidden=false
   listener()
   assert(!q.has(0))
  }else q.get(0)()
 }
 await waiting
 assert(!listener)
}
// Hidden WebKit windows throttle each timer. Through the same milestones,
// yield for a batch and immediately resume ordinary frame pacing on return.
{
 const {ctx,n}=setup()
 const waits=[]
 let time=0
 ctx.performance.now=()=>time
 ctx.wait=async()=>{waits.push(time)}
 ctx.document.hidden=true
 runInNewContext(controls,ctx)
 for(let i=1;i<=10;i++){
  time=i*20
  await ctx.advance(50+i)
  assert.equal(n.progress.value,50+i)
 }
 await ctx.stage(62,'Still working')
 assert.deepEqual(waits,[160])
 ctx.document.hidden=false
 await ctx.stage(63,'Opening the shops…')
 time+=20;await ctx.advance(64)
 time+=20;await ctx.advance(65)
 assert.deepEqual(waits,[160,200,240])
}
// Thousands of download notifications during one move may change the native
// meter but must never restart the compositor. A canceled transition may be
// followed by a retry or an immediate update with reduced motion.
{
 const {n,ctx}=setup()
 const mark=n.arrivalMarker,road=n.arrivalTrack
 const first=Promise.withResolvers(),second=Promise.withResolvers()
 const legs=[first,second]
 let callback
 const go=runInNewContext('('+progressCar.toString()+')($)',{
  $:ctx.$,requestAnimationFrame:fn=>{callback=fn;return 7},
  cancelAnimationFrame:key=>{assert.equal(key,7);callback=null}
 })
 mark.getAnimations=()=>legs.length?[{transitionProperty:'transform',finished:legs.shift().promise,
  effect:{getComputedTiming:()=>({progress:.5})}}]:[]
 go(7)
 for(let i=0;i<=3600;i++){go(7+i/100);go(6)}
 assert.equal(n.progress.value,43)
 callback()
 assert.equal(n.arrivalAmount.textContent,'6%')
 assert.equal(road.style['--trip'],'7%')
 assert.equal(legs.length,1)
 first.resolve();await Promise.resolve()
 assert.equal(n.arrivalAmount.textContent,'7%')
 callback()
 assert.equal(n.arrivalAmount.textContent,'25%')
 assert.equal(road.style['--trip'],'43%')
 assert.equal(road.style['--travel'],38)
 go(44);go(93);go(88)
 assert.equal(road.style['--trip'],'43%')
 second.reject(Error('transition canceled'));await Promise.resolve()
 assert.equal(callback,null)
 assert.equal(n.arrivalAmount.textContent,'93%')
 assert.equal(road.style['--trip'],'93%')
 go(NaN);go(Infinity);go(-4)
 assert.equal(n.progress.value,93)
 go(101);go(97)
 assert.equal(road.style['--trip'],'100%')
 assert.equal(n.progress.value,100)
}
const {n,q,ctx}=setup()
const traveled=runInNewContext(controls+';traveled',ctx)
n.gameSource.load()
assert.ok(n.retry.hidden)
q.get(24000)()
assert.ok(n.retry.hidden)
traveled(18.66)
assert.equal(n.arrivalTrack.style['--trip'],'18.66%')
assert.equal(n.arrivalTrack.style['--travel'],13.66)
traveled(16)
assert.equal(n.arrivalTrack.style['--trip'],'18.66%')
assert.equal(n.progress.value,18.66)
q.get(25000)()
assert.ok(!n.retry.hidden)
await ctx.stage(44,'Matching streets and buildings…')
assert.ok(n.retry.hidden)
assert.equal(n.arrivalAmount.textContent,'44%')
assert.equal(n.status.textContent,'Matching streets and buildings…')
const timer=q.get(25000)
await ctx.advance(44.35)
assert.notEqual(timer,q.get(25000))
q.get(25000)()
assert(!n.retry.hidden)
await ctx.advance(44.39)
assert(n.retry.hidden)
assert.equal(n.bootInfo.textContent,'')
await ctx.stage(98,'Drawing the first frame…')
traveled(100)
assert.equal(n.arrivalTrack.style['--trip'],'100%')
assert.equal(n.arrivalTrack.style['--travel'],95)
n.boot.hidden=true
q.get(25000)()
assert.ok(n.retry.hidden)
ctx.graphicsLost=true
ctx.failed(new Error('lost'),true)
assert.equal(ctx.failure,'interrupted')
assert.ok(!n.boot.hidden && !n.retry.hidden && n.progress.hidden)
assert.match(n.status.textContent,/Graphics/)
console.log('Across the Charles · progress, slow startup, retry, first frame and graphics recovery passed')
