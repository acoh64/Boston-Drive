import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas,world} from '../river/map.js'
import {berry as plan,arrowFront} from '../../places/arrowPlan.js'
import {arrow} from '../../places/arrow.js'
import {berryQueue} from '../../places/queue.js'
import {froyoCup,shiftOrders} from '../../places/froyo.js'
import {disposeObject} from '../../raceMarks.js'
import {character} from '../../people.js'
const {g,scene,stores,data,mat}=await world()
canvas()
arrowFront(data,stores)
arrow(scene,g,mat)
assert.equal(stores.rows.filter(r=>r[3]===1987&&r[10]==='custom').length,5)
const worker=character(381,{standing:true})
worker.update(1,'eli_fresh')
worker.root.updateMatrixWorld(true)
assert(worker.face.matrixWorld.elements.every(Number.isFinite))
disposeObject(worker.root)
g.player=plan.world(6,-5)
const visit={g,plan,group:new T.Group()}
const line=berryQueue(visit)
const feet=visit.group.getObjectByName('Arrow Street · the line · feet')
const hydrants=[[14.43,-2.02],[18.75,-3.74]]
let customers=0,closest=10
for(let j=0;j<50;j++){
 if(j===2)line.active=true
 if(j%8===0)line.serve()
 line.step(.111,j*.111,1)
 for(let i=0;i<feet.count;i++){
  const m=feet.instanceMatrix.array,k=i*16,x=m[k+12],z=m[k+14]
  const point=plan.world(x,-z)
  assert(!g.onRoad(point.x,point.z,.3),'Line obstructs Arrow Street')
  for(const [X,Z]of hydrants)closest=Math.min(closest,Math.hypot(x-X,z-Z))
  customers++
 }
}
assert(closest>.516,closest)
assert(customers>1460)
disposeObject(visit.group)
for(let i=0;i<25;i++){
 const rows=shiftOrders(i*1753)
 assert.equal(rows.length,10)
 for(let j=1;j<rows.length;j++)assert.notDeepEqual(rows[j],rows[j-1])
}
for(let i=0;i<4;i++)for(let j=-1;j<4;j++){
 const cup=froyoCup(i,j)
 cup.traverse(o=>{
  if(o.geometry)assert(o.geometry.getAttribute('position').array.every(Number.isFinite))
 })
 disposeObject(cup)
}
console.log('Arrow Street · 20 combinations, 25 shifts, '+customers+' foot positions clear of the street and hydrants')
