import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {consoleState,setHands,speedAngle,tachAngle} from '../../cockpit/state.js'
import {unpackCabin} from '../../cockpit/data.js'
import {articulations} from '../../cockpit/interior.js'
import {clockString,tripString} from '../../cockpit/panels.js'
import {indicators} from '../../cockpit/relay.js'
import {climatePanel,adjustClimate} from '../../cockpit/climate.js'
import {inserts,mirrorProjection} from '../../cockpit/mirrors.js'
import {angle} from '../../sim.js'

const {abs,PI,atan2}=Math,tau=PI*2
const near=(a,b,r=.001)=>assert(abs(a-b)<r,a+' vs '+b)
const bytes=readFileSync(new URL('../../dist/cabin.bin',import.meta.url))
const asset=()=>new T.Texture()
assert(bytes.byteLength<5500000)
const {rows,textures}=await unpackCabin(bytes,asset)
assert.equal(rows.reduce((n,r)=>n+r.count/3,0),575845)
assert.equal(textures.length,37)
await assert.rejects(unpackCabin(bytes.subarray(0,bytes.length-20),asset),/Incomplete/)
const root=new T.Group(),joints=articulations(root)
const tags=new Set()
for(const {geo,motion,count,n,map,sheen,norm}of rows){
 assert(joints[motion])
 for(const slot of [map,norm,sheen])assert(slot===-1||textures[slot])
 assert.equal(geo.index.count,count)
 for(const i of geo.index.array)assert(i>=0&&i<n)
 for(const a of Object.values(geo.attributes))assert.equal(a.count,n)
 const {cabin}=geo.attributes
 for(let i=0;i<n;i++)tags.add(cabin.getY(i))
 geo.computeBoundingBox()
 const {min,max}=geo.boundingBox
 assert(min.x>-.83&&max.x<.83&&min.y>.32&&max.y<1.65&&min.z>-1.16&&max.z<2.12)
}
assert.equal(tags.size,14)
function nearestTip(name){
 const r=rows.find(q=>q.motion===name&&q.kind==='hand'),j=joints[name]
 const p=r.geo.attributes.position
 let tip=new T.Vector3()
 for(let i=0;i<p.count;i++){
  const q=new T.Vector3().fromBufferAttribute(p,i).sub(j.anchor)
  if(q.lengthSq()>tip.lengthSq())tip=q
 }
 tip.applyQuaternion(j.quaternion)
 return atan2(tip.y*j.axis.z-tip.z*j.axis.y,tip.x)
}
for(let i=0;i<=100;i++){
 const u=i*.01
 setHands(joints,{speed:147*u,rpm:u*8000,remaining:u,coolant:u,blades:u,stalk:1,lever:3},u*.28)
 for(const [label,theta]of [['mph',speedAngle(u*147)],['rpm',tachAngle(u*8000)],['fuel',-44+88*u],['temp',-47+94*u]]){
  near(angle(nearestTip(label)-theta*tau/360),0,.002)
 }
}
near(speedAngle(80),90)
assert.equal(speedAngle(200),speedAngle(140))
assert.equal(clockString(0),'12:00')
assert.equal(clockString(23.999),'12:00')
assert.equal(clockString(17.25),' 5:15')

const p={v:12,dist:0,yaw:0,x:0,z:0,steer:0,steering:0},g={player:p}
const {d,step,readout}=consoleState(g),input={},gear={rpm:2397,load:.34}
for(let i=0;i<5000;i++){
 p.dist+=.24
 step(.02,input,gear,.76)
}
near(d.speed,26.8432);near(d.rpm,2397)
assert(d.coolant>.47&&d.coolant<.58&&d.remaining<.728&&d.remaining>.68)
assert.equal(tripString(d),'   0.7')
assert.equal(d.bulb,0)
readout(true)
assert.equal(tripString(d),'   0.0')
readout()
assert.equal(tripString(d),'   0.7')
p.v=-4
step(.41,input,gear,.76)
assert.equal(d.selector,'R')
near(d.lever,1,.03)
g.onFoot={}
step(1,input,gear,1)
near(d.lever,0)
assert.equal(d.selector,'P')
delete g.onFoot
p.v=8
for(const side of [-1,1]){
 let credit=0
 g.manners={mark(id,points){assert.equal(id,'signal');credit+=points}}
 const ticks=[]
 const sig=g.indicator=indicators(g,v=>ticks.push(v))
 const second=(frames,turn=0)=>{
  p.steering=turn
  for(let k=0;k<frames;k++){
   p.yaw=angle(p.yaw+.029*turn)
   p.x-=.16*Math.sin(p.yaw);p.z-=.16*Math.cos(p.yaw)
   sig.step(.02)
  }
 }
 p.yaw=-side*(PI-.12)
 sig.select(side)
 assert.equal(sig.lamps.left,side===-1);assert.equal(sig.lamps.right,side===1)
 second(43)
 assert.deepEqual(ticks,[true,false,true])
 second(51,-side)
 assert.equal(sig.mode,side)
 second(12)
 assert.equal(sig.mode,0);assert.equal(credit,-6)
 sig.select(side);second(51,-side);second(12)
 assert.equal(sig.mode,0);assert.equal(credit,-6)
 sig.select(side);second(25,side);second(15)
 assert.equal(sig.mode,0)
 sig.select(2)
 assert(sig.lamps.left&&sig.lamps.right&&sig.lamps.hazard)
 second(42,-side);second(75)
 assert.equal(sig.mode,2);assert.equal(credit,-6)
 sig.select(2);assert(!sig.lamps.hazard)
 sig.select(side);p.x+=48;sig.step(.02);assert.equal(sig.mode,0)
}
const heater=climatePanel(),panel=heater.p
const wet={wet:1,snow:0,season:1,condition:'storm'}
const advance=(n,sheltered=false)=>{for(let i=0;i<n;i++)heater.step(.02,wet,sheltered,14)}
advance(12)
assert(panel.cool&&panel.fan===2&&panel.vent===3&&panel.wiper>.5)
advance(200,true)
assert(panel.film<.05&&panel.phase===0&&panel.wiper===0)
advance(30);assert(panel.film>.8)
heater.select('blades',true)
advance(75)
assert.equal(panel.wiper,0)
advance(84)
assert(panel.idle>=1.5)
heater.select('fan',true);heater.select('fan',true);heater.select('recirc')
advance(401)
assert(panel.mist>.41)
heater.select('fan',true)
heater.select('vent');heater.select('mix');heater.select('mix')
advance(280)
assert(panel.mist<.04)
adjustClimate(joints,panel)
for(const k of ['mix','vent','fan']){
 const q=joints[k].quaternion
 near(q.length(),1);assert(q.w<.999)
}

// Door cameras face their respective shoulders. With a 2.6 m following
// gap the center mirror sees the vehicle behind, both side ones see
// adjacent lanes, independent of world bearing or road bank.
for(const def of inserts){
 const {aim}=mirrorProjection(def)
 for(const yaw of [0,-1.52,2.63]){
  root.position.set(-2341,5,-834)
  root.rotation.set(.08,yaw,-.073,'YXZ')
  const camera=aim(root)
  const spot=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(root.quaternion).add(root.position).project(camera)
  const a=spot(3.43*def.side,1.25,4.9)
  assert(abs(a.x)<.858&&abs(a.y)<.78&&abs(a.z)<1)
  if(def.side)assert(abs(spot(-def.side*3.43,1.25,4.9).x)>1)
 }
}
console.log('Highlander · 575,845 interior triangles, pointers, trip, turn signals, heater, wipers and three mirrors')
