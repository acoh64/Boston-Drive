// All dimensions are in metres above the platform, including the street
// foyers (which stand at quite different heights above each alignment).
import * as T from 'three'
import {batch,nightGlass} from '../../architectural.js'
import {areaDetail} from '../../publicWorks.js'
import {site} from './layout.js'
import {placards,screens} from './signs.js'

const {hypot}=Math
export const paint={
 rail:0x77838c,alum:0xc6cecc,steel:0x526069,iron:0x35434c,coal:0x1f272c,
 enamel:0xe4e5da,porcelain:0xf0eee4,pewter:0x8a9596,putty:0xbcbab0,
 concrete:0xb3ada3,granite:0x877f76,smoke:0x696763,glass:0x7597a1,sky:0x96b9bd,
 glow:0xfff9df,ochre:0xffb944,safety:0xf5c03f,red:0xb63e26,purple:0x882968,
 orange:0xef8823,blue:0x1d549e,slate:0x344c5b,copper:0x697e77,brick:0xa94f37
}

export function kit(g,mat,network,stop){
 const {path}=network,s=site(path,stop),{u,v,d,y,at}=s
 // Wrap detail finishes so a traveler beneath a fluorescent fixture
 // sees its luminous underside as well as the narrow side faces.
 const B=batch(T,mat),D=batch(T,mat,true),lamps=[]
 const glazing=new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.446,side:T.DoubleSide,depthWrite:false})
 nightGlass(glazing)
 const G=batch(T,glazing)
 const art=placards(path,stop),boards=screens(network,stop)
 function bind(x,z,u,v,y){
  const f=B.frame(x,z,u,v,y)
  f.poly=B.poly
  f.detail=D.frame(x,z,u,v,y)
  f.detail.poly=D.poly
  f.detail.glaze=G.poly
  f.glass=G.frame(x,z,u,v,y)
  // A transform can use a perpendicular or reversed facade as well as
  // the same orientation. In particular, +Z points outdoors at entrances.
  f.move=(a,h,b,na=0,nb=1)=>{
   const [X,Y,Z]=f.p(a,h,b)
   return bind(X,Z,u*nb+v*na,v*nb-u*na,Y)
  }
  return f
 }
 function facing(a,b,h,na,nb){
  const [x,z]=at(a,b),m=hypot(na,nb)
  return bind(x,z,(u*nb+v*na)/m,(v*nb-u*na)/m,y+h)
 }
 function frame(a=0,b=0,h=0,sign=1){return facing(a,b,h,0,sign)}
 function cross(a=0,b=0,h=0,sign=1){return facing(a,b,h,sign,0)}
 function curve(a,b=0,h=0,sign=1,across=false){
  const {x,z,dx,dz}=path.sample(d+a,b)
  return bind(x,z,(across?dz:dx)*sign,(across?-dx:dz)*sign,path.level(d+a)+path.layout.platformHeight+h)
 }
 function ground(a,b){return g.height(...at(a,b))-y}
 // Attach each glow and its pool to the actual luminous face, including
 // fixtures turned across the track, above doorways or in a deep cut.
 function lamp(f,x,y,z,power=.69,color=paint.glow,floor=0){
  const [X,Y,Z]=f.p(x,y,z),ground=Y-y+floor
  lamps.push({x:X,y:Y,z:Z,ground,color,power})
 }
 function strip(f,x,y,z,w,h,depth,power=.69,color=paint.glow){
  f.detail.block(x,y,z,w,h,depth,color,16)
  const n=Math.max(1,Math.round(Math.max(w,depth)/9))
  for(let j=0;j<n;j++){
   const t=(j+.5)/n-.5
   lamp(f,x+(w>depth?t*w:0),y,z+(w>depth?0:t*depth),power,color)
  }
 }
 function gate(id){
  const [a,b,na,nb]=s.plan.doors[id]
  return facing(a,b,ground(a,b),na,nb)
 }
 return {...s,B,D,G,art,boards,g,ground,frame,facing,cross,curve,gate,network,lamps,lamp,strip,seated:[],
  blue:path.key==='blue',line:path.key==='blue'?paint.blue:paint.orange}
}

export function place(scene,k){
 const lights=scene.userData.streetLights??=[]
 lights.push(...k.lamps)
 const {B,D,G,stop,art,boards,x,z}=k
 const outer=new T.Group(),near=new T.Group()
 const windows=G.mesh(stop.name+' · glazing')
 windows.castShadow=false
 outer.add(B.mesh(stop.name+' · platform and concourse'),windows)
 const trim=D.mesh(stop.name+' · platform furnishings and steelwork')
 trim.castShadow=false
 near.add(trim)
 art.finish(near)
 boards.finish(near)
 outer.add(near)
 const root=areaDetail(scene,stop.name+' · rapid transit',x,z,890,outer)
 const update=root.update,span=stop.id==='rugg'?420:283
 root.update=cam=>{
  update(cam)
  if(!outer.visible)return
  const e=cam.matrixWorld.elements
  near.visible=(x-e[12])**2+(z-e[14])**2<span**2
  if(near.visible)boards.update()
 }
 return root
}
