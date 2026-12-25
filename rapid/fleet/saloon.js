import * as T from 'three'
import {batch,dice} from '../../architectural.js'
import {staticGeometry} from '../../staticBuffers.js'
import {crowd} from '../../crowd/render.js'
import {dresser} from '../../pedestrians.js'
import {signs,black,chrome,coach,steel,seal,rod} from '../cars/layout.js'
import {furniture,partition,vestibule} from './interior.js'
import {hasDesk} from './graphics.js'
import {annunciators,desk} from './cab.js'

const {PI,abs,min,max,cos,sin,atan2}=Math
const clamp=(v,k)=>min(k,max(-k,v))

// The 1400 has yellow handrails with suspended handholds. The Siemens
// car uses continuous polished bars. Integrate the pendulums in car
// coordinates so a reversed car leans in the same world direction.
function straps(root,material,L){
 const B=batch(T,material,true),f=B.frame(0,0)
 f.block(0,-.041,0,.056,.076,.06,seal,coach)
 f.block(0,-.134,0,.039,.107,.014,black,coach)
 f.block(0,-.138,0,.053,.023,.032,steel,chrome)
 const handle=[[0,-.133],[-.021,-.143],[-.084,-.236],[-.092,-.258],[-.082,-.273],[-.059,-.279],
  [.059,-.279],[.082,-.273],[.092,-.258],[.084,-.236],[.021,-.143],[0,-.133]]
 rod(B,handle.map(([x,y])=>[x,y,0]),.013,0xffbf1a,coach,9)
 rod(B,[[-.059,-.279,0],[.059,-.279,0]],.017,0xffd529,coach,10)
 const links=[]
 for(const s of signs)for(const [x,n,step] of L.banks){
  for(let i=0;i<n;i++)links.push({s,x:x+(i-(n-1)*.5)*step,
   sway:0,speed:0,roll:0,rate:0,seed:x*.21+s*.751+i*.35})
 }
 const mesh=new T.InstancedMesh(B.mesh('').geometry,material,links.length)
 mesh.name=L.name+' · handholds'
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 root.add(mesh)
 const item=new T.Object3D()
 return (dt,clock,travel,accel,lateral,reset)=>{
  const steps=Math.ceil(min(.25,dt)*100),h=steps?min(.25,dt)/steps:0
  for(let i=0;i<links.length;i++){
   const a=links[i]
   if(reset)a.rate=a.roll=a.sway=a.speed=0
   const length=.213+.014*cos(a.seed)
   const along=-accel+travel*.098*sin(6.03*clock+a.seed)
   const across=lateral+travel*.137*cos(7.39*clock+a.seed)
   for(let j=0;j<steps;j++){
    a.speed+=h*((along*cos(a.sway)-9.81*sin(a.sway))/length-3.1*a.speed)
    a.sway+=h*a.speed
    a.rate+=h*((across*cos(a.roll)-9.81*sin(a.roll))/length-3.1*a.rate)
    a.roll+=h*a.rate
   }
   item.position.set(a.x,3.096,.639*a.s)
   item.rotation.set(a.roll,.087*sin(a.seed)+.074*a.speed,a.sway,'ZYX')
   item.updateMatrix()
   mesh.setMatrixAt(i,item.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
}

// The platform and street share Boston Drive's character rig. Here the
// overhead light troughs give it a neutral fill even in the tunnel.
function passengers(root,L){
 const group=new T.Group()
 group.name=L.name+' · commuters';root.add(group)
 const seats=[],posts=[]
 for(const [x,n,pitch] of L.banks){
  if(x<-L.aisle)seats.push([x,1],[x-pitch,-1])
  else if(L.blue)seats.push([-5.5*pitch,-1],[-4.5*pitch,1],[5.5*pitch,-1],[4.5*pitch,1])
  else{
   const a=Math.sign(x)
   seats.push([x+a*2*pitch,a],[x-a*3*pitch,-a],[x+a*4*pitch,-a],[x-a*4*pitch,a])
  }
 }
 const end=L.blue?2.739:1.081
 posts.push([end,1],[-end,-1])
 const draw=crowd(group,seats.length+posts.length,{name:L.name+' · riders',local:true,contrast:.49})
 group.traverse(o=>{if(o.isInstancedMesh)delete o.userData.sunCaster})
 const mat=group.children[0].material,load=mat.onBeforeCompile
 mat.customProgramCacheKey=()=> 'rapid rider · overhead light'
 mat.onBeforeCompile=function(shader,renderer){
  load.call(this,shader,renderer)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float crown=(normal*mat3(viewMatrix)).y;
   outgoingLight=.33*outgoingLight+diffuseColor.rgb*(.598+.25*crown);
   #include <opaque_fragment>
  `)
 }
 const riders=[],world={}
 let last
 function assign(row){
  last=row
  const r=dice(237+row*1043+(L.blue?681:0))
  riders.length=0
  function person(x,s,sit){
   const scale=sit?.972+.047*r():.941+.063*r()
   const p={...dresser(r),x,z:(sit?1.008:.545)*s,yaw:sit?(s>0?PI:0):(s>0?0:PI),scale,
    base:1.14+(sit?.009-.543*(scale-1):0),phone:sit&&r()<.45,bag:!sit,
    tilt:0,shades:false,phase:r()*2*PI,read:false,seated:sit,alpha:1,
    pause:1,motion:0,react:0,range:abs(x)>8?19:5}
   p.cup=sit&&!p.phone&&r()<.314
   riders.push(p)
   return p
  }
  for(const [i,[x,s]] of seats.entries())if(i===0||r()>.143)person(x,s,true)
  for(const [x,s] of posts){
   const p=person(x-.216*s,s,false)
   p.palm=new T.Vector3(-.216/p.scale,1.428/p.scale,-.158/p.scale)
  }
 }
 function update(t,j,clock,accel,lateral){
  const row=j+(t.dir<0?6:0)
  if(last!==row)assign(row)
  for(const p of riders){
   const s=Math.sign(p.z)
   p.look=(p.phone?.027:.282)*sin(.756*clock+p.phase)+.091*cos(.322*clock+p.phase)
   p.tilt=.032*cos(.872*clock+p.phase)-s*accel*(p.seated?.028:.051)
   p.lean=(p.phone?.085:.017)+.013*sin(1.32*clock+p.phase)+s*lateral*(p.seated?.016:.023)
  }
  draw(riders,world,clock)
 }
 return {group,update}
}
export function saloon(L,material,art){
 const root=new T.Group()
 root.name=L.name+' · passenger compartment'
 const B=batch(T,material,true)
 const printed=new T.MeshBasicMaterial({map:art.tex,alphaTest:.4,side:T.DoubleSide,color:0xe8e9e8})
 const cards=batch(T,printed)
 const changeSeats=furniture(root,B,cards,material,L,art)
 const signs=annunciators(root,B,L)
 const cab=new T.Group(),other=new T.Group()
 const A=batch(T,material,true),decals=batch(T,printed)
 partition(A,decals,L,art)
 const controls=desk(cab,A,L,material)
 cab.add(A.mesh(L.name+' · operator bulkhead'),decals.mesh(L.name+' · cab cards'))
 if(!L.blue){
  const end=batch(T,material,true),labels=batch(T,printed)
  vestibule(end,labels,L,art)
  other.add(end.mesh(L.name+' · trailer vestibule'),labels.mesh(L.name+' · vestibule cards'))
 }
 root.add(cab,other)
 const swing=L.blue?null:straps(root,material,L)
 root.add(B.mesh(L.name+' · saloon'),cards.mesh(L.name+' · cards and route maps'))
 let riders,prev,vehicle,index
 root.traverse(o=>{
  o.castShadow=o.receiveShadow=false
  if(o.isMesh)staticGeometry(o.geometry)
 })
 function update(t,j,watch,dt,clock,accel,id,lift){
  cab.visible=hasDesk(L,id)
  other.visible=!cab.visible
  changeSeats(cab.visible)
  const heading=t.cars[j].heading,delta=heading-(prev??heading)
  const turn=atan2(sin(delta),cos(delta)),speed=t.speed||0,dir=j%2?-1:1
  const reset=dt>.35||vehicle!==t.id||index!==j||abs(turn)>.24
  vehicle=t.id;prev=heading;index=j
  const lateral=reset||dt<=0?0:dir*clamp(turn*speed/dt,2.64)
  if(swing)swing(dt,clock,min(1,speed*.114),dir*accel,lateral,reset)
  if(watch.cam!=='cab'&&!riders){
   riders=passengers(root,L)
   riders.group.traverse(o=>{o.castShadow=o.receiveShadow=false})
  }
  if(riders){
   riders.group.visible=watch.cam!=='cab'
   if(riders.group.visible)riders.update(t,j,clock,dir*accel,lateral)
  }
  signs(t,j,clock)
  if(cab.visible)controls(t,watch,id,lift)
 }
 return {root,update}
}
