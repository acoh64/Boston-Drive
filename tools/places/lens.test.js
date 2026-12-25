import {venues,prepareRooms} from '../../places/index.js'
import {stepOutPlan} from '../../places/space.js'
import {pavement,gaze} from '../../walkSpace.js'
import {spawn} from '../../sim.js'
import {buildPhoenix} from '../../places/phoenix/index.js'
import {buildManray} from '../../places/manray/index.js'
import {buildSojuba} from '../../places/sojuba/index.js'
import * as T from 'three'
import {world,canvas} from '../river/map.js'
import {outsideArm} from '../../streetLens.js'
import assert from 'node:assert/strict'
canvas()
const {g,data,stores,blocks,scene,mat}=await world({rail:true,bands:true})
g.desktop=true;g.places={list:venues}
prepareRooms(data,stores,blocks,g)
const runs={}
for(const [name,build]of Object.entries({phoenix:buildPhoenix,manray:buildManray,sojuba:buildSojuba})){
 const q=venues.find(v=>v.id===name),front=build(scene,g,mat)
 const a=q.parking||q.entrance
 const h=g.nearest(a.x,a.z,s=>s.road.n===(q.road||q.street),true)
 const car={}
 spawn(car,h)
 const p=stepOutPlan(q,s=>pavement(g,car,s.x,s.z))
 const yaw=gaze(p,car),f=front.group||front
 f.updateMatrixWorld(true)
 const {sin,cos,atan2,max,min,hypot}=Math
 const {a:X,d:Z}=q.local(p.x,p.z)
 const H=q.y+(q.threshold?.(X,Z)??g.height(p.x,p.z)+.049-q.y)
 let clear=0,near=0,hits=0
 if(name==='manray')assert(outsideArm(g,p,H,sin(yaw),cos(yaw),-.146,car)<1.01,'start in front of ManRay doors')
 for(const side of [-.47,0,.47])for(let i=0;i<13;i++){
  const {x,z}=q.world(X+side,Z-i*.293)
  if(!pavement(g,car,x,z))continue
  const y=q.y+(q.threshold?.(X+side,Z-i*.293)??g.height(x,z)+.049-q.y)
  for(const angle of [-1.23,-.66,-.11,0,.11,.66,1.23])for(const pitch of [-.36,-.146,0,.18]){
   const d=yaw+angle,s=sin(d),c=cos(d)
   const arm=outsideArm(g,{x,z},y,s,c,pitch,car)
   assert.ok(arm>=0&&arm<=3.88)
   if(arm<=1.12){near++;continue}
   const eye=new T.Vector3(x+arm*s,y+1.24+arm*(.232-pitch),z+arm*c)
   const test=new T.Vector3(x,y+1.29,z).sub(eye)
   const ray=new T.Raycaster(eye,test.clone().normalize(),0,test.length())
   const hit=ray.intersectObject(f,true)[0]
   if(hit){
    if(++hits<4)console.log(name,side,i,angle,pitch,arm,hit.distance,hit.object.name,q.local(hit.point.x,hit.point.z),hit.point.y-q.y)
   }else clear++
  }
 }
 runs[name]={clear,near,hits}
 assert.ok(near&&clear)
}
console.log(runs)
assert.equal(Object.values(runs).reduce((n,q)=>n+q.hits,0),0)
const level={solids:{contains(){return false}},height:()=>1}
const p={x:1,z:1}
const tow={x:1,z:4,yaw:Math.PI}
assert(outsideArm(level,p,1,0,1,-.146,tow)<1)
assert.equal(outsideArm(level,p,1,0,1,-.146,{...tow,x:8}),3.88)
assert.equal(outsideArm(level,p,1,0,1,-.146,{...tow,deck:{height:()=>6}}),3.88)
