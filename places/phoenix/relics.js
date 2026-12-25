import {finish as M} from '../fitout.js'
import {ink,rect} from '../../panels.js'
import {dice} from '../../architectural.js'
import {actionBar,focus} from '../actions.js'

const {PI,sin,cos}=Math
const oak=0x64321f,coal=0x211d1d,gold=0xe7bb64,chrome=0xe9e6dc
const bone='#ffefd9',claret='#b71526',cream='#fff0bd',dark='#231c21',navy='#123641'

export function label(art,words,w,h,background=claret,tint=bone,face='bold'){
 return art.plate('Phoenix · '+words,w,h,(c,W,H)=>{
  rect(c,0,0,W,H,background)
  c.strokeStyle=tint;c.lineWidth=2;c.strokeRect(4,4,W-8,H-8)
  ink(c,words,W*.5,H*.521,H*.712,W*.9,tint,face)
 })
}
function frame(f,plate,x,y,z,w,h){
 f.block(x,y,z,w,h,.076,coal,M.oak)
 f.block(x,y+.022,z+.039,w-.044,h-.044,.011,gold,M.chrome)
 plate(f,x,y+.041,z+.058,w-.082,h-.082)
 for(const side of [-1,1])f.block(x+side*(w/2-.018),y,z+.024,.037,h,.061,0x332027,M.oakZ)
}

function shirt(art,index){
 const red=!index
 return art.plate('Signed strip '+index,296,328,(c,w,h)=>{
  const rand=dice(1995+index)
  const inkColor=red?'#fff2d9':'#ffdf92'
  const cloth=c.createLinearGradient(19,80,273,142)
  ;(red?['#7d1015','#c41a25','#da2733','#b42025','#d62a2b','#9a0a1c']:
   ['#121315','#2e3033','#252428','#33343a','#19191b','#353331']).forEach((color,j)=>cloth.addColorStop(j/5,color))
  rect(c,0,0,w,h,'#ccbaa0');rect(c,14,14,w-28,h-28,red?dark:'#e2dbcd')
  c.save()
  c.beginPath()
  for(const [a,b]of [[102,37],[148,48],[194,37],[251,62],[272,138],[227,152],[219,126],[226,279],[70,279],[76,126],[69,152],[24,138],[45,62]])c.lineTo(a,b)
  c.closePath();c.clip()
  rect(c,0,0,w,h,cloth)
  for(let j=0;j<47;j++)rect(c,j*6.7,0,1,h,'#ffffff0a')
  for(const [x,a]of [[41,.301],[255,-.301]]){
   c.save();c.translate(x,130);c.rotate(a)
   rect(c,-42,2,84,5,inkColor);rect(c,-42,10,84,3,inkColor)
   rect(c,-42,-19,84,4,'#240f1469')
   c.restore()
  }
  c.fillStyle=inkColor;c.beginPath();c.ellipse(148,28,45,33,0,0,PI);c.fill()
  for(let k=0;k<3;k++){
   c.strokeStyle=inkColor;c.lineWidth=2
   c.beginPath();c.moveTo(52,62+6*k);c.lineTo(103,37+6*k)
   c.moveTo(244,62+6*k);c.lineTo(193,37+6*k);c.stroke()
  }
  ink(c,red?'B O S T O N':'C A M B R I D G E',148,91,25,132,inkColor,'900')
  ink(c,red?'9':'5',148,171,146,132,inkColor,'bold 149px Race, Impact, Arial')
  for(let j=0;j<14;j++){
   const x=76+108*rand(),y=116+rand()*148
   c.beginPath();c.strokeStyle=red?'#271b22':'#dabc78';c.lineWidth=1.4
   c.moveTo(x,y)
   for(let k=0;k<6;k++)c.bezierCurveTo(x+k*5+11,y-2-rand()*18,x+k*6-9,y+rand()*24,x+(k+1)*6,y-k)
   c.lineTo(x+6,y+3);c.lineTo(x+45,y+4);c.stroke()
  }
  c.restore()
  rect(c,96,288,104,16,'#cfad70')
  ink(c,red?'LIVERPOOL':'AWAY',148,296,11,99,dark)
 })
}

function cup(K,f,a,z,y){
 const stand=0x241c21,rim=0xd7c7ac
 f.lathe(a,z,[[.173,y],[.178,y+.037],[.156,y+.046],[.153,y+.139],[.161,y+.158],[.164,y+.178],[0,y+.178]],stand,24,M.marble)
 f.lathe(a,z,[[.151,y+.058],[.161,y+.061],[.161,y+.126],[.152,y+.128]],rim,24,M.chrome)
 f.lathe(a,z,[[.152,y+.18],[.157,y+.205],[.139,y+.212],[.136,y+.233],[.062,y+.281],[.048,y+.325],
  [.067,y+.342],[.074,y+.369],[.068,y+.389],[.11,y+.407],[.134,y+.428],[.176,y+.471],[.196,y+.523],[.206,y+.608],
  [.194,y+.721],[.217,y+.771],[.223,y+.789],[.223,y+.802],[.205,y+.805],[.177,y+.725],[.181,y+.667],[0,y+.619]],chrome,32,M.chrome)
 for(const s of [-1,1]){
  const X=a+s*.286
  // Oversized curled handles with two cloth ribbons on each one.
  let prev
  for(let j=0;j<=30;j++){
   const t=j/30,x=a+s*(.179+.163*sin(PI*t)**.61),Y=y+.562+.196*t+.257*sin(PI*t*1.039)
   const next=[x,Y,z]
   if(prev)f.beam(prev,next,.022,chrome,9)
   prev=next
  }
  f.beam([a+s*.308,y+.893,z],[a+s*.334,y+.945,z+.078],.029,0xb71f2c)
  for(const j of [0,1])for(let k=0;k<13;k++){
   const Y=y+.924-k*.051
   const p=(i,n)=>f.p(X+s*(.044*sin(.58*i+j)+n*.05+.049*j),Y-.051*(i-k),z+.059+.052*cos(i*.687+.55*j))
   K.B.poly([p(k,0),p(k,1),p(k+1,1),p(k+1,0)],j?0xf2e5d8:0xd11d26,M.felt)
  }
 }
 label(K.art,'2005',84,61,'#dfc494',dark)(f,a,y+.539,z+.21,.1,.075)
 label(K.art,'EUROPE',116,43,'#b78d42',dark)(f,a,y+.054,z+.169,.159,.072)
}
function picture(art){
 return art.plate('Kop end',328,172,(c,w,h)=>{
  const rand=dice(1992)
  rect(c,0,0,w,h,'#701828')
  for(let i=0;i<960;i++){
   const x=rand()*w,y=rand()*h
   rect(c,x,y,4,8,['#220c13','#f0ba9a','#991925','#e1bb9a','#ab3641'][i%5])
   rect(c,x-3,y+6,10,1.97,'#b51b2b')
  }
  rect(c,0,110,w,45,'#aa1320')
  ink(c,'T H I S   I S   A N F I E L D',w/2,133,31,w*.95,bone)
  for(let i=0;i<54;i++)rect(c,rand()*w,rand()*h,6,2,'#ffebd999')
 })
}

// The memorabilia wall near the entrance. A bench on either side of
// the trophy keeps its alcove open for a close look at the ribbons.
export function gallery(K){
 const {B,art}=K
 const left=B.frame(-3.646,0,0,-1)
 left.block(2.439,1.084,.027,4.378,2.151,.063,0x84292a,M.paint)
 for(const [i,a]of [1.068,3.849].entries()){
  frame(left,shirt(art,i),a,1.245,.096,1.136,1.474)
  left.block(a,.061,.4,1.217,.317,.604,oak,M.bead)
  left.block(a,.351,.437,1.292,.135,.677,0x6c2522,M.leather)
  left.block(a,.449,.147,1.29,.609,.156,0x7f2823,M.leather)
  left.block(a,1.031,.15,1.308,.052,.194,oak,M.oak)
  K.shadow(-3.286,a,.944,1.431,.811,.281)
 }
 left.block(2.456,0,.284,1.388,1.132,.631,0x442820,M.bead)
 left.block(2.456,1.081,.347,1.489,.074,.798,0x875029,M.oak)
 left.block(2.456,1.144,.347,1.493,.019,.818,gold,M.chrome)
 left.lathe(2.456,.414,[[0,1.163],[.201,1.163],[.199,1.168],[0,1.168]],coal,22,M.felt)
 left.block(2.456,.168,.609,1.17,.782,.032,coal,M.oak)
 left.block(2.456,.201,.635,1.085,.701,.034,oak,M.bead)
 label(art,'A N   P H O E N I X',247,54,cream,dark)(left,2.456,.666,.659,.896,.195)
 cup(K,left,2.456,.414,1.164)
 frame(left,picture(art),2.443,2.217,.091,1.371,.735)
 frame(left,label(art,'ANFIELD ROAD  L4',254,58,'#f0ede2','#262429'),1.117,2.762,.093,1.227,.314)
 frame(left,label(art,'LIVERPOOL  ·  1892',256,54,claret,cream),3.832,2.773,.094,1.178,.305)
 label(art,'THE PHOENIX LANDING   ★   BOSTON REDS',658,62,claret,bone)(left,2.279,3.144,.123,3.343,.221)
 left.block(2.451,2.959,.184,1.362,.043,.191,oak,M.oak)
 left.block(2.451,2.943,.239,1.2,.015,.042,0xffdf9c,M.bulb)
 K.lamp(-2.851,2.926,2.479,1.072)
}

export function scarf(K,f,x,y,z,w,value,alt=0){
 const bg=[claret,navy,'#197442'][alt]
 const labelText=label(K.art,value,391,56,bg,bone)
 f.block(x,y,z,w,.23,.019,alt===0?0xbe1823:alt===1?0x103642:0x146143,M.felt)
 labelText(f,x,y+.014,z+.014,w-.55,.203)
 for(const s of [-1,1]){
  for(let k=0;k<3;k++)f.block(x+s*(w/2-.049-k*.061),y,z,.035,.233,.027,0xffe9bf,M.felt)
  for(let j=0;j<8;j++)f.block(x+s*(w/2+.042),y+.014+j*.028,z,.096,.016,.018,j%3===0?0xf5ebc9:0xb51d22,M.felt)
 }
}
export function trophyWall(v){
 const frames=[
  ['The Reds in Central','The Phoenix opened in 1995. Two shirts hang by the door and the scarves go up before kickoff.',
   [-.597,1.735,2.281],[-3.56,1.658,2.437],68],
  ['A night in Istanbul','Three down at halftime, level after 60 minutes. Liverpool won the 2005 final on penalties.',
   [-1.981,1.823,2.12],[-3.232,1.575,2.451],59],
  ['Home & away','Cambridge on one shirt and Boston on the other. Look for the numbers that spell out the pub’s opening year.',
   [-2.236,1.934,2.699],[-3.536,1.974,3.833],53]
 ]
 let index=0
 const ui=actionBar(v,[],{pose:cam=>frames[index].pose(cam)})
 for(const row of frames)row.pose=focus(v,...row.slice(2))
 function show(i){
  index=i
  ui.setTitle(frames[i][0],frames[i][1],'Central Square   /   '+(index+1)+' of 3')
  ui.setButtons([[i<2?'Next':'Back to start',()=>show((i+1)%frames.length)],['Save penalties',()=>v.walk('penalties')],['Step back',v.done]])
 }
 show(0)
 return ui
}
