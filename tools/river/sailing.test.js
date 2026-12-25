import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {graph} from '../../roads.js'
import {riverLots,riverDecks} from '../../decks.js'
import {elevation} from '../../relief.js'
import {landings,memorialBank} from '../../wharves.js'
import {fleet} from '../../fleet.js'
const read=s=>readFileSync(new URL('../../dist/'+s,import.meta.url))
const data=JSON.parse(read('city.json')),grid=read('relief.bin')
const dem=grid.buffer.slice(grid.byteOffset,grid.byteOffset+grid.length)
riverLots(data,dem)
const g=graph(data)
g.height=elevation(dem)
memorialBank(g)
const {abs}=Math
const scene=new T.Scene(),p=g.player={}
riverDecks(g);landings(g)
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({
 measureText:s=>({width:String(s).length*35}),createLinearGradient:()=>({addColorStop(){}}),
 createRadialGradient:()=>({addColorStop(){}})
},{get:(o,k)=>o[k]||(()=>{})})})}

fleet(scene,g)

import {sailing,pointOfSail} from '../../sailing.js'
import {basin,raceCourse,raceState,progressRace} from '../../waterPhysics.js'
const r=raceCourse({x:0,z:0},[[7,0,'Bow'],[13,0,'Island']],2)
const state=raceState(r,8)
for(const [x,z,checkpoint] of [[3,4,0],[10,4,0],[10,0,0],[4,0,1],[9,0,1],[14,0,2]]){
 progressRace(state,{x,z},.19)
 assert.equal(state.checkpoint,checkpoint)
}
assert.equal(state.done,'win')
assert.equal(pointOfSail(.31),'In irons')
const names=[]
for(const id of ['cbi','mit']){
 g.weather={condition:'clear'}
 // A beam reach should feel fast from the first tack in free sail too.
 // Exercise the real wind, sheet and helm without the course boundary.
 const reach=(fps,hike=false)=>{
  const run=sailing(g,id,false),q={}
  run.launch(q);run.s.cruise=true
  assert(q.v>2.3)
  q.yaw=run.s.wind.direction-Math.PI/2
  run.s.lastSign=1
  for(let i=0;i<8*fps;i++){
   run.step(q,{turn:0,gas:hike},1/fps)
   if(i===2*fps-1)assert(q.v>3.9,'Slow launch '+id)
  }
  const top=q.v
  for(let i=0;i<2*fps;i++)run.step(q,{turn:0,brake:true},1/fps)
  assert(q.v<.7&&run.s.cruise&&!run.s.done)
  return top
 }
 const plain=reach(60)
 assert(plain>5&&reach(60,true)>plain*1.12)
 for(const fps of [24,30,120])assert(Math.abs(reach(fps)-plain)<.05)
 const sim=sailing(g,id),s=sim.s
 sim.launch(p)
 const test=basin(g,s.berth.boat)
 assert(!test(p.x,p.z,p.yaw))
 const {x,z}=s.berth.gate
 assert(test(x,z,p.yaw))
 assert.equal(test(0,0,0),'Shore')
 for(const b of g.bridges.slice(0,2)){
  const [X,Z]=b.point((b.a+b.b)/2)
  assert.equal(test(X,Z,0),'Bridge')
 }
 sim.step(p,{turn:0},.02)
 const trim=s.trim
 for(let i=0;i<15;i++)sim.sheet(trim>.739?-1:1)
 sim.step(p,{turn:0},.02)
 assert(!s.auto&&abs(s.trim-trim)>.48&&s.power<.47)
 sim.step(p,{hand:true,turn:0},.1)
 assert(s.power<.047)
 s.cruise=true
 for(let i=0;i<380;i++)sim.step(p,{hand:true,turn:0},1)
 assert(!s.done&&s.checkpoint===0&&sim.info().elapsed)
 s.cruise=false;sim.step(p,{turn:0},.017)
 assert.equal(s.done,'loss')
 // Use the actual A/D cues, with a delayed response and key-up time.
 // Include a first attempt without the optional hike or manual trim.
 const times=[]
 for(const wind of ['clear','rain','fog','storm']){
  g.weather={condition:wind}
  for(const period of [.162,.209,.283,.356,.45]){
   const run=sailing(g,id),a=run.s
   run.launch(p)
   let turn=0,time=0,tacks=0,board
   for(let i=0;i<2e4&&!a.done;i++){
    if(a.elapsed>=time){
     time=a.elapsed+period
     const v=a.advice.delta
     turn=abs(v)>.091?Math.sign(v):0
     if(a.board!==board&&a.board)tacks++
     board=a.board
    }
    run.step(p,{turn,gas:period>.23},1/46)
   }
   assert.equal(a.done,'win',[id,wind,period,a.checkpoint])
   assert.equal(a.times.length,6)
   assert(run.info().score>1000)
   assert(a.remaining>6)
   if(id==='mit')assert(tacks>0)
   times.push(Math.round(a.elapsed))
  }
 }
 assert(Math.max(...times)<(id==='cbi'?183:225),'Slow course '+id)
 names.push(id+' '+Math.min(...times)+'–'+Math.max(...times)+'s')
}
console.log('Sailed 40 complete regattas · '+names.join(' · '))
