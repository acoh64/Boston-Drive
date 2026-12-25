import * as T from 'three'
import {doorCenters,leafWidth,bays,signs} from './layout.js'
import {transfers,numbers} from './decals.js'
import {finishes} from './finish.js'
import {body,leaf,distant,silhouettes} from './shell.js'
import {saloon} from './saloon.js'

export {stockView,doorCenters} from './layout.js'
const {PI,min,max,abs,exp}=Math

// A car's separate streams share one rigid transform. Only the door
// leaves and riders have relative transforms. The city pass sees two
// moving shadow casters regardless of the number of cars in view.
function pool(root,source,capacity,casts=false){
 const {geometry,material}=source
 const mesh=new T.InstancedMesh(geometry,material,capacity)
 const flags=material.defines?.FLEET?new T.InstancedBufferAttribute(new Float32Array(capacity*4),4):null
 if(flags)geometry.setAttribute('service',flags.setUsage(T.DynamicDrawUsage))
 mesh.name=source.name
 mesh.count=0;mesh.visible=false;mesh.frustumCulled=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.castShadow=casts
 if(casts)mesh.userData.sunCaster=4
 root.add(mesh)
 function upload(attr,n){
  attr.clearUpdateRanges()
  attr.addUpdateRange(0,n*attr.itemSize)
  attr.needsUpdate=true
 }
 return {
  mesh,
  push(matrix,service){
   const i=mesh.count++
   mesh.setMatrixAt(i,matrix)
   if(flags)flags.setXYZW(i,service.route,service.row,service.lamps,service.side)
  },
  commit(){
   mesh.visible=mesh.count>0
   if(!mesh.visible)return
   upload(mesh.instanceMatrix,mesh.count)
   if(flags)upload(flags,mesh.count)
  }
 }
}

// One set can pass another on the adjacent track. Each is a six-car
// train of three married pairs with the cabs facing away from the join.
// Metal, glazing and interior lights all use car-specific finishes.
export function createStock(mat){
 const root=new T.Group()
 root.name='Red Line · No. 3 trains'
 const art=transfers(),material=finishes(art.tex),streams=[]
 function stream(source,n,casts){
  const s=pool(root,source,n,casts)
  streams.push(s)
  return s
 }
 const [skin,glass]=body(material,art),[slider,light]=leaf(material,art)
 const count=12,doors=count*doorCenters.length*4
 const shells=stream(skin,count,true),panes=stream(glass,count)
 const sliders=stream(slider,doors,true),windows=stream(light,doors)
 const seats=stream(distant(material),count),people=stream(silhouettes(material),count*10)
 const car=new T.Object3D(),local=new T.Matrix4(),motion=new T.Matrix4()
 const service={route:0,row:0,lamps:0,side:0}
 let cabin,clock=0,lastId,lastSpeed=0,accel=0
 function passenger(train,index,watch,dt){
  if(!cabin){
   cabin=saloon(material.cabin())
   root.add(cabin.root)
  }
  cabin.root.visible=true
  cabin.root.position.copy(car.position)
  cabin.root.quaternion.copy(car.quaternion)
  const speed=train.speed||0,change=speed-lastSpeed
  if(lastId!==train.id||abs(change)>2.8)accel=0
  else if(dt>0){
   const target=max(-2.63,min(2.15,change/dt))
   accel+=(target-accel)*(1-exp(-7*dt))
  }
  lastId=train.id;lastSpeed=speed
  cabin.update(train,index,watch,dt,clock,accel,numbers[service.row])
 }
 function draw(train,watch,dt){
  const open=min(1,max(0,train.opening||0))
  const row=train.dir===-1?6:0
  service.route=train.destination==='Braintree'?2:train.destination==='Alewife'||train.dir===-1?1:0
  const chosen=watch?.id===train.id&&watch.cam!=='follow'
  let selected=chosen?(watch.cam==='cab'?0:watch.index??0):-1
  if(chosen&&watch.cam==='platform'&&Number.isFinite(watch.x)&&Number.isFinite(watch.z)){
   let nearest=18**2
   selected=-1
   for(let j=0;j<train.cars.length;j++){
    const p=train.cars[j]
    if(!p)continue
    const distance=(p.x-watch.x)**2+(p.z-watch.z)**2
    if(distance<nearest){nearest=distance;selected=j}
   }
  }
  for(let j=0;j<min(6,train.cars.length);j++){
   const p=train.cars[j]
   if(!p)continue
   const direction=j%2?-1:1
   const side=(train.side??1)*direction
   car.position.set(p.x,p.y,p.z)
   car.rotation.set(0,-p.heading+(direction<0?PI:0),direction*(p.pitch||0),'YXZ')
   car.updateMatrix()
   service.row=row+j
   service.lamps=j===0?1:j===5?-1:0
   service.side=open>.01?side||2:0
   shells.push(car.matrix,service);panes.push(car.matrix)
   for(const s of signs){
    // Put each pair inside its own pair of wall pockets. The inner and
    // outer faces hide the leaves when fully open, even from the aisle.
    const v=side===s||!side?open:0
    const gap=leafWidth*(.5+v)
    local.makeRotationY(s<0?PI:0)
    for(const x of doorCenters)for(const a of signs){
     local.setPosition(x+a*gap,0,s*1.443)
     motion.multiplyMatrices(car.matrix,local)
     sliders.push(motion,service);windows.push(motion)
    }
   }
   if(j===selected)passenger(train,j,watch,dt)
   else{
    seats.push(car.matrix,service)
    for(let k=0;k<9;k++){
     const s=(k+j)%2?-1:1
     const u=(k*3+j)%7-3
     local.makeRotationY(s<0?PI:0)
     local.setPosition(bays[k%3]+.5*u,0,0)
     people.push(motion.multiplyMatrices(car.matrix,local),service)
    }
   }
  }
 }
 function step(trains,watch,dt=0,indoor=false){
  material.room.value=indoor?1:0
  clock+=dt
  if(cabin)cabin.root.visible=false
  for(const s of streams)s.mesh.count=0
  for(let i=0;i<min(trains.length,2);i++)draw(trains[i],watch,dt)
  for(const s of streams)s.commit()
  root.visible=!!shells.mesh.count
  if(!cabin?.root.visible)lastId=undefined
 }
 return {root,step}
}
