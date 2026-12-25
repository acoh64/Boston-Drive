import assert from 'node:assert/strict'
import {wardrobe,extras} from '../body.js'
import {sidewalkKit} from '../streetwear.js'
import {animator,width} from '../pose.js'
import {dresser} from '../../pedestrians.js'
import {random} from '../../roads.js'

const g={height:()=>0,weather:{season:2},player:{x:0,z:1}}
const p={...dresser(random(183)),x:0,z:0,yaw:0,motion:1,alpha:1,react:0}
const row=new Float32Array(4*width),pose=animator(row)
const {PI,min,max,abs}=Math
let poses=0
for(const lod of [0,1,2]){
 const mesh=wardrobe(lod),street=wardrobe(lod,sidewalkKit)
 // Keep the desktop and mobile crowds within their previous mesh budgets.
 for(const [geo,budget] of [[mesh,[12164,6320,2532]],[street,[15094,7578,2756]]]){
  assert(geo.index.count/3<=budget[lod])
  for(const a of Object.values(geo.attributes))assert(a.array.every(Number.isFinite))
 }
 const {position:pos,bindInfo:b}=mesh.attributes
 const shoe=[]
 for(let i=0;i<b.count;i++)if(b.getX(i)===4)shoe.push([pos.getX(i),pos.getY(i),pos.getZ(i)])
 const rim=shoe.filter(([x,y])=>abs(y+.086)<1e-6).map(([x,y,z])=>z)
 assert(abs(min(...rim)+.18)<1e-6&&abs(max(...rim)-.069)<1e-6,'sole or pivots changed')
 for(const role of ['local','runner']){
  p.role=role
  for(let i=0;i<320;i++){
   p.phase=i*PI/160
   pose(p,g,i/320,0)
   let floor=99
   for(const [x,y,z] of shoe)floor=min(floor,row[52]*x+row[53]*y+row[54]*z+row[55])
   assert(floor>-.00001,'shoe through pavement')
   if(i/320<=(role==='runner'?.349:.595))assert(floor<.00001,'unplanted support foot')
   poses++
  }
 }
 mesh.dispose();street.dispose()
}
console.log('Outfits · 6 mesh budgets and '+poses+' foot poses with the rendered shoe vertices')

// The same wrist drives both sides of the grip and the cup itself.
// Check real geometry in front of the arm rather than its attach point.
for(const lod of [0,1]){
 const mesh=wardrobe(lod),{position:v,bindInfo:b}=mesh.attributes
 let fingers=0,thumb=0,foremost=0
 for(let i=0;i<v.count;i++){
  const mask=b.getZ(i)
  if(mask===extras.cup||mask===extras.cone){
   assert.equal(b.getX(i),13)
   foremost=min(foremost,v.getZ(i))
   assert(v.getZ(i)<-.03)
  }
  if(mask===extras.grip){
   assert.equal(b.getX(i),13)
   const x=v.getX(i)+.044,z=v.getZ(i)+.088
   if(abs(Math.hypot(x,z)-.042)>.006)continue
   if(z<-.01)fingers++
   if(x<-.018&&z>.01)thumb++
  }
 }
 assert(foremost<-.133&&thumb>0&&fingers>3,'hand must wrap both sides of the cup')
 mesh.dispose()
}
p.role='local';p.cup=true
for(const seated of [false,true])for(let i=0;i<240;i++){
 p.seated=seated;p.phase=i*PI/120;p.motion=i<120?0:1
 pose(p,g,i/120,0)
 assert.equal(row[252]&extras.grip,extras.cup)
 assert(row[13*12+5]>.998,'tilted drink')
}
console.log('Drink grip · opposing fingers and thumb, 480 still, walking and seated poses')
