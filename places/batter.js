import * as T from 'three'
import {character} from '../people.js'
import {batch} from '../architectural.js'
import {panelAtlas,ink} from '../panels.js'
import {sculpture} from '../forms.js'
import {roomLight} from './patrons.js'

const {sin,abs,sqrt,max,PI}=Math
const red=0xc12d36,navy=0x163049,bone=0xfff3dd,skin=0xc68d6a
// The hands pivot about the two different positions on the grip. Solve
// both shoulder-to-wrist chains in field space after posing the torso.
export function batter(group,bat){
 const {root,face}=character(9921,{articulated:true,standing:true,style:'tee',tee:bone,coat:bone,skin,
  pants:0xe3dfd7,cap:navy,shoes:navy,hair:0x42291b,build:1.06,beard:9,gap:205})
 group.add(root)
 const art=panelAtlas(256)
 const number=art.plate('Sully',228,177,c=>{
  ink(c,'B O S T O N',114,29,34,214,'#10293e','900 38px Georgia')
  ink(c,'04',114,104,117,197,'#c51c28','900 128px Georgia')
 })
 const shirt=(u,v)=>{
  const a=(u-.5)*.248
  return [a,.121+v*.248,.138*sqrt(1-(a/.198)**2)+.009]
 }
 for(let i=0;i<10;i++){
  const a=i/10,b=(i+1)/10
  number.strip([shirt(a,0),shirt(b,0),shirt(b,1),shirt(a,1)],a,b)
 }
 art.finish(root,'Number 04')
 roomLight(root,.417)
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.719,side:T.DoubleSide,emissive:0x15151a})
 const b=batch(T,mat),f=b.frame(0,0),shape=sculpture(b,f)
 for(const s of [-1,1]){
  const x=s===-1?.013:.108
  shape.oval(x,.005,0,.053,.051,.061,bone)
  for(let k=0;k<4;k++)shape.oval(x-.031+.021*k,-.016,.021*s,.013,.028,.031,k===0?red:bone)
  shape.oval(x+.004,.025,-.038*s,.041,.024,.02,navy)
 }
 bat.add(b.mesh('Batting gloves'))
 const Y=new T.Vector3(0,1,0)
 const make=rings=>{
  const b=batch(T,mat),f=b.frame(0,0)
  f.lathe(0,0,rings,bone,14)
  const m=b.mesh('Sleeve');group.add(m);return m
 }
 function arm(s){
  const upper=make([[0,-.17],[.042,-.161],[.072,-.041],[.083,.244],[.087,.512],[.087,.538,navy],[.084,.58,red],[.082,.609],[.056,.619],[.054,.981,skin],[.038,1.037,skin],[0,1.069,skin]])
  const lower=make([[0,-.107],[.031,-.093,skin],[.056,.056,skin],[.057,.244,skin],[.036,.769,skin],[.043,.78,navy],[.042,.859,red],[.043,.918,bone],[.04,.984,navy],[.033,1,bone]])
  const shoulder=new T.Vector3(),wrist=shoulder.clone(),elbow=wrist.clone(),u=elbow.clone(),bend=elbow.clone()
  function link(obj,a,b){
   obj.position.copy(a)
   u.subVectors(b,a);obj.scale.y=u.length()
   obj.quaternion.setFromUnitVectors(Y,u.normalize())
  }
  return ()=>{
   shoulder.set(s*.195,.389,0).applyQuaternion(root.quaternion).add(root.position)
   wrist.set(s===-1?.013:.108,.01,0).applyQuaternion(bat.quaternion).add(bat.position)
   u.subVectors(wrist,shoulder)
   const h=u.length()*.5
   u.normalize()
   bend.set(s*.089,-.91,-.42*s).applyQuaternion(root.quaternion)
   bend.addScaledVector(u,-u.dot(bend)).normalize()
   elbow.lerpVectors(shoulder,wrist,.512).addScaledVector(bend,sqrt(max(.003,.309**2-h*h)))
   link(upper,shoulder,elbow);link(lower,elbow,wrist)
  }
 }
 const left=arm(-1),right=arm(1)
 function pose(t){
  const swing=sin(t*PI)
  root.position.set(-.714+.071*swing,.861-.015*sin(t*PI*2),-.764-.041*swing)
  root.rotation.set(.067,-2.297+1.032*t,-.043-.129*swing,'YXZ')
  face.rotation.y=1.221-.811*t
  face.rotation.x=-.071-.124*swing
  const phi=-2.131+t*4.537
  const roll=abs(sin(phi*.776))
  bat.position.set(-.475-.024*roll+.166*(t-.47),1.006+.413*roll,-.475-.089*roll-.204*(t-.47))
  bat.rotation.set(.028,-PI/4+phi,-.093+.957*roll,'YXZ')
  left();right()
 }
 return pose
}
