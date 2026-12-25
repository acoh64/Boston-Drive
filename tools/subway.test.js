import * as T from 'three'
import assert from 'node:assert/strict'
import {canvas,world} from './river/map.js'
import {railway} from '../transit/network.js'
import {greenLine} from '../greenLine.js'
import {below,stationList,trackSide} from '../transit/central.js'
import {inventory} from '../transit/underground.js'
import {bend} from '../transit/sound.js'
import {exchange} from '../transit/exchange.js'
import {railLink,readRailLink,jumpTime,nextPlatform,platformView,rideFrame} from '../transit/tour.js'

canvas()
const {g,scene,mat}=await world({bands:true,rail:true})
g.desktop=true
const rail=g.rail=railway(g),step=greenLine(scene,g,mat),cam=new T.PerspectiveCamera()
const cars=scene.getObjectByName('Green Line trains')
const cab=cars.getObjectByName('Green Line · cab')
const type7=cars.getObjectByName('Kinki Sharyo · cab')
const folds=cars.getObjectByName('Kinki Sharyo · folding doors')
const joint=cars.getObjectByName('Kinki Sharyo · flexible joint')
const types=new Set()
assert(cab&&type7&&folds&&joint)
let visits=0,rides=0
for(const path of rail.paths){
 const parts=inventory(path)
 assert.equal(parts.at(-1).b,path.length)
 assert.equal(parts.filter(p=>p.stop).length,path.halls.length)
 for(let i=1;i<parts.length;i++)assert.equal(parts[i].a,parts[i-1].b)
 for(const j of [-1,1]){
  for(let d=parts[0].a;d<path.length+12;d+=1.5){
   const a=path.centre(d,j),b=path.centre(d+1.5,j)
   assert(Math.hypot(b.x-a.x,b.z-a.z)<2.1,path.key+' track step at '+d)
   assert(Math.abs(path.level(d,j)-path.level(d+1.5,j))<.15,path.key+' grade at '+d)
   assert(Math.abs(path.offset(d,j)-path.offset(d+1.5,j))<.199,path.key+' switch at '+d)
  }
 }
 assert(bend({path,distance:2088,speed:5.9})>.9)
 assert.equal(bend({path,distance:2088,speed:0}),0)
 assert.equal(bend({path,distance:2583,speed:7}),0)
}
assert(!trackSide('pktrm','B',1)&&trackSide('pktrm','E',1))
assert(!trackSide('kencl','B',1)&&trackSide('kencl','D',1))
const valid=new WeakSet()
function check(scene){
 scene.traverse(o=>{
  if(!o.isMesh||!o.visible)return
  if(o.isInstancedMesh){
   assert(o.count<=o.instanceMatrix.count,o.name)
   assert(o.instanceMatrix.array.subarray(0,16*o.count).every(Number.isFinite),o.name)
  }
  const a=o.geometry
  if(valid.has(a))return
  valid.add(a)
  for(const key of ['position','normal','uv']){
   const data=a.attributes[key]
   if(data)assert(data.array.every(Number.isFinite),o.name+' '+key)
  }
 })
}
// Start directly at a subway platform. The train bodies must be using
// station lighting before the exterior shadow pass has ever run.
for(const [id] of stationList){
 for(const dir of [1,-1]){
  const spot=platformView(rail,id,dir),watch=rail.watch=spot.rail
  step(5,spot.x,spot.z);cam.position.set(spot.x,spot.altitude,spot.z)
  const stage=rail.stage(watch,cam)
  assert(stage&&stage!==scene)
  assert.equal(cars.parent,stage)
  assert(cab.count>=2&&cab.count+type7.count>=4)
  assert.equal(type7.count,joint.count*2)
  assert.equal(folds.count,16*type7.count)
  if(type7.visible)assert.notEqual(type7.material,mat)
  assert.notEqual(cab.material,mat)
  assert.equal(watch.route.south.cap.visible,false)
  assert(stage.getObjectByName('Next trains · '+id))
  check(stage)
  assert(stage.getObjectByName('Central subway').children.length<=11)
  visits++
 }
}
rail.stage(null,cam)
assert.equal(cab.material,mat)
assert.equal(cars.parent,scene)
assert(rail.routes.slice(0,4).every(p=>p.cap.visible))

// The moving cabin belongs to one scene at a time. Check surface, island,
// subway and turnback platforms from the aisle and from both windows.
const boarders=exchange()
let car
for(const [id,dir,line] of [['amory',1,'B'],['pktrm',1,'E'],['mdftf',-1,'E'],
 ['unsqu',1,'D'],['spmnl',1,'E'],['gover',-1,'D']]){
 const v=platformView(rail,id,dir,line),w=rail.watch=v.rail
 step(7.54,v.x,v.z)
 const train=rail.trains.find(t=>t.stop===id&&t.dir===dir&&t.route.line===line)
 assert(train&&train.opening===1,id)
 const people=[]
 assert(boarders(rail,people,train.x,train.z,!!train.route.metro)>0,id)
 for(const {x,z,yaw,base,alpha} of people){
  assert([x,z,yaw,base].every(Number.isFinite)&&alpha>0&&alpha<=1)
 }
 let last
 for(const [angle,window] of [[2,1],[3,-1],[3,1]]){
  Object.assign(w,{angle,ride:true,window,number:train.number})
  assert(rideFrame(v,train))
  step(0,v.x,v.z)
  cam.position.set(v.x,v.altitude,v.z)
  const stage=rail.stage(w,cam)||scene
  const cabin=stage.getObjectByName('Type 8 · passenger car')
  car??=cabin
  assert(cabin&&cabin===car)
  check(cabin)
  const leaves=[]
  cabin.traverse(o=>{if(o.name==='Green Line · sliding panel')leaves.push(o.parent.position.z)})
  assert.equal(leaves.length,16)
  assert.equal(leaves.filter(z=>z*(train.island?-1:1)>1.4).length,8)
  assert.equal(leaves.filter(z=>Math.abs(z)<1.4).length,8)
  assert.deepEqual(readRailLink('#'+railLink(w)),[id,dir,true,line,angle,angle===3?window:0])
  if(angle===3&&last)assert(Math.cos(last-v.yaw)<-.79)
  if(angle===3)last=v.yaw
 }
 w.angle=0
 rail.stage(w,cam)
 assert.equal(car.parent,null)
}
rail.stage(null,cam)
assert.deepEqual(readRailLink('#green=amory'),['amory',1,false,undefined,0,0])
assert.equal(readRailLink('#green=babck/ride-right'),undefined)

// Travel both ways across every portal. The same train number and both
// bodies must survive a change between local and global coordinates.
for(const p of rail.paths){
 for(const dir of [-1,1]){
  for(const at of p.extension?[0,p.length]:[p.length]){
   for(const extra of [-97,-3,3,97]){
    const frame={path:p,dir,d:at+extra}
    const watch=rail.watch={tunnel:frame,ride:true,dir}
    const q=p.centre(frame.d,dir)
    cam.position.set(q.x,p.level(frame.d,dir)+2,q.z)
    const stage=rail.stage(watch,cam)
    assert.equal(!!stage,below(frame))
    assert.equal(cars.parent,stage||scene)
    assert.equal(p.south.cap.visible,false)
    check(cars.parent.getObjectByName('Central subway'))
   }
  }
 }
}
rail.stage(null,cam)
for(const [id,line,finish] of [['grigg','B','gover'],['bndhl','C','gover'],
 ['lngmd','E','lngmd'],['longw','D','longw'],['unsqu','D','longw'],['mdftf','E','lngmd']]){
 const v=platformView(rail,id,-1,line)
 rail.watch=v.rail
 let t=rail.advance(5,v.x,v.z).find(t=>t.stop===id&&t.dir===-1&&t.route.line===line)
 const all=[id],number=t.number,serial=t.fleet,ends=t.seven*t.direction
 for(let i=0;i<70;i++){
  const next=nextPlatform(t)
  if(!next)break
  const dt=jumpTime(t)
  assert(dt>0,next.id)
  t=rail.advance(dt,v.x,v.z).find(t=>t.number===number)
  if(t?.stop!==next.id)t=rail.advance(7.03,v.x,v.z).find(t=>t.number===number)
  assert.equal(t.stop,next.id)
  assert.equal(t.fleet,serial)
  assert.equal(t.seven*t.direction||0,ends||0)
  assert(rideFrame(v,t))
  all.push(t.stop)
 }
 assert(all.includes('pktrm')&&all.includes('coecl')&&all.includes('gover'))
 if(line==='D'||line==='E')assert(all.includes('north')&&all.includes('lech'))
 assert.equal(all.at(-1),finish)
 rides+=all.length-1
}
for(let t=0;t<116;t+=.417){
 const schedule=rail.advance(t-rail.clock,0,0)
 assert.equal(new Set(schedule.map(t=>t.number)).size,schedule.length)
 for(const a of schedule)types.add(a.seven)
 for(const a of schedule)for(const b of schedule){
  if(a.number>=b.number)continue
  const parallel=a.dx*b.dx+a.dz*b.dz>.5
  const d=Math.hypot(a.x-b.x,a.z-b.z)
  assert(d>(parallel?49:3.38),a.number+' too close to '+b.number)
 }
}
assert.deepEqual([...types].sort(),[-1,0,1])
console.log('Central Subway · '+visits+' station views, '+rides+' journeys between stops, direct links, track spacing and through service passed')
