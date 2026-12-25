import assert from 'node:assert/strict'
import {Vector3,DynamicDrawUsage} from 'three'
import {world,canvas} from '../../river/map.js'
import {footbridges} from '../../../footbridges.js'
import {rescueRoutes} from '../../../jobs/storrow.js'
import {boxTruck} from './truck.js'
import {flight} from './debris.js'
import {HIT,FRONT,HEIGHT,HALF,BACK,crossing,truckPose,clock,motion} from './impact.js'

const {g,scene,mat}=await world({streets:false})
canvas()
footbridges(scene,g,mat)
const site=crossing(scene,g,rescueRoutes(g)[0].danger)
const frames=Array.from({length:105},(_,i)=>truckPose(site,i))
assert(site.soffit<site.plateY&&site.plateY<HEIGHT)
assert.equal(HIT,59)
for(const pose of frames.slice(0,HIT)){
 assert(pose.rigid(-HALF,HEIGHT,FRONT)[2]>.6)
 assert(pose.v>19)
}
const [x,top,gap]=frames[HIT].rigid(-HALF,HEIGHT,FRONT)
assert(x<site.edge)
assert(Math.abs(gap)<.001&&top>site.plateY+.19)
assert(frames[60].v>18&&frames[60].run>.5)
assert(frames[74].v>10&&frames[86].v>2)
assert.equal(frames[90].v,0)
assert(frames[103].run>6&&frames[103].run<6.5)
assert(Math.abs(frames[103].heave)<.003)
for(let i=1;i<frames.length;i++){
 const a=frames[i-1],b=frames[i]
 assert(b.run>=a.run&&b.v<=a.v&&b.v>=0)
 assert(Math.abs(b.pitch)<.035&&Math.abs(b.heave)<.045)
 assert(b.time>a.time)
 const speed=(b.run-a.run)/(b.time-a.time)
 assert(speed<=a.v+.0001&&speed>=b.v-.0001)
}
assert.deepEqual(motion(clock(88)),motion(clock(88)))
for(const f of frames.slice(14)){
 const [x,,z]=site.toWorld(0,0,f.z)
 const side=g.parkway.wb.project(x,z).side
 assert(Math.abs(side-1.8)<.4,'Truck must stay inside the westbound lane')
}
console.log('Dartmouth · contact at 59, progressive braking, overhang, ride and momentum passed')

// Check the actual indexed surfaces at every frame used by the edit.
const truck=boxTruck(site),rig=truck.root
const wheels=rig.children.filter(c=>c.isGroup&&c!==truck.body)
assert.equal(wheels.length,4)
const active=rig.children.filter(m=>m.geometry?.attributes?.position?.usage===DynamicDrawUsage&&m.name!=='Tire contact')
assert(active.length>50)
const point=new Vector3(),prev=new Vector3()
function length(mesh,n,stride=1,j=0){
 const a=mesh.geometry.attributes.position
 let distance=0
 for(let i=0;i<=n;i++){
  point.fromBufferAttribute(a,j+i*stride)
  if(i)distance+=point.distanceTo(prev)
  prev.copy(point)
 }
 return distance
}
const sheet=rig.getObjectByName('Rolled aluminum skin')
const channel=rig.getObjectByName('Split channel')
let maxStrain=0,maxChannelStrain=0,bounced=false,firstBounce=0,firstChip=0,lead,peak=0
const {pieces}=truck.wreck
for(const f of frames.slice(14)){
 truck.pose(f)
 const v=new Vector3(-HALF,HEIGHT,FRONT).applyQuaternion(truck.body.quaternion).add(truck.body.position)
 assert(v.distanceTo(new Vector3(...f.rigid(-HALF,HEIGHT,FRONT)))<.00001)
 for(const hub of wheels){
  const {x,y,z}=hub.position
  assert(Math.abs(y-site.road(x,z)-.444)<.0001)
  assert(Math.abs(hub.children[0].rotation.x+f.run/.444)<.001)
 }
 let near=Infinity
 for(const mesh of active){
  const a=mesh.geometry.attributes.position
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
   assert(Number.isFinite(x+y+z))
   if(y>site.soffit)assert(z>site.flange-.003,mesh.name+' intersects girder at '+f.frame)
   if(y>site.plateY&&x<=site.edge)near=Math.min(near,z)
   peak=Math.max(peak,y)
  }
 }
 if(f.frame<HIT)assert(near>.59)
 else assert(Math.abs(near)<.004,'The peel leaves the clearance plate at '+f.frame+' by '+near)
 if(f.frame<=HIT)assert(peak<4.21)
 maxStrain=Math.max(maxStrain,Math.abs(length(sheet,232,31,15)/(BACK-FRONT)-1))
 maxChannelStrain=Math.max(maxChannelStrain,Math.abs(length(channel,139)/(BACK-FRONT-3.704)-1))
 for(const p of pieces){
  if(!p.mesh.visible)continue
  firstChip||=f.frame
  const {mesh,vertices}=p
  for(let i=0;i<vertices.count;i++){
   point.fromBufferAttribute(vertices,i).applyQuaternion(mesh.quaternion).add(mesh.position)
   assert(point.y>=site.road(point.x,point.z)-.002)
   assert(point.z>=-.002)
  }
 }
 const rail=pieces[0]
 const trace=flight(rail,f.time-rail.birth,site)
 if(trace.bounces&&!bounced){
  firstBounce=f.frame
  bounced=trace.vy>0
 }
 if(f.frame===76)lead=sheet.geometry.attributes.position.array.slice()
}
console.log({peak,maxStrain,maxChannelStrain,firstChip,firstBounce})
assert.equal(firstChip,HIT+1)
assert(bounced&&firstBounce>84&&firstBounce<99)
assert(peak>5&&peak<5.7)
assert(maxStrain<.037&&maxChannelStrain<.031)
truck.pose(frames[76])
assert.deepEqual(sheet.geometry.attributes.position.array,lead)
console.log('The two crops can sample frames in any order without changing the strike.')
