// Local origin at the seated pelvis. The chute supplies the moving frame
// (Y is the normal to the seat, -Z points down the slide).
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {townie} from './townie.js'
import {track,trackLength} from './slideTrack.js'

const {sin,cos,sqrt,max,min,abs,PI}=Math
const V=(...xyz)=>new T.Vector3(...xyz)

// The first-person camera is close enough to see individual laces, and
// the soles face the camera at the bottom. Both feet share the same mesh.
function shoeTrim(){
 const parts=[],white=0xfff6df,navy=0x162539,green=0x008861,gold=0xeeb34d
 function add(geo,color){
  const c=new T.Color(color),count=geo.attributes.position.count
  const attr=new T.BufferAttribute(new Float32Array(count*3),3)
  for(let i=0;i<count;i++)attr.setXYZ(i,c.r,c.g,c.b)
  geo.setAttribute('color',attr)
  parts.push(geo)
 }
 function bar(color,x,y,z,w,h,d,angle=0){
  add(new T.BoxGeometry(w,h,d).rotateY(angle).translate(x,y,z),color)
 }
 function cord(color,r,...points){
  const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)))
  add(new T.TubeGeometry(curve,points.length*3,r,6,false),color)
 }
 // Heel, arch and segmented chevrons in the rubber outsole.
 for(let i=0;i<11;i++){
  const z=-.2+i*.027,span=i===0||i===10?.05:i===7?.038:.06
  for(const s of [-1,1])bar(i===0||i===10?green:navy,s*span/2,-.096,z,span,.009,.016,s*(i<6?.21:-.21))
 }
 bar(gold,0,-.101,-.025,.018,.004,.056)
 for(const s of [-1,1]){
  cord(white,.003,[s*.065,-.001,-.197],[s*.042,.012,-.192],[0,.015,-.185])
  cord(green,.005,[s*.069,-.008,-.137],[s*.056,.038,-.105],[s*.052,.061,-.065])
  for(let i=0;i<4;i++){
   const z=-.145+.019*i,y=.016+.015*i
   add(new T.TorusGeometry(.005,.0017,4,9).rotateX(-.93).translate(s*.045,y,z),gold)
   cord(white,.0035,[s*.045,y,z],[0,y+.019+s*.0017,z+.01],[-s*.045,y+.015,z+.019])
  }
  cord(white,.003,[0,.086,-.069],[s*.05,.085,-.073],[s*.036,.097,-.058],[0,.086,-.069],
   [s*.033,.086,-.084],[s*.065,.056,-.093])
 }
 const geometry=mergeGeometries(parts)
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.76})
 return shoe=>{
  const trim=new T.Mesh(geometry,material)
  trim.name='Laces and treads'
  trim.receiveShadow=true
  shoe.add(trim)
 }
}

export function slideRider(){
 const {root}=townie(T)
 root.name='Slide rider'
 const suit=root.children.find(o=>o.isSkinnedMesh)
 // The walking avatar carries its own flat foot shadow. The slide has
 // a curved surface, so leave that decal behind along with the loose props.
 for(const child of [...root.children])if(child!==suit)root.remove(child)
 const joint=name=>suit.skeleton.getBoneByName(name)
 const hip=joint('Pelvis'),body=joint('Spine'),head=joint('Head'),eyes=joint('Blink'),mouth=joint('Voice')
 const trim=shoeTrim(),limbs=[-1,1].map(s=>{
  const pair=name=>joint(name+' '+s)
  const shoe=pair('Sneaker')
  trim(shoe)
  return {s,thigh:pair('Thigh'),shin:pair('Calf'),shoe,upper:pair('Shoulder'),fore:pair('Elbow'),hand:pair('Palm')}
 })
 // Keep the existing skin and its jersey atlas in one draw call. Each
 // triangle belongs to exactly one bone. In POV draw just the limbs.
 const geo=suit.geometry,armsAndLegs=[],upperBody=[]
 const carried=new Set(['Keys','Karaoke mic','Large regular'])
 // The shoulder caps would poke into the camera at full lean.
 const torso=new Set([hip,body,head,eyes,mouth,...limbs.map(l=>l.upper)])
 const idx=geo.index.array
 for(let i=0;i<idx.length;i+=3){
  const bone=suit.skeleton.bones[geo.attributes.skinIndex.getX(idx[i])]
  if(carried.has(bone.name))continue
  const dst=torso.has(bone)?upperBody:armsAndLegs
  dst.push(idx[i],idx[i+1],idx[i+2])
 }
 const limbCount=armsAndLegs.length
 geo.setIndex(armsAndLegs.concat(upperBody))
 hip.position.set(0,0,0)
 hip.scale.setScalar(.958)

 // Two-link inverse kinematics in the pelvis frame. Aim the knees up
 // and the elbows down independently as the rider rolls through bends.
 const down=V(0,-1,0),ray=V(),pole=V(),bend=V(),inv=new T.Quaternion(),euler=new T.Euler()
 const shoulder=V(),identity=new T.Quaternion()
 function reach(a,b,c,parent,x,y,z,px,py,pz,rx,ry,rz){
  const u=-b.position.y,v=-c.position.y
  ray.set(x,y,z)
  const d=min(u+v-.0001,max(abs(u-v)+.0001,ray.length()))
  const along=(u*u-v*v+d*d)/(2*d)
  ray.normalize()
  pole.set(px,py,pz).addScaledVector(ray,-pole.dot(ray)).normalize()
  bend.copy(ray).multiplyScalar(along).addScaledVector(pole,sqrt(max(0,u*u-along*along)))
  ray.multiplyScalar(d).sub(bend).normalize()
  a.quaternion.setFromUnitVectors(down,bend.normalize())
  b.quaternion.setFromUnitVectors(down,ray)
  c.quaternion.setFromEuler(euler.set(rx,ry,rz,'YXZ')).premultiply(inv.copy(b.quaternion).invert())
  b.quaternion.premultiply(inv.copy(a.quaternion).invert())
  a.quaternion.premultiply(inv.copy(parent).invert())
 }
 function pose({t=0,u=1,lean=0,brace=0,air=0,land=0,firstPerson=false}={}){
  geo.setDrawRange(0,firstPerson?limbCount:geo.index.count)
  const press=brace*(1-land),tilt=lean*(1-land)
  const breath=sin(t*3.61),kick=sin(t*12.8)
  // The ankles reach the next bend before the seat does. Sample the tube
  // there and project into the current banked frame to avoid heel clipping.
  let turn=0,tuck=0
  if(u<1){
   const ahead=track(u+(.81-.1*press)/trackLength).center.sub(track(u).center)
   ahead.applyQuaternion(inv.copy(root.quaternion).invert())
   turn=T.MathUtils.clamp(ahead.x,-.15,.15)
   tuck=T.MathUtils.clamp(ahead.y+.012,0,.18)
  }
  hip.position.y=-.029*land
  body.rotation.set(.43+.014*breath-.20*press+.18*air-.39*land,
   -.12*tilt+.035*sin(3*t),-.115*tilt,'ZXY')
  head.rotation.set(-body.rotation.x*.84-.105+.035*sin(t*6.3)+.21*air,
   -.16*tilt+.092*sin(t*3.53),-.08*tilt+.026*cos(t*5.71))
  eyes.scale.y=1-.91*max(0,1-abs(t%3.17-1.57)/.085)-.07*press
  mouth.scale.y=.31+.06*breath+.34*abs(tilt)+.48*air+.18*press
  for(const {s,thigh,shin,shoe,upper,fore,hand} of limbs){
   const flare=air*(.5+.5*kick*s)
   const lift=.017+.018*s*tilt+.065*press+.17*flare-.007*land+tuck
   reach(thigh,shin,shoe,identity,
    turn+.036*tilt+s*(.013+.10*air+.062*land),lift,-.783+.115*press+.073*flare+.049*land,
    s*.052,1,0,1.43+.08*s*tilt+.14*press+.28*flare,-s*(.1+.35*land),.097*s+.044*tilt)
   shoulder.copy(upper.position).applyQuaternion(body.quaternion).add(body.position)
   reach(upper,fore,hand,body.quaternion,
    s*(.316+.047*press+.319*air+.061*land)+.019*tilt-shoulder.x,
    .17-.031*tilt*s+.091*press+.29*air+.141*flare-.224*land-shoulder.y,
    -.287-.108*press+.174*air+.30*land+.019*s*breath-shoulder.z,
    s*.40,-1,.42,1.22+.48*press+.79*air,-s*(.16+.71*air),s*(.34+.95*land))
  }
 }
 pose()
 return {root,pose}
}
