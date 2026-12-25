import * as T from 'three'
import {wrist} from './sleeve.js'
import {surface} from './surface.js'

const {min,max,abs,sin,cos}=Math
const sat=t=>min(1,max(0,t))
const smooth=(a,b,t)=>{t=sat((t-a)/(b-a));return t*t*(3-2*t)}
export const radius=172.3
const clampByte=n=>min(255,max(0,Math.round(n)))
function pigment(pos,normal,shade){
 const color=new Uint8Array(pos.length),cabin=new Uint8Array(pos.length/3*4)
 for(let i=0,k=0;i<pos.length;i+=3,k+=4){
  const x=pos[i],y=pos[i+1],z=pos[i+2],u=x+y*y/(2*radius)
  const distance=Math.hypot(u,z)
  const near=smooth(42,15,distance)
  const contact=max(0,-(normal[i]*u+normal[i+2]*z)/(1+distance))
  const seam=smooth(13,-12,z)*smooth(.56,1,abs(normal[i+1]))
  const knuckle=smooth(22,41,x)*smooth(36,5,z)+smooth(24,13,z)*smooth(-23,-37,x)
  const blush=smooth(-.32,.35,normal[i+1])*.137+knuckle*.39+smooth(16,-18,z)*.345
  const light=.97+.054*normal[i+1]+.004*cos(.322*y+.053*x)+.003*sin(.818*z+.627*x)
  const ao=1-.447*near*contact-.39*seam-.23*smooth(85,108,z)
  cabin[k]=clampByte(ao*255);cabin[k+1]=31;cabin[k+2]=clampByte(165-17*blush);cabin[k+3]=0
  color[i]=clampByte((shade[i]+9*blush)*light)
  color[i+1]=clampByte((shade[i+1]-13*blush)*light)
  color[i+2]=clampByte((shade[i+2]-6*blush)*light)
 }
 return {color,cabin}
}
function straighten(pos,pad){
 const open=pos.slice()
 for(let i=0;i<pos.length;i+=3){
  const x=pos[i],y=pos[i+1],z=pos[i+2]
  const thumb=pad[i/3]
  const free=(1-thumb)*smooth(10+10*smooth(5,-5,x),-6,z)*smooth(22,-3,x)
  // The middle two pads pass the spoke while the shorter pinky
  // relaxes against the far side of the rim.
  const spoke=smooth(-31,-10,y)*smooth(30,13,y)*smooth(-6,-18,x)
  const a=free*(.325-.001*y+.16*spoke),c=cos(a),s=sin(a)
  open[i]=29+(x-29)*c-(z-2)*s-3.7*thumb
  open[i+1]=y+thumb*3.8+free*y*.039
  open[i+2]=2+(x-29)*s+(z-2)*c+thumb*16.5
 }
 return open
}
export function* skin(){
 const {geo,shade,pad}=yield* surface()
 const pos=geo.attributes.position.array
 yield
 // Flatten the pads where skin compresses against the 33 mm leather.
 for(let i=0;i<pos.length;i+=3){
  const y=pos[i+1],z=pos[i+2],x=pos[i]
  const radial=Math.hypot(x+radius,y)-radius,d=Math.hypot(radial,z)
  const pressure=(1-smooth(18.5,24,d))*min(2.68,d-15.74-.078*(d-17))/d
  pos[i]=x-pressure*radial
  pos[i+2]=z-pressure*z
 }
 yield
 geo.computeVertexNormals()
 yield
 const {color,cabin}=pigment(pos,geo.attributes.normal.array,shade)
 geo.setAttribute('color',new T.BufferAttribute(color,3,true))
 geo.setAttribute('cabin',new T.BufferAttribute(cabin,4))
 yield
 const stretched=straighten(pos,pad)
 geo.attributes.position.array=stretched
 const packed=geo.attributes.normal.array.slice()
 geo.computeVertexNormals()
 const openNormals=geo.attributes.normal.array.slice()
 geo.attributes.position.array=pos
 geo.attributes.normal.array=packed
 return {geo,stretched,openNormals,...hinges(pos,pad)}
}

function hinges(closed,pad){
 const {at,front}=wrist
 const weights=new Float32Array(closed.length/3)
 const xyz=new T.Vector3()
 const zones=new Uint8Array(weights.length),mix=new Float32Array(weights.length)
 const digit=new Float32Array(weights.length),heel=new Float32Array(weights.length)
 for(let i=0;i<weights.length;i++){
  const t=xyz.fromArray(closed,i*3).sub(at).dot(front)
  weights[i]=smooth(-45,8,t)
  const y=closed[3*i+1],z=closed[3*i+2]
  const zone=(28.2-y)/18.8
  const low=zones[i]=max(0,min(2,Math.floor(zone)))
  mix[i]=smooth(.2,.8,zone-low)
  digit[i]=smooth(18,3,z)*(1-pad[i])
  heel[i]=smooth(36,18,closed[3*i])*smooth(1,14,closed[3*i])*smooth(21,5,abs(z))
 }
 return {weights,zones,mix,digit,pad,heel}
}
export function palmPose({geo,stretched,openNormals,weights,zones,mix,digit,pad,heel},side){
 const model=new T.BufferGeometry()
 model.setIndex(geo.index)
 for(const key of ['color','cabin'])model.setAttribute(key,geo.attributes[key])
 model.setAttribute('restGrip',geo.attributes.position)
 for(const key of ['position','normal'])model.setAttribute(key,geo.attributes[key].clone())
 const closed=geo.attributes.position.array,knuckles=geo.attributes.normal.array
 const position=model.attributes.position,normal=model.attributes.normal
 position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage)
 let last=-1
 const before=new T.Quaternion()
 const {at}=wrist
 const xyz=new T.Vector3(),dir=new T.Vector3()
 const clearance=[0,0,0,0,0]
 const previous=[0,0,0,0,0]
 const spokeCenters=[.198,-.895,Math.PI-.198,Math.PI+.895]
 // One thumb rides the inner shoulder and one sits lower on the leather.
 // Shift them tangentially, keeping the pad at its measured contact depth.
 const reach=side<0?.031:-.048
 const roll=new Float32Array(pad.length*2)
 for(let i=0;i<pad.length;i++){
  const shift=reach*pad[i]
  roll[2*i]=cos(shift)
  roll[2*i+1]=sin(shift)
 }
 const mid=new T.Quaternion()
 function bend(release,flex,relative){
  // The ends of the four fingers unhook independently to let a spoke
  // slide past on its way around the hub.
  let moved=abs(last-release)>.001||before.angleTo(flex)>.001
  for(let i=0;i<5;i++){
   const phase=relative+(i===4?.285+reach:(28.2-i*18.8)/147)
   let closest=2
   for(let j=0;j<4;j++)closest=min(closest,1-cos(phase-spokeCenters[j]))
   clearance[i]=max(release,i===4?smooth(.036,.017,closest):.87*smooth(.047,.023,closest))
   if(abs(previous[i]-clearance[i])>.001)moved=true
  }
  if(!moved)return
  last=release;before.copy(flex)
  for(let i=0;i<5;i++)previous[i]=clearance[i]
  for(let i=0;i<closed.length;i+=3){
   const j=i/3,zone=zones[j]
   const part=clearance[zone]+(clearance[zone+1]-clearance[zone])*mix[j]
   const t=release+(part-release)*digit[j]+(clearance[4]-release)*pad[j]
   xyz.set(closed[i]+(stretched[i]-closed[i])*t,closed[i+1]+(stretched[i+1]-closed[i+1])*t,closed[i+2]+(stretched[i+2]-closed[i+2])*t)
   xyz.x-=release*2.69*heel[j]
   dir.set(knuckles[i]+(openNormals[i]-knuckles[i])*t,knuckles[i+1]+(openNormals[i+1]-knuckles[i+1])*t,knuckles[i+2]+(openNormals[i+2]-knuckles[i+2])*t)
   if(pad[j]>0){
    const c=roll[2*j],s=roll[2*j+1]
    xyz.set((xyz.x+radius)*c-xyz.y*s-radius,(xyz.x+radius)*s+xyz.y*c,xyz.z)
    dir.set(dir.x*c-dir.y*s,dir.x*s+dir.y*c,dir.z)
   }
   const blend=weights[j]
   if(blend>0){
    mid.set(flex.x*blend,flex.y*blend,flex.z*blend,1+(flex.w-1)*blend).normalize()
    xyz.sub(at).applyQuaternion(mid).add(at)
    dir.applyQuaternion(mid)
   }
   xyz.toArray(position.array,i)
   dir.toArray(normal.array,i)
  }
  position.needsUpdate=normal.needsUpdate=true
 }
 return {model,bend}
}
