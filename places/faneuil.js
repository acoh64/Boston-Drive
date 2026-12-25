import {frontage} from './frontage.js'
import {stonework} from '../stonework.js'
import {sculpture} from '../forms.js'
import {ink,rect} from '../panels.js'

const {sqrt,min,max,round,PI,cos,sin,abs}=Math
const brick=0xa65c49,rust=0x914434,dark=0x322828,stone=0xdbceae,grey=0x837973,white=0xfff7e3
const slate=0x4c5258,blue=0xb2bbc1,copper=0x456e63,aged=0x617a70,iron=0x292929,gold=0xf4be4d
const width=25.175,depth=31.957,eaves=17.541,ridge=22.068,tau=2*PI
const hall={x:1543.242,z:-671.117,yaw:-1.42314,y:3.079}

function halfGlass(B,f,x,y,z,r,fan=true,col=blue){
 for(let i=0;i<16;i++){
  const a=i*PI/16,b=a+PI/16
  const p=t=>f.p(x+r*cos(t),y+r*sin(t),z)
  B.poly([f.p(x,y,z),p(a),p(b)],col,8,[.49,.119,.49+.441*cos(a),.119+.798*sin(a),.49+.441*cos(b),.119+.798*sin(b)])
  if(fan&&i%2===0)f.beam([x,y,z+.034],[x+r*cos(a),y+r*sin(a),z+.034],.0173,white,4)
 }
 if(fan)stonework(B).curve(f,x,y,z+.036,r*.465,.035,white,{steps:10})
 f.block(x,y-.052,z+.038,r*2+.116,.087,.106,white)
}
function roundel(B,f,x,y,z,r){
 const {ring}=stonework(B)
 for(let j=0;j<20;j++){
  const t=j*PI/10,a=t+PI/10
  const p=t=>f.p(x+r*cos(t),y+r*sin(t),z)
  B.poly([f.p(x,y,z),p(t),p(a)],0xa6b5bc,8,[.5,.5,.5+.44*cos(t),.5+.44*sin(t),.5+.44*cos(a),.5+.44*sin(a)])
 }
 ring(f,x,y,z+.039,r-.039,.169,white)
 ring(f,x,y,z+.054,r+.062,.05,stone)
 for(const j of [-1,0,1]){
  const k=j*r*.516,h=sqrt(r*r-k*k)
  f.block(x+k,y-h,z+.038,.031,h*2,.035,white)
  f.block(x-h+h,y+k,z+.041,2*h,.031,.037,white)
 }
}
function panes(f,x,y,z,w,h,c,r=7){
 f.panel(x,y,z,w,h,c,8)
 for(const s of [-1,1])f.block(x+s*w*.5,y,z+.026,.107,h,.176,white)
 for(let j=-1;j<2;j++)f.block(x+w*j*.238,y,z+.044,.024,h,.036,white)
 for(let j=1;j<r;j++){
  const joint=j===round(r*.5)
  f.block(x,y+h*j/r,z+.042,w,joint?.097:.022,joint?.088:.036,joint?stone:white)
 }
 f.block(x,y-.038,z+.045,w+.123,.09,.176,white)
}
function window(B,f,x,y,Y,r,lunette=false){
 const {curve}=stonework(B)
 if(lunette){
  const h=2.373
  panes(f,x,y,.044,r*2,h,blue,5)
  f.block(x,y+h,.084,r*2+.21,.134,.189,white)
  Y=15.824
 }else panes(f,x,y,.043,r*2,Y-y,blue)
 halfGlass(B,f,x,Y,.045,r,true)
 curve(f,x,Y,.126,r-.024,.093,white,{steps:12,depth:.114})
 curve(f,x,Y,.103,r+.069,.179,rust,{steps:15,depth:.095,alt:brick})
 if(!lunette)f.block(x,Y+r+.064,.117,.154,.249,.201,white)
 f.block(x,y-.125,.154,2*r+.279,.13,.334,white)
}
function doors(f,x,y,w,h){
 f.block(x,y,.009,w,h,.103,0x231d1b)
 for(const k of [-1,1]){
  const a=x+w*.252*k,W=.484*w
  f.block(a,y,.058,W,h,.059,0x514947)
  for(let i=0;i<3;i++){
   const bottom=y+h*[.053,.304,.829][i],H=h*[.213,.484,.128][i]
   for(const s of [-1,1]){
    const u=a+s*W*.223
    f.block(u,bottom,.092,W*.354,H,.025,dark)
    f.block(u,bottom+.034,.107,W*.288,H-.059,.022,0x665a54)
   }
  }
  for(const h0 of [.259,1.443,h-.384])f.block(a+k*W*.441,y+h0,.129,.065,.238,.036,iron)
  f.block(x+k*.102,y+.944,.135,.084,.171,.071,0x9a7e4a)
  if(k<0)f.block(x-.162,y+1.191,.122,.179,.064,.038,0xb89a56)
 }
}
function groundBay(V,f,x,i,end,east,north,isDoor){
 const {B}=V
 const r=end&&i===3?1.129:.97,y=3.615
 halfGlass(B,f,x,y,.059,r,true)
 const {curve}=stonework(B)
 curve(f,x,y,.154,r,.108,white,{depth:.114})
 curve(f,x,y,.123,r+.101,.268,brick,{steps:19,depth:.107,alt:rust})
 f.block(x,y+r+.076,.092,.169,.338,.162,stone)
 for(const k of [-1,1]){
  f.block(x+k*(r+.076),.187,.078,.147,3.425,.184,white)
  if(end||i%2===1)f.block(x+k*(r+.098),y-.141,.164,.282,.147,.212,white)
 }
 if(isDoor){
  const count=east&&i>=2&&i<=4?4:2,h=.168*count
  doors(f,x,h,r*2-.023,y-h-.067)
  for(let j=0;j<count;j++){
   f.block(x,h-.492-j*.168,.375+.297*j,2*r+.514,.487,.62,0xb2a696,4)
   f.block(x,h-.033-j*.168,.381+.297*j,2*r+.553,.035,.653,0xd7cabc,4)
  }
  if(!end||east&&i!==3){
   const [X,,Z]=f.p(x,0,.872);V.S.post(...V.S.local(X,Z),.399)
  }
 }else{
  const u=1.189
  panes(f,x,u,.069,2*r,y-u,0x919ca1,5)
  f.block(x,u-.169,.157,2*r+.427,.17,.263,white)
  f.block(x,-.316,.126,2*r,.994+.316,.121,grey)
  for(const k of [-1,1]){
   f.block(x+r*k*.465,-.22,.177,.756,.99,.063,0x2b2c30)
   for(let j=0;j<8;j++)f.block(x+r*k*.465,.018+j*.084,.212,.715,.032,.036,0x515257)
  }
  if(end&&i===2||!end&&(i===2||i===6||north&&i===0||!north&&i===8)){
   for(let a=0;a<3;a++){
    const u=a===1?1.289:0,l=x+(a-1)*1.114
    const U=(j,z)=>[a===1?x+j*2.228-1.114:l,z,a===1?1.513:.225+j*1.288]
    for(let j=0;j<12;j++){
     const [X,,Z]=U(j/11,0)
     f.block(X,-.24,Z,.032,1.339,.031,0x81807f)
    }
    f.beam(U(0,1.102),U(1,1.102),.037,0x969593)
    f.beam(U(0,.11),U(1,.11),.03,slate)
   }
   const [X,,Z]=f.p(x,0,1.151)
   V.S.post(...V.S.local(X,Z),.919)
  }
 }
}


function signage(V,f,front){
 const blade=V.art.plate('Hall entry',289,137,(c,w,h)=>{
  rect(c,0,0,w,h,'#221d22')
  ink(c,'Faneuil Hall',144,53,44,258, '#fff6dd')
  ink(c,'Visitor Center & Historic Site',144,85,21,259,'#e5b359')
  ink(c,'✦  BOSTON  ✦',144,114,14,197,'#fcf0cb')
 })
 for(const s of [-1,1]){
  const u=s*5.124
  const [x,,z]=f.p(u,0,1.032),[X,,Z]=f.p(u,0,2.032)
  const q=V.B.frame(x,z,X-x,Z-z,hall.y)
  f.block(u,3.992,.224,.124,.719,.166,iron)
  f.beam([u,4.562,.178],[u,4.562,1.944],.043,iron,8)
  f.beam([u,4.043,.178],[u,4.553,.762],.031,iron)
  q.block(0,3.576,0,1.577,.809,.047,iron)
  for(const k of [-1,1]){
   q.block(k*.564,4.284,0,.039,.299,.041,iron)
   blade(V.B.frame(x,z,k*(X-x),k*(Z-z),hall.y),0,3.601,.032,1.551,.756)
  }
  if(!front)continue
  const label=V.art.plate('Entry information '+s,117,352,(c,w,h)=>{
   rect(c,0,0,w,h,'#252022')
   ink(c,s>0?'MUSEUM':'GREAT HALL',w*.5,29,17,106,'#f4e3c2')
   rect(c,6,52,106,5,'#aa6345')
   rect(c,13,68,91,89,'#d8a065')
   for(let j=0;j<5;j++){
    rect(c,16+j*17,87,12,42,'#492e29')
    rect(c,16+j*17,132,12,16,'#8b4931')
   }
   for(const [i,t]of ['Faneuil Hall','Boston, MA','1742'].entries())ink(c,t,58,187+22*i,16,98,'#e4e1d6')
   ink(c,s>0?'→':'←',58,298,51,80,'#f9db97')
  })
  f.block(s*1.691,1.253,.211,.572,1.793,.112,black)
  label(f,s*1.691,1.269,.272,.562,1.761)
 }
}
const black=0x1f1c1e
function pilasters(f,w,n){
 const dx=(w-1.294)/n
 for(let j=0;j<=n;j++){
  const x=dx*(j-n/2),edge=j===0||j===n
  for(const [i,low,h]of [[0,-.232,5.222],[1,5.934,4.843],[2,11.479,5.427]]){
   const col=i?white:stone
   f.block(x,low,.041,edge?.618:.451,h,.312,brick,2)
   if(edge)f.block(x+Math.sign(x)*.365,low,.03,.345,h,.305,rust,2)
   const y=h+low
   if(i===0)f.block(x,-.695,.174,.598,.947,.357,grey,4)
   else{
    f.block(x,low-.034,.173,.582,.151,.353,col)
    f.block(x,low+.093,.178,.515,.057,.326,stone)
   }
   f.block(x,y-.264,.153,.516,.096,.345,stone)
   f.block(x,y-.179,.172,.563,.149,.391,col)
   f.block(x,y-.067,.187,.681,.086,.432,white)
   if(i===2)for(const s of [-1,1]){
    f.beam([x+.252*s,y-.135,.311],[x+.252*s,y-.135,.421],.113,col,8)
    f.block(x+.252*s,y-.199,.408,.128,.128,.041,tan)
   }
  }
 }
 for(const [y,Y,t]of [[4.987,5.98,0],[10.758,11.52,1],[16.878,eaves,2]]){
  f.block(0,y,.143,w+.37,Y-y,.378,white)
  f.block(0,y+.013,.196,w+.563,.143,.487,stone)
  f.block(0,y+.181,.186,w+.466,.057,.483,white)
  f.block(0,Y-.221,.203,w+.698,.118,.591,stone)
  f.block(0,Y-.164,.228,w+.953,.074,.802,white)
  f.block(0,Y-.062,.203,w+1.151,.067,.923,dark)
  if(t){
   const q=t===1?n*4:n*11
   for(let k=0;k<=q;k++){
    const u=(k/q-.5)*w
    if(t===1){
     for(let p=-1;p<2;p++)f.block(u+p*.065,y+.189,.428,.048,.284,.108,white)
     f.block(u,y+.164,.438,.236,.041,.123,stone)
    }else f.block(u,y+.194,.451,.16,.233,.245,white)
   }
  }
 }
}
const tan=0xc7ad88
function pediment(B,f){
 const {curve}=stonework(B)
 const w=width+.562,high=ridge-eaves
 B.poly([f.p(-w*.5,eaves-.092,.052),f.p(w*.5,eaves-.092,.052),f.p(0,ridge,.052)],
  brick,2,[0,0,w/2.4,0,w/4.8,high/2.4])
 for(const s of [-1,1]){
  const end=w*s*.5
  for(const [y,r,c]of [[-.065,.117,stone],[.078,.168,white],[.183,.07,slate]]){
   f.beam([0,ridge+y,.253],[end,eaves+y,.253],r,c,4)
  }
  for(let j=0;j<43;j++)f.block(end*j/43,ridge-.341-high*j/43,.176,.133,.214,.238,white)
  roundel(B,f,s*5.977,18.593,.079,.546)
 }
 // Superimpose the larger blind arch over the tripartite fanlight.
 for(let j=0;j<32;j++){
  const a=j*PI/32,b=a+PI/32
  const q=(t,r)=>f.p(4.383*cos(t)*r,eaves+2.704*sin(t)*r,.104)
  B.poly([q(a,1),q(a,1.088),q(b,1.088),q(b,1)],white)
 }
 halfGlass(B,f,0,eaves+.072,.102,1.783,false)
 curve(f,0,eaves+.072,.151,1.756,.111,white,{steps:23,depth:.08})
 for(let i=-5;i<=5;i++){
  const u=i*.294
  f.block(u,eaves+.061,.148,abs(i)===2?.117:.034,sqrt(1.802**2-u*u),.078,white)
 }
 for(let j=1;j<=4;j++)f.block(0,eaves+.351*j,.161,2*sqrt(1.776**2-(j*.339)**2),.034,.056,white)
}
function elevation(V,end,s){
 const {B}=V,w=end?width:depth,n=end?7:9
 const f=end?V.frame(0,-s*depth*.5,-s,0).f:V.frame(s*width*.5,0,0,-s).f
 f.block(0,-.976,-.257,w,18.379,.512,brick,2)
 pilasters(f,w,n)
 for(let i=0;i<n;i++){
  const x=(i-(n-1)*.5)*(w-1.294)/n
  const door=end?(s>0?i>=1&&i<=5:i%2===1):s>0&&i===6
  groundBay(V,f,x,i,end,end&&s>0,s<0,door)
  window(B,f,x,6.932,9.648,.759)
  window(B,f,x,11.879,15.07,.745,!end)
 }
 for(const x of [-.316*w,.316*w]){
  f.beam([x,.046,.241],[x,17.529,.391],.057,0x5f4838,8)
  for(let j=0;j<3;j++)f.block(x,.934+j*6.028,.264,.18,.097,.297,copper)
 }
 if(end){pediment(B,f);signage(V,f,s>0)}
}


function barrel(V,f,x){
 const {B}=V,r=1.079,y=19.326
 const p=(a,z)=>f.p(x+r*cos(a),y+r*sin(a),z)
 for(let j=0;j<16;j++){
  const a=j*PI/16,b=a+PI/16
  B.poly([p(a,0),p(b,0),p(b,-5.811),p(a,-5.811)],slate)
  B.poly([p(a,0),p(b,0),f.p(x,y,0)],white)
 }
 f.panel(x,18.343,0,2*r,.983,white)
 for(const s of [-1,1]){
  const u=x+s*r
  B.poly([f.p(u,18.343,0),f.p(u,y,0),f.p(u,y,-3.051),f.p(u,18.343,-3.051)],stone)
 }
 stonework(B).curve(f,x,y,.061,r-.035,.128,white,{steps:16,depth:.155})
 roundel(B,f,x,y-.036,.027,.694)
}
function cornices(V){
 const {B,f}=V,w=width*.5+.511,h=depth*.5+.485
 for(const s of [-1,1]){
  const u=s*w,a=f.p(0,ridge+.184,-h),b=f.p(0,ridge+.184,h),c=f.p(u,eaves+.159,h),d=f.p(u,eaves+.159,-h)
  B.poly(s>0?[a,b,c,d]:[b,a,d,c],slate,4,[0,0,0,9,4,9,4,0])
  for(let i=1;i<28;i++){
   const x=u*i/28,y=ridge+.193-(ridge-eaves+.025)*i/28
   f.block(x,y,0,.035,.019,h*2,0x555f68)
  }
  const q=V.frame(s*9.681,0,0,-s).f
  for(let k=-2;k<=2;k++)barrel(V,q,6.31*k)
 }
 f.block(0,ridge+.162,0,.264,.082,2*h,aged)
 for(let i=0;i<2;i++){
  const x=i?6.418:-6.418,z=i?-10.796:10.796
  f.block(x,19.198,z,1.21,2.692,1.353,brick,2)
  f.block(x,21.811,z,1.334,.136,1.462,rust)
  f.block(x,21.945,z,1.469,.131,1.576,brick)
  f.block(x,22.039,z,1.544,.073,1.611,stone)
 }
}
function grasshopper(V,z){
 // Hammered copper silhouette with raised hind legs and a long, tapered tail.
 const f=V.frame(0,z,.921,-.389,hall.y+34.439).f,{oval,loft}=sculpture(V.B,f)
 loft('x',[[-1.061,.015,0,.008],[-.71,.045,0,.082,.062],[-.361,.088,0,.149,.11],
  [.057,.097,0,.183,.123],[.23,.12,0,.135,.112],[.383,.154,0,.17,.115],[.501,.148,0,.049]],gold)
 for(const s of [-1,1]){
  oval(.377,.202,s*.088,.049,.043,.032,0x935332,8,4)
  const legs=[
   [[-.682,-.202,.117],[-.347,-.155,.116],[-.552,.331,.117],[.027,.038,.113]],
   [[.361,-.242,.087],[.244,-.232,.102],[.196,.052,.091]],
   [[.41,.194,.04],[.789,.445,.161]]
  ]
  for(const L of legs){
   const p=([x,y,z])=>[x,y,s*z]
   for(let j=1;j<L.length;j++)f.beam(p(L[j-1]),p(L[j]),j===3?.062:j===2?.036:.021,gold)
  }
 }
}
function belfry(V){
 const z=-11.893,{B,f}=V,{curve}=stonework(B)
 f.block(0,20.282,z,5.042,5.013,5.042,0xc5c8bd,5)
 for(const [i,[u,v]]of [[1,0],[0,1],[-1,0],[0,-1]].entries()){
  const q=V.frame(-v*2.521,z+u*2.521,u,v).f
  for(const s of [-1,1]){
   q.block(s*2.189,21.36,.019,.561,3.865,.072,white)
   for(let j=0;j<8;j++)q.block(s*(j%2?2.234:2.114),21.262+j*.486,.078,j%2?.581:.821,.454,.134,stone)
  }
  if(!i){
   q.block(0,22.238,.045,1.61,2.067,.093,slate)
   for(let j=0;j<16;j++)q.block(0,22.244+j*.129,.12,1.563,.058,.137,aged)
  }else panes(q,0,22.251,.069,1.592,2.057,blue,6)
  halfGlass(B,q,0,24.305,.084,.764,true,i?blue:slate)
  curve(q,0,24.314,.154,.771,.142,white,{steps:15,depth:.16})
  q.block(0,22.141,.122,1.998,.136,.244,white)
  for(const s of [-1,1])q.block(.852*s,22.215,.101,.139,2.115,.172,white)
 }
 for(const [y,w,h,c]of [[25.191,5.297,.239,stone],[25.399,5.591,.166,white],[25.554,5.831,.119,aged]]){
  f.block(0,y,z,w,h,w,c)
 }
 f.lathe(0,z,[[2.579,25.611],[2.576,25.907],[2.632,25.944],[2.64,26.095],[0,26.095,slate]],white,8)
 for(let j=0;j<8;j++){
  const a=PI*(j+.5)/4,u=cos(a),v=sin(a)
  const q=V.frame(-v*2.283,z+u*2.283,u,v).f
  q.block(-.958,26.077,-.139,.619,3.324,.471,white)
  q.block(-.939,26.085,-.082,.704,.245,.562,stone)
  q.block(-.944,28.421,.034,.713,.141,.432,stone)
  q.block(-.939,28.548,-.062,.786,.127,.571,white)
  for(let i=-1;i<=1;i++)q.block(-.931+.107*i,26.354,.119,.046,2.062,.079,stone)
  curve(q,0,28.525,.107,.599,.29,white,{depth:.254})
  q.block(0,29.287,-.025,1.913,.327,.383,white)
 }
 f.beam([0,28.202,z],[0,29.519,z],.096,black,10)
 f.lathe(0,z,[[0,28.826],[.392,28.764],[.55,28.53],[.615,28.175],[.896,27.825],
  [.964,27.726],[.964,27.675],[.826,27.675],[.79,27.703],[0,27.758]],0x63574a,16)
 f.lathe(0,z,[[0,27.348],[.133,27.456],[.077,27.539],[.071,27.792]],iron,10)
 f.lathe(0,z,[[0,29.442],[2.572,29.442],[2.572,29.621],[2.851,29.781,stone],[2.836,29.926],[2.668,29.926],[2.667,30.154],[0,30.154,aged]],white,8)
 const dome=[]
 for(let i=0;i<=12;i++){
  const a=i*PI/24
  dome.push([2.357*cos(a),30.173+2.021*sin(a)])
 }
 f.lathe(0,z,[[2.431,30.03],...dome],gold,32)
 for(let i=0;i<16;i++){
  const t=tau*i/16,p=([r,y])=>[r*cos(t),y,z+r*sin(t)]
  for(let j=1;j<12;j++)f.beam(p(dome[j-1]),p(dome[j]),.027,0xd8942e,4)
 }
 f.lathe(0,z,[[.364,32.128],[.367,32.369],[.113,32.55],[.119,32.821],[.254,32.974],
  [.235,33.17],[.101,33.337],[.053,33.502],[.048,34.493]],gold,14)
 grasshopper(V,z)
}
export function faneuil(scene,g,mat){
 const V=frontage(scene,g,mat,hall,1024)
 for(const s of [-1,1]){
  elevation(V,true,s)
  elevation(V,false,s)
 }
 cornices(V)
 belfry(V)
 V.finish('Faneuil Hall · 1806 enlargement & gilded grasshopper',452)
}
