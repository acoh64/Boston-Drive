import {stonework} from '../stonework.js'
import {shrub,bench} from '../publicWorks.js'
import {dice} from '../architectural.js'
import {ink,rect} from '../panels.js'
import {upper,oriel,windowUnit,balustrade,cornice,fanlight,gilded,insetFrame,pediment} from './elevations.js'
import {meeting} from './meetingHouse.js'

const {cos,sin,round,max,abs,min,PI}=Math
const metal=0x232625,dark=0x1a1f1c,blue=0x25303c,wood=0x694532,oak=0x915b36
const rock=0xb7b0a7,brown=0x684632,granite=0x9a9189,plaster=0xe1d7be,lime=0xd6c5aa
const ivory=0xede5d6,slate=0x424946,brass=0xdab56d,green=0x18372c,brick=0x9d523b
const palette=[0x98513b,0xaa644b,0x8b4632,0x92513b,0xa2543c,0xac5842,0x884834]
function plantBox(ctx,x,y,d,w,color=metal){
 const {outside:o,micro}=ctx,n=round(w/.237)
 o.block(x,y,d,w,.231,.366,color)
 o.block(x,y+.229,d,w+.083,.053,.431,color)
 for(let i=0;i<n;i++){
  const a=x+w*((i+.5)/n-.5)
  shrub(micro,o,a,y+.239,d,.366,.199+.069*sin(x+.773*i),i%2?0x47612e:0x4a6837,i,4)
  if(i%3!==1)o.lathe(a,d+.104,[[.025,y+.374],[.065,y+.48],[0,y+.53]],i%3?0xebccc1:0xe1dbb3,5)
 }
}
function star(B,f,x,y,d,r,c){
 for(let i=0;i<10;i++){
  const at=j=>f.p(x+sin(j*PI/5)*r*(j%2?.443:1),y+cos(j*PI/5)*r*(j%2?.443:1),d)
  B.poly([at(i),at(i+1),f.p(x,y,d+.046)],c,0,null,i%2?.67:1)
 }
}
function ironLanding(f,x,y,d,w,h=.883,depth=.828){
 f.block(x,y-.093,d+.04,w,.083,.232,metal)
 for(let i=0;i<round(w/.12);i++)f.block(x-w/2+.061+i*.12,y-.064,d+.5*depth,.031,.026,depth,metal)
 for(const D of [d+depth,d+.112])f.block(x,y-.049,D,w,.048,.056,metal)
 balustrade(f,x,y,d+depth,w,h,metal)
 for(const side of [-1,1]){
  const a=x+w*.499*side
  f.beam([a,y,d],[a,y,d+depth],.031,metal,4)
  f.beam([a,y,d],[a,y+h,d],.022,metal,4)
  f.beam([a,y+h,d],[a,y+h,d+depth],.021,metal,4)
  for(let k=1;k<5;k++)f.block(a,y,d+k*depth/5,.021,h,.028,metal)
  f.beam([a-side*.089,y-.524,d],[a-side*.089,y,d+depth],.026,metal,4)
 }
}
function books(ctx,q,atrium,wall){
 const {f,B,glass,r,outside,micro,detail,signs}=ctx,{block,panel,beam}=f,w=q.width
 atrium(ctx,q)
 const col=0xb3c5ca
 const {curve}=stonework(B)
 const axes=[-.464,1.722]
 // Cut through to the garden level and through the separate upper stair.
 for(let k=0;k<2;k++){
  const h=k?2.434:0
  const Y=k?2.888:.383,H=k?2.097:1.534
  let a=-1.649
  for(const x of [...axes,3.978]){
   const b=x-.619
   block((b+a)/2,h,.026,b-a,k?3.132:2.594,.327,k?brick:rock,k?2:4)
   a=x+.619
   if(x>3)continue
   wall(ctx,x,Y,.031,1.193,H,k?3:2,k?4:2,ivory,.039)
   block(x,Y-.121,.127,1.403,.109,.252,k?slate:granite)
   if(k){
    block(x,Y+H,.136,1.427,.238,.274,slate)
    plantBox(ctx,x,Y-.046,.355,1.336)
    star(B,f,x,5.459,.255,.162,wood)
   }else plantBox(ctx,x,.179,.449,1.462)
  }
  block(.936,h-.089,.043,5.097,k?.527:.497,.332,k?brick:rock,k?2:4)
  block(.936,Y+H,-.011,5.064,k?.741:.58,.374,k?brick:rock,k?2:4)
 }
 block(3.771,2.318,.071,.822,3.491,.196,brick,2)
 block(4.078,-.159,.062,.254,2.716,.376,rock,4)
 block(3.514,.049,-.225,1.011,2.183,.141,dark)
 panel(3.514,1.182,-.115,.739,.927,ivory,11)
 block(3.154,1.061,-.03,.071,.159,.106,brass)
 for(const s of [-1,1])block(3.514+s*.488,0,-.093,.103,2.215,.637,granite,4)
 block(3.535,2.153,.036,1.144,.221,.419,rock,4)
 // Gilded board with acorn end stops.
 block(1.108,2.313,.287,5.267,.487,.184,ivory)
 for(const y of [2.31,2.769])block(1.108,y,.382,5.292,.046,.083,ivory)
 for(const s of [-1,1]){
  const x=1.107+s*2.556
  beam([x,2.557,.223],[x,2.557,.391],.236,ivory,12)
  beam([x,2.547,.397],[x,2.547,.426],.067,brass,9)
 }
 gilded(ctx,f,'BEACON HILL BOOKS & CAFE',1.106,2.41,.401,4.854,.311,'#b68b3d','51px Georgia')
 // Stairs inside the white portal. Pots climb the right stringer.
 const X=-2.824
 for(const s of [-1,1]){
  block(X+s*1.136,-.123,-1.486,.196,5.714,3.259,ivory)
  block(X+s*1.132,-.147,.098,.24,5.836,.278,ivory)
  block(X+s*1.044,4.911,.15,.284,.491,.401,ivory)
  beam([X+s*1.018,.923,.127],[X+s*1.018,2.82,-2.879],.03,metal)
 }
 block(X,5.373,-.471,2.415,.362,1.76,ivory)
 cornice(f,X,5.716,.339,2.574,ivory,ivory,13)
 wall(ctx,X,3.107,.028,2.142,2.262,6,4,ivory,.041)
 block(X,2.987,.032,2.315,.143,.245,ivory)
 for(let j=0;j<=10;j++){
  const h=.172*j,d=.186-.274*j
  block(X,-.27,d,2.276,h+.416,.297,rock,4)
  if(j%2===1){
   outside.lathe(X+.725,d,[[.102,h+.127],[.151,h+.373],[.02,h+.395]],0xb27453,9)
   shrub(micro,outside,X+.729,h+.357,d,.443,.441,0x435932,j,6)
  }
 }
 block(X,1.711,-3.247,2.114,.234,1.271,rock)
 block(X,1.792,-3.792,1.135,2.413,.167,0x72241d)
 for(const s of [-1,1])block(X+s*.273,2.092,-3.654,.446,1.612,.139,0x5c211e)
 for(const s of [-1,1]){
  const x=X+1.104*s
  outside.block(x,.018,.618,.532,.614,.548,0x352e29)
  outside.block(x,.628,.619,.581,.072,.59,0x45382a)
  outside.beam([x,.592,.619],[x,2.143,.619],.043,oak,6)
  for(let i=0;i<3;i++)shrub(micro,outside,x,.667+i*.536,.616,.792-i*.113,.649-i*.087,0x415437,i)
 }
 // Stacked books on the hanging sign at the café end.
 beam([3.727,4.12,.131],[3.727,4.12,1.286],.022,metal)
 beam([3.727,4.479,.131],[3.727,4.12,.89],.018,metal)
 for(const d of [.49,1.199])beam([3.727,4.129,d],[3.727,3.714,d],.013,metal)
 const [blade]=insetFrame(B,f,3.727,1.321,3.727,.374)
 blade.block(0,2.778,0,1.004,.764,.139,metal)
 curve(blade,0,3.529,.076,.437,.079,metal,{depth:.163})
 for(const s of [-1,1]){
  const [b]=insetFrame(B,f,3.727+s*.086,.84+.476*s,3.727+s*.086,.84-.476*s)
  for(let i=0;i<4;i++){
   const a=-sin(i)*.045,y=2.894+i*.14,c=[0x38453f,0x615232,0x803533,0x4e6271][i]
   b.block(a,y,.01,.806-i*.043,.139,.103,c)
   b.panel(a,y+.031,.068,.721-i*.045,.067,plaster)
  }
  b.beam([0,3.553,.013],[0,3.553,.116],.154,0x909997,10)
 }
 r.block(1.163,2.212,-2.544,5.637,.237,5.517,oak)
 const shades=[0x82332d,0xbeae75,0x294a57,0x8b7454,0x5c706b,0xd9ac75,0x486389]
 const rand=dice(71)
 for(const x of [-.139,2.327]){
  r.block(x,2.427,-4.506,2.493,2.817,.335,col)
  for(let k=0;k<6;k++){
   const Y=2.472+k*.428
   r.block(x,Y,-4.266,2.451,.072,.479,col)
   for(let i=0;i<26;i++)detail.block(x+i*.086-1.061,Y+.06,-4.162,.079,.182+.175*rand(),.216,shades[round(rand()*6)])
  }
  r.block(x,1.046,-1.201,1.961,.078,.845,wood)
  r.beam([x,2.241,-1.264],[x,1.742,-1.264],.019,brass)
  r.lathe(x,-1.264,[[.06,1.949],[.132,1.841],[.027,1.764,0xffeac0,16]],ivory,8)
  r.block(x,4.913,-2.353,1.327,.047,.68,0xffe5ac,16)
 }
 upper(ctx,q,{start:5.634,top:12.79,levels:2,n:3,muntins:true,body:brick,frame:ivory,shade:slate,size:.424,sill:.136,lit:.623})
 ironLanding(outside,0,5.852,.216,w-.512,.906,1.152)
 ironLanding(outside,0,9.229,.216,w-.512,.906,1.152)
}

function sashes(ctx,q,o={}){
 const {f,B,outside}=ctx,{width:w,height:h}=q
 const {start=h-.047,top=h+6.163,body=palette[q.id%palette.length],tint=plaster,trim=ivory,grain=2,
   bays=max(2,round(w/2.568)),levels=max(1,round((top-start)/3.299)),shutters=0,landings=0,
   setback=.174,muntins=true,box=0,size=.464,skew=false}=o
 const pitch=w/bays,H=(top-start-.267)/levels
 f.block(0,start,setback-.37,w-.006,top-start,.741,body,grain)
 cornice(f,0,top,setback,w,tint,trim,o.dentils?max(4,round(w/.411)):0)
 if(o.widthOnly)return
 for(let i=0;i<levels;i++){
  for(let k=0;k<bays;k++){
   const t=i*H+start,x=(k+.5-bays*.5)*pitch
   const W=min(1.591,size*pitch),height=min(2.402,H*(i===levels-1&&levels>2?.543:.606))
   const y=t+H*.172
   windowUnit(f,x,y,setback+.027,W,height,tint,{frame:trim,muntins})
   if(skew){
    const a=W*.5
    B.poly([[-a-.09,.063],[a+.09,.063],[a+.216,.299],[-a-.216,.299]].map(([dx,h])=>f.p(x+dx,y+height+h,setback+.159)),rock)
   }
   if(shutters&&pitch>1.983){
    const SW=min(.451,(pitch-W)*.427)
    for(const side of [-1,1]){
     const a=x+side*(.5*W+SW*.5+.072)
     f.block(a,y-.032,setback+.067,SW,height+.054,.093,shutters,7)
     f.block(a,y+height*.492,setback+.126,SW,.063,.032,shutters)
    }
   }
   if(box&(1<<i))plantBox(ctx,x,y-.264,setback+.293,W+.174)
  }
  if(landings&(1<<i))ironLanding(outside,0,start+i*H+.391,setback,w-.266)
 }
}
function cape(ctx,q,{L=0,body=brick,frame=ivory,top=q.height+6.789,bay=false}={}){
 const {f,B}=ctx,d=1.361,D=-1.312
 const {width:w}=q
 sashes(ctx,q,{body,top,trim:frame,widthOnly:bay,skew:true,dentils:true,shutters:L?green:0})
 if(bay)oriel(ctx,0,q.height+.019,.184,min(w-.3,4.816),top-q.height,{proud:.878,levels:round((top-q.height)/3.287),sashes:2,body:0xcbc2ae,shade:frame,frame:metal,muntins:true,grain:5})
 const h=top+2.978
 for(let j=0;j<8;j++){
  const z=k=>.097+(D-.097)*(k/8)**1.37
  const p=(x,i)=>f.p(x,top+.311*(i+.034),z(i))
  B.poly([p(-w*.5,j),p(w*.5,j),p(w*.5,j+1),p(-w*.5,j+1)],0x525557,3,[0,0,w/2,0,w/2,.24,0,.24])
 }
 const m=max(1,round(w/3.776))
 for(let i=0;i<m;i++){
  const x=w*((i+.5)/m-.5)
  f.block(x,top+.222,-.831,1.443,1.946,1.452,frame,1)
  windowUnit(f,x,top+.508,-.067,.997,1.426,frame,{frame,muntins:true})
  pediment(B,f,x,top+2.227,.094,1.607,.41,rock)
 }
 for(const s of [-1,1]){
  const x=(w*.5-.36)*s
  B.poly([f.p(x,top,.101),f.p(x,top,-1.74),f.p(x,h,-1.74)],body,2)
 }
}
function redEnd(ctx,q,gable=false){
 const {f,B}=ctx,w=q.width,ht=13.283
 sashes(ctx,q,{levels:3,top:ht,bays:4,body:0x8f4836,tint:gable?0x773a2e:rock,trim:green,shutters:green})
 if(!gable)return
 const top=ht+3.278,b=w*.5
 B.poly([f.p(-b,ht-.17,.33),f.p(b,ht-.17,.33),f.p(0,top,.33)],brick,2,[0,0,w/2,0,w/4,1.732])
 for(const side of [-1,1]){
  windowUnit(f,side*1.056,ht+.208,.35,.787,1.123,rock,{frame:green,muntins:true})
  f.block(side*3.291,ht-.153,-.299,.898,1.909,1.184,brick,2)
  f.block(side*3.291,ht+1.729,-.273,1.036,.168,1.412,0x744030)
  f.beam([side*b,ht,.363],[0,top,.363],.126,0x744030,5)
 }
}
export function hillAbove(ctx,q){
 const {f,B,outside}=ctx,{width:w,axis:x,height:h,number:n,id}=q
 const basic=(top,body,o)=>sashes(ctx,q,{top,body,...o})
 const blank=(top,d=.163)=>{f.block(0,h-.058,d-.218,w,top-h+.05,.457,brick,2);cornice(f,0,top,d,w,granite,rock)}
 const orielHouse=(top,color=0xc2b49c,num=3,z=.244)=>{
  f.block(0,h-.024,z-.387,w,top-h,.781,brick,2)
  const count=n==='44'?1:max(1,round(w/5.637))
  for(let j=0;j<count;j++)oriel(ctx,w*((j+.5)/count-.5),h+.197,z,min(w/count-.193,5.26),top-h-.158,{levels:num,proud:1.044,sashes:2,body:color,shade:plaster,frame:metal,grain:5,muntins:true,brackets:false})
  cornice(f,0,top,z,w,rock,ivory,round(w/.33))
 }
 switch(id){
  case 59287:
   if(x< -250.261)basic(9.851,0x9a4d37,{skew:true,levels:2})
   else if(x< -220.11)basic(x< -232?15.012:14.561,x< -235?0x8c4231:0x9d513a,{landings:n==='77'?7:n==='79'?3:0,levels:3,box:n==='75'?1:0,dentils:true,trim:n==='77'?metal:ivory})
   else basic(x< -202.389?12.499:13.392,0x965543,{shutters:x> -202?metal:0,box:n==='69'?3:0,dentils:true})
   return
  case 59271:
   if(x< -156.101)basic(12.233,0x9c553f,{levels:2,shutters:dark,setback:-.176,dentils:true})
   else if(x< -145.361)basic(9.563,0xa95637,{shutters:green,levels:2})
   else if(x< -124.691)basic(11.442,0xa9563f,{skew:true,dentils:true})
   else if(x< -111.984)basic(8.368,0x9b503b,{levels:1,bays:3,box:1})
   else cape(ctx,q,{L:1,top:10.818})
   return
  case 59903:
   if(n==='29')redEnd(ctx,q,true)
   else if(n==='27')basic(7.64,brick,{shutters:green,levels:1})
   else {basic(10.315,brick,{shutters:green,levels:2});balustrade(f,0,10.324,.257,w,.898,green)}
   return
  case 59720:
   if(x> -17.14)basic(25.227,0x975138,{levels:6,skew:true,tint:rock,trim:ivory})
   else basic(x< -41.256?10.347:13.198,x< -23.893?0x9e5743:0x9a543b,{shutters:x> -40?metal:0,landings:x< -33.632?3:0})
   break
  case 59018:
   if(x> -217){meeting(ctx,q);return}
   if(x< -237.04)basic(18.097,0xa35f4a,{levels:4,trim:metal,skew:true,landings:x< -258?0:4})
   else basic(13.638,0xa05841,{levels:3,skew:true,box:1})
   break
  case 60857:
   if(x< -157.722)blank(5.081)
   else basic(11.347,brick,{landings:1,levels:2})
   break
  case 59626:
   if(n==='44')orielHouse(13.913)
   else if(n==='34')basic(12.312,0x954f33,{setback:-1.192,levels:2,shutters:green})
   else if(x< -133.996)basic(n==='52'?11.711:14.863,0x9e5138,{levels:n==='52'?2:3,trim:n==='52'?ivory:green})
   else{
    blank(4.599)
    sashes(ctx,q,{start:4.569,top:14.99,body:0x885039,trim:metal,setback:-3.579,skew:true})
   }
   break
  case 61185:
   basic(19.669,0x924532,{levels:5,skew:true,trim:dark})
   break
  case 60310:
   blank(4.341)
   basic(26.35,0xb77253,{levels:7,trim:green,setback:-6.248,skew:true})
   break
  case 60432:
   basic(31.753,0x935442,{levels:8,trim:ivory,skew:true,dentils:true})
   for(let j=0;j<=round(w/4.319);j++){
    const X=w*(j/round(w/4.319)-.5)
    f.block(X,-.158,.208,.486,4.642,.563,rock,5)
    f.block(X,3.884,.308,.572,.297,.661,plaster)
   }
   for(const Y of [4.502,8.162,27.981])cornice(f,0,Y,.273,w,rock,plaster)
   break
 }
}

function windowGallery(ctx,q,entry,door){
 const {detail:o,print}=ctx,w=q.width,r=dice(q.id*1093+Number.parseInt(q.number))
 const inked=(f,i)=>{
  const picture=print.plate('canvas'+i,191,155,(c,W,H)=>{
   const colors=['#cab69d','#b3c1bf','#cab4a2','#85a7af']
   rect(c,0,0,W,H,colors[i%4])
   c.fillStyle='#f8e3b4';c.beginPath();c.arc(116,43,19,0,PI*2);c.fill()
   const d=dice(718-i)
   rect(c,0,89,W,66,i%2?'#886952':'#344c5a')
   for(let j=0;j<24;j++){
    const x=d()*277-25,y=69+d()*18
    const color=['#666853','#475a5b','#615b48','#95815f'][j%4]
    rect(c,x,y,10+18*d(),99-y,color)
    if(j%4)c.fillStyle=color,c.beginPath(),c.moveTo(x-4,y),c.lineTo(x+6,y-31*d()),c.lineTo(x+21,y),c.fill()
   }
   for(let j=0;j<219;j++)rect(c,d()*218,96+d()*54,d()*22,1,d()>.44?'#e2c9b255':'#24253348')
   if(i%2===0){
    c.fillStyle='#f1e5d2';c.beginPath();c.moveTo(62,117);c.lineTo(96,62);c.lineTo(96,117);c.fill()
    rect(c,56,121,67,4,'#292124')
   }
  })
  const {x,y,z,a,b}=f
  o.block(x,y,z,a,b,.082,brass)
  o.block(x,y+.043,z+.052,a-.081,b-.086,.031,dark)
  picture(o,x,y+.095,z+.076,a-.183,b-.186)
 }
 const count=round(w/1.812)
 for(let j=0;j<count;j++){
  const x=w*((j+.5)/count-.5)
  if(abs(x-entry)<door*.5+.567)continue
  const y=(q.opt.sill||.513)+.139
  o.block(x,y-.113,-.612,1.142,.1,.427,wood)
  o.beam([x,y-1,-.621],[x,y+1.581,-.621],.039,wood,5)
  inked({x,y,z:-.422,a:1.268,b:.879+r()*.422},Math.floor(r()*8))
 }
}
function oldShop(ctx,q,entry,door){
 const {f,r,outside:o,detail:m,signs,print,B}=ctx,{width:w,number:n,name,frame:c}=q
 if(q.kind==='gallery'||q.kind==='antique')windowGallery(ctx,q,entry,door)
 if(q.opt.hall&&q.id!==59018){
  const span=w*.35
  for(let j=0;j<2;j++){
   const x=span*(j?1:-1)
   f.block(x,-.115,.133,span-.131,3.899,.439,brick,2)
   windowUnit(f,x,1.011,.404,span*.521,1.651,rock,{frame:ivory,muntins:true})
  }
  fanlight(B,f,entry,2.352,.259,min(1,w*.138),rock,{rib:metal,trim:granite,bays:6})
 }
 switch(name){
  case 'The Sevens':{
   // The gold letters sit on the glass. The fascia above stays dark.
   const mark=signs.plate('sevens-pane',264,209,(c,W,H)=>{
    c.strokeStyle='#dcc16b';c.lineWidth=4
    c.beginPath();c.ellipse(132,141,70,57,0,0,PI*2);c.stroke()
    c.save();c.translate(128,67);c.rotate(-.164)
    ink(c,'SEVENS',0,0,71,248,'#fadc7c','bold 72px Georgia');c.restore()
    ink(c,'77',132,131,51,118,'#a93329','bold 54px Georgia')
    ink(c,'ALE HOUSE',132,169,17,103,'#edce7e')
   })
   for(const s of [-1,1]){
    mark(f,1.612*s,1.503,.326,1.588,1.273)
    for(const a of [-.341,.341]){
     const x=s*1.612+a
     f.beam([x,1.159,.196],[x,1.159,.282],.187,ivory,14)
     f.beam([x,1.159,.282],[x,1.159,.286],.109,a<0?0x235236:0x8b2a31,12)
    }
   }
   const [b]=insetFrame(B,f,.418,.176,.418,1.573)
   b.block(0,3.107,0,1.364,.982,.132,dark)
   b.block(0,4.06,0,1.689,.065,.068,metal)
   for(const s of [-1,1]){
    const [blade]=insetFrame(B,f,.418+s*.079,.901+s*.657,.418+s*.079,.901-s*.657)
    mark(blade,0,3.136,.017,1.171,.918)
   }
   break
  }
  case 'Gary Drug Co.':{
   for(const x of [-4.636,-2.624,-.617,4.204]){
    r.block(x,.795,-.163,1.704,1.362,.3,0xede7db)
    r.block(x,1.668,.002,1.592,.332,.052,0xa9baae)
    for(let j=0;j<5;j++){
     const a=x+(j-2)*.269
     m.block(a,.898,-.008,.183,.143+(j%3)*.153,.134,j%2?0x66817a:0xd2a980)
    }
   }
   const sign=signs.plate('pharm',434,94,(c,W,H)=>{
    rect(c,0,0,W,H,'#e9dfb8');ink(c,'PRESCRIPTIONS',217,49,42,403,'#9d2b25','bold 44px Georgia')
   })
   sign(f,-2.621,1.593,.177,1.602,.341)
   break
  }
  case 'Toscano':
   for(let i=-4;i<=4;i++){
    const x=i*(w-.789)/9
    for(const s of [-1,1])o.beam([x-.591,2.807+.283*s,.221],[x+.591,2.807-.283*s,.221],.024,ivory,4)
   }
   break
  case 'The Paramount':
   bench(o,2.974,.892,1.652,ivory,ivory)
   break
  case 'Beacon Hill Hotel':
   for(const s of [-1,1])plantBox(ctx,s*4.114,.14,.589,1.669,0x3e3127)
   break
  case 'DeLuca’s Market':
   for(let j=0;j<3;j++){
    const X=.066+1.323*j
    for(let k=0;k<2;k++){
     const d=1.213-k*.581,Y=.649+k*.413
     o.block(X,.074,d,1.237,Y-.113,.568,wood)
     for(let i=0;i<4;i++)o.block(X,.129+(Y-.159)*i/4,d+.311,1.267,.103,.077,oak)
     for(let i=0;i<12;i++){
      const x=X+(i%5-2)*.223,z=d+Math.floor(i/5)*.176-.14
      o.lathe(x,z,[[.038,Y-.119],[.109,Y+.012],[.083,Y+.094],[.021,Y+.126]],[0xe7983a,0xa0b342,0xd24328,0x6c9238,0xf1c43e,0xbf4533][j+k*3],6)
     }
    }
   }
   break
  case 'Blackstone’s of Beacon Hill':
  case 'E.R. Butler & Co.':
  case 'Charles Street Supply':{
   const gear=name==='Charles Street Supply'
   for(let j=0;j<2;j++){
    const X=(j?1:-1)*w*.276
    m.block(X,.804,-.347,1.43,.188,.621,wood)
    for(let i=0;i<5;i++){
     const x=X+.254*(i-2),t=[0xb74a33,0x3d664d,0xd7c158,0x71777b,0x99484a][i]
     const y=.971+.381*(i%2)
     if(gear){
      m.lathe(x,-.389,[[.131,.979],[.134,y+.392],[.138,y+.429,rock],[.015,y+.431,metal]],t,9)
      const labels=['PAINT','TINT','STAIN','PAINT','DECK']
      gilded({signs:print},m,labels[i],x,y+.137,-.227,.183,.066,'#fff')
     }else{
      m.beam([x,2.221,-.33],[x,1.368,-.33],.023,brown,5)
      m.beam([x,y+.119,-.33],[x,y+.119,-.195],.146,i%2?brass:t,10)
      m.beam([x,y+.119,-.195],[x,y+.119,-.188],.116,name.startsWith('E.')?brass:metal,10)
     }
    }
   }
   if(gear){
    const q=signs.plate('supply',317,97,(c,W,H)=>{
     rect(c,0,0,W,H,'#b53624');ink(c,'Hardware',158,47,52,288,'#fff','bold italic 58px Georgia')
    })
    q(f,-2.336,2.201,.231,2.288,.693)
   }
   break
  }
 }
}

function cat(ctx,x,y,z,c,s){
 const {detail:f}=ctx,{lathe,p,beam,block}=f
 lathe(x,z,[[.124,y],[.161,y+.083],[.102,y+.199],[.083,y+.283]],c,10)
 lathe(x,z,[[.067,y+.234],[.135,y+.318],[.116,y+.411],[.061,y+.445],[0,y+.452]],c,10)
 for(const a of [-1,1]){
  beam([x+a*.076,y+.389,z],[x+a*.113,y+.508,z],.04,c,3)
  beam([x+a*.061,y+.057,z+.075],[x+a*.068,y+.231,z+.076],.045,ivory,6)
  block(x+a*.064,y,z+.113,.084,.051,.136,ivory)
  block(x+a*.048,y+.349,z+.126,.027,.015,.019,0xe7be51)
  block(x+a*.048,y+.349,z+.139,.009,.018,.008,dark)
  for(let j=0;j<3;j++)beam([x+a*.017,y+.312,z+.126],[x+a*.181,y+.277+.025*j,z+.156],.002,ivory,3)
 }
 block(x,y+.303,z+.126,.024,.018,.027,0xcc8877)
 const pt=i=>[x+s*(.128+.166*sin(i*PI/10)),y+.054+.159*(i/7)**2,z-.103+.236*i/7]
 for(let j=0;j<7;j++)beam(pt(j),pt(j+1),.031,c,6)
}
function bookstore(ctx,q){
 const {r}=ctx
 r.block(2.01,.612,-.464,4.168,.153,.669,wood)
 for(const [x,c,s] of [[1.204,0xc3854a,-1],[2.92,0x383639,1]])cat(ctx,x,.77,-.252,c,s)
 r.block(1.264,1.81,-.791,.187,1.189,.169,oak)
 r.block(1.262,1.821,-.555,1.274,.094,.751,plaster)
 cat(ctx,1.309,1.919,-.482,0x77756a,1)
}
export function lowerHill(ctx,q,entry,door){
 if(q.hill===2)northShops(ctx,q,entry)
 else hillAbove(ctx,q)
 oldShop(ctx,q,entry,door)
 if(q.name==='A Sanctuary Cafe')bookstore(ctx,q)
}
export function hillLandmark(ctx,q,atrium,wall){
 if(q.opt.design==='pub-return'){
  const {f}=ctx
  f.block(0,2.811,.41,q.width-.12,.759,.287,q.bg)
  gilded(ctx,f,q.opt.sign,0,2.907,.599,q.width-.632,.552,q.number==='139'?'#ffdc86':'#e5cdab','bold 53px Arial')
  return true
 }
 if(q.opt.design==='hill-books'){books(ctx,q,atrium,wall);return true}
 return false
}

function northShops(ctx,q,entry){
 const {f,B,signs,detail,outside:o}=ctx
 const {name,width:w,id,number:n,axis:x,height:h}=q
 const {block,panel,beam}=f
 const r=dice(id*813+round(x))
 const masonry=palette[round(r()*6)]
 const group=(top,levels,extras)=>sashes(ctx,q,{top,levels,body:masonry,dentils:true,skew:true,...extras})
 switch(id){
  case 3461:
   group(16.126,4,{body:0x98533e,setback:.352,trim:metal,skew:false,dentils:false})
   block(0,3.019,.469,w+.023,.764,.348,0xbcac99,4)
   if(q.kind==='convenience'){
    signs.plate('Top Shelf',558,69,(c,W,H)=>{
     ink(c,'GROCERIES',66,36,15,119,'#332820')
     ink(c,'TOP SHELF',292,36,62,281,'#583829','bold 60px Georgia')
     ink(c,'FLOWERS',499,36,15,82,'#373029')
    })(f,0,3.084,.651,w*.972,.641)
   }else{
    signs.plate('Flowers & wine',496,53,(c,W,H)=>{
     ink(c,'LIQUOR',176,24,22,124,'#362421')
     ink(c,'WINE SHOP',421,27,24,111,'#fff5da')
    })(f,0,3.088,.661,w,.614)
    block(.355*w,3.013,.637,2.849,.766,.041,0x383132)
   }
   break
  case 59717:
   if(x< -140.269)group(10.42,2,{shutters:n==='133'?green:0,box:n==='123'?1:0})
   else if(x< -133.417||n==='119')cape(ctx,q,{top:13.788,bay:true,body:masonry})
   else if(n==='117')group(8.611,1)
   else group(n==='121'?11.216:12.646,n==='121'?2:3,{shutters:metal})
   break
  case 64997:
   group(11.797,2,{shutters:green,box:n==='113'?1:0})
   break
  case 59983:
   if(x< -65.49||x> -43)group(10.297,2,{trim:ivory,shutters:n==='107'?green:0})
   else group(13.156,3,{landings:n==='101'?7:0,box:n==='103'?1:0})
   break
  case 71288:
   group(16.231,4,{bays:1})
   break
  case 59287:
   group(12.434,2,{box:n==='91'?1:0,shutters:n==='91'||n==='89'?metal:0,body:0x9c583b})
   break
  case 3463:{
   const bays=round(w/3.191)
   upper(ctx,q,{start:4.131,top:14.035,levels:3,n:bays,body:0x8f5149,shade:0x694442,frame:metal,lit:.71,sashes:2,depth:.31,size:.718,cap:0x81594e})
   for(let j=0;j<=bays;j++)block(w*(j/bays-.5),4.084,.31,.318,9.656,.373,0x7b463f,2)
   if(q.kind==='hotel')for(const a of [-6.15,1.73,6.051])block(a,0,.349,.46,4.003,.473,0x80716a,5)
   for(const y of [4.284,13.837])cornice(f,0,y,.21,w,0x755244,0x7a5850)
   for(const s of [-1,1])block((w/2-.168)*s,.017,.292,.436,4.128,.743,granite,5)
   if(n==='170'&&q.kind==='hotel'){
    block(entry,3.872,2.179,5.367,.26,4.196,0x3c3230)
    for(let i=0;i<11;i++)block(entry+(i-5)*.499,3.849,2.192,.039,.312,4.27,brass)
    block(entry,3.766,4.299,5.491,.489,.119,metal)
    gilded(ctx,f,'T H E    W H I T N E Y',entry,3.855,4.377,3.589,.278,'#eccd8a','bold 46px Georgia')
    for(const s of [-1,1])beam([entry+s*2.451,5.442,.349],[entry+s*2.451,4.078,3.792],.036,metal,6)
   }
   break
  }
  case 59268:{
   const center=x< -139.183
   group(center?17.289:13.817,center?4:3,{body:center?0xa45840:0x87432f,trim:metal,size:.547})
   for(const y of [3.988,7.374,13.741])cornice(f,0,y,.184,w,granite,plaster)
   for(const s of [-1,1])block((w/2-.132)*s,0,.16,.301,4.098,.597,rock,5)
   break
  }
  case 59830:{
   const high=x< -80.61?20.29:x> -66.633&&x< -43.112?19.397:14.893
   group(high,round((high-h)/3.194),{shutters:n==='110'||n==='124'?metal:0,landings:n==='118'?3:0})
   break
  }
  case 59018:
   group(18.102,4,{body:0xa5614a,trim:metal,landings:n==='100'?4:0})
   break
 }
 switch(name){
  case 'Sweets by Swedes':{
   beam([-3.149,4.003,.267],[-3.149,4.003,1.563],.023,metal,5)
   for(const z of [.563,1.238])beam([-3.149,4.007,z],[-3.149,3.697,z],.012,metal,5)
   block(-3.149,2.838,.914,.118,.894,.892,0xead5bc)
   const art=signs.plate('swedes',247,247,(c,W,H)=>{
    c.strokeStyle='#a54023';c.lineWidth=3;c.strokeRect(7,7,233,233)
    for(const [s,y,h]of [['Sweets',57,78],['B Y',128,33],['Swedes',186,69]])ink(c,s,123,y,h,212,'#9b4426','bold '+h+'px Georgia')
   })
   for(const s of [-1,1]){
    const [a]=insetFrame(B,f,-3.149+s*.063,.912+s*.446,-3.149+s*.063,.912-s*.446)
    art(a,0,2.841,.007,.884,.886)
   }
   break
  }
  case 'Beacon Hill Chocolates':
   for(let k=0;k<3;k++){
    const x=-2.08+k*.811,y=1.123+.06*k
    detail.block(x,.681,-.411,.752,y-.68,.371,0x953832)
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)detail.lathe(x+(i-1.5)*.151,-.504+j*.116,[[.066,y],[.059,y+.069],[.021,y+.091]],i%2?0x49271a:0xcc9b73,6)
   }
   break
  case 'Beacon Hill Barbershops':{
   for(let i=0;i<23;i++)o.lathe(2.678,.429,[[.074,1.703+i*.038],[.074,1.741+i*.038]],[0x36517a,ivory,0xbd332e,ivory][i%4],9)
   for(const y of [1.651,2.629])o.lathe(2.678,.429,[[.069,y-.068],[.091,y],[.051,y+.071],[0,y+.09]],brass,9)
   break
  }
  case 'Brick Street Bagels':{
   const {ring}=stonework(ctx.micro)
   for(const x of [1.49,2.248,3.125]){
    o.block(x,.656,-.541,.822,.24,.453,oak)
    o.beam([x,.768,-.541],[x,1.721,-.541],.021,metal,5)
    for(let j=0;j<6;j++)ring(o,x,.939+j*.114,-.311,.034,.064,[0xc28948,0xcc9554,0xb4824b][j%3],10)
   }
   break
  }
  case 'Charles Street Post Office':
   for(const x of [-7.24,-6.367]){
    o.block(x,.164,.906,.727,.862,.686,0x1c3660)
    o.beam([x-.363,1.049,.905],[x+.363,1.049,.905],.343,0x1c3660,14)
    o.block(x,.767,1.273,.438,.262,.027,ivory)
    o.block(x,1.11,1.246,.561,.089,.027,metal)
    for(const s of [-1,1])o.block(x+s*.269,-.013,.914,.078,.275,.548,0x1c3660)
   }
   break
 }
}

export function dunkin(signs,f,x,y,d,w,h){
 signs.plate('coffee-corner',623,124,(c,W,H)=>{
  c.lineJoin='round'
  ink(c,'DUNKIN',286,64,110,525,'#fc801e','bold 109px Arial')
  ink(c,'’',581,69,126,68,'#e32772','bold 122px Arial')
 })(f,x,y,d,w,h)
}
