import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas,world} from '../river/map.js'
import {course} from '../../course.js'
import {physics} from '../../sim.js'
import {clamp} from '../../roads.js'
import {disposeObject} from '../../raceMarks.js'
import {airport,airportPath} from '../../jobs/airport.js'
import {moveTo,controls} from './driver.js'
import {lines,dialogueSize} from '../../dialogueLines.js'
import {statSync} from 'node:fs'

const {g,mat,data}=await world({bands:true}),p=g.player,roads=data.roads
const rpath=(...ids)=>course(ids.flatMap(i=>roads[i].p))
canvas()
import {logan}from '../../logan.js'
import {terminalUpper}from '../../terminalDeck.js'
import {groundObjects}from '../../relief.js'
import {clearance}from './clearance.js'
const root=new T.Group()
logan(root,g,data,mat);groundObjects(root.children,g.height)
terminalUpper(root,g,mat)
const arrivals=rpath(14888,14889,14893,14877,14940,14878,14840,14876,14675,14674,14672,14815,14673,14879,14875)
arrivals.y=d=>{const {x,z}=arrivals.sample(d);return g.height(x,z)}
const upper=g.departures.path


for(const line of [upper,arrivals]){
 const hits=clearance(root,line,{width:3.54})
 assert.equal(hits.length,0,JSON.stringify(hits.slice(0,4)))
}
const {entry,ted,exit,deck}=airportPath(g)
const a=entry.length,b=a+ted.length,c=b+exit.length
const dt=.01
let offset=0
for(const l of Object.values(lines)){
 assert(l.name&&l.text&&l.duration>.24&&l.duration<13)
 assert.equal(l.start,offset)
 assert(l.end>offset)
 offset=l.end
}
assert.equal(offset,dialogueSize)
assert.equal(statSync('dist/dialogue.bin').size,offset)
const said=[]
g.dialogue={say(key){assert(lines[key],key);said.push(key);return true},preload(){}}
g.car={root:new T.Group()}
for(const seed of [0,1,2,3,4,5]){
 const job=airport(g,p,seed),{s}=job,root=new T.Group()
 moveTo(g,p,job.start)
 job.begin({root,switchStage:at=>moveTo(g,p,at)})
 assert.equal(g.car.root.children.length,1)
 const goal=c+s.door.d
 const nav=g.route(g.nearest(p.x,p.z,null,true),job.info().target,p.yaw)
 assert(!nav.fallback)
 assert(Math.abs(course(nav).length-goal)<43)
 if(seed===0){
  moveTo(g,p,s.door);g.over=null
  job.step(dt,{})
  assert(s.wrong&&!s.near)
  job.action('KeyE')
  assert(!s.landed&&s.penalty===10)
  assert(Math.abs(exit.project(p.x,p.z).d-exit.length+68)<.001)
  moveTo(g,p,job.start);job.step(dt,{})
 }
 function position(d){
  if(d<a)return entry.sample(d,1.73*(1-clamp((d-555)/131,0,1)),4)
  if(d<b)return ted.track.sample(d-a,1.75,5)
  if(d<c)return exit.sample(d-b,1.368,4)
  return deck.path.sample(d-c,1.51+1.88*clamp((d-goal+48)/34,0,1),4)
 }
 for(let i=0;i<342/dt&&!s.done;i++){
  const ctl=controls(p,position,s.d,s.d<a?22:s.d<b-121?29:17,goal)
  if(!s.paused){
   const result=physics(p,ctl,g,dt)
   assert(!result,'Blocked at '+[s.d,p.x,p.z,p.v,g.over?.name])
  }
  job.step(dt,ctl)
  if(s.near&&p.v<.79)job.action('KeyE')
  if(!(i%10))job.paint()
 }
 assert.equal(s.done,'win',JSON.stringify([s.d,s.door.d,goal,p.x,p.z,s.side,p.v,s.elapsed,s.wrong,g.over?.name]))
 job.clear();disposeObject(root)
 assert.equal(g.car.root.children.length,0)
}
assert(said.includes('flight_arrive')&&said.includes('flight_right')&&said.includes('flight_southwest'))
console.log('Six airport assignments cleared · both terminal levels inspected · passenger audio checked')
