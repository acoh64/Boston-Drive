import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {graph} from '../roads.js'
import {elevation} from '../relief.js'
import {pedestrians} from '../pedestrians.js'
import {physics} from '../sim.js'

// Inspect the same transforms that reach the GPU, including the population
// cap and terrain alignment. No DOM, GL context or simulation test hooks.
function fixture(g,x,z,mobile=false){
 const scene=new T.Scene()
 g.player={x,z,yaw:0,v:0,steer:0,steering:0,pitch:0,roll:0,dist:0,wheel:0}
 const walkers=pedestrians(scene,g,mobile)
 const feet=scene.getObjectByName('Pedestrian shadows')
 const positions=()=>Array.from({length:feet.count},(_,i)=>{
  const v=feet.instanceMatrix.array,k=i*16
  return {x:v[k+12],y:v[k+13],z:v[k+14]}
 })
 const validate=()=>{
  assert.equal(scene.children.length,4)
  for(const mesh of scene.children){
   assert.ok(mesh.isInstancedMesh&&mesh.count<=mesh.instanceMatrix.count)
   assert.ok(mesh.instanceMatrix.array.subarray(0,mesh.count*16).every(Number.isFinite))
  }
 }
 walkers.update(0)
 return {walkers,positions,validate}
}

const g=graph(JSON.parse(readFileSync('dist/city.json')))
const raw=readFileSync('dist/relief.bin')
const bytes=raw[0]===31?gunzipSync(raw):raw
g.height=elevation(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
const {walkers,positions,validate}=fixture(g,-164,424)
const initial=positions()
assert.ok(initial.length>12&&initial.length<=64)
for(const p of initial){
 assert.ok(!g.onRoad(p.x,p.z)&&!g.collides(p.x,p.z,.3))
 assert.ok(Math.abs(p.y-g.height(p.x,p.z))<.07)
}
walkers.update(.1)
assert.ok(positions().some((p,i)=>Math.hypot(initial[i].x-p.x,initial[i].z-p.z)>.06))
validate()
walkers.reset()
assert.equal(positions().length,0)
walkers.update(0)
assert.deepEqual(positions(),initial)

const closest=initial[0],player=g.player
let warnings=0
g.onYield=()=>warnings++
const gas=Object.freeze({gas:true,turn:0}),reverse=Object.freeze({brake:true,turn:0})
assert.ok(g.walkerOccupied(closest.x,closest.z,0,2.3,.94))
assert.equal(g.walkerLimit(closest.x,closest.z+2.7,0,-1,2.3),0)
// Hold the pedestrians in place. Compare every step of the Highlander's
// motion with an empty lane, including the initial entry into the footprint.
const lane={onRoad:()=>true,inBounds:()=>true,collides:()=>false}
const occupied={...lane,walkerOccupied:g.walkerOccupied,onYield:g.onYield}
function approach(dx,dz,v,slip,controls,steps){
 walkers.reset();walkers.update(0)
 const p={...player,x:closest.x+dx,z:closest.z+dz,v,slip}
 const expected={...p},before=warnings
 const overlap=()=>g.walkerOccupied(p.x,p.z,p.yaw,2.31,.935)
 assert.ok(!overlap())
 walkers.warn(p,controls,0)
 assert.equal(warnings,before)
 let entered=false
 for(let i=0;i<steps;i++){
  walkers.warn(p,controls,.01)
  if(!i)assert.equal(warnings,before+1)
  physics(p,controls,occupied,.01)
  physics(expected,controls,lane,.01)
  assert.deepEqual(p,expected)
  entered ||= overlap()
 }
 assert.ok(entered)
 assert.equal(warnings,before+1) // A single alert while the cooldown is active.
}
walkers.warn(player,gas,.01)
assert.equal(warnings,0)
approach(0,4,8,0,gas,80)
approach(0,-4,-8,0,reverse,80)
approach(0,70,38,0,gas,200)
approach(-1.7,0,0,10,Object.freeze({turn:0}),40)
approach(0,4,12,0,Object.freeze({brake:true,turn:1}),40)
approach(0,4,12,0,Object.freeze({hand:true,turn:-1}),40)
walkers.horn()
for(let i=0;i<6;i++)walkers.update(.1)
const reacted=positions()
walkers.reset()
for(let i=0;i<6;i++)walkers.update(.1)
assert.notDeepEqual(positions(),reacted)
const dx=closest.x,dz=closest.z
g.noWalk=(x,z)=>Math.hypot(x-dx,z-dz)<4
walkers.reset();walkers.update(0)
assert.ok(positions().every(({x,z})=>!g.noWalk(x,z)))
Object.assign(player,{x:-2271,z:-1173})
walkers.update(.1)
assert.ok(positions().length>10)
assert.ok(positions().every(p=>Math.hypot(p.x-player.x,p.z-player.z)<105))
validate()

// Controlled junction. All three arms have zebra stripes. Signals, an
// approaching bus, and a player at the stop line must block entry.
const area=[[-200,-200],[-200,200],[200,200],[200,-200]]
function intersection(){
 const road={t:'primary',n:'Test Street',w:9}
 const h=graph({driveArea:area,districts:[{name:'Cambridge',p:area}],water:[],parks:[],beaches:[],buildings:[],
  roads:[{...road,p:[[-65,0],[0,0],[65,0]]},{...road,p:[[0,0],[0,65]]}]})
 h.nodes.find(n=>n.junction).light=true
 return h
}
const h=intersection()
const sim=fixture(h,0,-12,true)
function crossingTest(){
 sim.walkers.reset()
 let count=0
 for(let i=0;i<400;i++){
  sim.walkers.update(.1)
  const current=sim.positions()
  assert.ok(current.length<=36)
  for(const {x,z} of current)if(h.onRoad(x,z)){
   assert.ok(Math.abs(Math.max(Math.abs(x),Math.abs(z))-6.44)<.1)
   count++
  }
 }
 sim.validate()
 return count
}
h.signalSpeed=()=>Infinity
assert.equal(crossingTest(),0)
h.signalSpeed=()=>0;h.trafficNear=(x,z)=>h.onRoad(x,z)
assert.equal(crossingTest(),0)
h.trafficNear=()=>false
assert.ok(crossingTest()>5)
h.player={x:6.44,z:0,yaw:-Math.PI/2,v:0}
sim.walkers.reset()
for(let i=0;i<400;i++){
 sim.walkers.update(.1)
 for(const {x,z} of sim.positions())assert.ok(Math.abs(x-6.44)>2.99||Math.abs(z)>1.54)
}
console.log('Pedestrians passed • terrain, population, horn, crossing warnings, manual driving, slides, AI, crossing signals and traffic')
