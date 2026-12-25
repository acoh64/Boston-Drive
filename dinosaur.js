import * as T from 'three'
import {batch,dice} from './architectural.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {sculpture} from './forms.js'
import {shrub} from './publicWorks.js'
const {PI,sin,cos}=Math
// Recreate the old upright exhibit in its planter, outside the theater.
// This is deliberately the historical, tail-down pose of the outdoor cast.
export function dinosaur(B,S,group){
 const x=-56.2,z=28.921,H=S.Y(x,z)+1.062
 const box=S.F(-53.057,28.173)
 const a=5.827,b=2.076,r=1.391
 const cord=[]
 for(const k of [0,1,2,3]){
  const t=.5*k*PI
  for(let j=0;j<=5;j++){
   const h=t+j*PI*.1
   cord.push([Math.sign(cos(t+.2))*(a-r)+r*cos(h),Math.sign(sin(t+.2))*(b-r)+r*sin(h)])
  }
 }
 const soil=0x644532,brick=0x985946
 for(let j=0;j<cord.length;j++){
  const [x,z]=cord[j],[X,Z]=cord[(j+1)%cord.length]
  const L=Math.hypot(X-x,Z-z),Tt=(h,t=1)=>box.p(t*x,h,t*z),Q=(h,t=1)=>box.p(t*X,h,t*Z)
  B.poly([Tt(H-1.822),Q(H-1.822),Q(H),Tt(H)],brick,2,[0,0,L/2.4,0,L/2.4,.761,0,.761])
  B.poly([Tt(H),Q(H),box.p(0,H,0)],soil,4)
  B.poly([Tt(H,.926),Q(H,.926),Q(H+.054,1.029),Tt(H+.054,1.029)],0xd6c6af,4)
  box.beam([x,H+.042,z],[X,H+.042,Z],.082,0xc1b6a3,6)
 }
 for(let j=0;j<cord.length;j++){
  const [x,z]=cord[j],[X,Z]=cord[(j+1)%cord.length]
  const n=Math.ceil(Math.hypot(X-x,Z-z)/1.646)
  if(n===1&&j%3!==0)continue
  for(let q=0;q<n;q++){
   const step=j%3===0&&n===1?2:1
   const [B,C]=cord[(j+step)%cord.length]
   const p=(t,h)=>[x+.97*(B-x)*(q+t)/n,h,z+.942*(C-z)*(q+t)/n]
   const color=0x282f32
   box.beam(p(0,H),p(0,H+.943),.026,color)
   for(let u=0;u<6;u++){
    const v=t=>p(t,H+.794-.142*sin(t*PI))
    box.beam(v(u/6),v((u+1)/6),.012,0x595b59,4)
   }
  }
 }
 for(let i=0;i<22;i++){
  const u=i*.5-5
  shrub(B,box,u,H-.113,-1.495,.91,.352+.263*cos(u*1.313)**2,i%3?0xa6b568:0xb57c62,i,4)
  if(i%4===2)shrub(B,box,u,H-.087,1.171,1.39,.825,0x808742,i+21,5)
 }
 for(let i=-57;i< -47;i+=1.244)S.post(i,26.752,.721)
 const M=new T.MeshStandardMaterial({roughness:.856,color:0xfaf9f4,vertexColors:true,side:T.DoubleSide})
 const D=batch(T,M)
 // Face the queue. The head turns to track the curve of the loading bay.
 const origin=S.F(x,z,-.753,-.658,H)
 const f={p:(x,y,z)=>origin.p(x,y,z-Math.max(0,x-1.32)*.127+Math.max(-x-1.126,0)*.26)}
 const {loft,oval}=sculpture(D,f)
 const skin=0x798779,bone=0x999e8e,hide=0x647566,claw=0x524c43,crease=0x506050
 loft('x',[[-7.288,.173,2.798,.014],[-6.632,.205,2.679,.147,.145],[-5.399,.381,2.299,.259,.238],
  [-4.172,.781,1.836,.378,.332],[-3.5,1.227,1.449,.442,.371],[-2.673,1.809,.893,.58,.453],
  [-1.478,2.434,.28,.765,.661],[-.663,2.879,.072,.991,.87],[.022,3.168,0,1.125,.875],
  [.585,3.291,0,1.14,.841],[1.091,3.647,0,1.038,.771],[1.463,3.995,0,.897,.607],
  [1.831,4.386,0,.674,.511],[2.151,4.762,0,.396,.357],[2.35,4.788,0,.111,.19]],skin,22)
 loft('y',[[1.794,4.038,0,.236,.35],[1.929,4.384,0,.534,.481],[2.078,4.64,0,.536,.432],
  [2.157,4.915,0,.512,.413],[2.11,5.271,0,.532,.426],[2.163,5.642,0,.461,.377],[2.21,5.804,0,.083]],skin,20)
 loft('x',[[1.717,5.537,0,.073],[1.86,5.546,0,.363,.421],[2.249,5.69,0,.52,.529],[2.592,5.78,0,.424,.505],
  [2.794,5.722,0,.319,.404],[3.254,5.651,0,.293,.36],[3.532,5.621,0,.331,.396],
  [3.732,5.585,0,.281,.328],[3.837,5.566,0,.179,.168],[3.839,5.552,0,.044]],skin,20)
 loft('x',[[2.136,5.276,0,.18,.372],[2.398,5.279,0,.232,.442],[2.728,5.066,0,.197,.353],
  [3.383,4.813,0,.135,.319],[3.626,4.749,0,.15,.276],[3.71,4.758,0,.023,.076]],bone,19)
 loft('x',[[2.36,5.37,0,.207,.398],[2.927,5.165,0,.228,.291],[3.462,4.955,0,.098,.254],[3.596,4.867,0,.028,.145]],0x543637,15)
 oval(3.1,5.329,0,.593,.053,.295,0x513637,14)
 const R=dice(707)
 for(let i of [-1,1]){
  oval(2.449,5.863,i*.442,.247,.158,.121,hide,13)
  oval(2.513,5.801,i*.518,.104,.074,.047,crease)
  oval(2.522,5.801,i*.547,.073,.048,.038,0xd0a15c)
  oval(2.541,5.799,i*.569,.026,.044,.027,0x222422)
  oval(3.565,5.728,i*.331,.097,.047,.047,crease)
  for(let j=0;j<15;j++){
   const x=j/14,r=.077*(.811+R()*.511),v=i*(.371-.075*x-.094*Math.pow(x,8))
   const d=2.558+1.218*x,y=5.399-.078*x,h=5.361-.496*x
   loft('y',[[d-.027,y-.19*(.562+R()*.548),v,.004],[d,y+.006,v,r*.642,r*.544],[d,y+.112,v,.021]],0xe4dabc,6)
   if(j<13)loft('y',[[d,h-.082,v,.021],[d-.042,h+.006,v,.04,.039],[d-.061,h+.107+.048*R(),v,.001]],0xe0d1b5,6)
  }
  // Hips, flexed knees, high heel and three splayed toes.
  const n=i*.439
  loft('y',[[.138+n,.216,i*.742,.156,.226],[.2+n,.435,i*.751,.308,.262],
   [-.042+n,.892,i*.752,.183,.194],[-.211+n,1.38,i*.787,.263,.223],
   [.157+n,1.96,i*.763,.496,.403],[.39+n*.867,2.427,i*.75,.463,.433],
   [.205+n*.48,2.905,i*.649,.65,.507],[-.04+n*.33,3.311,i*.562,.818,.59],
   [-.084,3.693,i*.507,.646,.388],[-.178,4.068,i*.377,.052]],skin,16)
  oval(.348+n,.231,i*.741,.541,.231,.327,hide)
  for(let j=-1;j<=1;j++){
   const p=i*.72+j*.173
   loft('x',[[.398+n,.232,p,.206,.154],[.679+n,.179,p+j*.091,.126,.131],
    [1.049+n,.157,p+j*.234,.138,.123],[1.133+n,.131,p+j*.246,.094,.11]],skin,9)
   loft('x',[[1.111+n,.16,p+j*.24,.094],[1.316+n-j*j*.061,.108,p+j*.29,.047],[1.413+n-j*j*.084,.047,p+j*.306,.006]],claw,8)
  }
  loft('x',[[1.191,4.271,i*.427,.226,.133],[1.498,4.148,i*.621,.179,.152],[1.864,3.913,i*.815,.134,.115],
   [2.265,3.882,i*.73,.087,.087],[2.481,3.903,i*.667,.091,.089]],bone)
  for(const a of [-1,1])loft('x',[[2.401,3.914,i*.669,.063],[2.53,3.903+a*.069,i*.646,.046],
   [2.649,3.857+a*.083,i*.605,.041,.04,claw],[2.73,3.801+a*.091,i*.578,.003,.003,claw]],hide,7)
  for(let j=0;j<29;j++){
   const v=j/29
   oval(.068+v*.951,3.217+v*.761,i*(1.046-.487*v),.072,.054,.033,R()<.5?bone:hide,6,3)
  }
 }
 const mesh=D.mesh('Tyrannosaurus · outdoor model'),old=mesh.geometry
 old.deleteAttribute('uv');old.deleteAttribute('finishId');old.deleteAttribute('normal')
 mesh.geometry=mergeVertices(old,.001);old.dispose();mesh.geometry.computeVertexNormals()
 group.add(mesh)
}
