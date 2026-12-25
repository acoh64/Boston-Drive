import {mix,lerp,steel,seal,plastic,pane,tinted,print,amber,signal,bulb,beam,brake,pilot,rearStop} from './press.js'
import {wheel} from './wheels.js'

const {PI,cos,sin,max,min,abs}=Math
const white=0xf3f2e9,gold=0xffc523,ink=0x1a1c21,rubber=0x1c2024,pale=0xcfd1ca
export const busDoors=[-4.857,.852]
const half=.623
const strip=[[.272,.359,plastic],[.359,.771,pale],[.771,.832,ink],[.832,1.104,gold],[1.104,1.164,steel],[1.164,1.243,white]]
// New Flyer low-floor silhouette. Doors swing inward, leaving the curb
// clear and exposing the same aisle and handrails you see through the glass.
export function busBody(B,G,S,close){
 const {W,L,z0,z1,r,H,A,C,base}=S
 const {block,sheet,panel,tri,pipe,oval}=B
 function side(s,Z,V,l,h,m,x=W,R=B){
  const u=s===1?V:Z,v=s===1?Z:V
  R.panel([x*s,l,u],[x*s,l,v],[x*s,h,v],[x*s,h,u],m)
 }
 function trim(s,u,v,y,h,d,m,x=W-.013){block(s*x,y,(u+v)*.5,d,h,v-u,m)}
 const q=close?14:8
 for(const s of [-1,1]){
  for(const z of [z0,z1]){
   wheel(B,s,z,r,W,5,close)
   const arch=(a,d)=>[s*W,.508-d*sin(PI*a),z+d*cos(PI*a)]
   const at=(a,d)=>arch(-a,d)
   for(const [y0,y1,m]of strip){
    for(let i=0;i<q;i++){
     const a=at(i/q,.594),b=at((i+1)/q,.594)
     const low=([x,y,z],l)=>[x,min(y1,max(l,y)),z]
     panel(low(a,y0),low(b,y0),low(b,y1),low(a,y1),m)
    }
   }
   sheet(q,1,(u,v)=>{
    const p=at(u,.548+.067*v)
    p[0]+=s*(.022-.012*v)
    return p
   },rubber)
   sheet(q,1,(u,v)=>{
    const p=at(u,.55)
    p[0]+=s*(.024-v*.389)
    return p
   },rubber)
   for(const k of [-1,1])block(1.24*s,.368,z+k*.579,.071,.284,.067,rubber)
   block(.874*s,.676,z,.23,.862,1.258,plastic)
  }
  const bays=[[A,z0-.594],[z0+.594,z1-.594],[z1+.594,C]]
  for(const [i,[a,b]]of bays.entries()){
   const door=busDoors[i]
   for(const [u,v]of s>0&&door!=null?[[a,door-half],[door+half,b]]:[[a,b]]){
    for(const [y0,y1,m] of strip)side(s,u,v,y0,y1,m)
    if(close&&v-u>1.5){
     for(let d=u+.6;d<v;d+=.916)
      side(s,d,d+.008,.354,.825,0x757971,W+.002)
    }
   }
  }
  side(s,-2.424,-1.99,.664,1.094,print(21),W+.013)
  // Black continuous rubber surrounds. Upper transoms and yellow
  // stop-request rails sit inside the solar glass.
  const stops=s>0?[A,busDoors[0]-half,busDoors[0]+half,-3.73,-2.54,-1.176,busDoors[1]-half,busDoors[1]+half,2.833,4.093,5.118,C]:
   [A,-5.089,-4.106,-2.579,-1.418,.073,1.429,2.651,3.798,5.117,C]
  for(let i=1;i<stops.length;i++){
   const a=stops[i-1],b=stops[i],h=2.52
   if(s>0&&busDoors.some(d=>abs((a+b)*.5-d)<.02))continue
   if(b>C-.01){side(s,a,b,1.241,h,white);continue}
   const theta=b>4.9?.411:0
   side(s,a,b,1.239,1.313,seal,W+.006)
   side(s,a,b,h-.084,h,seal)
   trim(s,a,a+.076,1.846,1.259,.051,seal)
   side(s,a+.07,b,2.129,2.158,seal)
   const p=[s*(W-.011),1.283,a+.072],v=[p[0],1.283,b-theta],t=[p[0],h-.057,b],j=[p[0],h-.057,a+.072]
   G.panel(p,v,t,j,b< -4.074?pane:tinted,s>0)
   if(theta)tri(v,[p[0],1.283,b],t,white)
   if(close)side(s,a+.064,b,2.335,2.356,0x545c5e,W-.025)
  }
  trim(s,5.102,5.159,1.838,1.267,.034,white)
  trim(s,A,C,2.655,.274,.066,white,W-.046)
  trim(s,A,C,2.502,.031,.072,0xd0cdca,W-.027)
  for(const z of [-5.421,-3.693,1.76,5.424]){
   oval(1.25*s,2.663,z,.034,.047,.061,amber,9,5)
  }
  // Numbers, ad frames, rear louvers.
  side(s,-4.215,-3.818,2.536,2.686,print(22),W+.007)
  side(s,-1.793,.056,.35,1.133,0xa3a29d,W+.007)
  side(s,-1.77,.034,.373,1.11,s>0?print(18):print(20),W+.012)
  if(s<0)side(s,.281,2.157,.386,1.115,print(19),W+.018)
  if(close){
   for(let i=0;i<11;i++)side(s,5.211,5.61,1.449+i*.074,1.482+i*.074,0x777a79,W+.003)
   for(const [a,b]of [[-5.5,-3.63],[-3.581,.139],[.195,3.834],[3.919,5.401]])
    side(s,a,b,2.522,2.535,pale,W+.005)
  }
 }
 for(const z of busDoors){
  for(const s of [-1,1]){
   const edge=z+s*half
   trim(1,edge-.051,edge+.051,1.415,2.289,.117,white)
   B.joint([W-.032,s*.762,edge,-2])
   G.joint([W-.032,s*.762,edge,-2])
   const lo=s<0?edge+.038:z+.008,hi=s<0?z-.008:edge-.038
   for(const [y,Y,color] of [[.287,.421,ink],[.421,.647,steel],[.647,.781,ink],[.782,.837,ink],[.873,.961,ink],[2.341,2.516,seal]]){
    side(1,lo,hi,y,Y,color,W+.004)
   }
   side(1,lo+.058,hi-.058,.446,.604,plastic,W+.013)
   side(1,lo,lo+.061,.272,2.51,seal,W+.011)
   side(1,hi-.061,hi,.272,2.51,seal,W+.011)
   side(1,lo+.048,hi-.048,.765,2.371,pane,W-.002,G)
   if(close)pipe([1.169,.971,lo+.08],[1.169,1.188,hi-.093],.019,gold)
   B.joint();G.joint()
  }
 }
 side(1,-4.141,-2.589,2.145,2.428,print(1),W+.018)
 side(1,-4.165,-3.994,.941,1.128,print(23),W+.011)
 front(B,G,S,close)
 roof(B,S,close)
 if(close){B.shelter(true);cab(B,S);B.shelter(false)}
 else{
  block(0,.321,0,2.34,.177,L*2-.29,plastic)
 }
}
function front(B,G,S,close){
 const {sheet,panel,block,pipe,oval}=B
 const {W,L,A,C}=S
 const at=(e,u,y,h=0)=>{
  const b=e>0?C:-A,v=abs(u)
  const r=(L-b)*v**11
  return [W*u,y,e*(L-r-.079*(1-v*v)*max(0,y-.946)+h-.031)]
 }
 function band(e,x,y,X,Y,m,k=0,t=B){
  t.sheet(close?20:10,2,(u,v)=>at(e,e*mix(x,X,u),mix(y,Y,v),k),m)
 }
 for(const e of [-1,1]){
  const rear=e>0
  for(const [l,h,m] of strip)band(e,-1,l,1,h,m)
  if(rear)band(e,-1,1.242,1,2.821,white,-.026)
  else{
   band(e,-1,2.377,1,2.833,ink,-.013)
   for(const s of [-1,1])band(e,s*.899,1.141,s,2.41,ink,-.022)
  }
  if(!rear){
   // Paired windshields, wipers and destination board.
   band(e,-.931,.992,.931,1.201,ink,.014)
   band(e,-.902,1.182,.902,2.389,pane,.032,G)
   band(e,-.022,1.148,.022,2.48,seal,.049)
   band(e,-.848,2.411,.848,2.772,print(1),.016)
  }else{
   band(e,-.617,1.481,.617,2.036,seal,.038)
   for(let i=0;i<9;i++)band(e,-.62,1.501+i*.062,.62,1.541+i*.062,pale,.054)
   band(e,-.488,2.344,.482,2.578,print(1),.038)
   band(e,-.318,.768,.318,1.125,print(24),.033)
   band(e,-.368,.382,.368,.628,print(0),.058)
  }
  for(const s of [-1,1]){
   block(s*1.12,1.782,rear?C+.017:A+.017,.213,1.713,.244,rear?white:seal)
   if(!rear){
    band(-1,-s*.578,.665,-s*.904,.91,seal,.018)
    band(-1,-s*.599,.682,-s*.843,.855,pilot,.022)
    for(const x of [.741,.937]){
     const [u,y,z]=at(-1,s*x/W,.776,.04)
     pipe([u,y,z+.03],[u,y,z-.021],.073,steel,12)
     pipe([u,y,z-.021],[u,y,z-.026],.056,beam,12)
    }
    band(-1,s*.826,.701,s*.907,.899,signal,.038)
    const f=(x,y,h)=>at(-1,s*x,y,h)
    pipe(f(.312,1.103,.086),f(.449,1.993,.061),.016,ink)
    pipe(f(.438,1.499,.066),f(.565,2.245,.046),.014,plastic)
    pipe(f(.94,2.257,.111),[1.392*s,2.221,-5.765],.035,ink)
    block(s*1.404,2.014,-5.774,.155,.383,.17,ink)
    block(s*1.404,2.014,-5.681,.135,.342,.019,steel)
   }else{
    for(const [y,c] of [[.58,brake],[.817,bulb],[1.033,signal],[2.364,rearStop]]){
     const p=at(1,s*.801,y,.042)
     oval(...p,.103,.071,.041,c,12,6)
    }
   }
  }
  for(const x of [-.721,-.125,0,.125,.721])oval(...at(e,x,2.788,.082),.045,.033,.041,e<0?amber:brake,9,4)
  block(0,.448,e*(L-.013),2.403,.29,.154,rubber)
  block(0,.581,e*(L+.061),2.204,.038,.019,0x4f545a)
 }
 if(close){
  for(const s of [-1,1]){
   block(.517*s,.672,-L-.05,.081,.59,.067,plastic)
   block(.497*s,.796,-L-.073,.04,.697,.031,steel,0,0,-s*.39)
  }
  for(const y of [.55,.849,1.031])pipe([-.734,y,-L-.059],[.734,y,-L-.059],.018,steel)
  block(0,.521,-L-.082,.359,.141,.023,0x948f8b)
  panel([.171,.452,-L-.098],[-.171,.452,-L-.098],[-.171,.59,-L-.098],[.171,.59,-L-.098],print(0))
 }
}
function roof(B,{W,L,A,C},close){
 const {block,sheet,pipe}=B
 for(let i=0;i<2;i++){
  const t=i===0,span=t?W-.013:1.096,hi=t?2.962:3.282,w=t?.219:.262
  const a=t?A-.014:-5.545,b=t?C+.149:5.341
  const u=(x,z,h=0)=>{
   const e=abs(x),r=sin(PI*z)**.22
   return [x*span,hi-h-(t?.168:.089)*e**7-(t?.081:.241)*(1-r),mix(a,b,z)]
  }
  sheet(14,close?31:11,(x,z)=>u(1-2*x,z),white)
  for(const s of [-1,1]){
   sheet(close?27:9,1,(x,y)=>u(s,x,w*y),white)
   sheet(12,1,(x,y)=>u(1-2*x,(s+1)/2,w*y),white)
  }
 }
 block(0,2.805,0,2.419,.189,11.374,pale)
 block(0,2.972,0,2.183,.297,10.346,white)
 if(!close)return
 for(const s of [-1,1])for(const z of [-4.118,-1.636,.913,3.555]){
  block(s*1.101,3.048,z,.018,.151,2.165,pale)
  block(s*1.111,3.058,z,.015,.106,2.129,white)
 }
 for(const z of [3.331,4.494]){
  pipe([0,3.233,z],[0,3.297,z],.442,ink,22)
  pipe([0,3.302,z],[0,3.333,z],.11,steel,10)
  for(let i=0;i<7;i++){
   const a=PI*2*i/7
   block(.238*cos(a),3.312,z+.238*sin(a),.337,.019,.074,0x787e82,0,-a)
  }
  for(let j=0;j<10;j++)block(0,3.345,z+(j-4.5)*.088,1.032,.013,.014,pale)
 }
}
function cab(B,{W,A,C,z0,z1},close){
 const {block,pipe,oval}=B
 const headrail=0xffcb32,blue=0x2d5074
 block(0,.304,-1.615,2.411,.146,8.442,0x484a4c)
 block(0,.479,4.154,2.293,.571,3.282,0x363739)
 block(0,.592,2.497,2.203,.096,.31,0x696655)
 for(const z of busDoors)block(1.139,.385,z,.135,.027,1.192,gold)
 for(const s of [-1,1]){
  for(const z of [z0,z1])block(.947*s,.783,z,.493,.712,1.142,0x232628)
  block(s*.633,2.546,-.025,.051,.061,10.88,[0xffebbd,-11])
  block(s*1.055,2.456,.05,.328,.296,10.334,0x686968)
  pipe([s*.422,2.147,-3.912],[s*.422,2.147,4.072],.019,headrail,8)
  for(const z of [-3.746,-1.833,-.121,1.677,3.218]){
   pipe([s*.443,.384,z],[s*.443,2.431,z],.024,headrail,8)
   pipe([s*.443,1.178,z],[s*.951,1.178,z],.017,headrail)
  }
  if(s<0)block(-1.144,.865,0,.084,1.046,10.134,plastic)
  for(const z of [-2.264,-1.621,-.983,-.344,.294,.93,1.614,2.201,3.144,3.877,4.61,5.332]){
   if(s>0&&z>0&&z<1.49)continue
   const high=z>2.44
   const x=high?.673*s:.919*s,y=high?1.157:.774
   const w=high?.866:.414
   block(x,y,z,w,.112,.473,blue)
   block(x,y+.26,z+.238,w,.547,.091,0x1a3452,-.087)
   block(x,y+.261,z+.19,w*.936,.398,.064,blue,-.087)
   block(x,y+.54,z+.263,w*.936,.022,.062,headrail)
   if(!high)pipe([x,y,z],[x,.376,z],.041,steel,7)
  }
 }
 // Driver partition, farebox and dash.
 block(-.694,.696,-4.948,1.031,.524,1.694,plastic)
 block(-.694,1.017,-4.798,.544,.091,.448,0x34353b)
 for(const x of [-.795,-.581]){
  pipe([x,1.119,-4.808],[x,1.108,-5.206],.094,0x222938,10,.079)
  pipe([x,1.108,-5.206],[x,.735,-5.306],.079,0x222938,10,.056)
 }
 block(-.694,1.329,-4.611,.493,.747,.113,0x34353b,-.071)
 block(-.674,1.072,-5.597,1.084,.279,.422,plastic)
 block(.144,.868,-4.353,.276,1.083,.326,0x535661)
 block(.144,1.415,-4.353,.286,.148,.331,ink,-.169)
 block(.144,1.486,-4.307,.163,.022,.103,0x85b0c7,-.169)
 pipe([-.648,1.095,-5.285],[-.648,1.36,-5.177],.052,plastic)
 for(let i=0;i<14;i++){
  const v=i=>[-.65+.229*cos(i*PI/7),1.352+.095*sin(i*PI/7),-5.166-.197*sin(i*PI/7)]
  pipe(v(i),v(i+1),.023,seal,7,.023,false)
 }
 pipe([-.38,.49,-4.098],[-.38,2.534,-4.098],.024,headrail)
 pipe([-.38,1.411,-4.098],[-1.168,1.411,-4.098],.021,headrail)
 pipe([.302,1.291,-5.512],[1.082,1.291,-5.512],.025,headrail)
 for(const x of [.302,1.082])pipe([x,.605,-5.512],[x,1.29,-5.512],.024,headrail)
}
