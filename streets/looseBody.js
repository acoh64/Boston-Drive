import * as T from 'three'
import {clamp} from '../roads.js'
import {contact,hitStatic,hitVehicle} from '../impact.js'
const {max,min,hypot,sin,cos,abs,exp}=Math

const shape=new Map()
const yAxis=new T.Vector3(0,1,0)
const arm=new T.Vector3(),axis=new T.Vector3(),inertia=new T.Vector3(),point=new T.Vector3(),normal=new T.Vector3()
const inverse=new T.Quaternion(),turn=new T.Quaternion(),move=new T.Vector3(),unit=new T.Vector3(1,1,1)
const u=new T.Vector3(),v=new T.Vector3()
const side=[-1,1]
function outline(def){
 if(shape.has(def))return shape.get(def)
 const {halfWidth:w,halfLength:d,height:H,name}=def,h=H/2
 const base=[],ring=(y,x,z)=>{for(const a of side)for(const b of side)base.push(new T.Vector3(a*x,y-h,b*z))}
 if(name==='sign'){
  ring(0,.038,.026);ring(2.24,w,d);ring(H,w,d)
 }else if(def.effect==='change'){
  ring(0,.051,.061);ring(.925,w*.74,d*.64);ring(1.36,w,d);ring(H,w*.681,d*.83)
 }else if(name==='bench'){
  ring(0,.73,.245);ring(.467,w,d)
  for(const s of side)base.push(new T.Vector3(s*w,h,-.29),new T.Vector3(s*.742,.67-h,.218))
 }else if(name==='hydrant'){
  ring(0,.11,.115);ring(.573,w*.88,d*.726);ring(.822,.104,.1);ring(H,.029,.029)
 }else if(name==='rack'||name==='ring'){
  ring(0,name==='ring'?.033:w,.034);ring(.526,w,.028);ring(H,w*.285,.029)
 }else if(name==='cycle'){
  ring(.027,.588,.152);ring(.38,w,.162);ring(.73,.521,.147);ring(.992,.426,.231)
 }else if(['barrel','recycle','alarm'].includes(name)){
  for(const y of [0,H*.88,H])for(let i=0;i<8;i++){
   const k=y===H?.671:1
   base.push(new T.Vector3(w*k*cos(i*.785398),y-h,d*k*sin(i*.785398)))
  }
 }else{
  ring(0,w*.84,d*.8);ring(.39*H,w,d);ring(H,w,d)
 }
 const value={base,h,inv:new T.Vector3(3/(h*h+d*d),3/(w*w+d*d),3/(h*h+w*w))}
 shape.set(def,value)
 return value
}
export function ground(g,x,z){
 const q=g.rim?.closest(x,z,2.47)
 if(!q)return g.height(x,z)-(g.onRoad(x,z,.02)?-.005:.026)
 return g.height(x,z)+Math.max(.006,g.rim.contact(x,z,q.offset<=0))
}
// Use the same footprint and impulse law as traffic. Before the shear
// speed the fixture stays anchored. Hitting it sideways or backing into
// it transfers momentum along the contact normal, not along the hood.
export function bump(g,car,k){
 const cp=contact(car,k)
 if(!cp)return
 const s=sin(car.yaw),c=cos(car.yaw)
 const vx=-s*car.v+c*(car.slip||0),vz=-c*car.v-s*(car.slip||0)
 const {nx,nz,x,z}=cp
 const vn=-vx*nx-vz*nz-(car.yawSpeed??car.spin??0)*((z-car.z)*nx-(x-car.x)*nz)
 if(vn<.09)return
 const {def}=k
 const energy=def.threshold*Math.sqrt(2.65/(car.mass||2.65))
 if(vn<energy){hitStatic(car,k,g,'prop');return}
 const {h,base,inv}=outline(def)
 const body={x:k.x,z:k.z,yaw:k.yaw,halfWidth:k.halfWidth,halfLength:k.halfLength,
  vx:0,vz:0,spin:0,mass:def.mass*1.54}
 const impact=hitVehicle(car,body,g,def.effect==='change'?'meter':'prop')
 if(!impact)return
 const factor=min(.859,14.62/max(.002,hypot(body.vx,body.vz)))
 const residual=Math.sqrt(max(0,vn*vn-energy*energy))
 const rate=min(1.971+.66*residual,10.491)/max(1,h*1.294)
 const vel=new T.Vector3(body.vx*factor,min(3.42,1.053+.145*residual),body.vz*factor)
 const pos=new T.Vector3(body.x,(k.y??ground(g,k.x,k.z))+h+.023,body.z)
 const omega=new T.Vector3(-nz*rate,body.spin*.614,nx*rate)
 const rot=new T.Quaternion().setFromAxisAngle(yAxis,k.yaw)
 const matrix=new T.Matrix4()
 const o={k,pos,vel,omega,rot,base,inv,h,age:0,asleep:false,idle:0,matrix,speed:vn,nx,nz}
 pose(o)
 return o
}
function pose(o){
 move.set(0,-o.h,0).applyQuaternion(o.rot).add(o.pos)
 o.matrix.compose(move,o.rot,unit)
}
// Contact impulses on several support points. Integrate angular velocity
// in world space and the inverse inertia tensor in the local body frame.
function kick(o,g,dt){
 const {pos,vel,omega,base,inv,rot}=o
 vel.y-=9.81*dt
 vel.multiplyScalar(exp(-dt*.176))
 omega.multiplyScalar(exp(-dt*.241))
 move.copy(pos)
 pos.addScaledVector(vel,dt)
 if(abs(pos.x-move.x)+abs(pos.z-move.z)>.0001){
  const r=min(.331,o.k.def.rad*.596)
  normal.set(vel.x,0,vel.z).normalize()
  const blocked=(x,z)=>g.solids.contains(x,z)||g.water.contains(x,z)
  if(blocked(pos.x+r*normal.x,pos.z+r*normal.z)||blocked(pos.x,pos.z)){
   pos.x=move.x;pos.z=move.z
   vel.x*=-.33;vel.z*=-.33
   omega.multiplyScalar(.7)
  }
 }
 const speed=omega.length()
 if(speed>.00001){
  axis.copy(omega).multiplyScalar(1/speed)
  turn.setFromAxisAngle(axis,speed*dt);rot.premultiply(turn).normalize()
 }
 inverse.copy(rot).invert()
 let depth=0,rest=0
 const mu=.431+o.k.def.drag*.38
 function impulse(n,dv,limit){
  axis.crossVectors(arm,n)
  inertia.copy(axis).applyQuaternion(inverse).multiply(inv).applyQuaternion(rot)
  const J=clamp(dv/(1+inertia.dot(axis)),-limit,limit)
  vel.addScaledVector(n,J);omega.addScaledVector(inertia,J)
  return J
 }
 for(const p of base){
  arm.copy(p).applyQuaternion(rot)
  point.copy(pos).add(arm)
  // The digital elevation grid has no vertical cliffs on the road.
  if(point.y>pos.y+1.25)continue
  const dy=ground(g,point.x,point.z)+.003-point.y
  if(dy<0)continue
  depth=max(depth,dy);rest++
  u.crossVectors(omega,arm).add(vel)
  if(u.y>=0)continue
  o.hit=max(o.hit,-u.y)
  const e=u.y<-.722?.211:0
  const j=impulse(yAxis,-(1+e)*u.y,30)
  v.crossVectors(omega,arm).add(vel);v.y=0
  const len=v.length()
  if(len>.00005)impulse(v.multiplyScalar(1/len),-len,j*mu)
 }
 if(rest){
  pos.y+=max(0,depth-.002)*.751
  const c=exp(-dt*(rest>1?3.012:.986))
  omega.multiplyScalar(c)
  if(vel.lengthSq()<.052&&omega.lengthSq()<.109)o.idle+=dt
  else o.idle=0
 }else o.idle=0
}
export function settle(o,g,dt){
 if(o.asleep||!dt)return
 o.hit=0
 const steps=max(1,Math.ceil(dt*144))
 for(let i=0;i<steps;i++)kick(o,g,dt/steps)
 if(o.idle>.142||o.age>8.68)o.asleep=true
 if(o.hit>1.06&&o.age>(o.nextSound??.121)){
  o.nextSound=o.age+.114
  g.streetClatter?.(o,o.hit)
 }
 pose(o)
}
