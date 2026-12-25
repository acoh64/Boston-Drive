// Castings, folded metal and curbside hardware. A single instanced draw
// carries each model including its printed panels. +Z faces the roadway.
import {press,tau} from '../traffic/press.js'

const {sin,cos,PI}=Math
const iron=0x303434,black=0x191e23,dark=0x111317,grey=0x687478,steel=[0xbfc6c5,2],nickel=[0x838a88,2],light=0xe3e2d9
const blue=0x0c3e72,deep=0x123051,red=0xc6271d,range=0xf1b449,green=0x223932
const sides=[-1,1],paint=[0xffffff,1],barrel=[0xadada2,4]
const paintCodes={
 hydrant:[0xa3a8a9,0x1c5ab0,0x217746,0xd86812,0xbd3023,0x282f32,0xc33927,0xeeb934],
 alarm:[0xc72219,0xda3b21],meter:[0x4d5253,0x68747e,0x555960],
 double:[0x5a5e61,0x68747e,0x525959],bench:[0x99532f,0x705342],
 ring:[0x202428,0xb83b28,0x949b9a],rack:[0x252b30,0xb83b28,0x919798],
 box:[0x184180,0xb9271e,0x19623e]
}
export function inkColor(name,code,key){
 if(name==='cycle')return [0x195689,0x4b7c64,0xe09922,0xae3130,0x86857d,0x282930][key%6]
 return paintCodes[name]?.[code]??0x858780
}
const decal=(i,variant=false)=>[0xffffff,(variant?64:10)+i]
function plate(B,x,y,z,w,h,id,s=1,variant=false){
 B.panel([x-s*w/2,y-h/2,z],[x+s*w/2,y-h/2,z],[x+s*w/2,y+h/2,z],[x-s*w/2,y+h/2,z],decal(id,variant))
}
export function turning(B,x,z,rings,m,n=12){
 for(let i=1;i<rings.length;i++){
  const [r,b]=rings[i-1],[R,t,k=m]=rings[i]
  // Adjacent rings share the vertices around their circumferences.
  B.sheet(n,1,(u,v)=>[x+(r+(R-r)*v)*sin(u*tau),b+(t-b)*v,z+(r+(R-r)*v)*cos(u*tau)],k)
 }
}
function arch(B,x,y,z,w,h,d,m,n){
 const p=(i,s)=>[x-w*cos(PI*i),y+h*sin(PI*i),z+d*s]
 B.sheet(n,1,(u,v)=>p(u,2*v-1),m)
 for(let j=0;j<n;j++)for(const a of sides)B.tri([x,y,z+a*d],p((j+(a===1?1:0))/n,a),p((j+(a===1?0:1))/n,a),m)
}
function bracket(B,path,r,m,n=6){
 for(let i=1;i<path.length;i++)B.pipe(path[i-1],path[i],r,m,n,r,false)
}
function meter(B,twin,close){
 const {block,pipe}=B
 pipe([0,-.077,0],[0,1.015,0],.033,nickel,close?10:5,.029,false)
 if(close)turning(B,0,0,[[.096,-.039],[.089,.039],[.052,.043],[.047,.096],[.032,.102]],nickel,9)
 if(twin){
  pipe([-.18,.931,0],[.18,.931,0],.044,nickel,8)
  block(0,.939,0,.068,.147,.091,grey)
  for(const k of sides)pipe([k*.168,.911,0],[k*.168,1.061,0],.041,nickel,7)
 }
 for(const x of twin?[-.17,.17]:[0]){
  block(x,1.101,0,.205,.219,.173,grey)
  block(x,1.286,0,.264,.209,.208,paint)
  arch(B,x,1.385,0,.132,.118,.104,paint,close?12:5)
  if(!close){block(x,1.302,.106,.197,.126,.012,dark);continue}
  block(x,1.31,.106,.221,.171,.012,iron)
  plate(B,x,1.309,.114,.201,.163,7,1,true)
  block(x,1.122,.091,.175,.084,.012,nickel)
  block(x+.033,1.132,.101,.082,.015,.012,dark)
  block(x-.046,1.119,.099,.008,.044,.005,black)
  block(x,1.045,.091,.106,.037,.012,black)
  pipe([x-.034,1.452,.089],[x+.035,1.452,.089],.016,[0xe63e21,5],7)
  pipe([x-.043,1.432,-.097],[x+.043,1.432,-.097],.013,[0xd3351e,5],8)
  block(x,1.255,-.111,.184,.193,.009,grey)
  plate(B,x,1.259,-.117,.161,.183,10,-1,true)
  for(const a of sides){
   pipe([x+.128*a,1.348,0],[x+.141*a,1.348,0],.02,nickel,6)
   block(x,1.05+.051*a,0,.21,.017,.175,nickel)
  }
 }
}
function sign(B,close){
 const {block}=B
 block(0,1.332,0,.067,2.829,.021,grey)
 block(0,2.531,.027,.354,.581,.021,nickel)
 plate(B,0,2.532,.039,.351,.579,0,1,true)
 if(!close)return
 for(const s of sides)block(s*.031,1.342,-.018,.009,2.794,.026,nickel)
 for(let i=0;i<30;i++)block(0,.218+i*.067,.011,.018,.021,.003,iron)
 for(const y of [2.274,2.784])B.pipe([0,y,.023],[0,y,.046],.012,grey,6)
 block(0,.094,0,.112,.042,.083,nickel)
}

function hydrant(B,close){
 const {pipe,block}=B
 const n=close?13:7
 turning(B,0,0,close?[
  [.17,-.044],[.173,.105],[.201,.117,iron],[.201,.151],[.126,.178],[.121,.412],
  [.14,.443],[.14,.691],[.184,.692,iron],[.177,.722,paint],[.143,.732,paint],
  [.143,.758,paint],[.109,.841,paint],[.069,.862,paint],[.069,.889,paint],[.036,.895,paint]
 ]:[[.153,-.081],[.135,.695],[.164,.715,paint],[.049,.893,paint]],barrel,n)
 pipe([0,.879,0],[0,.947,0],.04,nickel,5)
 for(let i=-1;i<=1;i++){
  const t=i*PI*.5,r=i?.079:.109
  const p=k=>[k*sin(t),.561,k*cos(t)]
  pipe(p(.087),p(.198),r,barrel,n,r,false)
  pipe(p(.192),p(.257),r*1.083,paint,n,r*.934)
  if(!close)continue
  pipe(p(.249),p(.301),r*.397,paint,5)
  for(let j=0;j<6;j++){
   const a=tau*j/6,X=sin(a)*r,Y=cos(a)*r
   block(.221*sin(t)+X*cos(t),.557+Y,.221*cos(t)-X*sin(t),.024,.018,.047,paint,0,t,-a)
  }
  if(i)bracket(B,Array.from({length:10},(_,j)=>[i*(.227-j*.013+.053*sin(PI*j/9)),.509-.223*sin(PI*j/9),.039-.0112*j]),.006,nickel,4)
 }
 if(!close)return
 for(let j=0;j<8;j++){
  const a=tau*(j+.5)/8
  for(const [y,d] of [[.153,.163],[.722,.156]]){
   pipe([sin(a)*d,y-.013,cos(a)*d],[sin(a)*d,y+.024,cos(a)*d],.014,nickel,6)
  }
 }
}
function mail(B,close){
 const {block}=B
 for(const a of sides)for(const b of sides){
  block(.245*a,.184,.209*b,.066,.467,.065,deep)
  if(close)block(.245*a,.022,.209*b,.114,.039,.094,nickel)
 }
 block(0,.734,0,.594,.694,.498,blue)
 B.sheet(1,close?19:7,(u,v)=>[(u-.5)*.592,1.078+.249*sin(v*PI),.249*cos(v*PI)],blue)
 for(const a of sides){
  const q=i=>[a*.298,1.078+.249*sin(i*PI),.249*cos(i*PI)]
  const n=close?18:7
  for(let j=0;j<n;j++)B.tri([a*.298,1.078,0],q(j/n),q((j+1)/n),deep)
  const t=(u,v)=>[a*.301,.712+.337*v,(.5-u)*.397*a]
  B.panel(t(0,0),t(1,0),t(1,1),t(0,1),decal(14))
  if(close)bracket(B,Array.from({length:16},(_,i)=>q(i/15)),.011,blue)
 }
 block(0,.923,.25,.495,.167,.027,dark)
 block(0,1.011,.279,.51,.041,.101,deep)
 if(!close)return
 block(0,.906,.283,.462,.051,.097,blue,-.13)
 block(0,.93,.338,.225,.018,.014,steel)
 block(0,.611,.25,.492,.358,.038,deep)
 plate(B,0,.618,.272,.315,.211,13)
 plate(B,0,.757,-.251,.381,.357,14,-1)
 for(const a of sides)for(const b of sides)block(.222*a,.61+.128*b,.273,.019,.033,.013,nickel)
}
function alarm(B,close){
 const {block,pipe}=B
 turning(B,0,0,close?[[.166,-.077],[.17,.113],[.111,.175],[.092,.736],[.119,.798],[.127,.874],[.096,.905],[.09,1.038]]:[[.147,-.04],[.092,1.018]],iron,close?10:6)
 block(0,1.268,0,.361,.479,.214,paint)
 block(0,1.049,0,.391,.057,.287,paint)
 arch(B,0,1.49,0,.178,.131,.118,paint,close?10:5)
 plate(B,0,1.433,.109,.293,.112,16)
 if(!close)return
 for(const a of sides){
  block(.168*a,1.276,.116,.017,.431,.029,red)
  pipe([a*.18,1.28,0],[a*.199,1.28,0],.057,red,10)
 }
 pipe([0,1.601,0],[0,1.69,0],.027,iron,8)
 block(0,1.237,.121,.249,.254,.022,light)
 plate(B,0,1.232,.139,.216,.191,15)
 block(0,1.192,.157,.167,.029,.049,nickel)
 block(0,1.124,.152,.199,.027,.048,red)
}


function bench(B,close){
 const {block}=B
 for(const s of sides){
  const x=s*.713
  block(x,.431,0,.079,.108,.532,iron)
  block(x,.642,-.248,.049,.558,.067,iron,-.237)
  if(!close){
   block(x,.204,0,.091,.512,.222,iron)
   continue
  }
  for(const t of sides){
   block(x,.23,.201*t,.059,.473,.061,iron,-t*.122)
   block(x,.042,.23*t,.117,.058,.126,black)
  }
  bracket(B,[[x,.458,.188],[x,.581,.212],[x,.659,.189],[x,.681,.121],
   [x,.687,-.131],[x,.658,-.23],[x,.491,-.218]],.029,iron,8)
  if(s>0)B.pipe([x,.406,-.012],[-x,.406,-.012],.041,iron,8)
 }
 if(!close){
  block(0,.484,.018,1.823,.06,.469,paint)
  block(0,.707,-.205,1.824,.417,.058,paint,-.211)
  return
 }
 // Alternating heartwood and weathered grain on the edges of the boards.
 for(let j=0;j<6;j++){
  const z=.261-j*.087,y=.466+.021*((j-3)/3)**2
  block(0,y,z,1.82,.044,.081,j%2?[0x9a633b,3]:paint,.037*(j-3))
  for(const s of sides)B.pipe([.716*s,y+.019,z],[.716*s,y+.025,z],.009,nickel,6)
 }
 for(let j=0;j<4;j++){
  const z=-.186-.022*j,y=.566+j*.1
  block(0,y,z,1.821,.091,.04,j===1?[0x98613d,3]:paint,-.211)
  for(const s of sides)B.pipe([.71*s,y,z],[.71*s,y,z+.025],.01,nickel,6)
 }
 block(0,.767,-.207,.284,.072,.013,[0xaf9564,2],-.211)
}
function basket(B,cycle,close){
 const m=cycle?0x115793:green,n=close?19:8
 if(!close){
  turning(B,0,0,[[.244,-.04],[.312,.924],[.001,1.005]],m,n)
  return
 }
 turning(B,0,0,[[.249,-.067],[.25,.039],[.295,.07],[.298,.116],[.276,.116],
  [.276,.795,black],[.307,.814],[.311,.87],[.29,.892],[.283,.947],[.159,1.001],
  [.149,.979],[.135,.871,black],[0,.61,black]],m,n)
 for(let i=0;i<26;i++){
  const a=i*tau/26,x=.285*sin(a),z=.285*cos(a)
  B.block(x,.463,z,.049,.695,.019,m,0,a)
 }
 turning(B,0,0,[[.303,.617],[.303,.651]],m,n)
 for(const s of sides){
  B.block(0,.647,.302*s,.257,.282,.017,m)
  plate(B,0,.647,.314*s,.247,.271,cycle?18:17,s)
 }
}
function wheeled(B,close){
 const {block,pipe,panel}=B
 const m=0x123b75,trim=0x144587
 for(const s of sides){
  const a=.288*s,b=.225*s
  panel([-.219,.014,b],[.219,.014,b],[.285,1.017,a],[-.285,1.017,a],m)
  panel([b,.014,-.217],[b,.014,.225],[a,1.017,.288],[a,1.017,-.287],m)
  pipe([s*.21,.126,-.205],[s*.303,.126,-.205],.13,black,close?12:6)
  if(!close)continue
  pipe([s*.303,.126,-.205],[s*.311,.126,-.205],.066,iron,12)
  pipe([s*.311,.126,-.205],[s*.317,.126,-.205],.02,nickel,9)
  for(const z of [-.164,.149])block(s*.267,.674,z,.024,.614,.024,trim,0,0,-.064*s)
  block(s*.227,1.046,-.272,.061,.117,.17,m)
  block(0,.936,.282*s,.529,.031,.018,m)
 }
 block(0,.038,0,.459,.068,.46,m)
 block(0,1.001,0,.615,.102,.617,trim)
 block(0,1.063,.018,.634,.057,.636,m)
 block(0,1.107,.014,.551,.046,.532,trim)
 if(close){
  pipe([-.248,1.096,-.342],[.248,1.096,-.342],.023,trim,9)
  block(0,1.038,.323,.243,.037,.071,trim)
  for(const x of [-.172,0,.172])block(x,1.13,0,.055,.016,.483,m)
  panel([-.18,.643,.269],[.18,.643,.269],[.18,.883,.285],[-.18,.883,.285],decal(26))
 }
}
function compactor(B,cycle,close){
 const {block}=B
 const m=cycle?0x154e86:0x2c3635
 block(0,.609,0,.636,1.214,.669,m)
 block(0,.914,.341,.541,.256,.029,black)
 block(0,1.222,0,.672,.117,.708,black,.047)
 block(0,.887,.363,.452,.136,.067,nickel,.182)
 for(const s of sides)plate(B,0,.429,.337*s,.433,.481,cycle?18:17,s)
 if(!close)return
 block(0,1.285,-.011,.594,.021,.559,iron,.047)
 B.panel([-.281,1.286,.241],[.281,1.286,.241],[.281,1.31,-.268],[-.281,1.31,-.268],decal(19))
 block(0,.876,.402,.344,.033,.047,steel)
 block(0,.829,.357,.523,.037,.05,m)
 for(const s of sides){
  block(s*.287,.618,.341,.013,1.067,.019,black)
  block(s*.324,.511,.17,.016,.162,.061,steel)
  block(s*.324,.063,0,.017,.126,.678,black)
 }
 block(0,.093,.353,.321,.057,.059,black)
 block(0,1.091,.349,.342,.043,.025,cycle?0x359ed5:green)
 block(.217,1.086,.347,.025,.016,.014,[0x65b54b,5])
}
function services(B,name,close){
 const {block,pipe}=B
 if(name==='tap'){
  pipe([0,-.05,0],[0,.876,0],.139,green,8,.124)
  for(const s of sides){
   const y=s===1?.836:.636
   block(.147*s,y,0,.319,.095,.24,green)
   turning(B,.216*s,0,[[.104,y],[.161,y+.104],[.141,y+.127,steel],[.067,y+.082,steel],[.001,y+.063,black]],green,close?12:6)
   block(.151*s,y+.13,.071,.051,.079,.054,steel)
  }
 }else if(name==='case'){
  block(0,.48,0,.627,1.049,.531,grey)
  block(0,1.036,0,.647,.046,.557,nickel)
  block(0,.542,.271,.557,.873,.037,nickel)
  if(close){
   for(let j=0;j<6;j++)block(-.123,.636+.048*j,.292,.222,.009,.013,iron)
   plate(B,0,.422,.294,.182,.136,24)
   block(.247,.592,.312,.041,.098,.052,black)
  }
 }else if(name==='pump'){
  block(0,.666,0,.243,1.421,.234,0x205279)
  block(0,.042,0,.367,.087,.35,iron)
  block(0,1.329,0,.532,.086,.26,grey)
  plate(B,0,.798,.123,.192,.281,23)
  if(close)for(const s of sides){
   bracket(B,[[.156*s,1.32,0],[.198*s,.659,0],[.217*s,.383,0],[.171*s,.315,.084],[.132*s,.544,.159]],.013,black)
   block(.172*s,1.147,0,.051,.211,.055,red)
  }
 }else{
  block(0,.201,0,.247,.504,.22,grey)
  block(0,.047,0,.473,.116,.438,paint)
  block(0,.77,0,.58,.748,.507,paint)
  block(0,.72,.241,.51,.501,.047,black)
  plate(B,0,.715,.267,.419,.44,20,1,true)
  block(-.056,1.048,.256,.325,.071,.05,nickel)
  if(close){
   for(const s of sides)block(.235*s,1.031,.257,.064,.111,.018,dark)
   block(.228,.933,.279,.044,.164,.073,iron)
   block(0,1.133,.252,.608,.029,.149,paint)
  }
 }
}

function hoop(B,name,close){
 const {pipe,block}=B
 const held=name==='cycle',ring=name==='ring',m=held?nickel:paint
 for(const s of ring?[0]:sides){
  const x=.343*s
  pipe([x,-.061,0],[x,ring?.89:.547,0],.027,m,close?9:5)
  if(close)pipe([x,-.029,0],[x,.051,0],.062,m,7)
 }
 const segments=close?13:6
 const radius=ring?.217:.343
 const n=ring?segments*2:segments
 B.sheet(n,close?8:4,(u,v)=>{
  const a=u*(ring?tau:PI),w=v*tau,r=radius+.026*cos(w)
  return [r*cos(a),.545+r*sin(a),.026*sin(w)]
 },m)
 if(!held)return
 // Two shallow wheels and a step-over diamond frame resting on a U-lock.
 function wheel(x){
  const h=.361,z=.119
  B.sheet(close?24:12,close?6:3,(u,v)=>{
   const r=.326+.029*cos(tau*v)
   return [x+r*cos(tau*u),h+r*sin(tau*u),z+.029*sin(tau*v)]
  },dark)
  if(close){
   B.sheet(21,2,(u,v)=>[x+.299*cos(tau*u),h+.299*sin(tau*u),z+v*.052-.026],nickel)
   pipe([x,h,z-.071],[x,h,z+.071],.029,nickel,7)
   for(let j=0;j<10;j++){
    const a=j*PI/10
    const pt=s=>[x+s*.31*cos(a),h+s*.31*sin(a),z+s*.014]
    pipe(pt(-1),pt(1),.003,steel,3,.003,false)
   }
  }
 }
 wheel(-.529);wheel(.529)
 const pedal=[-.063,.339,.119],fork=[.354,.778,.119]
 bracket(B,[[-.529,.361,.119],pedal,[-.199,.907,.119]],.027,paint)
 bracket(B,[[-.529,.361,.119],[-.173,.754,.119],fork,pedal],.023,paint)
 bracket(B,[[.529,.361,.119],[.393,.675,.119],[.312,.945,.119],[.431,1.001,.119]],.022,nickel)
 block(.423,1.006,.119,.037,.037,.517,black)
 B.oval(-.202,.899,.119,.123,.041,.078,black)
 if(!close)return
 for(const s of sides){
  block(.413,1.004,.119+.223*s,.039,.047,.127,black)
  pipe([-.064,.339,.119+s*.092],[-.052,.339+s*.15,.119+s*.092],.016,nickel)
  block(-.054,.339+s*.15,.119+.141*s,.056,.029,.078,black)
  block(-.529,.639,.119+.053*s,.081,.018,.013,range)
 }
 pipe([-.063,.339,.177],[-.063,.339,.202],.082,nickel,13)
 bracket(B,[[-.529,.36,.179],[-.074,.252,.179],[-.052,.422,.179],[-.529,.38,.179]],.009,black)
 bracket(B,[[-.115,.632,-.081],[-.115,.574,-.081],[-.115,.574,.161],[-.115,.692,.169],[-.115,.692,-.081],[-.115,.612,-.081]],.014,black)
}
export function foundry(name,close){
 const B=press()
 if(name==='meter'||name==='double')meter(B,name==='double',close)
 else if(name==='sign')sign(B,close)
 else if(name==='hydrant')hydrant(B,close)
 else if(name==='mail')mail(B,close)
 else if(name==='alarm')alarm(B,close)
 else if(name==='bench')bench(B,close)
 else if(name==='barrel'||name==='recycle')basket(B,name==='recycle',close)
 else if(name==='cart')wheeled(B,close)
 else if(name==='solar'||name==='compactor')compactor(B,name==='solar',close)
 else if(name==='rack'||name==='ring'||name==='cycle')hoop(B,name,close)
 else services(B,name,close)
 const geo=B.finish()
 geo.deleteAttribute('joint')
 geo.name=name+(close?' near':'')
 return geo
}
