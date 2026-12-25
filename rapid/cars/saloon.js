import * as T from 'three'
import {batch,dice} from '../../architectural.js'
import {panelAtlas,rect,ink} from '../../panels.js'
import {crowd} from '../../crowd/render.js'
import {dresser} from '../../pedestrians.js'
import {bays,floorY,steel,tin,seal,black,chrome,signs,coach,rod} from './layout.js'
import {dotMatrix} from './decals.js'
import {posters} from './posters.js'
import {furnished} from './interior.js'
import {cab} from './cab.js'

const {PI,abs,max,min,sin,cos,atan2}=Math
function hanging(root,material){
 const B=batch(T,material,true),f=B.frame(0,0)
 f.block(0,-.036,0,.064,.068,.063,steel,chrome)
 f.block(0,-.128,0,.046,.105,.018,seal,coach)
 f.block(0,-.139,0,.058,.035,.031,tin,chrome)
 const loop=[[0,-.125,0],[-.019,-.136,0],[-.091,-.241,0],[-.094,-.261,0],[-.076,-.278,0],
  [.076,-.278,0],[.094,-.261,0],[.091,-.241,0],[.019,-.136,0],[0,-.125,0]]
 rod(B,loop,.013,0x27292d,coach,8)
 rod(B,[[-.071,-.278,0],[.071,-.278,0]],.017,0x454447,coach,9)
 const straps=[]
 for(const s of signs)for(const x of bays)for(const dx of [-1.23,-.387,.387,1.23]){
  straps.push({x:x+dx,s,angle:0,rate:0,side:0,velocity:0,phase:1.86*x+2.41*s+dx*.588})
 }
 const handles=new T.InstancedMesh(B.mesh('').geometry,material,straps.length)
 handles.name='No. 3 · hanging grips'
 handles.frustumCulled=false;handles.instanceMatrix.setUsage(T.DynamicDrawUsage)
 root.add(handles)
 const obj=new T.Object3D()
 let prev,train
 return (t,index,dt,clock,acceleration)=>{
  const car=t.cars[index],dir=index%2?-1:1
  const heading=car.heading,delta=prev===undefined?0:heading-prev
  const turn=atan2(sin(delta),cos(delta))
  const reset=dt>.35||train!==t.id||abs(turn)>.24
  train=t.id;prev=heading
  const lateral=reset||dt<=0?0:min(2.6,max(-2.6,turn*t.speed/dt))
  const travel=min(1,t.speed*.136),steps=Math.ceil(min(.25,dt)*100)
  const h=steps?min(.25,dt)/steps:0
  for(let i=0;i<straps.length;i++){
   const strap=straps[i],phase=strap.phase
   if(reset)strap.angle=strap.side=strap.velocity=strap.rate=0
   const a=-dir*acceleration+travel*(.119*sin(6.06*clock+phase)+.052*cos(11.79*clock+phase))
   const b=dir*lateral+travel*.126*sin(5.418*clock+.62*phase)
   const radius=.21+.008*sin(phase)
   for(let k=0;k<steps;k++){
    // Damped physical pendulum with longitudinal and curve acceleration.
    strap.rate+=h*((a*cos(strap.angle)-9.81*sin(strap.angle))/radius-2.9*strap.rate)
    strap.angle+=h*strap.rate
    strap.velocity+=h*((b*cos(strap.side)-9.81*sin(strap.side))/radius-3.28*strap.velocity)
    strap.side+=h*strap.velocity
   }
   obj.position.set(strap.x,3.109,.629*strap.s)
   obj.rotation.set(strap.side,.116*sin(phase)+.09*strap.rate,strap.angle,'ZYX')
   obj.updateMatrix()
   handles.setMatrixAt(i,obj.matrix)
  }
  handles.instanceMatrix.needsUpdate=true
 }
}

function passengers(root){
 const group=new T.Group()
 group.name='No. 3 · commuters'
 root.add(group)
 // Keep both window seats and both mirrored passenger cameras free.
 const seats=[[-6.651,1],[-6.151,-1],[-3.651,1],[-1.5,-1],[1.5,-1],[1.5,1],
  [3.651,-1],[5.651,1],[6.651,-1],[-9.345,1],[-8.845,-1]]
 const standing=[[-1.793,1],[5.901,-1]]
 const draw=crowd(group,seats.length+standing.length,{local:true,name:'No. 3 · riders',contrast:.53})
 const subjects=[],world={}
 group.traverse(o=>{
  if(!o.isInstancedMesh)return
  o.castShadow=o.receiveShadow=false
  delete o.userData.sunCaster
 })
 // The rider mesh is shared across all three levels of detail. Add
 // fluorescent fill so faces stay lit on a midnight river crossing.
 const cloth=group.children[0].material
 const compile=cloth.onBeforeCompile,id=cloth.customProgramCacheKey()
 cloth.customProgramCacheKey=()=>id+'|No. 3 fluorescents'
 cloth.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float skyCar=(normal*mat3(viewMatrix)).y;
   outgoingLight=.34*outgoingLight+diffuseColor.rgb*(.562+.26*skyCar);
   #include <opaque_fragment>
  `)
 }
 let shown
 function moveIn(seed){
  shown=seed
  subjects.length=0
  const r=dice(634+seed*723)
  function person(x,z,yaw,sit){
   const scale=sit?.973+.055*r():.941+.079*r()
   const p={...dresser(r),x,z,yaw,scale,base:floorY+.004,phone:sit&&r()<.39,bag:!sit,
    tilt:.037*r(),shades:false,phase:r()*6.28,read:false,seated:sit,alpha:1,
    pause:1,motion:0,react:0,range:abs(x)>8?19:5}
   p.cup=sit&&!p.phone&&r()<.33
   subjects.push(p)
   return p
  }
  for(const [i,[x,s]] of seats.entries()){
   if(i>0&&r()<.13)continue
   const p=person(x,1.065*s,s>0?PI:0,true)
   p.base+=.017-.543*(p.scale-1)
  }
  for(const [x,s] of standing){
   const p=person(x-.241*s,.563*s,s<0?PI:0,false)
   p.palm=new T.Vector3(-.241/p.scale,1.48/p.scale,-.167/p.scale)
  }
 }
 return (t,index,dt,time,acceleration)=>{
  const seed=index+(t.dir<0?6:0)
  if(shown!==seed)moveIn(seed)
  const sign=index%2?-1:1
  for(const p of subjects){
   const side=p.z>0?1:-1
   p.look=(p.phone?.027:.316)*sin(.685*time+p.phase)+.131*cos(.327*time+p.phase)
   p.tilt=.043*cos(.981*time+p.phase)-sign*side*acceleration*(p.seated?.032:.054)
   p.lean=(p.phone?.088:.017)+.015*sin(time*1.295+p.phase)
  }
  draw(subjects,world,time)
 }
}

function displays(root,B){
 const c=document.createElement('canvas')
 c.width=1024;c.height=188
 const board=new T.CanvasTexture(c)
 board.colorSpace=T.SRGBColorSpace;board.anisotropy=4
 const ctx=c.getContext('2d')
 const inkMat=new T.MeshBasicMaterial({map:board,side:T.DoubleSide,alphaTest:.35})
 const signs3D=batch(T,inkMat),f=B.frame(0,0)
 for(const x of [-2.575,2.575]){
  for(const j of signs)f.block(x,3.239,j*.396,.07,.094,.038,tin,chrome)
  f.block(x,3.006,0,.131,.236,1.048,black,coach)
  f.block(x,3.013,0,.145,.217,1.032,0x333939,coach)
  for(const s of signs){
   const side=B.frame(x,0,0,s)
   signs3D.poly([side.p(-.488,3.04,.075),side.p(.488,3.04,.075),
    side.p(.488,3.207,.075),side.p(-.488,3.207,.075)],0xffffff,0,[0,69/188,1,69/188,1,1,0,1])
  }
 }
 for(const [x,s,z,y] of [[8.986,1,1.19,2.935],[-10.191,-1,0,3.183]]){
  const face=B.frame(x,0,0,s)
  const a=z-.156,b=z+.156
  signs3D.poly([face.p(a,y,.086),face.p(b,y,.086),face.p(b,y+.096,.086),face.p(a,y+.096,.086)],
   0xffffff,0,[0,.004,.235,.004,.235,.334,0,.334])
 }
 root.add(signs3D.mesh('No. 3 · passenger information displays'))
 let last
 return (train,index,watch,dt,clock,id)=>{
  const at=train.at||train.opening>.01
  const destination=train.destination||'Ashmont'
  const current=(train.stop||destination).toUpperCase()
  const time=train.time??clock
  const text=at?current:time%8<5.9?'NEXT  '+current:destination.toUpperCase()
  if(last===text+id)return
  last=text+id
  ctx.clearRect(0,0,c.width,c.height)
  dotMatrix(ctx,text,0,0,1024,120,'#ff4932','#150b0b',6)
  rect(ctx,0,125,241,63,'#dfdfd7')
  ink(ctx,id,120,160,58,223,'#1d1c1b','900')
  board.needsUpdate=true
 }
}

// Allocate one complete, reusable saloon only on first entry. It follows
// the player's car, including the reversed mate of a married pair.
export function saloon(material){
 const root=new T.Group()
 root.name='No. 3 · passenger compartment'
 const B=batch(T,material,true),art=panelAtlas(1792,{pack:true,brightness:.877})
 furnished(B,posters(art))
 const swing=hanging(root,material)
 const riders=passengers(root)
 const signs=displays(root,B)
 const controls=cab(root,B,art,material)
 art.finish(root,'No. 3 · cards and diagrams')
 root.add(B.mesh('No. 3 · saloon and cab'))
 root.traverse(o=>{o.castShadow=o.receiveShadow=false})
 function update(train,index,watch,dt,clock,acceleration,number){
  swing(train,index,dt,clock,acceleration)
  riders(train,index,dt,clock,acceleration)
  signs(train,index,watch,dt,clock,number)
  controls(train,index,watch,dt,clock,acceleration,number)
 }
 return {root,update}
}
