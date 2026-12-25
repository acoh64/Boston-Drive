import * as T from 'three'
import {batch} from '../architectural.js'
import {sculpture} from '../forms.js'
import {disposeObject} from '../raceMarks.js'
import {random} from '../roads.js'

const {sin,cos,PI,abs,max}=Math
const gold=0xe6ad53,cream=0xfff0db,shell=0xffe6de,rose=0xb22141
const radius=[.195,.142,.093],levels=[.103,.105,.119]
function flowers(B,f,angle,r,y){
 const pink=[0xcd3248,0xf98784,0xf75967,0xd01b46]
 const a=cos(angle),b=sin(angle)
 const {oval}=sculpture(B,B.frame(r*a,r*b,a,b,y))
 for(const i of [-1,1])oval(.009,.002,i*.021,.013,.006,.03,0x3a7446,7,4)
 for(let j=7;j>=0;j--){
  const i=j*2.4
  oval(.015-j*.001,.013*sin(i),.014*cos(i),.017,.0107,.0121,pink[j%4],8,4)
 }
 oval(.027,0,0,.011,.009,.009,rose,7,5)
}
function layer(B,j){
 const r=radius[j],h=levels[j],f=B.frame(0,0)
 const {oval}=sculpture(B,f)
 const side=[[0,.002],[r-.005,.002],[r,.007],[r,.013,shell],[r-.001,.016,gold],[r,.019,0xffddc1]]
 for(let i=0;i<7;i++)side.push([r-.0008*(i%2),(h-.026)*i/6+.021,i%2?cream:0xffebce])
 side.push([r-.002,h-.002,cream],[r-.007,h,cream],[r-.043,h,0xffebd8],[0,h,0xe6cba9])
 f.lathe(0,0,side,cream,56)
 const n=10-2*j
 for(let i=0;i<n;i++){
  let prev
  for(let k=0;k<=9;k++){
   const a=(i+k/9)*PI*2/n,u=cos(a),v=sin(a),b=r+.001
   const y=h-.022-.027*sin(k*PI/9)
   const p=[u*b,y,v*b]
   if(prev)f.beam(prev,p,.00256,0xfff9f3,5)
   if(!k){
    oval(p[0],y,p[2],.006,.007,.006,gold,8,5)
    oval(p[0],y-.014,p[2],.0029,.006,.0029,gold,6,4)
   }
   if(!(k%3))oval((r-.005)*u,h-.001,(r-.005)*v,.008,.004,.008,0xfff8f5,7,4)
   prev=p
  }
 }
 for(let i=0;i<8;i++){
  const a=i*PI*.25
  if(i%2===j%2)flowers(B,f,a+.266,r+.005,.037)
 }
}
function swan(B,side){
 const f=B.frame(0,0,.455,-.89),{loft,oval}=sculpture(B,f)
 const w=0xfffcf4
 oval(.047*side,.023,0,.034,.023,.022,w,18,8)
 for(const s of [-1,1]){
  oval(.053*side,.032,s*.014,.034,.016,.011,cream,12,7)
  f.beam([.05*side,.025,s*.019],[.086*side,.044,s*.018],.006,gold)
 }
 loft('y',[[.026*side,.029,0,.014],[.017*side,.045,0,.0091],[.025*side,.069,0,.0062],
  [.027*side,.081,0,.009],[.021*side,.086,0,.01],[.016*side,.092,0,.009],[.015*side,.097,0,.002]],w,13)
 oval(.012*side,.089,0,.012,.009,.009,w)
 oval(.005*side,.084,0,.006,.006,.006,0xe17b10)
 for(const z of [-.008,.008])oval(.011*side,.09,z,.002,.002,.002,0x24211c,6,5)
}
export function pastry(car){
 const group=new T.Group(),sponge=[],splits=[],parts=[]
 const mat=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:18,specular:0x685444,emissive:0x2f2421})
 const b=batch(T,mat),f=b.frame(0,0)
 // Gold cake board and striped open bakery carton.
 f.block(0,0,0,.458,.008,.466,0xdbc1ac)
 f.lathe(0,0,[[.224,.008],[.224,.014],[.218,.018],[0,.018]],gold,64)
 for(let i=0;i<4;i++){
  const a=i*PI/2,s=b.frame(0,0,cos(a),sin(a))
  s.block(0,0,.228,.459,.056,.006,0xffead7)
  for(const y of [.018,.033])s.block(0,y,.231,.454,.006,.002,0xae3037)
  for(let j=-8;j<=8;j++){
   const x=j*.026
   s.beam([x-.003,.048,.232],[x+.003,.048,.232],.004,0xd5a363)
  }
 }
 group.add(b.mesh('Rolled edge · pastry box'))
 let y=.017
 const r=random(7071)
 for(let i=0;i<3;i++){
  const B=batch(T,mat),C=batch(T,mat),k=C.frame(0,0),h=levels[i]
  layer(B,i)
  for(let j=0;j<4;j++){
   const a=PI*2*j/4+i*.797+.261,side=radius[i]+.001
   let last
   for(let l=0;l<7;l++){
    const t=a+r()*.144,p=[cos(t)*side,h*l/6,sin(t)*side]
    if(last)k.beam(p,last,.0031+r()*.003,0xa76239,4)
    last=p
   }
  }
  let o=B.mesh(['Vanilla bean','Wild blueberry','Almond and rose'][i])
  sponge.push(o);o.position.y=y
  const cracks=C.mesh('Split buttercream')
  o.add(cracks);splits.push(cracks);cracks.visible=false;group.add(o)
  y+=h
 }
 const topper=batch(T,mat)
 swan(topper,1);swan(topper,-1)
 const pair=topper.mesh('Garden swans')
 pair.position.y=levels[2];sponge[2].add(pair)
 const crumb=new T.DodecahedronGeometry(.008)
 for(let i=0;i<41;i++){
  const a=i*2.4,o=new T.Mesh(crumb,new T.MeshLambertMaterial({color:i%6===0?rose:i%3===0?cream:0xeeb577}))
  o.position.set(.214*cos(a),.023,.214*sin(a))
  o.rotation.set(r(),r(),r());o.scale.set(1,.39+r(),r()+.6)
  o.visible=false;parts.push(o);group.add(o)
 }
 group.position.set(.424,.715,-.103)
 car.root.add(group)
 return {group,dispose:()=>disposeObject(group),update(s){
  const damage=1-s.life,torn=max(0,damage-.417),drop=torn**2
  for(const [i,o] of sponge.entries()){
   o.position.x=i*(s.sway*.071+s.shift+.008*damage)+drop*(i===2?-.289:.018)
   o.position.z=i*(s.tilt*.067+s.drift)+drop*i*.034
   o.position.y=.017+(i>0?levels[0]:0)+(i>1?levels[1]:0)+abs(s.bounce)*i*.014-drop*.116*i
   o.rotation.z=-i*s.sway*.382-i*s.shift*1.134+(i===2?drop*1.31:0)
   o.rotation.x=i*s.tilt*.324+i*s.drift*.811
   splits[i].visible=damage>.557-.189*i
  }
  for(const [i,o]of parts.entries())o.visible=damage>(i+2)*.023
  pair.rotation.z=-torn*1.994
 }}
}
