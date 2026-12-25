import {frontage} from '../frontage.js'
import {ink,rect} from '../../panels.js'
import {bench} from '../../publicWorks.js'
import {entrance} from './plan.js'
import {habitat} from './seals.js'

const stone=0xb6b2aa,concrete=0x878986,steel=0x99aab1,pewter=0x5b6875,navy=0x173247,bright=0xaff5ff
const blue='#062e51',sea='#22d1d5',white='#f2ffff',gold='#ffce60'

// Replace just the two surveyed render rows. The city keeps its indexed
// shore, crash geometry, adjacent Simons Theatre and rear marine pavilion.
export function aquariumLot(data,blocks,g){
 if(!g?.desktop||!blocks?.length)return
 const ids=[58762,61335]
 if(!ids.every(i=>data.buildings[i]?.model&&blocks.some(b=>b.rows.some(r=>r.id===i))))return
 for(const b of blocks)if(b.rows.some(r=>ids.includes(r.id))){
  b.rows=b.rows.filter(r=>{
   if(!ids.includes(r.id))return true
   b.nv-=r.nv;b.facets-=r.nf
   return false
  })
 }
 g.centralWharf=true
}
function sign(art,title,subtitle='',color=white){
 const w=subtitle?644:480,h=subtitle?138:78
 return art.plate(title+subtitle,w,h,(c,W,H)=>{
  rect(c,0,0,W,H,blue)
  rect(c,0,0,8,H,sea)
  ink(c,title,W*.51,subtitle?H*.38:H*.52,subtitle?51:44,W-39,color)
  if(subtitle)ink(c,subtitle,W*.51,H*.784,27,W-38,white)
 })
}
function banner(V,name,turtle){
 return V.art.plate(name,328,568,(c,w,h)=>{
  const sea=c.createLinearGradient(0,0,0,h)
  sea.addColorStop(0,'#087ab0');sea.addColorStop(.5,'#0da4b9');sea.addColorStop(1,'#052e52')
  rect(c,0,0,w,h,sea)
  for(let i=0;i<16;i++){
   const x=(i*83)%w,y=45+17*i
   c.beginPath();c.arc(x,y,4+i%8,0,6.284);c.strokeStyle='#adffff78';c.lineWidth=2;c.stroke()
  }
  c.save();c.translate(165,213);c.rotate(turtle?-.41:-.163)
  function oval(x,y,a,b,angle,col){
   c.beginPath();c.ellipse(x,y,a,b,angle,0,6.284);c.fillStyle=col;c.fill()
  }
  if(turtle){
   oval(9,-75,93,23,-.48,blue)
   oval(-95,-54,64,19,.461,blue)
   oval(-103,34,57,22,-.632,blue)
   oval(82,1,55,36,0,'#9fd5b1')
   oval(110,-6,9,9,0,blue)
   oval(-19,0,101,77,0,'#051e31')
   for(let i=0;i<5;i++){
    const x=(i-2)*32
    oval(x-19,0,16,28,0,'#c8ba69')
    for(const s of [-1,1])oval(x-18,(39+7*(i%2))*s,15,14,-x*.004,'#7f9e60')
   }
   oval(22,78,89,26,.82,blue)
  }else{
   oval(-36,-19,89,129,-.16,blue);oval(-27,7,75,96,-.17,white)
   oval(-1,-109,67,56,.07,blue);oval(21,-91,49,36,-.32,white)
   oval(70,-93,52,15,-.11,blue);oval(11,-114,44,29,-.27,blue)
   oval(24,-118,6,6,0,white);oval(-95,-14,23,94,-.33,blue)
   oval(-24,-34,77,12,.136,blue)
  }
  c.restore()
  ink(c,turtle?'Meet Myrtle':'African',w/2,393,48,w-34,white)
  ink(c,turtle?'Giant Ocean Tank':'penguins',w/2,448,turtle?33:48,w-34,white)
  rect(c,19,494,w-38,3,'#71ece6')
  ink(c,'NEW ENGLAND AQUARIUM',w/2,531,18,w-38,'#99fcf7')
 })
}
function mainBlock(V){
 const {f}=V
 // The lobby crosses the step in the roof between the two wings.
 // Trace their shared perimeter so there is no party wall in the gallery.
 const rim=[[-24.285,-25.965],[18.485,-25.965],[18.485,-30.91],
  [23.505,-30.91],[23.505,-66.53],[-24.285,-66.53]]
 for(let j=0;j<rim.length;j++){
  const side=V.along(...rim[j],...rim[(j+1)%rim.length])
  side.f.panel(side.w/2,-.69,0,side.w,16.61,j<2?concrete:stone,5)
 }
 f.block(-.39,15.91,-48.72,47.79,3.22,35.62,stone,5)
 f.block(-2.91,15.91,-28.6,42.79,.25,5.27,concrete,5)
 f.block(-4.44,-.693,-19.23,39.49,12.91,14.13,steel,6)
 f.block(-4.48,12.024,-19.22,39.68,.309,14.42,pewter)
 f.block(-4.15,12.29,-22.08,23.94,2.73,5.28,concrete,7)
 // The rooftop mechanical penthouse and two narrow service towers.
 f.block(-.39,19.111,-48.72,48.12,.49,35.95,pewter)
 f.block(-1.84,19.51,-46.19,16.36,4.875,16.88,concrete,7)
 f.block(-1.84,24.36,-46.19,16.73,.286,17.25,steel)
 for(const s of [-1,1]){
  const u=V.frame(s>0?23.52:-24.3,-48.71,0,-s).f
  for(let j=0;j<11;j++){
   const x=(j-5)*3.165
   u.block(x,-.417,.022,.102,19.59,.182,concrete)
   for(const y of [2.77,6.239,10.752,15.057])u.panel(x+1.52,y,.057,2.92,1.12,navy,11)
  }
  for(const a of [-6.31,5.086])u.block(a,-.69,.673,3.99,20.61,1.68,stone,5)
 }
 f.block(-18.75,-.71,-6.69,10.81,10.375,12.29,steel,6)
 f.block(-17.68,9.42,-8.68,12.993,1.018,11.643,pewter)
 f.block(-4.84,-.685,-7.81,17.68,10.794,9.077,steel,6)
 f.block(.368,-.69,-2.39,7.59,10.421,3.141,navy,11)
 f.block(-3.911,-.684,-2.26,1.008,10.389,2.59,steel,6)
 for(let j=-2;j<=2;j++){
  const x=j*1.397
  f.panel(x,0,-.773,1.327,2.809,navy,11)
  f.block(x-.677,-.17,-.736,.057,3.513,.076,steel)
  f.block(x,1.003,-.647,1.2,.038,.099,steel)
  f.block(x+.442,.823,-.614,.034,.507,.079,steel)
  for(const h of [3.92,6.53]){
   f.panel(x,h,-.779,1.304,2.493,steel,11)
   f.block(x+.681,h,-.742,.045,2.59,.073,steel)
  }
 }
 for(let a=-3.57;a<4.03;a+=.65)V.S.post(a,-.854,.32)
 f.block(0,2.8,-.086,8.029,.204,1.94,pewter)
 f.block(0,3.035,.684,6.847,.87,.176,navy)
 sign(V.art,'Aquarium entrance','Tickets to the left    •    Welcome')(f,0,3.066,.782,6.73,.815)
 V.S.light(V.scene,0,.39,3.82,0xb0e7ff,.87)
 // Projecting steel-clad gift shop and café. Glass leans out over
 // the walk. Transoms, stainless fins and roof edge follow that slope.
 const point=(x,y,b=0)=>[x,y,2.12+.136*y+.046*(x-4.26)+b]
 const at=(...p)=>f.p(...point(...p))
 f.block(8.603,-.754,-5.76,8.745,13.616,15.69,steel,6)
 for(let j=0;j<6;j++){
  const a=4.196+1.46*j,b=a+1.457
  for(let k=0;k<5;k++){
   const y=k*2.602-.176,h=y+2.534
   V.B.poly([at(a,y),at(b,y),at(b,h),at(a,h)],steel,11)
   f.beam(point(a,h,.019),point(b,h,.019),.042,pewter,6)
  }
  f.beam(point(a,-.44,.012),point(a,12.859,.012),.061,steel,6)
 }
 for(const i of [4.19,12.94]){
  V.B.poly([f.p(i,-.29,1.93),at(i,-.29),at(i,12.815),f.p(i,12.815,1.93)],steel,6)
 }
 f.block(8.579,12.788,2.614,9.305,.368,3.852,pewter)
 f.block(8.594,3.037,3.098,8.82,.848,.152,navy)
 sign(V.art,'Café  &  Gift Shop')(f,8.596,3.082,3.182,8.61,.744)
 for(const a of [4.09,13.06])f.block(a,-.464,2.073,.216,13.394,.346,stone)
 f.block(13.878,-.55,-8.427,2.042,13.55,12.538,steel,6)
 banner(V,'Penguins',false)(f,14.276,4.83,-1.78,3.453)
}
function canopy(V){
 const {f,B,art}=V
 const A=[-14.83,14.17,27.48],B1=[-21.62,9.452,20],C=[-22.22,9.512,10.034]
 const D=[-5.83,9.502,-7.4],E=[-3.67,9.53,-.89],F=[-10.74,9.531,17.38],H=[-14.15,9.53,11.64]
 const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t)
 for(const [a,b]of [[A,B1],[B1,C],[C,D],[D,E],[E,F],[F,A]]){
  const p=(u,v)=>mix(mix(a,b,u),H,v)
  // Fan-shaped canopy with changing pitches at the leading point.
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
   const u=i/6,U=(i+1)/6,v=j/5,w=(j+1)/5
   const c=(j+i)%3?steel:0xcbd2d0
   B.poly([p(u,v),p(U,v),p(U,w),p(u,w)].map(t=>f.p(...t)),c,6)
   if(!j){
    f.beam(p(u,.024),p(u,.993),.045,pewter)
    const L=p(u,.015),R=p(U,.015)
    L[1]-=.372;R[1]-=.372
    B.poly([p(u,0),p(U,0),R,L].map(t=>f.p(...t)),pewter,7)
    f.beam(L,R,.031,steel)
   }
  }
  f.beam(a,H,.129,pewter,8)
 }
 const side=V.along(F[0],F[2],E[0],E[2])
 const u=side.f
 // Box office followed by the outdoor seal exhibit, left of the doors.
 u.block(9.68,4.28,-1.04,19.31,5.224,2.08,steel,6)
 u.block(9.68,4.04,-.064,19.42,.304,.495,pewter)
 for(const x of [0,7.789,18.73]){
  u.block(x,-.45,-.046,.267,4.766,.251,pewter)
  u.beam([x,.086,0],[x+.42,4.103,.376],.074,steel,6)
  u.block(x,4.036,.243,.531,.057,.322,0xffe2aa,16)
 }
 u.block(3.921,-.683,-1.05,7.54,4.779,2.11,stone,4)
 for(let i=0;i<4;i++){
  const x=1.079+i*1.829
  u.panel(x,.918,.025,1.678,1.615,navy,11)
  u.block(x,.83,.175,1.778,.109,.423,steel)
  u.panel(x,1.36,.053,.286,.436,bright,16)
  u.block(x,2.34,.123,1.749,.369,.143,navy)
  inkNumber(art,i)(u,x,2.362,.21,.411,.334)
 }
 sign(art,'TICKETS','General admission    •    Whale watch',gold)(u,3.913,2.851,.096,7.255,1.097)
 sign(art,'New England Aquarium')(u,9.439,5.293,.037,17.198,2.673)
 for(const v of [7.474,14.154]){
  const a=side.f.p(v,0,.479)
  const [x,z]=V.S.local(a[0],a[2])
  V.S.light(V.scene,x,z,3.962,0x9ee7ff,.683)
 }
 habitat(V,side)
 const post=V.along(-22.21,9.945,-21.578,20.005)
 post.f.block(4.39,-.571,-1.021,11.76,10.073,2.121,pewter,6)
 for(let i=0;i<4;i++)post.f.panel(i*2.42+.892,.938,.053,2.284,6.44,steel,11)
 // Long vertical artwork makes the entrance legible from Atlantic Ave.
 const top=V.f
 top.block(.056,6.634,-.218,7.621,2.449,.316,navy)
 sign(art,'New England Aquarium','1 CENTRAL WHARF')(top,.044,6.697,-.044,7.436,2.281)
 banner(V,'Myrtle',true)(top,-1.013,10.036,-12.024,4.816)
}
function inkNumber(art,i){
 return art.plate('window'+i,96,72,(c,w,h)=>ink(c,''+(i+1),w*.5,h*.49,55,w,white))
}
function plaza(V){
 const {S,art}=V
 // The wharf falls by about two metres between street and entrance.
 // Drape all paving strips onto the city's actual relief triangles.
 for(let j=0;j<20;j++)for(let x=-24;x<13.5;x+=3.75){
  const z=-2+3.9*j
  S.surface([[x,z],[x+3.75,z],[x+3.75,z+3.9],[x,z+3.9]],0xa7745b,2,.063,2.53)
 }
 for(let j=0;j<9;j++)S.path(-23,3.55+j*8.86,13.38,3.55+j*8.86,.38,0xc4bbae,4,.071)
 for(const x of [-17.21,-5.02,6.27,11.62]){
  S.path(x,.74,x,76,.259,0xb9b3a0,4,.075)
  S.path(x+.52,.74,x+.52,76,.063,pewter,4,.076)
 }
 for(const x of [-15.48,9.83])for(const z of [16.1,33.2,50.3,67.4]){
  if(x<0&&z<20)continue
  const left=x<0,s=left?1:-1,F=S.ground(x,z,0,-s)
  F.lathe(0,0,[[.152,0],[.158,.4],[.077,.546],[.054,7.921],[0,7.942]],pewter,8)
  F.block(0,7.335,.485,.042,.046,1.043,steel)
  F.block(0,7.05,.917,.316,.246,.458,steel)
  F.block(0,7.041,.918,.296,.015,.416,0xfff9c7,16)
  S.light(V.scene,x,z,6.911,0xffefcb,.6)
  S.post(x,z,.152)
  const mast=S.ground(x,z)
  mast.block(.48*s,6.46,0,1.07,.041,.054,pewter)
  mast.block(.48*s,4.21,0,1.07,.041,.054,pewter)
  banner(V,left?'Myrtle':'Penguins',left)(mast,.53*s,4.224,.01,.913,2.221)
  if(z>20){
   const seat=S.ground(x,z-3.211,0,-s)
   bench(seat,0,0,2.8)
   for(const a of [-1,-.32,.32,1])S.post(x,z-3.211+a,.326)
  }
 }
 for(const [x,z]of [[-6.12,71.278],[5.113,8.29]]){
  const guide=S.ground(x,z)
  guide.block(0,.025,0,2.916,2.232,.211,navy)
  const a=sign(art,'Aquarium  ↑','Central Wharf    /    Boston')
  a(guide,0,1.269,.132,2.858,.864)
  sign(art,'Harborwalk   ←')(guide,0,.546,.122,2.761,.526)
  for(let i=-1;i<=1;i+=.49)S.post(x+i*1.258,z,.211)
 }
}
export function centralWharf(scene,g,mat){
 if(!g.centralWharf)return
 const V=frontage(scene,g,mat,entrance,1024)
 mainBlock(V);canopy(V);plaza(V)
 V.finish('New England Aquarium · Central Wharf',1437,0,-11)
 for(const m of V.group.children)if(m.name.endsWith(' · signs')){
  m.material.emissiveMap=m.material.map
  m.material.emissive.setHex(0x93a5ad)
 }
 return V
}
