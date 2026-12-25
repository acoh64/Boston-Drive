import * as T from 'three'
import {batch,dice} from '../../architectural.js'
import {ink,rect} from '../../panels.js'
import {ball,wing,loft,soften} from './forms.js'
import {rock} from './reef.js'

const {sin,cos,hypot,atan2}=Math
const steel=0x82929b
export function habitat(V,{f,glass}){
 const d=13.454
 f.block(d,-.53,-1.4,10.996,.747,3.092,steel,6)
 f.block(d,.204,-2.92,10.98,3.961,.16,0x346273)
 f.block(d,3.946,-1.4,10.91,.13,3.13,steel,6)
 for(let j=0;j<6;j++){
  f.panel(d+(j-2.5)*1.798,.251,-2.773,1.807,1.67,0x45b9c2,32)
  f.panel(d+(j-2.5)*1.798,1.918,-2.775,1.807,1.973,0x6a90a2,6)
 }
 f.block(d,1.873,-1.411,10.92,.029,2.768,0x44acb5,32)
 for(const s of [-1,1])f.block(d+s*5.373,.19,-1.401,.171,3.89,3.083,steel)
 for(let i=0;i<=4;i++)f.block(d+(i-2)*2.66,.19,.009,.066,3.901,.146,steel)
 for(const h of [.223,1.905,3.803])f.block(d,h,.021,10.88,.061,.139,steel)
 glass.panel(d,.228,.035,10.723,3.691,0x85ecff)
 const B={poly:(points,...rest)=>V.B.poly(points.map(p=>f.p(...p)),...rest)}
 const rand=dice(1585),rocks=[0x807c6c,0x585654,0x68655d,0x86785f]
 // A rocky ledge breaks the surface behind the swimming lane.
 for(let i=0;i<10;i++){
  const a=d-4.66+1.022*i,r=.59+.3*rand()
  rock(B,a,.147,-2.288,r,.869+1.432*rand(),.471,rocks[i%4],4,rand,7)
  rock(B,a,.142,-2.197,.329+.41*rand(),.351+.515*rand(),.514,rocks[(i+1)%4],4,rand,6)
 }
 rock(B,d+.493,1.707,-2.133,1.46,.536,.699,0x887766,4,rand)
 for(let i=0;i<22;i++){
  const a=d-5+i*.469,w=.089+.21*rand()
  rock(B,a,.173,-1.37+rand()*.941,w,w*.831,w*.783,rocks[i%4],4,rand,5)
 }
 V.art.plate('Harbor seals',720,80,(c,w,h)=>{
  rect(c,0,0,w,h,'#082f4d')
  ink(c,'Atlantic Harbor Seals',w/2,h*.49,53,w-36,'#edfeff')
 })(f,d,3.106,.127,6.597,.713)
}
function seal(B,color){
 const grey=0x898f8d,eye=0x161b25
 loft(B,[[-.78,.036,.038,.011],[-.59,.088,.068,.006],[-.34,.148,.154,.017],[-.063,.214,.217,.024],[.163,.203,.199,.047],[.343,.149,.16,.101],[.421,.133,.148,.161],[.57,.137,.124,.223],[.647,.093,.089,.216],[.707,0,0,.222]],color,grey,0,14)
 const rand=dice(148)
 for(const s of [-1,1]){
  wing(B,[[.127,.017,.274,.026,.042],[.231,-.077,.198,-.06,.036],[.298,-.194,.067,-.139,.023],[.322,-.194,-.089,-.171,.013],[.327,-.142,-.142,-.18]],s,color,grey,0)
  wing(B,[[0,-.794,-.509,.01,.031],[.086,-.916,-.653,.006,.026],[.166,-.949,-.821,.019,.014],[.181,-.92,-.92,.042]],s,color,grey,0)
  ball(B,.578,.265,.118*s,.034,.031,.032,eye,0,8,4)
  ball(B,.589,.277,.149*s,.006,.006,.006,0xf0ffff,0,6,3)
  ball(B,.644,.199,.039*s,.072,.049,.065,0xaeb0ac)
  ball(B,.704,.234,.023*s,.022,.014,.012,eye,0,7,4)
  for(let i=0;i<5;i++)B.frame(0,0).beam([.673,.198-i*.007,.072*s],[.749-i*.034,.16-i*.014,.164*s],.0019,0xd4d4cb,4)
  for(let j=0;j<16;j++){
   const x=rand()*.437-.287,y=rand()*.211-.083
   const z=.201-.106*Math.abs(x+.01)-1.81*(y-.029)**2
   ball(B,x,y,z*s,.019+rand()*.013,.019,.022,0x38434a,0,5,3)
  }
 }
}
// The box-office wall angles across the plaza. Reuse its survey endpoints,
// expressed in tank coordinates so the animals stream with their venue.
export function seals(parent){
 const x=-10.74,z=46+17.38,u=7.07,v=-18.27,w=hypot(u,v)
 const group=new T.Group()
 group.name='Atlantic harbor seals · Front plaza'
 group.position.set(x+u/w*13.454,0,z+v/w*13.454)
 group.rotation.y=atan2(-v,u);parent.add(group)
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x273742})
 const seals=[0x6c7c82,0x515957,0x9e9f91].map(color=>{
  const B=batch(T,mat)
  seal(B,color)
  const m=B.mesh('Harbor seal')
  m.castShadow=m.receiveShadow=false
  soften(m.geometry)
  group.add(m)
  return m
 })
 return (t,near)=>{
  group.visible=near
  if(!near)return
  seals[0].position.set(.44,2.406,-2.146)
  seals[0].rotation.set(0,-.45+.058*sin(.92*t),.066+.032*cos(.97*t))
  for(let i=1;i<=2;i++){
   const m=seals[i],a=t*(i===1?.348:.47)+i*2.326
   m.position.set(3.948*sin(a),i===1?1.433+.233*sin(2*a):.769+.184*cos(2*a),-.96+.483*cos(a))
   m.rotation.set(.077*sin(4*a),atan2(.483*sin(a),3.948*cos(a)),.178*cos(2*a),'YXZ')
  }
 }
}
