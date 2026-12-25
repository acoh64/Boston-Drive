// Exercise the same lamp state and geometry uploads as the driving loop.
import assert from 'node:assert/strict'
import * as T from 'three'
import {elevation} from '../relief.js'
import {nightMix} from '../nightState.js'
import {graph} from '../roads.js'
import {addTraffic} from '../traffic.js'
import {highlanderLights} from '../vehicleLights.js'

const shape=[[-500,-500],[500,-500],[500,500],[-500,500]]
const g=graph({driveArea:shape,districts:[{name:'Cambridge',p:shape}],
 water:[],parks:[],beaches:[],buildings:[],
 roads:[{o:false,t:'residential',n:'Lane',w:12,p:[[0,240],[0,-240]]}]})
// Sloped street with a change of grade at z=0, including a cross-slope.
const grid=new Uint16Array(1200*1024)
for(let i=630;i<680;i++)for(let j=630;j<690;j++)grid[1200*j+i]=4000+23*(i-656)-Math.abs(j-660)*69
g.height=elevation(grid.buffer)
const car=g.player={x:0,z:0,v:0,yaw:0,brake:false}
const scene=new T.Group(),traffic=addTraffic(scene,g)
const glow=scene.getObjectByName('Vehicle lamp glow'),road=scene.getObjectByName('Traffic light on pavement')
assert.ok(glow.material.depthTest&&!glow.material.depthWrite)
function inspect(){
 const {position,power}=road.geometry.attributes,n=road.geometry.drawRange.count
 assert.ok(road.visible&&n>0&&n<=position.count&&n%3===0)
 for(let i=0;i<n;i++){
  const x=position.getX(i),z=position.getZ(i)
  assert.ok(Math.abs(position.getY(i)-g.height(x,z)-.018)<.00003)
  if(i%3===0){
   const dx=position.getX(i+1)-x,dz=position.getZ(i+1)-z
   assert.ok(dz*(position.getX(i+2)-x)-dx*(position.getZ(i+2)-z)>=-.0002)
  }
 }
 const k=glow.geometry.instanceCount
 assert.ok(glow.visible&&k>0&&k<=glow.geometry.attributes.bulb.count)
 return {count:k,red:power.getY(n-1),reverse:power.getZ(n-1)}
}
traffic(0,0,.1)
assert.ok(!glow.visible&&!road.visible)
nightMix.value=1
traffic(0,0,.1)
let moving=0,parked=0
traffic.forEachVisible(c=>c.parked?parked++:moving++)
assert.ok(moving>0&&parked>0)
assert.equal(inspect().count,4*moving+6) // parked cars don't shine
g.reserved=()=>true
traffic(0,0,.1)
const running=inspect()
assert.equal(running.count,6)
car.brake=true;traffic(0,0,.1)
const stopped=inspect()
assert.equal(stopped.count,7) // high-mounted brake lamp
assert.ok(stopped.red>2.5*running.red&&stopped.reverse===0)
car.v=-1;car.yaw=Math.PI/2;traffic(0,0,.1)
const backing=inspect(),bulbs=glow.geometry.attributes.bulb
assert.ok(backing.count===8&&backing.reverse>0&&backing.red===running.red)
assert.ok(bulbs.getX(0)<-2&&bulbs.getX(1)>2&&bulbs.getX(2)>2)
g.indicator={lamps:{left:true,right:false}}
traffic(0,0,.1)
assert.equal(glow.geometry.instanceCount,10)
g.indicator.lamps.right=true
traffic(0,0,.1)
assert.equal(glow.geometry.instanceCount,12)
nightMix.value=0;traffic(0,0,.1)
assert.ok(!glow.visible&&!road.visible)

const make=()=>({material:new T.MeshStandardMaterial()})
const parts=Object.fromEntries('lenses stop brake band inside steering silver lit dial'.split(' ').map(k=>[k,make()]))
const update=highlanderLights(parts,make())
const shader={...T.ShaderLib.standard,uniforms:{}}
parts.stop.material.onBeforeCompile(shader)
const {vehicleNight,vehicleBrake,vehicleReverse}=shader.uniforms
assert.equal(vehicleNight,nightMix)
nightMix.value=1;update(true,false)
assert.ok(vehicleBrake.value&&!vehicleReverse.value&&parts.dial.material.color.g>1)
update(true,true)
assert.ok(!vehicleBrake.value&&vehicleReverse.value)
nightMix.value=0;update(false,false,{left:true})
assert.deepEqual(shader.uniforms.turnSide.value.toArray(),[1,0])
update(false,false,{right:true,left:true})
assert.deepEqual(shader.uniforms.turnSide.value.toArray(),[1,1])
update(false,false)
assert.deepEqual(shader.uniforms.turnSide.value.toArray(),[0,0])
assert.deepEqual(parts.dial.material.color.toArray(),[1,1,1])
console.log('Vehicle lights passed • day and night, traffic, parked cars, slopes, brake and reverse')
