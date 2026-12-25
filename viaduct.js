import * as T from 'three'
import {batch} from './architectural.js'
import {areaDetail,site} from './publicWorks.js'
import {craigie} from './northPoint.js'
import {panelAtlas,rect} from './panels.js'
import {lamp} from './spans.js'
import {lineGrade} from './greenRoute.js'

const {PI,sin,cos,abs,max,min,ceil}=Math
const stone=0xbcad98,dark=0xa79883,granite=0x8c8378,top=0xccbead,crown=0xd6c9b4
const navy=0x373846,iron=0x313937,pine=0x326463,brass=0x968063

const z=-20.981
function crest(art){
 return art.plate('openings',423,101,(c,w,h)=>{
  rect(c,0,0,w,h,'#ac9f8c')
  rect(c,0,6,w,6,'#d3c7b3')
  rect(c,0,89,w,5,'#8c8272')
  for(let i=0;i<12;i++){
   const x=10.467+i*35.25
   rect(c,x,19,18,54,'#82796c',9)
   rect(c,x,32,18,41,'#82796c')
   rect(c,x-1,73,21,6,'#c9bcab')
   c.save();c.globalCompositeOperation='destination-out'
   rect(c,x,34,14.6,38,'black')
   rect(c,x,20,14.6,49,'black',7)
   c.restore()
  }
 })
}
function drawSpan(scene,B,S,f){
 const h=lineGrade
 // Bascule leaf with two curved haunched plate girders.
 f.block(.036,h-1.193,z,23.754,.938,8.736,navy)
 for(const i of [-1,1]){
  const v=z+i*4.257
  const p=(d,h,l=0)=>f.p(d,h,v+l)
  for(let k=0;k<26;k++){
   const d=-11.879+.91*k,D=d+.91
   const a=h-1.293-2.402*(d/11.879)**2,b=h-1.293-2.402*(D/11.879)**2
   B.poly([p(d,a),p(D,b),p(D,h-.424),p(d,h-.424)],navy,4,[0,0,.28,0,.28,1,0,1])
   f.beam([d,a,v],[D,b,v],.086,iron,5)
   f.block(d,a,v,.06,h-.435-a,.186,iron)
  }
  f.block(0,h-.736,v,23.754,.187,.548,iron)
  for(let j=0;j<3;j++)f.block(0,h-.203+.561*j,v,23.754,.048,.048,iron)
  for(let j=0;j<13;j++)f.block(-11.606+j*1.937,h-.609,v,.054,1.606,.054,iron)
  const x=i*10.526
  for(let k of [-1,1]){
   const v=z+k*4.181
   f.lathe(x,v,[[.267,h-.549],[.177,h+1],[.102,h+4.367],[.151,h+5.371],[.062,h+5.687],[0,h+5.857]],iron,6)
   f.lathe(x,v,[[.129,h+5.609],[.194,h+5.866],[.094,h+6.027],[0,h+6.069]],0xffdd99,8,16)
  }
  function node(t,j=0){
   return [x,h+5.76-1.41*(t/4.17)**2+j*.341,z+t]
  }
  for(let j=0;j<23;j++){
   const a=-4.17+j*.3626,b=a+.3626
   for(let k=0;k<2;k++)f.beam(node(a,k),node(b,k),.047,iron,5)
   f.beam(node(a,j%2),node(b,1-j%2),.031,iron,4)
  }
  for(let j=0;j<3;j++){
   const a=z+(j-1)*3.141
   f.block(i*11.675,1.023,a,1.086,h-2.553,.779,granite,5)
  }
 }
 // Tender's concrete turret standing just outside the gauge.
 const x=-14.199,v=-14.976
 function octagon(r,l,h,y,c){
  const corners=[[-r+.803,-l],[r-.803,-l],[r,-l+.628],[r,l-.628],[r-.803,l],[-r+.803,l],[-r,l-.628],[-r,-l+.628]]
  const p=(j,k)=>f.p(x+corners[j][0],k,v+corners[j][1])
  for(let j=0;j<8;j++){
   const k=(j+1)%8
   B.poly([p(j,y),p(k,y),p(k,h),p(j,h)],c,4,[0,0,j%2?.442:1.55,0,j%2?.442:1.55,(h-y)*.37,0,(h-y)*.37])
   B.poly([p(j,h),p(k,h),f.p(x,h,v)],c)
  }
 }
 octagon(3.298,2.239,12.72,.3,stone)
 octagon(3.453,2.322,12.422,11.869,top)
 octagon(2.998,1.978,21.196,12.62,stone)
 octagon(3.139,2.122,20.257,19.987,crown)
 octagon(2.709,1.947,21.644,21.144,dark)
 for(let i=0;i<4;i++){
  const a=i*PI/2,r=i%2?3.003:1.988
  const t=S.F(x-sin(a)*r,v+cos(a)*r,cos(a),sin(a))
  t.block(0,14.831,.024,.473,1.773,.11,iron)
  t.block(0,14.685,.103,.791,.152,.231,top)
  for(let j=0;j<3;j++){
   const x=(j-1)*(i%2?.673:1.123),w=i%2?.616:1.021
   t.block(x,17.058,.016,w,2.742,.107,0x334344,8)
   for(let k=0;k<9;k++)t.block(x,17.103+k*.287,.083,w,.049,.066,pine)
  }
  t.block(0,16.927,.087,i%2?2.194:3.56,.162,.271,top)
  t.block(0,7.101,.319,.645,2.866,.083,iron)
 }
 lamp(scene,f.p(x,19,v+2),.414,0xffdd9c,5.132)
}
function concrete(B,S,f,art){
 // South to north, two arches, a draw span, eight more arches,
 // then a short steel span over the Gilmore Bridge approach.
 const openings=[[60.469,98.827,1.682],[22.243,54.701,1.56],...Array.from({length:8},(_,i)=>[-65.475-i*46.337,-24.032-i*46.337,i===6?.862:1.444])]
 const h=lineGrade-1.171,facade=crest(art)
 for(const [a,b,lift] of openings){
  const r=(b-a)*.5,m=(a+b)*.5,k=h-lift-.643
  // Independent stone ribs and recessed soffit. The segmental crown is
  // shallower than a semicircle, with a continuous course over the arch.
  for(let n=0;n<20;n++){
   const x=(n-10)/10,X=(n-9)/10
   function ring(v,y,i){
    const u=v*(r+y*.301)
    return f.p(m+u,lift+(1-v*v)*k+y,z+4.341*i)
   }
   const p=(v,j,s)=>ring(v,.717*j,s)
   B.poly([p(x,0,-1),p(x,0,1),p(X,0,1),p(X,0,-1)],granite,4,[0,0,2.12,0,2.12,.8,0,.8],.42)
   for(const i of [-1,1]){
    B.poly([p(x,0,i),p(X,0,i),p(X,1,i),p(x,1,i)],crown,4,[0,0,1.11,0,1.11,.381,0,.381])
    const v=z+4.273*i
    const q=t=>f.p(m+t*(r+.216),h+.105,v)
    B.poly([p(x,1,i*.985),p(X,1,i*.985),q(X),q(x)],stone,4,[0,0,.81,0,.81,X*X*3.234,0,x*x*3.234])
    const pt=v=>[m+v*(r+.22),lift+(1-v*v)*k+.717,z+i*4.395]
    f.beam(pt(x),pt(X),.059,top,5)
   }
   if(n%3===1)f.block(m+x*r,lift+(1-x*x)*k-.267,z,.246,.588,8.358,dark)
  }
 }
 const pieces=[[11.277,22.51],[54.634,60.62],[98.69,104.38],[-24.173,-11.262],...Array.from({length:8},(_,k)=>[-70.476-k*46.337,-65.343-k*46.337])]
 for(const [a,b] of pieces){
  const m=(a+b)/2
  f.block(m,-4,z,b-a,h+4.157,8.573,stone,4)
  for(const i of [-1,1]){
   const v=z+i*4.224
   f.lathe(m,v,[[2.624,-1.431],[2.641,2.314],[2.337,2.691],[1.841,h-.502],[1.996,h-.384],[2.111,h+.979],[1.714,h+1.838],[0,h+1.838]],dark,8,4)
   f.lathe(m,v,[[2.117,h+.138],[2.155,h+.549],[2.053,h+.569],[2.122,h+1.994],[0,h+1.994]],top,8,4)
  }
 }
 for(const [a,b] of [[-393.717,-11.384],[11.315,103.968]]){
  const l=b-a,m=(a+b)*.5
  f.block(m,h,z,l,.891,8.651,stone,4)
  for(const i of [-1,1]){
   const v=z+4.288*i
   f.block(m,h+.01,v,l,.209,.443,top)
   f.block(m,h+.431,v,l,.236,.268,dark,4)
   f.block(m,h+1.846,v,l,.213,.438,top,4)
   const N=ceil(l/7.14),w=l/N
   for(let j=0;j<N;j++){
    const x=a+j*w
    f.block(x,h+.541,v,.853,1.431,.438,stone,4)
    facade.face([f.p(x,h+.586,v),f.p(x+w,h+.586,v),f.p(x+w,h+1.864,v),f.p(x,h+1.864,v)])
   }
  }
 }
 f.block(-405.27,11.233,z,23.674,1.062,8.281,iron)
 for(let i of [-1,1])f.block(-405.27,10.743,z+i*4.159,23.674,1.94,.176,navy)
}
export function viaduct(scene,g,mat){
 const group=new T.Group(),B=batch(T,mat),art=panelAtlas(512,{lit:true})
 const S=site(B,g,craigie.x,craigie.z,Math.atan2(craigie.v,craigie.u))
 S.clear((d,l)=>l< -13&&l>-30&&d> -414&&d<122)
 const f=S.F(0,0)
 concrete(B,S,f,art)
 drawSpan(scene,B,S,f)
 group.add(B.mesh('Lechmere Viaduct · ten arches, bascule, girder and tower'))
 art.finish(group,'Lechmere Viaduct · cast openings')
 return areaDetail(scene,'Lechmere Viaduct',348,-1583,1311,group)
}
