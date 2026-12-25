import {ink,rect} from '../../panels.js'
import {word} from './fixtures.js'

const {PI,sin,cos}=Math
const metal=0x28262a,stone=0xe8ce9e,granite=0xcdac82,cream=0xe9e1d3
const both=[-1,1]
function base(kit,name,number){
 const q=kit.shop(name,number),{x,z,u,v,datum,width:w}=q
 return {f:kit.frame(q),t:kit.trim.frame(x,z,u,v,datum),w}
}
function neon(art,x,y,d,t,label,color,shape=1,w=1.014){
 const p=art.plate('Tube '+label,176,123,(c,W,H)=>{
  c.translate(W/2,H/2)
  c.shadowColor=color;c.shadowBlur=11
  c.lineCap='round'
  if(shape===1)c.rotate(-.187)
  for(const k of [0,1]){
   const pen=k?'#fff4de':color
   c.strokeStyle=pen;c.lineWidth=k?2.7:7
   c.beginPath()
   if(shape===1)c.ellipse(0,0,68,47,0,0,PI*2)
   if(shape===2)c.roundRect(-78,-37,156,74,11)
   if(shape===3){
    c.moveTo(-46,-5);c.lineTo(-12,-52);c.lineTo(38,-22)
    c.moveTo(-38,-13);c.lineTo(-33,-29);c.lineTo(-45,-42)
    c.moveTo(24,-9);c.lineTo(42,-41);c.lineTo(65,-42)
   }
   c.stroke()
   c.font='italic 900 51px Georgia';c.textAlign='center';c.textBaseline='middle'
   c.strokeText(label,0,shape===3?20:2,shape===2?134:121)
  }
 })
 p(t,x,y,d,w,w*.693)
}
function avenue(kit){
 const {art,B,light}=kit,{f,t,w}=base(kit,'The Avenue')
 const l=-w*.5,r=-l
 const A=(x,u)=>f.p(x,2.937+1.097*u,1.329-1.08*u)
 B.poly([A(l,0),A(r,0),A(r,1),A(l,1)],0x346fc6,32)
 f.block(0,2.62,1.284,w,.324,.122,0x356db7,32)
 for(const x of [l,r]){
  B.poly([f.p(x,2.62,.112),f.p(x,2.62,1.329),A(x,0),A(x,1)],0x2b60aa,32)
  f.block(x,2.584,.71,.048,.047,1.348,metal)
 }
 for(let i=0;i<=8;i++){
  const x=l+w*i/8
  t.beam([x,2.91,1.376],[x,4.066,.259],.019,metal)
  t.block(x,2.616,1.347,.031,.35,.026,metal)
 }
 for(const h of [2.596,2.934,4.02])t.block(0,h,h>3?.249:1.357,w,.049,.068,metal)
 t.block(0,2.587,.727,w,.041,1.258,0xffe7b2,16)
 f.block(0,2.969,1.012,3.432,.874,.742,metal)
 const sign=art.plate('Tavern blue',566,150,(c,w,h)=>{
  rect(c,0,0,w,h,'#161415')
  for(const i of [5,11]){c.strokeStyle='#b3a55b';c.lineWidth=3;c.strokeRect(i,i,w-i*2,h-i*2)}
  c.shadowBlur=8;c.shadowColor='#ffca52'
  for(const [i,ch] of [...'THEAVENUE'].entries())
   ink(c,ch,48+i*57+(i>2?17:0),82,91,56,['#ee971f','#bee0d6','#ffe692'][i%3],'900 116px Impact,Arial')
 })
 sign(f,0,2.988,1.395,3.38,.83)
 for(const [j,label,color,shape] of [
  [0,'Draught','#0068ff',1],[1,'OPEN','#ff2c48',2],[2,'Lager','#ff9537',1],[3,'Island','#00d6af',3],[4,'On Tap','#ff5b1c',1]
 ]){
  const x=(j-2)*(w-.298)/5
  neon(art,x,1.983,.286,t,label,color,shape,.908)
  if(j%2===0)light(t,x,2.479,.893,.502,j===2?0xffd396:0x94caff)
 }
 t.block(-.699,.012,.468,5.418,.794,.266,0x573123,2)
 t.block(-.699,.793,.465,5.477,.081,.346,0x918879,5)
 for(const x of [-1.878,.738]){
  t.lathe(x,.71,[[.06,.011],[.036,.081],[.031,.947],[.089,.994],[.092,1.216],[.061,1.256],[0,1.26]],0x3b3e3d,10)
  t.panel(x,1.027,.811,.138,.143,0x989d88)
 }
}

function pavement(kit){
 const {f,t,w}=base(kit,'Pavement Coffeehouse'),{art,light}=kit
 const pale=0xeee1cf
 f.block(0,2.899,.16,w,.76,.387,0x413539)
 word(art,'C O F F E E H O U S E',null,'#fff9f2','900 46px Arial',507,61)(t,.69,3.007,.37,4.749,.494)
 f.block(0,3.601,.149,w+.123,2.715,.452,pale,4)
 for(const h of [3.58,4.111,4.288,5.938,6.292]){
  f.block(0,h,.371,w+.275,h===6.292?.202:.105,.364,pale)
 }
 for(let i=-9;i<=9;i++){
  const x=i*.398
  t.block(x,3.697,.387,.361,.393,.07,0xddd0bc)
  t.block(x,3.789,.424,.207,.207,.059,pale)
  if(i%2===0)t.block(x,5.914,.53,.259,.364,.278,0xdfd0b8)
 }
 for(const k of both){
  t.block(k*(w/2-.126),-.15,.298,.349,6.264,.342,pale,4)
  for(const n of [-1,0,1])t.block(k*(w/2-.126)+n*.089,.22,.488,.037,3.167,.028,0xe1d0b4)
  t.block(k*(w/2-.126),3.533,.348,.43,.297,.447,pale)
 }
 t.block(.593,4.515,.543,5.414,1.146,.422,0x28242a)
 const sign=art.plate('Pavement',620,136,(c,w,h)=>{
  rect(c,0,0,w,h,'#24242d');rect(c,8,8,w-16,h-16,'#fffdf4')
  ink(c,'PAVEMENT',w/2,h*.552,96,w-53,'#24242d','900 103px Futura,Arial')
 })
 sign(f,.593,4.54,.765,5.361,1.094)
 for(const x of [2.189,-1.12])light(t,x,3.278,.711,.648)
}


// The shops sit on a one-storey projection in front of three floors of
// apartments. The glazed lobby separates the pizzeria from the salon.
function arcade(kit){
 const {face,art,light}=kit
 const {f,t,w}=face(59037,36,37,11.498)
 f.block(0,4.236,.018,w+.215,1.621,.749,stone,4)
 for(const y of [4.302,4.522,4.938,5.079,5.836]){
  const crown=y>5
  f.block(0,y,.35,w+.153,crown?.128:.066,crown?.547:.379,y===4.938?granite:stone)
 }
 const repeat=art.plate('Cut limestone',120,120,(c,W,H)=>{
  c.strokeStyle='#946937';c.lineWidth=4
  c.beginPath();c.moveTo(6,110);c.lineTo(6,49);c.lineTo(22,49)
  c.quadraticCurveTo(32,17,56,32);c.quadraticCurveTo(86,16,97,49)
  c.lineTo(113,49);c.lineTo(113,110);c.stroke()
  c.beginPath();c.moveTo(58,8);c.lineTo(72,20);c.lineTo(58,32);c.lineTo(44,20);c.closePath()
  c.fillStyle='#a97947';c.fill()
 })
 for(let n=0;n<44;n++)repeat(t,(n-21.5)*w/44,5.269,.401,w/44,.491)
 for(const a of [.11,4.13,8.806,11.19,16.292,w-.086]){
  const x=a-w*.5
  t.block(x,-.212,.354,.322,6.389,.343,stone,4)
  t.block(x,.127,.52,.204,3.934,.035,0xe0c79d)
  for(const y of [.032,.338,3.441,4.244,4.999,5.914])t.block(x,y,.348,.42,.111,.486,stone)
  t.block(x,6.121,.311,.397,.095,.476,granite)
  t.block(x,6.207,.311,.464,.095,.527,stone)
  t.block(x,6.302,.302,.255,.11,.368,stone)
  for(const s of both)t.beam([x+s*.171,6.131,.589],[x,6.339,.589],.041,stone,4)
  repeat(t,x,4.576,.536,.294,.341)
 }
 for(const [x,l] of [[-7.523,2.681],[-3.62,4.217]]){
  t.block(x,.121,.399,l,.6,.093,0x681326)
  for(const h of [.136,.699])t.block(x,h,.454,l-.04,.037,.061,0xcaadb0)
 }
 const {f:P,t:T,w:W}=base(kit,'Inbound Pizza & Restaurant')
 const wine=0x78223b,edge=0x541126
 const arc=(x,a)=>P.p(x,3.301+.747*sin(a),.394+1.089*cos(a))
 for(let j=0;j<11;j++){
  const l=(j/11-.5)*W,r=l+W/11
  for(let i=0;i<9;i++){
   const a=i*PI/18,b=(i+1)*PI/18
   kit.B.poly([arc(l,a),arc(r,a),arc(r,b),arc(l,b)],wine,0,null,i%2?.984:1)
  }
  if(j){
   for(let i=0;i<8;i++){
    const p=a=>[l,3.321+.738*sin(a),.404+1.082*cos(a)]
    T.beam(p(i*PI/16),p((i+1)*PI/16),.013,0x612238,4)
   }
  }
 }
 for(const x of [-W*.5,W*.5]){
  for(let i=0;i<8;i++)kit.B.poly([P.p(x,3.286,.387),arc(x,i*PI/16),arc(x,(i+1)*PI/16)],edge)
  T.block(x,2.542,.889,.048,.784,1.193,wine)
 }
 P.block(0,2.55,1.444,W+.048,.792,.095,wine)
 P.block(0,2.539,1.475,W+.038,.055,.084,edge)
 const lettering=art.plate('Inbound Pizza',988,94,(c,w,h)=>{
  const white='#fff5ed'
  ink(c,'INBOUND  PIZZA  &  RESTAURANT',w/2,39,64,w-18,white,'bold 64px Georgia')
  ink(c,'1 2 3 2',77,81,21,125,white,'italic bold 22px Georgia')
  ink(c,'Allston, Massachusetts',332,81,19,262,white,'bold 20px Georgia')
  ink(c,'Open Late',654,81,21,123,white,'bold 21px Georgia')
  ink(c,'We Deliver',880,80,23,182,white,'italic bold 26px Georgia')
 })
 lettering(P,0,2.571,1.504,W-.117,.744)
 for(const x of [-2.888,.064,2.842]){
  T.block(x,2.586,.836,1.244,.041,.141,0xffe7cd,16)
  light(P,x,2.389,.834,.413)
 }
 neon(art,-1.188,1.471,.298,T,'OPEN','#ff3821',2,1.165)
 const sticker=art.plate('Chicken and pizza',201,174,(c,w,h)=>{
  c.translate(w/2,h/2)
  c.fillStyle='#601629';c.beginPath();c.ellipse(0,0,98,77,0,0,2*PI);c.fill()
  for(const [r,col] of [[48,'#ffd08d'],[42,'#e3983c'],[39,'#ffdd6c']]){
   c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,2*PI);c.fill()
  }
  c.fillStyle='#b53a26'
  for(let n=0;n<7;n++){c.rotate(2*PI/7);c.beginPath();c.arc(27,0,6.8,0,2*PI);c.fill()}
  ink(c,'INBOUND',0,-58,22,118,'#fff9e9','bold 21px Georgia')
  ink(c,'PIZZA & CATERING',0,56,21,146,'#fff7da','bold 19px Georgia')
 })
 sticker(T,3.307,1.158,.161,1.313,1.162)
 neon(art,3.269,1.669,.276,t,'OPEN','#80c9ee',1,.882)
 neon(art,7.141,1.589,.296,t,'Nails','#e55a99',1,.849)
 apartments(kit,f,t,w)
}

function apartments({B},f,t,w){
 const brick=0xa0644c,lip=0x2c2929
 const z=-3.081
 f.block(0,4.874,z-1.051,w+.23,9.787,2.164,brick,2)
 for(const y of [8.21,11.246,14.368]){
  f.block(0,y,z+.057,w+.335,.129,.336,y>14?lip:granite)
  if(y>14)f.block(0,y+.106,z+.147,w+.544,.209,.497,lip)
 }
 for(let i=0;i<35;i++)t.block((i-17)*w/35,14.183,z+.146,.166,.217,.321,lip)
 function window(x,y,d,span=1.19){
  t.block(x,y,d,span+.139,1.988,.197,metal)
  t.panel(x,y+.073,d+.106,span,1.828,0xd6dada,8)
  t.block(x,y+1.045,d+.122,span,.061,.054,metal)
  t.block(x,y-.092,d+.064,span+.344,.137,.297,granite)
  const p=(h,s)=>t.p(x+s*(span*.5+(h?.318:.09)),y+1.969+.331*h,d+.127)
  B.poly([p(0,-1),p(0,1),p(1,1),p(1,-1)],granite)
  t.block(x,y+1.942,d+.137,.188,.398,.105,stone)
 }
 for(const x of [-5.726,5.726]){
  const p=(s,j,y)=>f.p(x+s*(j?1.081:2.168),y,z+(j?1.022:.074))
  for(const s of both){
   B.poly([p(s,0,4.764),p(s,1,4.764),p(s,1,14.623),p(s,0,14.623)],brick,2,[0,0,.557,0,.557,4.148,0,4.148])
   const edge=(a,y)=>f.p(x+s*(2.168-1.087*a+.043),y,z+.114+.948*a)
   for(let i=0;i<3;i++){
    const h=5.417+3.067*i
    B.poly([edge(.166,h),edge(.834,h),edge(.834,h+1.889),edge(.166,h+1.889)],0xd6dada,8)
   }
  }
  f.panel(x,4.764,z+1.026,2.18,9.856,brick,2)
  f.block(x,14.214,z+.589,2.444,.41,1.414,lip)
  B.poly([p(-1,0,14.614),p(-1,1,14.614),p(1,1,14.614),p(1,0,14.614)],lip)
  for(let n=0;n<3;n++)window(x,5.417+3.067*n,z+1.037,1.255)
 }
 for(let n=0;n<3;n++)for(const x of [-8.897,-2.579,-.862,.862,2.579,8.897])window(x,5.417+n*3.067,z+.052,1.059)
}


function corner(kit){
 const {art,light}=kit
 const {f,t,w}=base(kit,'7-Eleven')
 f.block(0,3.081,.157,w,1.23,.481,cream)
 for(const [h,c] of [[3.312,0x006454],[3.562,0xc94221],[3.839,0xfa8026]])f.block(0,h,.378,w,.216,.076,c,32)
 t.block(3.039,2.841,.477,1.637,1.652,.262,0x145744)
 const sign=art.plate('Seven',166,161,(c,w,h)=>{
  rect(c,6,7,w-12,h-14,'#ffffef',13)
  ink(c,'7',w/2,89,180,127,'#d4371c','900 182px Arial')
  rect(c,9,86,w-18,30,'#fffde7')
  ink(c,'ELEVEN',w/2,103,33,144,'#155a4c','900 34px Arial')
 })
 sign(t,3.039,2.859,.626,1.615,1.603)
 light(t,3.011,3.183,.706,.731)
}

function cantina(kit){
 const {art,light,B}=kit
 const {f:C,t:T,w:W}=base(kit,'Taco Bell Cantina',1222)
 const wall=0xbeb8ac
 C.block(0,3.127,.036,W+.16,1.459,.61,0xc2b7b0,4)
 C.block(0,4.06,.242,W+.205,.191,.762,cream)
 C.block(0,3.556,.666,W-.173,.093,.903,metal)
 for(const x of [-4.78,-2.142,.068,2.373,4.952]){
  T.beam([x,3.165,.351],[x,3.576,1.027],.046,metal)
  T.block(x,3.107,.339,.128,.496,.095,metal)
 }
 // The shallow oriel at the left is recessed behind the corner bay.
 // Line the stucco up with the existing parapet on each return wall.
 const {f:r,t:side,w:span}=kit.face(59590,38,39,11.108)
 const right=W/2
 C.block(0,4.328,-.272,W+.164,10.305,.731,wall,4)
 r.block(0,3.879,-.256,span,10.753,.68,wall,4)
 function lintel(f,a,y,d,n){
  const w=n*.951
  f.block(a,y,d,w+.267,2.07,.19,metal)
  for(let j=0;j<n;j++){
   const x=a+.951*(j+.5-n/2)
   f.panel(x,y+.049,d+.103,.881,1.926,0xc6caca,8)
   f.block(x,y+1.115,d+.129,.908,.062,.061,metal)
  }
  f.block(a,y-.126,d+.131,w+.603,.182,.311,cream,4)
  for(let i=0;i<=n;i++)f.block(a+w*(i/n-.5),y-.244,d+.114,.216,.139,.314,0xd3cbbb)
  const l=a-w/2-.341,b=a+w/2+.341
  const p=(x,h)=>f.p(x,y+2.049+h,d+.229)
  B.poly([p(l,0),p(b,0),p(a,.436)],cream)
  for(const x of [l,b])f.beam([x,y+2.082,d+.267],[a,y+2.487,d+.267],.054,cream,4)
 }
 for(const [f,t,w] of [[C,T,W],[r,side,span]]){
  for(const [y,h,d] of [[4.36,.144,.267],[10.665,.092,.211],[14.118,.194,.229],[14.491,.261,.364]]){
   f.block(0,y,.089,w+.199,h,d*2,cream,4)
  }
  for(const j of both)t.block(j*(w/2-.114),3.996,.136,.207,10.142,.238,wall)
  for(let i=0;i<3;i++){
   const h=4.841+3.172*i
   if(f===C){
    lintel(f,-3.346,h,.119,2)
    lintel(f,2.639,h,.119,3)
   }else{
    lintel(f,-1.753,h,.119,2)
    lintel(f,1.652,h,.119,2)
   }
  }
 }
 // White pointed surrounds on the storefront, a black metal shelf and
 // a square blade visible to traffic approaching from Harvard Avenue.
 for(let j=0;j<4;j++){
  const l=-right+W*j/4,h=l+W/4,m=(l+h)/2
  for(const s of both){
   const x=m+s*W/8
   T.block(x,-.13,.381,.114,3.432,.251,cream,4)
   const p=(a,b)=>T.p(a,b,.497)
   B.poly([p(m,3.054),p(m,3.299),p(x,3.299),p(x,2.293)],cream,4)
   T.beam([x,2.292,.517],[m,3.057,.517],.054,cream,4)
  }
 }
 r.block(0,-.144,.057,span,4.019,.219,0xb8ada0,4)
 for(const a of [-2.183,.061,2.304]){
  side.block(a,.491,.203,1.903,2.718,.19,cream,4)
  side.block(a,.582,.288,1.709,2.498,.147,metal)
  side.panel(a,.678,.383,1.531,2.293,0xb2bfc0,11)
  side.block(a,2.227,.398,1.576,.08,.052,metal)
 }
 const sign=art.plate('Bell',154,153,(c,w,h)=>{
  rect(c,0,0,w,h,'#1e2023',7)
  c.fillStyle='#fffcf9';c.translate(75,75);c.rotate(-.32)
  c.beginPath();c.arc(0,-17,35,PI,0);c.lineTo(43,4);c.lineTo(57,19);c.lineTo(-57,19);c.lineTo(-42,4);c.fill()
  c.beginPath();c.arc(0,23,12,0,2*PI);c.fill()
  c.beginPath();c.moveTo(-53,19);c.quadraticCurveTo(0,0,53,19);c.strokeStyle='#1e2023';c.lineWidth=5;c.stroke()
 })
 const x=2.118
 T.block(x,3.587,1.016,4.93,.743,.074,0x242329)
 word(art,'TACO',null,'#fcf4ed','900 83px Arial',251,94)(T,x-1.407,3.661,1.079,1.935,.566)
 word(art,'BELL',null,'#fcf4ed','900 83px Arial',251,94)(T,x+1.428,3.661,1.079,1.952,.566)
 sign(T,x,3.604,1.092,.871,.856)
 word(art,'c a n t i n a',null,'#272626','bold 44px Georgia',282,51)(T,x,3.22,.789,1.763,.343)
 for(const h of [3.441,4.123])T.block(right-.095,h,.782,.079,.066,1.464,metal)
 T.block(right-.095,3.211,1.157,.12,1.149,1.104,metal)
 for(const s of both){
  const pt=(j,h)=>T.p(right-.095+.067*s,h,1.157-.507*s*j)
  sign.face([pt(-1,3.331),pt(1,3.331),pt(1,4.326),pt(-1,4.326)])
 }
 for(const x of [-2.617,0,2.617])light(T,x,3.077,.643,.401)
}

export function harvardAvenue(kit){
 arcade(kit)
 avenue(kit)
 pavement(kit)
 corner(kit)
 cantina(kit)
}
