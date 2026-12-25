import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas,world} from '../river/map.js'
import {eyeLot} from '../../landmarks/eye/plan.js'
import {hospital} from '../../landmarks/eye/index.js'
import {blossom,blossomLots} from '../../landmarks/blossom/plan.js'
import {blossomStreet} from '../../landmarks/blossom/index.js'
import {updateSites} from '../../landmarks/public.js'
import {parkingPlan} from '../../traffic.js'
import {course} from '../../course.js'
import {physics,spawn} from '../../sim.js'

canvas()
const {g,scene,blocks,data,stores,mat}=await world({bands:true})
const rows=blocks.flatMap(b=>b.rows),get=id=>rows.find(r=>r.id===id)
const before=stores.rows.length
blossomLots(data,stores,blocks,g)
assert(!g.blossomLots)
assert.equal(blossomStreet(scene,g,mat),undefined)
g.desktop=true
eyeLot(data,stores,blocks,g);blossomLots(data,stores,blocks,g)
blossomLots(data,stores,blocks,g)
assert.equal(stores.rows.length,before+3)
assert.deepEqual(g.blossomLots,[117,38,24,55])
assert.equal(get(58132).nf,4957-51-117)
assert(get(58132).trimmed(...Object.values(blossom.world(-149,-23))))
assert(get(58132).trimmed(...Object.values(blossom.world(-31,-17))))
for(const b of blocks)assert.equal(b.facets,b.rows.reduce((n,q)=>n+q.nf,0))
for(const id of [58132,59996,59672,59341]){
 const row=get(id)
 assert.equal(row.panels.length,row.nf)
 assert.equal(row.faces.length,row.nf*3)
 assert(row.nf>0)
}
hospital(scene,g,mat)
const views=blossomStreet(scene,g,mat)
const cam=new T.PerspectiveCamera()
function check(V,near,x,z){
 const p=blossom.world(x,z)
 cam.position.set(p.x,6,p.z)
 cam.updateMatrixWorld()
 V.group.parent.update(cam)
 updateSites(g,.112,p.x,p.z)
 assert.equal(V.infill.visible,!near)
 assert.equal(V.group.visible,near)
 assert.equal(V.walkers.visible,near)
 if(near)assert(V.walkers.children.some(o=>o.isInstancedMesh&&o.count>0))
}
let faces=0,panes=0
for(const [i,V]of views.entries()){
 assert.equal(V.infill.geometry.index.count/3,i?g.blossomLots.slice(1).reduce((a,b)=>a+b):g.blossomLots[0])
 check(V,false,2000,20);check(V,true,i?-219:-131,i?-16:-1)
 for(const e of V.group.children){
  const {index,attributes:q}=e.geometry
  faces+=index.count/3
  panes+=(q.layoutData?.count||0)/4
  for(const a of Object.values(q)){
   assert.equal(a.count,q.position.count)
   assert(a.array.every(Number.isFinite))
  }
 }
 check(V,false,2010,-15)
}
assert(faces>145000&&faces<174000)
assert(panes>=2500&&panes<2800)
const point=(x,z)=>Object.values(blossom.world(x,z))
const free=(x,z)=>!g.collides(...point(x,z),.274,null)
let last=0
for(let x=-147;x< -118.33;x+=.079){
 const y=g.walkY(blossom.world(x,-4.716))
 assert(free(x,-4.716))
 assert(last===0||Math.abs(y-last)<.133)
 if(x< -124.15&&x> -132.6)assert(Math.abs(y-5.072)<.007)
 last=y
}
assert(!free(-134,-3.534))
assert(free(-128.35,-7.91))
assert(!g.collides(...point(-131,6.02),1.12,null))
assert(g.collides(...point(-131,-4.95),1.12,null))
const lawn=blossom.world(-273,-9.2)
assert(g.walkY(lawn)>g.height(lawn.x,lawn.z)+.835)
for(const [x,z]of [[341.2,-736],[357.454,-830.295]]){
 const car={},start=g.nearest(x,z,s=>s.road.n==='Charles Street',true)
 assert(start.d<.12)
 spawn(car,start,false)
 assert(!g.collides(car.x,car.z,1.04))
 assert.equal(start.s.road.o,1)
}
const parked=[...parkingPlan(g).tiles.values()].flat().filter(p=>p.lot)
assert.equal(parked.length,10)
assert.equal(parked.filter(o=>o.kind===7).length,2)

function routes(data,g,parked){
 // The garden and theatre district section runs north, and the shop
 // street runs south. Drive the two one-way sections and the MGH spur.
 function run(ids,speed){
  const path=course(ids.flatMap(i=>data.roads[i].p).filter(([x,z],i,a)=>!i||x!==a[i-1][0]||z!==a[i-1][1]))
  const first=path.sample(5),player={...first,v:2.1,steer:0,steering:0,pitch:0,roll:0,dist:0,delay:0,burnout:0,slip:0}
  let d=5,deviation=0,clear=Infinity
  for(let i=0;i<12200&&d<path.length-6;i++){
   const hit=path.project(player.x,player.z,d-1,d+4)
   d=hit.d
   deviation=Math.max(deviation,hit.distance)
   const sight=Math.min(path.length-d,4.686)
   const target=path.sample(d+sight)
   const heading=Math.atan2(player.x-target.x,player.z-target.z)
   const turn=Math.atan(5.43*Math.sin(heading-player.yaw)/sight)/(.56/(1+.0106*player.v**2))
   const result=physics(player,{turn:Math.max(-1,Math.min(1,turn)),gas:player.v<speed,hand:false,brake:false},g,1/60)
   for(const c of parked){
    const gap=Math.hypot(player.x-c.x,player.z-c.z)-c.halfWidth
    clear=Math.min(clear,gap)
   }
   if(result)return {bad:true,d,at:[player.x,player.z],result}
  }
  return {d,length:path.length,deviation,clear}
 }
 return [[9790,9702,9703,10624,10814,10719,10720,10815],[10622,10834,10833,10869,10762,10873,10714,10760,10661,10897,10754,10694],
  [9881,9854,9855,9856,9869]].map(ids=>run(ids,9))
}
const runs=routes(data,g,parked)
for(const q of runs){
 assert(!q.bad,JSON.stringify(q))
 assert(q.d>q.length-6.2)
 assert(q.clear>5.5&&q.deviation<.66)
}
console.log('Charles Street ·',faces,'triangles,',panes,'windows, Warren ramp and',Math.round(runs.reduce((sum,q)=>sum+q.length,0)),'m over three drives')
