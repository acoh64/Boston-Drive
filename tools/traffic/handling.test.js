import assert from 'node:assert/strict'
import * as T from 'three'
import {physics,spawn} from '../../sim.js'
import {transmission} from '../../drivetrain.js'
import {crumple} from '../../collisionSound.js'
import {lensOutput} from '../../vehicleLights.js'
import {fragments} from '../../traffic/fragments.js'
import {traces} from '../../tread.js'
const {abs,hypot}=Math
const flat={height:()=>0,onRoad:()=>true,collides:()=>false,inBounds:()=>true}
const p={dist:0,wheel:0}
const unit=transmission(),scene=new T.Scene()
const ribbons=traces(scene,flat)
function begin(v=0){
 spawn(p,{x:0,z:0,yaw:0,s:{w:3,road:{}}})
 unit.reset();ribbons.reset();p.v=v
 p.x=p.z=p.wheel=p.dist=0
}
const seen=new Set()
function run(hz){
 function input(sec,turn=0,gas=true,hand=false,brake=false){
  const c={gas,brake,hand,turn},steps=Math.ceil(100/hz)
  for(let j=0;j<Math.round(sec*hz);j++){
   for(let sub=0;sub<steps;sub++)physics(p,c,flat,1/(steps*hz))
   unit.step(p,c,1/hz);seen.add(unit.gear)
   assert.ok(unit.rpm>=700&&unit.rpm<=6240)
   if(j%2===0)ribbons.step(p,2/hz,Math.max(0,abs(p.slip)-1,hand?abs(p.v)-3:0))
  }
 }
 begin()
 input(1.3,0,true,true)
 assert.ok(p.burnout>.99&&p.frontSpin&&unit.rpm>5400&&p.wheel===0)
 assert.ok(!p.dist&&!p.v&&!p.rearSpin&&ribbons.count===2)
 input(1)
 assert.ok(p.dist>2.1&&p.v>5&&!p.burnout&&unit.rpm<3100)
 assert.ok(ribbons.count>2)
 begin(17)
 input(1,1,true,true)
 assert.ok(p.slip>5.41&&p.yaw>1.46&&p.yaw<1.62)
 assert.ok(hypot(p.x+4.186,p.z+13.42)<.16)
 input(1.3)
 assert.ok(abs(p.slip)<.04)
 begin(16)
 input(6,-1,true,true)
 assert.equal(p.burnout,0)
 assert.ok(!p.v)
 begin()
 input(22)
 assert.equal(unit.gear,5)
 assert.ok(p.v>34.9)
 input(5.5,0,false,false,true)
 assert.ok(p.v<0&&unit.reverse)
}
for(const hz of [10,24,30,60,90,144])run(hz)
assert.equal(seen.size,5)
const c={x:0,z:0,kind:0,vx:9,vz:7,fx:0,fz:-1,damage:.83,hitX:-.68,hitZ:-2.15,scar:.692,scarX:.63,scarZ:2.23}
assert.equal(lensOutput(c,-.65,-2.13),0)
assert.equal(lensOutput(c,.65,2.2),0)
assert.equal(lensOutput(c,-.65,2.2),1)
assert.equal(lensOutput(p,-.65,-2.13),1)
const f=fragments(scene,flat)
for(let i=0;i<16;i++)f.panel(c,{speed:16},c.hitX,c.hitZ,c.damage)
assert.ok(f.count>120&&f.count<=246)
for(let i=0;i<180;i++)f.step(.1)
assert.equal(f.count,0)
assert.ok(!p.damage&&!p.scar&&!p.missing)
for(const type of ['car','wall','prop'])for(const hard of [false,true]){
 const a=crumple(24000,type,hard)
 assert.ok(a.every(v=>abs(v)<=1)&&a.some(v=>abs(v)>.6))
 assert.ok(a.length>12000)
}
console.log('Highlander · stationary wheelspin, launch, controlled slide and five gears at six frame rates, separate lamp damage and bounded debris')
