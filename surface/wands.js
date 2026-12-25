import * as T from 'three'
import {nearby} from '../nearby.js'
import {batch} from '../architectural.js'
import {staticGeometry} from '../staticBuffers.js'

const {cos,sin,hypot,min,max,abs,exp}=Math
const resin=0xedece3,film=0xf9faf6,base=0x41423e,bottom=0x64635f
const def={effect:'flex',mass:.008}

// Two separate draw calls let the shaft pivot at the elastomer joint
// without moving the screws or tilting the base out of the roadbed.
function model(foot,capacity){
 const material=new T.MeshPhongMaterial({vertexColors:true,shininess:foot?7:39,specular:foot?0x181718:0x696968})
 const B=batch(T,material),f=B.frame(0,0,1,0,0)
 if(foot){
  f.lathe(0,0,[[.142,-.025],[.141,.018],[.082,.038,bottom],[.052,.041,base],[.05,.065],[.014,.065]],base,12)
  for(let j=0;j<4;j++){
   const a=(j+.5)*Math.PI*.5
   f.lathe(.111*cos(a),.111*sin(a),[[.012,.024],[.011,.035],[0,.035,0x9b9a90]],0x767571,5)
  }
 }else{
  f.lathe(0,0,[[.043,-.038],[.045,.042,0xb8b6ab],[.044,.081,0xcac9bf],
   [.042,.512],[.044,.516,0xb4b6ab],[.044,.608,film],[.042,.612,0xb5b7ab],
   [.042,.672],[.044,.676,0xb5b7ab],[.044,.768,film],[.042,.772,0xb9bab4],
   [.042,.833],[.038,.847],[.03,.85,0xf5f5eb],[0,.85,0xd8d9d5]],resin,10)
 }
 const geo=staticGeometry(B.mesh('').geometry)
 const m=new T.InstancedMesh(geo,material,capacity)
 m.count=0;m.frustumCulled=false;m.receiveShadow=true
 m.userData.sunCaster=foot?0:4
 m.name=foot?'Delineator bases':'Flexible lane posts'
 m.instanceMatrix.setUsage(T.DynamicDrawUsage)
 return m
}

export function flexPosts(scene,g,posts){
 const limit=448,foot=model(true,limit),shaft=model(false,limit)
 scene.add(foot,shaft)
 const grid=nearby(posts,29),moving=new Set(),pose=new T.Matrix4(),tint=new T.Color()
 let active=[],px=1e5,pz=1e5
 function fill(x,z){
  px=x;pz=z;active=Array.from(grid.within(x,z,128))
  active.sort((a,b)=>(a.x-x)**2+(a.z-z)**2-(b.x-x)**2-(b.z-z)**2)
  if(active.length>limit)active.length=limit
  foot.count=shaft.count=active.length
  let k=0
  for(const q of active){
   const w=.945+.055*cos(q.seed*17.93)
   foot.setMatrixAt(k,pose.makeRotationY(q.yaw).setPosition(q.x,q.y,q.z))
   shaft.setColorAt(k++,tint.setRGB(w,w,w*.982))
  }
  foot.instanceMatrix.needsUpdate=true
  if(shaft.instanceColor)shaft.instanceColor.needsUpdate=true
 }
 function impact(p){
  if(g.onFoot||g.under||g.over||g.aboard&&!g.aboard.land)return
  const L=p.halfLength??2.319,W=p.halfWidth??.926
  const u=-sin(p.yaw),v=-cos(p.yaw)
  for(const q of grid.within(p.x,p.z,L+1)){
   const dx=q.x-p.x,dz=q.z-p.z
   const side=dz*u-dx*v,along=dx*u+dz*v
   if(abs(side)>W+.05||abs(along)>L+.044)continue
   if(!moving.has(q)||q.age>.237){
    const speed=hypot(p.v,p.slip||0)
    if(speed>.84){
     g.streetClatter?.({k:{x:q.x,z:q.z,def},speed})
     g.manners?.mark('lane',2,3.3)
    }
    const slip=p.slip||0
    q.angle=Math.atan2(u*p.v-v*slip,v*p.v+u*slip)
    q.spin=0
    q.flex=max(q.flex,.13)
    moving.add(q)
   }
   q.age=0
  }
 }
 function update(x,z,dt){
  const fresh=(x-px)**2+(z-pz)**2>68
  if(fresh)fill(x,z)
  if(!fresh&&!moving.size)return
  for(const q of moving){
   const p=g.player
   const L=p.halfLength??2.319,W=p.halfWidth??.926
   const u=-sin(p.yaw),v=-cos(p.yaw),dx=q.x-p.x,dz=q.z-p.z
   const held=!g.over&&!g.under&&abs(dz*u-dx*v)<W+.09&&abs(dx*u+dz*v)<L+.11
   q.age=held?0:q.age+dt
   if(q.age<.066){
    q.flex+=(1.482-q.flex)*(1-exp(-dt*51))
    q.spin=0
   }else{
    for(let t=min(.16,dt);t>.00001;t-=1/110){
     const d=min(t,1/110)
     q.spin+=(-q.flex*165-q.spin*9.13)*d
     q.flex+=q.spin*d
    }
    if(q.age>1.55){q.flex=q.age=0;moving.delete(q)}
   }
  }
  let k=0
  for(const q of active){
   const a=q.angle??q.yaw,u=sin(a),v=cos(a),S=sin(q.flex),C=cos(q.flex)
   const h=1+.027*cos(q.seed)
   pose.set(v,u*S*h,u*C,q.x,0,C*h,-S,q.y+.055,-u,v*S*h,v*C,q.z,0,0,0,1)
   shaft.setMatrixAt(k++,pose)
  }
  shaft.instanceMatrix.needsUpdate=true
 }
 return {update,impact,moving,grid,foot,shaft}
}
