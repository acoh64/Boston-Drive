import assert from 'node:assert/strict'
import * as T from 'three'
import {world,canvas} from '../../tools/river/map.js'
import {spawn} from '../../sim.js'
import {extensions} from '../lines/routes.js'
import {northernExpressway} from '../lines/express.js'
import {reserveLines} from '../lines/borders.js'
import {landscapeCuts} from '../lines/earth.js'
import {buildExpressway} from '../lines/bents.js'
import {access} from '../access.js'
import {railwayClock} from '../service.js'
import {site} from './layout.js'
import {buildStations,reserveStations,shelters} from './index.js'

canvas()
const {g,scene,mat}=await world({bands:true,rail:true,express:northernExpressway,prepare:reserveLines})
g.desktop=true
landscapeCuts(g)
const networks=extensions.map(path=>{
 const clock=railwayClock(path)
 return {path,clock,arrival:clock.arrival,gates:access(g,path),platformPeople:new Map()}
})
g.rapid={other:networks}
const stops=networks.flatMap(n=>n.path.stops.filter(stop=>stop.outdoor).map(stop=>site(n.path,stop)))
const detail={subway:[[0,0],...stops.map(s=>s.at(...Object.values(s.plan.doors)[0]))]}
reserveStations(g,detail)
assert.deepEqual(detail.subway,[[0,0]])
buildExpressway(scene,g,mat)
const firstLamp=scene.userData.streetLights?.length||0
const roots=buildStations(scene,g,mat)
const {abs,hypot,min,max}=Math
assert.equal(roots.length,stops.length)
assert(roots.length>=6)
scene.updateMatrixWorld(true)
let riders=0,triangles=0,exits=0,doors=0,textures=0
const camera=new T.PerspectiveCamera()

// Sweep the playable walking corridor and clearance for both consists.
// The clips catch cross-members and canopies that have all three triangle
// vertices outside a corridor but still pass through it.
function clip(points,i,threshold,sign){
 const list=[]
 let left=points.at(-1)
 for(const right of points){
  const l=sign*(left[i]-threshold),r=sign*(right[i]-threshold)
  if(l*r<0)list.push(left.map((u,j)=>u+(right[j]-u)*l/(l-r)))
  if(r>=0)list.push(right)
  left=right
 }
 return list
}
function clearance(mesh,s){
 const {path,d,stop}=s
 const geom=mesh.geometry,p=geom.attributes.position
 assert(p.array.every(Number.isFinite),mesh.name)
 const tri=geom.index.array
 triangles+=tri.length/3
 const coords=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i)
  const [a]=s.local(x,z),c=path.sample(d+a)
  const b=(z-c.z)*c.dx-(x-c.x)*c.dz
  coords.push([a,p.getY(i)-s.y,b,path.offset(d+a)])
 }
 const half=stop.half-1.76,span=stop.half+9.6
 for(const dir of [-1,1]){
  const side=stop.side(dir)
  const local=coords.map(([a,h,b,w])=>[a,h,(dir*b-w)*side])
  const zones=[
   ['walking',half,.102,2.086,1.821,3.556],
   ['train',span,-1.103,2.927,-1.439,1.439]
  ]
  if(stop.id==='sull'&&dir<0)zones.push(['Oak Grove east platform',half,.102,2.086,-3.556,-1.821])
  if(path.layout.blue)zones.push(['pantograph',span,2.918,3.689,-.91,.91])
  for(const [what,L,Y,y,Z,z] of zones)for(let j=0;j<tri.length;j+=3){
   const a=local[tri[j]],b=local[tri[j+1]],c=local[tri[j+2]]
   if(min(a[0],b[0],c[0])>L||max(a[0],b[0],c[0])< -L||
      min(a[1],b[1],c[1])>y||max(a[1],b[1],c[1])<Y||
      min(a[2],b[2],c[2])>z||max(a[2],b[2],c[2])<Z)continue
   let box=[a,b,c]
   for(const [dim,x,sign] of [[0,-L,1],[0,L,-1],[1,Y,1],[1,y,-1],[2,Z,1],[2,z,-1]]){
    box=clip(box,dim,x,sign)
    if(!box.length)break
   }
   const msg=()=>mesh.name+' '+dir+' '+what+' '+JSON.stringify(box.map(q=>q.map(v=>+v.toFixed(3))))
   if(box.length)assert.fail(msg())
  }
 }
}


// A visual lamp halo belongs on an emissive face. Literal offsets for
// repeating glows can otherwise put them in midair beside the fixtures.
function lighting(roots,lamps){
 const faces=[],pos=new T.Vector3(),near=new T.Vector3()
 for(const root of roots)root.traverse(m=>{
  if(!m.isMesh)return
  const {position,finishId}=m.geometry.attributes
  const ids=m.geometry.index.array
  const vertex=i=>new T.Vector3().fromBufferAttribute(position,ids[i])
  for(let j=0;j<ids.length;j+=3){
   if(finishId.getX(ids[j])===16)faces.push(new T.Triangle(vertex(j),vertex(j+1),vertex(j+2)))
  }
 })
 assert(lamps.length>100)
 for(const {x,y,z,ground,power} of lamps){
  assert(y-ground>2.5&&y-ground<7&&power>0)
  pos.set(x,y,z)
  assert(faces.some(t=>abs(t.a.x-x)<36&&abs(t.a.z-z)<36&&
   t.closestPointToPoint(pos,near).distanceTo(pos)<.005),'detached station glow')
 }
}

function doorSightline(root,out,gate){
 const eye=new T.Vector3(out.x,g.height(out.x,out.z)+1.624,out.z)
 const aim=new T.Vector3(gate.x,g.height(gate.x,gate.z)+2.868,gate.z)
 const ray=new T.Raycaster(eye,aim.clone().sub(eye).normalize())
 const hit=ray.intersectObject(root)[0]
 assert(hit&&abs(hit.distance-eye.distanceTo(aim))<.82,root.name+' door '+gate.key)
}

// Test the actual surface beneath a rider's feet, including the tactile
// strip, the full walking lane and both ends of each curved platform.
function paving(root,s){
 const {path,d,stop}=s
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),pos=new T.Vector3()
 ray.far=.074
 const base=root.getObjectByName(stop.name+' · platform and concourse')
 const sides=[[-1,stop.side(-1)],[1,stop.side(1)]]
 if(stop.id==='sull')sides.push([-1,1])
 for(const [dir,side] of sides){
  for(let a=4-stop.half;a<stop.half-2;a+=6.32){
   for(const off of [1.512,1.941,2.641,3.439]){
    const p=path.track(d+a,dir,off*side,path.layout.platformHeight+.056)
    ray.set(pos.set(p.x,p.y,p.z),down)
    assert(ray.intersectObject(base).length,stop.name+' paving at '+a+'/'+off)
   }
  }
 }
}

function waiting(root,s,people){
 const {path,d,stop}=s,{layout}=path
 const slots=[]
 for(let j=0;j<6;j++)for(const door of layout.doorCenters)slots.push((j-2.5)*layout.spacing+door)
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),pos=new T.Vector3()
 let east=0
 assert(people.length>=21&&people.length+48<=121&&people.some(p=>p.seated))
 for(const p of people){
  const [a]=s.local(p.x,p.z),c=path.sample(d+a)
  const b=(p.z-c.z)*c.dx-(p.x-c.x)*c.dz
  const across=(abs(b)-path.offset(d+a))*stop.side(Math.sign(b))
  if(across<0){
   assert(stop.id==='sull'&&b<0)
   east++
  }
  const dist=abs(across)
  assert(Number.isFinite(p.yaw))
  assert(abs(a)<stop.half-2&&abs(p.y-s.y)<.043)
  assert(people.every(q=>q===p||hypot(p.x-q.x,p.z-q.z)>.77))
  if(p.seated){
   assert(dist>4)
   ray.set(pos.set(p.x,p.y+1.419,p.z),down)
   ray.far=.847
   assert.equal(ray.intersectObject(root).length,0,stop.name+' seat')
  }else{
   assert(dist>2.79&&dist<3.4)
   assert(slots.every(x=>abs(x-a)>layout.doorWidth*.5+.21),stop.name+' doorway')
  }
 }
 if(stop.id==='sull')assert(east>=12)
}

// Both lower lanes at Ruggles pass through the concourse. Verify the
// roof clears a twelve-metre bus on both sides of each arch and the
// surface continues across the portals. The two raised curbs beside each
// of the parked buses must leave a clear place for the front door.
function busTransfer(root,s){
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),up=new T.Vector3(0,1,0),pos=new T.Vector3()
 const hall=root.getObjectByName('Ruggles · platform and concourse')
 for(const a of [-8.914,-6.457,.57,7.371,9.482]){
  for(const b of [-60.964,-44.117])for(const j of [-1.536,1.536]){
   const [x,z]=s.at(a,b+j)
   assert(!g.collides(x,z,.32))
   pos.set(x,g.height(x,z)+.208,z)
   ray.set(pos,down)
   ray.far=.196
   assert(ray.intersectObject(hall).length,'bus tunnel paving')
   ray.set(pos,up)
   ray.far=3.265
   assert.equal(ray.intersectObject(hall).length,0,'bus tunnel clearance')
  }
 }
 for(const [a,b] of [[-56.86,-40.491],[-36.2,-40.491],[-49.77,-57.705],[-16.63,-57.705],[-18.897,20.966]]){
  const [x,z]=s.at(a,b)
  assert(!g.collides(x,z,.226),'bus passenger clearance')
  ray.set(pos.set(x,g.height(x,z)+.203,z),down)
  ray.far=.113
  assert(ray.intersectObject(hall).length,'bus curb')
 }
}

// Both headhouses face this street. The corner tower and row of bays
// have their own solids and must also leave a continuous sidewalk.
function massAve(s){
 let closest=Infinity
 for(const [a,b,l,r] of s.plan.bodies){
  for(const i of [a,b])for(const j of [l,r]){
   const road=g.nearest(...s.at(i,j),t=>t.road.n==='Massachusetts Avenue',true)
   if(road)closest=min(closest,road.d-road.s.w)
  }
 }
 assert(closest>3.6&&closest<8,'Massachusetts Avenue street clearance')
}

for(const {path,gates,clock,platformPeople} of networks){
 for(const stop of path.stops){
  const root=roots.find(r=>r.name.startsWith(stop.name+' ·'))
  if(stop.outdoor)assert(root,stop.name)
  for(const dir of [-1,1]){
   const car={}
   spawn(car,gates.park(stop,dir))
   assert(!g.collides(car.x,car.z,1.01),stop.name)
   const out=gates.outside(stop,dir,car)
   const gate=gates.door(out)
   assert.equal(gate?.stop,stop,stop.name)
   if(stop.outdoor)doorSightline(root,out,gate)
   exits++
  }
  if(!stop.outdoor)continue
  const s=site(path,stop)
  const people=platformPeople.get(stop.id)
  waiting(root,s,people)
  paving(root,s)
  if(stop.id==='masta')massAve(s)
  if(stop.id==='rugg')busTransfer(root,s)
  riders+=people.length
  for(const gate of gates.entrances.filter(e=>e.id===stop.id)){
   const [a,b]=s.plan.doors[gate.key]
   const [x,z]=s.at(a,b)
   assert(hypot(gate.x-x,gate.z-z)<.003)
   const [,,sx,sz]=path.gates.find(([id,key])=>id===stop.id&&key===gate.key)
   assert(hypot(sx-x,sz-z)<4.3,stop.name+' street survey')
   assert(g.clearFixture(x,z))
   const q={x:x+Math.sin(gate.yaw)*3.842,z:z+Math.cos(gate.yaw)*3.842}
   assert(!g.collides(q.x,q.z,.261),stop.name+' entry '+gate.key)
   assert.equal(gates.door(q),gate)
   doors++
  }
  camera.position.set(s.x,1.87+s.y,s.z)
  camera.updateMatrixWorld()
  root.update(camera)
  assert(root.children[0].visible)
  let display,meshes=0
  root.traverse(m=>{
   if(!m.isMesh)return
   meshes++
   clearance(m,s)
   const im=m.material.map?.image
   if(im)textures+=im.width*im.height*4
   if(m.name.includes('departure board'))display=m.material.map
  })
  assert.equal(meshes,5,stop.name+' atlas packing')
  const before=display.version
  clock.focus(stop,1,2)
  root.update(camera)
  clock.focus(stop,1,-24)
  root.update(camera)
  assert(display.version>before)
  const after=display.version
  root.update(camera)
  assert.equal(display.version,after)
  assert(shelters[stop.id].length)
  camera.position.x+=1123
  camera.updateMatrixWorld()
  root.update(camera)
  assert(!root.children[0].visible)
 }
}
const lamps=scene.userData.streetLights.slice(firstLamp)
lighting(roots,lamps)
assert.equal(doors,stops.reduce((n,s)=>n+Object.keys(s.plan.doors).length,0))
assert.equal(exits,networks.reduce((n,r)=>n+r.path.stops.length*2,0))
assert(triangles<300000&&textures<22_000_000)
console.log('Open Orange & Blue · '+roots.length+' stations, '+doors+' doors, '+exits+' route exits, '+
 riders+' waiting passengers, '+lamps.length+' lamp positions, '+triangles+' tested triangles')
