import assert from 'node:assert/strict'
import {wardrobe,extras} from '../body.js'
import {animator,width} from '../pose.js'
import {dresser} from '../../pedestrians.js'
import {random} from '../../roads.js'

// Blinks share the existing head joint and pose palette. Compression
// should act on two small inner eye regions only and leave face seams
// intact. Distant heads have no separate eye surfaces.
for(const lod of [0,1,2]){
 const mesh=wardrobe(lod)
 const {bindInfo:b,position:p}=mesh.attributes
 const eyes=[0,0]
 for(let i=0;i<b.count;i++){
  const d=b.getW(i)
  if(!d)continue
  assert.equal(b.getX(i),1)
  const x=p.getX(i),y=p.getY(i)
  assert(Math.abs(x)<.049&&Math.abs(x)>.014)
  assert(Math.abs(y-.104)<.011)
  assert(Math.abs(y+d-.104)<.003)
  eyes[+(x>0)]++
 }
 assert.equal(eyes[0],eyes[1])
 assert(lod===2?eyes[0]===0:eyes[0]>10)
 mesh.dispose()
}

const r=random(41943),data=new Float32Array(8*4*width),pose=animator(data)
const people=Array.from({length:8},(_,i)=>({...dresser(r),x:i,z:0,base:0,yaw:0,
 phase:0,react:0,motion:0,alpha:1,uniform:i===0?extras.cap:undefined}))
const counts=people.map(()=>0)
const g={weather:{season:1},player:{x:5,z:2},height:()=>0}
let together=0
for(let j=0;j<600;j++){
 let closed=0
 for(const [i,p] of people.entries()){
  pose(p,g,j/60,i)
  const q=i*4*width,blink=data[q+244]
  assert(blink>=0&&blink<=1)
  if(blink>.9){counts[i]++;closed++}
  if(data[q+252]&extras.cap){
   assert.equal(Math.abs(data[q+246]),0)
   assert.equal(Math.abs(data[q+247]),0)
  }
 }
 together=Math.max(together,closed)
}
assert(counts.every(n=>n>0&&n<10))
assert(together<3)
console.log('Pedestrian faces · eyelid region at three distances, individual blink timing and cap fit')
