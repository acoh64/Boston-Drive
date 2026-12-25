import {both,steel,iron,ivory,red,gold,ink} from './geometry.js'
const {min,max}=Math
const gray=0x71777b,pewter=0x434b52,brass=0xcba254
function lift(k,sign){
 const {m,H,island,face,back}=k
 const x=island?back(m):back(m)-1.024
 const f=face(m,x),h=k.ceiling(m,x)
 // On a centre platform a through-car has a door at each side.
 if(!island||k.dir>0){
  f.block(0,H,0,2.488,h-H,1.916,pewter,6)
  f.block(0,H+.217,0,2.509,h-H-.46,1.935,0x4a676d)
  for(const i of both){
   f.block(i*1.227,H,0,.082,h-H,1.994,steel,6)
   f.block(i*1.238,H,0,.109,.163,2.01,iron)
  }
  for(const y of [.316,1.712,2.417])f.block(0,H+y,0,2.534,.062,1.991,steel,6)
 }
 f.block(0,H,.981,1.728,2.392,.114,iron)
 for(const i of both){
  f.block(i*.764,H,1.033,.1,2.297,.138,steel,6)
  f.block(i*.339,H,1.026,.662,2.211,.07,i>0?0xb1b5af:0xa3a9a4,6)
  f.panel(i*.346,H+1.107,1.068,.31,.786,ink)
  f.panel(i*.346,H+1.127,1.075,.278,.74,0x344950)
  f.block(i*.143,H+2.211,1.048,.165,.086,.076,i>0?gold:0x82ffbc,16)
 }
 f.block(0,H,1.087,1.688,.046,.228,steel,6)
 f.block(0,H+2.361,1.04,1.876,.479,.118,ink)
 sign.lift(f,0,H+2.377,1.105,1.822,.44)
 f.block(1.015,H+.889,1.006,.164,.549,.088,steel,6)
 for(const y of [1.015,1.18])f.panel(1.015,H+y,1.062,.085,.075,gold)
}
function flight(k,sign,s){
 const {m,H,back,island,id,blue,shared}=k
 const entry=m+s*(blue?25.738:38.061),d=entry+s*3.6
 const x=island?back(d):shared?5.662:(back(d)+3.855)/2
 const half=min(blue?1.476:1.608,x-3.963,shared?1.361:1.68)
 const f=k.cross(entry,x,-s)
 const count=17,stepH=.164,stepD=.285,end=count*stepD,up=H+count*stepH
 const spiral=['milk','dwnxg','chncl'].includes(id),escalator=half>1.346&&!spiral
 const outer=half+.075
 const riser=id==='haecl'||id==='tumnl'?0xa97a60:0xa6a197
 // Deep shadow under the first run. The lit landing and metal-lined
 // throat hint at the mezzanine above the controlled walking strip.
 f.block(0,H,-end-.934,outer*2.07,k.height-H,1.686,k.roof,4)
 f.block(0,H,-end-.12,outer*2,.32+up-H,.304,gray)
 f.block(0,up,-end-.274,outer*2,k.height-up,.282,0x24292e)
 f.panel(0,up+.073,-end-.119,2*half-.071,k.height-up-.163,0x839692,6)
 for(let j=0;j<5;j++)f.panel(0,up+.063+j*.106,-end-.108,2*half-.096,.052,ivory)
 f.block(0,k.height-.234,-end+.093,2*half,.09,.223,k.lamp,16)
 for(let j=0;j<count;j++){
  const h=H+j*stepH,z=-j*stepD
  f.block(0,h,z-stepD*.5,half*2,stepH,stepD+.001,riser,4)
  f.block(0,h+stepH-.028,z-.014,half*2,.028,.055,j===0||j===count-1?gold:iron)
  if(escalator){
   f.block(half*.584,h-.006,z-stepD*.5,half*.826,stepH+.018,stepD,gray,6)
   f.block(half*.584,h+stepH+.009,z-.008,half*.816,.014,.031,steel,6)
  }
 }
 for(const side of both){
  const x=side*outer
  const tone=escalator&&side===1?steel:k.tile
  // The inclined cheek continues below every step to close the void.
  const a=[f.p(x,H,0),f.p(x,H,-end),f.p(x,up+.777,-end),f.p(x,H+.777,0)]
  k.B.poly(a,tone,side>0?6:4,[0,0,2,0,2,1.5,0,.32])
  for(const u of [-.044,.044]){
   f.beam([x+u,H+.772,.024],[x+u,up+.772,-end],.061,gray,5)
  }
  f.block(x,H,.033,.151,.852,.112,steel,6)
  f.block(x,H,-end,.173,up+.896-H,.139,steel,6)
 }
 for(const x of [-outer+.051,escalator?half*.174:0,outer-.051]){
  const rail=escalator&&x>0?ink:steel
  f.beam([x,H+.96,.143],[x,up+.96,-end+.143],.051,rail,7)
  f.beam([x,H+.96,.143],[x,H+.96,.563],.051,rail,7)
  f.beam([x,H+.96,.563],[x,H+.77,.569],.051,rail,7)
  for(let j=0;j<count;j+=5){
   const h=H+j*stepH
   f.block(x,h,.031-stepD*j,.044,1.059,.047,steel,6)
  }
 }
 const h=k.ceiling(entry,x)-.333
 const title=3.387
 const w=2*half-.184
 f.block(0,title,.336,w+.09,1.043,.158,ink)
 sign.ways[s](f,0,title+.558,.423,w,.463)
 ;(s<0?sign.change:sign.alternative)(f,0,title+.027,.423,w,.498)
 for(const a of both)f.block(a*(half-.137),title+.976,.325,.039,max(.084,h-title-.497),.046,iron,6)
}
// Bowdoin's fare gates stand between the splayed tracks. From the
// narrow Government Center end a gently inclined ramp reaches them.
// A second flight faces the long platform on the westbound side.
function bowdoin(k,sign){
 const {H,m,back,point,B,face}=k
 const x=d=>back(d)
 const start=m-24.043,end=m-5.921,rise=.977
 const p=(d,u,y)=>point(d,x(d)+u,H+y)
 for(let j=0;j<6;j++){
  const a=start+(end-start)*j/6,b=start+(end-start)*(j+1)/6,y=rise*j/6,Y=rise*(j+1)/6
  B.poly([p(a,-1.808,y+.013),p(b,-1.808,Y+.013),p(b,1.808,Y+.013),p(a,1.808,y+.013)],
   0xb79c7c,5,[0,j,0,j+1,1.5,j+1,1.5,j])
  for(const s of both){
   const q=s*1.807
   B.poly([p(a,q,0),p(a,q,y+.148),p(b,q,Y+.148),p(b,q,0)],gray)
   const A=p(a,q,y+.946),C=p(b,q,Y+.946)
   B.frame(0,0).beam(A,C,.048,steel)
   face(a,x(a)+q).block(0,H+y,0,.052,.961,.061,steel,6)
  }
 }
 const base=H+rise
 const gate=k.cross(m,x(m),-1)
 gate.block(0,H,.285,6.144,rise,11.764,0xaa916b,4)
 gate.block(0,base,.285,6.211,.108,11.79,0xcfb890,5)
 for(const s of both){
  gate.block(s*3.036,base,.285,.132,.821,11.764,0xb99670,1)
  for(const y of [.843,1.114])gate.block(s*3.036,base+y,.285,.076,.061,11.764,steel,6)
  for(let j=0;j<10;j++)gate.block(s*3.036,base+.84,5.96-j*1.271,.057,.314,.062,steel,6)
 }
 for(let i=0;i<4;i++){
  const a=-2.366+i*1.197
  gate.block(a,base+.092,2.71,.273,.879,1.836,steel,6)
  gate.block(a,base+.927,2.71,.292,.117,1.85,iron)
  gate.block(a,base+1.073,3.22,.207,.037,.351,gold)
  gate.panel(a,base+.599,3.638,.122,.139,i===0?red:0x0be890,16)
  if(i<3)gate.block(a+.606,base+.366,2.73,.945,.512,.057,0x50626d)
 }
 gate.block(2.125,base+.112,2.364,1.533,2.713,2.336,0xa48462,1)
 gate.block(2.125,base+.973,2.394,1.579,1.24,2.393,0x36505a,6)
 gate.block(2.125,base+.93,2.398,1.707,.091,2.526,steel)
 for(let j=0;j<3;j++)gate.block(1.458+j*.661,base+.934,3.595,.037,1.276,.029,brass)
 gate.block(0,base+2.294,4.375,4.666,.537,.172,ink)
 sign.ways[1](gate,0,base+2.321,4.476,2.757,.476)
 sign.direction[-1](gate,-.012,base+1.775,4.476,2.757,.476)
 gate.block(0,base+1.754,4.375,4.666,.538,.172,ink)
 const step=k.cross(m+5.675,x(m+5.675)-1.852,1)
 for(let i=0;i<7;i++){
  step.block(0,H+.153*i,2.062-.299*i,2.276,.155,.299,0xbaab92,4)
  step.block(0,H+.15+.153*i,2.203-.299*i,2.276,.036,.084,gold)
 }
 for(const s of both){
  step.beam([s*1.164,H+.954,2.401],[s*1.164,base+1.092,.093],.052,steel)
  step.block(s*1.164,H,2.401,.055,.954,.054,steel)
 }
 // Stair up to street beyond the paid area, with a blue tiled cheek.
 for(let j=0;j<12;j++){
  gate.block(0,base+.11+j*.143,.997-j*.27,2.643,.145,.27,gray,4)
  gate.block(0,base+.224+j*.143,1.127-j*.27,2.643,.046,.066,ink)
 }
 gate.block(0,base+.11,-2.817,2.857,2.959,1.377,0x475560)
 gate.panel(0,base+2.012,-2.106,2.612,.746,ivory,32)
 for(const s of both)gate.beam([s*1.346,base+1.124,1.243],[s*1.346,base+2.874,-1.997],.056,steel)
}

export function circulation(k,sign){
 if(k.id==='bomnl'){
  if(k.dir>0)bowdoin(k,sign)
  return
 }
 lift(k,sign)
 if(k.island&&k.dir<0)return
 for(const s of both)flight(k,sign,s)
}
