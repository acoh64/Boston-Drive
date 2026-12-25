import assert from 'node:assert/strict'
import {floorPlan} from '../../space.js'
import {finds,obstacles,trucks,left,right,back,readers} from './layout.js'

const fixtures=obstacles.map(([l,r,f,b])=>[l-.28,r+.28,f-.28,b+.28])
const plan=floorPlan({x:0,z:0,yaw:0,stations:[],outside:[9,-1],start:[9,-1],exit:[9,-1],
 limits:[5.45,13.25,-1.5,back-.28],fixtures})
assert.equal(finds.length,3)
assert.equal(new Set(finds.map(s=>s.id)).size,3)
assert.equal(new Set(finds.map(s=>s.price)).size,3)
for(let i=0;i<trucks.length;i++){
 const [l,r,f,b]=obstacles[i]
 assert.ok(l>left(b)+1&&r<right(f)-1&&f>=0)
 for(let j=i+1;j<obstacles.length;j++){
  const [L,R,F,B]=obstacles[j]
  assert.ok(r<=L||l>=R||b<=F||f>=B,`Cart ${i} crosses ${j}`)
 }
}
for(const p of finds){
 const truck=trucks.find(([a,d])=>p.A===a&&p.D===d)
 assert.equal(truck?.[2],p.price)
 assert.equal(p.id,({1:'one',3:'three',5:'five'})[p.price])
 assert.ok(plan.free(p.a,p.d))
 const distance=Math.hypot(p.a-p.A,p.d-p.D)
 assert.ok(distance>.85&&distance<1.3)
}
const see=([a,d])=>plan.world(a,d)
const stops=[plan.spawn,...finds.map(k=>see([k.a,k.d])),see([9.506,17.84])]
for(const a of stops)for(const b of stops){
 const path=plan.route(a,b)
 assert.ok(path.length&&path.at(-1)===b)
 for(const p of path)assert.ok(plan.free(p.x,-p.z)&&p.x>=left(-p.z)+.28&&p.x<=right(-p.z)-.28)
}
for(const [a,d] of readers)assert.ok(!plan.free(a,d))
for(let d=0;d<18.25;d+=.025)assert.ok(plan.free((left(d)+right(d))/2,d))
console.log(`Brattle sale lot · ${trucks.length} carts, ${finds.length} browsable stops, centre aisle and sidewalk approaches clear`)
