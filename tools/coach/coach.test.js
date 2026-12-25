import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {unpack} from '../../coach/data.js'
import {joint,finish} from '../../coach/joint.js'
import {handle,swing} from '../../coach/exterior.js'
import {silhouette} from '../../coach/mask.js'
import {hardware} from '../../coach/rig.js'
import {viewProbe,panorama,aimFace} from '../../coach/probe.js'
import {hardwareSounds,strike} from '../../sound/doors.js'
import {level} from '../../sound/kernels.js'
const V=(...a)=>new T.Vector3(...a)
const src=readFileSync(new URL('../../dist/coach.bin',import.meta.url))
const texture=()=>new T.Texture()
const {rows}=await unpack(src,texture)
await assert.rejects(unpack(src.subarray(0,-16),texture),/Incomplete/)
assert(src.length<6300000)
const used=new Set(),coats=new Set()
let full=0,chase=0
for(const {g,n,count,tail} of rows){
 const {parts,surface,position}=g.attributes
 assert.equal(position.count,n)
 assert.equal(g.index.count,count+tail)
 for(let j=0;j<g.index.count;j+=3){
  const v=g.index.array
  const p=parts.getX(v[j]),k=surface.getX(v[j])
  assert(joint[p]&&k<Object.keys(finish).length)
  used.add(p);coats.add(k)
  for(let i=j;i<j+3;i++){
   assert(v[i]<n)
   assert.equal(p,parts.getX(v[i]))
   assert.equal(k,surface.getX(v[i]))
  }
 }
 g.computeBoundingBox()
 assert(g.boundingBox.max.z<2.48&&g.boundingBox.min.y>=0)
 full+=count/3;chase+=tail/3
}
assert.equal(full,968428);assert.equal(chase,203903)
assert.equal(used.size,joint.length)
assert.equal(coats.size,Object.keys(finish).length)
const plate=new T.Mesh()
plate.position.set(0,.952,2.276)
plate.rotation.x=-.232
const rig=hardware(plate)
const {M}=rig
const shape=silhouette({...rows[0],geo:rows[0].g},rig)
assert.equal(shape.geometry.drawRange.start,rows[0].count)
assert.equal(shape.geometry.index,rows[0].g.index)
function near(a,b){assert(a.distanceTo(b)<1e-6)}
const pin=V(0,1.619,1.93)
const p=V(-.579,1.395,2.025),q=V(-.579,.941,2.176)
for(let frame=0;frame<=53;frame++){
 const v=frame/53
 rig.adjust([v,v,v,v,v],[v,0,0,0])
 for(const [i,t]of rig.pins.entries()){
  const base=V(t.x,t.y,t.z)
  near(base.clone().applyMatrix4(M[i+1]),base)
 }
 const a=q.clone().applyMatrix4(M[5])
 const b=p.clone().sub(q).normalize()
 near(q.clone().applyMatrix4(M[14]),a)
 near(p.clone().applyMatrix4(M[16]),p)
 near(b.clone().transformDirection(M[14]),p.clone().sub(a).normalize())
 near(b.clone().transformDirection(M[16]),p.clone().sub(a).normalize())
 near(pin.clone().applyMatrix4(M[5]),pin)
 near(plate.position.clone().applyMatrix4(M[5]),V().setFromMatrixPosition(plate.matrix))
}
assert(V().setFromMatrixPosition(plate.matrix).y>1.9)
assert(V(-.85,.881,.16).applyMatrix4(M[1]).x< -1.58)
assert(V(.85,.881,.16).applyMatrix4(M[2]).x>1.58)
assert(V(-.799,1.566,.13).applyMatrix4(M[18]).y<1.12)
const kit=[]
for(const z of [-1.3575,1.3575])for(const s of [-1,1]){
 const pivot=new T.Group(),spin=new T.Group()
 pivot.position.set(s*(z<0?.79:.7825),.36,z)
 spin.rotation.x=5.48;spin.scale.x=-s
 if(z<0)pivot.rotation.y=.23
 kit.push({pivot,spin})
}
rig.wheels(kit)
for(const [i,{pivot}]of kit.entries()){
 const hub=pivot.position
 near(hub.clone().applyMatrix4(M[i+6]),hub)
 near(hub.clone().applyMatrix4(M[i+10]),hub)
 near(V(0,1,0).transformDirection(M[i+10]),V(0,1,0))
 assert(M[i+6].determinant()>.99999)
}
for(let i=0;i<15;i++){
 const yaw=i*.639,x=-2386.5,z=-1287.8
 function test(u,d){
  return handle({x:x+u*Math.cos(yaw)+d*Math.sin(yaw),z:z-u*Math.sin(yaw)+d*Math.cos(yaw)},{x,z,yaw})
 }
 assert.equal(test(-2.053,-.57),0)
 const car={x,z,yaw}
 const point=(u,v)=>swing(x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw),car,rig.pins[0],rig.pins[0].angle)
 assert(point(-1.53,-.341)<.01)
 assert(point(-2.053,-.57)>.345**2)
 assert.equal(test(2.053,-.57),1)
 assert.equal(test(-1.481,.763),2)
 assert.equal(test(1.74,.818),3)
 assert.equal(test(0,3.172),4)
 assert.equal(test(-4.4,.367),-1)
}
rig.reset()
const player={x:0,z:0,v:19.4}
const sound=[]
let windy=0
const s=hardwareSounds({player,car:{custom:{rig}}},{
 shot(key){sound.push(key)},player(key,n,build,vol){if(key==='gust-1'&&vol>.01)windy++}
})
s.update(false,false)
rig.target.fill(1);rig.down[0]=1
for(let i=0;i<96;i++){
 rig.advance(1/60,true)
 s.update(false,false)
}
assert(rig.pos.every(x=>x===1))
for(let i=0;i<61;i++){
 rig.advance(1/60,false)
 s.update(true,false)
}
assert(rig.pos.every(x=>x===0))
assert.equal(sound.filter(x=>x==='strike2').length,1)
assert.equal(sound.filter(x=>x==='strike1').length,4)
assert.equal(sound.filter(x=>x==='strike0').length,5)
assert.equal(sound.filter(x=>x==='strike3').length,1)
assert(windy===61)
for(let i=0;i<4;i++)assert(level(strike(i))>.022)


// Check camera axes, rendering ownership, invalidation at a teleport,
// stale maps in low-cost mode, and exclusion of the car's own lights.
const scene=new T.Scene(),root=new T.Group()
scene.add(root)
const lod=new T.LOD();scene.add(lod)
const bulb=new T.Mesh(new T.InstancedBufferGeometry())
bulb.name='Vehicle lamp glow'
scene.add(bulb)
bulb.geometry.instanceCount=38
bulb.userData.traffic=32
let drawing=null,count=0
const trace=new Set(),fx={active:true}
const renderer={
 shadowMap:{needsUpdate:true},
 setRenderTarget(t){drawing=t},getRenderTarget(){return drawing},
 render(s,cam){
  assert.equal(s,scene)
  assert.equal(renderer.shadowMap.needsUpdate,false)
  assert.equal(root.visible,false);assert.equal(lod.autoUpdate,false)
  assert.equal(bulb.geometry.instanceCount,32)
  assert(drawing.scissorTest)
  trace.add(drawing.viewport.x+'/'+drawing.viewport.y)
  count++
 }
}
const cam=new T.PerspectiveCamera(52,1.46,.115,297)
cam.position.set(0,2.36,7.603)
const probe=viewProbe(scene,renderer,{root},fx)
const eye=V(-1301,2.71,410)
for(const {dir,i} of probe.faces){
 aimFace(probe.camera,i,eye)
 near(probe.camera.getWorldDirection(V()),dir)
 const f=eye.clone().addScaledVector(dir,6).project(probe.camera)
 assert(Math.hypot(f.x,f.y)<.00001)
}
for(let i=0;i<61;i++){
 probe.begin(cam,i*16.67,true)
 assert(root.visible&&lod.autoUpdate&&renderer.shadowMap.needsUpdate)
 assert.equal(drawing,null)
 assert.equal(bulb.geometry.instanceCount,38)
 assert(panorama.bcCity.value)
 probe.end();assert.equal(panorama.bcCity.value,null)
}
assert.equal(trace.size,6);assert(count>15&&count<34)
root.position.x+=93;cam.position.x+=93
probe.begin(cam,1350,true)
assert.equal(probe.faces.filter(q=>q.origin.w===1).length,1)
probe.end()
fx.active=false
probe.begin(cam,1420,true)
assert.equal(probe.faces.filter(q=>q.origin.w===1).length,0)
assert.equal(panorama.bcDepth.value,null)
console.log('Highlander ·',full,'triangles,',chase,'moving,',used.size,'parts,',coats.size,'finishes and six reflected views')
