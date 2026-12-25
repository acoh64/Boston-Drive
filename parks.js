import {ink,rect} from './panels.js'

const {ceil,round,min,max,hypot,sin,cos,PI}=Math
const rail=0x292b29,granite=0xc6beb0,shadow=0x9f9588,dark=0x5c5c53
export function parkFence(S,pts,high=1.573,plinth=.228,c=rail){
 for(let i=1;i<pts.length;i++){
  const [x,z]=pts[i-1],[X,Z]=pts[i],length=hypot(X-x,Z-z)
  const u=(X-x)/length,v=(Z-z)/length,n=max(1,round(length/3.151)),d=length/n
  for(let j=0;j<n;j++){
   const a=x+d*(j+.5)*u,b=z+d*(j+.5)*v
   const f=S.ground(a,b,u,v)
   const h0=plinth+.162,h=high-h0-.123
   // The stone base is stepped as it follows the grade.
   if(plinth>0){
    f.block(0,-.12,0,d+.014,plinth+.18,.31,shadow,4)
    f.block(0,plinth-.043,0,d+.019,.122,.396,granite,4)
   }
   for(const y of [h0,high-.373,high-.212])f.block(0,y,0,d+.024,.034,.088,c)
   const N=round(d/.152)
   for(let k=0;k<N;k++){
    const q=d*((k+.5)/N-.5)
    f.block(q,h0-.077,0,.025,h+.098,.022,c)
    f.lathe(q,0,[[.033,high-.116],[.044,high-.081],[0,high+.034]],c,4)
   }
   for(const q of j===n-1?[-d/2,d/2]:[-d/2]){
    f.block(q,plinth,0,.086,high+.012-plinth,.077,c)
    f.lathe(q,0,[[.071,high-.093],[.054,high+.014],[.086,high+.114],[.023,high+.212],[0,high+.227]],c,7)
   }
   S.post(a,b,.593)
   S.post(a+d*u*.393,b+d*v*.393,.439)
   S.post(a-d*u*.393,b-d*v*.393,.439)
  }
 }
}
export function gatepost(f,x,z,r=1,high=2.67){
 const h=high
 f.block(x,-.231,z,r*1.23,.681,r*1.23,shadow,5)
 f.block(x,.392,z,r*1.1,.103,r*1.1,granite)
 f.block(x,.493,z,r,h-.773,r,granite,4)
 for(const d of [-1,1])f.block(x,.625,z+d*r*.511,r*.67,h-1.081,.038,0xc1b7a7,4)
 f.block(x,h-.412,z,1.17*r,.087,r*1.17,shadow)
 f.block(x,h-.33,z,1.241*r,.219,r*1.241,granite)
 f.block(x,h-.107,z,1.137*r,.151,r*1.137,granite)
}
export function acorn(S,scene,x,z,size=1){
 const c=0x252b2c,h=4.206*size
 const f=S.ground(x,z)
 f.lathe(0,0,[[.209,-.165],[.217,.131],[.181,.203],[.143,.263],[.119,.698],[.134,.796],[.086,.892],[.069,h-.703],[.099,h-.614],[.094,h-.457],[.176,h-.327],[.142,h-.257]],c,10)
 for(let j=0;j<8;j++)f.beam([.123*cos(j*PI/4),.25,.123*sin(j*PI/4)],[.11*cos(j*PI/4),.679,.11*sin(j*PI/4)],.012,c,4)
 f.lathe(0,0,[[.133,h-.272],[.196,h-.128],[.18,h+.214],[.131,h+.324],[.071,h+.361]],0xffedcf,12,16)
 f.lathe(0,0,[[.108,h+.289],[.134,h+.339],[.039,h+.397],[.017,h+.492],[0,h+.508]],c,10)
 f.lathe(0,0,[[.207,h-.055],[.208,h-.032]],dark,12)
 S.post(x,z,.124);S.light(scene,x,z,h-.03,0xffdaad,.72)
}
export function tDisc(art){
 return art.plate('subway-roundel',118,118,(c,W,H)=>{
  for(const [r,col] of [[58,'#151515'],[51,'#fffefa']]){
   c.beginPath();c.arc(59,59,r,0,2*PI);c.fillStyle=col;c.fill()
  }
  rect(c,21,25,76,17,'#151515');rect(c,50,36,18,59,'#151515')
 })
}
export function tMarker(S,art,x,z,u=1,v=0,height=3.464){
 const f=S.ground(x,z,u,v),disk=tDisc(art)
 f.lathe(0,0,[[.111,-.114],[.107,.086],[.078,.144],[.062,height]],rail,8)
 for(const s of [-1,1])disk(S.ground(x,z,u*s,v*s),0,height-.234,.054,.707,.707)
 S.post(x,z,.098)
}
export function descent(B,S,art,x,z,u,v,w,h,depth,station,way,line=0x0b8053){
 const f=S.ground(x,z,u,v),{p,block,beam,panel}=f
 const a=w/2
 const sign=art.plate(station+way,477,103,(c,W,H)=>{
  rect(c,0,0,W,H,'#15191d');rect(c,0,0,W,28,'#'+line.toString(16).padStart(6,'0'))
  ink(c,station,15,67,52,267,'#f4f3ec','bold','left')
  ink(c,way,369,65,24,196,'#fefdfa')
 })
 for(const s of [-1,1]){
  block(s*(a-.085),-.137,-depth*.5,.17,h+.133,depth,0xdfd6be,5)
  beam([s*(a-.299),1.016,.269],[s*(a-.299),1.016,-.809],.039,rail,8)
  beam([s*(a-.299),1.016,-.809],[s*(a-.299),.079,-depth+.211],.041,rail,8)
  block(s*(a-.299),.013,.258,.068,1.022,.055,rail)
 }
 block(0,-.189,-depth,w,h+.213,.192,0x25272a)
 block(0,h-.174,-depth*.5,w+.133,.214,depth+.153,0x9a998e)
 block(0,h-.652,.024,w+.145,.705,.24,0x251e18)
 sign(f,0,h-.603,.152,w,.592)
 for(let j=0;j<9;j++){
  block(0,.09+j*.117,-depth+.118+(9-j)*.046,w-.702,.066,.093,0x756c5d)
  block(0,.154+j*.117,-depth+.141+(9-j)*.046,w-.722,.019,.103,0xc8bca7)
 }
 for(let i=0;i<4;i++)block(0,h-.246,-depth*.5+(i-1.5)*depth*.22,w*.717,.037,.141,0xffe8c2,16)
 for(const s of [-1,1]){
  const off=s*(a-.679)
  block(off,.019,-.195,1.014,.201,.146,rail)
  block(off,h-.86,-.195,1.014,.204,.142,rail)
  for(const dir of [-1,1])block(off+dir*.492,.116,-.195,.065,h-.828,.141,rail)
  panel(off,.216,-.164,.952,h-1.075,0xc8cacc,11)
  block(off,.984,-.069,.948,.083,.106,0x96978c)
 }
 return f
}
