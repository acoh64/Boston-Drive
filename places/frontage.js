import * as T from 'three'
import {areaDetail,site} from '../publicWorks.js'
import {batch,nightGlass} from '../architectural.js'
import {streetsideCells} from '../staticBuffers.js'
import {panelAtlas} from '../panels.js'

// Exteriors built in the entrance coordinate system. Pair a frame and
// transparent sheet for rooms whose reflections change after dark.
export function frontage(scene,g,mat,plan,size=1024,y=plan.y){
 const {x,z,yaw}=plan
 const B=batch(T,mat),S=site(B,g,x,z,-yaw),f=S.F(0,0,1,0,y)
 const film=new T.MeshBasicMaterial({color:0x7993a4,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.285})
 nightGlass(film)
 const G=batch(T,film)
 const group=new T.Group(),art=panelAtlas(size,{lit:true})
 function frame(x,z,u=1,v=0,Y=y){
  const f=S.F(x,z,u,v,Y)
  const [a,b]=S.world(x,z),[l,r]=S.world(x+u,z+v)
  return {f,glass:G.frame(a,b,l-a,r-b,Y),B,art}
 }
 function along(x,z,a,b,Y=y){
  const w=Math.hypot(a-x,b-z)
  return {...frame(x,z,(a-x)/w,(b-z)/w,Y),w}
 }
 function finish(name,r=222,cx=0,cz=0){
  const mesh=B.mesh(name+' · architecture')
  group.add(...streetsideCells(mesh))
  const glass=G.mesh(name+' · glazing')
  glass.castShadow=glass.receiveShadow=false
  if(glass.geometry.index.count)group.add(glass)
  else{glass.geometry.dispose();film.dispose()}
  art.finish(group,name+' · signs')
  const [X,Z]=S.world(cx,cz)
  return areaDetail(scene,name,X,Z,r,group)
 }
 return {B,G,art,S,f,film,glass:frame(0,0).glass,frame,along,group,scene,finish}
}
