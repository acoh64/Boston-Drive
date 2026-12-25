import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {world,canvas} from '../river/map.js'
import {venues,prepareRooms} from '../../places/index.js'
import {stepOutPlan} from '../../places/space.js'
import {orderTray,mains,sides,shakes} from '../../places/burgers.js'
import {pavement} from '../../walkSpace.js'
import {spawn} from '../../sim.js'
import {disposeObject} from '../../raceMarks.js'

const page=readFileSync(new URL('../../dist/index.html',import.meta.url),'utf8')
const ids=Array.from(page.matchAll(/\sid="([^"]+)"/g),m=>m[1])
assert.deepEqual(ids.filter((id,i)=>ids.indexOf(id)!==i),[],'no duplicate map or venue controls')
const {g,stores,data,blocks}=await world()
prepareRooms(data,stores,blocks,g)
canvas()
function validate(group){
 group.updateMatrixWorld(true)
 let n=0
 group.traverse(m=>{
  if(!m.geometry)return
  assert(m.matrixWorld.elements.every(Number.isFinite),m.name)
  for(const attribute of Object.values(m.geometry.attributes)){
   if(attribute.array)assert(attribute.array.every(Number.isFinite),m.name)
  }
  n++
 })
 assert(n)
}
let trips=0
const doors=new Set()
for(const q of venues){
 assert(!doors.has(q.id));doors.add(q.id)
 if(q.external)continue
 const ctx=q.name+' '+q.district
 const a=q.parking||q.entrance
 const h=g.nearest(a.x,a.z,s=>s.road.n===(q.road||q.street),true)
 assert(h&&h.d<79,ctx+' nearby street')
 const car={}
 spawn(car,h)
 const exit=stepOutPlan(q,s=>pavement(g,car,s.x,s.z))
 assert(exit,ctx+' pavement')
 assert(Math.hypot(exit.x-q.entrance.x,exit.z-q.entrance.z)<(q.radius||3.24),ctx+' re-entry')
 assert(q.menu.length<11)
 assert.equal(q.menu.at(-1).id,'door')
 for(const f of [q.spawn,...q.menu])for(const t of q.menu){
  const path=q.route(f,t)
  assert(path.length,ctx+' no route from '+(f.id||'start')+' to '+t.id)
  let p=f,level=p.level||0,alt=q.floor?.(p.x,p.z,level)??q.y
  for(const endpoint of path){
   const n=Math.max(72,Math.ceil(Math.hypot(endpoint.x-p.x,endpoint.z-p.z)*28))
   for(let i=0;i<=n;i++){
    const x=p.x+(endpoint.x-p.x)*i/n,z=p.z+(endpoint.z-p.z)*i/n
    const {a,d}=q.local(x,z)
    assert(q.free(a,d,false,level),ctx+' furniture collision on walk to '+t.id+' at '+a+', '+d)
    if(q.levelAt){
     level=q.levelAt(a,d,level)
     const h=q.floor(x,z,level)
     assert(Math.abs(h-alt)<.052,ctx+' stair discontinuity between '+alt+' and '+h)
     alt=h
    }
   }
   assert.equal(level,endpoint.level||0,ctx+' reached correct floor')
   p=endpoint
  }
  trips++
 }
 const group=new T.Group()
 const m=q.model({plan:q,group,g,audio:{enabled:false},sound:{enabled:false},current:true,say(){},complete(){}})
 m.enter?.()
 m.step?.(.036,1,1)
 validate(group)
 m.leave?.()
 m.dispose?.()
 disposeObject(group)
}
assert.equal(mains.length*sides.length*shakes.length,108)
for(let n=0;n<9;n++){
 const tray=orderTray(n%4,n,n%3)
 validate(tray.group)
 for(let i=0;i<3;i++){
  let count=0
  while(tray.left(i)){assert(tray.bite(i));assert(++count<=4)}
  assert(!tray.bite(i))
 }
 assert(tray.done)
 validate(tray.group);disposeObject(tray.group)
}
console.log('Venues · '+doors.size+' doors, '+trips+' verified walks, restaurant service and 108 combinations')
