
import {frontage} from './frontage.js'
import {quincy} from './marketPlan.js'
import {northShops,southShops,arcades,alley,quay,streetEdge} from '../shops/marketRow.js'
import {stonework} from '../stonework.js'
import {fireEscape} from '../ironwork.js'
import {rect,ink} from '../panels.js'
import {bistro} from '../shops/showcases.js'
import {atTable} from '../shops/guests.js'
import {type} from './redSign.js'

const {cos,sin,PI,abs,max,min,round}=Math
const stone=0xc9c5b8,trim=0xadaea6,brick=0xa76248,brick2=0x985241,slate=0x59636a
const dark=0x29272a,white=0xf4f1dc,shade=0x666867,green=0x254f42,glass=0xc7cbcc
const iron=0x282933,cap=0x958779,shingle=0x646560,maroon=0x903e2e
const point=([d,x])=>[x,-d]
function side(V,s,i,k,out=false){
 const edge=out?streetEdge:quay
 const a=point(edge(s,i)),b=point(edge(s,k))
 const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz),dir=(out?-s:s)<0?1:-1
 return {...V.frame((a[0]+b[0])*.5,(a[1]+b[1])*.5,dx*dir/w,dz*dir/w),w}
}
function pane(f,x,y,z,w,h,mullion=green,sashes=false){
 f.panel(x,y,z,w+.177,h+.083,0x231f1c)
 f.panel(x,y+.061,z+.026,w,h-.042,glass,8)
 for(const k of [-1,1])f.panel(x+k*w*.5,y,z+.056,.087,h,mullion)
 f.block(x,y-.088,z+.054,w+.226,.103,.244,0x807565)
 if(sashes){
  f.panel(x,y,z+.072,.046,h,dark)
  for(const a of [.233,.501,.763])f.panel(x,y+a*h,z+.061,w,a===.501?.087:.034,dark)
 }
}
function hoist(f,x,y,z){
 pane(f,x,y,z,1.867,2.365,green)
 f.block(x,y-.076,z+.077,2.091,.142,.49,cap,4)
 f.block(x,y,z+.047,.076,2.402,.133,green)
 for(const s of [-1,1])f.block(x+s*.937,y,z+.342,.038,.947,.059,green)
 for(const h of [.466,.908])f.block(x,y+h,z+.329,1.973,.061,.064,green)
}
function steel(f,x,y,z=0){
 f.block(x,y,z+.107,1.879,.992,.153,shade)
 for(let j=0;j<8;j++)f.block(x,y+.119*j,z+.198,1.856,.053,.147,trim)
}
function dock(f,x,y,z,s,j){
 const col=s<0?maroon:green
 f.block(x,y-.384,z-.082,1.941,3.793,.255,col)
 f.block(x,y+.035,z+.052,1.024,2.528,.073,dark)
 f.block(x,y+.061,z+.086,.977,2.457,.073,col)
 f.block(x+.405,y+.86,z+.152,.047,.326,.06,0x999c94)
 if(j%4<1){
  f.block(x-.384,y+2.582,z+.094,.735,.532,.033,dark)
  for(let q=1;q<5;q++)f.block(x-.384,y+2.586+q*.111,z+.164,.721,.039,.111,0xd1c5a9)
 }
}
function posters(art,k){
 const names=['BOSTON','THE HALL','QUINCY','GO GREEN!','1776']
 const colors=['#d3a145','#932e27','#236287','#196c46','#254d79']
 return art.plate('market poster '+k,167,274,(c,w,h)=>{
  const paper=colors[k],pen=k%2?'#edddc9':'#fbf1d6'
  rect(c,0,0,w,h,paper)
  for(const a of [9,12]){c.strokeStyle=pen;c.strokeRect(a,a,w-2*a,h-2*a)}
  ink(c,k%2?'F A N E U I L':'B O S T O N',83,39,19,122,pen,'bold 19px Georgia')
  c.beginPath();c.arc(84,125,59,0,PI*2);c.fillStyle=pen;c.fill()
  rect(c,38,102,92,72,paper)
  rect(c,32,135,102,5,pen)
  for(let i=0;i<5;i++){
   rect(c,43+i*18,108,9,21,pen)
   rect(c,43+i*18,145,9,23,pen)
  }
  rect(c,77,79,14,29,paper)
  ink(c,names[k],83,213,26,128,pen,'bold 26px Georgia')
  ink(c,'M A R K E T P L A C E',83,242,11,121,pen,'bold')
 })
}
function back(V,s){
 const {B,art}=V
 const pass=arcades(s)
 const n=69
 for(let j=0;j<n;j++){
  const {f,w}=side(V,s,j*2/3,(j+1)*2/3,true)
  const i=(j+.5)*2/3
  const north=s<0,walk=pass.some(k=>abs(k-i)<.958)
  const balcony=north&&j>24&&j<33
  const mid=j%3===1,c=rose(j,s)
  f.block(0,3.317,-.181,w+.008,11.912,.346,c,2)
  f.block(0,14.972,.068,w+.017,.193,.323,brick2)
  f.block(0,15.185,.185,w+.02,.167,.521,shade)
  for(let level=0;level<3;level++){
   const y=4.198+[0,3.673,7.483][level]
   if(balcony&&j===26&&level===2||j===28&&north&&level===1)steel(f,0,y+.269)
   else if(north&&mid&&level===0&&j>=33)hoist(f,0,y-.315,.024)
   else pane(f,0,y,.028,mid&&north?1.377:1.162,level?1.93:2.237,balcony?iron:green,balcony)
  }
  if(j%6===0){
   f.beam([-1.016,-.083,.187],[-1.016,15.21,.187],.066,j%4?dark:0x999d9b,6)
   for(let k=0;k<5;k++)f.block(-1.016,.983+2.983*k,.124,.221,.097,.291,iron)
  }
  if(walk)continue
  if(north&&!mid){
   f.block(0,-.448,-.214,w,3.839,.437,c,2)
   f.block(0,.131,.043,1.639,.433,.157,0x2d2d2c)
   pane(f,0,.66,.021,1.608,2.446,iron)
   if(!balcony&&(j%7<4||j>57)){
    posters(art,j%5)(f,0,.817,.138,1.242,2.06)
   }
  }else{
   f.block(0,-.472,-.25,w,3.813,.473,north?brick:stone,north?2:4)
   dock(f,0,0,0,s,j)
   if(!north)f.block(0,3.303,.043,w+.028,.306,.432,stone,4)
  }
  if(!north&&j%16===9){
   f.block(0,2.666,.638,.11,1.367,1.001,stone)
   for(const q of [-1,1]){
    const [X,Y,Z]=f.p(q*.057,0,.64),[A,,D]=f.p(q*.057,0,.64-q)
    const r=B.frame(X,Z,A-X,D-Z,Y)
    type(art,'SOUTH','#1b233e','bold',127,39,'#fff8e6')(r,0,3.807,0,.981,.207)
    type(art,'MARKET','#1b233e','bold',127,32,'#fff8e6')(r,0,3.617,0,.981,.206)
    type(art,String((j/16|0)+1),'#be8638','bold 103px Georgia',112,112,'#fff8e6')(r,0,2.72,0,.981,.899)
   }
  }
 }
 if(s>0)return
 const q=(l,r)=>side(V,s,l,r,true).f
 fireEscape(B,q(16,21),-.976,0,[3.994,7.647,11.417],10.33,{down:true})
 fireEscape(B,q(19,23),0,0,[4.003,7.696,11.462],2.172)
 const f=q(17,22)
 f.block(-1.855,3.9,.492,.576,11.221,.659,shade)
 f.block(-1.855,15.021,-.045,.69,1.041,1.922,cap)
 for(let j=0;j<5;j++)f.block(-1.855,4.036+2.41*j,.514,.623,.093,.668,trim)
 f.block(-1.856,3.375,.564,.777,.627,.746,dark)
 f.block(-1.855,4.01,.936,1.067,.894,.394,0x939493)
 steel(f,-1.843,4.08,1.102)
}
function rose(j,s){
 return (s<0?[0xad674c,0x9d5540,0x9b533e,0x964d37,0xa75c45]:[0xa76851,0xa96c54,0xae7057,0xa46149,0xa96a53])[(j/9|0)%5]
}


function passage(V,s,i,idx){
 const {B,S,art}=V
 const [d,x]=quay(s,i),[,a]=streetEdge(s,i)
 const D=Math.abs(a-x),name=(s<0?'NORTH':'SOUTH')+'  MARKET'
 const w=quay(s,i+1)[0]-d
 const f=V.frame(x,-d,0,s).f
 f.block(0,3.16,-D*.5,alley*2+.236,.476,D+.077,stone,4)
 for(const k of [-1,1]){
  f.block(k*(alley+w)*.5,-.485,-D*.5,w-alley,3.921,D-.035,s<0?0x8a503e:0x894e39,2)
  const out=k===1?f:V.frame(a,-d,0,-s).f
  for(const q of [-1,1]){
   out.block(q*(w+alley)*.5,-.413,.023,w-alley,3.767,.356,k>0?stone:s>0?trim:rose(i,s),k>0||s>0?4:2)
   out.block(q*(w+alley)*.5,.611,.201,1.26,2.354,.158,dark)
   posters(art,(idx+(k+1)+(q+1)*2)%5)(out,q*(w+alley)*.5,.686,.293,1.151,2.208)
   out.block(q*(w+alley)*.5,.524,.141,1.374,.117,.426,cap)
  }
  out.block(0,3.036,.073,w*2,.667,.43,k===1?stone:slate,4)
  type(art,name,k===1?'#3a3231':'#ffcf89','bold 52px Georgia',469,63)(out,0,3.118,.306,w*1.437,.486)
  out.block(0,3.693,.133,w*2,.068,.592,cap)
  for(const p of [-1.51,1.51]){
   out.block(p,.018,-.26,.121,2.931,.07,dark)
   out.block(p,.066,.06,.222,.911,.226,iron)
  }
  // Keep an adult-sized walking lane on each side of the centre post.
  const X=k===1?x+s*.589:a-s*.434
  const t=S.ground(X,-d)
  t.lathe(0,0,[[.196,-.029],[.185,.081],[.101,.187],[.099,.937],[.076,1.011],[0,1.041]],dark,10)
  t.lathe(0,0,[[.105,.737],[.105,.796]],0xeac773,10)
  S.post(X,-d,.137)
 }
 for(let j=0;j<=6;j++){
  const z=-D*(j+.5)/7
  f.block(0,3.043,z,alley*2+.076,.127,.121,iron)
  f.block(0,3.004,z,1.214,.048,.193,0xffefc0,16)
 }
 for(const k of [-1,1]){
  const q=V.frame((x+a)*.5,-d-s*k*alley,s*k,0).f
  q.block(0,-.585,-.027,D-.214,3.736,.095,brick,2,.576)
  for(let j=0;j<5;j++){
   q.block(D*(j/5-.4),.94,.082,1.422,1.895,.072,dark)
   posters(art,(j+idx)%5)(q,D*(j/5-.4),.989,.128,1.319,1.77)
  }
 }
 S.surface([[x,-d-alley],[a,-d-alley],[a,-d+alley],[x,-d+alley]],0x9a7262,2,.041)
}
function arch(V,f,w){
 const {B}=V
 const y=6.138,r=1.111
 const p=(t,d)=>f.p(r*cos(t),y+r*sin(t),d)
 f.block(0,3.192,-.281,w+.003,4.907,.534,stone,5)
 f.block(0,4.176,.023,2*r+.196,1.978,.101,iron)
 f.panel(0,4.295,.092,2*r,1.854,glass,8)
 f.block(0,4.054,.1,2*r+.374,.122,.376,trim)
 f.block(0,y,.092,2*r+.187,.066,.168,shade)
 for(let j=0;j<10;j++){
  const a=PI*j/10,b=a+PI/10
  B.poly([f.p(0,y,.076),p(a,.076),p(b,.076)],glass,8,[.5,.068,.5+.5*cos(a),sin(a),.5+.5*cos(b),sin(b)])
 }
 stonework(B).curve(f,0,y,.151,r,.107,dark,{steps:10,depth:.081})
 stonework(B).curve(f,0,y,.222,r+.108,.191,stone,{steps:10,depth:.204,alt:trim})
 for(const k of [-1,1])f.block(k*(r+.217),4.129,.079,.213,2.006,.267,stone,4)
}
function sash(f,y,k,w,h){
 f.block(0,y,-.244,w+.018,h,.46,stone,4)
 f.block(0,y+.316,.067,w-.421,h-.582,.169,0x564c42)
 f.panel(0,y+.449,.159,w-.643,h-.839,glass,8)
 f.block(0,y+.262,.105,w-.257,.099,.414,trim)
 if(k%4===0)f.block(0,y+.451,.167,.059,h-.852,.101,dark)
}
function awnings(V,f,g,w,metal=0x9fa59e){
 const z=1.981,r=w*.5
 V.G.poly([g.p(-r,3.559,z),g.p(r,3.559,z),g.p(r,4.022,.056),g.p(-r,4.022,.056)],0xa6d8d6)
 f.block(0,3.508,z,w+.027,.14,.113,metal)
 f.block(0,3.969,.128,w+.008,.159,.219,shade)
 for(let j=-1;j<=1;j++){
  const a=r*j*.87
  f.beam([a,3.576,z],[r*j*.828,3.996,.103],.041,metal,4)
 }
 f.beam([-r,3.583,z],[r*.69,3.951,.167],.026,trim,4)
 f.beam([r,3.571,z],[-r*.69,3.972,.169],.026,trim,4)
 f.block(0,3.485,z-.178,.232,.047,.158,0xffdfaa,16)
}
function standard(V,s,i,name,paint){
 const {f}=side(V,s,i+.956,i+1.117)
 const [frame,bg,inkCol]=paint.split(' ').map(q=>'#'+q)
 const draw=V.art.plate('street blade '+name,171,318,(c,w,h)=>{
  rect(c,0,0,w,h,bg)
  c.strokeStyle=inkCol;c.lineWidth=3;c.strokeRect(7,7,w-14,h-14)
  ink(c,'B O S T O N',w*.5,28,18,w*.778,inkCol,'bold 16px Georgia')
  c.fillStyle=inkCol;c.beginPath();c.arc(w*.5,119,56,0,2*PI);c.fill()
  ink(c,name[0],w*.5,120,78,w*.69,frame,'bold 82px Georgia, serif')
  const a=name.split(' '),n=max(1,round(a.length*.49))
  const lines=a.length===1?a:[a.slice(0,n).join(' '),a.slice(n).join(' ')]
  for(const [j,line]of lines.entries())ink(c,line,w*.5,219+j*31,29,143,inkCol,'bold 29px Georgia')
  ink(c,'•   M A R K E T   •',w*.5,288,14,138,inkCol)
 })
 const z=1.561
 for(const y of [4.256,7.399]){
  f.block(0,y,.275,.176,.428,.413,iron)
  f.block(0,y+.113,1.17,.067,.081,2.276,iron)
 }
 for(const s of [-1,1]){
  const a=z-.79*s,b=z+.79*s
  draw.face([f.p(-s*.036,4.439,a),f.p(-s*.036,4.439,b),f.p(-s*.036,7.485,b),f.p(-s*.036,7.485,a)])
 }
}
function court(V,s){
 const {B}=V
 const units=s<0?northShops:southShops
 let id=0
 for(let i=0;i<46;i++){
  if(units[id+1][0]===i)id++
  const [k,label,kind,paint,opts]=units[id]
  const {f,glass:g,w}=side(V,s,i,i+1)
  arch(V,f,w)
  sash(f,8.02,i,w,3.335)
  sash(f,11.312,i,w,3.457)
  f.block(0,7.648,.044,w+.007,.135,.354,trim)
  f.block(0,14.705,.011,w+.007,.331,.679,stone,4)
  f.block(0,14.969,.137,w+.002,.148,.784,cap)
  f.block(0,15.115,.187,w+.015,.256,.843,trim,4)
  f.block(0,15.354,.216,w+.025,.082,.936,dark)
  for(const j of [-1,1]){
   f.block(w*j*.489,7.834,.058,.154,6.953,.55,stone,4)
   f.block(w*j*.487,4.139,.043,.121,3.528,.181,stone)
  }
  if(!kind)continue
  if(label&&i===k)standard(V,s,k,label,paint)
  if(!opts?.canopy)awnings(V,f,g,w)
  const sign=-s
  f.block(-sign*w*.5,-.43,.297,.451,4.311,.393,stone,4)
  f.block(-sign*w*.5,-.13,.352,.504,.36,.438,trim)
  if(i===45||!units[id+1][2]&&units[id+1][0]===i+1)f.block(sign*w*.5,-.43,.258,.462,4.219,.442,stone,4)
 }
 for(const [j,i]of arcades(s).entries())passage(V,s,i,j)
}


function gable(V,s,end){
 const {B,art}=V,k=end?46:0
 const [d,x]=quay(s,k),[,a]=streetEdge(s,k),w=abs(a-x)
 const f=V.frame((x+a)*.5,-d,end?-1:1,0).f
 const h=s<0?19.348:20.775
 f.block(0,-.528,-.222,w+.028,15.996,.439,brick,2)
 for(let j=0;j<2;j++){
  const m=j?.199:0
  B.poly([f.p(-w*.5,15.419,-m),f.p(w*.5,15.419,-m),f.p(0,h+.257,-m)],brick,2,[0,0,w/2.4,0,w/4.8,(h-15)/2.4])
 }
 for(const k of [-1,1]){
  f.beam([0,h+.26,0],[k*w*.5,15.459,0],.152,brick2,4)
  f.block(k*(w*.5-.369),15.262,-.065,.695,1.737,.44,brick,2)
  f.block(k*(w*.5-.369),16.951,-.074,.757,.115,.487,cap)
 }
 const n=s<0?5:6
 for(let j=0;j<n;j++){
  const u=w*((j+.5)/n-.5)
  pane(f,u,4.395,.035,1.298,2.166)
  pane(f,u,8.236,.035,1.211,1.974)
  if(j!==0&&j!==n-1)pane(f,u,11.895,.037,1.231,1.957)
  if(end){
   if(s>0){
    f.block(u,-.212,.14,w/n+.033,3.646,.347,trim,4)
    if(j===2)dock(f,u,.114,.343,1,j)
   }else{
    f.block(u,-.319,.038,w/n,.333,.358,cap)
    pane(f,u,.119,.082,w/n-.567,2.947,green)
   }
  }
 }
 pane(f,0,h-2.308,.082,1.032,1.681)
 const label=(s<0?'NORTH':'SOUTH')+'  MARKET'
 const title=art.plate('Market gable '+s,897,79,(c,w,h)=>{
  for(let j=0;j<label.length;j++){
   const u=w*((j+.5)/label.length)
   ink(c,label[j],u+3,43,63,62,'#563126','bold 68px Georgia')
   ink(c,label[j],u,40,63,62,'#ffdb85','bold 68px Georgia')
  }
 })
 title(f,0,14.367,.166,min(14.017,w*.881),1.093)
 if(end)return
 const d0=s<0?-2.039:-1.524,w0=s<0?13.525:13.889,m=s<0?-35.691:48.859,D=d-d0
 const front=V.frame(m,-d0)
 const pitch=s<0?.249:.172
 const roof=z=>3.741-pitch*z
 const color=s<0?0x184c55:iron
 const fixed=s<0?'Margaritaville':'Sugar Factory'
 const face=type(art,fixed,'#fff3da','italic bold 62px Georgia',577,79)
 const edge=front.f
 edge.block(0,-.355,-D*.5,w0,.516,D,0x60442c,4)
 const bar=V.frame(m,-d0-D+.097).f
 bar.block(0,.077,1.054,9.423,.984,.653,s<0?0x37828b:0x9f3869)
 bar.block(0,1.058,1.084,9.683,.091,.791,0xc5a474)
 bar.block(0,1.103,.173,9.531,2.029,.199,0x30241e)
 for(let j=0;j<2;j++){
  const y=1.21+.472*j
  bar.block(0,y,.334,9.648,.059,.347,0xaa7846)
  bar.block(0,y+.068,.427,9.631,.031,.096,0xffda87,16)
  for(let l=0;l<44;l++){
   const x=9.372*((l+.5)/44-.5),h=.193+sin(l*8+j)*.042
   const tone=[0x446451,0xe6cc9b,0xb35624,0x643019,0x236968][(j+l)%5]
   bar.block(x,y+.085,.389,.119,h,.113,tone)
   bar.block(x,y+.074+h,.389,.047,.107,.042,tone)
  }
 }
 face(bar,0,2.289,.321,4.728,.664)
 for(let i=0;i<5;i++){
  const u=(i-2)*2.571,z=-D*.731
  edge.beam([u,2.696,z],[u,roof(z),z],.026,dark)
  edge.lathe(u,z,[[.036,2.907],[.331,2.642],[.334,2.569],[.212,2.564,0xffebc2,16],[0,2.48,0xffe3aa,16]],s>0?0x8c3654:0x229e8a,10)
  for(let r=0;r<(s<0?3:2);r++){
   const a=u+.064*r,b=-.941-r*1.887
   bistro(edge,a,b,s<0?0x58a7a3:0xd16d80,0xdfccaa,.166,i)
   for(const k of [-1,1])if((5*i+r+k+7)%4)atTable(edge,a,b,.167,3*i+7+r,k+1,k)
  }
 }
 for(const k of [-1,1]){
  const u=m+w0*k*.5
  const {f:t,glass:g}=V.frame(u,-d0-D*.5,0,-k)
  t.block(0,-.421,-.012,D,.891,.157,brick,2)
  g.panel(0,.454,.031,D,2.919,0xb2bfd0)
  t.block(0,3.341,.036,D,.337,.221,color)
  const y=roof(-D)
  V.G.poly([t.p(-D*.5,3.688,.031),t.p(D*.5,3.688,.031),t.p(D*.5*k,y,.031)],glass)
  for(let j=0;j<7;j++){
   const z=D*j/6,h=roof(-z)
   t.block((z-D*.5)*k,.471,.032,.104,h-.461,.157,iron)
   t.beam([(z-D*.5)*k,h-.074,.084],[(z-D*.5)*k,2.678,.062],.032,trim)
  }
  if(k>0)B.poly([edge.p(-w0*.5,roof(0),0),edge.p(w0*.5,roof(0),0),edge.p(w0*.5,roof(-D),-D),edge.p(-w0*.5,roof(-D),-D)],slate,4,[0,0,5,0,5,4,0,4])
  edge.block(k*(w0*.5-.049),-.224,0,.237,3.99,.227,dark)
 }
 if(s>0){
  const fill=V.frame((55.78+59.109)*.5,.842).f
  fill.block(0,-.489,-2.916,3.31,4.367,5.893,brick,2)
  dock(fill,0,0,.094,s,1)
 }
 for(let j=0;j<12;j++){
  const u=w0*(j/12-.5)
  edge.block(u,-.066,.009,.111,3.715,.157,iron)
  front.glass.panel(u+w0/24,.071,.021,w0/12,3.164,glass)
  edge.block(u+w0/24,-.061,.072,w0/12,.262,.119,color)
  edge.block(u+w0/24,2.477,.093,w0/12,.087,.128,iron)
  edge.beam([u,roof(0),0],[u,roof(-D),-D],.031,trim)
 }
 edge.block(0,3.113,.11,w0,.651,.293,color)
 face(edge,0,3.141,.267,5.854,.598)
 const awning=s<0?0x21408c:0xba2444
 for(const j of [-1,1]){
  const l=w0*j*.248,r=w0*.249
  B.poly([edge.p(l-r,2.655,2.344),edge.p(l+r,2.655,2.344),
   edge.p(l+r,3.207,.155),edge.p(l-r,3.207,.155)],awning)
  edge.block(l,2.426,2.344,r*2,.237,.042,awning)
  face(edge,l,2.436,2.382,2.003,.206)
  for(const h of [-1,0,1]){
   const u=l+h*r
   edge.beam([u,2.638,2.324],[u,2.553,.191],.032,iron)
  }
 }
}
function roof(V,s){
 const {B,f}=V,h=s<0?19.348:20.775,stone=0xb4b3a5
 for(let i=0;i<46;i++){
  const [d,x]=quay(s,i),[,a]=streetEdge(s,i),[e,L]=quay(s,i+1),[,A]=streetEdge(s,i+1)
  const q=[[(x+a)*.5,h,-d],[(L+A)*.5,h,-e]]
  for(const out of [false,true]){
   const m=out?a:x,l=out?A:L
   B.poly([f.p(m,15.346,-d),f.p(l,15.346,-e),f.p(...q[1]),f.p(...q[0])],slate,4,[0,0,1.23,0,1.23,4.2,0,4.2])
   if(i%4===1){
    const w=1.81,T=15.932
    const direction=out?-s:s
    const u=V.frame((m+l)*.5+s*(out?-2.203:2.203),-(d+e)*.5,0,direction).f
    u.block(0,T,-1.94,w,1.827,3.923,shingle,1)
    pane(u,0,T+.391,.079,1.144,1.216,dark)
    u.block(0,T+1.782,-1.855,w+.242,.141,4.264,0x424546)
    u.block(0,T+1.771,.239,w+.149,.077,.169,stone)
   }
  }
  if(i%4===0){
   const x0=(a+x)*.5+s*3.829
   f.block(x0,16.978,-d,.566,h-16.962,1.843,brick,2)
   f.block(x0,h,-d,.651,.16,1.998,cap)
  }
  if(i%7===4){
   const X=(x+a)*.5+s
   f.block(X,h-.854,-d,2.114,.913,2.413,trim,4)
   f.lathe(X,-d,[[.65,h+.041],[.65,h+.156],[0,h+.156,dark]],stone,8)
  }
 }
}
export function marketBlocks(scene,g,mat){
 for(const s of [-1,1]){
  const V=frontage(scene,g,mat,quincy,2048,s<0?2.718:3.029)
  if(s<0)V.S.clear((x,z)=>x>-51.6&&x<63.281&&z<-4.73&&z>-164.5)
  court(V,s)
  back(V,s)
  roof(V,s)
  gable(V,s,false)
  gable(V,s,true)
  V.finish((s<0?'North':'South')+' Market · twin bays, dormers and pedestrian arcades',428,s*41,-81)
 }
}
