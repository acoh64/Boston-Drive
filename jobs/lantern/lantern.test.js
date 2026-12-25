import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {canvas,world} from '../../tools/river/map.js'
import {moveTo,controls} from '../../tools/jobs/driver.js'
import {course} from '../../course.js'
import {clamp} from '../../roads.js'
import {physics} from '../../sim.js'
import {stock} from '../../woods/species.js'
import {distance,side} from '../common.js'
import {reserveLookouts,buildLookouts} from './landmarks.js'
import {lanternPrint} from './print.js'
import {lantern} from './index.js'

const {abs,min,max,round,cos,sin,hypot}=Math
const {g,scene,data,blocks}=await world({rail:true,bands:true})
const p=g.player
const dt=.01
const poster=lanternPrint()
assert.match(poster,/viewBox="0 0 320 182"/)
assert.match(poster,/id="sky22"/)
assert(!poster.includes('<image'))
canvas()
g.desktop=true
reserveLookouts(data,blocks)
buildLookouts(scene,g)
const bytes=gunzipSync(readFileSync(new URL('../../dist/forest.bin',import.meta.url)))
for(const t of stock(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)))g.addPost(t.x,t.z,t.r)

const camera=new T.PerspectiveCamera(53,16/9,.23,1350)
const context=document.createElement('canvas').getContext('2d')
function begin(seed=137){
 const job=lantern(g,p,seed),root=new T.Group(),cues=[]
 const {s}=job
 moveTo(g,p,job.start)
 g.job=job;g.onImpact=job.impact
 job.begin({root,audio:{cue:name=>cues.push(name)}})
 const racks=root.children[0].children.filter(m=>m.name.endsWith('hanging lights'))
 assert.equal(racks.length,3)
 assert.equal(job.weather.condition,'clear')
 assert.equal(job.weather.season,0)
 assert.equal(round((24-job.weather.hour)*3600),s.limit)
 assert.equal(job.info().time,300)
 const read=i=>racks[i].children.filter(m=>m.isSprite).length
 assert.equal(read(0),2)
 assert(read(1)===1||read(2)===1)
 function frame(){
  job.paint(1/60)
  job.draw(context);job.chart(context)
  job.pickupCamera(camera)
  camera.updateMatrixWorld(true)
  const info=job.info()
  assert(info.score>=0&&Number.isFinite(info.time))
  assert(info.progress>=0&&info.progress<=1)
  return info
 }
 function clear(){
  const geometry=new Set(),maps=new Set()
  root.traverse(m=>{
   if(m.geometry&&!m.isSprite)geometry.add(m.geometry)
   if(m.material?.map)maps.add(m.material.map)
  })
  assert(geometry.size>0&&maps.size>0)
  for(const o of [...geometry,...maps])o.addEventListener('dispose',()=>{
   assert(geometry.delete(o)||maps.delete(o),'duplicate disposal')
  })
  job.clear();job.clear()
  delete g.job;delete g.onImpact
  assert.equal(geometry.size+maps.size,0)
  assert.equal(root.children.length,0)
  assert(!g.reserved&&!g.noWalk&&!s.paused&&!s.scope)
 }
 return {job,s,root,read,frame,clear,cues,racks}
}

function focus(run,delta=dt){
 const {s,job,frame}=run
 const {x,z,yaw}=p
 job.step(.09,{})
 for(let j=0;!s.scope.focused&&j<6/delta;j++){
  const {u,v}=s.scope
  const keys={turn:abs(u)<.022?0:-Math.sign(u),gas:v<-.022,brake:v>.022}
  if(!s.paused)physics(p,keys,g,delta)
  job.step(delta,keys)
  if(j%10===0)frame()
 }
 frame()
 assert(s.scope.focused&&s.scope.lock===1)
 assert.equal(distance(p,{x,z}),0)
 assert.equal(p.yaw,yaw)
 assert.equal(p.v,0)
 assert.equal(camera.near,5.28)
 const {sight:t}=s.q
 for(const aspect of [2.36,16/9,4/3,.62]){
  camera.aspect=aspect;frame()
  assert(camera.fov>4&&camera.fov<16)
  for(const n of [-1,0,1]){
   const screen=new T.Vector3(t.x+n*t.spread*cos(t.yaw),t.y,t.z-n*t.spread*sin(t.yaw)).project(camera)
   assert(abs(screen.x)<.365&&abs(screen.y)<.06&&abs(screen.z)<1)
   if(n===0)assert(hypot(screen.x,screen.y)<1e-7)
  }
 }
 camera.aspect=16/9
}

// Pilot the continuous route through real intersections, bridge geometry
// and street trees. No teleporting between legs and no scripted motion.
function drive(){
 const run=begin()
 const {job,s,frame,read,racks,cues}=run
 let total=0
 assert(!job.action('Digit2'))
 assert(job.action('KeyE')&&!s.paused&&!s.scope)
 assert(!g.collides(p.x,p.z,1.02))
 for(const [i,q] of job.stops.entries()){
  const info=frame()
  assert.equal(info.target,q.target)
  assert(g.reserved(q.x,q.z)&&g.noWalk(q.wait.x,q.wait.z))
  assert(!g.collides(q.wait.x,q.wait.z,.31)&&!g.onRoad(q.wait.x,q.wait.z,.04))
  const nearest=i?job.stops[i-1].road:g.nearest(p.x,p.z,null,true)
  const route=g.route(nearest,q.target,p.yaw)
  assert(!route.fallback)
  const path=course(route),b=path.length
  total+=b
  const w0=side(p,path.sample(0)),w1=side(q,path.sample(b))
  const follow=d=>path.sample(d,.53+(w0-.53)*clamp(1-d/32,0,1)+(w1-.53)*clamp(1-(b-d)/35,0,1),3.65)
  let d=0
  for(let j=0;j<30000&&!s.done;j++){
   d=path.project(p.x,p.z,max(0,d-6),min(b,d+8)).d
   // Tight right-angle turn immediately outside the church.
   const input=controls(p,follow,d,i===1&&d>22&&d<78?4.5:19,b)
   if(d>b-1)input.hand=true
   assert(!physics(p,input,g,dt),[q.label,d,p.x,p.z])
   job.step(dt,input)
   if(j%63===0)frame()
   if(s.ready)break
  }
  assert(s.ready,q.label)
  assert(distance(p,q)<2.41)
  assert.equal(s.checkpoint,i)
  const parked=frame()
  assert.equal(parked.key,'E')
  assert.equal(racks.filter(o=>o.visible).length,1)
  assert(racks[i].visible)
  if(i===1)parked.use()
  else assert(job.action('KeyE'))
  assert(s.paused&&!frame().target)
  assert(job.action('Digit2')&&!s.log[i],'prevent blind guesses')
  focus(run,[dt,1/60,1/30][i])
  assert(job.action('Digit'+read(i)))
  assert.equal(s.log[i],read(i))
  if(i!==2){
   assert(job.action('KeyE')&&s.paused)
   assert(job.action('Digit'+read(i)))
   assert.equal(s.log.length,i+1)
   for(let j=0;j<90;j++)job.step(dt,{})
  }
  assert(!s.paused&&!s.scope)
 }
 assert.equal(s.done,'win')
 assert.equal(s.bumps+s.errors,0)
 assert.equal(s.checkpoint,3)
 assert.equal(frame().progress,1)
 assert.deepEqual(cues,['tick','tick','tick'])
 assert(frame().time>45)
 console.log('Midnight Ride ·',round(total),'m in',round(s.elapsed),'s ·',s.log.join(' / '),'· no impacts')
 run.clear()
}
drive()


function atFirst(run){
 const {job}=run,q=job.stops[0]
 moveTo(g,p,{x:q.x,z:q.z,yaw:q.yaw})
 job.step(dt,{})
 assert(job.info().ready)
}
function mistakes(){
 const run=begin(90),{s,job,frame}=run
 atFirst(run)
 for(const o of [{v:2},{v:0,slip:2}]){
  Object.assign(p,o)
  assert(job.action('KeyE')&&!s.scope&&!s.ready)
 }
 p.v=p.slip=0
 for(const layer of ['over','under']){
  g[layer]={}
  assert(job.action('KeyE')&&!s.scope)
  g[layer]=null
 }
 job.step(.1,{brake:true})
 job.action('KeyE')
 const {u,v}=s.scope
 job.step(1.32,{brake:true})
 assert.equal(s.scope.u,u)
 assert.equal(s.scope.v,v,'release the driving brake before panning')
 for(const key of ['KeyR','KeyC','KeyG'])assert(job.action(key))
 assert(!job.action('KeyT'))
 job.impact({speed:18})
 assert.equal(s.penalty,0,'unmanned car during sighting')
 job.step(.05,{})
 job.step(.04,{brake:true})
 assert(s.scope.v<v)
 job.action('KeyE')
 assert(!s.paused&&s.ready&&frame().target)
 job.impact({speed:.3})
 assert.equal(s.penalty,0)
 job.impact({speed:3});job.impact({speed:3})
 assert.equal(s.penalty,4)
 job.action('KeyE')
 focus(run)
 const before=frame().score
 job.action('Numpad1')
 assert.equal(s.penalty,14)
 assert.equal(s.errors,1)
 assert(s.scope.wrong>0&&run.cues.includes('yield'))
 assert.equal(frame().score,before)
 assert(job.action('Digit2')&&s.log.length===0)
 job.step(1.22)
 job.action('Numpad2')
 assert.equal(s.log.length,1)
 job.step(.9)
 assert.equal(s.checkpoint,1)
 assert(!s.paused)
 assert(frame().score>0)
 run.clear()
}
mistakes()
for(const wrong of [false,true]){
 const run=begin(),{job,s,frame}=run
 atFirst(run)
 job.action('KeyE')
 focus(run)
 if(wrong){s.elapsed=s.limit-9;job.action('Digit1')}
 else job.step(s.limit)
 assert(!s.paused&&!s.scope&&s.done==='loss')
 assert.equal(frame().time,0)
 assert.equal(frame().verdict,'Midnight struck')
 assert(!job.action('KeyE'))
 run.clear()
}

// Minimal browser surface for pointer gestures, click targets, teardown on
// cancel and full keyboard operation when reduced motion is requested.
function gestures(){
 const create=document.createElement,previous=globalThis.matchMedia
 globalThis.matchMedia=()=>({matches:true})
 let lens=null
 document.getElementById=id=>id==='hud'?{prepend(el){assert(!lens);lens=el}}:null
 document.createElement=tag=>{
  if(tag!=='section')return create(tag)
  const fields=new Map(),buttons=['Digit1','Digit2','KeyE'].map(key=>({dataset:{key}}))
  return {
   dataset:{},setAttribute(){},setPointerCapture(){},
   querySelectorAll(){return buttons},
   querySelector(id){
    if(!fields.has(id))fields.set(id,{
     clientHeight:576,getAttribute(key){return this[key]},setAttribute(key,v){this[key]=v}
    })
    return fields.get(id)
   },
   getBoundingClientRect(){return {left:0,top:0,width:1280,height:720}},
   remove(){assert.equal(this,lens);lens=null}
  }
 }
 try{
  const run=begin(),{s,job,frame}=run
  atFirst(run);frame().use()
  job.step(dt)
  assert.equal(s.scope.zoom,1)
  assert.equal(lens.dataset.view,'find')
  lens.querySelectorAll('button')[2].onclick()
  assert(!lens&&!s.scope&&s.ready)
  job.action('KeyE')
  job.step(dt)
  const event=(dx,dy)=>({pointerId:5,clientX:640+720*dx,clientY:360+720*dy,button:0,preventDefault(){},target:{closest(){}}})
  const clicked=event(s.scope.u+.067,s.scope.v)
  lens.onpointerdown(clicked);lens.onpointerup(clicked)
  job.step(.31);frame()
  assert.equal(lens.dataset.view,'locked')
  lens.querySelectorAll('button')[1].onclick();frame()
  assert.equal(lens.dataset.view,'sent')
  job.step(.96)
  assert(!lens&&!s.paused&&s.checkpoint===1)
  const q=job.stops[1]
  moveTo(g,p,{x:q.x,z:q.z,yaw:q.yaw})
  job.action('KeyE')
  job.step(dt)
  const from=event(s.scope.u,s.scope.v),to=event(0,0)
  lens.onpointerdown(from);lens.onpointermove(to);lens.onpointerup(to)
  job.step(.32)
  assert(s.scope.focused)
  run.clear()
  assert(!lens)
 }finally{
  document.createElement=create;delete document.getElementById
  if(previous)globalThis.matchMedia=previous
  else delete globalThis.matchMedia
 }
}
gestures()

const runs=new Set()
for(const seed of [7,13,802,8889,881001,50302]){
 const run=begin(seed)
 runs.add([0,1,2].map(run.read).join(''))
 run.clear()
}
assert.equal(runs.size,3)
console.log('Spyglass · keys, gestures, countdown, penalties, three relay variants and teardown passed')
