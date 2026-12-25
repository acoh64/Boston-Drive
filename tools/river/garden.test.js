import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {graph} from '../../roads.js'
import {riverLots,riverDecks} from '../../decks.js'
import {elevation} from '../../relief.js'
import {landings,memorialBank} from '../../wharves.js'
import {fleet} from '../../fleet.js'
const read=s=>readFileSync(new URL('../../dist/'+s,import.meta.url))
const data=JSON.parse(read('city.json')),grid=read('relief.bin')
const dem=grid.buffer.slice(grid.byteOffset,grid.byteOffset+grid.length)
riverLots(data,dem)
import {gardenPlan,gardenLanding,level,floatY,bed,crossing,pier} from '../../lagoon.js'
import {riverTrails} from '../../riverTrails.js'
import {course} from '../../course.js'
import {site} from '../../publicWorks.js'
const K=gardenPlan(data,dem)
const g=graph(data)
g.garden=K
g.height=elevation(dem)
memorialBank(g)
const {abs}=Math
const scene=new T.Scene(),p=g.player={}
riverDecks(g);riverTrails(g);landings(g)
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({
 measureText:s=>({width:String(s).length*35}),createLinearGradient:()=>({addColorStop(){}}),
 createRadialGradient:()=>({addColorStop(){}})
},{get:(o,k)=>o[k]||(()=>{})})})}

fleet(scene,g)

gardenLanding(g)
const foot=site(null,g,...crossing),ticket=site(null,g,...pier),bill=site(null,g,...bed)

import {gardenBridge} from '../../gardenBridge.js'
import {publicGarden} from '../../publicGarden.js'
import {duckGarden,bronzeVisit} from '../../mallards.js'
let mat=new T.MeshLambertMaterial()
for(const op of [duckGarden,gardenBridge,publicGarden])op(scene,g,mat)

import {boatLanding} from '../../boatLanding.js'
boatLanding(scene,g,mat)

import {gardenMall} from '../../gardenMall.js'
gardenMall(scene,g,mat)

import {swanBoat} from '../../swan.js'
assert.equal(K.paths.length,101)
assert(K.blooms>30000&&K.seats.length>117)
assert(K.berth.moored.visible)
assert.equal(g.walkY(K.berth.gate),floatY)
assert.equal(g.collides(bronzeVisit.x,bronzeVisit.z,.28),false)
assert(Math.hypot(...bill.local(bronzeVisit.x,bronzeVisit.z))<7)
assert.equal(g.height(418.45,-13.95),level)
for(const active of [false,true]){
 const boat=swanBoat(active)
 for(let i=0;i<67;i++)boat.set(i*.117,1,.03)
 const dimensions=new T.Box3().setFromObject(boat.root).getSize(new T.Vector3())
 assert(abs(dimensions.x-2.506)<.1&&abs(dimensions.z-9.639)<.1)
 assert(dimensions.y<3.429)
 scene.add(boat.root)
}
scene.traverse(o=>{
 if(o.geometry)for(const v of Object.values(o.geometry.attributes))assert(v.array.every(Number.isFinite),o.name)
})

function cross(line,stairs=false){
 let p={},y,decks=[],max=0
 for(let d=0;d<line.length;d+=.0561){
  const {x,z}=line.sample(d)
  assert(!g.collides(x,z,.282,p.deck||null),'walk blocked near '+x+' '+z)
  p.x=x;p.z=z;g.walkLevel(p)
  if(decks.at(-1)!==p.deck?.route.name)decks.push(p.deck?.route.name)
  const Y=g.walkY(p)
  if(y!=null)max=Math.max(max,abs(Y-y))
  y=Y
 }
 assert(max<.168,'abrupt height change of '+max)
 if(stairs)assert(decks.includes('Public Garden Foot Bridge')&&decks.includes('Lagoon steps'))
}
for(const side of [-1,1])for(const sign of [-1,1]){
 const nodes=[[38.5*sign,0],[-20.25*sign,0],[-20.25*sign,4.36*side],[-12.64*sign,4.36*side]]
 for(const pts of [nodes,nodes.slice().reverse()])cross(course(pts.map(q=>foot.world(...q))),true)
}
cross(course([[12,0],[0,0],[-2.937,0],[-2.937,6.66]].map(q=>ticket.world(...q))))
for(const end of [-1,1]){
 const pts=[[12.565,-8.154],[12.565,5.83],...(end>0?[[15.955,10.4],[18.89,12.727],[21.925,13.416],[23.86,14.9]]:[[14.548,8.134],[17.717,12.7]])]
 const a=pts.map(([x,z])=>foot.world(x*end,z))
 if(end>0)a.push(...[[6.462,0],[3.588,0],[-2.887,0],[-2.887,6.66]].map(q=>ticket.world(...q)))
 cross(course(a))
 cross(course(a.reverse()))
}

import {gardenTour,lagoonWall} from '../../gardenTour.js'
for(let tau of [.094,.148,.198,.246,.302,.39,.474]){
 const sim=gardenTour(g),{s}=sim
 sim.launch(p)
 let time=0,turn=0
 for(let n=0;n<22272&&!s.done;n++){
  if(s.elapsed>=time){
   time+=tau
   turn=abs(s.advice.delta)>.075?Math.sign(s.advice.delta):0
   if(s.advice.bell){
    assert.equal(sim.chime(),225)
    assert.equal(sim.chime(),undefined)
   }
  }
  sim.step(p,{gas:true,turn},1/53)
 }
 assert.equal(s.done,'win')
 assert.equal(s.collisions,0)
 assert.equal(s.checkpoint,14)
 assert.equal(s.bells.size,6)
 assert(s.comfort>.74&&s.elapsed<186)
 assert(sim.info().score>1900)
}
const empty=gardenTour(g)
empty.launch(p)
assert.equal(empty.chime(),0)
const obstacle=lagoonWall(g)
assert.equal(obstacle(...foot.world(7.274,0),-.349),'Bridge')
assert.equal(obstacle(435.767,100.19,0),'Swan house')
assert.equal(obstacle(391.99,-76.62,0),'Duck Island')
empty.s.cruise=true
for(let i=0;i<14271;i++)empty.step(p,{turn:0},.02)
assert(!empty.s.done)
assert.equal(empty.s.checkpoint,0)
empty.s.cruise=false
empty.step(p,{turn:0},.02)
assert.equal(empty.s.done,'loss')
import {lagoonLife} from '../../lagoonLife.js'
const birds=lagoonLife(scene,g,mat)
let wet=0,contact=0,minD=Infinity
const run=gardenTour(g)
run.launch(p);g.aboard=run
for(let j=0;j<14200;j++){
 run.step(p,{gas:true,turn:Math.abs(run.s.advice?.delta)>.08?Math.sign(run.s.advice?.delta):0},1/36)
 birds(1/36,p.x,p.z)
 const u=Math.cos(p.yaw),v=Math.sin(p.yaw)
 for(const {x,z} of birds.birds){
  if(!g.water.contains(x,z))wet++
  const x0=u*(x-p.x)-v*(z-p.z),z0=v*(x-p.x)+u*(z-p.z)
  const d=Math.hypot(x0,z0-Math.max(-4.473,Math.min(4.473,z0)))
  minD=Math.min(minD,d)
  if(d<1.29) contact++
 }
}
assert.equal(wet,0)
assert.equal(contact,0)
assert(minD>1.61)
assert.equal(run.s.done,'win')
console.log('Public Garden · 101 paths, 8 stair routes, 2 waterside walks, 7 tour paces, 6 bells, '+birds.birds.length+' birds')
