import assert from 'node:assert/strict'
import * as T from 'three'
import {walkLinks} from '../footways/index.js'
import {busPaths} from '../footways/byBus.js'
import {angle} from '../../sim.js'
import {trace,follow,pickGate,arrivalView} from './route.js'
import {destinations} from './index.js'
import {footmarks} from './walk.js'
import {venues} from '../../places/index.js'
import {distance,gaze} from '../../walkSpace.js'
import {menu} from '../planner/controls.test.js'
import {tripPlanner} from '../planner/index.js'
import {extensions} from '../lines/routes.js'
import {railwayClock} from '../service.js'
import {railway} from '../../transit/network.js'
import {redPath} from '../red.js'

const {sin,cos}=Math
const net={all:[redPath,...extensions].map(path=>({path,clock:railwayClock(path)}))}
const rail=railway({height:()=>0})
const $=menu(),calls=[]
const ui=tripPlanner(net,rail,{launch:(...a)=>calls.push(a),visitRail:(...a)=>calls.push(a)})
const places=destinations(venues,ui.book)
assert(places.some(p=>p.place==='manray'))
assert.deepEqual(new Set(places.map(p=>p.place)),new Set(walkLinks.map(l=>l.place)))
assert.equal(new Set(places.map(p=>p.name)).size,places.length)
assert(places.find(p=>p.place==='jersey').name.includes('Gate A'))
assert(places.find(p=>p.place==='ross').name.includes('Ross Way'))
let standing
ui.walking(places,(target,leg)=>{standing={target,leg};ui.clear();return true})
const origin=ui.book.lookup.get('knncl')
assert.equal(places.length,new Set(places.map(p=>p.place)).size)
for(const place of places){
 const from=place.stop!==origin?origin.id:'harsq'
 ui.open(from,place)
 assert.equal(ui.preview.walk.place,place.place)
 const last=ui.preview.legs.at(-1)
 assert.equal(last.to.id,place.stop.id)
 assert.equal(ui.preview.walk.metres,pickGate(place,last).metres)
 assert.match($('.tpNote').textContent,/walk from/)
 assert(!$('.tpRide').textContent.includes('undefined'))
 assert.equal(ui.finish(),false)
 ui.open(place.stop.id,place)
 assert.equal(ui.preview.legs.length,0)
 assert.equal($('.tpRide').textContent,'Start walking')
 assert($('.tpPlatform').hidden)
 $('.tpRide').click()
 assert.equal(standing.target.place,place.place)
 assert.equal(standing.leg,undefined)
}
ui.open(origin.id)
const input=$('input')
const search=t=>{input.value=t;input.oninput();input.onkeydown({key:'Enter',preventDefault(){}})}
search('Man ray')
assert.equal(ui.preview.walk.place,'manray')
assert(!$('.tpPlatform').hidden)
$('.tpRide').click()
assert.deepEqual(calls.at(-1),['red','knncl',-1,'cab'])
ui.step({rapid:{path:redPath,cam:'cab',dir:-1,stop:{id:'knncl'},train:{at:{id:'knncl'}}}})
assert(!ui.finish())
ui.step({rapid:{path:redPath,cam:'cab',dir:-1,stop:{id:'cntsq'},train:{at:{id:'cntsq'}}}})
assert(ui.finish())
assert.equal(standing.target.place,'manray')
assert.equal(standing.leg.to.id,'cntsq')
assert.equal(standing.target.links[0].dir,-1)
assert(!ui.finish())
ui.open('harsq',standing.target)
assert.equal(ui.preview.walk.links[0].dir,1)
$('.tpChoice').children[0].click()
search('Copley')
assert.equal(ui.preview.to.id,'coecl')
assert(!ui.preview.walk)
ui.open('sull')
$('.tpChoice').children[1].click()
assert.equal($('.tpList').children.length,places.length)
search('memory')
assert.equal(ui.preview.walk.place,'manray')
assert(ui.preview.changes>=1)
$('.tpSwap').click()
assert.equal(ui.preview.from.id,'cntsq')
assert.equal(ui.preview.to.id,'sull')
assert(!ui.preview.walk)

const scene=new T.Scene()
const marks=footmarks(scene,{height:(x,z)=>.074*x+.108*z})
const toy=trace({points:[{x:0,z:0},{x:0,z:-15},{x:15,z:-15},{x:15,z:-32}],crossings:[]})
assert.equal(toy.directions({x:0,z:-4},0).symbol,'right')
assert.equal(toy.directions({x:5,z:-15},-Math.PI/2).symbol,'left')
assert.equal(toy.directions({x:0,z:-4},Math.PI).action,'Turn around')
assert.equal(toy.directions({x:-6,z:0},0).action,'Return to the path')
let steps=0,signals=0
for(const link of walkLinks){
 const path=trace({points:link.steps,crossings:link.crossings})
 const atStart=path.legs[0].a,atEnd=path.legs.at(-1).b
 assert(Math.abs(path.length-link.metres)<.501)
 assert.equal(path.match(atStart).s,0)
 assert.equal(path.directions(atEnd,0,undefined,true).symbol,'door')
 for(const rate of [12,30,60,144]){
  const speed=rate===30?2.28:5.22
  const assist=follow(path)
  const p={...atStart}
  let crossed=0,s=0,done=false
  const n=Math.ceil(path.length/speed*rate*1.61)+60
  for(let i=0;i<n;i++){
   const action=assist.steer(p,true,false)
   steps++
   if(action.end){done=true;break}
   if(action.message){
    assert(assist.curb,link.place+' '+action.message)
    assert.match(assist.steer(p,true,false).message,/Release/)
    assert(!assist.steer(p,false,false))
    assert(!assist.steer(p,true,true))
    crossed++
    continue
   }
   const d=Math.min(action.distance,speed/rate)
   p.x-=sin(action.heading)*d;p.z-=cos(action.heading)*d
   const progress=path.directions(p,action.heading,s)
   assert(progress.gap<.137,link.place)
   assert(progress.s>=s-.019)
   s=progress.s
   if(i%53===0&&rate===30){
    marks.show(path,progress)
    const geom=marks.mesh.geometry
    assert(geom.drawRange.count<=geom.attributes.position.count)
    assert(geom.attributes.position.array.every(Number.isFinite))
   }
  }
  assert(done&&distance(p,atEnd)<.075,link.place+' at '+rate)
  assert.equal(crossed,link.crossings.length,link.place+' at '+rate)
  signals+=crossed
  assert(!assist.steer(atStart,false,true))
 }
 marks.show(path,path.directions(atEnd,gaze(atEnd,atStart),undefined,true))
 assert(!marks.mesh.visible)
}
assert.equal(scene.children.length,1)
console.log('T to door · '+places.length+' venues, '+walkLinks.length+' approaches, '+signals+' curb pauses, '+steps+' guided frames at 12–144 Hz')

// The sidewalk interaction point may be behind the walker. Follow the
// final stretch to the actual door, even at a diagonal or side entrance.
let approaches=0
for(const l of [...walkLinks,...busPaths]){
 const v=venues.find(q=>q.id===l.place)||{id:'pub'}
 const face=arrivalView(v),last=l.steps.at(-1)
 assert(Number.isFinite(face.x+face.z+face.pitch))
 assert(distance(face,last)>.8,l.place+' face outside the camera')
 const bearing=gaze(last,face)
 if(['manray','sojuba','phoenix','tasty','spice','tennis'].includes(l.place))
  assert(Math.abs(angle(v.yaw-bearing))<.09,l.place+' front elevation')
 if(l.place==='manray'){
  const end=v.local(last.x,last.z)
  assert(Math.abs(end.a)<.3&&end.d< -3&&end.d> -3.42,'keep marquee and both doors in view')
 }
 const path=trace({points:l.steps,crossings:l.crossings})
 for(const hz of [7,12,30,60,144])for(const speed of [2.28,5.22]){
  const p=path.sample(Math.max(0,path.length-5.5)),auto=follow(path,face)
  const dt=1/hz
  let yaw=p.yaw,arrival
  for(let tick=0;tick<5*hz;tick++){
   const m=auto.steer(p,true,false)
   if(m.message){auto.steer(p,false,false);continue}
   const pan=angle((m.view??m.heading)-yaw)*(1-Math.exp(-dt*7.27))
   yaw=angle(yaw+Math.max(-4.11*dt,Math.min(4.11*dt,pan)))
   const step=Math.min(m.distance||0,(m.speed??speed)*dt,speed*dt)
   p.x-=sin(m.heading)*step;p.z-=cos(m.heading)*step
   if(m.end){
    assert.equal(m.pitch,face.pitch)
    if(!arrival){
     assert(Math.abs(angle(yaw-bearing))<.44,l.place+' view on arrival at '+hz)
     arrival=tick
    }
    if(tick>=arrival+.48*hz)break
   }
  }
  assert(arrival&&distance(p,last)<.075)
  assert(Math.abs(angle(yaw-bearing))<.062,l.place+' settled view')
  assert(!auto.steer(p,false,false))
  assert(!auto.steer(p,true,true))
  approaches++
 }
}
console.log('Street arrivals · '+approaches+' approach angles checked at a walk and a run')
