// South Station, 1899. Retain the full municipal station and office tower.
// The entrance frame points toward Dewey Square. The two wings below
// follow the surveyed curve back along Summer Street and Atlantic Avenue.
import * as Three from 'three'
import {batch} from '../../architectural.js'
import {nightMix} from '../../nightState.js'
import {ink as lettering} from '../../panels.js'
import {doors,quad,pad,bollards,sides,metal,ink,led,brass} from './kit.js'
import {word,fascia,roundel,totem} from './wayfinding.js'
import {clocks} from './dials.js'

const {PI,cos,sin,hypot,atan2,abs}=Math
const granite=0xb0a89d,rock=0x978e80,carving=0xc6bfb0,cap=0xd4c9b8,iron=0x38423e,
 bronze=0x99754a,copper=0x5c7465,window=0x99b3b7,red=0x922f38

// Soft red, white and blue uplighting on the columns. A single additional
// material fades with the street lamps without needing dynamic spotlights.
function lightWash(K){
 const m=new Three.MeshBasicMaterial({vertexColors:true,side:Three.DoubleSide,transparent:true,
  blending:Three.AdditiveBlending,depthWrite:false,forceSinglePass:true})
 const light=batch(Three,m)
 function finish(){
  const q=light.mesh('South Station · façade lighting')
  q.castShadow=q.receiveShadow=false
  q.onBeforeRender=()=>{m.opacity=.854*nightMix.value}
  K.detail.add(q)
 }
 return {light,finish}
}
function arch(K,f,x,z,r,y,doors){
 const spring=y+r*.01
 const p=(j,R,Z=z)=>[x+R*cos(j*PI/14),spring+R*sin(j*PI/14),Z]
 const point=(i,j,k=0)=>p(i,r*j,z+k)
 const ratio=doors?1.221:1.235
 f.panel(x,.132,z,2*r,spring,iron)
 const bottom=doors?3.23:.923
 for(let i=0;i<4;i++){
  const a=x+r*(i/2-.75)
  f.panel(a,bottom,z+.027,r*.5-.059,spring-bottom,window,11)
  f.panel(a,spring-.816,z+.063,r*.5,.056,brass)
  if(!doors)f.panel(a,.312,z+.013,r*.5-.039,.518,rock,4)
 }
 const frameZ=z+.104
 f.block(x,spring-.071,frameZ,2*r,.139,.142,iron)
 for(let i=0;i<14;i++){
  const next=i+1
  quad(K.T,f,[point(i,1,.011),point(next,1,.011),[x,spring,z+.011]],0x435d64)
  const capZ=i===6||i===7?.347:.261
  const R=ratio+(i===6||i===7?.076:0)
  quad(K.T,f,[point(i,1,.102),point(next,1,.102),point(next,R,.102),point(i,R,.102)],rock)
  quad(K.T,f,[point(i,1,.101),point(next,1,.101),point(next,1,capZ),point(i,1,capZ)],granite)
  quad(K.T,f,[point(i+.017,1,capZ),point(next-.017,1,capZ),point(next-.017,R,capZ),point(i+.017,R,capZ)],i%2?carving:granite)
  quad(K.T,f,[point(i,R,.093),point(next,R,.093),point(next,R,capZ),point(i,R,capZ)],rock)
  if(i%2===1)f.beam(point(i,.157,.074),point(i,.981,.074),doors?.037:.027,iron,4)
  if(doors){
   f.beam(point(i,.612,.072),point(next,.612,.072),.026,brass,4)
   f.beam(point(i,1.222,.323),point(next,1.222,.323),.038,cap,5)
  }
 }
 f.block(x,spring-.04,z+.131,.226,.239,.181,bronze)
 for(const s of sides){
  const a=x+s*(r+.141)
  f.block(a,-.21,z+.067,.233,spring+.223,.287,granite,4)
  f.block(a,.085,z+.147,.282,.522,.273,rock,4)
  f.block(a,spring-.374,z+.173,.337,.334,.256,carving,4)
 }
}
function ionic(K,f,L,x,z,r,main,color){
 const y=12.134,H=26.757
 const base=[[1.229,y],[1.249,y+.321],[1.427,y+.427],[1.33,y+.591],
  [1.132,y+.65],[1.182,y+.752],[1,y+.871],[.894,H-.816],
  [1.132,H-.547],[1.231,H-.391],[1.114,H-.26]]
 const sides=main?18:11
 f.lathe(x,z,base.map(([a,b])=>[a*r,b]),carving,sides,4)
 f.block(x,y-.27,z,r*2.872,.384,r*2.663,granite,4)
 f.block(x,H-.402,z,r*2.914,.336,r*2.181,carving,4)
 f.block(x,H-.144,z,r*3.231,.224,r*2.51,cap,4)
 for(let i=0;i<sides;i++){
  const pt=(a,h,k)=>f.p(x+r*k*sin(PI*2*a/sides),h,z+r*k*cos(PI*2*a/sides))
  const low=a=>pt(a,y+.876,1.019),high=a=>pt(a,H-.822,.911)
  L.poly([low(i),low(i+1),high(i+1),high(i)],color,0,null,[1.66,1.66,.147,.147])
  if(!main)continue
  const shaft=(i,h,a)=>[x+r*a*sin(PI*2*i/sides),h,z+r*a*cos(PI*2*i/sides)]
  f.beam(shaft(i,y+.968,.97),shaft(i,H-.904,.868),.033,granite,5)
 }
 for(const s of [-1,1]){
  const u=x+s*r*.958
  f.block(u,H-.803,z+.652*r,.764*r,.491,.824*r,granite,4)
  f.beam([u,H-.573,z+.971*r],[u,H-.573,z+1.173*r],.362*r,cap,11)
  f.beam([u,H-.573,z+1.182*r],[u,H-.573,z+1.248*r],.204*r,rock,10)
  f.beam([u,H-.573,z+1.251*r],[u,H-.573,z+1.312*r],.113*r,carving,9)
 }
}
// A row of two-storey granite arches with a three-storey colonnade above.
function bay(K,p,L,X,Z,a,w,n,center=false){
 const {b,t}=K.pair(p,X,Z,a),r=w/2
 const width=w/n
 b.block(0,-.578,-.639,w+.052,12.767,.991,rock,5)
 b.block(0,11.516,-.617,w+.161,18.583,.786,granite,4)
 b.block(0,.121,-.051,w+.136,.732,.276,granite,4)
 const belts=[[.811,.132,.39,rock],[5.733,.196,.458,granite],[9.248,.144,.33,granite],
  [9.379,.234,.483,carving],[11.338,.217,.483,carving],[11.554,.284,.693,granite],
  [11.843,.202,.911,cap],[26.782,.487,.957,granite],[27.267,.239,1.214,cap],
  [27.488,1.013,.837,carving],[28.525,.377,1.231,granite],[29.128,.249,1.491,cap],
  [29.39,.128,1.38,rock],[29.531,.34,1.011,carving]]
 for(const [y,h,d,c] of belts)b.block(0,y,.046,w+.221,h,d,c,4)
 for(let j=0;j<=n*7;j++)t.block(w*(j/(n*7)-.5),28.917,.498,.248,.233,.324,granite,4)
 for(let j=0;j<n;j++){
  const x=(j+.5)*width-r
  for(const s of sides){
   const u=x+s*width*.228
   for(let i=0;i<3;i++){
    const Y=12.401+i*4.704
    t.panel(u,Y,-.122,width*.394,3.974,iron)
    t.panel(u,Y+.078,-.107,width*.394-.154,3.817,window,11)
    t.panel(u,Y+.07,-.078,.055,3.919,metal)
    t.panel(u,Y+2.858,-.071,width*.394,.079,iron)
   }
  }
  t.block(x,12.379,.004,.158,14.306,.272,carving,4)
  for(const y of [16.46,21.188,25.907]){
   t.block(x,y,.057,width-.684,.395,.579,rock,4)
   t.block(x,y+.335,.182,width-.569,.156,.593,cap,4)
   for(let i=-1;i<=1;i++)t.panel(x+i*(width-.85)/3,y+.033,.361,(width-.883)/3-.091,.245,carving,4)
  }
  arch(K,t,x,.297,center?1.793:width*.357,center?6.896:6.682,center)
  if(!center){
   t.panel(x,9.788,.029,width-.428,1.364,0x4c5350)
   for(let j=-1;j<=1;j++)t.panel(x+j*(width-.427)/3,9.852,.056,(width-.564)/3-.079,1.246,window,11)
  }
  // A projecting band at the springings and the joints of the rustication.
  if(j===n-1)continue
  const u=x+width*.5
  t.block(u,-.211,.047,.681,9.535,.639,granite,4)
  for(let i=0;i<13;i++)t.panel(u,.833+.611*i,.376,.662,.033,0x665f57)
  t.block(u,6.622,.178,.883,.239,.581,carving,4)
 }
 for(const s of sides){
  const x=s*(r-(center?.274:.147)),m=center?.833:.477
  b.block(x,-.457,.056,m,27.326,.768,granite,4)
  for(const y of [.478,9.446,11.819,26.688])t.block(x,y,.104,m+.191,.239,1.051,carving,4)
 }
 if(center){
  for(const s of sides)ionic(K,t,L,s*2.461,.857,.671,true,0xffddd6)
 }else{
  ionic(K,t,L,0,.474,.483,false,X<0?0xf14247:0x3f68ff)
  t.block(0,27.72,.488,w*.619,.311,.197,granite,4)
 }
}
function eagle(K,f){
 const c=0x896f48,d=0xb28a4d
 const x=.163,z=-4.192
 // A globe and folded tail join the upper clock hood to the roof crest.
 f.lathe(x,z,[[1.337,39.357],[1.457,40.087],[1.112,40.425],[.581,40.588],
  [.942,41.249],[.827,41.729],[.334,42.164],[.066,42.182]],copper,19)
 f.lathe(x,z+.28,[[.361,41.782],[.281,42.216],[.556,42.592],
  [.523,43.134],[.251,43.494],[.102,43.674]],c,12)
 f.lathe(x-.138,z+.367,[[.19,43.317],[.319,43.632],[.243,43.923],[.081,43.981]],d,12)
 f.beam([x-.353,43.652,z+.503],[x-.752,43.484,z+.562],.098,brass,6)
 for(const s of sides){
  const P=(u,y,v=.2)=>[x+s*u,y,z+v]
  const wing=[P(.137,42.544),P(.318,43.162),P(1.483,43.981),P(3.251,44.361,-.421),
   P(2.621,43.386,-.159),P(1.325,42.561),P(.731,42.211)]
  const point=P(1.14,43.03,.389)
  for(let k=0;k<wing.length;k++)quad(K.T,f,[point,wing[k],wing[(k+1)%wing.length]],k%2?d:c)
  for(let j=0;j<15;j++){
   const t=j/14
   const A=P(.199+.927*t,42.347+.654*t,.334)
   const B=P(.87+2.534*t,42.211+2.027*t,.272-.439*t)
   const C=P(1.102+2.36*t,42.408+2.052*t,.081-.387*t)
   const D=P(.671+1.691*t,43.081+1.022*t,.118-.28*t)
   quad(K.T,f,[A,B,C,D],j%2?d:c)
   f.beam(A,C,.046,j%3?d:c,5)
  }
  f.beam(P(.167,42.954),P(1.531,43.932),.183,d,7)
  f.beam(P(1.513,43.912),P(3.201,44.222,-.406),.101,c,7)
  f.beam(P(.162,42.546,.49),P(.717,42.031,.433),.109,brass,7)
 }
}
function pediment(K,p){
 const {b,t}=K.pair(p)
 const shape=[[-7.986,29.749],[.03,32.425],[8.002,29.749]]
 for(const z of [-1.371,-.193])quad(K.B,b,shape.map(([x,y])=>[x,y,z]),carving)
 b.block(0,29.406,-.803,15.84,.467,1.74,granite,4)
 for(const s of sides){
  quad(K.B,b,[[0,32.425,-.193],[7.99*s,29.749,-.193],[s*7.99,29.749,-1.407],[0,32.425,-1.407]],rock)
  for(const [y,r,c] of [[0,.193,cap],[.281,.121,granite],[.445,.047,cap]])
   t.beam([0,32.428-y,-.161],[7.991*s,29.744-y,-.161],r,c,6)
  for(let j=0;j<12;j++)t.block(s*(j+.5)*.593,31.576-j*.198,-.119,.236,.219,.172,granite,4)
 }
 t.block(0,30.268,-.138,3.581,.847,.132,granite,4)
 word(K,t,0,30.397,-.034,2.169,.568,'1 8 9 9','#a4947a','#473d32')
 // The existing city model locates the high clock bay. A stepped hood
 // surrounds the 12 ft dial and ties into the triangular pediment.
 const h=36.307,z=-3.91
 b.block(.107,32.11,z-.573,7.286,4.211,.952,granite,4)
 for(const s of sides){
  b.block(.107+s*2.871,32.019,z-.529,1.281,3.641,1.287,carving,4)
  for(const [y,w] of [[32.41,1.628],[33.112,1.45],[35.558,1.512]])t.block(.109+s*2.884,y,z-.311,w,.266,1.416,cap,4)
 }
 const pt=(i,r,Z)=>[.107+r*cos(i*PI/26),h+r*sin(i*PI/26),Z]
 for(let j=0;j<26;j++){
  quad(K.B,b,[pt(j,3.381,z),pt(j+1,3.381,z),[.107,h,z]],granite)
  quad(K.B,b,[pt(j,3.389,z),pt(j+1,3.389,z),pt(j+1,3.389,z-.881),pt(j,3.389,z-.881)],carving)
  for(const [R,W,Y,c] of [[2.317,3.015,.12,carving],[3.034,3.341,.241,cap],[3.354,3.46,.279,rock]]){
   quad(K.T,t,[pt(j+.014,R,z+Y),pt(j+1-.014,R,z+Y),pt(j+1-.014,W,z+Y),pt(j+.014,W,z+Y)],c)
  }
 }
 for(const y of [32.279,33.657])t.block(.107,y,z+.169,6.761,.337,.527,cap,4)
 const clock=clocks(K)
 clock.face(t,.107,h,z+.221,1.829,iron)
 clock.finish()
 eagle(K,t)
}

function portals(K,p){
 const {b,t}=K.pair(p)
 for(const [x,key] of [[-4.924,'AMTRAK'],[0,''],[4.924,'COMMUTER RAIL']]){
  doors(K,p,x,-.191,3.489,3,{color:iron,open:1})
  for(const s of sides){
   t.block(x+s*1.794,.111,-.409,.168,3.204,.947,iron)
   t.block(x+s*1.783,.118,.067,.134,.419,.193,brass)
   t.block(x+s*1.773,2.352,.079,.136,.794,.21,bronze)
   t.panel(x+s*1.773,2.418,.191,.097,.652,led,16)
  }
  // Recessed glass doors with a warm interior behind their central gap.
  t.panel(x,.186,-.771,3.643,2.621,0x775e46)
  for(const s of sides){
   t.panel(x+s*.755,.317,-.752,1.309,1.617,0x977e68,11)
   t.block(x+s*.872,2.083,-.731,1.374,.064,.057,led,16)
  }
  t.block(x,2.379,-.431,3.578,.253,.919,iron)
  t.panel(x,2.449,.051,3.381,.081,led,16)
  if(key){
   t.block(x,2.544,-.431,3.567,.706,.945,iron)
   word(K,t,x,2.595,.063,3.286,.573,key,key==='AMTRAK'?'#1d3a55':'#70295c')
  }else fascia(K,t,x,2.549,.104,3.416,.693)
  for(const y of [3.243,5.649])t.block(x,y,-.532,3.707,.137,.916,bronze)
  K.light(p,x,2.261,.081,.552,0xffe5ac)
 }
 for(const x of [-7.188,-2.451,2.451,7.188]){
  const w=abs(x)>5?.796:.938
  b.block(x,-.375,-.613,w,6.965,1.214,granite,4)
  b.block(x,.026,-.467,w+.107,.612,1.172,rock,4)
  b.block(x,6.384,-.542,w+.227,.322,1.364,cap,4)
  for(let j=0;j<11;j++)t.panel(x,.711+.519*j,.006,w-.009,.029,0x786e5e)
  t.block(x,3.161,.047,.429,.754,.264,iron)
  t.block(x,3.273,.194,.309,.457,.179,led,16)
  t.block(x,3.757,.207,.374,.11,.234,bronze)
 }
 t.block(0,9.674,-.827,14.473,1.508,.392,granite,4)
 const heading=K.art.plate('terminal inscription',489,46,(c,w,h)=>{
  lettering(c,'S O U T H   S T A T I O N',w/2+2,h/2+2,38,w-8,'#e2d2b1','bold 38px Georgia, serif')
  lettering(c,'S O U T H   S T A T I O N',w/2,h/2,38,w-8,'#40362e','bold 38px Georgia, serif')
 })
 heading(t,0,9.874,-.61,13.747,1.093)
 t.block(0,6.096,-.388,3.371,.519,.296,iron)
 word(K,t,0,6.156,-.223,3.244,.404,'B O S T O N','#233431','#ffdfa3')
 totem(K,p,-8.392,.111,-.258)
 roundel(K,p,8.162,3.465,.143,1.217,.204)
 const S=K.plaza(p)
 pad(S,-8.479,8.468,.136,5.576,granite)
 for(let j=-3;j<=3;j++)S.path(j*2.442,.141,j*2.442,5.582,.273,carving,4,.085)
 bollards(K,p,[[-7.201,2.66],[-5.92,2.66],[5.954,2.66],[7.222,2.66]],.156,.809,rock)
}

function corner(K,p){
 // Return the projecting walls to the curved colonnade, leaving the
 // existing memorial blocks and the tower visible above and behind.
 for(const s of sides){
  const f=K.plane(p,s*7.568,-3.352,-s*PI/2)
  f.block(0,-.412,0,3.526,30.124,.253,granite,4)
  for(const y of [.667,9.221,11.832,26.902,28.803,29.361])f.block(0,y,0,3.772,.234,.598,cap,4)
  for(let i=0;i<3;i++){
   f.panel(0,12.594+i*4.614,.142,2.34,3.981,iron)
   for(const k of sides)f.panel(k*.581,12.733+i*4.614,.157,1.062,3.637,window,11)
  }
 }
}
export function terminal(K,E){
 const p=E.main,{light,finish}=lightWash(K)
 bay(K,p,light,0,-1.15,0,14.773,3,true)
 for(const row of [
  [[-29.394,-18.629],[-22.781,-11.476],[-15.711,-6.415],[-7.521,-4.376]],
  [[7.514,-4.479],[15.907,-6.131],[23.648,-10.46],[30.373,-16.072]]
 ]){
  for(let j=1;j<row.length;j++){
   const [x,z]=row[j-1],[X,Z]=row[j]
   bay(K,p,light,(x+X)/2,(z+Z)/2,atan2(Z-z,X-x),hypot(X-x,Z-z)+.112,2)
  }
 }
 finish()
 corner(K,p)
 portals(K,p)
 pediment(K,p)
}
