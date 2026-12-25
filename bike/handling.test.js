import assert from 'node:assert/strict'
import {bicycleState,pedal,incline} from './dynamics.js'

const {atan,abs,hypot}=Math
function sim(slope=0,hz=60,opts={}){
 const b=bicycleState(),p={x:0,z:0,yaw:0}
 let bumps=0
 const world={height:(x,z)=>-slope*z,free:()=>true,bump(){bumps++},...opts}
 function go(control={},duration=1){
  const n=Math.round(hz*duration)
  for(let j=0;j<n;j++)pedal(p,b,control,world,duration/n)
  return b.speed
 }
 return {p,b,world,go,get bumps(){return bumps}}
}
const gas={gas:true},sprint={gas:true,sprint:true},brake={brake:true}
for(const slope of [0,.055,.081,-.093]){
 const trials=[15,24,30,60,144].map(hz=>{
  const a=sim(slope,hz)
  a.go(gas,7)
  assert(abs(incline(a.p,a.world.height)-atan(slope))<1e-8)
  assert(abs(a.b.distance+a.p.z)<1e-6)
  assert(a.b.speed>0&&a.b.effort>.6&&a.b.crank>10)
  return a
 })
 for(const a of trials)assert(abs(trials[0].b.distance-a.b.distance)<.08)
}
const hill=sim(.05),flat=sim(),down=sim(-.12)
for(const a of [hill,flat,down])a.go(gas,7)
assert(hill.b.speed<flat.b.speed&&flat.b.speed<down.b.speed)
const before=down.go(brake,.7),crank=flat.b.crank
assert(down.go({},2)>before)
flat.go({},2)
const idle=flat.b.crank
assert(idle>crank&&flat.go({},1)>0)
assert(abs(flat.b.crank-idle)<1e-6)
flat.go({hand:true},2)
assert.equal(flat.b.speed,0)
const turbo=sim()
assert(turbo.go(sprint,7)>7.1&&turbo.b.energy<.4)
turbo.go({},5)
assert(turbo.b.energy>.6)
const slide=sim(0,60,{wet:1})
slide.go(gas,3)
assert.equal(slide.go(brake,3),-1.43)
slide.go(gas,3)
assert(slide.b.speed>0)
const l=sim(),r=sim()
l.go({gas:true,turn:1},1)
r.go({gas:true,turn:-1},1)
assert(l.b.lean>0&&r.b.lean<0&&l.p.x<0&&abs(l.p.x+r.p.x)<1e-6)
const hard=sim(0,20,{free:(x,z)=>z>=-10}),d=hard.go(sprint,5)
assert.equal(d,0)
assert(hard.p.z>=-9.445&&hard.p.z< -9.35&&hard.bumps===1)
hard.go(brake,2)
assert(hard.p.z> -8)
hard.go({turn:1},1.5)
hard.go(gas,2)
assert(hypot(hard.p.x,hard.p.z)>0&&hard.b.speed>2)
const pivot=sim()
pivot.go({turn:-1},1)
assert(pivot.p.yaw< -1&&pivot.b.distance===0)
console.log('Bicycle dynamics · climbing, coasting, cadence, sprint, braking, push-off, grip, lean and collisions at 15–144 Hz')
