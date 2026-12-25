import {Matrix4,Vector3,Quaternion} from 'three'
import {joint} from './joint.js'

const hinges=[
 [-.813,.81,-.788,-57],[.813,.81,-.788,57],
 [-.822,.81,.254,-54],[.822,.81,.254,54],
 [0,1.619,1.93,-87]
]
const V=(...p)=>new Vector3(...p),Q=()=>new Matrix4()
const {PI,min,max}=Math

// Use clean body coordinates (Y up, -Z forward) for the lining, glass,
// handle, plate, and operators. Only the plate has a separate scene node.
export function hardware(plate){
 const M=joint.map(Q)
 const pins=hinges.map(([x,y,z,degrees],i)=>({
  x,y,z,angle:degrees*PI/180,rest:Q().makeTranslation(-x,-y,-z),
  base:Q().makeTranslation(x,y,z),name:joint[i+1]
 }))
 const pos=pins.map(()=>0),target=pos.slice()
 const panes=pos.slice(0,4),down=panes.slice()
 const stride=Q(),slip=Q()
 const mount=[-1,1].map(s=>{
  const p=V(.579*s,1.395,2.025),q=V(.579*s,.941,2.176)
  return {p,q,home:q.clone().sub(p).normalize(),rod:Q().makeTranslation(-p.x,-p.y,-p.z),
   tube:Q().makeTranslation(-q.x,-q.y,-q.z)}
 })
 const moving=V(),toward=V(),axis=new Quaternion()
 const rot=Q(),translate=Q()
 plate?.updateMatrix()
 const base=plate?.matrix.clone()
 if(plate)plate.matrixAutoUpdate=false
 function struts(){
  const gate=M[5]
  if(plate){
   plate.matrix.multiplyMatrices(gate,base)
   plate.matrixWorldNeedsUpdate=true
  }
  for(let i=0;i<2;i++){
   const {p,q,home,rod,tube}=mount[i]
   moving.copy(q).applyMatrix4(gate)
   axis.setFromUnitVectors(home,toward.subVectors(moving,p).normalize())
   rot.makeRotationFromQuaternion(axis)
   M[14+i].makeTranslation(moving).multiply(rot).multiply(tube)
   M[16+i].makeTranslation(p).multiply(rot).multiply(rod)
  }
 }
 function adjust(angles=pos,drop=panes){
  for(let i=0;i<5;i++){
   const a=pins[i],t=angles[i]*a.angle
   if(i===4)rot.makeRotationX(t)
   else rot.makeRotationY(t)
   M[i+1].copy(a.base).multiply(rot).multiply(a.rest)
   if(i===4)struts()
   else{
    const travel=drop[i]*(i<2?.502:.348)
    // The Highlander's side glass follows the rake of the upper body.
    translate.makeTranslation((i&1?1:-1)*.331*travel,-travel,.066*travel)
    M[i+18].multiplyMatrices(M[i+1],translate)
   }
  }
 }
 function wheels(parts){
  for(let i=0;i<4;i++){
   const {pivot,spin}=parts[i]
   const {x,z}=pivot.position
   pivot.updateMatrix()
   stride.makeTranslation(-x,-.36,-z)
   slip.makeRotationX(spin.rotation.x)
   M[i+10].multiplyMatrices(pivot.matrix,stride)
   M[i+6].multiplyMatrices(pivot.matrix,slip).multiply(stride)
  }
 }
 const ease=t=>t*t*(3-2*t)
 function advance(dt,parked){
  let moved=false
  for(let i=0;i<5;i++){
   if(!parked)target[i]=0
   const vel=parked?i===4?.99:1.55:3.14
   if(pos[i]!==target[i]){
    pos[i]+=max(-vel*dt,min(vel*dt,target[i]-pos[i]))
    moved=true
   }
   if(i<4&&panes[i]!==down[i]){
    panes[i]+=max(-dt,min(dt,down[i]-panes[i]))
    moved=true
   }
  }
  if(moved)adjust(pos.map(ease))
  return moved
 }
 function reset(){
  for(const row of [target,pos,panes,down])row.fill(0)
  adjust()
 }
 return {M,pins,target,down,pos,panes,wheels,advance,adjust,reset}
}
