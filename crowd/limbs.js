import {Vector3,Matrix4} from 'three'
import {clamp} from '../roads.js'
const {max,sqrt}=Math
const V=()=>new Vector3(),matrix=new Matrix4()
// Place both rigid links through a shared bend. Limbs only lengthen on
// the last few centimetres of a stretch or a split-step landing.
const axis=V(),joint=V(),across=V(),up=V(),rear=V()
export function links(write,id,start,target,pole,upper,lower,palm){
 axis.subVectors(target,start)
 const d=max(.001,axis.length()),stretch=max(1,d/(upper+lower)),a=upper*stretch,b=lower*stretch
 const t=clamp((d*d+a*a-b*b)/(2*d),0,a)
 axis.multiplyScalar(1/d)
 pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 joint.copy(start).addScaledVector(axis,t).addScaledVector(pole,sqrt(max(0,a*a-t*t)))
 for(let i=0;i<2;i++){
  const from=i?joint:start,to=i?target:joint
  up.subVectors(from,to).normalize()
  across.set(-up.y,up.x,0)
  if(across.lengthSq()<.01)across.set(1,0,0)
  across.normalize()
  if(across.x<0)across.negate()
  rear.crossVectors(across,up).normalize()
  up.crossVectors(rear,across).multiplyScalar(stretch)
  matrix.makeBasis(across,up,rear).setPosition(from)
  write(id+i,matrix)
  if(i&&palm){
   axis.copy(from).lerp(to,.246/lower)
   write(id+2,matrix.setPosition(axis))
  }
 }
 return joint
}
