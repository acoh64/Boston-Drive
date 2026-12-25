import {ink,rect} from '../panels.js'
import {hill} from './plan.js'
import {monumentSquare} from './survey.js'
import {turn,bronze,granite,limestone,ivory,oval,pavement} from './masonry.js'

const {PI,sin,cos}=Math
const marble=0xe0d9c8,ash=0xb5b1a6,deep=0x3c4439,green=0x536456
const foot=.3048

function wreath(B,f,x,y,z,r){
 for(let j=0;j<16;j++){
  const a=j*PI/8
  const point=(t,R,h)=>f.p(x+R*sin(t),y+R*cos(t),z+h)
  B.poly([point(a,r*.82,0),point(a+.362,r*.82,0),point(a+.486,r*1.125,.055),point(a+.108,r*1.143,.055)],j%3?limestone:ash)
 }
 f.block(x,y-r,z+.023,.148,.09,.073,ivory)
}
function relief(B,f,index){
 f.block(0,2.055,2.83,2.099,1.103,.161,ash,4)
 f.block(0,2.186,2.934,1.79,.886,.081,0x303d36)
 for(const s of [-1,1]){
  f.block(0,2.611+s*.406,2.976,1.728,.046,.043,green)
  f.block(s*.841,2.229,2.974,.049,.837,.041,green)
 }
 for(let j=-5;j<=5;j++){
  const x=j*.137,y=2.268+.092*(1+sin(j+index*1.792))
  f.block(x,y,2.988,.088,.297,.057,bronze)
  f.lathe(x,3.003,[[.047,y+.296],[.063,y+.387],[.024,y+.423]],green,6)
  f.beam([x+.052,y+.09,3.032],[x-.089,y+.394,3.027],.011,0x747c6a,4)
 }
}

function plinth({B,figure,art,scene,S},f){
 const y=3*.381
 // The 1877 dedication specifies three 15-inch rises and 2-foot treads.
 for(let j=0;j<3;j++){
  const width=(38-4*j)*foot
  f.block(0,j*.381-.083,0,width,.462,width,[ash,limestone,marble][j],5)
  f.block(0,j*.381+.327,0,width+.027,.047,width+.027,marble)
 }
 f.block(0,y-.04,0,6.548,.419,6.548,granite,5)
 f.block(0,y+.362,0,6.326,.266,6.326,limestone)
 f.block(0,y+.621,0,5.71,1.467,5.71,ash,5)
 f.block(0,y+2.056,0,6.072,.316,6.072,limestone)
 f.block(0,y+2.367,0,6.31,.371,6.31,marble,4)
 for(let i=0;i<4;i++){
  const a=i*PI/2,b=a+PI/4
  const q=turn(B,f,3.961*sin(b),3.961*cos(b),-b)
  const p=turn(B,f,0,0,-a)
  relief(B,p,i)
  q.block(0,1.112,0,2.248,.303,1.784,ash)
  q.block(0,1.412,0,2.097,.18,1.763,limestone)
  q.block(0,1.575,0,1.827,1.842,1.509,granite,5)
  q.block(0,3.321,0,1.974,.258,1.818,ash)
  q.block(0,3.554,0,2.251,.329,1.932,marble)
  for(const s of [-1,1])wreath(B,q,s*.427,2.498,.778,.306)
  q.lathe(0,0,[[.631,3.879],[.608,3.998],[.001,3.998]],deep,12)
  figure(B,q,4,[3,1,4,2][i],1.285)
  if(i===0||i===2)q.lathe(0,0,[[.484,4.017],[.396,4.528],[.23,5.204]],green,11)
  const [x,,z]=q.p(0,1,1.874)
  S.light(scene,x,z,1.244,0xffdeae,.292)
 }
 // Panelled pedestal below the column.
 const tiers=[[3.844,4.96],[4.04,4.893],[4.39,4.26],[4.59,3.996],[7.383,3.842],[7.521,4.121],[7.738,4.364],[7.897,4.612],[8.149,4.463],[8.234]]
 for(let j=1;j<tiers.length;j++){
  const [y,w]=tiers[j-1]
  f.block(0,y-.012,0,w,tiers[j][0]-y+.013,w,j%2?limestone:marble,j===4?5:4)
 }
 for(let j=0;j<4;j++){
  const q=turn(B,f,0,0,j*PI/2)
  q.panel(0,4.81,2.007,3.156,2.342,0xc6bda9,4)
  for(const s of [-1,1]){
   q.block(s*1.62,4.689,2.016,.099,2.551,.126,ash)
   q.block(0,5.948+s*1.226,2.018,3.321,.086,.126,ash)
  }
 }
 art.plate('Dedication',499,353,(c,w,h)=>{
  rect(c,0,0,w,h,'#c6bcaa')
  const words=['TO THE MEN OF BOSTON','WHO DIED FOR THEIR COUNTRY','ON LAND AND SEA IN THE WAR','WHICH KEPT THE UNION WHOLE','DESTROYED SLAVERY',
   'AND MAINTAINED THE CONSTITUTION','THE GRATEFUL CITY','HAS BUILT THIS MONUMENT',
   'THAT THEIR EXAMPLE MAY SPEAK','TO COMING GENERATIONS']
  for(const [j,s] of words.entries())ink(c,s,w/2,42+j*30,0,w-42,'#6b5b37','bold 24px Georgia')
 })(f,0,4.815,2.022,3.156,2.321)
}
function america({B,figure},f,y){
 figure(B,f,y,3,1.754)
 f.lathe(0,0,[[.649,y+.01],[.559,y+.409],[.461,y+.797],[.426,y+1.166],[.318,y+1.781]],green,16)
 for(let k=0;k<12;k++){
  const a=k*PI/6
  f.beam([.59*sin(a),y+.019,.59*cos(a)],[.351*sin(a+.491),y+1.618,.351*cos(a+.491)],.046,bronze,5)
 }
 f.lathe(0,0,[[.243,y+3.106],[.262,y+3.241],[.237,y+3.282]],green,12)
 f.beam([1.111,y-.021,.362],[1.111,y+3.954,.362],.039,deep,7)
 f.lathe(1.111,.362,[[.046,y+3.93],[.09,y+4.007],[0,y+4.271]],bronze,6)
 for(let j=0;j<8;j++){
  const point=(i,h)=>f.p(1.123-i*.096-(1-h)*.175,y+.633+h*(3.245-i*.076),.291+.081*cos(i*2.341))
  B.poly([point(j,0),point(j+1,0),point(j+1,1),point(j,1)],j%2?green:deep)
 }
}
export function monument(ctx){
 const {B,S,scene,g}=ctx
 const f=S.ground(...hill,cos(-.314),sin(-.314))
 S.surface(monumentSquare,0xb9ab95,5,.027,2.16);pavement(g,monumentSquare)
 plinth(ctx,f)
 // Four allegories around the foot of the Roman-Doric shaft.
 f.lathe(0,0,[[1.821,8.219],[1.7,8.398],[1.419,8.503],[1.175,8.594],[1.121,10.68],
  [1.294,10.781],[1.291,10.917],[1.131,10.974],[1.024,12.933],[1.183,13.023],[1.167,13.18],
  [1.014,13.229],[.974,14.931],[1.11,15.026],[1.107,15.168],[.951,15.238],[.92,17.032],
  [1.128,17.101],[1.103,17.382],[1.247,17.536],[1.274,17.689]],marble,32,4)
 for(let i=0;i<4;i++){
  const a=PI*i/2
  const q=turn(B,f,1.131*sin(a),1.131*cos(a),-a)
  q.lathe(0,0,[[.485,8.414],[.441,8.663],[.344,9.165],[.233,9.682],[.329,10.118],[.147,10.31]],ivory,9)
  oval(B,q,0,10.424,.069,.154,.213,.142,marble,9)
  for(const s of [-1,1]){
   q.beam([s*.267,10.117,.043],[s*.332,9.833,.219],.098,marble,7)
   q.beam([s*.332,9.833,.219],[s*.105,9.657,.302],.086,ivory,7)
  }
 }
 for(let j=0;j<24;j++){
  const a=PI*j/12
  f.beam([1.117*sin(a),10.964,1.117*cos(a)],[1.024*sin(a),12.942,1.024*cos(a)],.044,limestone,5)
 }
 f.block(0,17.624,0,2.431,.239,2.431,ivory)
 f.lathe(0,0,[[.894,17.857],[.768,18.614],[.883,18.682],[.867,18.75],[.001,18.75]],limestone,24)
 for(let i=0;i<4;i++){
  const q=turn(B,f,0,0,PI*i/2)
  for(const s of [-1,1]){
   const points=[[0,17.938,1.031],[.874*s,18.486,.941],[.996*s,18.327,.927],[.091*s,17.866,1.04]]
   B.poly(points.map(p=>q.p(...p)),ivory)
  }
 }
 america(ctx,f,18.731)
 S.light(scene,...hill,4.79,0xffce9b,.418)
}
