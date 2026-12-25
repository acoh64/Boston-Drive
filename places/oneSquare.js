import {taproomSurvey} from './terrace.js'
import {cutFront,addStore,host} from './entry.js'
import {frontage} from './frontage.js'
import {glassEntry,glassWall} from '../shops/flagships.js'
import {mannequin} from '../shops/showcases.js'
import {stonework} from '../stonework.js'
import {marketAxis} from '../shops/marketRow.js'
import {type} from './redSign.js'
import {ink} from '../panels.js'
import {dice} from '../architectural.js'

const {cos,sin,PI,abs}=Math
const [X,Z,a]=marketAxis
const x=X-20.952*cos(a)-37.74*sin(a),z=Z-20.952*sin(a)+37.74*cos(a)
const angle=a+PI-.0658,u=cos(angle),v=sin(angle),w=12.225
const branch={
 x,z,y:3.597,yaw:-angle,name:'Abercrombie & Fitch',address:'1 Faneuil Hall Square',street:'Faneuil Hall Square',
 world:(t,d)=>({x:x+u*t+v*d,z:z+v*t-u*d})
}
export function cornerShop(data,stores,blocks){
 const r=host(blocks,58347)
 if(!r)return
 taproomSurvey(r,stores,data)
 // The city's model includes this freestanding block in the 60 State
 // mesh. Retain the tower, podium, rooftop dormers and penthouse.
 cutFront(r,branch,-12.434,12.391,22.346,24.722,1.215)
 const old=r.trimmed
 r.trimmed=(X,Z)=>old?.(X,Z)||abs((X-x)*u+(Z-z)*v)<12.872&&abs((X-x)*v-(Z-z)*u-12.25)<12.764
 addStore(stores,data,58347,branch,-3.455,3.435,'clothes')
}

const stone=0xc7b2a5,granite=0xb99f92,pale=0xf5efe2,joint=0x987e72,ash=0x8c8780
const bronze=0x6c5847,black=0x241f1f,gilt=0xc99d5f,brown=0x654828,blue=0x516376,glass=0xb7cdcf
const tones=[0x304367,0xdbcdb1,0x475464,0x8d765b,0x263427]
function roundPane(B,f,x,y,z,r,half=false){
 const n=half?12:24
 const s=stonework(B)
 for(let j=0;j<n;j++){
  const a=j*PI/12,b=a+PI/12
  const p=t=>f.p(x+cos(t)*r,y+sin(t)*r,z)
  const uv=t=>[.5+.487*cos(t),.5+.49*sin(t)]
  B.poly([f.p(x,y,z),p(a),p(b)],glass,8,[.5,.5,...uv(a),...uv(b)])
 }
 if(half)s.curve(f,x,y,z+.052,r,.059,bronze,{depth:.073,steps:12})
 else{
  s.ring(f,x,y,z+.043,r,.054,black)
  s.ring(f,x,y,z+.057,r+.04,.063,granite)
 }
}
function pane(f,x,y,z,w,h,edge=black,cross=true){
 f.panel(x,y,z,w,h,black)
 f.panel(x,y+.061,z+.012,w-.084,h-.099,glass,8)
 for(const s of [-1,1])f.block(x+s*(w*.5-.051),y,z+.074,.09,h,.146,edge)
 for(const h1 of [y,y+h-.066])f.block(x,h1,z+.089,w,.063,.169,edge)
 f.block(x,y,z+.03,.064,h,.067,edge)
 if(cross)f.block(x,y+h*.533,z+.04,w,.053,.099,edge)
}
function upper(V,f){
 f.block(0,4.367,-.268,w*2-.226,2.856,.317,stone,4)
 f.block(0,7.183,-.126,w*2,13.291,.654,stone,4)
 f.block(0,20.419,-.483,w*2,2.17,.619,black)
 f.block(0,22.287,-.124,w*2+.68,.174,1.001,0xe1ceb1)
 f.block(0,22.46,-.128,w*2+.68,.102,1.047,ash)
 for(let j=0;j<17;j++){
  const y=7.584+j*.767
  f.panel(0,y,.206,w*2,.015,joint)
  for(let i=0;i<6;i++){
   const x=(i-2.82+j%2*.555)*3.759
   f.panel(x,y,.209,.015,.767,joint)
  }
 }
 for(const y of [7.181,13.902,19.384])f.block(0,y,.218,w*2,.043,.059,ash)
 for(let j=0;j<6;j++){
  const x=(j-2.5)*3.689
  if(j!==5)for(const y of [5.89,13.182,16.579])f.panel(x+1.844,y,y<7?-.091:.222,.322,.335,pale,4)
  // Marble surrounds on the lower windows project from the recessed band.
  f.block(x,4.371,-.05,2.651,2.387,.231,pale,4)
  pane(f,x,4.625,.077,2.189,1.884,black,false)
  for(let i=0;i<15;i++){
   const y=4.778+.11*i
   f.panel(x,y,.103,2.032,.012,0xbfa781)
  }
  pane(f,x,8.215,.229,2.196,2.373,black,false)
  f.block(x,10.555,.251,2.177,.36,.122,pale,4)
  pane(f,x,10.896,.226,2.176,1.228,bronze,false)
  roundPane(V.B,f,x,12.112,.24,1.097,true)
  f.block(x,12.096,.289,.061,1.143,.117,bronze)
  for(const s of [-1,1]){
   const h=(s+1)*1.212+14.171
   f.block(x,h,.244,2.651,.233,.146,pale,4)
   f.block(x+s*1.211,14.184,.251,.247,2.556,.143,pale,4)
  }
  pane(f,x,14.402,.241,2.184,2.199,bronze)
  roundPane(V.B,f,x,18.319,.237,1.01)
  const end=j===0?-.167:j===5?.167:0
  f.panel(x+end,20.375,-.134,3.681,1.969,glass,11)
  for(let k=0;k<6;k++)f.block(x+end+(k-2.5)*.721,20.364,-.092,.051,1.977,.11,pale)
  for(const h of [20.39,21.061,21.739])f.block(x+end,h,-.082,3.695,.052,.131,pale)
 }
 for(let j=-3;j<=3;j++){
  const width=3.756
  const x=j*width+(abs(j)===3?Math.sign(j)*.412:0)
  f.block(x,20.237,-.007,abs(j)===3?.966:.27,2.084,.44,pale,4)
 }
 for(const s of [-1,1]){
  f.block(s*11.821,4.41,-.09,.884,2.773,.389,stone,4)
  f.block(s*11.91,0,-.119,.593,22.271,.44,stone,4)
 }
}

function shopWindow(W,x,i){
 const {f}=W
 glassWall(W,x,.322,-.212,2.156,2.896,2,1,black,.081)
 f.block(x,.231,-.997,2.179,.096,1.928,ash)
 f.block(x,3.231,-1.017,2.253,.111,1.824,stone,4)
 for(const s of [-1,1])f.block(x+s*1.095,.205,-.927,.066,3.151,1.726,stone,4)
 f.block(x,.29,-1.796,2.209,3.082,.066,brown,4)
 for(let j=0;j<13;j++)f.panel(x,.407+j*.219,-1.743,2.102,.029,bronze)
 f.block(x,3.146,-.762,1.731,.074,.121,0xffdfa8,16)
 if(i===1||i===4){
  const off=i===1?1:-1
  mannequin(f,x-off*.431,-.822,.368,1.833,i===1?tones[0]:tones[3],0x45546c,off*.061)
  mannequin(f,x+off*.346,-1.067,.386,1.647,i===1?tones[1]:tones[2],0x2c302c,-.448*off)
 }else{
  if(i===0){
   for(let j=0;j<22;j++)f.block(x,.418+j*.122,-.403,2.072,.091,.063,bronze)
   return
  }
  f.block(x,.331,-1.065,1.847,.605,.775,bronze)
  const rnd=dice(1334+i)
  for(const pos of [x-.541,x+.001,x+.552]){
   for(let k=0;k<5;k++)f.block(pos,.939+k*.079,-.967,.459,.067,.454,tones[Math.floor(rnd()*5)])
  }
  type(W.art,i===5?'A&F':'S U M M E R','#ebdfbf','bold 48px Georgia',286,84)(f,x,1.86,-.685,1.736,.596)
  type(W.art,'B O S T O N','#faf3da','500',266,45)(f,x,1.623,-.683,1.468,.202)
 }
}
function ground(W,front=false){
 const {f}=W
 f.block(0,3.296,-1.001,w*2,1.075,2.148,granite,4)
 f.block(0,4.284,-.013,w*2,.132,.341,stone,4)
 let last=-w
 for(let j=0;j<6;j++){
  const door=front&&(j===2||j===3),x=(j-2.5)*3.689,dx=door?1.24:1.061
  f.block((last+x-dx)*.5,-.393,-.789,x-dx-last,3.815,1.738,granite,4)
  for(let k=0;k<5;k++){
   f.panel((last+x-dx)*.5,.319+k*.724,.087,x-dx-last,.015,joint)
  }
  last=x+dx
  if(!door){
   f.block(x,-.392,-.198,dx*2+.03,.714,.553,granite,4)
   shopWindow(W,x,j)
  }else{
   f.block(x,.016,-.756,2*dx,.035,1.853,0x998474,4)
   glassEntry(W,x,.058,-1.584,2,2.452,2.991,black)
   f.block(x,3.077,-1.459,2.478,.394,.259,black)
   f.block(x,3.215,-.693,1.292,.082,.134,0xffe5b8,16)
   f.panel(x,.022,-4.031,3.943,3.926,0x563e29)
   for(const a of [-1,1]){
    mannequin(f,x+a*.988,-3.175,.133,1.828,tones[j],tones[1],a*.465)
   }
  }
 }
 f.block((last+w)/2,-.399,-.789,w-last,3.815,1.738,granite,4)
 f.block(0,3.266,-.168,w*2,.084,.453,stone,4)
 for(const y of [3.338,4.057])f.panel(0,y,.094,w*2,.014,joint)
}
function sign(V){
 const {f,art}=V
 const letters=art.plate('gold relief A&F',880,91,(c,w,h)=>{
  ink(c,branch.name,w/2+1,h/2+3,77,862,'#302521','bold 78px Georgia')
  ink(c,branch.name,w/2-1,h/2,77,862,'#c2a473','bold 78px Georgia')
 })
 letters(f,0,3.397,.137,6.746,.707)
 const shield=art.plate('handset',181,181,(c,w,h)=>{
  for(const [r,fill]of [[89,'#28201c'],[84,'#c4a473'],[76,'#211d19']]){
   c.fillStyle=fill;c.beginPath();c.arc(90,90,r,0,2*PI);c.fill()
  }
  ink(c,'A&F',90,91,53,136,'#e5c896','bold 53px Georgia')
  ink(c,'1892',90,132,21,84,'#e1c08b')
 })
 shield(f,0,.962,.156,.971,.971)
 for(let i=-1;i<=1;i++){
  const x=i*3.723
  for(const h of [6.118,12.166]){
   f.block(x,h-.154,.237,.366,.411,.288,black)
   f.block(x,h,.996,.056,.062,1.834,black)
  }
  const banner=art.plate('cloth '+i,87,588,(c,w,h)=>{
   c.fillStyle=i===0?'#634379':'#414149';c.fillRect(0,0,w,h)
   c.save();c.translate(44,294);c.rotate(-PI/2)
   ink(c,i===0?'abercrombie kids':branch.name,0,0,49,557,'#fff9ef','46px Georgia')
   c.restore()
  })
  f.block(x,6.101,1.165,.032,6.023,1.335,i===0?0x634379:0x414149)
  for(const s of [-1,1])banner(V.frame(x+s*.021,1.165,0,-s).f,0,6.142,.004,1.302,5.97)
 }
}
export function oneSquare(scene,g,mat){
 const V=frontage(scene,g,mat,branch,1024),{f}=V
 const lines=[V,V.frame(-w,-w,0,1),V.frame(0,-2*w,-1,0),V.frame(w,-w,0,-1)]
 for(const [i,o]of lines.entries()){
  upper(V,o.f)
  if(i<2)ground(o,i===0)
  else{
   o.f.block(0,-.278,-.247,w*2,4.681,.627,granite,4)
   for(let j=0;j<6;j++)pane(o.f,(j-2.5)*3.689,.494,.079,2.134,2.908)
  }
 }
 f.block(0,3.546,-w,w*2,1.618,w*2,stone)
 f.block(0,16.241,-w,23.946,6.231,23.941,ash,4)
 sign(V)
 V.S.light(scene,1.825,1.033,3.174,0xffd4a3,.48)
 V.S.light(scene,-1.814,1.037,3.174,0xffdbb0,.47)
 V.finish('One Faneuil Hall Square · granite, marble and copper',339,0,-w)
}
