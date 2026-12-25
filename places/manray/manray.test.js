import assert from 'node:assert/strict'
import * as T from 'three'
import fabric from '../../fabric.json' with {type:'json'}
import {world} from '../../tools/river/map.js'
import {counterControls,visit} from '../../tools/places/counter.js'
import {spawn} from '../../sim.js'
import {pavement} from '../../walkSpace.js'
import {stepOutPlan} from '../space.js'
import {disposeObject} from '../../raceMarks.js'
import {manray as club,manrayLot,buildManray} from './index.js'
import {manrayPrint} from './print.js'
import {F,ballY} from './surface.js'
import {transport} from './sequencer.js'

counterControls()
const {g,scene,data,stores,blocks,mat}=await world({rail:true,bands:true})
g.desktop=true
function geometry(root){
 root.updateMatrixWorld(true)
 root.traverse(o=>{
  if(!o.geometry)return
  assert(o.matrixWorld.elements.every(Number.isFinite),o.name)
  for(const attr of Object.values(o.geometry.attributes))assert(attr.array.every(Number.isFinite),o.name)
  if(o.instanceMatrix)assert(o.instanceMatrix.array.every(Number.isFinite),o.name)
  const image=o.material.uniforms?.poses?.value.image
  if(image)assert(image.data.every(Number.isFinite),o.name)
 })
}
function ray(a,b,m){
 const dir=b.clone().sub(a).normalize()
 return new T.Raycaster(a,dir).intersectObject(m,true)[0]
}
function p(a,h,d){const q=club.world(a,d);return new T.Vector3(q.x,club.y+h,q.z)}
function local(a,h,d){return new T.Vector3(a,h,-d)}
const rows=stores.rows.filter(r=>r[3]===16674)
const others=rows.filter(r=>r[2]!=='40')
const neighbors=structuredClone(others)
const shellSnapshot=JSON.stringify(data.buildings[16674])
manrayLot(data,stores,blocks,g)
manrayLot(data,stores,blocks,g)
assert.equal(rows.filter(r=>r[10]==='custom'&&r[0]==='ManRay').length,1)
assert.deepEqual(others,neighbors)
assert.equal(JSON.stringify(data.buildings[16674]),shellSnapshot)
const facade=buildManray(scene,g,mat)
geometry(facade)
for(const a of [-.43,.43]){
 const direction=ray(p(a,1.61,-8),p(a,1.61,1),facade)
 assert.match(direction.object.name,/tinted glass/)
}
assert.match(ray(p(0,1.68,-6),p(0,3.11,-.42),facade).object.name,/marquee/)
assert(g.collides(club.x,club.z,.31))
const road=g.nearest(club.entrance.x,club.entrance.z,s=>s.road.n===club.street,true)
assert(road&&road.d<12)
const car={}
spawn(car,road)
const out=stepOutPlan(club,s=>pavement(g,car,s.x,s.z))
assert(out&&Math.hypot(out.x-club.entrance.x,out.z-club.entrance.z)<.25)
assert(!g.collides(out.x,out.z,.38))
const noop=()=>{}
manrayPrint({c:document.createElement('canvas').getContext('2d'),box:noop,poly:noop,ring:noop,words:noop,
 haze:noop,beam:noop,glass:noop})

const {v,room,open,close,step,press,camera}=visit(club)
v.sound.enabled=false
room.step(.05,1,0)
assert.equal(v.group.children.length,0,'no interior build on a drive-by')
assert.equal(v.group.visible,false)
room.enter()
step()
geometry(v.group)
const shell=v.group.getObjectByName('ManRay · dance hall, stage and Dominion Lounge')
const uniforms=shell.material.uniforms
// The municipal mesh is lower at the rear. Measure its underside after
// lifting each vertex with the city DEM, just as Cambridgeport does.
const survey=fabric.find(r=>r[1]===16674)
const roof=survey[10].filter(([, ,height])=>height>0).map(([x,z,h])=>g.height(x,z)+h-club.y)
assert(roof.length&&Math.min(...roof)>shell.geometry.boundingBox.max.y+.03,'survey roof must clear the club')

function finishHit(from,to,expected){
 const h=ray(local(...from),local(...to),shell)
 assert(h)
 assert.equal(h.object.geometry.attributes.finishId.getX(h.face.a),expected)
}
finishHit([0,1.61,club.start[1]],[0,2.612,26.873],F.screen)
finishHit([.83,1.61,club.start[1]],[0,ballY,15.36],F.silver)
finishHit([0,1.61,14.4],[0,2.612,26.873],F.screen)
for(const [a,d]of [[0,23.26],[-5.72,9.87],[6.145,19.42],[10.93,7.25],[5.3,6.65],[6.338,4.117],[-3.688,3.761]]){
 assert(!club.free(a,d),'fixture should be solid at '+a+', '+d)
}
assert(club.free(5.31,8.81),'passage to Dominion Lounge')
let walks=0
for(const a of [club.spawn,...club.menu])for(const b of club.menu){
 const route=club.route(a,b)
 assert(route.length)
 let last=club.local(a.x,a.z)
 for(const q of route){
  const to=club.local(q.x,q.z)
  for(let j=0;j<=60;j++){
   const x=last.a+(to.a-last.a)*j/60,d=last.d+(to.d-last.d)*j/60
   assert(club.free(x,d),'blocked on approach to '+b.id)
  }
  const L=Math.hypot(to.a-last.a,to.d-last.d)
  if(L>.01)for(const y of [.16,.91,1.607]){
   const h=ray(local(last.a,y,last.d),local(to.a,y,to.d),shell)
   assert(!h||h.distance>=L-.004,'mesh in route to '+b.id)
  }
  last=to
 }
 walks++
}
// Exercise the actual room transform and per-camera instance filtering.
v.group.position.set(club.x,club.y,club.z)
v.group.rotation.y=club.yaw
v.group.updateMatrixWorld(true)
const menu=()=>v.ui.layer.lastChild.children
const title=()=>v.ui.layer.children[1].children[1].textContent
const tick=t=>{for(let j=0;j<Math.ceil(t*60);j++)step(1/60)}
function inspectCameras(n){
 const positions=new Set()
 for(let i=0;i<n;i++){
  step();press('KeyV');step()
  room.view(camera)
  const people=v.group.children.filter(o=>o.name.includes('guests and staff'))
  const visible=people.reduce((n,o)=>n+o.count,0)
  assert(visible>0&&visible<46,'camera keeps visible guests')
  const bottles=v.group.getObjectByName('ManRay · back bar bottles')
  assert(bottles.count>0&&bottles.count<=bottles.instanceMatrix.count,'camera keeps shelves')
  const at=club.local(camera.position.x,camera.position.z)
  const h=camera.position.y-club.y
  assert(at.a>=-7.4&&at.a<12.74&&at.d>0&&at.d<27.7&&h>.7&&h<4.6)
  const origin=camera.position.clone(),look=camera.getWorldDirection(new T.Vector3())
  const hit=ray(origin,look.add(origin),shell)
  assert(hit&&hit.distance>.44,'camera sightline')
  positions.add(camera.position.toArray().map(x=>x.toFixed(2)).join(','))
 }
 assert.equal(positions.size,n)
}
open('decks')
assert.match(title(),/Crypt/)
inspectCameras(3)
const initial=uniforms.aLight.value.clone()
press('Space');tick(2.26)
assert.match(title(),/Crypt/,'wrong patch must not count')
const match=()=>{
 const buttons=menu()
 for(let i=0;i<4;i++){
  for(let n=0;n<4&&buttons[i].lastChild.textContent.includes('Try');n++)press('Digit'+(i+1))
  assert.match(buttons[i].lastChild.textContent,/Matched/)
 }
 press('Space')
 assert.match(buttons[4].children[1].textContent,/Queued/)
}
match();tick(2.26)
assert.match(title(),/Campus/)
match();tick(2.26)
assert.match(title(),/Heroes/)
assert(!uniforms.aLight.value.equals(initial),'deck changes rig')
match();close()
tick(2.26)
assert.equal(v.stamps,1,'queued last mix lands even after stepping away')
open('decks');assert.match(title(),/landed/)
press('KeyM');press('KeyM')
assert.match(title(),/Free mix/)
press('Digit3');press('Space');tick(2.1);assert.equal(v.stamps,1)
open('dance')
assert(v.group.getObjectByName('Boston • 04').visible)
inspectCameras(2)
press('Space')
const moves=['Left','Spin','Right'],gestures=['KeyA','KeyS','KeyD']
function watch(n){
 let last=''
 const cues=[]
 for(let j=0;j<1200&&!title().includes('Your turn');j++){
  step()
  const id=moves.findIndex(s=>title().endsWith(s))
  if(id!==-1&&menu()[id].lastChild.textContent==='Remember'&&title()!==last)cues.push(id)
  last=title()
 }
 assert.match(title(),/Your turn/)
 assert.equal(cues.length,n)
 return cues
}
const first=watch(3)
press(gestures[(first[0]+1)%3])
assert.match(title(),/again/)
press('KeyR')
for(let n=3;n<=12;n++){
 if(n>3)press('Space')
 const cues=watch(n)
 if(n===3)assert.deepEqual(cues,first)
 for(const i of cues){press(gestures[i]);tick(.14)}
}
assert.equal(v.stamps,2)
assert.match(title(),/Ten rounds complete/)
press('Space')
for(const i of watch(13))press(gestures[i])
assert.equal(v.stamps,2)
assert.equal(v.g.mirrorSet.next,11)
close()
open('dance')
assert.match(menu()[3].children[1].textContent,/Resume/)
press('KeyH')
assert.equal(v.g.mirrorSet.long,true)
assert.equal(v.g.mirrorSet.next,11)
assert.match(title(),/Long set/)
press('Space')
press('KeyH') // cannot change in the middle of a watch
for(const i of watch(10))press(gestures[i])
assert.equal(v.g.mirrorSet.longNext,1)
press('KeyH')
assert.equal(v.g.mirrorSet.long,false)
assert.equal(v.g.mirrorSet.next,11)
press('Space')
for(const i of watch(14))press(gestures[i])
press('KeyN')
assert.equal(v.g.mirrorSet.next,0)
assert.equal(v.g.mirrorSet.longNext,1)
watch(3)
close()
assert(!v.group.getObjectByName('Boston • 04').visible)
open('lounge')
inspectCameras(3)
const recipes=['Black cherry','Violet fizz','Ginger spark']
for(let i=0;i<3;i++){
 menu()[i].click()
 assert.equal(title(),recipes[i])
 const visible=recipes.filter(k=>v.group.getObjectByName('ManRay · '+k).visible)
 assert.deepEqual(visible,[recipes[i]])
}
geometry(v.group)
const count=v.group.children.length
close();room.leave()
const stopped=uniforms.beat.value
room.step(.4)
assert(!v.group.visible&&uniforms.beat.value===stopped)
room.enter();step()
assert.equal(v.group.children.length,count)
room.leave()
disposeObject(v.group)

const updates=[]
let audioStops=0
const sound={enabled:true,time:0}
const clock=transport(sound,{step(...a){updates.push(a)},stop(){audioStops++}})
for(let i=0;i<31;i++){sound.time+=.016;clock.step(.016,.71)}
assert.equal(updates.length,31)
assert.deepEqual(updates.at(-1)[0],['rhythm0','bass0','keys0'])
assert.equal(updates.at(-1)[2],.71)
assert(clock.queue([1,2,1,2]))
assert(!clock.queue([2,2,2,2]))
clock.step(.016,.71)
assert.deepEqual(updates.at(-1)[3],['rhythm1','bass2','keys1'])
const before=updates.length
sound.enabled=false
for(let i=0;i<150;i++)clock.step(.016,.71)
assert.deepEqual(clock.live,[1,2,1,2])
assert.equal(updates.length,before,'muted but still playable')
sound.enabled=true;sound.time+=80;clock.step(.016,.5)
assert.equal(updates.length-before,1,'no catch-up burst after a pause')
assert.deepEqual(updates.at(-1)[0],['rhythm1','bass2','keys1'])
assert.equal(updates.at(-1)[1],clock.beat*.5)
clock.stop()
assert(audioStops>0)
console.log('ManRay · '+walks+' walks, street approach, shell sightlines, 8 activity views, booth, mirror rounds, 3 sodas and mute/resume')
