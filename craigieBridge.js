import * as T from 'three'
import {batch} from './architectural.js'
import {site,areaDetail,shrub} from './publicWorks.js'
import {panelAtlas,rect,ink} from './panels.js'
import {lamp} from './spans.js'
import {craigie} from './northPoint.js'
import {recordPavement} from './ride/pavement.js'

const {sin,cos,min,max,abs,PI}=Math
const ashlar=0x9c9284,base=0x948877,cap=0xd0c7b6,edge=0xddd2c0,black=0x292e2e
const iron=0x38423e,rail=0x736e63,verdigris=0x698f72,steel=0x818584,zinc=0xb2b6b5
function balcony(art){
 return art.plate('Craigie',359,137,(c,w,h)=>{
  for(let x=0;x<w;x+=w/8){
   rect(c,x,7,4.1,h-9,'#453934')
   rect(c,x+2,7,1.6,h-12,'#8a7562')
   rect(c,x+20,20,3.8,83,'#695954')
   rect(c,x+12,54,18,4,'#574d48')
  }
  for(let k of [3,16,h-13,h-6])rect(c,0,k,w,5,'#5f5149')
 })
}
// Downward facing acorns on ornate iron arms, used on both approaches.
export function basinLight(scene,f,x,y,z,i=1){
 const p=0x283636
 f.lathe(x,z,[[.211,y],[.211,y+.144],[.146,y+.301],[.145,y+1.17],[.098,y+1.33],[.062,y+6.8],[.106,y+6.96],[0,y+7.14]],p,9)
 f.beam([x,y+6.611,z+i*.079],[x,y+6.611,z-1.49*i],.044,p)
 f.beam([x,y+5.582,z],[x,y+6.584,z-i*1.281],.029,p)
 for(let j=0;j<4;j++){
  const r=.17-j*.036
  const q=a=>[x,y+6.53-r+r*cos(a),z-i*(.185+.297*j+r*sin(a))]
  for(let k=0;k<7;k++)f.beam(q(2*PI*k/7),q(2*PI*(k+1)/7),.014,p,4)
 }
 const t=z-1.444*i
 f.lathe(x,t,[[.309,y+5.941],[.311,y+6.063],[.211,y+6.203],[.151,y+6.339],[.043,y+6.427],[.043,y+6.613]],p,10)
 f.lathe(x,t,[[.064,y+5.714],[.192,y+5.81],[.268,y+5.964]],0xffeac6,9,16)
 lamp(scene,f.p(x,y+5.793,t),.951,0xffdb9a,y)
}
function signal(scene,f,art){
 f.lathe(0,0,[[.226,.028],[.214,.298],[.133,.365],[.083,.671],[.072,4.991],[0,5.225]],steel,10)
 f.block(0,3.08,0,.42,1.29,.39,iron)
 for(let j=0;j<3;j++){
  const h=3.314+j*.438
  f.beam([0,h,.151],[0,h+.034,.416],.202,black,12)
  f.beam([0,h-.033,.359],[0,h-.032,.439],.159,[0x48fa94,0x563c15,0x5c1811][j],12)
  if(!j){
   f.block(0,h-.034,.436,.207,.207,.009,0x38e597,16)
   lamp(scene,f.p(0,h,.45),.145,0x25fc87)
  }
 }
 const face=art.plate('stay',128,169,(c,w,h)=>{
  rect(c,0,0,w,h,'#f9f8f2',6);rect(c,4,4,w-8,h-8,'#221e1b',5);rect(c,7,7,w-14,h-14,'white',3)
  c.strokeStyle='#151614';c.lineWidth=15
  c.beginPath();c.moveTo(39,151);c.bezierCurveTo(37,91,87,119,86,51);c.stroke()
  c.beginPath();c.moveTo(85,22);c.lineTo(114,67);c.lineTo(58,67);c.fillStyle='#121312';c.fill()
  c.beginPath();c.moveTo(27,45);c.lineTo(27,82);c.lineTo(44,100);c.stroke()
 })
 face(f,0,1.043,.162,.88,1.159)
}
function gate(f){
 f.block(0,.032,0,.677,1.543,.73,0x7b8382)
 f.block(0,.104,.413,.557,.898,.124,0xa7aaa7)
 f.block(0,.859,-.28,.357,1.474,.33,steel)
 for(let i=0;i<18;i++){
  f.block(-.22-i*.012,1.297+i*.388,.173,.131,.389,.112,i%2?0xc0221b:0xfaf8f5)
  if(i%6===3)f.beam([-.234,1.418+i*.388,.173],[-.234,1.418+i*.388,.283],.075,0xad2019)
 }
 f.beam([-.22,1.442,-.14],[-.22,1.442,.298],.208,0x494b45,13)
 f.block(0,1.777,-.262,.316,.66,.327,black)
 for(const j of [1.926,2.223])f.beam([0,j,-.138],[0,j,.069],.131,0x74271a,9)
}
function roadway(scene,g,group,B,S,art){
 const b=g.north.dam,f=S.F(0,0),surf={},picket=balcony(art)
 const y=(d,l=0)=>b.height(...b.point(d,l))
 const P=(d,v,l)=>f.p(d,y(d,l)+v,l)
 const frame=(d,l,i=1)=>S.F(d,l,i,0,y(d,l))
 function pave(k,d,D,l,r,L=l,R=r,h=.013){
  const m=g.pavement[k],pts=[P(d,h,l),P(d,h,r),P(D,h,R),P(D,h,L)]
  if(k==='road')recordPavement(b,pts)
  ;(surf[k]??=batch(T,m.mat)).poly(pts,0xffffff,0,pts.flatMap(([x,,z])=>[x/m.tile,z/m.tile]))
 }
 const run=(p,q,r,w,c,t=0)=>{
  const [x,y,z]=p,[X,Y,Z]=q
  const a=[x,y,z-w],b=[x,y,z+w],A=[X,Y,Z-w],F=[X,Y,Z+w]
  const pts=[a,b,F,A].map(v=>f.p(...v)),cap=pts.map(([x,y,z])=>[x,y+r,z])
  B.poly(cap,c,t,[0,0,0,w,1,w,1,0])
  B.poly([pts[3],pts[2],pts[1],pts[0]],c,0,null,.487)
  B.poly([pts[0],pts[3],cap[3],cap[0]],c,t,[0,0,1,0,1,r*.4,0,r*.4],.878)
  B.poly([pts[1],cap[1],cap[2],pts[2]],c,t,[0,0,0,r*.4,1,r*.4,1,0],.885)
 }
 const segment=(d,D,l,L,h,H,w,c,t=0)=>run([d,y(d,l)+h,l],[D,y(D,L)+h,L],H,w*.5,c,t)
 for(let n=0;n<52;n++){
  const d=b.a+n*(b.b-b.a)/52,D=b.a+(n+1)*(b.b-b.a)/52
  const [l,r]=b.limits(d),[L,R]=b.limits(D)
  pave('road',d,D,l,r,L,R,.008)
  B.poly([P(d,-.593,l-.178),P(d,-.593,r+.178),P(D,-.593,R+.178),P(D,-.593,L-.178)],iron)
  const m=(l+r)/2,M=(L+R)/2
  for(const i of [-1,1]){
   const a=i<0?l:r,e=i<0?L:R,u=a-.71*i,v=e-.71*i
   pave('gold',d,D,m+i*.768-.058,m+i*.768+.058,M+i*.768-.058,M+i*.768+.058,.022)
   pave('paint',d,D,u-.067,u+.067,v-.067,v+.067,.023)
   if(n%3===0&&d>-61)pave('paint',d,D,a/2-.067,a/2+.067,e/2-.067,e/2+.067,.023)
   if(d>-42&&D<38){
    segment(d,D,.334*i,.334*i,.483,.193,.112,zinc)
    segment(d,D,.338*i,.338*i,.341,.114,.128,steel)
    frame(d,i*.28).block(0,.02,0,.184,.656,.153,steel)
   }
   const w=a+1.139*i,W=e+1.139*i
   segment(d,D,w,W,-.433,.557,2.282,cap,4)
   segment(d,D,a+i*.362,e+i*.362,-.827,.663,.286,verdigris)
   segment(d,D,a+i*2.171,e+i*2.171,-.616,.756,.184,0x737369)
   for(let k=0;k<4;k++)segment(d,D,i*(.743+2.331*k),i*(.743+2.331*k),-.963,.903,.251,0x49605d)
   if(d>-75&&D<56&&!(i>0&&d> -75&&d< -37)){
    const A=a+2.133*i,E=e+2.133*i
    picket.face([P(d,.158,A),P(D,.158,E),P(D,1.213,E),P(d,1.213,A)])
    segment(d,D,A,E,1.182,.066,.08,rail)
    frame(d,A).block(0,.073,0,.107,1.153,.107,rail)
   }
  }
  frame(d,0).block(0,-.907,0,.154,.42,r-l-.12,iron)
 }
 // Eastbound two-lane departure continues into Leverett Circle.
 for(let j=0;j<7;j++){
  const d=b.b+2.427*j
  pave('road',d,d+2.432,-1,8.993,-1,8.993,.005)
  if(j%3===0)pave('paint',d,d+2.432,4,4.129,4,4.129,.016)
 }
 for(const [k,q] of Object.entries(surf))group.add(q.mesh('Craigie Bridge · '+k))
 for(const i of [-1,1]){
  for(const d of [-38,-11,14,39])basinLight(scene,frame(d,9.378*i),0,.128,0,i)
  gate(S.F(i*17.913,-i*9.512,0,-i,y(i*17.913,-i*9.512)+.129))
  signal(scene,S.F(i*16.872,0,0,-i,y(i*16.872)),art)
  const q=frame(i*42.22,0)
  q.block(0,.113,0,.173,.756,.791,0xe9ac33)
  for(let n=0;n<4;n++)q.beam([i*.096,.829,-.39+n*.201],[i*.096,.205,-.141+n*.201],.05,black,4)
 }
 for(let d of [-15.971,-.66,15.234]){
  f.block(d,y(d)+.017,0,.118,.033,17.99,iron)
  f.block(d,y(d)-1.035,0,.423,.724,22.201,iron)
 }
}

function house(scene,B,S){
 const f=S.F(0,0),brick=0xb49776,copper=0x84513d,trim=0x493629,glass=0x324847
 function casement(q,x,y,w,h,n=3){
  q.block(x,y,.041,w+.221,h+.126,.194,trim)
  for(let j=0;j<n;j++){
   const X=x-w/2+(j+.5)*w/n
   q.block(X,y+.032,.152,w/n-.076,h-.052,.047,glass,j%3?8:11)
   q.block(X,y+h*.582,.184,w/n,.061,.061,trim)
  }
  q.block(x,y-.125,.109,w+.283,.144,.306,cap,4)
 }
 function hip(x,z,y,w,l,h){
  const k=max(.032,(w-l)/2),top=(X,Z,Y)=>f.p(x+X,y+Y,z+Z)
  f.block(x,y-.295,z,w,.298,l,trim)
  f.block(x,y-.114,z,w+.134,.154,l+.134,copper)
  for(const i of [-1,1]){
   B.poly([top(-w/2,i*l/2,0),top(w/2,i*l/2,0),top(k,0,h),top(-k,0,h)],0x706e70,4,[0,0,w/3,0,(w+k)/6,l/6,(w-k)/6,l/6])
   B.poly([top(i*w/2,l/2,0),top(i*w/2,-l/2,0),top(i*k,0,h)],0x666363,4,[0,0,l/3,0,l/6,l/6])
   for(let u=-w/2+.401;u<w/2-.158;u+=.754){
    f.block(x+u,y-.523,z+i*(l/2-.425),.09,.222,.756,0xa58260)
   }
  }
  f.block(x,y+h-.054,z,k*2+.067,.162,.133,ashlar)
 }
 for(const [x,z,w,l,H] of [[30.47,19.91,39.8,13.866,9.612],[51.4,18.121,4.136,7.638,8.601],
  [41.33,33.02,7.05,13.25,7.6],[13.84,34.658,7.565,4.571,5.672]]){
  f.block(x,-1,z,w,5.067,l,ashlar,5)
  f.block(x,3.966,z,w,H-3.966,l,brick,2)
  f.block(x,5.936,z,w+.131,.2,l+.154,cap,4)
  f.block(x,H-.825,z,w+.14,.237,l+.187,cap,4)
  hip(x,z,H,w+1.579,l+1.42,w>20?2.32:1.407)
 }
 for(let i of [-1,1]){
  const q=S.F(31,19.91+i*6.936,i)
  for(let k=0;k<9;k++)casement(q,(k-4)*4.353,6.196,2.441,2.219)
  if(i===1)for(let k=0;k<9;k++)casement(q,(k-4)*4.353,3.553,.849,1.539,1)
 }
 for(let k=0;k<3;k++)casement(S.F(10.56,21,0,1),k*3-1,6.166,2.137,2.12)
 f.block(41.223,10.31,19.84,1.135,2.892,1.448,brick,2)
 f.block(41.223,13.147,19.84,1.343,.334,1.677,cap,4)
 // Tender's tower. The lookout has an angled window on either side
 // of a deep projecting bay, carried on brackets above the brickwork.
 const x=10.49,z=16.275,w=6.37
 f.block(x,3.81,z,w,15.547,w,brick,2)
 for(const y of [5.941,14.297,18.832])f.block(x,y,z,w+.124,.217,w+.124,cap,4)
 for(const [i,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
  const q=S.F(x-v*w*.5,z+i*w*.5,i,v)
  q.block(0,14.521,.391,4.013,.269,1.012,trim)
  for(const h of [14.718,18.136])q.block(0,h,.469,3.899,.435,1.165,verdigris)
  for(const a of [-1,1]){
   q.beam([a*1.059,13.879,.022],[a*1.059,14.59,.946],.117,trim)
   q.block(1.528*a,14.91,.47,.766,3.251,1.07,verdigris)
   q.block(1.528*a,15.319,1.037,.592,2.3,.089,glass,8)
   q.block(1.528*a,16.978,1.097,.61,.081,.066,trim)
   q.block(1.916*a,15.319,.528,.066,2.298,.797,glass,8)
  }
  q.block(0,14.963,.802,2.405,3.193,.874,verdigris)
  q.block(0,15.281,1.264,2.183,2.431,.078,black)
  q.block(0,15.415,1.31,1.998,2.219,.047,0x526763,11)
  q.block(0,15.44,1.345,.058,2.231,.058,trim)
  if(i!==1){
   casement(q,0,11.696,.582,1.439,1)
   casement(q,0,8.152,.528,1.32,1)
  }
 }
 hip(x,z,19.508,8.494,8.494,1.008)
 f.lathe(x,z,[[.061,20.462],[.028,24.267],[0,24.413]],zinc,6)
 lamp(scene,f.p(x,16.511,z-4.813),.81,0xffbc7c,5.2)
}
function chamber(scene,B,S,art){
 const f=S.F(0,0),post=0x554536
 for(const i of [-1,1]){
  const x=i<0?-7.729:6.667
  f.block(x+i*3.53,-3,60.65,7.056,5.254,156.68,base,5)
  f.block(x+i*.91,2.239,60.65,1.918,.349,156.68,cap,4)
  f.block(x+i*2.91,-1,0,5.858,5.368,23.145,ashlar,5)
  f.block(x+i*1.818,3.698,0,3.649,.636,23.486,cap,4)
  f.block(x+i*1.177,-2,-20.963,2.485,6.089,9.17,base,5)
  f.block(x+i*1.164,3.849,-20.957,2.533,.479,9.694,cap,4)
  f.block(x,-.523,60.65,.203,1.054,156.78,0x5c5c4c,5)
  for(let v=-24;v<139;v+=3.684){
   const h=v<12?3.233:v>115?1.76:2.31
   f.block(x-i*.201,-.626,v,.423,h+.63,.395,post,4)
   f.block(x-i*.204,h-.179,v,.442,.191,.448,steel)
   if(v>16){
    const d=x+.73*i
    f.lathe(d,v,[[.208,2.52],[.173,2.78],[.147,2.88],[.25,2.92],[.221,3.003],[0,3.029]],black,8)
   }
   if(v<0||v>83)continue
   if(v%14<3.7){
    const v0=v+1.623,X=x-.226*i
    for(let u of [-1,1])f.beam([X,.07,v0+.231*u],[X,2.796,v0+.231*u],.033,zinc,6)
    for(let j=0;j<7;j++)f.beam([X,.223+j*.383,v0-.237],[X,.223+j*.383,v0+.237],.028,zinc,6)
   }
  }
  const rail=balcony(art)
  for(let j=0;j<2;j++){
   const v=15.091+j*94.3,X=x-i*.424
   f.block(X,.517,v,.261,.213,18.32,post)
   f.block(X,1.289,v,.259,.164,18.32,post)
  }
  for(let v=14;v<138;v+=3.001){
   const d=x+1.718*i
   rail.face([f.p(d,2.53,v),f.p(d,2.53,v+3),f.p(d,3.587,v+3),f.p(d,3.587,v)])
   f.block(d,3.56,v+1.5,.064,.062,3,iron)
   f.block(d,2.56,v,.078,1.128,.078,iron)
   if(v%27<3&&v>38)basinLight(scene,f,d+.63*i,2.569,v,i)
  }
  for(const v of [11.901,-25.39,135.53]){
   const d=x+i*.91,y=v<13?4.374:2.593
   f.block(d,y,v,.127,2.487,.184,iron)
   f.block(d,y+1.768,v,.674,.882,.498,black)
   for(let n of [-1,1])f.block(d,y+2.014,v+n*.257,.387,.407,.089,0x31dc85,16)
   lamp(scene,f.p(d,y+2.022,v),.318,0x28efa8)
  }
  for(let j=0;j<12;j++){
   const z=28.7+j*9.526,d=x+i*(7.631+1.318*sin(j))
   if(i>0&&(z<52||z>117||z>53&&z<78)||i<0&&z>118)continue
   S.tree(d,z,.587+sin(z)*.1,0xa4b256)
   shrub(B,f,d-i*2.28,S.Y(d,z),z,4.3,1.778,0x8f9f53,j)
  }
 }
 house(scene,B,S)
}
export function craigieBridge(scene,g,mat){
 const B=batch(T,mat),group=new T.Group(),art=panelAtlas(512,{lit:true})
 const b=craigie,S=site(B,g,b.x,b.z,Math.atan2(b.v,b.u))
 S.clear((d,l)=>l<144&&l> -32&&d> -52&&d<42)
 roadway(scene,g,group,B,S,art)
 chamber(scene,B,S,art)
 group.add(B.mesh('Craigie · drawbridge, gates and lock house'))
 art.finish(group,'Craigie · signs and railings')
 return areaDetail(scene,'Charles River Dam',471,-1438,741,group)
}
