import * as T from 'three'
import {dice} from '../architectural.js'
import {ink,rect} from '../panels.js'
import {nightMix} from '../nightState.js'
import {fitout,finish as M} from './fitout.js'
import {slab,staircase,upperStory} from './duplex.js'
import {flatDoor,canLight,shakers,pedestal,redExit,terminal,pint} from './diner.js'
import {longBar,molding,woodChair,framed,liquor,telly} from './saloon.js'
import {screens} from './sports.js'
import {patron} from './patrons.js'
import {focus,actionBar} from './actions.js'
import {type} from './redSign.js'
import {stageAct,loungeBook} from './loungeSongs.js'
import {dinner,fortune,punch} from './platter.js'

const {sin,cos,PI,abs}=Math
const wood=0x613527,ruby=0xae2e21,gold=0xdfac62,trim=0x2f1b17,black=0x1b1717,cream=0xffe6b8
const mark='#efce76'
const main=[-7.574,6.237,.143,12.892]
function lampions(K,x,z,y,h,r=.224){
 const {f,art}=K
 f.beam([x,y+.151,z],[x,h,z],.008,trim)
 const rings=[[.023,y-.657],[.016,y-.36],[.043,y-.344,gold],[.044,y-.289,ruby],[r*.546,y-.276,gold],[r*.58,y-.263,gold]]
 for(let j=-7;j<=7;j++){
  const p=j*.165
  if(j>-7)rings.push([r*cos(p),y+.271*sin(p)-.003,0xbc2015,M.enamel])
  rings.push([r*cos(p),y+.271*sin(p),j%3?0xff4917:0xf33c0d,M.bulb])
 }
 rings.push([r*.56,y+.255,gold],[r*.53,y+.272,gold],[.026,y+.272,gold])
 f.lathe(x,z,rings,ruby,19,M.enamel)
 for(let i=0;i<11;i++){
  const t=(i-5)*.018
  f.beam([x,y-.338,z],[x+t*.344,y-.607+cos(i*2)*.027,z+t*.197],.006,i%2?ruby:0xec591d,4)
 }
 const print=art.plate('Lantern',84,93,(c,w,h)=>ink(c,'福',42,45,75,81,'#ffef78','bold 81px Georgia'))
 print(f,x,y-.098,z+r+.002,r*.772,.196)
 K.lamp(x,y-.159,-z,1.03)
}
function bamboo(K,x,z,seed){
 const {f,B}=K,r=dice(seed)
 for(const a of [-.424,0,.424])f.lathe(x+a,z,[[.113,1.168],[.152,1.34],[.158,1.36],[.158,1.39],[0,1.391,0x4d3322]],0x4c2521,10,M.enamel)
 for(let i=0;i<19;i++){
  const a=x+(i-9)*.058,z1=z+(r()-.5)*.116,h=1.61+r()*.347
  const p=a+(r()-.5)*.087
  f.beam([a,1.288,z1],[p,h,z1],.008,0x628134,4)
  for(let j=0;j<5;j++){
   const u=r()*PI*2,w=.111+r()*.098
   const A=f.p(p,h-j*.045,z1),D=f.p(p+sin(u)*w,h-j*.045+.188-.106*r(),z1+cos(u)*w)
   const a1=p+sin(u)*w*.434,b=z1+cos(u)*w*.434,y=h-j*.045+.117
   B.poly([A,f.p(a1+cos(u)*.023,y,b-sin(u)*.023),D,f.p(a1-cos(u)*.023,y+.011,b+sin(u)*.023)],j%2?0x47652a:0x93ab39)
  }
 }
}

function printRoom(art){
 return i=>art.plate('Ink on paper '+i,233,334,(c,w,h)=>{
  const rand=dice(437+i)
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#dbc997');g.addColorStop(.47,'#f7e8c4');g.addColorStop(.94,'#e4d2ac')
  rect(c,0,0,w,h,g)
  c.fillStyle='#c94b29';c.beginPath();c.arc(w*(.26+rand()*.39),66,19,0,2*PI);c.fill()
  for(let j=0;j<5;j++){
   const k=rand()*.91
   c.fillStyle=['#bab796','#999e8e','#777c73','#55645d','#313f37'][j]
   c.beginPath();c.moveTo(0,290)
   for(let u=0;u<=120;u++){
    const x=u/120,y=182+j*16-Math.abs(sin(x*5.673+k*7.73))**4*(119-11*j)
    c.lineTo(w*x,y+rand()*11+sin(x*23+j)*16)
   }
   c.lineTo(w,290);c.fill()
  }
  for(let j=0;j<6;j++){
   const x=rand()*w
   c.strokeStyle='#212d2a'
   for(let t=0;t<13;t++){
    const r=t*.801,y=177+13*j+t*4
    c.beginPath();c.moveTo(x,y)
    c.quadraticCurveTo(x+2,y+9,x-r-8,y+rand()*12);c.moveTo(x,y)
    c.quadraticCurveTo(x,y+9,x+r+8,y+rand()*11);c.stroke()
   }
  }
  rect(c,0,285,w,53,'#96a293')
  for(let j=0;j<125;j++)rect(c,rand()*w,287+rand()*47,rand()*16,1,'#fbeabc8c')
  rect(c,201,26,11,12,'#8b2719')
  for(let j=0;j<3;j++)ink(c,'山水圖'[j],206,53+j*17,17,18,'#252728','17px Georgia')
 })
}

function painted(K){
 return K.art.plate('Square mural',885,563,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,0,h)
  sky.addColorStop(0,'#152980');sky.addColorStop(.87,'#8db6dd')
  rect(c,0,0,w,h,sky)
  const rand=dice(246)
  function oval(x,y,w,h,t){
   c.fillStyle=t;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()
  }
  for(let n=0;n<14;n++){
   const x=rand()*w,y=40+rand()*372
   for(let j=0;j<12;j++)oval(x+j*11,y+rand()*18,15+rand()*12,8+rand()*8,'#ffefcdb2')
  }
  rect(c,0,431,w,131,'#6b7163')
  rect(c,0,351,287,105,'#964332')
  rect(c,43,318,126,137,'#a14532')
  rect(c,20,314,180,9,'#ffe6bb')
  for(const [x,y,s]of [[64,263,89],[75,226,67],[81,188,53],[93,144,29]])rect(c,x,y,s,y===263?52:45,'#ffedc6')
  for(let i=0;i<4;i++)rect(c,73+i*21,268,6,36,'#745347')
  for(let i=0;i<7;i++)rect(c,18+37*i,366,12,36,'#28283b')
  c.beginPath();c.moveTo(93,144);c.lineTo(108,67);c.lineTo(121,144);c.fillStyle='#fff2cb';c.fill()
  rect(c,106,54,4,25,'#eabb4e');rect(c,101,59,23,5,'#f9d472')
  for(const x of [38,209,254,306,335,628,682,833]){
   rect(c,x,298,11,184,'#492e26')
   for(let k=0;k<78;k++)oval(x+sin(k)*rand()*58,340+cos(k)*rand()*51,11,11,k%3?'#43623d':'#788e44')
  }
  rect(c,706,302,97,139,'#c1aa7a')
  oval(763,303,38,48,'#424231')
  rect(c,747,223,27,47,'#262819')
  c.fillStyle='#3d3e2e';c.beginPath();c.arc(760,228,15,0,PI*2);c.fill()
  rect(c,229,167,448,96,'#a73524')
  ink(c,'HONG  KONG',454,216,66,392,'#ffe48a','bold 65px Georgia')
  // Punch bowl, long straws and the campus on either side.
  oval(459,485,119,62,'#df8e26');oval(459,461,129,53,'#edc165')
  oval(459,452,121,43,'#bf3620')
  for(let j=0;j<44;j++)oval(371+rand()*166,431+rand()*41,6,7,j%2?'#fac957':'#f78248')
  for(const s of [-1,1]){
   c.beginPath();c.moveTo(465,464);c.lineTo(472+s*163,298);c.strokeStyle='#ffefd5';c.lineWidth=5;c.stroke()
  }
 })
}

function ceiling(K,walls,h,up,flight){
 const {f}=K,[L,R,F,B]=walls
 const w=R-L,d=B-F,x=(L+R)*.5,z=-(F+B)*.5
 if(up)slab(f,walls,-.155,.156,0x905f3b,M.plank,flight)
 else f.block(x,-.187,z,w,.187,d,0xa67851,M.plank)
 if(up)f.block(x,h,z,w,.088,d,0x676262,M.felt)
 else slab(f,walls,h,.064,0xb9a791,M.felt,flight)
 for(let i=0;i<=21;i++){
  const a=L+.652*i
  if(!up&&a< -5.69){
   f.block(a,h-.015,-1.67,.022,.021,3.085,0x9a876a)
   f.block(a,h-.015,-11.913,.022,.021,1.849,0x9a876a)
  }else f.block(a,h-.016,z,.022,.021,d,up?0x494546:0x9a876a)
 }
 for(let i=0;i<=19;i++){
  const b=F+.653*i,A=!up&&b>3.193&&b<10.998?-5.763:L
  f.block((A+R)/2,h-.013,-b,R-A,.021,.022,up?0x46423c:0x9c8a70)
 }
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  const a=-4.633+i*3.244,b=1.779+j*2.611
  canLight(f,a,h-.022,-b,.102)
  if((i+j)%2||j===2)K.lamp(a,h-.109,b,up?.85:1.16)
 }
 for(const [a,b,k]of [[R,-B,1],[L,-F,-1]]){
  const q=K.B.frame(a,b,0,k)
  q.block(d/2,0,.032,d,h,.098,up?0x845138:0xdca55a)
  molding(q,d/2,.089,d,1.058,wood)
  q.block(d/2,h-.191,.092,d,.19,.191,trim,M.oak)
 }
 f.block(x,0,-B,w,h,.104,up?0x876445:0xbc7e48)
 molding(f,x,-B+.116,w,1.084,wood)
 f.block(x,h-.144,-B+.084,w,.144,.139,wood,M.oak)
}


function tea(f,x,z,h=.753){
 for(const q of [-1,1]){
  f.lathe(x+.292*q,z+.318*q,[[.038,h],[.046,h+.078],[.04,h+.079],[.04,h+.066,0xd0a256],[0,h+.066,0xbc8238]],0xfffaea,9,M.enamel)
  f.lathe(x+.292*q,z+.061*q,[[.084,h],[.113,h+.021],[.091,h+.021],[.061,h+.009],[0,h+.009]],0xfffbf0,12,M.enamel)
  for(let i=0;i<2;i++)f.block(x+(.117+i*.012)*q,h+.003,z+.086*q,.006,.006,.214,0xe5b96b,M.oakZ)
 }
 const a=x+.492
 f.lathe(a,z,[[.042,h],[.041,h+.085],[.028,h+.115],[.027,h+.14,0xb52216],[.039,h+.147,0xa81318],[0,h+.149,ruby]],0x361514,8,M.enamel)
 f.lathe(a,z+.133,[[.046,h],[.053,h+.093],[.055,h+.103,gold],[0,h+.107,gold]],0x982c13,9,M.enamel)
}
function banquette(K,x,d,up=false,accessory=0){
 const {B,f}=K,w=1.457,z=-d
 for(const j of [1,-1]){
  const b=B.frame(x,z+j*.57,j,0)
  b.block(0,.036,0,w,.314,.459,trim,M.bead)
  b.block(0,.318,0,w+.024,.153,.49,up?0x52302b:0x782823,M.leather)
  b.block(0,.081,.235,w,.971,.098,wood,M.oak)
  b.block(0,.451,.147,w-.017,.571,.137,up?0x4f2b28:0x792922,M.leather)
  b.block(0,.978,.203,w,.129,.218,wood,M.oak)
  for(let i=-4;i<5;i++)b.block(i*.16,.461,.071,.009,.526,.015,0x452123)
  if(accessory&&j===1){
   b.block(0,1.104,.216,w,.088,.186,wood,M.oak)
   if(accessory===1){
    const q=B.frame(x,z+j*.57,-j,0)
    framed(q,0,1.098,-.235,1.04,.837,printRoom(K.art)(5))
   }else bamboo(K,x,z+j*.75,Math.round((d+13)*34))
  }
 }
 pedestal(f,x,z,1.441,.673,.751,up?0x754934:0xae7247)
 if(!up)tea(f,x,z)
 else {
  shakers(f,x+.516,z,.754,true,31)
  pint(f,x-.417,.752,z)
 }
 K.shadow(x,d,1.44,1.715,.756,.231)
}
function roundTable(K,x,d,r,mask=[],plain=false){
 const {f,B}=K
 f.lathe(x,-d,[[.306,0],[.341,.041],[.282,.076],[.053,.119],[.047,.649],[.234,.692],[r,.695],[r,.733],[r-.014,.752,0xb3763f],[0,.752,0xb3763f]],0x42271d,26,M.oak)
 for(let i=0;i<5;i++){
  if(mask.includes(i))continue
  const a=i*PI*.4
  woodChair(B.frame(x,-d,cos(a),-sin(a)),0,r+.169)
 }
 if(!plain){
  tea(f,x,-d)
  f.lathe(x,-d,[[.17,.754],[.27,.773],[0,.774]],0xdab187,20,M.oak)
 }
 K.shadow(x,d,r*2,r*2,.723,.436)
}
function frontWall(K,h){
 const {B,f,g,art}=K
 const front=B.frame(0,-.166,-1,0)
 for(const [a,b]of [[-7.589,-3.979],[-2.182,.119],[3.461,6.241]]){
  f.block((a+b)/2,0,-.217,b-a,h,.115,0xe0b272)
  molding(front,-(a+b)/2,.187,b-a,1.155)
 }
 f.block(-3.087,2.576,-.227,1.861,h-2.574,.107,0xe5b878)
 f.block(1.729,2.739,-.217,3.473,h-2.734,.132,0xe5b878)
 f.block(1.728,-.107,-.259,3.501,1.331,.333,wood,M.oak)
 f.block(1.734,1.191,-.307,3.495,.068,.454,0x45281a,M.enamel)
 g.panel(1.759,1.251,-.085,3.537,1.459,0xdecea2)
 for(const x of [.103,1.261,2.393,3.468]){
  f.block(x,1.231,-.17,.081,1.541,.209,wood,M.oakZ)
 }
 for(let i=0;i<4;i++){
  const x=1.69+.243*i
  f.lathe(x,-.41,[[.044,1.251],[.078,1.454],[.066,1.511],[.041,1.522],[.037,1.618],[0,1.636]],i%2?0xeece72:0xae3026,12,M.enamel)
 }
 for(const x of [-3.974,-3.711,-2.445,-2.186])f.block(x,0,-.227,.074,2.615,.202,wood,M.oak)
 for(const y of [.016,1.008,2.204,2.537])f.block(-3.077,y,-.216,1.814,.085,.212,wood,M.oak)
 g.panel(-3.097,.033,-.202,1.752,2.526,0xe7d7b3)
 f.block(-3.492,.934,-.347,.669,.046,.074,gold,M.chrome)
 redExit(front,art,3.093,2.633,.184)
 // Sloped counter with two ordering screens, a shelf for menus and a
 // miniature good luck cat next to the cash drawer.
 const host=B.frame(-1.079,-2.461,0,1)
 longBar(host,0,0,1.93,{n:0,h:1.064,rail:false})
 terminal(host,.392,1.067,-.043)
 for(let i=0;i<6;i++)host.block(-.487,1.071+i*.009,.091,.349,.008,.241,i%2?0xfff8dc:ruby)
 type(art,'PLEASE WAIT TO BE SEATED',mark,'bold 40px Georgia',378,61,'#9b2022')(host,.03,.581,.289,1.227,.196)
 const cat=K.B.frame(-1.241,-3.166,-.161,.986)
 cat.lathe(0,0,[[.07,1.063],[.081,1.142],[.062,1.202],[.079,1.241],[.058,1.299],[0,1.31]],0xffe8b7,12,M.enamel)
 cat.block(0,1.187,0,.14,.016,.14,ruby)
 for(let s of [-1,1]){
  cat.block(s*.048,1.287,0,.039,.046,.034,cream)
  cat.panel(s*.034,1.246,.074,.015,.013,trim)
 }
 cat.block(.096,1.108,0,.034,.118,.04,cream)
 cat.block(.096,1.209,0,.039,.058,.044,gold)
}


function diningRoom(v){
 const h=3.255
 const K=fitout(v.group,[...main,h],{probe:[-1.916,1.318,-4.771],sheet:1536,windows:[.317,.026,0,0],warm:0xffdcc0,exposure:1.1})
 const {f,B,art}=K
 ceiling(K,main,h,false,v.plan.flight)
 frontWall(K,h)
 const {x,d,run}=v.plan.flight
 // Enclose the flight all the way up to the upper floor. A return
 // at the landing keeps the exposed wall out of view when descending.
 const top=d+run
 const stairwall=B.frame(-5.824,-top,0,1)
 f.block(x,.005,-11.845,1.792,4.619,1.757,0x994533,M.bead)
 f.block(-5.762,0,-(top+d)/2,.159,4.607,run+.215,0xcf854d)
 f.block(-6.636,h+.009,-2.641,1.82,1.713,1.204,0xe8a358)
 f.block(-5.698,h,-7.301,.248,1.69,8.326,0xe8a358)
 f.block(-7.54,h,-6.277,.16,1.688,11.739,0xd7a569)
 f.block(-6.551,h,-11.098,1.851,1.603,.329,0xddad65)
 staircase(K,v.plan.flight,{color:0x80432f,solid:-1,wall:0xce8d52,iron:0x563124,cap:0xb04d24})
 const p=printRoom(art)
 for(let i=0;i<4;i++)framed(stairwall,1.243+i*1.782,4.594-.987*i,0,.91,1.132,p(20+i))
 const right=B.frame(6.052,0,0,1),left=B.frame(-5.611,0,0,-1)
 for(let i=0;i<5;i++){
  const b=1.317+i*2.446
  framed(right,-b,1.378,0,1.024,1.311,p(i),0x4b221f)
 }
 for(let i=0;i<3;i++){
  const b=5.143+i*1.951
  framed(left,b,1.119,0,.973,1.462,p(11+i))
 }
 const sign=type(art,'UPSTAIRS    •    BAR & KARAOKE','#ffdfaa','700',462,47,'#841a17')
 f.block(-5.717,2.319,-3.071,2.572,.298,.068,wood,M.oak)
 sign(f,-5.717,2.337,-3.029,2.536,.259)
 const back=B.frame(-5.717,-3.114,-1,0)
 type(art,'DINING ROOM    •    EXIT','#ffdfaa','700',462,47,'#841a17')(back,0,2.337,0,2.536,.259)
 for(let j=0;j<3;j++)banquette(K,-3.941,5.761+j*2.227,false,j!==1?2:0)
 for(let j=0;j<4;j++)banquette(K,4.807,3.729+j*2.021,false,j%2?0:1)
 for(let j=0;j<2;j++)roundTable(K,.124,5.564+j*3.417,.794,[],true)
 for(const a of [[-3.902,5.845],[.137,5.579],[.148,8.965],[4.743,7.713],[-3.993,10.205],[-2.928,1.632]])lampions(K,a[0],-a[1],2.595,h)
 for(let i=0;i<7;i++)f.block((i-3)*.255+.156,0,-11.727,.24,2.231,.021,i%2?0x832022:0x962425,M.felt)
 f.block(.121,2.23,-11.767,1.973,.34,.345,wood,M.oak)
 type(art,'K I T C H E N',mark,'700',234,62)(f,.126,2.328,-11.585,1.078,.179)
 flatDoor(f,-4.479,-12.629,1.128)
 redExit(f,art,-4.479,2.278,-12.61)
 longBar(f,3.946,-12.101,4.339,{n:0,h:.975,rail:false})
 for(let j=0;j<7;j++){
  const a=2.786+.379*j
  for(let i=0;i<7+j;i++)f.lathe(a,-12.117,[[.098,.974+i*.012],[.119,.993+i*.012],[0,.993+i*.012]],0xfff4de,13,M.enamel)
 }
 const tv=screens(v,[telly(f,-2.848,2.227,-12.727,1.471),telly(f,3.671,2.308,-12.743,1.644)])
 K.finishUp('The Hong Kong · first floor')
 return {...K,tv}
}


function upstairsRoom(v){
 const h=3.661
 const K=fitout(v.group,[...main,h],{sheet:1536,probe:[.373,1.477,-4.197],exposure:.852,warm:0xffd2ae,windows:[.102,0,.061,0]})
 const {B,G,f,art}=K
 ceiling(K,main,h,true,v.plan.flight)
 f.block(-.697,-.187,-.317,13.848,h+.288,.092,0xaf643e)
 for(const a of [-4.762,-1.286,1.922]){
  const front=B.frame(a,-.373,-1,0)
  front.block(0,0,.041,1.314,2.837,.164,trim)
  front.panel(0,.212,.131,1.133,2.432,0xffd097,M.lit)
  front.block(0,1.325,.143,1.112,.061,.079,trim)
  for(let i=0;i<28;i++)front.block(0,.274+i*.083,.197,1.267,.077,.084,0xcda782,M.oak)
 }
 const rail=B.frame(-5.663,-10.908,0,-1)
 // Guard on the open stair and a low landing rail. Keep eye level open
 // all the way to the front so the signage is visible on the way up.
 for(let k=0;k<29;k++){
  const a=-k*.268
  rail.block(a,-.078,0,.044,1.006,.053,trim,M.oak)
 }
 rail.block(-3.821,.944,.009,7.692,.091,.106,wood,M.oak)
 rail.block(-3.79,.051,.009,7.642,.091,.076,wood,M.oak)
 f.block(-6.694,-.203,-3.15,1.75,1.739,.144,wood,M.bead)
 // A little raised performance corner with wall art and a folding stand.
 const stage=B.frame(4.799,-.431,-1,0)
 stage.block(0,0,1.918,2.731,.237,3.917,0x452838,M.felt)
 stage.block(0,.204,3.882,2.741,.037,.104,gold,M.chrome)
 stage.block(0,.237,.038,2.684,3.29,.089,0x2f2145,M.felt)
 const star=art.plate('Karaoke curtain',512,374,(c,w,h)=>{
  const random=dice(161)
  for(let i=0;i<512;i++){
   const r=Math.round(92+38*sin(i*.194)+26*cos(i*.337))
   rect(c,i,0,1,h,'rgb('+r+',18,'+Math.floor(r*.471)+')')
  }
  for(let i=0;i<401;i++){
   const x=random()*w,y=random()*h
   c.fillStyle=i%4?'#faffdd6f':'#ffde8d'
   c.beginPath();c.arc(x,y,random()*3.3,0,PI*2);c.fill()
  }
  ink(c,'THE KONG',256,171,81,438,'#ffdf98','bold 86px Georgia')
  ink(c,'★    H A R V A R D   S Q U A R E    ★',256,232,24,418,'#fffad3')
 })
 star(stage,0,.832,.122,2.587,1.866)
 type(art,'KARAOKE','#ff628a','bold',457,86,'#21091e')(stage,0,2.857,.117,1.691,.391)
 for(const x of [-1.167,1.167]){
  stage.block(x,.264,2.047,.373,.698,.446,black)
  for(let j=0;j<2;j++)stage.panel(x,.315+j*.343,2.276,.29,.263,0x323138,M.bead)
  for(let j=0;j<10;j++)stage.block(x,.339+j*.281,.134,.053,.093,.069,j%2?0xff4c6c:0xff9243,M.bulb)
 }
 K.lamp(4.693,2.95,1.962,1.984)
 f.lathe(5.457,-3.187,[[.178,.233],[.151,.268],[.024,.29],[.017,1.208]],black,8)
 f.block(5.457,1.188,-3.187,.501,.304,.021,0x141a26)
 const tv=screens(v,[telly(f,-1.594,2.658,-12.436,1.73),telly(f,3.934,2.658,-12.436,1.73)])
 longBar(f,.985,-11.497,7.155,{stone:true,top:0x846961,n:8,handles:0,turned:true})
 f.block(.986,.038,-12.532,7.132,.994,.473,trim,M.bead)
 f.block(.986,1.032,-12.494,7.232,.069,.64,0xb6aba1,M.steel)
 // The bottle displays use inset lit panels behind the glass shelves.
 for(let i=0;i<4;i++){
  const a=-1.693+1.756*i
  f.block(a,1.053,-12.699,1.666,1.127,.073,0xfbdb9b,M.lit)
  for(let j=0;j<2;j++){
   f.block(a,1.085+.505*j,-12.477,1.666,.032,.391,0x252226,M.steel)
   for(let k=0;k<9;k++)liquor(f,a+.173*(k-4),1.117+.505*j,-12.454,1441+i*18+j*9+k)
  }
 }
 for(const x of [-1.89,-.836,3.294])pint(f,x,1.068,-11.29)
 for(let j=0;j<3;j++)banquette(K,5.034,5.867+j*1.994,true,+!j)
 for(const a of [-3.163,0])banquette(K,a,1.414,true)
 const barMirror=G.frame(6.072,0,0,1)
 for(let i=0;i<3;i++)barMirror.panel(-5.883-2.104*i,1.327,.013,1.758,1.429,0x635d4a)
 roundTable(K,-3.253,5.723,.61,[1])
 roundTable(K,-3.157,8.493,.629)
 roundTable(K,.831,7.328,.722,[],true)
 for(const a of [-5.779,-3.431]){
  f.block(a,0,-3.54,.107,h,.146,0x745038,M.steel)
 }
 // Strands of small colored bulbs loop between bar, columns and booths.
 for(let i=0;i<3;i++){
  const z=-3.528-3.594*i
  for(let j=0;j<43;j++){
   const a=j*.261-5.741
   const height=k=>3.089-.257*abs(sin(PI*(k+.334)/9.69))
   f.beam([a,height(j),z],[a+.263,height(j+1),z],.008,trim,4)
   f.block(a,height(j)-.066,z,.029,.054,.025,black)
   f.lathe(a,z,[[.008,height(j)-.117],[.035,height(j)-.092],[.014,height(j)-.044]], [0xff3857,0x3ac665,0xf89919,0x807afa][j%4],6,M.bulb)
  }
 }
 for(const [x,z]of [[-3.154,-5.79],[-3.112,-8.571],[.832,-7.236],[3.487,-11.141],[-1.831,-11.14]])lampions(K,x,z,2.685,h,.204)
 painted(K)(f,-4.212,1.092,-12.752,2.707,1.716)
 flatDoor(f,-6.579,-12.571,1.127,0x543d30)
 redExit(f,art,-6.561,2.518,-12.509)
 K.finishUp('Massachusetts Avenue · upstairs lounge')
 return {...K,tv}
}


export function kongRoom(v){
 const high=upperStory(v)
 const baseGroup=new T.Group()
 v.group.add(baseGroup)
 const lower=Object.create(v)
 Object.assign(lower,{group:baseGroup})
 const first=diningRoom(lower),second=upstairsRoom(high)
 const guests=[
  patron(lower,183,-.41,2.598,1.566,{name:'Vin',standing:true,build:1.057,hair:0x201b18,coat:0x361a25,pants:0x232429,style:'tee',uniform:'HONG KONG',skin:0xcb8863}),
  patron(high,821,.487,12.191,PI,{standing:true,size:.968,hair:0x261d13,coat:0x381823,skin:0xc67c52,bun:true,long:true,uniform:'HONG KONG',style:'tee'}),
  patron(lower,912,4.416,7.15,0,{coat:0x305236,style:'hood',hair:0x211511,cap:0x942224}),
  patron(lower,771,4.528,8.321,PI,{coat:0x63569b,style:'denim',skin:0x996553,hair:0x17191b,fringe:true,long:true}),
  patron(lower,988,-3.911,5.192,0,{style:'hood',coat:0x3c5984,cap:0x1a253d,skin:0xb57252}),
  patron(lower,445,.126,8.011,0,{style:'tee',coat:0x7b322b,long:true,bun:true}),
  patron(high,251,5.029,5.302,0,{style:'hood',coat:0x3b2724,beard:3}),
  patron(high,810,5.042,6.463,PI,{style:'tee',coat:0x405385,fringe:true,hair:0x1d1715}),
  patron(high,132,-2.728,7.826,2.464,{style:'denim',coat:0x9c3824,beard:12,cap:0x188054}),
  patron(high,508,-3.144,9.269,0,{style:'hood',coat:0x232739,long:true,fringe:true,hair:0x181514}),
  patron(high,894,.831,6.414,0,{style:'denim',coat:0x245977,cap:0x272535}),
  patron(high,738,1.697,7.064,-1.249,{style:'hood',coat:0x704855,skin:0xce875c,bun:true})
 ]
 const song={venue:'Hong Kong',area:'Harvard Square',tracks:loungeBook,spot:[4.41,.249,2.381],turn:.188,
  eye:[3.984,1.4,5.338],target:[4.418,1.364,2.361],tag:'kong_song'}
 return {
  enter(){v.say(nightMix.value>.62?'kong_night':'kong_hi')},
  step(dt,t,d){
   if(!v.current&&d>23)return
   const up=v.current&&v.g.onFoot?.level
   if(!up)first.tv.step(dt,t,d)
   if(up||t<.111)second.tv.step(dt,t,d)
   const talking=v.g.dialogue?.active?.startsWith('kong_')
   for(let i=0;i<guests.length;i++){
    const above=i===1||i>=6
    if((above&&!up||!above&&up)&&t>.146)continue
    guests[i].step(dt,t,i<2&&v.current,i<2?!!talking:sin(t*2.43+i*3.602)>.5)
   }
  },
  capture(renderer){
   if(!v.current||!v.g.onFoot?.level||v.plan.local(v.g.onFoot.x,v.g.onFoot.z).a< -5.92)first.capture(renderer)
   if(v.current&&(v.g.onFoot?.level||v.plan.local(v.g.onFoot.x,v.g.onFoot.z).a< -5.92))second.capture(renderer)
  },
  dispose(){first.dispose();second.dispose()},
  action(id){
   if(id==='order')return dinner(lower)
   if(id==='fortune')return fortune(lower)
   if(id==='bowl'||id==='bar')return punch(high,id==='bar')
   if(id==='karaoke')return stageAct(high,song)
   if(id==='window'){
    v.say('kong_window')
    return actionBar(v,[['Order food',()=>v.walk('order')],['Go upstairs',()=>v.walk('booth')],['Stand up',v.done]],
     {pose:focus(v,[1.574,1.563,.731],[-.726,1.913,-6.508],84)})
   }
   return actionBar(v,[['Mix punch',()=>v.walk('bar')],['Karaoke',()=>v.walk('karaoke')],['Stand up',v.done]],
    {pose:focus(high,[-1.294,1.243,1.107],[1.036,1.427,10.382],73)})
  }
 }
}
