import assert from 'node:assert/strict'
import {followBoom} from '../../chase.js'
import {styles} from '../../traffic/spec.js'

const car={x:0,z:0,yaw:0},list=[]
const g={height:()=>0,driveHeight:()=>0,traffic:{forEachVisible(fn){list.forEach(fn)}}}
const boom=followBoom(g)
const view=(low=false)=>boom.adjust(car,0,low?.211:.28,low?7.6:8.15,1/60,low)
const empty=view()
const bus={...styles[5],x:.7,z:26,fx:0,fz:-1,alpha:1}
list.push(bus)
for(let i=0;i<=120;i++){
 bus.z=10.2+(26-10.2)*(1-i/120)**2
 const {back,rise}=view()
 const front=bus.z-bus.halfLength
 if(front<back*.961){
  const sight=1.03+(rise-1.03)*(front+1.86)/(back*.961+1.86)
  assert.ok(sight>bus.H+.037)
 }
}
const loaded=view()
assert.ok(loaded.rise>empty.rise+1)
assert.ok(loaded.back<empty.back)
boom.reset()
const portal=view(true)
assert.ok(portal.rise<=2.836&&portal.back<bus.z-bus.halfLength)
boom.reset()
bus.deck={height:()=>7}
assert.deepEqual(view(),empty)
delete bus.deck
boom.reset()
bus.x=7
assert.deepEqual(view(),empty)
bus.x=0
const first=view()
assert.ok(first.rise>empty.rise&&first.rise<loaded.rise)
for(let i=0;i<90;i++)view()
list.length=0
const off=view()
assert.ok(off.rise>first.rise&&off.rise<loaded.rise)
for(let i=0;i<170;i++)view()
assert.ok(Math.abs(view().rise-empty.rise)<.001)
console.log('Roof clearance, tunnel ceiling, bridge separation and ease-out')
