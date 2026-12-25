import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas} from '../../tools/river/map.js'
import {createStock,stockView,doorCenters} from './index.js'
import {leafWidth,floorY} from './layout.js'

canvas()
// Record labels on the actual cab texture, including a redraw on resize
// when the train is stationary and no service state has changed.
const create=document.createElement,labels=new Map()
document.createElement=tag=>{
 const sheet=create(tag),context=sheet.getContext('2d')
 sheet.getContext=()=>context
 context.fillText=(text,x,y,width)=>{
  if(sheet.width===1268&&sheet.height===294)labels.set(text,{x,y,width,align:context.textAlign})
 }
 return sheet
}
const {root,step}=createStock()
const get=name=>root.getObjectByName('No. 3 · '+name)
function train(dir){
 const cars=Array.from({length:6},(_,i)=>({x:-21.175*i*dir,y:0,z:dir>0?0:4,heading:dir>0?0:Math.PI,pitch:0}))
 return {id:dir,dir,cars,destination:dir>0?'Ashmont':'Alewife',stop:'Central',speed:0,side:dir,opening:1}
}
const a=train(1),b=train(-1)
function frame(view=null,room=false,dt=1/60){
 step([a,b],view,dt,room)
 root.updateMatrixWorld(true)
}
const near=(x,y)=>assert(Math.abs(x-y)<.00002,x+' should equal '+y)
const pose=new T.Matrix4()
function offset(mesh,i){
 mesh.getMatrixAt(i,pose)
 return new T.Vector3().setFromMatrixPosition(pose)
}
frame()
const sliding=get('pocket doors'),body=get('stainless body')
assert.equal(body.count,12)
assert.equal(sliding.count,192)
assert.equal(doorCenters.length,4)
assert.equal(get('passenger compartment'),undefined)
assert.equal(root.children.length,6)
for(const side of [-1,0,1])for(const open of [0,.48,1]){
 a.side=side;a.opening=open
 frame()
 for(let j=0;j<6;j++){
  const forwards=j%2?-1:1
  for(let k=0;k<16;k++){
   const pos=offset(sliding,j*16+k)
   const left=k<8,s=(left?-1:1)*forwards
   const center=doorCenters[Math.floor(k/2)%4]*forwards
   const gap=leafWidth*((!side||s===side?open:0)+.5)
   near(pos.x,a.cars[j].x+center+(k%2?1:-1)*forwards*gap)
   near(pos.z,s*1.443)
  }
 }
}
const watch={id:1,cam:'cab',index:2}
frame(watch,true)
const cabin=get('passenger compartment')
assert.equal(get('distant benches').count,11)
assert.equal(body.material.uniforms.room.value,1)
assert(cabin.visible)
near(cabin.position.x,0)
const geometry=new Set()
root.traverseVisible(o=>{
 if(!o.isMesh)return
 if(o.isInstancedMesh){
  assert(o.count<=o.instanceMatrix.count)
  assert(o.instanceMatrix.array.every(Number.isFinite))
 }
 const g=o.geometry
 if(geometry.has(g))return
 geometry.add(g)
 for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite),o.name)
})

// The local camera's center ray clears both sides of all six cars.
// Test the windshield and desk separately so a raised hood or a parked
// wiper can never obscure the sightline or the speed display.
const ray=new T.Raycaster(),cam=new T.PerspectiveCamera()
const solids=[body,sliding,get('saloon and cab'),get('cab signals'),get('master controller'),get('glazing')]
for(const mode of ['cab','seat','window','aisle']){
 for(let j=0;j<(mode==='cab'?1:6);j++)for(const side of [-1,1]){
  frame({id:1,index:j,cam:mode,window:side})
  const {x,y,z,pitch,yaw,fov}=stockView(mode,side)
  assert(y>floorY+1&&y<3)
  const p=cam.position.set(a.cars[j].x+x,y,z)
  cam.lookAt(p.x+Math.cos(yaw)*Math.cos(pitch),p.y+Math.sin(pitch),p.z+Math.sin(yaw)*Math.cos(pitch))
  cam.fov=fov;cam.aspect=16/9;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  ray.setFromCamera({x:0,y:0},cam)
  const hit=ray.intersectObjects(solids,false)[0]
  if(mode==='window'||mode==='cab')assert.equal(hit.object.name,get('glazing').name)
  else assert(!hit||hit.distance>.8,mode+' view obstructed')
  if(mode==='cab'){
   ray.setFromCamera({x:0,y:-.65},cam)
   assert.equal(ray.intersectObjects(solids,false)[0].object.name,get('cab signals').name)
  }
 }
}
frame({id:1,cam:'platform',x:a.cars[3].x,z:2.7})
near(cabin.position.x,a.cars[3].x)
frame({id:1,cam:'platform',x:90,z:2.7})
assert(!cabin.visible)
frame(watch,true)
const before=get('cab signals').material.map.version
a.power=-1.4;a.speed=8;a.limit=12;a.opening=0
frame(watch,true)
assert(get('master controller').rotation.z>0)
assert(get('cab signals').material.map.version>before)
const straps=get('hanging grips')
assert.equal(straps.count,24)
for(let j=0;j<55;j++){a.speed+=.02;frame(watch,true)}
assert(Math.abs(straps.instanceMatrix.array[1])>.01)
// The Red Line windshield post must not reach through the sloped desk.
const panel=get('cab signals'),map=panel.material.map
function pixel(x,y){
 const corner=i=>new T.Vector3().fromBufferAttribute(panel.geometry.attributes.position,i)
 const u=x/map.image.width,v=1-y/map.image.height
 return corner(0).lerp(corner(1),u).lerp(corner(3).lerp(corner(2),u),v).applyMatrix4(panel.matrixWorld)
}
const eye=stockView('cab')
function lens(aspect,sway=0){
 cam.position.set(eye.x,eye.y+sway,eye.z)
 cam.rotation.set(eye.pitch,-Math.PI/2-eye.yaw,0,'YXZ')
 cam.aspect=aspect
 cam.fov=eye.fov*(1+.79*Math.max(0,Math.min(.65,1-aspect)))
 cam.updateMatrixWorld();cam.updateProjectionMatrix()
 panel.onBeforeRender(null,null,cam)
}
Object.assign(a,{speed:16,stop:'Charles/MGH',destination:'Ashmont',opening:0})
frame(watch)
for(const sway of [-.006,0,.006]){
 lens(16/9,sway)
 for(const x of [7,24,54,80,131,268,419,432])for(const y of [7,25,53,91,142,186,221,270]){
  const aim=pixel(x,y).sub(cam.position).normalize()
  ray.set(cam.position,aim)
  const hit=ray.intersectObjects(solids,false)[0]
  assert.equal(hit.object.name,panel.name,'Desk blocked at '+[x,y,sway])
 }
}
function visible(text){
 const mark=labels.get(text)
 assert.ok(mark,'Missing cab label '+text)
 const {x,y,width,align}=mark
 const left=x-(align==='right'?width:align==='left'?0:width/2)
 for(const edge of [left,left+width]){
  const p=pixel(edge,y).project(cam)
  assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1,'Clipped '+text+' at '+cam.aspect)
 }
}
for(const aspect of [21/9,16/9,16/10,4/3,1.25,1,3/4,9/16,390/844,9/21,16/9]){
 lens(aspect)
 for(const text of ['RED LINE','Ashmont','NEXT','Charles/MGH','01834'])visible(text)
 visible(aspect>=4/3?'ALL DOORS CLOSED':'DOORS CLOSED')
 const version=map.version
 lens(aspect)
 assert.equal(map.version,version,'Unnecessary upload on a stationary lens')
}
lens(390/844)
for(const [side,label] of [[-1,'LEFT DOORS OPEN'],[1,'RIGHT DOORS OPEN'],[0,'BOTH SIDES OPEN']]){
 labels.clear()
 Object.assign(a,{stop:'Downtown Crossing',destination:'Alewife',opening:1,side})
 frame(watch)
 for(const text of ['RED LINE','Alewife','AT','Downtown','Crossing',label])visible(text)
}
labels.clear()
lens(16/9)
visible('Downtown Crossing')
a.cars[0]=null
frame()
assert.equal(body.count,11)
assert.equal(body.material.uniforms.room.value,0)
step([],null,0,false)
assert(!root.visible)
console.log('Red Line stock passed. Six cars each way, 192 leaves, cabin, platform, cameras, grips and cab signals.')
