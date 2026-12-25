import assert from 'node:assert/strict'
import {world} from '../../tools/river/map.js'
import {counterControls,visit} from '../../tools/places/counter.js'
import {businessDistricts} from '../../shops/districts.js'
import {cutShops} from '../../shops/recess.js'
import {host} from '../entry.js'
import {stepOutPlan} from '../space.js'
import {doorstep} from '../kerb.js'
import {pavement} from '../../walkSpace.js'
import {spawn} from '../../sim.js'
import {disposeObject} from '../../raceMarks.js'
import {sojuba as q,buildSojuba,sojubaLot} from './index.js'
import {doorX,landing,rise,tread,steps} from './plan.js'
import {pouring,goal} from './pour.js'

counterControls()
const {g,data,blocks,stores,scene,mat}=await world({rail:true,bands:true})
g.desktop=true
sojubaLot(data,stores,blocks,g)
const row=host(blocks,58820)
const fronts=businessDistricts(data,stores,blocks,g)
const next=fronts.find(s=>s.name==='Guitar Center'&&s.id===58820)
cutShops(blocks.find(b=>b.rows.includes(row)))
assert(g.sojuba&&row.cutGeo)
assert(row.outlets[0].pierced>=3)
assert(next.pierced>0&&next.cut>0)
assert(fronts.find(s=>s.name===q.name).opt.fixedSite)
function valid(root){
 root.updateMatrixWorld(true)
 root.traverse(o=>{
  if(!o.geometry)return
  assert(o.matrixWorld.elements.every(Number.isFinite),o.name)
  for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite),o.name)
  if(o.instanceMatrix)assert(o.instanceMatrix.array.every(Number.isFinite),o.name)
  const tex=o.material.uniforms?.poses?.value.image
  if(tex)assert(tex.data.every(Number.isFinite),o.name)
 })
}
valid(buildSojuba(scene,g,mat))
const car={}
spawn(car,g.nearest(q.entrance.x,q.entrance.z,s=>s.road.n===q.street,true))
const at=doorstep(g,car,q)
assert(at?.score>1.6)
const exit=stepOutPlan(q,p=>pavement(g,car,p.x,p.z))
assert(exit)
for(let i=0;i<=steps;i++){
 const d=i? -landing-tread*(i-.5):-landing+.13
 assert(Math.abs(q.threshold(doorX,d)+i*rise)<1e-6)
 const p=q.world(doorX,d)
 assert(pavement(g,car,p.x,p.z))
}
const predict=s=>s.glass+s.falling+s.flow*.031*s.rate*(1.061-s.used*.154)
const rates=[15,24,30,60,120,144]
for(const hz of rates){
 const {s,down,up,step,advance}=pouring()
 for(let i=0;i<3;i++){
  down()
  for(let k=0;k<4*hz&&predict(s)<s.target;k++)step(1/hz)
  up();step(1)
  assert(s.points>=88)
  assert(Math.abs(s.glass-s.used)<.000001)
  assert.equal(s.state,i===2?'done':'score')
  if(i<2)advance()
 }
 assert(s.total>=goal)
 advance();down();step(5)
 assert(s.spill>0&&s.points===0&&s.state==='score')
}
const {open,press,room,close,v,step,camera}=visit(q)
const poses=()=>[...camera.position.toArray(),...camera.quaternion.toArray()]
let tones=0,photos=0
v.g.takePostcard=()=>photos++
v.sound.tone=(freq,vol,span,wait=0)=>{
 assert([freq,vol,span,wait].every(Number.isFinite))
 assert(freq>0&&span>0&&wait<1)
 tones++
}
const tap=open('pour')
press('Space');step(.42)
assert(tap.state.held)
tap.reset();step(1)
assert(!tap.state.held&&tap.state.state==='score')
press('KeyR')
for(const key of ['Space','Digit1','KeyE']){
 const s=tap.state
 press(key)
 for(let i=0;i<240&&predict(s)<s.target;i++)step()
 tap.release(key);step(1)
 if(s.index<2)press('Enter'),tap.release('Enter')
}
assert.equal(tap.state.total,300)
assert.equal(v.stamps,1)
const n=v.group.children.length
for(let i=1;i<=4;i++){
 const meal=open('wings')
 press('Digit'+i);step(.69)
 assert.equal(meal.mode,'served')
 valid(v.group)
 const first=poses()
 press('KeyV');step()
 assert.notDeepEqual(first,poses())
 press('Space')
 assert.equal(meal.mode,'finished')
 close()
 assert.equal(v.group.children.length,n)
}
const neon=open('neon')
for(const key of ['Digit1','Digit2','Digit3']){press(key);step()}
assert.deepEqual(neon.settings,{expression:1,frame:1,index:1})
press('KeyK')
assert.equal(photos,1)
press('Digit1');press('KeyV');step()
valid(v.group)
close()
const rows=v.group.children.length
open('neon');close()
assert.equal(v.group.children.length,rows)
assert(tones>0,'glasses and dishes')
const count=tones
v.sound.enabled=false;step(.308);step(.5)
assert.equal(tones,count)
v.sound.enabled=true;v.current=false;room.step(1,33,3)
assert.equal(tones,count)
v.current=true;room.step(.05,1940,3)
assert(tones-count<24)
room.dispose()
disposeObject(v.group)
console.log('SOJUba · Boylston street and window clearance, four mains, 6 pour rates, 300 points, three portrait angles, mute and re-entry')
