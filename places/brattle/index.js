import * as T from 'three'
import {buildFront} from './front/index.js'
import {buildLot} from './lot/index.js'
import {buildRoom} from './room/index.js'
import {plan} from './plan.js'
import {browse} from './browse.js'

export {westStreet} from './west.js'
export const brattle={...plan,model}

// Keep a sealed face on the near survey. The real house streams in on
// approach. A small stand-in sits behind the glazing until the player
// reaches the sidewalk, so the first drive doesn't build 3 rooms.
export function block(scene,g,mat){
 if(!g.brattle)return
 // Lighting listens for streamed meshes on LOD containers.
 const origin=new T.LOD(),site=g.brattle
 origin.autoUpdate=false
 origin.name='9 West Street · Brattle Book Shop'
 origin.position.set(plan.x,plan.y,plan.z)
 origin.rotation.y=plan.yaw
 let tick,open=0,last
 const root=new T.LOD()
 function showHouse(){
  if(!site.front){
   site.front=buildFront(origin)
   site.front.backdrop.visible=!site.room
   origin.updateMatrixWorld(true)
  }
 }
 function showLot(){
  if(!tick){
   tick=buildLot(origin,mat)
   origin.updateMatrixWorld(true)
  }
 }
 root.name='West Street · sale lot and storefront'
 root.add(origin)
 scene.add(root)
 root.update=camera=>{
  const pos=camera.matrixWorld.elements
  const dist=(pos[12]-plan.x)**2+(pos[14]-plan.z)**2
  origin.visible=dist<590**2
  if(!origin.visible)return
  showHouse()
  if(dist<170**2)showLot()
 }
 site.open=(dt,t,d,gap)=>{
  if(d<130)showLot()
  if(d<152)showHouse()
  if(!site.front)return
  const {door,backdrop}=site.front
  const target=site.room&&gap<2.3?1:0
  open=last===undefined?target:target+(open-target)*Math.exp(-dt*9)
  if(target&&gap<1.12)open=1
  door.rotation.y=open*1.53
  door.updateMatrixWorld(true)
  backdrop.visible=!site.room
  last=t
  if(d<77)tick?.(dt,t)
 }
 return root
}
function model(v){
 let interior
 const current=v.g.brattle
 function build(){
  if(!interior){
   interior=buildRoom(v)
   v.group.updateMatrixWorld(true)
  }
  v.group.visible=true
  if(current)current.room=true
 }
 function step(dt,t,dist){
  const p=v.g.onFoot
  if(v.current||p&&!p.deck&&dist<19){
   if(!interior||!v.group.visible)build()
  }else if(interior&&(!p||p.deck||dist>25)){
   v.group.visible=false
   if(current)current.room=false
  }
  let gap=Infinity
  if(p){
   const {a,d}=plan.local(p.x,p.z)
   gap=Math.hypot(a+1.56,d-.13)
  }
  current?.open?.(dt,t,dist,gap)
  interior?.step?.(dt,t,dist)
 }
 function leave(){
  if(!interior)return
  interior.step?.(0,v.time,0)
 }
 function dispose(){
  if(current){
   current.room=false
   if(current.front){current.front.backdrop.visible=true;current.front.door.rotation.y=0}
  }
  interior?.dispose?.()
 }
 return {enter:build,leave,step,dispose,action:(id,s)=>browse(v,id,s)}
}
