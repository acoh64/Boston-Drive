import assert from 'node:assert/strict'
import * as T from 'three'
import {world,canvas} from '../river/map.js'
import {physics,angle,haul} from '../../sim.js'
import {movingVan,vanSize} from '../../freight.js'
import {storrow,tooTall} from '../../jobs/storrow.js'
import {parkwayArt} from '../../parkwayArt.js'
import {storrowLining} from '../../storrowLining.js'
import {addTraffic} from '../../traffic.js'
import {clamp} from '../../roads.js'

const {g,scene,mat}=await world({bands:true}),p=g.player
canvas()
parkwayArt(scene,g,mat);storrowLining(scene,g,mat)
const traffic=addTraffic(new T.Group(),g)
const {abs,max,hypot,atan2}=Math
let encounters=0
function move(at){
 Object.assign(p,at,{v:0,slip:0,steer:0,steering:0,brake:false,roll:0,pitch:0,spin:0,yawSpeed:0,dist:0,wheel:0,delay:0})
 g.under=g.over=null;g.driveHeight=g.height;g.locateDeck(p);haul(p,vanSize)
 traffic.reset()
}
function drive(pace,dt,skip=-1,withTraffic=false){
 const job=storrow(g,p),{s}=job
 move(job.start)
 const van=movingVan()
 job.begin({root:new T.Group(),audio:{crash(){}},van,switchStage:move})
 for(let i=0;i<170/dt&&!s.done;i++){
  const a=s.stage,route=s.index===skip?a.lane:a.route
  const at=route.project(p.x,p.z),d=at.d
  if(!s.paused){
   const target=route.sample(d+clamp(abs(p.v)*.79,7.861,18.229))
   const y=angle(atan2(p.x-target.x,p.z-target.z)-p.yaw)-.087*p.yawSpeed
   const curve=max(...[10,20,32,50].map(t=>abs(angle(route.sample(d+t,0,7).yaw-at.yaw))*Math.exp(-t*.019)))
   const speed=pace*(curve>.593?6.2:curve>.344?9.45:curve>.207?14:23.5)
   const c={turn:clamp(y*4.1,-1,1),gas:p.v<speed,brake:p.v>speed+1.3,hand:false}
   const result=physics(p,c,g,dt)
   if(!withTraffic)assert.equal(result,null)
   assert(at.distance<7)
  }
  job.step(dt)
  if(withTraffic&&i%4===0){
   traffic(p.x,p.z,4*dt)
   traffic.forEachVisible(c=>{if(!c.parked&&hypot(p.x-c.x,p.z-c.z)<40)encounters++})
  }
  if(i%7===0)job.paint()
 }
 if(skip<0){
  assert.equal(s.checkpoint,3)
  assert.equal(s.done,'win')
  assert.equal(job.info().progress,1)
 }else{
  assert.equal(s.checkpoint,skip)
  assert.equal(s.done,'loss')
  assert.equal(s.hit.name,skip===1?'Silber Way':'Dartmouth Street')
  assert.equal(job.info().verdict,'Storrowed!')
 }
}
for(const pace of [.85,1,1.1])drive(pace,pace>1?.0083:.01)
for(const skip of [0,1,2])drive(.951,.01,skip)
drive(.95,.01,-1,true)
assert(encounters>10)
for(const q of g.parkway.low){
 g.over=q.trench?g.trench:null
 assert(tooTall(g,{...q,truck:vanSize}))
 if(q.trench&&q.d>20){g.over=null;assert(!tooTall(g,{...q,truck:vanSize}))}
 assert(!tooTall(g,{...q,truck:{clearance:1.804}}))
}
console.log('Storrowed passed • 12 rescues, 3 missed exits and all 15 low structures')
