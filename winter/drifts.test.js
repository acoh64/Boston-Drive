import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {rims} from '../streets/rim.js'
import {world,canvas} from '../tools/river/map.js'
import {bankAt} from './drifts.js'
import {ejectedSnow} from './kick.js'
import {suspension} from '../suspension.js'
import {feedback} from '../ride/feedback.js'
import {physics} from '../sim.js'
import {flat,car,conditions} from '../dynamics/trials.js'
import {addTraffic} from '../traffic.js'

canvas()
const {scene,g}=await world({bands:true})
const bytes=gunzipSync(readFileSync(new URL('../dist/curbs.bin',import.meta.url)))
g.desktop=true
const {active,contact,update,winter}=g.rim=rims(scene,g,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
const snowMeshes=()=>scene.children.filter(m=>m.name==='Plow berms')
const {max,abs,round}=Math
let drifts=0,meshCount=0,commands=0,highest=0,clear=0
const rimSites=[[341,-736],[-2462,-1270],[-3826,-2860],[1522,-1064],[-277,455],[2150,1771]]
for(const [x,z] of rimSites){
 g.weather={snow:0};update(x,z);winter()
 assert.equal(snowMeshes().length,0)
 g.weather=conditions.snow;winter()
 const a=snowMeshes()
 assert(a.length>0)
 let freed=0
 for(const m of a){
  const geo=m.geometry
  assert(m.receiveShadow&&geo.index.count%3===0)
  assert(Number.isFinite(geo.boundingSphere.radius))
  const {position,normal,color}=geo.attributes
  assert(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite))
  assert.equal(normal.count,color.count)
  for(let i=4;i<normal.count;i+=8)assert(normal.getY(i)>.001)
  meshCount++
  geo.addEventListener('dispose',()=>freed++)
 }
 for(const t of active)for(const q of t.raw.edges){
  if(!q.bank)continue
  drifts++
  assert.equal(bankAt(q,0,0),0)
  assert.equal(bankAt(q,q.L,0),0)
  for(const u of q.ramps||[]){
   if(u<0||u>q.L)continue
   clear++
   for(const v of [-.32,0,.14])assert.equal(bankAt(q,u,v),0)
  }
  for(let j=0;j<=q.bank.length/4-1;j+=3){
   const s=j*q.L/(q.bank.length/4-1),v=q.bank[4*j+1],depth=bankAt(q,s,v)
   assert(depth>=0&&depth<=1&&bankAt(q,s,-1)===0)
   const wheels=[0,0,0,0]
   contact(q.x+q.dx*s-q.dz*v,q.z+q.dz*s+q.dx*v,true,wheels,1)
   highest=max(highest,wheels[1])
   assert(wheels[0]===0&&wheels[1]>=0&&wheels[1]<=1)
  }
 }
 winter()
 assert.deepEqual(a,snowMeshes())
 g.under={};winter()
 assert.equal(snowMeshes().length,0)
 assert.equal(freed,a.length)
 for(const t of active)for(const q of t.raw.edges)assert(!q.bank)
 delete g.under
}
assert(clear>150&&drifts>650&&highest>.926)

// Test the same tire states, lights and noise feeds consumed by the HUD,
// camera and weather effects. No artificial frame synchronization.
let granules=0
for(const hz of [15,60,119]){
 const p=car(),fx=feedback(),reduced=feedback(false)
 const g={...flat,player:p,height:()=>0,drivingHit:()=>null,desktop:true,weather:conditions.snow}
 const ride=g.ride=suspension(g)
 const batch=new T.Scene(),render=ejectedSnow(batch,g),cam=new T.Camera()
 const scatter=batch.children[0]
 function drive(dt,c){
  physics(p,c,g,dt);commands++
  fx.step(p,ride,dt,true)
  reduced.step(p,ride,dt,true)
  cam.position.set(p.x,3,p.z+7)
  render(cam,dt,false,true)
  assert(abs(fx.push)<=.064&&abs(fx.bank)<=.021&&abs(fx.slide)<=.202)
  assert(!reduced.push&&!reduced.slide&&!reduced.lift&&!reduced.turn)
  assert(reduced.abs===fx.abs&&fx.slip===reduced.slip)
 }
 const dt=1/hz
 for(let i=0;i<3*hz;i++)drive(dt,{gas:true})
 assert(scatter.visible&&scatter.geometry.instanceCount>65&&scatter.geometry.instanceCount<105)
 assert(fx.slip>0&&fx.push>0&&fx.abs===0)
 for(let i=0;i<hz*.61;i++)drive(dt,{brake:true})
 assert(fx.pedal>.4&&fx.abs>0&&fx.push<0)
 for(let i=0;i<8*hz;i++)drive(dt,{turn:i>hz&&i<2*hz?1:0,gas:true})
 assert.equal(scatter.geometry.instanceCount,704)
 for(const name of ['origin','grain','velocity']){
  const attr=scatter.geometry.attributes[name]
  assert(attr.array.every(Number.isFinite))
 }
 granules+=scatter.geometry.instanceCount
 render(cam,dt,true,true)
 assert(!scatter.visible&&scatter.geometry.instanceCount===0)
 g.traffic={forEachVisible:f=>f({x:p.x,z:p.z,fx:0,fz:1,speed:0,halfWidth:1,halfLength:2})}
 for(let i=0;i<hz;i++)render(cam,dt,false,false)
 assert(scatter.visible)
 fx.step(p,ride,dt,false)
 assert(!fx.slip&&!fx.abs&&!fx.pedal&&!fx.slide&&!fx.lean)
}

// Measure traffic on a mapped stretch of Massachusetts Avenue with the
// same random seeds, dispatch and demand. Never interfere with a mission.
const motorist=g.player
Object.assign(motorist,{x:-3918,z:325,yaw:0,v:0})
const focus=g.onFoot={x:-2386.5,z:-1287.8,yaw:-2.65}
function sample(weather){
 g.weather={...weather,hour:13}
 const traffic=g.traffic=addTraffic(new T.Scene(),g)
 let n=0,total=0
 for(let i=0;i<200;i++){
  traffic(focus.x,focus.z,.1)
  if(i>60)traffic.forEachVisible(c=>{
   if(c.parked||c.detached||c.speed<1)return
   total+=c.speed;n++
  })
 }
 assert(n>380)
 return total/n
}
const dry=sample(conditions.dry),snow=sample(conditions.snow)
assert(snow<dry*.94&&snow>dry*.4)
console.log(drifts,'curb runs,',clear,'clear ramps,',meshCount,'snow batches,',commands,'control steps,',granules,'bounded particles,',round(100*(1-snow/dry))+'% slower moving traffic')
