import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {canvas} from '../tools/river/map.js'
import {loadCar} from '../car.js'
import {chasePitch,followBoom} from '../chase.js'
import {unpack} from '../coach/data.js'
import {hardware} from '../coach/rig.js'
import {elevation,stance} from '../relief.js'
import {riverDecks} from '../decks.js'
import {span} from '../spans.js'
import {suspension} from '../suspension.js'
import {recordPavement,vehicleSurface} from './pavement.js'

// Use the actual compact car and desktop rig. Only image decoding needs
// a stand-in, as these checks use surface intersections instead of color.
canvas()
const read=name=>new Uint8Array(readFileSync(new URL('../dist/'+name,import.meta.url))).buffer
const load=T.TextureLoader.prototype.loadAsync
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture()
const car=await loadCar(new T.Scene(),read)
T.TextureLoader.prototype.loadAsync=load
const {root,wheels}=car,shadow=root.getObjectByName('Tire contact')
const rig=hardware(new T.Mesh())
const down=new T.Vector3(0,-1,0),flat=()=>0
const city={segments:[],height:elevation(read('relief.bin'))}
const {L}=riverDecks(city)
const mat=new T.MeshBasicMaterial({side:T.DoubleSide})
city.pavement=Object.fromEntries(['road','edge','gold','paint'].map(k=>[k,{mat,tile:8}]))
const bridge=span(new T.Scene(),city,L,mat,()=>{})
const asphalt=bridge.root.getObjectByName('Longfellow Bridge · road')
const deck=vehicleSurface({over:L,driveHeight:L.height})
assert.equal(vehicleSurface({over:L,driveHeight:city.height}),city.height)
assert.equal(vehicleSurface({over:null,driveHeight:flat}),flat)
// The visible diagonal of a twisted panel differs from a bilinear lookup.
// A higher ramp can overlap it in plan without changing the active level.
const ramp={height:()=>4}
const panel=[[-14,3,-13],[2,4,-13],[2,5,3],[-14,3,3]]
recordPavement(ramp,panel)
recordPavement(ramp,panel.map(([x,y,z])=>[x,y+12,z]))
assert.equal(ramp.pavementHeight(-2,-9),4)
assert.equal(ramp.pavementHeight(-10,-1),3.5)
assert.equal(ramp.pavementHeight(-24,-4),4)
root.position.set(-6,4,-5)
car.springs({travel:[0,0,0,0]},null,ramp.pavementHeight)
assert.equal(shadow.geometry.drawRange.count,6,'upper ramp must not receive the shadow')
const edge={height:flat}
recordPavement(edge,[[-5,.006,-5],[0,.006,-5],[0,.006,5],[-5,.006,5]])
root.position.set(0,0,0)
car.springs({travel:[0,0,0,0]},null,edge.pavementHeight)
root.updateMatrixWorld()
const shoulder=new T.Raycaster(new T.Vector3(.79,.36,-1.3575),down)
assert(shoulder.intersectObject(shadow,false).length,'missing shadow past the ramp edge')

const p={x:0,z:0,yaw:0,v:2.35,pitch:0,roll:0}
function sample(height,ride){
 const {x,z,yaw,pitch,roll}=p,pose=stance(height,x,z,yaw)
 root.position.set(x,pose.y+ride.y,z)
 root.rotation.set(pitch+pose.pitch+ride.pitch,yaw,roll+pose.bank+ride.roll,'YXZ')
 car.springs(ride,p,height)
 car.update(0,1.48,pitch<0,'chase')
 rig.wheels(wheels)
 root.updateMatrixWorld()
 assert(shadow.geometry.drawRange.count<=shadow.geometry.index.count)
 for(const [i,{pivot}] of wheels.entries()){
  const hub=pivot.getWorldPosition(new T.Vector3())
  const point=new T.Vector3(pivot.position.x,.36,pivot.position.z)
  point.applyMatrix4(rig.M[i+6]).applyMatrix4(root.matrixWorld)
  assert(point.distanceTo(hub)<1e-6)
  if(height===flat)assert(Math.abs(hub.y-.36)<.001)
  const hit=new T.Raycaster(hub,down).intersectObject(shadow,false)[0]
  assert(hit,'shadow must cover each tire')
  const rise=hit.point.y-height(hub.x,hub.z)
  assert(rise>.002&&rise<.003,'contact shadow clipped or lifted: '+rise)
  if(height===deck){
   const road=new T.Raycaster(hub,down).intersectObject(asphalt,false)[0]
   assert(road&&hit.point.y>road.point.y&&hit.point.y-road.point.y<.004)
  }
  const local=hub.sub(root.position).applyAxisAngle(down,yaw)
  assert(Math.abs(hit.uv.x-.5-local.x/3.4)<1e-6)
  assert(Math.abs(hit.uv.y-.5+local.z/6.2)<1e-6)
 }
}

// Include the measured launch and braking angles, body roll, a diagonal
// grade break at a DEM vertex and a bridge over a much lower road level.
for(const desktop of [false,true]){
 for(const [height,x,z,yaw] of [[flat,0,0,0],[city.height,339.547,-735.9,-3.081],
  [city.height,444,-432,-1.39],[deck,-124.031,-838.449,-1.6732]]){
  const ride=suspension({desktop,onRoad:()=>true,drivingHit:()=>null,driveHeight:height})
  for(const [pitch,roll] of [[0,0],[.0196,0],[-.0379,.013],[.011,-.041]]){
   Object.assign(p,{x,z,yaw,pitch,roll})
   ride.step(p,1/120)
   sample(height,ride)
  }
 }
}

// Actual rear-line visibility at peak squat. Bake the desktop wheel
// transforms from the shader into the chase mesh for a pair of ray tests.
Object.assign(p,{x:0,z:0,yaw:0,pitch:.0196,roll:0})
const ride=suspension({desktop:true,onRoad:()=>true,drivingHit:()=>null,driveHeight:flat})
ride.step(p,1/120);sample(flat,ride)
const {rows:[{g,count,tail}]}=await unpack(read('coach.bin'),()=>new T.Texture())
const {parts,position}=g.attributes,v=new T.Vector3()
for(let i=0;i<position.count;i++){
 const part=parts.getX(i)
 if(part<6||part>13)continue
 v.fromBufferAttribute(position,i).applyMatrix4(rig.M[part])
 position.setXYZ(i,v.x,v.y,v.z)
}
g.setDrawRange(count,tail)
const body=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
body.matrixWorld.copy(root.matrixWorld)
const boom=followBoom({driveHeight:flat})
for(const push of [0,.031]){
 const pitch=chasePitch(0,0,false,push)
 const arm=boom.adjust(p,0,pitch,8.15+p.v*.035+push*2.7,1/60)
 const eye=new T.Vector3(0,arm.rise,arm.back*Math.cos(pitch))
 assert(eye.y>3&&eye.y<3.1)
 for(const side of [-1,1]){
  const dir=new T.Vector3(side*.837,.115,1.61).sub(eye).normalize()
  const hit=new T.Raycaster(eye,dir).intersectObject(body,false)[0]
  assert.equal(parts.getX(hit.face.a),side<0?8:9,'bumper masked lower rear tread')
 }
}
for(const [look,tilt,truck] of [[0,0,true],[Math.PI,0,false],[0,-.18,false],[1,.38,false]]){
 assert.equal(chasePitch(look,tilt,truck,.031),.28+tilt)
}
console.log('Tire contact passed · compact and desktop, launch, braking, terrain, Longfellow and chase visibility')
