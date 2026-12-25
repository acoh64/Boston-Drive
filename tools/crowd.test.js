import assert from 'node:assert/strict'
import {wardrobe,extras} from '../crowd/body.js'
import {animator,width} from '../crowd/pose.js'
import {dresser} from '../pedestrians.js'
import {random} from '../roads.js'
const rand=random(5749)
for(let lod=0;lod<3;lod++){
 const geo=wardrobe(lod),layout=geo.getAttribute('bindInfo')
 assert(layout.count===geo.getAttribute('position').count)
 for(let i=0;i<layout.count;i++){
  assert(layout.getX(i)<14)
  assert(layout.getY(i)<13)
  assert(layout.getZ(i)===0||Object.values(extras).includes(Math.abs(layout.getZ(i))))
 }
 for(const a of Object.values(geo.attributes))assert(a.array.every(Number.isFinite))
 geo.dispose()
}
const rows=new Float32Array(8*4*width),pose=animator(rows)
for(const season of [0,1,2,3]){
 const g={height:(x,z)=>x*.08+z*.041,player:{x:4,z:-3},weather:{season}}
 for(let i=0;i<8;i++){
  const p={...dresser(rand),role:['','runner','sox','work','tourist'][i%5],motion:i%2,phase:0,alpha:1,x:21,z:9,yaw:0,react:0}
  const role=i*4*width
  for(let j=0;j<80;j++){
   p.phase=j*.084
   pose(p,g,j/60,i)
   const state=rows[role+252]
   if(season===3)assert(!(state&extras.shorts))
   if(p.role==='work')assert(state&extras.hardhat&&state&extras.vest&&!(state&extras.cap))
   for(const leg of [2,5]){
    const heel=role+12*(leg+2)
    assert(rows[heel+7]>=.013&&rows[heel+7]<.614)
    assert(Math.abs(rows[heel+11])<.53)
   }
  }
 }
 assert(rows.every(Number.isFinite))
}
console.log('Pedestrians · three mesh resolutions and 2,560 poses on a slope in four seasons')
