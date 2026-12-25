import * as T from 'three'
import {type} from './redSign.js'
import {site} from '../publicWorks.js'
import {batch,dice} from '../architectural.js'
import {panelAtlas,ink,rect} from '../panels.js'
import {gates} from '../traffic/homeStand.js'
import {cone} from '../rescue.js'
const navy=0x152948,pine=0x325950,iron=0x292d32,red=0xb5142c,steel=0xb1b4b6,cement=0xb6b2a8
const paper='#fff9ea',boston='#b81d30',deep='#15233d'
const {sin,cos,PI}=Math
function barricade(f,x,z,w,n=7){
 for(const a of [-.485,.485]){
  const c=x+w*a
  f.beam([c,.016,z],[c,1.074,z],.021,steel)
  for(const d of [-1,1])f.beam([c,.176,z],[c,.014,z+.304*d],.018,steel)
 }
 for(const h of [.167,1.073])f.beam([x-w/2,h,z],[x+w/2,h,z],.023,steel,6)
 for(let j=1;j<n;j++)f.beam([x+w*(j/n-.5),.166,z],[x+w*(j/n-.5),1.072,z],.014,steel,5)
}
function checkpoint(B,S,art,x){
 const sign=x<0?-1:1,y=S.Y(x,9.61),gate=sign<0?'GATE A':'GATE D'
 // Lane centers are between scanner posts. Face the approaching fans.
 const f=S.F(x,9.61,0,-sign,y)
 for(const side of [-1,1]){
  const a=side*2.664,w=5.26
  for(const t of [-1,1]){
   f.block(a,2.399,t*.984,w,.301,.057,navy)
   const R=a+w/2,L=a-w/2
   const edge=(k,d,h)=>f.p(k,h,d)
   B.poly([edge(L,.987*t,2.694),edge(R,.987*t,2.694),edge(R-.695,0,3.316),edge(L+.695,0,3.316)],0x2e4570,4)
   B.poly([edge(a+t*w/2,.987,2.694),edge(a+t*w/2,-.987,2.694),edge(a+t*(w/2-.695),0,3.316)],navy,4)
   for(const d of [-1,1]){
    const q=a+t*(w/2-.079)
    f.block(q,-.118,d*.911,.074,2.851,.085,steel)
    f.beam([q,2.071,d*.911],[q-.634*t,2.618,d*.911],.026,steel,5)
   }
  }
  f.block(a,2.293,0,3.141,.058,.174,0xffe8bd,16)
  const label=type(art,gate+'      •      MOBILE  TICKETS',paper,'900',348,42)
  label(f,a,2.419,1.022,4.462,.247)
  barricade(f,side*7.39,0,3.794,16)
  f.block(side*7.39,.224,.049,3.688,.806,.037,navy)
  type(art,'RED  SOX',paper,'900 63px Georgia',283,73)(f,side*7.39,.363,.086,2.861,.513)
  const A=side*7.394
  f.block(A,.674,.314,2.09,.638,.062,creamBoard)
  type(art,'ROAD  CLOSED',boston,'900',284,57)(f,A,.788,.358,1.863,.36)
  for(const i of [-1,1])cone(f,A+i*.754,-.048,.715,1.064)
 }
 for(let j=-3;j<=3;j++){
  const a=j*1.776
  f.block(a,-.11,0,.18,2.443,.543,iron)
  f.block(a,.018,0,.376,.106,.812,blackToe)
  f.block(a,2.181,.286,.108,.066,.031,j===-3?0xf25a2c:0x79ffc5,16)
  f.block(a,.938,.249,.281,.308,.171,navy)
  f.panel(a,1.015,.342,.167,.164,0x6ea8ba,32)
 }
}
const creamBoard=0xf2ede4,blackToe=0x25242a

function cafe(S,x,z,B){
 const f=S.ground(x,z)
 for(let i=0;i<3;i++){
  const A=PI*2*i/3,B=PI*2*(i+1)/3
  f.beam([.302*sin(A),.015,.302*cos(A)],[.232*sin(B),.992,.232*cos(B)],.017,iron)
 }
 f.lathe(0,0,[[.001,.967],[.463,.967],[.465,1.003],[.02,1.003]],0xf2ede6,13,4)
 const n=11
 f.lathe(0,0,[[.325,-.073],[.319,.112],[.047,.153],[.037,2.657]],iron,12)
 for(let i=0;i<n;i++){
  const A=i*2*PI/n,D=(i+1)*2*PI/n
  const h=.972-.057*sin(i*103)
  const panel=(a,r,y)=>[r*sin(a),y,r*cos(a)]
  f.beam([0,2.617,0],panel(A,1.137,2.097),.013,steel)
  B.poly([f.p(...panel(A,1.169,2.124)),f.p(...panel(D,1.169,2.124)),f.p(0,2.661,0)],red,4,null,h)
  B.poly([f.p(...panel(A,1.169,1.984)),f.p(...panel(D,1.169,1.984)),f.p(...panel(D,1.169,2.124)),f.p(...panel(A,1.169,2.124))],0x921829)
 }
}
function cart(B,art,f){
 const blue=0x144d91,steel=0xadb1af
 f.block(0,.2,0,2.048,.764,.951,steel,6)
 f.block(0,.931,0,2.152,.086,1.08,steel)
 f.block(0,.209,.479,1.994,.697,.029,blue)
 const sign=art.plate('sausage guy',287,107,(c,w,h)=>{
  rect(c,0,0,w,h,'#154b89')
  ink(c,'The',76,19,25,84,paper,'bold 20px Georgia')
  ink(c,'Sausage Guy',142,53,43,261,paper,'italic bold 42px Georgia')
  ink(c,'F E N W A Y    •    B O S T O N',145,91,14,216,paper)
 })
 sign(f,0,.241,.501,1.797,.638)
 for(const side of [-1,1]){
  for(const d of [-1,1]){
   const a=.959*side,z=.411*d
   f.block(a,-.056,z,.121,.245,.144,iron)
   f.block(a,.887,z,.052,1.453,.057,steel)
  }
  f.block(1.044*side,1.862,0,.069,.443,1.151,blue)
 }
 f.block(0,1.87,0,2.12,.448,1.075,blue)
 for(const h of [1.84,2.302])f.block(0,h,0,2.188,.054,1.207,steel)
 sign(f,0,1.872,.546,2.049,.421)
 f.block(0,1.817,0,1.464,.041,.091,0xfff2bc,16)
 f.block(-.256,1.001,0,1.461,.04,.751,0x3d3732)
 for(let j=0;j<13;j++)f.block(-.256,1.031,-.313+.053*j,1.451,.023,.025,iron)
 for(let j=0;j<11;j++){
  const a=-.881+.102*j
  f.beam([a,1.083,.188],[a+.029,1.099,.031],.038,0xa84d24,8)
  f.beam([a+.029,1.099,.031],[a+.025,1.08,-.142],.038,0xc76736,8)
 }
 const p=dice(1739)
 for(let j=0;j<47;j++){
  const a=p()*.264+.172,z=p()*.427-.17,h=p()*.091+1.075
  f.beam([a,h,z],[a+.061,h+.031,z+.082],.019,[0xc79b56,0xb24814,0x518b47,0xe8c796][j%4])
 }
 for(const [i,c]of [0xeccd33,red,0x6b802d].entries())f.lathe(.573+i*.14,.237,[[.053,1.019],[.047,1.221],[.021,1.256],[.011,1.298]],c,8)
 f.block(.794,.899,.482,.42,.512,.032,0xf9f6ea)
 type(art,'HOT  ITALIAN',deep,'bold',143,37)(f,.794,1.252,.503,.4,.083)
 type(art,'PEPPERS + ONIONS',boston,'bold',166,38)(f,.794,1.164,.504,.397,.068)
 type(art,'$10',deep,'bold',106,62)(f,.794,1.013,.504,.362,.141)
}
export const tables=[[-33.7,15.318],[-28.7,15.443],[-22.93,15.21],[-17.06,15.249],[-12.73,15.946],[13.08,13.665],[18.36,13.74],[22.85,13.78],[27.811,13.84]]
export const griddle=[-1840.074,751.374]
export function pennants(parent,g,mat,plan){
 const art=panelAtlas(1024,{lit:true,pack:true}),B=batch(T,mat)
 const S=site(B,g,plan.x,plan.z,-plan.yaw)
 for(const x of gates)checkpoint(B,S,art,x)
 for(const [x,z]of tables)cafe(S,x,z,B)
 const lane=S.ground(3.96,22.95,-1,0)
 for(const dir of [-1,1]){
  barricade(lane,1.617*dir,0,3.268,15)
  lane.block(1.617*dir,.207,.063,3.191,.816,.071,navy)
  type(art,'FENWAY  PARK',paper,'900 57px Georgia',289,72)(lane,1.617*dir,.403,.104,2.743,.446)
 }
 cart(B,art,B.frame(...griddle,1,0,g.height(...griddle)+.058))
 const f=S.ground(-31.7,5.674,1,0)
 f.block(0,-.149,0,5.38,.241,2.221,0x983330,4)
 for(const s of [-1,1]){
  f.block(s*2.537,.091,.012,.058,.009,2.113,creamBoard)
  f.block(s*2.428,.122,-.048,.306,.634,.365,blackToe)
  for(const h of [.284,.592]){
   const r=h<.3?.106:.054
   f.beam([s*2.428,h,.151],[s*2.428,h,.106],r,steel,11)
   f.block(s*2.428,h-r*.826,.152,r*1.55,r*1.59,.014,iron)
  }
 }
 f.block(0,.091,1.108,1.881,.518,.084,navy)
 type(art,'PARK STREET BRASS',paper,'900 43px Georgia',340,52)(f,0,.317,1.162,1.822,.276)
 type(art,'REQUEST   A   TUNE','#f4ba5f','900',252,38)(f,0,.123,1.162,1.341,.174)
 parent.add(B.mesh('Ticket gates, café tables and Lansdowne sausage cart'))
 art.finish(parent,'Concourse · tickets & concessions')
}
