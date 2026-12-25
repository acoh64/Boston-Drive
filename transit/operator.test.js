import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas,world} from '../tools/river/map.js'
import {menu} from '../rapid/planner/controls.test.js'
import {rapidTransit,rapidTour} from '../rapid/index.js'
import {extensions} from '../rapid/lines/routes.js'
import {cue} from '../rapid/shift.js'
import {railway} from './network.js'
import {greenShift,boardingSeconds} from './operator.js'
import {operatorMessage} from './stationArt.js'
import {greenTour,readRailLink,railLink,platformView,rideFrame} from './tour.js'
import {cabAngle,operatorEye} from './formation.js'
import {cabin} from './carriage.js'
import {trolleyPA} from './sound.js'
import {carHorn,engineActive,roadControls} from './roadControls.js'

canvas()
const {g}=await world({bands:true,rail:true})
g.desktop=true
const rail=g.rail=railway(g),keys=new Set()
let shifts=0,served=0
assert.deepEqual(readRailLink('#green=spmnl/e/drive'),['spmnl',1,true,'E','drive',0])
assert.deepEqual(readRailLink('#green=boyls/B/in/drive'),['boyls',-1,true,'B','drive',0])
assert(!readRailLink('#green=spmnl/e/drive-left'))
const controls=key=>key==='Space'?key:'Key'+key

// Use actual grades, not a flat track. Even a short burst of power at an
// uphill stop must be enough to get a sensible cue for the next action.
for(const {id,lines} of rail.locations.values())for(const route of lines)for(const dir of [-1,1]){
 const v=platformView(rail,id,dir,route.line)
 v.rail.angle=cabAngle
 for(const reaction of [.2,.75,1]){
  keys.clear()
  const {game,side}=greenShift(rail,v.rail,keys)
  const s=game.state
  const lead=game.dispatch(0,[],rail.clock)
  assert.equal(lead.dir,side)
  assert.equal(lead.stop,id)
  assert.equal(lead.opening,1)
  assert.notEqual(lead.seven,1)
  assert(rideFrame(v,lead))
  for(let i=0;i<900/reaction&&s.phase!=='complete';i++){
   const key=cue(game)[0]
   if(key==='E')game.action()
   keys.clear()
   if(key)keys.add(controls(key))
   game.step(keys,reaction)
   if(s.phase!=='driving')assert.equal(s.speed,0)
  }
  assert.equal(s.phase,'complete',route.line+' '+id+' '+dir+' reaction '+reaction)
  assert.equal(s.overruns,0)
  assert(s.stops>=1&&s.stops<=3)
  assert.equal(s.received.length,s.stops)
  assert(s.score>s.stops*700&&s.score<=s.stops*1000)
  assert.equal(s.score,s.received.reduce((sum,r)=>sum+r.points,0))
  assert(rideFrame(v,game.dispatch(0,[],rail.clock)))
  shifts++
  served+=s.stops
 }
}
assert.equal(shifts,372)

// Operate a real cab through the same scene switch used when crossing
// a tunnel portal. Keep the passenger car on its independent camera.
function instruments(){
 const v=platformView(rail,'spmnl',1,'E'),watch=rail.watch=v.rail
 const {game,number}=greenShift(rail,watch,keys)
 Object.assign(watch,{game,number,ride:true,angle:cabAngle,window:1,next:game.dest()})
 const street=new T.Group(),tunnel=new T.Scene(),draw=cabin(g,street,tunnel)
 const tick=(dt=0,below=false)=>{
  const t=rail.advance(dt,v.x,v.z).find(t=>t.manual)
  assert(rideFrame(v,t));draw(watch,below)
  return t
 }
 keys.clear()
 tick()
 const cab=street.getObjectByName('Breda · Type 8 operating cab')
 assert(cab)
 const mesh=id=>cab.getObjectByName('Breda · '+id)
 const lever=mesh('master controller'),needle=mesh('speedometer'),air=mesh('brake pressure')
 const monitor=mesh('train monitor').material.map,initial=monitor.version
 const weather=mesh('rain on the windscreen'),blade=mesh('windshield wiper')
 const {dim,doors}=lever.material.uniforms
 const camera=new T.PerspectiveCamera(v.fov,16/9,.12,1350)
 camera.position.set(v.x,v.altitude,v.z)
 camera.rotation.set(v.pitch,v.yaw,0,'YXZ')
 camera.updateMatrixWorld();cab.updateMatrixWorld()
 const eye=cab.worldToLocal(camera.position.clone())
 assert(eye.distanceTo(new T.Vector3(operatorEye.x,operatorEye.y,operatorEye.z))<.0001)
 const ray=new T.Raycaster()
 for(const x of [-.07,0,.07])for(const y of [0,.25]){
  ray.setFromCamera({x,y},camera)
  assert(!ray.intersectObject(cab,true).some(hit=>hit.object!==weather),'Blocked forward view')
 }
 let triangles=0,draws=0
 cab.traverse(o=>{
  if(!o.isMesh)return
  assert(o.geometry.attributes.position.array.every(Number.isFinite))
  triangles+=o.geometry.index.count/3;draws++
 })
 assert(triangles<8500&&draws<=10)
 assert.equal(doors.value,1)
 assert.equal(weather.visible,false)
 tick()
 assert.equal(monitor.version,initial)
 const still=needle.rotation.z
 game.action();tick(2.51)
 keys.add('KeyW');tick(6.24)
 assert(needle.rotation.z<still&&lever.rotation.z<0)
 assert.equal(doors.value,0)
 assert(monitor.version>initial)
 const release=air.rotation.z
 keys.clear();keys.add('KeyS')
 tick(.414)
 assert(air.rotation.z<release&&lever.rotation.z>0)
 keys.clear()
 const old=g.weather
 g.weather={wet:.93}
 const parked=blade.rotation.x
 for(let i=0;i<5;i++){
  tick(.12)
  if(blade.rotation.x!==parked)break
 }
 assert(weather.visible&&blade.rotation.x!==parked)
 tick(.1,true)
 assert.equal(cab.parent,tunnel)
 assert(!weather.visible&&blade.rotation.x===parked&&dim.value===1)
 g.weather=old
 watch.angle=2;tick()
 assert(!cab.parent&&street.getObjectByName('Type 8 · passenger car'))
 watch.angle=cabAngle;tick()
 assert(cab.parent===street&&!street.getObjectByName('Type 8 · passenger car'))
 draw(null,false)
 assert(!cab.parent)
 console.log('Green cab · '+triangles+' triangles, '+draws+' batches, clear sightlines, lever, dials, monitor, wipers and portals')
}
instruments()

function roadSound(){
 const heard=[]
 const g={operating:false,manners:{horn:()=>heard.push('meter')}}
 const audio={enabled:false,horn:()=>heard.push('horn')}
 const traffic={honk:()=>heard.push('driver')},walkers={horn:()=>heard.push('walker')}
 const keys=new Set(['KeyW','Space','ArrowLeft'])
 const held=key=>keys.has(key),controls={}
 roadControls(null,controls,held)
 assert.deepEqual(controls,{gas:true,brake:false,hand:true,turn:1})
 assert(engineActive(null)&&engineActive(null,{engine:true})&&!engineActive(null,{engine:false}))
 for(const view of [{rail:{}},{rail:{game:{}}},{rapid:{}},{rapid:{game:{}}},{greenShot:'copley'}]){
  assert(!engineActive(view))
  roadControls(view,controls,held)
  assert.deepEqual(controls,{gas:false,brake:false,hand:false,turn:0})
  assert(keys.has('KeyW')&&keys.has('Space'))
  for(const enabled of [true,false]){
   audio.enabled=enabled
   carHorn(view,audio,g,walkers,traffic)
  }
 }
 assert.deepEqual(heard,[])
 assert(!g.operating)
 carHorn(null,audio,g,walkers,traffic)
 assert(g.operating)
 assert.deepEqual(heard.splice(0),['meter','walker','driver'])
 audio.enabled=true
 carHorn(null,audio,g,walkers,traffic)
 assert.deepEqual(heard,['meter','horn','walker','driver'])
}
roadSound()

// No audio device. Simulate the existing PA cooldown and take power
// immediately after boarding, including a same-line restart.
function announcements(){
 let now=0,next=0
 const spoken=[],pa=trolleyPA({
  play(id){if(now>=next){spoken.push(id);next=now+2.9}},
  cancel(){next=0}
 })
 for(let i=0;i<2;i++){
  const watch=platformView(rail,'spmnl',1,'E').rail
  const {game}=greenShift(rail,watch,new Set())
  const tick=dt=>{
   now+=dt
   pa.step(game.dispatch(dt,[],now),game,now)
  }
  tick(0);game.action();tick(.1);tick(.2);tick(.2)
 }
 assert.deepEqual(spoken,['head6','standclear','head6','standclear'])
 pa.reset()
}
announcements()

// Drive via the same platform picker, key handling, shared operator panel
// and results buttons used in the browser, through both ends of the subway.
g.rapid=rapidTransit(g,extensions)
const $=menu(true),buttons=['KeyE','KeyC','KeyR','retry','Enter'].map(code=>{
 const b=document.createElement('button')
 b.dataset.rail=code
 return b
})
document.querySelectorAll=selector=>selector==='[data-rail]'?buttons:[]
document.getElementById('railBoard').after=b=>document.getElementById('railBar').append(b)
const click=key=>buttons.find(b=>b.dataset.rail===key).onclick({detail:0})
let view,dialog,message
const noop=()=>{},getView=()=>view,toast=text=>message=text
const show=id=>{dialog=id;keys.clear()}
function visit(id,dir,ride,line,angle,side){
 show()
 view=platformView(rail,id,dir,line)
 rail.watch=view.rail
 rail.advance(0,view.x,view.z)
 if(ride)tour.board(angle,side)
 tour.step()
 return true
}
const tour=greenTour(g,show,getView,visit,()=>view=null,noop,noop,noop,keys,toast)
rapidTour(g,{getView,setView:v=>view=v,show,reset:noop,green:tour.open,transfer:visit,toast})
const handle=code=>tour.handle({code})
const signs=new Set(),crossings=new Set()
const advance=dt=>{
 rail.advance(dt,view.x,view.z)
 tour.step()
 const t=rail.trains.find(t=>t.manual)
 assert.equal(t.number,view.rail.number)
 assert.equal(rail.trains.filter(o=>o.manual).length,1)
 assert(!rail.trains.some(o=>o!==t&&o.path===t.path&&o.direction===t.direction))
 for(const visit of t.route.service.visits){
  const sign=operatorMessage(rail,t.route,visit)
  if(sign){
   signs.add(sign)
   assert.equal(visit.dir,t.dir)
   assert.equal(visit.id,t.stop||view.rail.game.dest().id)
  }
 }
 if(t.route.median)for(const [d] of t.route.crossings){
  if(Math.abs(t.d-d)>1.3)continue
  const q=t.route.sample(d,-15)
  assert(rail.limit({x:q.x,z:q.z,fx:-q.dz,fz:q.dx,speed:7.5})<7)
  assert.equal(rail.limit({x:q.x,z:q.z,fx:q.dx,fz:q.dz,speed:6}),Infinity)
  crossings.add(t.route.line+d)
 }
 if(t.opening>0)assert.equal(t.speed,0)
 for(const k of ['x','z','altitude','pitch','yaw'])assert(Number.isFinite(view[k]))
 return t
}
visit('spmnl',1,false,'E')
assert.equal($('#railDrive').hidden,false)
$('#railDrive').click()
assert.equal(railLink(view.rail),'green=spmnl/e/drive')
assert.equal($('#sTitle').textContent,'Lechmere')
assert.equal(view.rail.angle,cabAngle)
assert(!handle('KeyF'))
assert(handle('KeyH'))
click('KeyC')
assert.equal(view.rail.angle,1)
handle('KeyC')
handle('KeyC')
handle('KeyX')
assert.equal(view.rail.window,-1)
assert.equal(view.rail.angle,3)
handle('KeyC')
assert.equal(view.rail.angle,cabAngle)
assert(handle('KeyJ'))
assert.equal(view.rail.game.state.phase,'ready')
click('KeyE')
handle('ArrowUp')
assert.equal(advance(1).speed,0)
advance(1.5)
assert(advance(.3).speed>0)
handle('KeyE')
assert.match(message,/Stop within/)
advance(110)
assert.equal(view.rail.game.state.phase,'recovery')
assert.equal(view.rail.game.state.penalty,190)
assert(Math.abs(view.rail.game.limits().distance-123)<1e-6)
assert.equal(advance(.7).speed,0)
handle('KeyE')
assert.equal(advance(.8).opening,0)
assert.equal(view.rail.game.state.phase,'driving')
assert(advance(.6).speed>0)
click('retry')
assert.equal(view.rail.game.state.phase,'ready')
assert.equal(view.rail.game.state.penalty,0)
const runs=[
 ['spmnl/e','lech','esomr','gilmn'],
 ['spmnl/e/in','north','haecl','gover'],
 ['kencl/b','bland','buest','bucen'],
 ['fenwy/d/in','kencl','hymnl','coecl'],
 ['cool/c','sumav','bndhl'],
 ['gover/b/in','pktrm','boyls','armnl'],
 ['unsqu/d','lech','spmnl','north']
]
for(const [start,...stops] of runs){
 visit(...readRailLink('#green='+start+'/drive'))
 const {game}=view.rail,s=game.state
 let exchange=false
 for(let i=0;i<1700&&s.phase!=='complete';i++){
  keys.clear()
  const key=cue(game)[0]
  if(key)assert(handle(controls(key)))
  for(let k=0;k<5;k++){
   const t=advance(.1)
   if(s.phase==='boarding'&&s.timer>3&&s.timer<4){
    assert(t.opening===1&&t.age<boardingSeconds)
    assert.equal(t.stop,stops[s.leg])
    handle('KeyE')
    assert.match(message,/Wait for boarding/)
    exchange=true
   }
   if(s.phase==='complete')break
  }
 }
 assert(exchange)
 assert.equal(dialog,'shiftResult')
 assert.equal($('#sBreakdown').children.length,stops.length)
 assert.deepEqual(s.received.map(r=>r.id),stops)
 const actual=start==='gover/b/in'?'gover/b':start==='unsqu/d'?'unsqu/d/in':start
 assert.equal(railLink(view.rail),'green='+actual+'/drive')
 if(start==='gover/b/in'){
  click('KeyR')
  assert(!view&&!dialog)
  continue
 }
 click('Enter')
 assert.equal(view.rail.id,stops.at(-1))
 assert.equal(view.rail.ride,false)
 assert(!rail.trains.some(t=>t.manual))
}
$('#railDrive').click()
click('KeyR')
assert(!view)
assert.deepEqual(signs,new Set(['ARRIVING','BOARDING','CLOSING','LAST STOP']))
assert(crossings.size>0)
console.log('Green operator · '+shifts+' shifts, '+served+' stops, '+runs.length+' drives via the HUD, '+crossings.size+' crossings, platform signs, doors, recovery, replay and exit')
