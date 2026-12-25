import assert from 'node:assert/strict'
import * as T from 'three'
import {canvas,world} from '../river/map.js'
import {corridor,openCampus} from '../../places/rogers.js'
import {campusLot,killian} from '../../places/killian/index.js'
import {coords,at,campusLanding,flanks,base,mainGroup} from '../../places/killian/plan.js'
import {roll} from '../../places/killian/pavilions.js'
import {campusLife} from '../../places/killian/quads.js'

canvas()
const {scene,g,data,stores,blocks,mat}=await world({paint:false})
const rows=()=>blocks.reduce((n,q)=>n+q.rows.filter(r=>mainGroup.includes(r.id)).length,0)
openCampus(data,stores,blocks)
const count=data.paths.length
campusLot(data,blocks,g)
assert.equal(rows(),6)
assert.equal(data.paths.length,count)
assert(!killian(scene,g,mat))
g.desktop=true
campusLot(data,blocks,g)
assert.equal(rows(),0)
assert(g.killian)
assert(data.paths.length>=count+20)
const V=killian(scene,g,mat)
const windows=V.group.getObjectByName('Laboratory windows · rolled steel and brass')
const n=windows.geometry.attributes.roomNumber.count/4
assert(n>1000)
assert.equal(Object.keys(roll).length,10)
assert.equal(Object.values(roll).flat().flatMap(row=>row.split('|')).length,105)
const meshes=[V.group,V.details.group]
let tris=0
for(const obj of meshes)obj.traverse(mesh=>{
 if(!mesh.geometry)return
 tris+=mesh.geometry.index.count/3
 for(const a of Object.values(mesh.geometry.attributes)){
  if(a.array instanceof Float32Array)assert(a.array.every(Number.isFinite),mesh.name)
 }
 if(mesh.material.isMeshLambertMaterial){
  const shader={...T.ShaderLib.lambert,uniforms:{}}
  mesh.material.onBeforeCompile(shader)
  if(mesh===windows)assert(shader.fragmentShader.includes('pane('))
  else assert(shader.fragmentShader.includes('kAfterDark'))
  assert(shader.vertexShader.includes('\n#define LAMBERT')||shader.vertexShader.startsWith('#define LAMBERT'))
 }
})
assert(tris<340000)
scene.updateMatrixWorld(true)
function ray(start,end,Y){
 const a=new T.Vector3(start.x,Y,start.z),v=new T.Vector3(end.x,Y,end.z).sub(a)
 const ray=new T.Raycaster(a,v.clone().normalize(),0,v.length())
 return ray.intersectObjects(meshes,true)
}
for(const h of [0,10.212])for(const a of [-1.113,0,1.113]){
 const cuts=ray(corridor.world(a,2),corridor.world(a,243),base.y+h+1.564)
 assert.equal(cuts.length,0,cuts[0]?.object.name)
}
const door=corridor.menu.find(d=>d.id==='killian')
assert(door.exit&&door.outside)
const [a,d]=door.outside,p=corridor.world(a,d)
assert(Math.abs(campusLanding(p,3)-base.y)<.106)
for(const b of flanks){
 for(const z of [b.start+7.362,b.end+7.222]){
  let prev=5.264
  for(let i=0;i<=53;i++){
   const p=at(b.sign*(b.first-i*.098),z),y=campusLanding(p,g.height(p.x,p.z))
   if(i<51)assert(Math.abs(prev-y)<.131)
   assert(Math.abs(coords(p.x,p.z)[1]-z)<.0001)
   prev=y
  }
  assert(prev<4.087&&prev>3.13)
 }
}
const group=new T.Group(),{flow,step,frisbee}=campusLife(group,g)
const {players,disk}=frisbee
assert.equal(players.length,3)
const frame=(t,dt=0)=>step(dt,t,27,{a:0,d:-53})
for(const time of [1.437,3.573,5.010,7.146,8.583,10.719]){
 frame(time-.00001)
 const handoff=disk.position.clone()
 frame(time+.00001)
 assert(disk.position.distanceTo(handoff)<.008)
}
for(let i=0;i<630;i++){
 frame(i*.15,.15)
 assert(disk.visible)
 assert(disk.position.y>4.661&&disk.position.y<7.04)
 for(const p of flow.bodies){
  const q=at(p.x,p.z)
  assert(Number.isFinite(p.base+p.yaw+p.alpha))
  if(p.alpha>.5&&p.z>1)assert(!g.solids.contains(q.x,q.z))
 }
}
const nDay=flow.bodies.filter(p=>p.alpha>.01).length
assert(nDay>=60)
g.weather={hour:16,season:3,condition:'snow'}
frame(96)
assert(!disk.visible)
g.weather={hour:23}
frame(98)
const night=flow.bodies.filter(p=>p.alpha>.01).length
assert(night>2&&night<nDay*.5)
console.log('Killian Court · '+n+' windows · '+tris+' faces · corridor clear on both floors · '+nDay+' people at noon, '+night+' at night · 3 catches')
