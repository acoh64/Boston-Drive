import {cutFront,addStore} from './entry.js'
import {marketAxis} from '../shops/marketRow.js'
import {frontage} from './frontage.js'
import {type} from './redSign.js'
import {glassWall} from '../shops/flagships.js'
import {longBar} from './saloon.js'
import {atTable} from '../shops/guests.js'
import {bistro} from '../shops/showcases.js'
import {bench,shrub} from '../publicWorks.js'
import {ink} from '../panels.js'

const {sin,cos,PI,abs}=Math
const [X,Z,a]=marketAxis
const x=X-68.26*cos(a)-35.607*sin(a),z=Z-68.26*sin(a)+35.607*cos(a)
const angle=a+PI-.0033,u=cos(angle),v=sin(angle)
const plan={
 x,z,y:3.978,yaw:-angle,name:'Samuel Adams Boston Taproom',address:'60 State Street',street:'Faneuil Hall Square',
 world:(t,d)=>({x:x+u*t+v*d,z:z+v*t-u*d})
}
const left=-11.274,right=11.527,entrance=-5.785,top=3.938
const pewter=0x686767,zinc=0x8d796b,bronze=0x564338,brass=0xb69867,tan=0x927060,iron=0x353030
const copper=0xc37f51,metal=0x969c97,blue=0x244065,inkBlue=0x112345,timber=0xac7655
const light=0xffc77b,plush=0xc2a179,stone=0x8b5d49,grey=0xbcb4a3
export function taproomSurvey(r,stores,data){
 // Rose granite panels distinguish the 60 State tower.
 r.type=28
 cutFront(r,plan,left-.11,right+15.224,4.467,12.167,4.235)
 const old=r.trimmed
 r.trimmed=(X,Z)=>old?.(X,Z)||abs((X-x)*u+(Z-z)*v-1.931)<13.612&&abs((X-x)*v-(Z-z)*u-5.617)<8.317
 addStore(stores,data,58347,plan,entrance-2.029,entrance+2.029,'pub')
}
function doors(V){
 const {art,f}=V
 const x=entrance
 f.block(x,-.096,-.309,2.852,.111,.796,bronze)
 for(const s of [-1,1]){
  f.block(x+s*1.391,.019,-.198,.152,3.224,.494,iron)
  const a=x+.631*s
  f.block(a,0,-.248,1.241,.296,.184,blue)
  f.block(a,2.644,-.248,1.241,.393,.184,blue)
  f.block(a+s*.328,.233,-.248,.593,2.445,.184,blue)
  f.block(a-s*.546,.233,-.248,.097,2.445,.184,blue)
  V.glass.panel(a-s*.221,.243,-.249,.653,2.483,grey)
  f.block(a-s*.517,.533,-.082,.041,1.562,.063,brass)
  for(const y of [.587,1.987])f.block(a-s*.521,y,-.142,.043,.053,.178,brass)
  for(let j=0;j<4;j++)f.panel(x+s*1.505,.667+j*.464,.039,.311,.247,grey)
 }
 f.block(x,3.031,-.237,2.85,.281,.256,iron)
 for(const [t,T,n]of [[left,x-1.543,3],[x+1.543,right,9]])glassWall(V,(t+T)/2,0,0,T-t,3.147,n,1,iron,.086)
 const seal=art.plate('etch',336,336,(c,w,h)=>{
  c.beginPath();c.arc(168,168,162,0,2*PI);c.strokeStyle='#e9dcc8';c.lineWidth=3;c.stroke()
  for(const [line,y,size]of [['S A M U E L',118,54],['A D A M S',173,56],['B O S T O N',236,24]])ink(c,line,168,y,size,315,'#fff2d9','bold '+size+'px Georgia')
 })
 seal(f,x+3.403,1.034,.066,1.427,1.427)
 const glow=type(art,'Samuel Adams','#faf8e6','bold 72px Georgia',648,88)
 const side=V.frame(right,-5.287,0,-1)
 glassWall(side,0,.08,0,10.585,3.071,6,1,iron)
 for(let j=0;j<6;j++)side.f.block(-4.592+j*1.772,.119,-.07,.124,2.981,.155,bronze)
 side.f.block(0,3.089,.046,10.697,.873,.156,zinc)
 side.f.block(0,3.204,.174,7.372,.67,.082,inkBlue)
 glow(side.f,0,3.209,.219,7.353,.714)
 const end=V.frame(left,-3.81,0,1)
 glassWall(end,0,0,0,7.624,3.125,4,1,iron)
 type(art,'T A P R O O M','#ffe7c8','bold 54px Georgia',370,82)(f,x,3.34,.216,2.849,.519)
 f.block(6.571,3.188,.157,7.184,.063,.115,bronze)
 for(let j=0;j<6;j++)f.block(3.197+j*1.349,3.114,.187,.172,.083,.167,light,32)
}
function tanks(V){
 const {f,art}=V
 for(let j=0;j<4;j++){
  const x=5.004+j*1.729
  f.lathe(x,-1.438,[[.311,.183],[.62,.342],[.756,.593],[.756,2.05],[.691,2.245],[.307,2.527],[.141,2.612],[.141,3.163]],j<2?copper:metal,14)
  for(const y of [.407,1.974,2.273]){
   const r=y===1.974?.782:.693
   f.lathe(x,-1.438,[[r,y],[r,y+.041]],brass,14)
  }
  f.block(x,.473,-.64,.041,2.349,.063,metal)
  f.block(x,1.113,-.609,.267,.247,.064,bronze)
  type(art,'0'+(j+1),'#fff0c9','bold 54px Georgia',87,62)(f,x,1.153,-.568,.186,.128)
  f.block(x,2.89,-.937,1.184,.044,.088,light,16)
 }
 for(let j=0;j<2;j++){
  const z=-4.061-j*2.076
  bistro(f,10.323,z,blue,plush)
  for(const s of [-1,1])atTable(f,10.323,z,.059,j+12,j+2,s)
 }
 f.block(0,.02,-9.48,22.736,3.591,.22,bronze)
 f.block(-1.822,.041,-5.794,17.582,3.247,.093,bronze)
 type(art,'BOSTON LAGER','#f6e8b8','bold 61px Georgia',445,83)(f,-1.711,1.726,-5.714,5.384,1.191)
 longBar(f,-1,-3.621,9.411,{n:7,turned:true,handles:9,top:timber})
 for(const x of [-9.187,-2.083,.166,2.455]){
  bistro(f,x,-1.308,iron,timber)
  for(const s of [-1,1])atTable(f,x,-1.308,.071,178+Math.round(x),1,s)
  f.lathe(x,-1.194,[[.21,2.313],[.226,2.394],[.054,2.598],[.027,3.374]],copper,8)
  f.lathe(x,-1.194,[[0,2.206],[.082,2.237],[.091,2.296],[0,2.328]],light,8,16)
 }
}
function windbreak(V,x,z,u,v,w){
 const {f,glass}=V.frame(x,z,u,v,plan.y+top)
 const n=Math.ceil(w/1.287)
 glass.panel(0,.088,0,w,1.632,0xffffff)
 f.block(0,.013,0,w,.098,.121,zinc)
 f.block(0,1.708,0,w,.033,.066,bronze)
 for(let i=0;i<=n;i++){
  const a=w*(i/n-.5)
  f.block(a,0,0,.045,1.743,.054,iron)
  f.block(a,.047,0,.121,.164,.115,metal)
 }
}
function deck(V,parasol){
 const {f,art}=V
 f.block(.109,3.079,-6.631,right-left,.877,13.537,zinc,4)
 f.block(.129,3.073,-4.774,right-left+.346,.089,10.143,bronze)
 f.block(.093,3.962,-5.171,right-left+.159,.078,10.762,grey,4)
 windbreak(V,.13,.172,1,0,right-left)
 windbreak(V,right,-5.36,0,-1,10.844)
 windbreak(V,left,-3.31,0,1,6.748)
 const y=plan.y+top+.105
 const M=V.frame(0,-3.901,1,0,y),r=M.f
 glassWall(M,0,0,0,18.89,3.437,11,1,bronze,.067)
 glassWall(V.frame(9.442,-7.694,0,-1,y),0,0,0,7.586,3.438,5,1,bronze)
 glassWall(V.frame(-9.441,-7.694,0,1,y),0,0,0,7.586,3.438,5,1,bronze)
 r.block(0,0,-6.913,18.871,3.413,.52,stone)
 r.block(0,3.307,-4.321,21.791,.418,13.367,bronze,4)
 r.block(0,3.655,2.375,21.846,.097,.192,pewter)
 for(let j=0;j<12;j++){
  const a=2.241-j*.198
  r.block(0,3.286,a,21.715,.06,.172,j%3?timber:plush)
 }
 for(let j=0;j<10;j++){
  const x=-8.603+j*1.906
  r.block(x,.057,0,.137,3.346,.223,bronze)
  r.block(x,3.195,1.561,.265,.102,.11,light,16)
  r.lathe(x,-1.265,[[0,2.17],[.151,2.29],[.191,2.458],[.062,2.62],[.032,3.293]],0xffdc9b,8,16)
 }
 longBar(r,.238,-3.057,14.72,{n:0,handles:0})
 for(let k=0;k<6;k++){
  const x=-9.291+k*3.729
  const z=2.487
  if(k===0||k===4)parasol(V,r,x,z,1.429,inkBlue,0)
  bistro(r,x,z,plush,0xc7a47b,.02)
  if(k!==2)for(const s of [-1,1])atTable(r,x,z,.019,k+321,k+1,s)
  if(k===0||k===4)type(art,'Samuel Adams','#f9f6de','bold 41px Georgia',202,48)(r,x,2.048,z+1.432,.941,.172)
 }
 for(let j=0;j<2;j++)bistro(r,10.439,-1.156-2.733*j,0xc89f6d,stone,.088)
}


function sideWall(V){
 const {f,art}=V
 const gold='#e2bf82'
 f.block(-14.101,-.397,-3.894,8.497,7.837,3.851,bronze)
 for(let j=0;j<20;j++)f.block(-18.187+j*.381,3.338,-1.933,.071,4.182,.175,zinc)
 f.block(-14.473,7.45,-2.718,7.762,.131,1.792,zinc)
 for(const [i,line]of ['T A P R O O M','A D A M S','S A M U E L'].entries()){
  type(art,line,gold,'bold 54px Georgia',382,79)(f,-14.42,4.248+.669*i,-1.776,i===0?2.25:3.693,i===0?.491:.793)
 }
 f.block(-12.751,3.036,-.981,3.519,.907,1.981,zinc)
 for(const k of [-1,1])f.block(-13.219+k*.815,-.242,-.752,.155,3.401,.134,bronze)
}
function rise(V){
 const {S}=V
 const x=13.721,z=2.261,ux=.761,vx=.648
 const t=V.frame(x,z,ux,vx).f,n=19,nose=.479,width=4.071
 t.block(0,n*.132,-n*nose-1.243,width,.114,2.854,stone,4)
 for(const s of [-1,1]){
  const a=s*(width/2-.18)
  t.beam([a,.942,0],[a,n*.134+.942,-n*nose],.041,iron,8)
  t.beam([a,.421,0],[a,n*.134+.421,-n*nose],.022,iron,6)
  for(let j=0;j<=n;j+=3)t.block(a,j*.134,-j*nose,.056,1.021,.056,iron)
 }
 for(let j=0;j<n;j++){
  const z1=-(j+.48)*nose,y=.134*j+.092
  t.block(0,-.567,z1,width,y+.554,nose+.024,stone,4)
  t.block(0,y-.031,z1,width+.024,.047,nose+.043,tan,4)
  for(let k=-2;k<=2;k++)S.post(x+.76*k*ux-z1*vx,z+.76*k*vx+z1*ux,.332)
 }
 const f=V.f
 f.block(18.651,-.551,-9.593,16.46,3.064,6.378,stone,4)
 f.block(18.762,2.495,-9.529,16.536,.074,6.512,tan,4)
 for(let i=0;i<9;i++)f.block(22.51+i*.493,2.556,-6.248,.068,1.036,.068,iron)
 f.block(24.516,3.551,-6.248,4.128,.052,.071,iron)
 for(const a of [11.408,11.75])f.block(a,0,-11.554,.198,3.182,1.416,stone,4)
 f.block(12.608,-.306,-9.442,3.132,3.126,8.198,stone,4)
}
function plaza(V){
 const {S,scene}=V
 const row=[[-8.374,5.058],[-14.933,4.259],[5.342,4.676],[10.932,4.94]]
 for(const [i,[a,z]]of row.entries()){
  const m=S.ground(a,z)
  m.block(0,-.117,0,2.314,.791,1.501,grey,4)
  m.block(0,.674,0,2.068,.021,1.391,bronze)
  shrub(V.B,m,0,.662,0,1.317,1.756,0x587d3a,i+1,11)
  S.post(a-.419,z,.758);S.post(a+.419,z,.758)
 }
 for(const x of [-11.88,2.28,8.106]){
  const a=S.ground(x,5.352)
  bench(a,0,0,2.487,iron)
  for(const d of [-.93,-.366,.366,.93])S.post(x+d,5.352,.352)
 }
 for(let j=0;j<4;j++){
  const x=-14.131+j*7.563
  S.light(scene,x,.82,3.411,light,.576)
  S.light(scene,x,-1.25,6.991,light,.473)
 }
 for(let i=0;i<10;i++){
  const x=-15.393+i*3.716,z=7.725
  const a=S.ground(x,z)
  a.block(0,-.021,0,.412,.75,.41,grey,4)
  a.block(0,.714,0,.414,.083,.417,0xd4cec3,4)
  S.post(x,z,.234)
 }
 S.surface([[-17.775,7.218],[18.941,7.218],[19.062,-3.641],[-17.757,-1.833]],0x974e37,2,.078)
}
export function taproom(scene,g,mat,parasol){
 const V=frontage(scene,g,mat,plan)
 V.f.block(.106,-.512,-5.043,22.995,.527,10.105,pewter,4)
 sideWall(V)
 tanks(V)
 doors(V)
 deck(V,parasol)
 rise(V)
 plaza(V)
 return V.finish('Samuel Adams · Boston Taproom',261,0,-3.682)
}
