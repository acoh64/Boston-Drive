import * as T from 'three'
import {townie} from '../../townie.js'
import {V,hub,cos,sin} from './metal.js'
import {wrist} from './controls.js'

const {sqrt,min,max,abs,exp}=Math
const down=V(0,-1,0),origin=V(...hub),identity=new T.Quaternion()
function joints(){
 const line=V(),normal=V(),elbow=V(),inverse=new T.Quaternion()
 // Resolve both links in bike coordinates, then convert each orientation
 // into the parent bone's frame. No length changes at either dead centre.
 return (a,b,c,parent,delta,px,py,pz,orientation)=>{
  const u=-b.position.y,v=-c.position.y
  const dist=min(u+v-.00005,max(abs(u-v)+.00005,delta.length()))
  const along=(u*u-v*v+dist*dist)/(2*dist)
  line.copy(delta).normalize()
  normal.set(px,py,pz).addScaledVector(line,-normal.dot(line)).normalize()
  elbow.copy(line).multiplyScalar(along).addScaledVector(normal,sqrt(max(0,u*u-along*along)))
  line.multiplyScalar(dist).sub(elbow).normalize()
  a.quaternion.setFromUnitVectors(down,elbow.normalize())
  b.quaternion.setFromUnitVectors(down,line)
  c.quaternion.copy(orientation).premultiply(inverse.copy(b.quaternion).invert())
  b.quaternion.premultiply(inverse.copy(a.quaternion).invert())
  a.quaternion.premultiply(inverse.copy(parent).invert())
 }
}
export function rider(root,bike){
 const avatar=townie(T).root,suit=avatar.children.find(o=>o.isSkinnedMesh)
 root.add(suit)
 const bone=name=>suit.skeleton.getBoneByName(name)
 const hip=bone('Pelvis'),spine=bone('Spine'),head=bone('Head'),eyes=bone('Blink'),mouth=bone('Voice')
 const limbs=bike.pedals.map(({s,platform})=>{
  const one=name=>bone(name+' '+s)
  return {s,platform,target:wrist(s),shoe:one('Sneaker'),thigh:one('Thigh'),calf:one('Calf'),
   arm:one('Shoulder'),elbow:one('Elbow'),hand:one('Palm')}
 })
 const geo=suit.geometry,lower=[],upper=[]
 const upperBody=new Set([hip,spine,head,eyes,mouth,...limbs.map(o=>o.arm)])
 const hide=new Set([bone('Keys'),bone('Karaoke mic'),bone('Large regular'),...limbs.map(o=>o.hand)])
 const index=geo.index.array
 for(let i=0;i<index.length;i+=3){
  const part=suit.skeleton.bones[geo.attributes.skinIndex.getX(index[i])]
  if(!hide.has(part))(upperBody.has(part)?upper:lower).push(index[i],index[i+1],index[i+2])
 }
 geo.setIndex(lower.concat(upper))
 // First-person clipping hides upper body polygons from the rider but
 // retains Sully's silhouette in Boston Drive's moving shadow atlas.
 const shadow=new T.BufferGeometry()
 for(const [k,v] of Object.entries(geo.attributes))shadow.setAttribute(k,v)
 shadow.setIndex(geo.index)
 suit.sunGeometry=shadow
 suit.name='Sully · riding'
 const reach=joints(),joint=V(),goal=V(),sole=V(),stop=V()
 const ankle=new T.Quaternion(),toe=new T.Euler()
 let time=0,plant=0,firstFrame=true
 function step({speed,steer,lean,effort,crank,brake,first,parked},dt){
  suit.visible=!parked
  if(parked){firstFrame=true;return}
  time+=dt
  geo.setDrawRange(0,first?lower.length:geo.index.count)
  const stationary=abs(speed)<.23&&effort<.15?1:0
  plant+=(stationary-plant)*(firstFrame?1:1-exp(-dt*10))
  firstFrame=false
  const breath=sin(2.69*time),power=effort*sin(crank),push=effort*cos(2*crank)
  hip.position.set(-.041*plant+.01*power,.959-.071*plant+.005*push,.257-.131*plant)
  spine.rotation.set(-.276-.15*effort-.055*brake+.09*plant+.018*breath,
   .35*steer-.065*power,-.154*lean+.035*power,'YXZ')
  head.rotation.set(-.9*spine.rotation.x-.058+.022*sin(time*3.3),.37*steer+.044*sin(1.93*time),
   -.39*lean+.013*sin(time*2.7),'YXZ')
  eyes.scale.y=1-.93*max(0,1-abs((time+1.6)%3.73-1.82)/.081)
  mouth.scale.y=.24+effort*(.18+.16*breath)
  for(const {s,platform,target,shoe,thigh,calf,arm,elbow,hand} of limbs){
   const foot=s<0?plant:0
   const tilt=platform.rotation.x*(1-foot)-.139*foot
   ankle.setFromEuler(toe.set(tilt,-s*(.034+.17*foot),.018*s,'YXZ'))
   // Under the ball of the foot, including the pedal's top face.
   sole.set(0,.108,.119).applyQuaternion(ankle).add(platform.position)
   if(foot>0){
    sole.lerp(stop.set(-.358,.127,.061),foot)
    sole.x-=.084*sin(Math.PI*foot)
   }
   joint.copy(thigh.position).add(hip.position)
   goal.subVectors(sole,joint)
   reach(thigh,calf,shoe,identity,goal,.09*s-.29*foot,.24,-1,ankle)
   joint.copy(arm.position).applyQuaternion(spine.quaternion).add(spine.position).add(hip.position)
   goal.copy(target).sub(origin).applyQuaternion(bike.headset.quaternion).add(origin).sub(joint)
   reach(arm,elbow,hand,spine.quaternion,goal,.58*s,-1,.34,identity)
  }
 }
 return {suit,limbs,step}
}
