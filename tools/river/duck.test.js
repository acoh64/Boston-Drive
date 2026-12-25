import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas,world} from './map.js'
import {duckStop} from '../../duck.js'
import {fleet} from '../../fleet.js'
import {duckRun,duckHull} from '../../duckRoute.js'
import {haul,angle} from '../../sim.js'
import {slipway} from '../../slipway.js'
import {scienceMuseum} from '../../scienceMuseum.js'
import {truckCamera,clearance} from '../../truckCamera.js'
import {craigie,launchAxis} from '../../northPoint.js'
const {scene,g,mat}=await world()
canvas()
fleet(scene,g)
slipway(scene,g,mat)
scienceMuseum(scene,g,mat)
const parked=duckStop(scene,g),p=g.player,{gate}=g.north
const {abs,min,max}=Math
parked(gate.x,gate.z)
assert(!g.collides(gate.x,gate.z,.282,null))
const [x,z]=craigie.point(-75.9,19.123)
assert.ok(g.collides(x,z,.282,null))
const boat=g.north.fetch()
assert(!g.collides(x,z,.282,null))
assert.equal(boat.wheels.length,6)
assert.ok(boat.load>22&&boat.load<=36)
const wall=duckHull(g)
assert(wall(...craigie.point(6.3,73),2.54))
assert(wall(...g.bridges[0].point(-70.82,0),3.04))
assert(!wall(...g.bridges[0].point(-31,0),3.04))
function trial(pace,dt){
 const sim=duckRun(g),{s}=sim,{path}=s.race
 sim.launch(p)
 const maxTime=Math.ceil(400/dt)
 let wet=0,changes=0
 for(let i=0;i<maxTime&&!s.done;i++){
  const a=s.advice
  const y=angle(a.delta-p.yawSpeed*(s.water?.298:.13))
  const turn=min(1,max(-1,y*(s.water?3.89:4.9)))
  const at=path.project(p.x,p.z),d=at.d
  const curve=max(...[10,18,24,35].map(t=>abs(angle(path.sample(d+t,0,9).yaw-at.yaw))*Math.exp(-t*.017)))
  const speed=pace*(s.water?curve>.24||a.d<11&&a.q.name==='Hard right ahead'?4.4:8.31:curve>.457?7.3:curve>.242?9.5:17.5)
  if(a.quack){assert.equal(sim.quack(),true);assert.equal(sim.quack(),undefined)}
  const water=s.water
  sim.step(p,{turn,gas:p.v<speed,brake:p.v>speed+1.24,hand:false},dt)
  if(water!==s.water)changes++
  assert.ok(abs(s.wet-wet)<.047)
  wet=s.wet
  assert.ok(at.distance<6)
 }
 assert.equal(changes,1)
 assert.equal(s.done,'win')
 assert.equal(s.collisions,0)
 assert.equal(s.cheers.size,8)
 assert.equal(s.checkpoint,24)
 assert.ok(sim.info().score>2500)
}
for(const pace of [.85,1,1.18,1.32])trial(pace,pace>1?.0075:.01)
const sim=duckRun(g),{s}=sim,{race}=s
sim.launch(p)
sim.recover(p)
assert.equal(s.checkpoint,0)
assert.equal(s.limit,341)
s.cruise=true;g.aboard={s}
const cam=new T.PerspectiveCamera(48,1.81,.04,1744)
for(const [d,n] of [[race.waterAt-22.644,907],[race.gates[14].station+10,3103],[race.gates[21].station+9,2152]]){
 sim.recover(p,d)
 for(let j=0;j<n;j++){
  sim.step(p,{gas:true,turn:0},.01)
  truckCamera(cam,g,p,boat,0,p.yaw,0,0,s.wet,clearance(g,p,p.yaw))
  if(d<race.waterAt+1&&launchAxis.dist(cam.position.x,cam.position.z)>27)assert.ok(cam.position.y<3.68)
  if(abs(craigie.side(cam.position.x,cam.position.z))<31)assert.ok(cam.position.y<3.83)
 }
 assert.equal(s.collisions,0)
 assert.equal(s.water,true)
 assert.equal(s.checkpoint,0)
}
for(const off of [0,1.67,-1.67]){
 sim.recover(p,race.waterAt+32)
 const [x,z]=launchAxis.point(32,off)
 Object.assign(p,{x,z,yaw:Math.atan2(launchAxis.u,launchAxis.v)})
 for(let i=0;i<976;i++)sim.step(p,{gas:true,turn:0},.01)
 assert(!s.water&&!s.wet&&launchAxis.dist(p.x,p.z)<-15)
 assert.equal(s.collisions,0)
}
g.north.returnBoat()
haul(p,null)
assert.ok(!p.halfLength&&!p.truck&&!p.mass)
assert.ok(g.collides(x,z,.5,null))
console.log('Duck Boat passed • 4 full tours, 8 quack bonuses, 3 straight runs and 3 reverse-direction landings')
