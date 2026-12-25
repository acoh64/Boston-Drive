import * as T from 'three'
import {nightMix} from '../nightState.js'
import {batch,dice} from '../architectural.js'
import {frontage} from './frontage.js'
import {ink,rect} from '../panels.js'
import {glassEntry} from '../shops/flagships.js'
import {passenger} from '../passengers.js'

// The corner was surveyed as a single triangular parcel. The lower red
// wing and higher buff-brick wing share one restaurant on the ground floor.
const {sin,cos,ceil,PI,hypot}=Math
const origin={x:-1954.626,z:-1051.88,yaw:-Math.atan2(1.33,12.754),y:2.203}
const low=7.917,high=10.773,knee=12.801,t=2.584
const buff=0xe6cda5,red=0xb26248,salt=0xe8e7dc,iron=0x202126,bronze=0x373731,slate=0x514a45
const oxide=0x753d30,terra=0x985139,tuff=0xd79669,putty=0xe5d7bc,trim=0xf7f5eb,lead=0x99938b
const paper=0xf0f0e9,black=0x17191c,green=0x232f27,oak=0xba8051,apricot=0xffcb82
const cx=22.949,cz=-2.25,r=2.38
const arc=(a,offset=0)=>[cx+sin(a)*(r+offset),cz+cos(a)*(r+offset)]
const [tx,tz]=arc(t),ux=cos(t),uz=-sin(t)
const side=(d,h=0)=>[tx+ux*d-uz*h,tz+uz*d+ux*h]
const step=(knee-tx)/ux,len=(.078-tx)/ux
const edge=side(len)

function crown({f,w},x,h,rich=false){
 for(const [b,d,y,c] of [[-.586,.092,.084,oxide],[-.531,.125,.067,terra],
  [-.461,.162,.066,oxide],[-.406,.173,.288,0x6a3c2d],[-.14,.397,.08,oxide],[-.077,.478,.059,terra],[-.023,.487,.044,0x683e30]]){
  f.block(x,h+b,.5*d,w+.024,y,d+.025,c)
 }
 const n=ceil(w/.303)
 for(let i=0;i<n;i++){
  const a=x+w*((i+.5)/n-.5)
  f.block(a,h-.37,.179,.121,.237,.162,0x8f4935)
  f.block(a,h-.275,.244,.15,.135,.091,terra)
  for(const d of [-.039,0,.039])f.panel(a+d,h-.22,.291,.014,.071,oxide)
 }
 if(rich){
  f.block(x,h-.945,.016,w,.05,.041,putty)
  f.block(x,h-.994,.02,w,.053,.061,terra)
  for(let i=0;i<n;i+=1){
   const a=x+w*((i+.5)/n-.5)
   f.panel(a,h-.837,.024,.294,.094,0xb77654)
   if(i%2)continue
   f.panel(a,h-.916,.027,.117,.239,0xe2c89f)
   f.panel(a,h-.837,.032,.308,.082,0xe1c193)
  }
 }
}

function sash(F,x,b,h,base,dark=false,seed=0,width=1.084){
 const {f,glass}=F
 const warm=(seed+43)%5<2,w=width-.14,band=base===red?0xd6b595:tuff
 f.block(x,b-.027,-.008,width+.092,h+.043,.021,0x392f28)
 f.panel(x,b+.023,.012,width-.049,h-.021,warm?0x9d785d:0x54636e,warm?11:8)
 glass.panel(x,b+.061,.063,width-.116,h-.153,trim)
 for(const i of [-1,1]){
  const a=x+(width*.5-.035)*i
  f.block(a,b,.071,.072,h,.112,trim)
  f.block(x+i*(width*.5+.031),b-.014,.04,.045,h+.036,.112,putty)
  for(let k=0;k<8;k++){
   const q=.167+(k%2===0?.067:0)
   f.panel(x+i*(width*.5+.003+q*.5),b+k*h*.125,.016,q,h*.125-.005,band,2)
  }
 }
 const count=seed%3?3:4
 for(let k=1;k<count;k++)f.block(x+w*(k/count-.5),b+.048,.082,.015,h-.079,.016,dark?lead:0xc1bbab)
 for(let k=0;k<=4;k++){
  const y=b+(h-.048)*k*.25
  f.block(x,y,.089,width-.103,k%2?.014:.049,k%2?.012:.057,k%2?lead:trim)
 }
 f.block(x,b-.088,.057,width+.246,.097,.209,base===red?putty:0xc9ad89,4)
 f.block(x,b-.118,.048,width+.158,.036,.177,0x917662)
 for(let i=-6;i<=6;i++)f.block(x+i*(width+.269)/13,b+h,.018,(width+.261)/13-.005,.211,.057,i===0?0xe0b694:band)
 if(base===buff&&b>7){
  f.block(x,b-.226,.022,width+.077,.07,.137,0xbc996f)
  for(const i of [-1,1])f.block(x+i*(width*.5+.048),b-.798,.011,.104,.645,.053,0xc7986a,2)
 }
}

function wing(F,isHigh,windows,transform=0){
 const {f,w}=F,top=isHigh?high:low,c=isHigh?buff:red
 f.block(w/2,3.777,-.132,w+.009,top-3.777,.264,c,2)
 f.panel(w/2,3.82,.005,w,.106,0x8c6044,2)
 f.panel(w/2,top-.738,.006,w,.295,0x92674c,2,.665)
 crown(F,w/2,top,!isHigh)
 for(let i=0;i<windows.length;i++){
  const a=windows[i],x=typeof a==='number'?a:a[0]
  const seed=i*7+transform
  if(a[1]!==false)sash(F,x,4.108,1.977,c,i%3===0,seed,isHigh?1.17:1.053)
  if(isHigh&&a[2]!==false)sash(F,x,7.97,1.779,c,false,seed+6,1.14)
 }
}

function elevations(V){
 const {B,f,along,frame}=V
 const L=along(.018,.077,knee,.077),H=along(knee,.125,cx,.125)
 wing(L,false,[1.392,3.189,5.495,7.297,9.571,11.38],2)
 wing(H,true,[1.174,3.191,6.647],12)
 // Two inset, flat sash faces within a round return, continuous mouldings.
 for(let i=0;i<24;i++){
  const a=t*i/24,b=t*(i+1)/24
  const F=along(...arc(a),...arc(b))
  F.f.block(F.w/2,3.733,-.124,F.w+.018,high-3.733,.248,buff,2)
  crown(F,F.w*.5,high)
  B.poly([f.p(cx,high,cz),f.p(...withHeight(arc(b),high)),f.p(...withHeight(arc(a),high))],0x67625d,4)
 }
 for(const [i,a] of [.294,1.095,1.986].entries()){
  const F=frame(...arc(a,.024),cos(a),-sin(a))
  sash(F,0,4.108,1.978,buff,true,i+7,1.04)
  sash(F,0,7.97,1.778,buff,false,i+21,1.053)
  for(const k of [-1,1]){
   const p=F.f
   p.block(k*.487,4.048,-.118,.128,5.79,.227,buff,2)
  }
 }
 const sideHigh=along(tx,tz,...side(step))
 wing(sideHigh,true,[1.18,[3.92,true,false],5.81,9.543,11.624],21)
 wing(along(...side(step),...edge),false,[2.49,4.436,7.431,9.319,11.9,13.74],19)
 endWall(V)
}
const withHeight=([x,z],y)=>[x,y,z]

function endWall({f,B,along}){
 const [x,z]=edge
 const foot=[0,.079],end=side(step)
 const flat=(p,y)=>f.p(...withHeight(p,y))
 function roof(points,h){
  for(let i=2;i<points.length;i++)
   B.poly([flat(points[0],h),flat(points[i-1],h),flat(points[i],h)],0x716d68,4)
 }
 roof([foot,[knee,.076],end,edge],low)
 roof([end,[knee,.125],arc(0),[cx,cz],arc(t)],high)
 const west=along(x,z,...foot)
 west.f.block(west.w/2,-.301,-.107,west.w+.123,low+.312,.221,red,2)
 crown(west,west.w/2,low)
 const upper=along(...end,knee,.14)
 upper.f.block(upper.w/2,low,-.09,upper.w+.113,high-low+.019,.192,0x9e5e47,2)
 upper.f.block(upper.w/2,high-.13,0,upper.w+.12,.159,.254,oxide)
 f.block(14.083,high-.054,-5,2.419,1.865,2.805,0x9a9891,4)
 f.block(14.083,high+1.801,-5,2.558,.126,2.911,0x6a6964)
 for(let j=0;j<23;j++)f.block(14.083,high+.079+.073*j,-3.58,2.385,.028,.053,0xdfdbcf)
 f.block(5.19,low,-4.666,1.472,.727,4.273,0x928e88,4)
 f.block(5.19,low+.705,-4.666,1.554,.061,4.391,lead)
}


function fascia({f,w},d=0,z=0){
 f.block(w/2,2.991,d-.245,w+.028,.879,.531,salt,4)
 f.block(w/2,3.241,d-.104,w+.025,.581,.279,bronze)
 for(const [y,h,k,c] of [[2.947,.064,.137,trim],[3.175,.087,.074,paper],
  [3.802,.054,.083,black],[3.853,.046,.139,bronze]]){
  f.block(w/2,y,d+k/2,w+.035,h,k+.022,c)
 }
 if(z>.2)f.block(w/2,3.199,d-z*.5,w+.064,.233,z+.213,salt)
}

function reveal({f,glass,screen},n,h,split=2,col=black,blind=0,lower=salt,w=.079){
 const x=n/2
 f.block(x,-.237,-.144,n+.036,.24+h,.311,lower,4)
 f.block(x,h-.012,.031,n+.011,.059,.131,col)
 f.block(x,2.94,.031,n+.011,.06,.131,col)
 f.block(x,2.527,.02,n+.011,.06,.119,col)
 for(let i=0;i<=split;i++){
  const a=n*i/split
  f.block(a,h,.019,w,3-h,.128,col)
  if(i===split)continue
  const u=a+n/(2*split)
  glass.panel(u,h+.024,.025,n/split-.043,2.942-h,paper)
  f.block(u,2.423,-.055,n/split-.073,.126,.11,0x726962)
  if(blind){
   screen.block(u,2.472-blind,-.109,n/split-.093,blind,.017,0xcac1a9,4)
   screen.block(u,2.461-blind,-.109,n/split-.091,.026,.034,0xa99c84)
  }
 }
}

function flowerBox(F,x,y,z,w,seed){
 const {f}=F,rand=dice(seed)
 f.block(x,y,z,w,.384,.384,trim,4)
 f.block(x,y+.379,z,w+.063,.057,.463,salt)
 f.block(x,y+.428,z,w-.095,.022,.285,0x554333)
 f.panel(x,y+.061,z+.198,w-.129,.258,paper,4)
 for(const y0 of [.01,.336])f.block(x,y+y0,z+.203,w,.027,.026,0xe2ddcb)
 for(const s of [-1,1]){
  f.block(x+s*w*.426,y-.076,z,.121,.089,.329,0xf0efe6)
  f.block(x+s*(w-.057)*.5,y,z+.203,.046,.407,.027,salt)
 }
 for(let i=0;i<29;i++){
  const a=x+(rand()-.5)*(w-.087),h=.107+rand()*.242
  const j=rand(),b=rand()-.5
  f.beam([a,y+.431,z],[a+b*.18,y+.414+h,z+.19*b],.008,0x3c6724,3)
  for(let k of [-1,1])f.beam([a+b*.06,y+.411+h*.4,z+b*.1],[a+b*.091+k*.085,y+.458+h*.65,z+b*.17],.033,j>.6?0x809849:0x435737,4)
  if(rand()>.34)f.block(a+b*.18,y+.416+h,z+.19*b,.052,.033,.051,j>.53?0xfaefcf:0xe5cbe2)
 }
}

function sign(V){
 const {art,f}=V
 const bg=0x27312a
 f.block(10.57,3.254,.276,3.736,.578,.186,bg)
 const mark=art.plate('Fallow Kin',752,116,(c,w,h)=>{
  rect(c,0,0,w,h,'#29332c')
  const letters='FALLOW KIN'
  for(let i=0;i<letters.length;i++){
   const x=63+i*70
   ink(c,letters[i],x+2,65,77,65,'#17201b','800')
   ink(c,letters[i],x,60,77,65,'#f3f0e6','800')
  }
 })
 mark(f,10.57,3.279,.376,3.62,.548,0xfffefb,1.44)
 // Cropped moss wall and light monogram next to the entrance.
 f.block(14.726,.687,.245,1.652,2.209,.173,0x233122,4)
 const seed=dice(724)
 for(let i=0;i<222;i++){
  const x=14.014+1.416*seed(),y=.713+2.016*seed()
  f.panel(x,y,.334+seed()*.008,.153,.156,seed()>.35?0x334326:0x617345,15)
 }
 const name=art.plate('garden letters',261,298,(c,w,h)=>{
  ink(c,'f',92,159,222,146,'#f8f4e6','500 222px Georgia,serif')
  ink(c,'k',159,179,185,147,'#eee8d5','500 185px Georgia,serif')
 })
 name(f,14.716,1.219,.348,.917,1.117,trim,1.57)
 const number=art.plate('Main entrance',170,81,(c,w,h)=>{ink(c,'853',85,42,59,163,'#ded5bf','500')})
 number(f,9.465,2.599,.432,.359,.165)
 for(const x of [.226,4.361,8.604,12.686,16.576,20.532,22.842]){
  const z=x===20.532||x===22.842?1.096:x>12?.313:.877
  f.block(x,2.016,z,.074,.857,.085,iron)
  f.block(x,2.042,z+.045,.053,.803,.026,0x3b3a36)
  f.block(x,1.991,z,.068,.035,.054,apricot,16)
 }
}

function shopfront(V,blinds){
 const {f}=V
 const frame=(x,z,u=1,v=0)=>{
  const face=V.frame(x,z,u,v),p=face.f.p(0,0,0),h=face.f.p(1,0,0)
  face.screen=blinds.frame(p[0],p[2],h[0]-p[0],h[2]-p[2],p[1])
  return face
 }
 const along=(x,z,a,b)=>{
  const w=hypot(a-x,b-z)
  return {...frame(x,z,(a-x)/w,(b-z)/w),w}
 }
 fascia(along(0,.146,cx,.146),0)
 // Three window bays, with the door set into the west reveal of the third.
 for(const [a,b,z,blind] of [[.467,4.171,.916,1.388],[4.719,8.291,.846,1.336],[9.991,12.449,.733,1.302]]){
  const w=b-a,F=frame(a,z)
  reveal(F,w,1.091,2,black,blind)
  f.block((a+b)*.5,2.966,z/2,w,.189,z+.141,salt)
  for(const x of [a,b]){
   f.block(x,-.168,(z+.061)/2,.121,3.191,z+.063,salt,4)
   f.block(x,2.945,z+.082,.216,.132,.192,paper,4)
  }
  if(a<9){
   for(let k=0;k<2;k++)flowerBox(F,(k+.5)*w/2,.364,.252,w*.448,54+Math.floor(217*a)+k)
  }
 }
 // Structural pier returns and pilaster caps
 for(const [a,b,d] of [[0,.427,.813],[4.171,4.723,.804],[8.269,8.744,.802],[12.443,16.833,.174]]){
  f.block((a+b)/2,-.259,d*.5-.102,b-a,3.346,d+.19,salt,4)
  f.block((a+b)/2,2.938,d,b-a+.155,.144,.149,paper)
 }
 glassEntry(frame(8.743,.099),.609,.089,0,1,1.212,2.425,green)
 V.glass.panel(9.352,2.487,.095,1.191,.521,trim)
 f.block(9.356,-.033,.476,1.285,.137,1.077,0xbeb7a6)
 for(const x of [8.439,12.666])f.block(x,2.939,.479,.567,.181,.965,paper,4)
 f.block(12.146,.71,.847,.198,.108,.173,0x9a3526)
 // Corner suite is recessed at the secondary entrance.
 glassEntry(frame(16.833,.229),.56,.061,0,1,1.118,2.427,black)
 V.glass.panel(17.393,2.485,.218,1.112,.547,trim)
 f.block(17.368,-.082,.55,1.114,.157,.969,lead,4)
 f.block(17.943,-.084,.474,.097,3.096,1.007,black)
 reveal(frame(17.973,.93),cx-17.973,.444,3,black,.975)
 f.block((16.833+cx)/2,2.973,.409,cx-16.833,.236,1.282,salt,4)
 f.block((16.833+cx)/2,3.126,.629,cx-16.833,.169,.772,paper)
 f.block((16.833+cx)/2,3.261,.45,cx-16.833,.483,1.135,bronze)
 f.block((16.833+cx)/2,3.705,.914,cx-16.833,.137,.273,black)
 for(let i=0;i<6;i++){
  const F=along(...arc(i*t/6,.81),...arc((i+1)*t/6,.81))
  if(i<4)reveal(F,F.w,.444,1,black,i<2?.26:0)
  else F.f.block(F.w/2,-.212,-.279,F.w+.148,3.266,.609,salt,4)
  fascia(F,0,.96)
 }
 sign(V)
}


function dining(V){
 const {f,B}=V
 f.block(11.421,-.041,-1.885,22.86,.127,5.589,0xa07755,4)
 f.block(11.441,2.98,-1.885,23.098,.119,5.589,0xc2ac90)
 for(const y of [.069,2.969])for(let j=0;j<12;j++){
  const point=(u,z)=>f.p(...withHeight(arc(t*u/12,z),y))
  B.poly([f.p(cx,y,cz),point(j,.849),point(j+1,.849)],y>2?oak:0xa5744d,4)
 }
 f.block(10.57,.057,-4.469,21.815,2.987,.21,0xf9efdb,2)
 f.block(10.57,.061,-4.184,21.435,1.161,.31,0xc19169,4)
 for(let i=0;i<201;i++){
  const x=.21+i*.108
  f.block(x,2.907,-1.73,.084,.111,5.162,i%3===1?0xba865b:0xc99b78)
 }
 // A wall of backlit green hills, with a round light inset above the ridge.
 const horizon=x=>1.85+.335*sin(1.426*(x-.96))+.224*cos(.74*x)
 for(let i=0;i<70;i++){
  const x=i*.296,z=-4.215,X=x+.297
  const y=horizon(x),Y=horizon(X)
  B.poly([f.p(x,1.018,z-.005),f.p(X,1.018,z-.005),f.p(X,Y,z-.005),f.p(x,y,z-.005)],0x486024,4)
  B.poly([f.p(x,1.018,z),f.p(X,1.018,z),f.p(X,Y,z),f.p(x,y,z)],0x61702d,15,[0,0,.32,0,.32,1,0,1])
  B.poly([f.p(x,y,z+.034),f.p(X,Y,z+.034),f.p(X,Y+.046,z+.034),f.p(x,y+.046,z+.034)],apricot,16)
 }
 for(let j of [4.315,11.952]){
  for(let i=0;i<24;i++){
   const p=(k,r,z=-4.14)=>f.p(j+r*cos(k*PI/12),2.166+r*sin(k*PI/12),z)
   B.poly([p(i,0),p(i,.338),p(i+1,.338)],0xad865b,4)
   B.poly([p(i,.331),p(i,.375),p(i+1,.375),p(i+1,.331)],0xffdba0,16)
  }
 }
 for(let i=0;i<7;i++){
  const x=[1.2,3.15,5.453,7.546,11.354,13.56,15.437][i]
  const z=-1.47
  f.block(x,.829,z,1.335,.061,1.113,putty,4)
  f.block(x,.096,z,.196,.733,.196,oak)
  for(const s of [-1,1]){
   const a=x+s*.852
   f.block(a,.495,z,.473,.053,.51,0xb07c52)
   f.block(a+s*.248,.49,z,.086,.541,.498,0xe7d8be,4)
   for(const u of [-1,1])for(const v of [-1,1])f.block(a+u*.188,.083,z+v*.185,.04,.423,.04,0xd9b186)
   f.lathe(x+s*.422,z,[[.146,.896],[.153,.921],[0,.922]],paper,9)
   f.lathe(x+s*.344,z+.313,[[.034,.887],[.039,1.019],[0,1.022]],0xc9e1df,8)
   const seed=2*i+(s>0?57:41)
   if(i%3!==1&&i!==4)passenger(B,f,a,.547,z,seed,{size:.91,turn:s*PI/2,gaze:sin(i)*.36,pose:i===0?'cup':'',indoor:true})
  }
  f.lathe(x,z,[[.043,.881],[.036,1.008],[0,1.011]],green,6)
  f.lathe(x,z,[[.133,2.42],[.139,2.465,apricot,16],[.083,2.588],[.009,2.61],[.009,2.931]],0xb18957,10)
 }
 const C=V.frame(20.173,-2.4)
 C.f.block(.339,.051,-1.184,6.015,2.983,.305,0x784b2c,4)
 C.f.block(.286,.062,.619,5.881,1.086,.471,0xb07652,4)
 C.f.block(.318,1.144,.657,5.943,.085,.917,0xf5e7d0,4)
 for(let j=0;j<3;j++){
  const y=1.233+j*.506
  C.f.block(.339,y,-.822,5.741,.044,.457,0xd5ae88)
  C.f.block(.338,y-.078,-1.021,5.651,.062,.047,apricot,16)
  for(let k=0;k<25;k++){
   const c=[0x944e22,0x395039,0xa97837,0x9ba887][(k+j)%4]
   C.f.lathe(k*.218-2.328,-.742,[[.054,y],[.051,y+.239],[.021,y+.28],[.02,y+.381]],c,5)
   C.f.panel(k*.218-2.328,y+.095,-.692,.092,.103,putty)
  }
 }
 for(let i=0;i<4;i++){
  const x=-1.775+i*1.226
  C.f.lathe(x,1.408,[[.252,.071],[.061,.183],[.037,.728],[.246,.731],[.247,.826],[0,.829]],0xc1a381,10)
  if(i!==2)passenger(B,C.f,x,.845,1.409,i+391,{size:.951,pose:i===3?'cup':'',indoor:true,gaze:sin(i)*.352})
 }
 passenger(B,C.f,.434,.951,-.176,91,{turn:PI+.305,standing:true,indoor:true,coat:0xefede5})
}

function escape({f}){
 const black=0x212528
 const beam=(a,b,t=.018)=>f.beam(a,b,t,black,4)
 const deck=(x,X,y)=>{
  for(const h of [0,.991])for(const z of [.222,1.289])f.block((x+X)/2,y+h,z,X-x,.059,.05,black)
  for(let a=x;a<X;a+=.128)f.block(a,y,.726,.041,.052,1.112,black)
  for(let s of [x,X]){
   for(let z of [.142,1.313])f.block(s,y,z,.051,1.063,.049,black)
   for(let h of [.532,.816,1.021])beam([s,y+h,.102],[s,y+h,1.314])
   beam([s,y,1.228],[s,y-1.538,.035],.028)
  }
  for(let h of [.337,.617,.856,1.047])beam([x,y+h,1.289],[X,y+h,1.289])
 }
 deck(.177,1.914,7.742)
 deck(4.338,6.969,3.994)
 const x=1.49,X=5.63,y=7.742,Y=3.994
 for(let j=0;j<20;j++){
  const k=(j+.5)/20
  f.block(x+(X-x)*k,y+(Y-y)*k,.754,.255,.033,1.016,black)
 }
 for(let z of [.262,1.256]){
  for(let h of [0,.424,.765,1.03])beam([x,y+h,z],[X,Y+h,z],h?.018:.042)
  for(let k=0;k<=1;k+=.25)beam([x+k*(X-x),y+k*(Y-y),z],[x+k*(X-x),y+k*(Y-y)+1.03,z],.023)
 }
 // Horizontal counterweighted stair above the service entrance.
 for(let z of [.236,1.262]){
  for(let h of [-.156,.08,.274,.474])beam([6.163,3.466+h,z],[11.822,3.466+h,z],.023)
  for(let a of [6.163,11.822])beam([a,3.291,z],[a,3.965,z])
 }
 for(let j=0;j<18;j++)f.block(6.164+.332*j,3.33,.731,.053,.055,1.014,black)
 beam([8,5.773,.05],[8,5.773,1.385],.043)
 beam([8,5.17,.052],[8,5.773,1.385],.026)
 beam([8,5.773,1.325],[8,3.82,1.325],.013)
}


function service(V){
 const {along,art}=V
 const full=along(tx,tz,...edge),{f,w}=full
 const back=along(...arc(t,.82),...arc(t,-.042))
 back.f.block(back.w/2,-.253,-.035,back.w+.064,4.034,.139,salt,4)
 f.block(w/2,-.297,-.181,w+.028,3.59,.364,salt,2)
 fascia(full)
 for(let x of [11.506,25.32]){
  f.block(x,.09,.065,1.021,2.291,.139,0xd1d1c5)
  f.block(x,.118,.14,.916,2.123,.016,paper)
  for(let k of [-1,1])f.block(x+.471*k,.107,.167,.052,2.17,.071,salt)
  for(let a=0;a<9;a++){
   const p=j=>f.p(x+.335*cos(j*PI/9),1.856+.321*sin(j*PI/9),.166)
   V.B.poly([p(a),p(a+1),f.p(x,1.856,.166)],iron)
   f.beam([x,1.856,.183],[x+.327*cos(a*PI/9),1.856+.326*sin(a*PI/9),.183],.012,salt,4)
  }
  f.block(x+.335,.998,.219,.106,.054,.121,0x714f34)
  for(let i=0;i<18;i++){
   const a=i*PI/18,b=(i+1)*PI/18
   for(let j=0;j<6;j++){
    const q=(u,k)=>f.p(x+.925*cos(u)*cos(k*PI/12),2.431+.664*sin(u)*cos(k*PI/12),.057+.914*sin(k*PI/12))
    V.B.poly([q(a,j),q(b,j),q(b,j+1),q(a,j+1)],0x2d3a32)
   }
  }
  const name=x<18?'4':'8'
  art.plate('service '+name,74,71,(c,w,h)=>ink(c,name,w/2,h/2,62,w,'#f9f3e4'))(f,x,2.469,.984,.177,.167)
 }
 for(const a of [13.844,19.103]){
  f.block(a,3.463,.287,.802,a<14?5.88:5.171,.59,0x954e39)
  for(let j=0;j<4;j++)f.block(a,3.837+j*1.498,.279,.849,.049,.664,0x5c2f25)
  f.block(a,2.532,.331,.799,.836,.686,salt)
  f.block(a,3.301,.312,.812,.204,.638,0x815340)
 }
 f.block(16.57,2.176,.05,1.338,.957,.031,black)
 f.panel(16.57,2.223,.078,1.244,.874,0x725c4a,11)
 for(let a of [-1,0,1])f.block(16.57+a*.316,2.204,.09,.025,.934,.038,iron)
 for(const x of [1.736,6.783,13.397,21.43,24.271]){
  f.block(x,2.57,.135,.23,.203,.237,black)
  f.block(x,2.545,.158,.211,.044,.154,0xffd48d,16)
 }
 escape(full)
}

export function fallowKin(scene,g,mat,blocks,stores){
 const tile=blocks.find(b=>b.rows.some(r=>r.id===73837))
 const lot=tile?.rows.find(r=>r.id===73837)
 if(!lot||lot.X!==-1942||lot.Z!==-1060)return
 lot.rebuilt=true
 const V=frontage(scene,g,windowLight(mat),origin)
 const blinds=batch(T,mat)
 const {S}=V
 const row=['Fallow Kin','restaurant','853',lot.id,...S.world(.119,.794),...S.world(22.89,.94),0,'Main Street','custom']
 if(!stores.rows.some(q=>q[3]===lot.id&&q[0]===row[0]))stores.rows.push(row)
 elevations(V)
 shopfront(V,blinds)
 dining(V)
 service(V)
 S.surface([[8.401,1.131],[12.996,1.131],[12.996,2.809],[8.401,2.809]],0x454541,4,.068)
 for(const x of [15.6,15.939]){
  const h=S.ground(x,3.419)
  h.lathe(0,0,[[.059,.043],[.059,.119],[.029,.146],[.029,.891],[0,.901]],0xb53227,9)
  for(let j=0;j<15;j++){
   const p=u=>[0,.603+.22*sin(2*PI*u/15),.218*cos(2*PI*u/15)]
   h.beam(p(j),p(j+1),.023,0xbd392c,6)
  }
 }
 const hang=blinds.mesh('Solar shades')
 V.group.add(hang)
 const root=V.finish('Fallow Kin · Main and Bishop Allen',660,12,-7)
 // Switch the original skyline shell and the detailed replacement on
 // the same frame at both distance thresholds of the measured block.
 for(const m of V.group.children)if(m.name.endsWith(' · signs')){
  m.material.customProgramCacheKey=()=> 'Main · lettering'
  m.material.onBeforeCompile=shader=>{
   shader.uniforms.kinNight=nightMix
   shader.fragmentShader='uniform float kinNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight+=vec3(.831,.747,.616)*diffuseColor.rgb*kinNight;
    #include <opaque_fragment>
   `)
  }
 }
 root.update=()=>{
  V.group.visible=!!tile.close
  if(!tile.close)return
  hang.scale.y=1-nightMix.value*.862
  hang.position.y=(1-hang.scale.y)*(origin.y+2.472)
 }
 return root
}


// A warm bounced-light term close to the counter and the dining tables.
// Outside these windows the shared architectural material is unchanged.
function windowLight(mat){
 if(!mat.userData.architectureAtlas)return mat
 const owner=mat.clone(),base=mat.onBeforeCompile
 owner.customProgramCacheKey=()=> 'Main · pendant spill'
 owner.onBeforeCompile=function(s,renderer){
  base.call(this,s,renderer)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 fk=site+vec3(1954.626,-2.203,1051.88);
   fk.xz=mat2(.99461,-.103719,.103719,.99461)*fk.xz;
   if(fk.y<3.08 && fk.z<1.04 && fk.z> -5.6){
    float aisle=1.-smoothstep(.63,1.,fk.z);
    float room=smoothstep(-5.6,-4.45,fk.z)*aisle;
    float seat=1.-smoothstep(2.24,3.034,fk.y);
    vec3 lobe=vec3(mod(fk.x-.136,2.07)-1.035,fk.y-2.39,fk.z+1.47);
    float lantern=1./(1.+dot(lobe,lobe));
    float grill=smoothstep(15.9,17.8,fk.x)*exp(-abs(fk.z+2.51)*.46);
    outgoingLight+=diffuseColor.rgb*room*vec3(.985,.58,.297)*
     (.08+.91*lantern+.556*grill+.091*seat)*(.215+uWindowNight*.874);
   }
   #include <opaque_fragment>
  `)
 }
 return owner
}
