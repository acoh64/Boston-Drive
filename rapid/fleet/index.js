import * as T from 'three'
import {batch} from '../../architectural.js'
import {staticGeometry} from '../../staticBuffers.js'
import {finishes} from '../cars/finish.js'
import {signs,black,light,coach,glow,trim,dark} from '../cars/layout.js'
import {silhouettes} from '../cars/shell.js'
import {fleetLayout} from './layout.js'
import {graphics,hasDesk} from './graphics.js'
import {coachwork,door} from './body.js'
import {collector,contact} from './pan.js'
import {saloon} from './saloon.js'

export {fleetLayout} from './layout.js'
const {PI,min,max,abs,exp}=Math

// One instance stream for each independently moving surface. The same
// matrices feed the opaque, transparent and shadow passes. Only the
// occupied portion of a stream is uploaded on each simulation frame.
function streams(root){
 const list=[]
 function stream(source,capacity,casts=false){
  const {geometry,material,name}=source
  // Drop immutable vertex arrays after the first upload. Add the
  // mutable lamp and destination attribute only after registering them.
  const mesh=new T.InstancedMesh(staticGeometry(geometry),material,capacity)
  const flags=material.defines?.FLEET?new T.InstancedBufferAttribute(new Float32Array(capacity*4),4):null
  if(flags)geometry.setAttribute('service',flags.setUsage(T.DynamicDrawUsage))
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.name=name;mesh.count=0;mesh.visible=false;mesh.frustumCulled=false
  mesh.castShadow=casts
  if(casts)mesh.userData.sunCaster=4
  root.add(mesh)
  list.push(mesh)
  function push(matrix,service){
   const i=mesh.count++
   mesh.setMatrixAt(i,matrix)
   if(flags)flags.setXYZW(i,service.route,service.row,service.lamps,service.side)
  }
  return {mesh,push}
 }
 function upload(attr,n){
  attr.clearUpdateRanges()
  attr.addUpdateRange(0,n*attr.itemSize)
  attr.needsUpdate=true
 }
 function begin(){for(const m of list)m.count=0}
 function commit(){
  for(const m of list){
   m.visible=m.count>0
   if(!m.visible)continue
   upload(m.instanceMatrix,m.count)
   const flags=m.geometry.attributes.service
   if(flags)upload(flags,m.count)
  }
 }
 return {stream,begin,commit}
}

// Visible through the glass at street level. An occupied vehicle replaces
// the entire insert, including the floor, with the detailed moving cabin.
function insert(L,material,operator=true){
 const B=batch(T,material.shell,true),f=B.frame(0,0)
 f.block(0,L.platformHeight-.012,0,2*L.nose,.03,2.53,0x707579,coach)
 if(operator){
  f.block(L.cab,L.platformHeight,0,.056,2.231,2.526,0x6c777c,coach)
  f.block(L.cab+.04,1.186,0,.053,1.935,.761,dark,coach)
  f.block(L.cab+.079,2.107,0,.028,.742,.522,black,coach)
  f.block(L.cab+.044,2.478,-.834,.057,.422,.625,0x465462,coach)
  f.block(L.cab+.059,2.152,-.834,.052,.123,.694,trim,coach)
  f.block(L.half-.413,1.149,-.796,.483,.834,.741,0x464948,coach)
  f.block(L.half-.421,1.19,.822,.682,.927,.853,dark,coach)
  f.block(L.half-.277,2.116,.82,.319,.184,.844,0x303538,coach)
  f.block(L.half-.184,2.995,.813,.055,.138,.776,black,coach)
 }else{
  f.block(8.687,1.381,.993,1.416,.194,.464,L.seats,coach)
  f.block(8.687,1.568,1.166,1.416,.437,.108,L.seats,coach)
  f.block(7.929,1.154,.751,.039,2.17,.036,L.poles,coach)
 }
 for(const s of signs){
  f.block(0,3.304,.799*s,2*L.nose,.048,.245,light,glow)
  for(const [x,n,pitch] of L.banks){
   const width=n*pitch
   f.block(x,1.381,.993*s,width,.194,.464,L.seats,coach)
   f.block(x,1.568,1.166*s,width,.437,.108,L.seats,coach)
   for(const q of signs)f.block(x+q*width*.5,1.154,.751*s,.039,2.17,.036,L.poles,coach)
  }
 }
 return B.mesh(L.name+(operator?' · distant seats':' · distant B seats'))
}
function selected(train,watch){
 if(!watch||watch.id!==train.id||watch.cam==='follow')return -1
 if(watch.cam==='cab')return 0
 if(watch.cam!=='platform'||!Number.isFinite(watch.x)||!Number.isFinite(watch.z))return watch.index??0
 let which=-1,near=18*18
 for(let i=0;i<train.cars.length;i++){
  const p=train.cars[i]
  if(!p)continue
  const d=(p.x-watch.x)**2+(p.z-watch.z)**2
  if(d<near){which=i;near=d}
 }
 return which
}
function runtime(root,L,path){
 const {stream,begin,commit}=streams(root)
 const art=graphics(L),material=finishes(art.tex)
 const {skin,glass,front,rear}=coachwork(L,material,art),[leaf,window]=door(L,material,art)
 const body=stream(skin,12,true),panes=stream(glass,12)
 const cabEnds=front&&stream(front,6),vestibules=rear&&stream(rear,6)
 const doors=stream(leaf,48*L.doors,true),windows=stream(window,48*L.doors)
 const seats=stream(insert(L,material),12)
 const bSeats=rear&&stream(insert(L,material,false),6)
 const figure=silhouettes(material)
 figure.name=L.name+' · distant riders'
 const riders=stream(figure,12*L.banks.length*3)
 const overhead=L.blue?collector(L,material,stream):null,airport=path.lookup?.get('aport')
 const car=new T.Object3D(),local=new T.Matrix4(),motion=new T.Matrix4()
 const service={route:0,row:0,lamps:0,side:0}
 let cabin,clock=0,prev,speed=0,accel=0
 function occupant(t,j,watch,dt,lift){
  if(!cabin){
   cabin=saloon(L,material.cabin(),art)
   root.add(cabin.root)
  }
  cabin.root.visible=true
  cabin.root.position.copy(car.position)
  cabin.root.quaternion.copy(car.quaternion)
  const v=t.speed||0,dv=v-speed
  if(prev!==t.id||abs(dv)>2.8||dt>.35)accel=0
  else if(dt>0)accel+=(max(-2.63,min(2.15,dv/dt))-accel)*(1-exp(-7*dt))
  prev=t.id;speed=v
  cabin.update(t,j,watch,dt,clock,accel,art.ids[service.row],lift)
 }
 function draw(t,watch,dt){
  const open=min(1,max(0,t.opening||0)),current=selected(t,watch)
  const lift=overhead?contact(t,airport):0
  service.route=t.dir<0?1:0
  for(let j=0;j<min(6,t.cars.length);j++){
   const p=t.cars[j]
   if(!p)continue
   const sign=j%2?-1:1,side=(t.side??1)*sign
   const amount=t.doorMask?.[j]===false?0:open
   car.position.set(p.x,p.y,p.z)
   car.rotation.set(0,-p.heading+(sign<0?PI:0),sign*(p.pitch||0),'YXZ')
   car.updateMatrix()
   service.row=6*service.route+j
   const cab=hasDesk(L,art.ids[service.row])
   service.lamps=j===0?1:j===5?-1:0
   service.side=amount>.01?side||2:0
   body.push(car.matrix,service)
   panes.push(car.matrix)
   if(cabEnds)(cab?cabEnds:vestibules).push(car.matrix,service)
   if(overhead)overhead(car.matrix,service,lift)
   for(const s of signs){
    const gap=L.leaf*(.5+(side===s||!side?amount:0))
    local.makeRotationY(s<0?PI:0)
    for(const x of L.doorCenters)for(const a of signs){
     local.setPosition(x+a*gap,0,s*1.337)
     motion.multiplyMatrices(car.matrix,local)
     doors.push(motion,service);windows.push(motion)
    }
   }
   if(j===current)occupant(t,j,watch,dt,lift)
   else{
    const benches=cab?seats:bSeats
    benches.push(car.matrix,service)
    for(const [x,n,pitch] of L.banks)for(let k=0;k<3;k++){
     const s=(k+j)%2?-1:1,idx=(j+k*(n-1))%n
     local.makeRotationY(s<0?PI:0)
     local.setPosition(x+(idx-.5*(n-1))*pitch,-.063,-.065*s)
     riders.push(motion.multiplyMatrices(car.matrix,local),service)
    }
   }
  }
 }
 return (trains,watch,dt,indoor)=>{
  material.room.value=indoor?1:0
  clock+=dt
  if(cabin)cabin.root.visible=false
  begin()
  for(let i=0;i<min(2,trains.length);i++)if(trains[i]?.cars)draw(trains[i],watch,dt)
  commit()
  root.visible=!!body.mesh.count
  if(!cabin?.root.visible)prev=undefined
 }
}

// No canvas, texture or geometry is allocated until this line has a
// visible car. Returning to the line reuses its previous buffers.
export function createFleet(mat,path){
 const L=fleetLayout(path.key)
 const root=new T.Group()
 root.name=(L.blue?'Blue':'Orange')+' Line · '+L.name
 root.visible=false
 let run
 function step(trains,watch,dt=0,indoor=false){
  if(!run){
   if(!trains.some(t=>t?.cars?.some(Boolean)))return
   run=runtime(root,L,path)
  }
  run(trains,watch,dt,indoor)
 }
 return {root,step}
}
