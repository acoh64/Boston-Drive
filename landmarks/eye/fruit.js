import * as T from 'three'
import {insignia,sign} from './signs.js'
import {publicSpace} from '../public.js'
import {bench,shrub} from '../../publicWorks.js'
import {batch} from '../../architectural.js'
import {eye} from './plan.js'

const {sin,cos,PI}=Math
const navy=0x153261,brushed=0xb8b6b2,trim=0x525152,slab=0xa99f8d
const floor=2.895
const axis=19.643,hinge=-1.824,radius=1.931

function booth(V,q){
 const {f,B,glass}=q,x=14.482
 f.block(x,floor,-1.734,3.782,.631,2.715,0x2355a7)
 f.block(x,floor+2.296,-1.793,3.83,.12,2.889,0x2751a2)
 const a=(i,k)=>f.p(x+i*1.951,5.309+.426*k,-.231-2.942*k)
 B.poly([a(-1,0),a(1,0),a(1,1),a(-1,1)],0x3e69a7,4)
 for(const s of [-1,1]){
  f.block(x+1.809*s,3.143,-1.728,.139,2.093,2.708,0x355986)
  f.block(x+1.12*s,3.342,-.523,1.279,1.953,.208,navy)
  glass.panel(x+1.121*s,3.614,-.346,1.317,1.436,0x90c9d7)
  B.poly([a(s,0),a(s,1),f.p(x+1.951*s,5.309,-3.177)],navy,4)
 }
 for(const t of [-1.772,-.592,.592,1.772])f.block(x+t,3.092,-.353,.095,2.154,.1,0x295098)
 f.block(x,floor,-.434,1.129,2.334,.144,0x78808a)
 f.panel(x,3.966,-.343,.926,1.125,0x343638)
 f.block(x,4.265,-.34,.52,.379,.035,0xdcd9c9)
 for(let j=0;j<7;j++)f.panel(x,4.324+j*.036,-.32,.374+.04*sin(j),.011,0x28272a)
 f.block(x-1.179,3.546,-.222,1.476,.078,.327,brushed)
 f.block(x-1.278,3.034,-.431,.937,.489,.167,0x284675)
 f.panel(x-.907,3.854,-.301,.41,.177,0xffc56c,16)
 sign(V,f,x,3.268,-.294,.984,.216,'VALET PARKING','#f3efeb','#204066')
}
function revolving(V,q){
 const {f,B,glass}=q,x=axis,z=hinge
 const p=(t,y,r=radius)=>f.p(x+r*sin(t),y,z+r*cos(t))
 const steps=44
 for(let i=0;i<steps;i++){
  const a=(i-steps/2)*2*PI/steps,b=a+2*PI/steps
  const face=(y,h,c)=>{
   B.poly([p(a,y),p(b,y),p(b,y+h),p(a,y+h)],c,0)
  }
  face(5.252,.398,0xe7e6df);face(5.65,.268,0xc5372d)
  face(5.918,.112,brushed)
  if(Math.abs(a+.071)<.68||Math.abs(a+.071)>2.489)continue
  face(floor,.148,trim)
  const g=(a,Y)=>glass.p(x+(radius-.06)*sin(a),Y,z+(radius-.06)*cos(a))
  V.G.poly([g(a,3.034),g(b,3.034),g(b,5.26),g(a,5.26)],0xa3babc)
  if(i%3===0)f.block(x+1.903*sin(a),floor,z+1.903*cos(a),.072,2.46,.072,brushed)
 }
 const strip=(id,y,h,txt,bg,ink,width)=>{
  const a=V.lit.plate(id,535,69,(c,w,h)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   c.fillStyle=ink;c.font='bold 55px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,h/2,w*.92)
  })
  for(let j=0;j<18;j++){
   const u=j/18,v=(j+1)/18
   const P=(k,Y)=>p(width*(k-.5),Y,radius+.035)
   a.strip([P(u,y),P(v,y),P(v,y+h),P(u,y+h)],u,v)
  }
 }
 strip('Main',5.298,.267,'MAIN ENTRANCE','#c1c2ba','#182324',1.016)
 strip('Emergency',5.65,.266,'EMERGENCY ENTRANCE','#ba2725','#f6f4ed',1.28)
 f.lathe(x,z,[[0,2.906],[1.94,2.906],[1.94,2.913],[0,2.913]],0x3a3331,44)
 f.lathe(x,z,[[0,5.242],[radius,5.242],[radius,5.258],[0,6.022]],0x9e9c8c,44)
 for(const dir of [-1,1]){
  const a=dir*.696
  f.beam([x+radius*sin(a),floor,z+radius*cos(a)],[x+radius*sin(a),5.365,z+radius*cos(a)],.082,brushed,10)
  const X=x+dir*1.899
  f.lathe(X,-.381,[[.156,floor],[.303,3.462],[.291,3.478],[0,3.48]],0x232727,11)
  shrub(B,f,X,3.36,-.381,.631,.599,0x7d993b,a)
 }
}
function motion(group){
 const rotor=new T.Group()
 rotor.position.set(hinge,floor,-axis)
 group.add(rotor)
 const material=new T.MeshStandardMaterial({color:0xffffff,roughness:.263,vertexColors:true,metalness:.233})
 const glass=new T.MeshBasicMaterial({color:0xb5dfdb,transparent:true,opacity:.246,depthWrite:false,side:T.DoubleSide})
 const B=batch(T,material),G=batch(T,glass)
 for(let i=0;i<3;i++){
  const a=i*PI*2/3
  const f=B.frame(0,0,cos(a),sin(a)),g=G.frame(0,0,cos(a),sin(a))
  for(const y of [.034,.94,2.218])f.block(.943,y,0,1.862,y===.034?.159:.063,.078,brushed)
  f.beam([1.839,.087,0],[1.839,2.279,0],.049,trim,9)
  f.beam([.097,.114,0],[.097,2.221,0],.063,trim,7)
  g.panel(.937,.155,0,1.77,2.123,0xb1bac9)
 }
 B.frame(0,0).lathe(0,0,[[.141,.025],[.114,2.369]],brushed,13)
 rotor.add(B.mesh('Fruit Street · revolving door'),G.mesh('Revolving glass'))
 return rotor
}

// Beyond the revolving door a low row of pale fins crosses the transoms.
// The red band follows the curve of the aluminium drum.
function lobby(V,q){
 const {f,glass}=q
 f.block(23.914,2.337,-1.493,23.56,.558,3.402,0xc8c0aa,4)
 f.block(23.909,2.291,-7.906,23.2,7.93,.327,0xb9ad8a,4,.474)
 f.block(19.816,2.277,-5.43,14.564,.611,4.754,0x7f7364,4)
 f.block(20.108,6.041,-5.527,15.835,.189,4.773,0xa59985)
 f.block(20.071,6.003,-3.215,16.198,4.229,.205,0x436862,4)
 glass.panel(20.071,6.006,-3.072,16.195,4.179,0xb0caca)
 for(let i=0;i<8;i++){
  const t=12.522+1.851*i
  f.block(t,6.14,-3.089,.047,4.01,.055,0x425557)
  f.block(t,6.012,-4.651,1.129,.077,.151,0xfff7ca,16)
  f.block(t,floor,-6.87,.639,.701,.647,0x61473b,4)
 }
 f.block(20.071,6.081,-3.043,16.178,1.276,.095,0xf0f1ea)
 insignia(V,f,axis,6.281,4.532,-2.964,false)
 for(const x of [12.204,27.985])f.block(x,2.79,-5.506,.293,7.47,5.073,0x8a8576)
 f.block(20.36,floor,-6.263,4.227,1.016,.539,0x725745,1)
 f.block(20.36,3.889,-6.263,4.317,.112,.711,0xebded1)
 for(const x of [19.327,21.376])f.block(x,3.984,-6.242,.518,.39,.097,0x222423)
 for(const [x,w]of [[17.086,1.657],[22.1,1.168],[24.71,2.159]]){
  glass.panel(x,floor,-2.961,w,3.073,0x739191)
  for(const s of [-1,1])f.block(x+s*w*.477,floor,-2.941,.09,3.144,.072,brushed)
  f.block(x,5.383,-2.944,w,.128,.178,brushed)
 }
 sign(V,f,24.684,5.472,-2.911,2.151,.291,'ENTRANCE','#354249','#efeada')
 for(const x of [25.994,26.468,27.03,27.629])f.block(x,floor,-3.062,.531,7.319,.27,0xb4aa96,4)
 f.block(32.562,1.814,-3.254,6.274,8.348,.376,0x928b7d,4)
 f.block(32.473,2.891,-3.046,4.589,3.556,.227,trim)
 f.panel(32.473,2.974,-2.911,4.327,3.291,0x878987,7)
 for(let j=0;j<4;j++)f.block(31.19+j*.892,4.173,-2.878,.716,.332,.083,0x293134)
 for(const x of [30.065,34.875])f.lathe(x,-1.947,[[.097,floor],[.084,3.845],[.055,3.919],[0,3.944]],0xe9b527,9)
 for(const x of [11.014,23.182,28.925]){
  f.block(x,6.818,.091,.299,.375,.163,brushed)
  f.beam([x,7.027,.069],[x,7.124,.627],.068,trim,12)
  f.lathe(x,.608,[[.087,7.098],[.146,7.653],[.252,7.738],[.239,7.779,0xffe4bc,16],[0,7.779]],brushed,12)
  f.block(x,8.095,.462,.742,.06,.813,0xd5cfc5)
  for(const t of [-1,1])f.beam([x,7.229,.416],[x+t*.331,8.088,.801],.015,brushed)
  V.S.light(V.scene,.626,-x,4.774,0xffeed3,.717)
 }
 sign(V,f,23.185,4.487,.054,1.021,.379,'PATIENT DROP-OFF')
 booth(V,q);revolving(V,q)
 V.S.light(V.scene,-.217,-axis,2.433,0xffecd1,.747)
}
export function arrivals(V,g,q){
 const {S}=V
 lobby(V,q)
 insignia(V,q.f,6.105,4.768,6.497)
 for(const x of [6.567,10.106]){
  bench(S.ground(.841,-x,0,-1),0,0,2.209,0x343737)
  S.post(.841,-x,.594)
 }
 // Narrow band of the pedestrian shelf up to the revolving door.
 for(let j=12;j<29;j++){
  const a=24-j>0?3.513:2.39
  const col=j%3===0?0xccc1ae:0xc7beab
  q.f.block(j+.5,2.612,a/2+.074,1.002,.283,a-.142,col,4)
  q.f.block(j+.5,2.75,a-.007,1,.122,.061,0xbc961c)
 }
 for(const x of [0,1,2]){
  const a=S.ground(1.662,-(29.041+1.089*x),0,-1)
  a.lathe(0,0,[[.126,0],[.109,.88],[.072,.966],[0,.989]],0xebc544,11)
  S.post(1.662,-(29.041+1.089*x),.14)
 }
 V.visitors=publicSpace(V,eye,g,1.219,-18,73,({group,guests})=>{
  const rotor=motion(group)
  const foot=guests([
   [[[4.97,-8.401],[3.051,-12.749],[2.232,-15.422],[1.906,-17.94],[.477,-19.124],[-2.897,-19.124]],3,1.039],
   [[[-2.19,-24.612],[1.071,-24.612],[2.311,-22.713],[3.072,-16.18],[4.449,-11.287],[4.454,-6.588]],2,1.114]
  ],[[.55,-14.882,-1.513],[1.096,-13.962,-1.695],[.853,-21.727,.891]],{
   seed:2449,name:'Fruit Street · arrivals',
   height:(x,z)=>x<3.496&&z<=-12&&z>=-29?floor+.012:S.Y(x,z)+.067})
  return (dt,t,d,viewer)=>{
   rotor.rotation.y=t*.713
   foot.step(dt,t,d,viewer)
  }
 })
}
