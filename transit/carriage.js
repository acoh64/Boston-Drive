import * as T from 'three'
import {random} from '../roads.js'
import {ink,rect} from '../panels.js'
import {dresser} from '../pedestrians.js'
import {crowd} from '../crowd/render.js'
import {carriagePose,cabAngle} from './formation.js'
import {operatorCab} from './operatorCab.js'
import {shellSet} from './carInterior.js'

const {floor,sin,PI}=Math
const parts=[-1,1,0]
function hangSigns(frames,rail){
 const canvas=document.createElement('canvas')
 canvas.width=648;canvas.height=86
 const ctx=canvas.getContext('2d')
 const board=new T.CanvasTexture(canvas)
 board.colorSpace=T.SRGBColorSpace;board.anisotropy=4
 const casework=new T.MeshBasicMaterial({color:0x2d3030})
 const display=new T.MeshBasicMaterial({map:board})
 const casing=new T.BoxGeometry(.121,.214,1.006)
 const screen=new T.PlaneGeometry(.927,.141)
 for(const [j,frame] of frames.entries()){
  const end=parts[j]
  if(!end)continue
  const box=new T.Mesh(casing,casework),panel=new T.Mesh(screen,display)
  box.position.set(-2.251*end,2.859,0)
  panel.position.set(-2.185*end,2.859,0)
  panel.rotation.y=end*PI/2
  frame.add(box,panel)
 }
 let shown=''
 return (t,next)=>{
  const upcoming=next&&rail.locations.get(next.id)?.name
  const flip=floor(rail.clock*.276)%2
  const label=t.stop&&t.opening>.31?t.station:flip&&upcoming?'Next · '+upcoming:t.path.line+'   '+t.destination
  if(shown===label)return
  shown=label
  rect(ctx,0,0,648,86,'#10170d')
  ink(ctx,label.toUpperCase(),324,46,53,617,'#bbdf57','bold 60px monospace')
  for(let j=0;j<84;j+=4)rect(ctx,0,j,648,1,'#182004a0')
  for(let j=0;j<648;j+=4)rect(ctx,j,0,1,86,'#18200499')
  board.needsUpdate=true
 }
}
function joint(group,outer,center,end){
 // Bellows between independently oriented car bodies. Interpolate
 // matching points on the actual door frames, including slope changes.
 const points=[[.42,-.665],[.421,.665],[2.348,.665],[2.546,.577],[2.546,-.577],[2.348,-.665]]
 const a=points.map(([h,z])=>new T.Vector3(-4.064*end,h,z))
 const b=points.map(([h,z])=>new T.Vector3(2.156*end,h,z))
 const N=18,L=points.length,mesh=new T.BufferGeometry(),indices=[],color=[]
 const pos=new T.BufferAttribute(new Float32Array(3*L*(N+1)),3).setUsage(T.DynamicDrawUsage)
 for(let i=0;i<=N;i++){
  for(let j=0;j<L;j++){
   const g=(i%2)?.224:.059
   color.push(g,g*.98,g*.941)
   if(i===N)continue
   const u=i*L+j,v=i*L+(j+1)%L
   indices.push(u,v,u+L,u+L,v,v+L)
  }
 }
 mesh.setAttribute('position',pos)
 mesh.setAttribute('color',new T.Float32BufferAttribute(color,3))
 mesh.setIndex(indices)
 const m=new T.Mesh(mesh,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 m.frustumCulled=false
 m.name='Breda · gangway seals'
 group.add(m)
 const left=new T.Vector3(),right=new T.Vector3(),v=new T.Vector3()
 return ()=>{
  for(let j=0;j<L;j++){
   left.copy(a[j]).applyMatrix4(outer.matrix)
   right.copy(b[j]).applyMatrix4(center.matrix)
   for(let i=0;i<=N;i++){
    v.lerpVectors(left,right,i/N)
    pos.setXYZ(i*L+j,v.x,v.y,v.z)
   }
  }
  pos.needsUpdate=true
 }
}

function riders(group,seats,g){
 const draw=crowd(group,seats.length,{local:true,name:'Green Line · seated riders',contrast:.419})
 const people=seats.map(({seed})=>{
  const rand=random(seed)
  return {...dresser(rand),phone:seed%3===1,bag:false,shades:false,pause:1,alpha:1,
   phase:rand()*6.28,seated:true,motion:0,react:0,range:3,scale:.963+rand()*.061}
 })
 group.traverse(o=>{if(o.isInstancedMesh)o.castShadow=o.receiveShadow=false})
 const point=new T.Vector3()
 return ()=>{
  const time=g.rail.clock
  for(let j=0;j<seats.length;j++){
   const p=people[j],seat=seats[j]
   const {shell,x,y,z,side}=seat
   point.set(x,y+.005,z).applyMatrix4(shell.matrix)
   p.x=point.x;p.base=point.y;p.z=point.z
   p.yaw=shell.rotation.y+(side>0?PI:0)
   p.look=.283*sin(.479*time+p.phase)
  }
  draw(people,g,time)
 }
}
function build(g){
 const group=new T.Group()
 group.name='Type 8 · passenger car'
 const {frames,doors,seats}=shellSet(group)
 const seals=[joint(group,frames[0],frames[2],-1),joint(group,frames[1],frames[2],1)]
 const updatePeople=riders(group,seats,g)
 const signs=hangSigns(frames,g.rail)
 function update(t,next){
  for(const [i,end] of parts.entries()){
   const p=carriagePose(t,end),frame=frames[i]
   frame.position.set(p.x,p.y,p.z)
   frame.rotation.set(0,-p.angle,p.pitch,'YXZ')
   frame.updateMatrix()
  }
  for(const {leaf,x,toward,side} of doors){
   const open=side===(t.island?-1:1)?t.opening:0
   leaf.position.set(x+toward*.599*open,0,side*(1.301+.141*open))
  }
  for(const seal of seals)seal()
  updatePeople()
  signs(t,next)
 }
 return {group,update}
}

export function cabin(g,portal,world){
 let car,cab
 return (watch,room)=>{
  const train=watch?.ride&&watch.angle>=2&&g.rail.trains.find(t=>t.number===watch.number)
  const driving=train&&watch.angle===cabAngle&&watch.game
  if(!driving)cab?.group.removeFromParent()
  if(!train||driving)car?.group.removeFromParent()
  if(!train)return
  const stage=room?world:portal
  if(driving){
   cab??=operatorCab()
   if(cab.group.parent!==stage)stage.add(cab.group)
   cab.update(train,watch.game,g,room)
   return
  }
  car??=build(g)
  if(car.group.parent!==stage)stage.add(car.group)
  car.update(train,watch.next)
 }
}
