import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {elevation,drape,stance,groundObjects} from '../../relief.js'
import {physics} from '../../sim.js'
import {applySurvey,fineFronts} from '../../neighborhoods.js'

const read=name=>readFileSync(new URL('../../dist/'+name,import.meta.url))
const close=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<=eps,[a,b,eps].join(' vs '))
const bytes=read('relief.bin')
assert.equal(bytes.length,1200*1024*2)
const height=elevation(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length))
assert.throws(()=>elevation(new ArrayBuffer(8)))
// A saddle distinguishes the actual diagonal from a bilinear interpolation.
const demo=new Uint16Array(1200*1024)
demo[0]=400;demo[1]=1200;demo[1200]=800;demo[1201]=3600
const sample=elevation(demo.buffer)
close(sample(-8800,-8100),4)
close(sample(-7869,-7917),7)
close(sample(-7866,-7914),10)
close(sample(-7863,-7911),23)
for(const [x,z,y] of [[193,-366,2.25],[817,-483,29.21],[-1596,-3228,31.05],
 [-3741,-2151,5.44],[-3952,-4776,7.99],[2400,2340,38.64],[-1338,-51,.01]]){
 close(height(x,z),y,.1)
}

// Every emitted patch must stay on one planar DEM triangle. Check clipping
// at exact grid corners, both windings, oblique streets and shoreline slivers.
function area(p,n){
 let sum=0
 for(let i=2;i+3<n;i+=2)sum+=(p[i]-p[0])*(p[i+3]-p[1])-(p[i+1]-p[1])*(p[i+2]-p[0])
 return sum/2
}
let signed,total,pieces=0
const split=drape((p,n)=>{
 assert(n>=6&&n<=p.length&&n%2===0)
 const a=area(p,n)
 signed+=a;total+=Math.abs(a);pieces++
 let x=0,z=0,y=0
 for(let i=0;i<n;i+=2){
  x+=p[i];z+=p[i+1];y+=height(p[i],p[i+1])
 }
 const count=n/2
 close(height(x/count,z/count),y/count,1e-6)
 for(const [u,v] of [[1,0],[0,1],[1,1]]){
  const cell=Math.floor((u*x+v*z)/count/12)
  for(let i=0;i<n;i+=2){
   const offset=u*p[i]+v*p[i+1]-cell*12
   assert(offset>=-1e-6&&offset<=12+1e-6,'Facet crosses a terrain seam')
  }
 }
})
for(const p of [[0,0,12,0,0,12],[-12,0,24,0,0,-36],[782,-502,847,-407,740,-445],
 [-1899.5,-3200,-1451,-3672,-1700.2,-3200.5],[-4200,-920,3150,450,-4201,-916],
 [-487.75,-123.4,444.75,38.9,444.8,38.94]]){
 signed=total=0
 split(...p)
 close(signed,area(p,6),1e-6)
 close(total,Math.abs(area(p,6)),1e-6)
}
assert(pieces>500)
// On level water only, permit a single polygon to span many cells. The
// optimization must check samples in the interior as well as the perimeter.
const pond=new Uint16Array(1200*1024)
const surface=elevation(pond.buffer)
let patches=0
const water=drape(()=>patches++,surface.level)
water(0,0,120,0,0,120)
assert.equal(patches,1)
pond[662*1200+658]=150
patches=0
water(0,0,120,0,0,120)
assert(patches>1)

// Body pose in the renderer's YXZ convention. The suspension does not
// distort wheelbase or track when steering across an inclined plane.
const plane=(x,z)=>12+.045*x-.095*z
for(const yaw of [0,.43,Math.PI/2,Math.PI,-1.33]){
 const {y,pitch,bank}=stance(plane,4,-9,yaw)
 close(y,plane(4,-9))
 close(Math.tan(pitch),.095*Math.cos(yaw)-.045*Math.sin(yaw))
 close(Math.tan(bank),.045*Math.cos(yaw)+.095*Math.sin(yaw))
 const wheels=[]
 for(const z of [-1.3575,1.3575])for(const x of [-.7875,.7875]){
  const w=new T.Vector3(x,0,z).applyEuler(new T.Euler(pitch,yaw,bank,'YXZ')).add(new T.Vector3(4,y,-9))
  close(w.y,plane(w.x,w.z),.001)
  wheels.push(w)
 }
 close(wheels[0].distanceTo(wheels[1]),1.575)
 close(wheels[0].distanceTo(wheels[2]),2.715)
}
const crest=stance((x,z)=>10-z*z,0,0,0)
close(crest.y,10-1.3575**2);close(crest.pitch,0);close(crest.bank,0)

// Equal throttle, surface and duration. At 10% grade, gravity overcomes
// rolling resistance at low speed, but a parked car still holds position.
function drive(slope,v,controls,steps=100){
 const car={x:0,z:0,v,yaw:0,pitch:0,roll:0,steer:0,steering:0,delay:0,dist:0,wheel:0}
 const road={height:(x,z)=>-slope*z,onRoad:()=>true,inBounds:()=>true,collides:()=>false}
 for(let k=0;k<steps;k++)assert.equal(physics(car,{turn:0,...controls},road,.01),null)
 close(-car.z,car.dist/Math.hypot(1,slope))
 close(car.wheel*.36,car.dist)
 return car
}
const speeds=[.1,0,-.1].map(s=>drive(s,0,{gas:true}).v)
assert(speeds[0]+.8<speeds[1]&&speeds[1]+.8<speeds[2])
const gain=9.81*Math.sin(Math.atan(.1))
close(drive(-.1,5,{},1).v-drive(.1,5,{},1).v,.02*gain)
assert(drive(-.1,5,{}).v>5&&drive(.1,5,{}).v<5)
for(const s of [.1,-.1]){
 const parked=drive(s,0,{hand:true,gas:true})
 assert.equal(parked.dist,0)
 const stopped=drive(s,8,{hand:true})
 assert(stopped.brake&&stopped.v===0&&stopped.dist>0&&stopped.dist<3)
}

// Global vertices follow the relief independently. Local objects and
// instances retain their internal proportions and apply elevation once.
const material=new T.MeshLambertMaterial()
const object=new T.Group(),child=new T.Mesh(new T.BoxGeometry(),material)
object.position.set(3,1,7);object.add(child)
const inst=new T.InstancedMesh(child.geometry,material,1)
inst.setMatrixAt(0,new T.Matrix4().makeTranslation(-2,4,-11))
const mesh=new T.Mesh(new T.PlaneGeometry(2,1),material)
mesh.geometry.computeBoundingSphere()
groundObjects([object,inst,mesh],plane)
close(object.position.y,1+plane(3,7));close(child.position.y,0)
close(inst.instanceMatrix.array[13],4+plane(-2,-11),1e-5)
assert.equal(mesh.geometry.boundingSphere,null)
const pos=mesh.geometry.attributes.position
close(pos.getY(0),.5+plane(pos.getX(0),pos.getZ(0)),1e-5)

const {buildings}=JSON.parse(read('city.json'))
const rows=JSON.parse(gunzipSync(read('facades.bin')))
applySurvey(buildings,rows)
assert.equal(buildings.filter(b=>b.survey).length,rows.length)
let hill=0,parts=0
for(const [i,x,z,n,zone,wall,stories,roof,eave,peak,year,style,units,houses] of rows){
 const s=buildings[i].survey
 assert.deepEqual(s,{i,hill:zone==='b',wall,stories,roof,eave,peak,year,style,units,houses})
 if(s.hill)hill++
 assert(units<=houses.length)
 parts+=houses.length
}
assert(rows.length>15000&&hill>500&&parts>900)

// One combined row of houses, a shop, a Victorian timber building, and a
// protected tower. All vertex channels and finish IDs should survive batching.
const sampleBuildings=[0,30,60,90].map(x=>{
 const p=[[x,0],[x+18,0],[x+18,8],[x,8]]
 return {p,h:x===90?47:12,e:12,seed:x+4,wood:x===60,store:x===30,
  front:{a:p[0],b:p[1],i:0,L:18,u:1,v:0,space:x===60?1.2:2,secondary:[0,1]}}
})
const homes=[[4,4,'stone',3,'mansard',12,14,1890,'ROW'],[13,4,'brick',4,'flat',12,12,1900,'ROW']]
const fixture=[
 [0,0,0,4,'b','brick',4,'flat',12,13,1890,'ROW',2,homes],
 [1,30,0,4,'c','brick',3,'flat',11,13,1920,'RETAIL-STORE',0,[]],
 [2,60,0,4,'c','clapboard',2.5,'gable',8,11,1900,'VICTORIAN',0,[]],
 [3,90,0,4,'b','stone',4,'flat',12,13,1890,'',0,[]]
]
for(const key of [1,2,3]){
 const stale=fixture[0].slice()
 stale[key]++
 applySurvey(sampleBuildings,[stale])
 assert(!sampleBuildings[0].survey)
}
applySurvey(sampleBuildings,fixture)
assert.deepEqual(sampleBuildings.map(b=>b.h),[13,11,11,47])
assert.equal(sampleBuildings[2].e,8)
assert(!fineFronts(T,material,[],plane))
const fronts=fineFronts(T,material,sampleBuildings.slice(0,3),plane)
assert(fronts.isMesh&&fronts.material===material)
const geom=fronts.geometry,{position,finishId}=geom.attributes
for(const attr of Object.values(geom.attributes)){
 assert.equal(attr.count,position.count)
 assert(attr.array.every(Number.isFinite))
}
assert(geom.index.count>300&&geom.index.count%3===0)
assert(geom.index.array.every(i=>i<position.count))
for(const id of [1,2,3,5,8,11])assert(finishId.array.includes(id),'Missing façade material '+id)
geom.computeBoundingBox()
assert(geom.boundingBox.min.x<1&&geom.boundingBox.max.x>77)
assert(geom.boundingBox.min.y>9&&geom.boundingBox.max.y<35)
console.log('Terrain checks passed', {pieces,speeds:speeds.map(x=>x.toFixed(2)),facades:rows.length,hill,parts})
