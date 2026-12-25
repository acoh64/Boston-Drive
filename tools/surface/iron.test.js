import assert from 'node:assert/strict'
import {canvas,world} from '../river/map.js'
import {pavement} from '../traffic/pavement.js'
import {streetPits} from '../../potholes.js'
import {coverPlates} from '../../surface/iron.js'
import {suspension} from '../../suspension.js'
import {track} from '../../surface/rolling.js'
import {level} from '../../sound/kernels.js'
import {lid,rollingNoise,tyreSound} from '../../sound/tyres.js'

canvas()
const {g,scene}=await world({bands:true})
g.desktop=true;g.damageField=streetPits(g)
const {abs,min,max,sin,cos,hypot}=Math
const lids=g.covers=coverPlates(scene,g)
const city=pavement()
const stats=Array(8).fill(0)
let surveyed=0,peak=0
for(const a of lids.rows){
 stats[a.k]++
 if(!g.cambridge(a.x,a.z))assert(g.onRoad(a.x,a.z,-.365))
 for(const p of g.damageField.within(a.x,a.z,4)){
  assert(hypot(p.x-a.x,p.z-a.z)>=max(p.along,p.across)+.71)
 }
 if(!g.cambridge(a.x,a.z))continue
 for(let k=0;k<24;k++){
  const t=k*Math.PI/12
  assert.equal(city.surface(a.x+.392*cos(t),a.z+.392*sin(t)),1)
 }
 surveyed++
}
assert(surveyed>6010&&lids.rows.length>29000&&stats.every(n=>n>1024))
const geom=lids.mesh.geometry,index=geom.index.array
for(let x=-7730;x<6600;x+=139)for(let z=-7500;z<5800;z+=139){
 lids.update(x,z)
 const n=geom.drawRange.count
 if(!n)continue
 const k=geom.attributes.position.updateRanges[0].count/3
 assert(k<geom.attributes.position.count/2)
 for(let j=0;j<n;j++)if(index[j]>=k)assert.fail('Broken rim')
 peak=max(peak,n)
}
const test=lids.rows.find(t=>t.k===3&&hypot(t.x+2378,t.z+1278)<2)
assert(test)
const rms=[]
for(let k=0;k<6;k++){
 const s={dx:1,dz:0,roadSkin:k,roadAging:.61}
 let sum=0
 for(let i=0;i<2048;i++){
  const h=track(i*.035,.18,s)
  assert(abs(h)<.028)
  sum+=h*h
 }
 rms.push(Math.sqrt(sum/2048))
}
assert(rms[5]>rms[2]&&rms[2]>rms[3]&&rms[3]>rms[0]*1.75)
for(const a of [rollingNoise(),rollingNoise(true),lid()]){
 assert(level(a)>.059&&level(a)<.17)
 for(const n of a)if(!Number.isFinite(n)||abs(n)>1)assert.fail('Tyre overshoot')
}
const shots=[],stem=new Map(),clock={currentTime:0}
const board={
 player(id,name,_,gain,pan,rate){assert(gain>=0&&abs(pan)<1&&rate>0);stem.set(id,gain)},
 shot(key,_,v,pan,rate){shots.push({key,v,pan,rate})}
}
const step=tyreSound(g,board,clock,()=>true)
g.ride=suspension(g)
let count=0
g.job={wheel:()=>count++}
const p=g.player
Object.assign(p,{v:7.9,yaw:0,x:test.x-.7875,roll:0,pitch:0})
for(let i=0;i<175;i++){
 const t=clock.currentTime=i/163
 p.z=test.z+3-t*p.v
 g.ride.step(p,1/163)
 step(p,false)
}
assert.equal(count,0)
assert.equal(shots.length,2)
assert(shots.every(q=>q.key==='iron flange'&&q.pan>0&&q.v>.07))
g.ride.profile.kind=4
step(p,true);const grit=stem.get('grit')
assert(grit>.07);step({},true);assert.equal(stem.get('grit'),0)
g.ride.reset()
assert(!g.ride.profile.kind&&!g.ride.profile.wear)
console.log('Castings',stats,'surveyed',surveyed,'peak indices',peak,'track RMS mm',rms.map(x=>(x*1000).toFixed(2)))
