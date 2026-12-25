import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas,world} from '../river/map.js'
import {centralPlaza,plazaTower,towerStores} from '../../places/tower.js'
import {oldBanks,templeRow} from '../../places/limestone.js'
import {massCorner,cornerStores} from '../../places/massCorner.js'

canvas()
const {data,scene,g,mat,stores}=await world({streets:false})
const outlets=stores.rows.filter(row=>row[3]===1796)
cornerStores(data,stores)
assert.equal(outlets.length,5)
for(const row of outlets){
 assert.equal(row[10],'custom')
 assert(Math.hypot(row[4]-row[6],row[5]-row[7])>3.6)
}
const root=massCorner(scene,g,mat)
root.updateMatrixWorld(true)
const caster=new T.Raycaster()
const {sin,cos,PI}=Math,yaw=2.25929713
// Fire inward from the opposite curb, clear of the crossbars and vinyl.
function first(u,v,y,turn=0){
 const x=-2361.5267+cos(yaw)*u-sin(yaw)*v,z=-1310.2562+sin(yaw)*u+cos(yaw)*v
 caster.set(new T.Vector3(x,4.856+y,z),new T.Vector3(sin(yaw-turn),0,-cos(yaw-turn)))
 const [hit]=caster.intersectObjects(root.children,true)
 assert(hit&&hit.distance>8&&hit.distance<14,[u,v,y,hit?.distance].join(' '))
 return hit
}
function window(u,v,y,turn){
 const {object,face}=first(u,v,y,turn)
 assert.equal(object.geometry.attributes.finishId.getX(face.a)%16,11,[u,v,y].join(' '))
}
for(let j=0;j<5;j++)window(30,-17.814-(j+.5)*9.88/5,5.972,PI/2)
for(const j of [1.284,3.993,6.099,8.219,10.944]){
 for(const y of [5.774,8.364])window(30,-5.6-j,y,PI/2)
}
for(const a of [1.44,4.779,7.124,13.803]){
 for(const y of [5.856,8.768])window(3.117+a,6,y)
}
for(const a of [-18.2,-15,-10,-5.7,0,13]){
 assert(first(a,6,1.56).object.name.endsWith('glazing'))
}
const entrance=first(30,-8,1.57,PI/2)
assert(entrance.object.name.endsWith('glazing'))
assert(entrance.distance>12)
console.log('Central Square | five shops, both frontages, 23 upper windows, seven shop and entry sightlines')

towerStores(stores);templeRow(stores)
const tower=plazaTower(scene,g,mat),temple=oldBanks(scene,g,mat)
for(const block of [tower,temple]){
 block.updateMatrixWorld(true)
 const seen=new Set()
 block.traverse(o=>{
  const attr=o.geometry?.attributes
  if(!attr||seen.has(attr.position))return
  for(const a of Object.values(attr))assert(a.array.every(Number.isFinite),o.name)
  seen.add(attr.position)
 })
}
for(const id of [330,3318]){
 const shops=stores.rows.filter(q=>q[3]===id&&q[0]!=='Tasty Burger')
 assert.equal(shops.length,id===330?2:1)
 for(const s of shops)assert.equal(s[10],'custom')
}
function localPoint(u,y,v){
 const {x,z,yaw:t}=centralPlaza
 return new T.Vector3(x+cos(t)*u+sin(t)*v,centralPlaza.y+y,z-sin(t)*u+cos(t)*v)
}
function cast(block,u,v,y,a=0){
 const t=centralPlaza.yaw+a
 caster.set(localPoint(u,y,v),new T.Vector3(-sin(t),0,-cos(t)))
 const [hit]=caster.intersectObjects(block.children,true)
 assert(hit,[u,v,y,a].join(' '))
 return hit
}
for(const a of [4.1,13.36,22.277]){
 const p=cast(tower,a,9,1.516)
 assert(p.object.name.endsWith('glazing')&&p.distance>10)
}
assert(cast(tower,39,-4.333,1.58,PI/2).object.name.endsWith('glazing'))
for(let side=0;side<2;side++){
 const pitch=((side?27.42:27.306)-.534)/3
 for(let i=0;i<11;i++)for(let j=0;j<18;j++){
  const t=.53+Math.floor(j/6)*pitch+(j%6+.5)*(pitch-.525)/6
  const c=cast(tower,...side?[39,-t]:[t,12],11.341+3.844*i,side*PI/2)
  assert.equal(c.object.geometry.attributes.finishId.getX(c.face.a)%16,11,[side,i,j].join(' '))
 }
}
const camera=new T.PerspectiveCamera()
camera.position.copy(localPoint(-9,3.241,5.008))
const clock=temple.getObjectByName('Central Square · town clock')
for(const hour of [0,11,14.75,17.6,23]){
 g.weather={hour}
 temple.update(camera)
 assert(clock.visible)
 assert.equal(clock.children.length,2)
 for(const face of clock.children){
  for(const [name,h] of [['Hour hand',PI/6],['Minute hand',PI*2]]){
   const hand=face.getObjectByName(name)
   assert(Math.abs(hand.rotation.z+hour*h)<1e-7)
  }
 }
}
camera.position.set(0,0,0);temple.update(camera)
assert(!clock.visible)
console.log('Central Plaza | four clear shop elevations, 396 upper panes, both clock dials, five times')
