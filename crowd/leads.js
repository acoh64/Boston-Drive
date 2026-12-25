import * as T from 'three'
import {clamp} from '../roads.js'
import {pets,breed} from './kennel.js'
import {crowd} from './render.js'

const {cos,sin,min,max,hypot,atan2,PI}=Math
function hook(point,id,x,y,z){
 const pos=id*12
 return (m,data,base)=>{
  const i=base+pos
  const v=k=>x*data[i+k]+y*data[i+k+1]+z*data[i+k+2]+data[i+k+3]
  point.set(v(0),v(4),v(8)).applyMatrix4(m)
 }
}

// A flexible strap from the actual posed grip to the collar ring. Keep
// the slack loop above the dog's feet and tighten it on a lunge.
function leads(scene,limit){
 const count=11,n=5,size=n*(count+1)
 const geo=new T.BufferGeometry()
 const attr=()=>new T.BufferAttribute(new Float32Array(limit*size*3),3).setUsage(T.DynamicDrawUsage)
 const pos=attr(),tints=attr()
 geo.setAttribute('position',pos);geo.setAttribute('color',tints)
 const index=[]
 for(let q=0;q<limit;q++)for(let j=0;j<count;j++)for(let f=0;f<n;f++){
  const a=q*size+j*n+f,b=q*size+j*n+(f+1)%n
  index.push(a,b,a+n,b,b+n,a+n)
 }
 geo.setIndex(index);geo.setDrawRange(0,0)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 mesh.frustumCulled=false;mesh.name='Woven leads';scene.add(mesh)
 const tint=new T.Color(),tangent=new T.Vector3(),axis=new T.Vector3(),across=new T.Vector3()
 return dogs=>{
  let w=0
  for(const q of dogs){
   if(q.alpha<.427||q.range>40)continue
   const {hand:a,ring:b}=q
   const length=a.distanceTo(b)
   const sag=clamp(1.496-length,0,1)*min(.42,.212*q.scale)
   const k=clamp(q.alpha*1.749-.6,.01,1)*(.0078+q.range*.000133)
   tint.set(q.collar)
   for(let j=0;j<=count;j++){
    const t=j/count
    const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t-5*t*(1-t)**3*sag,z=a.z+(b.z-a.z)*t
    tangent.subVectors(b,a);tangent.y-=5*sag*(1-t)**2*(1-4*t)
    tangent.normalize()
    axis.set(tangent.z,0,-tangent.x)
    if(axis.lengthSq()<1e-7)axis.set(1,0,0)
    axis.normalize();across.crossVectors(tangent,axis)
    for(let f=0;f<n;f++){
     const u=2*PI*f/n,h=cos(u)*k,v=sin(u)*k
     pos.setXYZ(w,x+h*axis.x+v*across.x,y+v*across.y,z+h*axis.z+v*across.z)
     const light=.82+f*.097
     tints.setXYZ(w++,tint.r*light,tint.g*light,tint.b*light)
    }
   }
  }
  geo.setDrawRange(0,w/size*n*count*6)
  if(w)for(const attr of [pos,tints]){
   attr.clearUpdateRanges();attr.addUpdateRange(0,w*3);attr.needsUpdate=true
  }
 }
}
function pet(p){
 const q=breed(p.seed,p.rand)
 q.hand=new T.Vector3();q.ring=new T.Vector3()
 p.attach=hook(q.hand,10,-.036,-.089,-.041)
 q.attach=hook(q.ring,1,0,.218,.028)
 return Object.assign(q,{phase:p.phase,effort:0,speed:0,sniff:0,x:p.x,z:p.z,yaw:p.yaw,fade:0,seek:0})
}

// Dogs lead at walking speed, wait for a slower owner, sniff to one
// side and trot to join up again. Try the curb first. In tight spots
// move single file or retreat around the same obstacle as the walker.
function follow(p,q,g,time,dt,permitted){
 const {x,z,yaw,range}=p,t=time+q.style
 const sniff=p.pause>.271&&p.wait<=0&&p.react<=0&&!p.join&&!p.cross
 q.sniff=clamp(q.sniff+dt*(sniff?1.77:-2.54),0,1)
 const u=sin(yaw),v=cos(yaw),lead=p.cross?.472:.797+.161*sin(t*1.806)
 const side=p.cross?.48:.627+.098*sin(t*2.782)
 const spare=x-q.x,along=z-q.z,L=hypot(spare,along)
 const available=(x,z)=>permitted?permitted(x,z):
  !g.noWalk?.(x,z)&&!g.sidewalkClaim?.(x,z)&&!g.pedBlocked?.(x,z,.189)&&
  !g.collides(x,z,.229)&&!g.trafficNear?.(x,z,.218,.1)&&(p.cross||!g.onRoad(x,z,.118))
 if(q.seek<=0||!q.ready){
  const direct=p.cross?1:sniff?.53:1
  let tx=x,tz=z
  for(const [s,f] of [[side,lead*direct],[.351,lead+.156],[0,lead+.284],[side,-.437],[0,-.76],[-.518,.287]]){
   const X=x+v*s+u*f,Z=z-u*s+v*f
   if(available(X,Z)){tx=X;tz=Z;break}
  }
  q.tx=tx-x;q.tz=tz-z
  q.seek=range<28?.088:.242
  if(!q.ready){q.x=tx;q.z=tz;q.ready=true}
 }
 q.seek-=dt
 const dx=x+q.tx-q.x,dz=z+q.tz-q.z,d=hypot(dx,dz)
 const step=min(d,dt*clamp(d*4.51+p.pace*p.motion,0,3.326))
 const px=q.x,pz=q.z
 if(d>.019&&step>0){
  let QX=q.x+dx*step/d,QZ=q.z+dz*step/d
  // On a reversal move around the owner's shins, not through them.
  const radius=.236+.269*q.scale
  if(hypot(QX-x,QZ-z)<radius&&L>1e-5){
   const angle=atan2(-spare,-along),side=dz*spare-dx*along<0?-1:1
   const stride=min(1.082,step/max(radius,L))
   const R=clamp(radius,L-step*.655,L+step*.655)
   for(const rot of [side,-side,0]){
    const X=x+sin(angle+rot*stride*.74)*R,Z=z+cos(angle+rot*stride*.74)*R
    if(available(X,Z)){QX=X;QZ=Z;break}
   }
  }
  if(!available(QX,QZ)){
   q.seek=0
   const k=L>0?min(L,step)/L:0
   QX=q.x+spare*k;QZ=q.z+along*k
  }
  if(available(QX,QZ)){
   q.x=QX;q.z=QZ
  }
 }
 // Only relocate a lost dog after fading it out. Even on a connector
 // interrupted by a moving vehicle the lead never stretches across a lane.
 const speed=dt>0?hypot(q.x-px,q.z-pz)/dt:0
 q.speed+=clamp(speed-q.speed,-dt*12,dt*12)
 q.effort+=clamp(clamp(q.speed/.71,0,1)-q.effort,-dt*7.1,dt*7.1)
 q.phase+=hypot(q.x-px,q.z-pz)*PI/(.368*q.scale)
 const heading=speed>.44?atan2(q.x-px,q.z-pz):p.react>0?atan2(g.player.x-q.x,g.player.z-q.z):
  sniff?p.yaw+.79+.397*sin(t*1.396):p.yaw
 q.yaw+=clamp(atan2(sin(heading-q.yaw),cos(heading-q.yaw)),-dt*6.487,dt*6.487)
 const dist=hypot(q.x-x,q.z-z)
 const want=min(clamp((2.15-dist)*2.1,0,1),clamp((dist-.104)*4.776,0,1))
 q.fade+=clamp(want-q.fade,-dt*8,dt*4.55)
 if(dist>2.15&&q.fade<.01)q.ready=false
 q.alpha=p.alpha*q.fade;q.range=range;q.cam=p.cam;q.cross=p.cross
 if(permitted)q.base=p.base
}
export function dogWalk(scene,limit){
 const draw=crowd(scene,limit,{name:'Neighborhood dogs',kit:pets,contrast:.61})
 const dogs=[],tethers=leads(scene,limit)
 return (people,g,time,dt,ready,permitted)=>{
  dogs.length=0
  for(const p of people)if(p.leash){
   const q=p.dog??=pet(p)
   follow(p,q,g,time,dt,permitted)
   if(q.alpha>=.001&&dogs.length<limit)dogs.push(q)
  }
  ready()
  draw(dogs,g,time);tethers(dogs)
 }
}
