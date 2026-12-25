import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {canvas,world} from '../river/map.js'
import {course} from '../../course.js'
import {negotiate,commuting,cycleLimit} from '../../surface/riders.js'
import {placeOnPath} from '../../crowd/promenades.js'
import {pavement} from '../traffic/pavement.js'
import {occupation} from '../../crowd/tracks.js'
import {junctions} from '../../signals.js'
import {busNetwork} from '../../traffic/transit.js'
import {addTraffic} from '../../traffic.js'

const {max,abs,round,min,hypot}=Math
const tr={path:course([[0,0],[167,0]]),bikes:true,level:()=>0}
function bike(track=tr,d=24){
 const p={track,d,x:d,z:0,yaw:Math.PI*.5,dx:1,dz:0,dir:1,pace:5,speed:5,seed:3,lane:0,alpha:1,foot:0,
  phase:0,wait:0,grade:0,scale:1,gear:2,motion:1,bank:0,pedal:0,roll:0,steer:0,helmet:true,rang:-8,density:1}
 placeOnPath(p,0,0,{x:0,z:0})
 return p
}
let bells=0
const test={player:{x:30,z:0,yaw:0,v:0},bell(){bells++}}
const a=bike(),b=bike(tr,13)
const dt=.05
const step=(p,list,i)=>{
 negotiate(p,list,test,dt,i*dt)
 placeOnPath(p,dt,i*dt,{x:0,z:0})
}
for(let i=0;i<84;i++){
 step(a,[a,b],i);step(b,[a,b],i)
 assert.ok(a.d-b.d>1.9)
}
assert.ok(bells>=1&&bells<=2)
assert.ok(a.d<28.8&&a.speed<.2&&a.foot>.99&&b.speed<.31)
const sedan={fx:1,fz:0,x:a.x-3.68,z:0,halfWidth:.86,halfLength:2.08,speed:3}
assert.equal(cycleLimit([a],sedan),0)
assert.equal(cycleLimit([a],{...sedan,z:2.485}),Infinity)
assert.equal(cycleLimit([a],{...sedan,deck:{}}),Infinity)
const turn={...sedan,x:a.x-5,speed:4,bus:true,halfLength:5,d:0,path:[]}
assert.equal(cycleLimit([a],turn,(_,t,q)=>{q.x=turn.x+t;q.z=0}),0)
test.player.x=-100
test.signalSpeed=()=>0
for(let i=84;i<132;i++)step(a,[a],i)
assert.equal(a.speed,0)
test.signalSpeed=()=>Infinity
for(let i=132;i<226;i++)step(a,[a],i)
assert.ok(a.speed>=4.99&&a.foot===0&&a.d>34)
assert.ok(occupation(tr,8,0,0)>occupation(tr,8,.96,0))
assert.ok(occupation(tr,8,0,0)>occupation(tr,2,0,0))

// Simultaneous arrivals from perpendicular tracks should both clear.
const cross=[bike(tr,24),bike({...tr,path:course([[28,-28],[28,132]])},24)]
cross[1].seed=7
for(let i=0;i<136;i++){
 for(const p of cross)step(p,cross,i)
 assert.ok(hypot(cross[0].x-cross[1].x,cross[0].z-cross[1].z)>1.039)
}
assert.ok(cross.every(p=>p.d>37))

canvas()
const read=name=>readFileSync(new URL('../../dist/'+name,import.meta.url))
const {scene,g}=await world({bands:true})
const details=JSON.parse(gunzipSync(read('details.bin')))
g.desktop=true
g.weather={hour:17.45}
g.parking=details.parking
g.nearest(-1556,-604,s=>s.road.n==='Massachusetts Avenue').s.road.lobbyLane=true
g.transit=busNetwork(g,JSON.parse(read('bus.json')))
const signal=junctions(g,details.signals).prepare(scene)
const t=g.commuting=commuting(scene,g,gunzipSync(read('riders.bin')))
const map=pavement()
let total=0,n=0
for(const q of t.links.paths){
 total+=q.path.length
 for(let d=.7;d<=q.path.length;d+=1.93){
  const {x,z}=q.path.sample(d)
  if(g.cambridge(x,z)){
   assert.equal(map.surface(x,z),1,q.name+' near '+x+','+z)
   n++
  }
 }
}
assert.ok(total>205000&&n>17000&&t.links.paths.length>500)
assert.ok(t.links.near(-1905,-1035,33).size>=2)
assert.ok([...g.signalControls.values()].find(q=>abs(q.x+2418.9)<.1&&abs(q.z+4819.4)<.1).approaches.some(a=>a.buffer>4))


const traffic=g.traffic=addTraffic(scene,g)
let nearest=Infinity,passing=0,held=0,longest=0
function run(x,z,steps){
 const dt=.074
 Object.assign(g.player,{x:x+700,z:z+700,yaw:-2.65,v:0,slip:0})
 g.onFoot={x,z,yaw:-2.65}
 traffic.reset()
 t.reset()
 for(let i=0;i<steps;i++){
  signal(dt,x,z)
  traffic(x,z,dt)
  t.step(x,z,dt)
  assert.ok(t.visible.length<=38)
  for(const p of t.visible){
   if(p.wait>longest)longest=p.wait
   if(p.range<64&&p.speed>3)passing++
   if(p.foot>.97)held++
   assert.ok(Number.isFinite(p.base+p.bank+p.roll+p.pedal))
   traffic.forEachVisible(c=>{
    if(c.parked||c.deck||p.alpha<.67||c.alpha<.54||hypot(c.x-p.x,c.z-p.z)>14)return
    const dx=p.x-c.x,dz=p.z-c.z
    const dot=abs(c.fx*p.dx+c.fz*p.dz),side=abs(c.fx*p.dz-c.fz*p.dx)
    const u=abs(dx*c.fx+dz*c.fz)-c.halfLength-.817*dot-.213*side
    const v=abs(dz*c.fx-dx*c.fz)-c.halfWidth-.213*dot-.817*side
    const m=abs(dx*p.dx+dz*p.dz)-.817-dot*c.halfLength-side*c.halfWidth
    const n=abs(dz*p.dx-dx*p.dz)-.213-side*c.halfLength-dot*c.halfWidth
    nearest=min(nearest,max(u,v,m,n))
   })
  }
 }
}
run(-2418.9,-4819.4,1700)
run(-1900,-2050,835)
run(-1905,-1035,462)
assert.ok(passing>4600&&held>200)
assert.ok(nearest>-.028,'Vehicle intrudes '+nearest)
assert.ok(longest<36,'Queue blocked for '+longest)
t.step(-1905,-1035,dt,false)
assert.ok(!t.visible.length&&!t.occupied({x:-1905,z:-1035},200))
console.log(t.links.paths.length,'bicycle routes,',round(total),'m,',n,'asphalt positions,',passing,'passing,',held,'foot down, closest',nearest.toFixed(2),'m, longest hold',round(longest),'s')
