import assert from 'node:assert/strict'
import * as T from 'three'
import {streetscape} from '../../shops/districts.js'
import {compose} from '../../shops/windows.js'

// One staging step per simulated frame, independently of host CPU speed.
let now=0,id=0
const frames=new Map(),timers=new Map(),canvases=[]
globalThis.performance={now:()=>now+=10}
globalThis.requestAnimationFrame=f=>{frames.set(++id,f);return id}
globalThis.cancelAnimationFrame=i=>frames.delete(i)
globalThis.setTimeout=f=>{timers.set(++id,f);return id}
globalThis.clearTimeout=i=>timers.delete(i)
function flush(queue){
 assert.equal(queue.size,1)
 const [key,fn]=queue.entries().next().value
 queue.delete(key);fn()
}
const gradient=()=>({addColorStop(){}})
let interrupted=false
globalThis.document={createElement(){
 const context=new Proxy({measureText:s=>({width:s.length*35}),
  fillText(){if(interrupted)throw Error('Interrupted paint')},
  createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]||(()=>{})})
 const canvas={getContext:()=>context}
 canvases.push(canvas)
 return canvas
}}
const cafe={id:1,x:8,z:12,datum:5,u:1,v:0,width:9,height:4,depth:6,cut:3.5,
 frame:0x323b3a,bg:0x243441,ink:0xf5f0e3,number:'2',name:'Cafe',street:'Boylston Street',kind:'cafe',opt:{}}
const list=[cafe,{...cafe,x:40,width:28,opt:{design:'arlington'}}]
const scene=new T.Scene(),atlas=new T.MeshLambertMaterial()
const g={desktop:true,weather:{hour:8}},camera=new T.PerspectiveCamera(),mirror=camera.clone()
const lod=streetscape(scene,g,list,atlas),far=lod.children[0]
function visit(x,cam=camera,target=lod){
 cam.position.set(x,2,31);cam.updateMatrixWorld()
 target.update(cam)
}
function released(){
 assert.equal(frames.size+timers.size,0)
 assert(canvases.length&&canvases.every(c=>c.width===0))
 assert.equal(lod.children.length,1)
 assert(far.visible)
}
function approach(){
 visit(-225);visit(-218)
 visit(-218);visit(-217,mirror);visit(-218)
 assert.equal(timers.size,1)
 flush(frames)
 assert(canvases.some(c=>c.width>0))
 visit(-218)
 assert.equal(frames.size,0)
}

// Reverse direction, stop, or leave the scene halfway through a shop.
approach();visit(-226);released()
approach();flush(timers);released()
approach();scene.remove(lod);released();scene.add(lod)

// An interrupted paint cannot leave a half-built group for the next visit.
const warn=console.warn
let caught
try{
 interrupted=true;console.warn=(_,error)=>caught=error
 visit(-226);visit(-218);flush(frames)
}finally{interrupted=false;console.warn=warn}
assert.equal(caught?.message,'Interrupted paint')
released()
visit(-150);assert.equal(lod.children.length,2)
visit(-260);released()

// A warp finishes the partially prepared cell immediately, exactly once.
approach()
visit(-150)
assert.equal(lod.children.length,2)
assert.equal(frames.size+timers.size,0)
visit(-260);released()

// Complete off-scene. The original draw, detail and eviction radii still apply.
approach()
for(let i=1;i<=14;i++){
 visit(-218+i)
 if(frames.size)flush(frames)
}
assert.equal(lod.children.length,1)
assert.equal(timers.size,1)
const count=canvases.length
g.weather.hour=12.5
visit(-196);assert(far.visible)
visit(-190);assert(!far.visible)
assert.equal(canvases.length,count)
const near=lod.children[1]
assert(!near.userData.detail.visible)
const clock=near.getObjectByName('Clock')
assert.equal(clock.children[1].rotation.z,-25*Math.PI)
visit(-98);assert(!near.userData.detail.visible)
visit(-92);assert(near.userData.detail.visible)
function geometry(group){
 const parts=[]
 group.traverse(m=>{
  if(!m.geometry)return
  const {index,attributes}=m.geometry
  parts.push([m.name,m.material.type,m.castShadow,m.receiveShadow,index.array,
   ...Object.values(attributes).map(a=>a.array)])
 })
 return parts
}
const staged=geometry(near)
visit(-248);assert(!far.visible)
visit(-254);released()

// Two nearby blocks compete for one slot. Removing the layer after the
// winning block has finished must free its still-unuploaded canvases.
const pair=streetscape(scene,g,[cafe,{...cafe,z:74}],atlas)
visit(-225,camera,pair)
for(let x=-218;x<=-206;x++){
 visit(x,camera,pair)
 assert.equal(timers.size,1)
 if(frames.size)flush(frames)
}
assert.equal(frames.size,0)
assert.equal(pair.children.length,2)
scene.remove(pair);released()
assert.deepEqual(staged,geometry(compose(list,atlas,g)))

// Mobile, stationary and long jumps do not speculate.
const mobile=streetscape(scene,{desktop:false},list,atlas)
visit(-225,camera,mobile);visit(-218,camera,mobile)
visit(-300);visit(-214);visit(-214)
assert.equal(frames.size+timers.size,0)
console.log('Shop streaming · staged geometry, clocks, draw distances, warp, reversal and disposal')
