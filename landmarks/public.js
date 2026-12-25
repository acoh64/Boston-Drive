import * as T from 'three'
import {footfall} from '../places/footfall.js'

// Keep a plaza's pedestrians, queues and moving fixtures together. The
// skeleton textures are allocated only on first arrival. Nothing is drawn
// or updated from distant streets. The city and pose use eye-relative LOD.
export function publicSpace(V,plan,g,x,z,range,build){
 const [u,v]=V.S.world(x,z),R=range*range
 let play,t=0
 const group=new T.Group()
 group.name='Visitors'
 group.position.set(plan.x,0,plan.z)
 group.rotation.y=plan.yaw
 group.visible=false
 V.scene.add(group)
 const scope=g.publicSites??=[]
 scope.push((dt,X,Z)=>{
  const d=(X-u)**2+(Z-v)**2
  if(d>=R){group.visible=false;return}
  if(!play)play=build({
   group,
   guests(routes,rests,options={}){
    return footfall({g,group,plan:{range}},routes,rests,{
     height:(a,b)=>V.S.Y(a,b)+.071,...options})
   }
  })
  group.visible=true
  t+=dt
  const [a,b]=plan.local(X,Z)
  play?.(dt,t,Math.sqrt(d),{a,d:-b})
 })
 return group
}
export function updateSites(g,dt,x,z){
 for(const update of g.publicSites||[])update(dt,x,z)
}
