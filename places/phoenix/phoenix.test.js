// Run after building the city. Use the shipping pavement and walk plans,
// a headless game controller and the same three.js meshes as the browser.
import assert from 'node:assert/strict'
import * as T from 'three'
import {counterControls,visit} from '../../tools/places/counter.js'
import {world} from '../../tools/river/map.js'
import {disposeObject} from '../../raceMarks.js'
import {pavement} from '../../walkSpace.js'
import {stepOutPlan} from '../space.js'
import {phoenix,phoenixLot,buildPhoenix} from './index.js'
import {projector,opening} from './plan.js'
import {targets} from './targets.js'
import {fiveKicks} from './keeper.js'

function timedRounds(){
 for(const fps of [15,30,60,120,240])for(const fast of [false,true]){
  let seed=9
  const board=fiveKicks(()=>((seed=seed*16807%2147483647)/2147483647))
  const s=board.state
  assert.equal(board.choose(1),false)
  board.start(fast)
  assert.equal(board.choose(s.shot.id),false)
  assert.ok(s.warning>0)
  for(let i=0;s.phase!=='end'&&i<24*fps;i++){
   board.advance(1/fps)
   if(s.phase==='flight'&&s.shot.choice===null){
    assert.equal(board.choose(5),false)
    assert.equal(board.choose(s.shot.id),true)
    assert.equal(board.choose(s.shot.id===7?4:7),false)
   }
  }
  assert.equal(s.phase,'end')
  assert.equal(s.saves,5)
  assert.ok(s.points>5800&&s.points<=6000)
  assert.deepEqual(s.history.map(q=>Math.round(q.window*1000)),
   fast?[445,420,395,370,345]:[680,635,590,545,500])
  board.start(fast)
  board.advance(s.shot.run+s.shot.window+.013)
  assert.equal(board.choose(s.shot.id),false)
  board.advance(55)
  assert.equal(s.phase,'end')
  assert.equal(s.saves,0)
  assert.equal(s.points,0)
 }
}

function validMeshes(group){
 group.updateMatrixWorld(true)
 let total=0
 group.traverse(m=>{
  if(!m.isMesh)return
  const {attributes,index}=m.geometry
  assert.ok(m.matrixWorld.elements.every(Number.isFinite),m.name)
  for(const [key,attr]of Object.entries(attributes)){
   assert.equal(attr.count,attributes.position.count,m.name+' '+key)
   assert.ok(attr.array.every(Number.isFinite),m.name+' '+key)
  }
  if(index)assert.ok(index.array.every(i=>i<attributes.position.count),m.name)
  total+=(index?.count??attributes.position.count)/3
 })
 return total
}

function testExterior(front,proxy,g){
 const n=g.nearest(phoenix.entrance.x,phoenix.entrance.z,null,true)
 assert.equal(n.s.road.n,phoenix.street)
 const car={x:n.x,z:n.z,yaw:0}
 const walk=p=>pavement(g,car,p.x,p.z)
 assert.deepEqual(stepOutPlan(phoenix,walk),phoenix.entrance)
 for(const a of [opening-.32,opening,opening+.32]){
  for(let d=-.541;d>=-7.32;d-=.031){
   const p=phoenix.world(a,d)
   assert.ok(walk(p),'walk to the arch')
   assert.ok(!g.collides(p.x,p.z,.28),'clear to the curb')
  }
 }
 for(const [a,d]of [[-.786,-1.189],[.639,-1.236]]){
  const p=phoenix.world(a,d)
  assert.ok(g.collides(p.x,p.z,.24),'table or A-frame must catch a walker')
 }
 // None of the facade, party walls or roof should cut into the
 // occupied room. Exclude the through-glass model hidden upon entry.
 const aisle=new T.Box3(new T.Vector3(-3.67,.026,-20.549),new T.Vector3(3.121,3.439,-1.119))
 for(const m of front.children)if(m!==proxy){
  const {index,attributes:{position}}=m.geometry
  const local=Array.from({length:position.count},(_,i)=>{
   const p=new T.Vector3().fromBufferAttribute(position,i).applyMatrix4(m.matrixWorld)
   const {a,d}=phoenix.local(p.x,p.z)
   return p.set(a,p.y-phoenix.y,-d)
  })
  const at=i=>local[index?index.getX(i):i],t=new T.Triangle()
  for(let i=0;i<(index?.count||local.length);i+=3){
   t.set(at(i),at(i+1),at(i+2))
   assert.ok(!aisle.intersectsTriangle(t),m.name+' inside')
  }
 }
}

function testWalks(){
 for(const from of [phoenix.spawn,...phoenix.menu])for(const to of phoenix.menu){
  const path=phoenix.route(from,to)
  assert.ok(path.length>0,'walk to '+to.id)
  let p=phoenix.local(from.x,from.z)
  for(const end of path){
   const q=phoenix.local(end.x,end.z),dx=q.a-p.a,dz=q.d-p.d
   const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.03))
   for(let i=0;i<=count;i++)assert.ok(phoenix.free(p.a+dx*i/count,p.d+dz*i/count),'clear walk to '+to.id)
   p=q
  }
 }
 assert.ok(!phoenix.free(-1.951,11.2)) // counter
 assert.ok(!phoenix.free(2.057,8.91)) // tables
 assert.ok(!phoenix.free(.075,19.2)) // DJ booth
}

function clearView(q){
 const {camera,v}=q
 camera.updateMatrixWorld()
 for(const i of [-1,0,1])for(const j of [-1,0,1]){
  const p=phoenix.world(projector.x+1.56*i,projector.d-.014)
  const target=new T.Vector3(p.x,phoenix.y+projector.y+j*.87,p.z)
  const view=target.clone().project(camera)
  assert.ok(Math.max(Math.abs(view.x),Math.abs(view.y))<.92&&view.z<1,'frame the whole game')
  const d=target.clone().sub(camera.position)
  const ray=new T.Raycaster(camera.position,d.clone().normalize(),0,d.length()-.009)
  assert.deepEqual(ray.intersectObject(v.group,true).map(hit=>hit.object.name),[],'clear view of screen')
 }
}

function testKeeper(q){
 const {v,open,press,step,close}=q
 const screen=v.group.getObjectByName('The Phoenix Landing · twelve screens')
 assert.equal(screen.geometry.attributes.position.count,12*4)
 assert.equal(screen.material.map.image.width,512)
 const scores=new Map()
 const storage=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 Object.defineProperty(globalThis,'localStorage',{configurable:true,
  value:{getItem:k=>scores.get(k),setItem:(k,value)=>scores.set(k,value)}})
 const game=open('penalties'),s=game.board.state
 clearView(q)
 assert.equal(screen.material.map.image.width,1152)
 function round(training=false){
  assert.equal(s.total,training?8:5)
  assert.equal(game.row.children.length,8)
  for(let i=0;i<s.total;i++){
   assert.equal(s.phase,'run')
   if(!i){
    press('KeyA')
    assert.match(game.status.textContent,/early/)
   }
   step(s.shot.run+.02)
   assert.equal(s.phase,'flight')
   const lane=s.shot.lane+1
   assert.match(game.status.textContent,[/left/,/center/,/right/][lane])
   if(training){
    step(120);step(500)
    assert.equal(s.phase,'flight')
    assert.equal(s.time,.153)
   }
   const code='Key'+s.shot.key
   game.key(code,true,{})
   assert.equal(s.shot.choice,null)
   if(training)game.row.children[targets.findIndex(z=>z.id===s.shot.id)].click()
   else press(code)
   assert.equal(s.shot.choice,s.shot.id)
   step(s.shot.window+.19-s.time+.007)
   assert.equal(s.phase,'result')
   assert.match(game.status.textContent,/Saved/)
   step(1.386-s.time)
  }
  assert.equal(s.phase,'end')
  assert.equal(new Set(s.history.map(q=>q.id)).size,s.total)
  assert.equal(s.saves,s.total)
 }
 press('Digit3');round(true)
 assert.match(game.status.textContent,/Practice over/)
 assert.equal(s.points,0)
 assert.equal(scores.size,0)
 assert.equal(v.stamps,0)
 press('Digit1');round()
 assert.equal(v.stamps,1)
 assert.equal(s.best,s.points)
 press('Digit2');round()
 assert.equal(s.pro,true)
 assert.equal(scores.size,2)
 assert.equal(v.stamps,2)
 const records=[...scores]
 press('Digit3');round(true)
 assert.deepEqual([...scores],records)
 assert.equal(v.stamps,2)
 press('Space')
 assert.equal(s.practice,true)
 close()
 assert.equal(screen.material.map.image.width,512)
 if(storage)Object.defineProperty(globalThis,'localStorage',storage)
 else delete globalThis.localStorage
}

function testMeals(q){
 const {open,press,step,close,v}=q,size=v.group.children.length
 let toGame=0
 v.walk=id=>{assert.equal(id,'penalties');toGame++}
 open('kitchen')
 for(let j=1;j<=3;j++){
  press('Digit'+j)
  const base=v.group.getObjectByName('The Phoenix Landing · kitchen').parent
  assert.equal(base.parent,v.group)
  const x=base.position.x
  step(.7)
  assert.ok(base.position.x>x)
  assert.ok(validMeshes(base)>1000)
  for(let i=0;i<3;i++){
   const before=base.children.filter(o=>o.visible).length
   press('Digit1');step(.53)
   assert.equal(base.children.filter(o=>o.visible).length,before-1)
  }
  press('Digit1')
  assert.equal(toGame,j)
  press('Digit2')
  assert.equal(v.group.children.length,size)
 }
 press('Digit1');step(.19)
 close()
 assert.equal(v.group.children.length,size)
}

function testTour(q){
 const {v,open,press,step,close,camera}=q
 let cues=0
 const sound=(...args)=>{
  cues++
  assert.ok(args.every(x=>typeof x==='string'||Number.isFinite(x)))
 }
 v.sound.tone=v.sound.rush=sound
 const haze=v.group.getObjectByName('Moving heads · atmosphere')
 const crowd=v.group.getObjectByName('Match crowd · scarves, jerseys and cups')
 const lights=crowd.material.uniforms.pubBeat.value
 const match=crowd.geometry.drawRange.count
 assert.equal(haze.visible,false)
 for(const [id,key]of [['wall','Digit1'],['late','Digit2']]){
  open(id)
  const views=new Set()
  for(let j=0;j<3;j++){
   views.add(camera.position.toArray().join())
   press(key);step(.55)
  }
  assert.equal(views.size,3)
 }
 assert.ok(lights.y>.95)
 assert.equal(haze.visible,true)
 assert.ok(crowd.geometry.drawRange.count>match)
 assert.equal(crowd.geometry.drawRange.count,crowd.geometry.index.count)
 const initial=cues
 for(let i=0;i<60;i++)step()
 assert.equal(cues,initial,'the club set uses its own stereo recording')
 v.sound.enabled=false
 const muted=cues
 for(let i=0;i<60;i++)step()
 assert.equal(cues,muted)
 v.sound.enabled=true
 press('Digit1');step(.85);assert.ok(lights.y<.05)
 press('Digit1');step(1.1);close();step(.215)
 assert.ok(lights.y>.95)
 open('penalties')
 assert.equal(lights.y,0)
 assert.equal(haze.visible,false)
 assert.equal(crowd.geometry.drawRange.count,match)
 close();step(1.135)
 assert.ok(lights.y>.95)
}

counterControls()
timedRounds()
testWalks()
const {scene,g,data,stores,blocks,mat}=await world({bands:true,rail:true})
const row=stores.rows.find(q=>q[3]===1563&&q[0]===phoenix.name)
g.desktop=false
phoenixLot(data,stores,blocks,g)
assert.ok(!g.phoenixLot)
assert.notEqual(row[10],'custom')
g.desktop=true
phoenixLot(data,stores,blocks,g)
assert.ok(data.buildings[1563].handBuilt)
assert.equal(row[10],'custom')
const clear=g.clearFixture
phoenixLot(data,stores,blocks,g)
assert.equal(g.clearFixture,clear)
const front=buildPhoenix(scene,g,mat).group
const outside=validMeshes(front)
testExterior(front,g.phoenixWindows,g)
const q=visit(phoenix),{v,room}=q
v.group.position.set(phoenix.x,phoenix.y,phoenix.z)
v.group.rotation.y=phoenix.yaw
v.g.phoenixWindows=g.phoenixWindows
assert.ok(!v.group.visible&&g.phoenixWindows.visible)
assert.equal(v.group.children.length,0)
room.enter()
assert.ok(v.group.visible&&!g.phoenixWindows.visible)
const inside=validMeshes(v.group)
testKeeper(q)
testMeals(q)
testTour(q)
q.close()
room.leave()
assert.ok(!v.group.visible&&g.phoenixWindows.visible)
room.enter()
assert.equal(validMeshes(v.group),inside,'re-enter without rebuilding')
room.dispose()
disposeObject(v.group)
console.log('Phoenix Landing passed street, entry, 30 walks, views, kitchen, penalties, practice, audio and re-entry.',{outside,inside})
