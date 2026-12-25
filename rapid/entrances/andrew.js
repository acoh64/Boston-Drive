// Andrew Square is a through busway. Keep the clock tower, ticket hall,
// back passage and street exits separate so the bus lane stays open.
import {annex} from './layout.js'
import {descent,doors,curtain,lift,bench,quad,pad,ticket,fareGate,
 sides,metal,bright,frame,ink,led,red,stone,frost} from './kit.js'
import {word,fascia,roundel,totem} from './wayfinding.js'
import {clocks} from './dials.js'
const {sin,cos,PI,ceil}=Math
const slate=0x61737a,steel=0x8e999d,brightSteel=0xbec9cb,granite=0xaaa99d,
 blue=0x64888c,glass=0xb2d4da,concrete=0xbbbab1,brick=0x945949
const left=-38.46,right=35.71
function tower(K,p){
 const q=annex.andrw.east
 const x=-35.029,z=-14.989,a=3.209,H=11.844,P=15.123
 const {b,t}=K.pair(p,x,z)
 const dials=clocks(K)
 b.block(0,-.419,0,6.401,6.937,6.761,steel,6)
 b.block(0,6.492,0,6.146,5.419,6.146,slate)
 b.block(0,H-.187,0,6.683,.324,6.685,bright)
 b.block(0,6.186,0,6.749,.294,6.743,bright)
 b.block(0,-.443,0,q.w,.891,q.d,granite,4)
 for(let j=0;j<4;j++){
  const angle=j*PI/2
  const v=K.pair(p,x-a*sin(angle),z+a*cos(angle),angle)
  const f=v.t
  // Four triangular glass gables meet at crossed ridges. Each elevation
  // has its own Roman dial, steel mullions and an illuminated sill.
  const apex=[0,P,0],center=[0,P,-a]
  quad(K.G,f,[[-a,H,0],[a,H,0],apex],glass)
  for(const s of sides){
   const corner=[s*a,H,0]
   quad(K.B,f,[corner,apex,center],steel)
   v.b.beam(corner,apex,.126,bright,7)
   v.b.block(s*(a-.096),.071,-.069,.314,H-.029,.427,brightSteel)
   for(let k=1;k<=3;k++){
    const u=k/4,Y=H+(P-H)*(1-u)
    f.block(s*a*u,H,.037,.076,Y-H,.107,bright)
    f.beam([s*a*u,Y,.047],[s*a*u,Y,-a*(1-u)],.039,slate,5)
   }
  }
  f.block(0,H,.074,.117,P-H,.141,bright)
  v.b.beam(apex,center,.116,metal,6)
  f.block(0,6.576,.086,a*2,.079,.189,led,16)
  f.panel(0,6.669,-.064,5.951,4.82,0x7f9da0,11)
  for(let i=-3;i<=3;i++){
   f.block(i*.973,6.566,.03,.103,5.137,.219,metal)
   f.block(i*.978,.388,.227,.059,5.89,.079,slate)
   if(i!==3)f.panel((i+.5)*.965,.492,.212,.837,5.421,0x95b6b5,11)
  }
  for(const y of [.457,3.213,5.758,7.331,10.951])f.block(0,y,.174,6.029,.114,.225,brightSteel)
  dials.face(f,0,9.124,.276,1.542,frame)
  if(j===1||j===2){
   f.block(0,1.102,.279,2.81,3.282,.164,slate)
   f.block(0,1.231,.376,2.634,2.994,.087,red)
   word(K,f,0,1.32,.451,2.588,.508,'ANDREW','#b10f2c')
   const [X,Z]=p.at(x-(a+.523)*sin(angle),z+(a+.523)*cos(angle))
   const height=K.level(p)+3.017-K.g.height(X,Z)
   roundel(K,p,x-(a+.523)*sin(angle),height,z+(a+.523)*cos(angle),1.991,angle,false)
  }
 }
 dials.finish()
}
// The long ridges have white-painted open-web trusses. Glazed panels
// between metal bays bring light to the passenger island.
function gable(K,p,x,z,a,len,r,H,peak,logo=false){
 const {b,t,gl}=K.pair(p,x,z,a)
 const n=ceil(len/2.576)
 const pt=(j,s,u=1)=>[len*(j/n-.5),peak+u*(H-peak),s*r*u]
 for(const s of sides){
  for(let j=0;j<n;j++){
   const face=[pt(j,s),pt(j+1,s),pt(j+1,s,0),pt(j,s,0)]
   if(j%6<2)quad(K.B,b,face,steel)
   else quad(K.G,gl,face,glass)
   t.beam(pt(j,s),pt(j,s,0),.059,brightSteel,5)
   if(j%3===0){
    b.beam(pt(j,s),[pt(j,s)[0],H,0],.082,bright,5)
    b.beam(pt(j,s,.46),[pt(j,s)[0],H,0],.041,metal,5)
   }
  }
  b.beam(pt(n,s),pt(n,s,0),.082,brightSteel)
  for(const f of [.371,.666])t.beam(pt(0,s,f),pt(n,s,f),.041,metal,5)
  b.block(0,H-.215,s*r,len+.149,.247,.211,slate)
  b.block(0,H-.066,s*r,len+.073,.095,.286,bright)
  t.block(0,H-.284,s*(r-.127),len-.096,.099,.115,led,16)
 }
 b.block(0,peak-.047,0,len+.181,.129,.254,bright)
 for(const s of sides){
  const X=x+s*len*.5*cos(a),Z=z+s*len*.5*sin(a),rotation=a-s*PI/2
  const end=K.plane(p,X,Z,rotation)
  quad(K.G,end,[[-r,H,0],[r,H,0],[0,peak,0]],glass)
  end.block(0,H-.252,0,2*r+.281,.249,.216,steel)
  for(let j=-3;j<=3;j++){
   const f=j*.25,y=H+(peak-H)*(1-Math.abs(f))
   end.block(r*f,H,.029,.061,y-H,.116,bright)
  }
  if(!logo)continue
  const D=(peak-H)*.616,y=H+(peak-H)*.367
  end.block(0,H+.051,.043,D+.252,D+.257,.194,frame)
  const u=X-.331*sin(rotation),v=Z+.331*cos(rotation)
  roundel(K,p,u,y+K.level(p)-K.level(p,u,v),v,D,rotation,false)
 }
}
function roofs(K,p){
 const {b,t}=K.pair(p)
 const mid=(left+right)/2,len=right-left
 // A clear span over the bus lane. Recess the fascia behind the curb.
 b.block(mid,4.888,9.515,len,.296,10.017,steel,6)
 for(const z of [4.591,14.475]){
  b.block(mid,4.698,z,len+.077,.657,.279,steel)
  b.block(mid,5.236,z,len+.191,.134,.344,bright)
  t.block(mid,4.659,z,len,.078,.227,led,16)
 }
 for(let i=0;i<11;i++){
  const x=left+(i+.5)*len/11
  b.block(x,4.584,9.516,.239,.327,9.781,slate)
  t.block(x,4.489,10.146,.152,.107,6.37,led,16)
 }
 b.block(mid,4.862,4.629,len,1.621,.117,slate)
 for(const s of sides){
  const x=s>0?right:left
  b.block(x,4.677,8.941,.26,.558,10.978,steel)
  b.block(x,4.749,1.041,.202,1.787,7.157,slate)
  const side=K.plane(p,x,1.041,-s*PI/2)
  fascia(K,side,0,4.982,.169,6.914,1.13)
 }
 gable(K,p,mid,1.052,0,len,3.577,6.485,10.289,true)
 // Flanking decks are interrupted by three transverse skylights.
 const panels=[left,-26.38,-19.16,-2.015,5.37,22.33,29.65,right]
 for(let j=0;j<7;j++){
  const x=(panels[j]+panels[j+1])/2,w=panels[j+1]-panels[j]
  if(j%2){
   gable(K,p,x,-7.704,PI/2,10.441,w/2,6.49,10.303)
   continue
  }
  b.block(x,5.078,-7.704,w,.261,10.541,steel)
  for(const z of [-12.87,-2.525])b.block(x,5.086,z,w,1.442,.174,slate)
  for(const a of [x-w/2,x+w/2])b.block(a,5.075,-7.704,.177,1.457,10.522,metal)
  t.block(x,4.983,-7.704,w-.459,.117,.191,led,16)
 }
 gable(K,p,1.689,-15.981,0,68.04,3.129,6.481,9.914)
 b.block(1.689,5.446,-19.051,68.114,1.135,.184,slate)
 b.block(1.689,6.329,-19.125,68.356,.199,.281,bright)
 for(const x of [left,right]){
  const side=K.plane(p,x,-7.698,x===left?PI/2:-PI/2)
  side.block(0,5.133,0,10.321,1.336,.178,slate)
  for(let k=-4;k<=4;k++)side.block(k*1.092,5.117,.139,.047,1.324,.049,bright)
 }
}
function column(K,p,x,z){
 const h=K.level(p)-K.level(p,x,z)+4.906
 const {b,t}=K.pair(p,x,z,0,K.level(p,x,z))
 b.block(0,-.166,0,.572,h+.173,.59,concrete,6)
 t.block(0,.073,0,.709,.537,.721,granite,4)
 t.block(0,h-.543,0,.749,.219,.797,metal)
 for(const s of sides){
  b.beam([0,h-1.222,0],[s*1.169,h,0],.131,brightSteel,5)
  t.block(0,.724,s*.314,.451,.097,.041,0xf1bf38)
 }
 K.post(p,x,z,.381)
}
function buses(K,p){
 const S=K.plaza(p)
 pad(S,-38.581,35.77,4.431,13.426,0x565657,4,.071)
 pad(S,-38.574,35.76,.023,4.429,granite)
 pad(S,-38.574,35.76,13.424,14.516,granite)
 for(const z of [4.568,13.279])S.path(left,z,right,z,.157,0xe6c55a,0,.082)
 for(let i=0;i<15;i++){
  const a=left+4.943*i
  S.path(a,9.516,a+2.071,9.516,.089,0xe8ddbe,0,.082)
 }
 for(const x of [-35.16,-22.69,-10.51,6.753,19.086,32.592]){
  column(K,p,x,13.922)
  column(K,p,x,3.897)
  K.light(p,x,4.341,6.126,.86,0xfff3da)
 }
 for(const [x,z] of [[-37.94,-2.623],[-37.94,-10.893],[35.078,-2.793],[24.971,-7.428]])column(K,p,x,z)
 const t=K.plane(p)
 for(const [i,x] of [-29.771,-15.69,10.913,26.123].entries()){
  const y=3.177,z=3.792
  for(const s of sides)t.block(x+s*1.154,y+.563,z,.046,1.411,.046,ink)
  t.block(x,y,z,2.886,.822,.183,ink)
  const f=K.plane(p,x,z,PI)
  word(K,f,0,y+.063,.106,2.756,.693,'BUS   •   '+String.fromCharCode(65+i),'#efb937','#191f24')
  word(K,t,x,y+.063,z+.106,2.756,.693,'BUS   •   '+String.fromCharCode(65+i),'#efb937','#191f24')
  bench(K,p,x,.986,3.447)
 }
}

function busLobby(K,E){
 const p=E.busway,q=annex.andrw.hall
 const {w,d}=q,{b,t,gl}=K.pair(p)
 const H=4.858,a=w*.5
 descent(K,q,{belt:1,wall:0xc7cbbb,sign:'Red Line'})
 for(const s of sides){
  const x=s*13.291
  curtain(K.pair(p,s*a,-d/2,-s*PI/2),0,0,d,H,6,metal)
  curtain(K.pair(p),x,-.087,17.84,H,10,slate)
  b.block(s*4.951,-.262,-.349,.61,5.573,.973,concrete,6)
  t.block(s*4.917,.142,.131,.669,.611,.145,granite,4)
  t.block(s*4.916,1.146,.159,.466,.989,.088,red)
  word(K,t,s*4.916,1.261,.212,.386,.752,'↓','#b7192a')
  t.block(x,-.265,-d/2,17.615,.411,d,granite,4)
  fareGate(K,p,s*9.641,-3.357,4)
  for(let j=0;j<3;j++)ticket(K,p,s*(13.974+j*1.228),-2.456)
  for(let k=0;k<8;k++)t.block(s*(4.258+2.374*k),4.569,-d/2,.132,.091,d-.119,led,16)
  b.block(s*17.761,-.243,-d-.13,9.357,5.762,.348,steel,7)
 }
 b.block(0,2.421,0,9.393,2.443,.318,slate)
 b.block(0,3.626,.423,10.584,.176,1.287,metal)
 b.block(0,2.371,.045,9.36,.136,.334,bright)
 t.block(0,2.299,.104,8.911,.079,.111,led,16)
 for(const s of sides)t.block(s*3.072,3.413,.119,.062,.359,.157,bright)
 fascia(K,t,0,2.601,.206,8.382,.911)
 gl.panel(0,3.846,.179,8.862,.859,frost)
 roundel(K,p,-4.978,3.033,.473,1.398,0,false)
 t.block(-4.942,2.768,.303,.145,.611,.228,metal)
 totem(K,p,5.811,.873,.262)
 // The cross passage between the two station wings leads to the lift.
 curtain(K.pair(p,0,-d,PI),0,0,23.021,H,12,metal)
 K.light(p,0,2.417,.757,.743)
}
function dorchester(K,p){
 const {t,b,gl}=K.pair(p)
 const H=5.719
 b.block(0,-.289,-11.464,6.069,H+.317,.288,steel,7)
 b.block(0,-.311,-5.822,6.144,.433,11.331,granite,4)
 b.block(0,H,-5.926,6.17,.271,11.617,slate)
 for(const s of sides){
  const x=s*2.956
  b.block(x,-.206,-.416,.657,H+.219,.881,concrete,6)
  b.block(x,.081,-.313,.768,.461,.824,granite,4)
  b.block(x,1.043,.019,.357,1.361,.184,steel)
  t.panel(x,1.134,.129,.229,1.124,led,16)
  b.block(x,-.114,-5.739,.217,H+.1,11.084,steel,6)
  const u=K.plane(p,x,-5.892,-s*PI/2)
  for(let j=0;j<6;j++){
   const a=(j-2.5)*1.799
   u.panel(a,.549,.121,1.717,3.691,0xacc8cc,11)
   u.panel(a,3.111,.139,1.771,.061,bright)
  }
  t.block(s*1.572,H-.172,-5.473,.194,.167,10.25,led,16)
 }
 fareGate(K,p,0,-6.335,4)
 ticket(K,p,-2.19,-3.507,-.534)
 ticket(K,p,2.181,-3.562,.627)
 gl.panel(0,3.409,-.103,5.347,1.866,frost)
 b.block(0,2.34,-.137,5.389,1.091,.353,slate)
 b.block(0,3.441,.263,6.569,.234,1.503,metal)
 b.block(0,5.316,-.133,6.264,.401,.477,brightSteel)
 t.block(0,2.354,.111,5.481,.086,.123,led,16)
 for(let j=-3;j<=3;j++)t.block(j*.873,3.519,-.108,.126,1.879,.233,slate)
 doors(K,p,0,-.123,5.292,5)
 fascia(K,t,0,2.552,.131,5.653,.817)
 t.block(0,3.839,.104,4.961,1.087,.221,ink)
 word(K,t,-.729,4.018,.234,3.056,.747,'DORCHESTER AVE')
 roundel(K,p,1.737,4.522,.319,1.159,0,false)
 t.block(0,4.19,-10.958,5.451,.681,.353,ink)
 word(K,t,0,4.231,-10.752,4.817,.541,'Trains   •   Buses →')
 K.light(p,0,3.154,.74,.517)
 totem(K,p,3.926,.427,.236)
 bench(K,p,-3.919,-2.881,2.312,PI/2)
}
function back(K,E){
 const q=annex.andrw
 const {b,t}=K.pair(E.busway)
 const {w,d}=q.rear
 b.block(17.139,-.339,-13.312,w,5.486,d,steel,6)
 b.block(17.139,4.914,-13.312,w+.14,.315,d+.223,granite,4)
 const p=E.exitonly,f=K.plane(p)
 doors(K,p,0,-.041,3.234,3,{solid:true})
 f.block(0,2.388,-.081,3.781,.928,.264,frame)
 word(K,f,0,2.453,.067,3.415,.372,'ANDREW','#c11b28')
 word(K,f,0,2.856,.066,3.415,.337,'Busway  ←')
 f.block(0,3.243,.027,4.105,.226,.641,bright)
 lift(K,q.shaft,{tone:slate,h:5.292,name:'Andrew  •  Elevator'})
 const m=K.plane(q.shaft)
 m.block(0,3.217,.093,2.793,1.315,.17,metal)
 roundel(K,q.shaft,0,3.888,.268,1.137,0,false)
 for(const s of sides)m.block(s*2.177,.379,.114,1.061,1.752,.218,0x809c9b,7)
 b.block(30.773,-.451,-13.375,q.west.w,5.476,q.west.d,concrete,6)
 for(let j=0;j<4;j++){
  t.block(27.129+j*2.436,.532,-7.671,2.061,3.367,.187,frame)
  t.block(27.129+j*2.436,.613,-7.562,1.931,3.215,.073,steel,7)
 }
 // The survey also grouped the two service buildings south of the
 // platform with the station. Rebuild their two distinct footprints.
 const utility=(x,z,w,d,h,c)=>{
  b.block(x,-.481,z,w,h+.451,d,c,2)
  b.block(x,h-.193,z,w+.191,.247,d+.121,granite,4)
  b.block(x,h+.061,z,w+.266,.092,d+.27,slate)
 }
 utility(7.782,-30.016,6.612,25.013,5.256,concrete)
 utility(22.191,-28.229,7.564,18.066,6.171,brick)
 for(const [x,z,r]of [[6.067,-29.46,.617],[6.042,-40.439,.391]]){
  t.lathe(x,z,[[r,5.29],[r,6.271],[r+.12,6.318],[r+.12,6.466],[.091,6.49]],metal,11)
 }
 const polygon=[[25.91,-19.201],[46.062,-19.213],[46.068,-35.806],[25.904,-41.204]]
 for(let j=0;j<polygon.length;j++){
  const [x,z]=polygon[j],[u,v]=polygon[(j+1)%polygon.length]
  quad(K.B,b,[[x,-.641,z],[u,-.641,v],[u,7.465,v],[x,7.465,z]],brick,2)
  quad(K.B,b,[[x,7.465,z],[u,7.465,v],[35.011,7.465,-28.277]],slate)
  b.beam([x,7.424,z],[u,7.424,v],.108,stone,5)
 }
 for(let j=0;j<3;j++)t.block(40.448,1.229+j*1.497,-19.154,6.837,1.242,.143,slate,7)
}
export function andrew(K,E){
 const p=E.busway
 roofs(K,p)
 tower(K,p)
 buses(K,p)
 busLobby(K,E)
 dorchester(K,E.dotave)
 back(K,E)
}
