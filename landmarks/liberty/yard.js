import {bicycle} from '../../bicycles.js'
import {parkFence} from '../../parks.js'
import {ink,rect} from '../../panels.js'
import {shrub,bench} from '../../publicWorks.js'
import {passenger} from '../../passengers.js'
import {border} from './paving.js'

const {sin,cos,hypot,PI}=Math
const metal=0x262932,post=0x33353b,brick=0x834941,cast=0xbeb9af
const soil=0x6a452d,gravel=0x918784,green=0x627533
function directory({S,art,scene}){
 const f=S.ground(12.832,-.496,.451,-.892)
 f.block(0,.044,0,1.464,3.378,.499,post,4)
 f.block(0,3.399,0,1.542,.076,.539,metal)
 const card=art.plate('directory',312,622,(c,w,h)=>{
  rect(c,0,0,w,h,'#292932')
  const gray='#6b6763'
  c.lineWidth=5;c.strokeStyle='#e2d1a2';c.beginPath()
  c.moveTo(262,44);c.lineTo(285,67);c.lineTo(262,90)
  c.moveTo(244,67);c.lineTo(285,67);c.stroke()
  ink(c,'T H E',116,30,15,106,'#f5eaca','16px Georgia')
  ink(c,'L I B E R T Y',116,68,41,203,'#fdf6da','38px Georgia')
  ink(c,'H O T E L',116,106,17,162,'#f6efda','19px Georgia')
  for(const [i,word,font]of [[0,'CLINK.','700 60px Georgia'],[1,'alibi','italic 88px Georgia'],[2,'SCAMPO','41px Georgia']]){
   const y=136+163*i
   rect(c,12,y,w-24,148,'#dcd4bb')
   rect(c,19,y+7,w-38,134,'#f5f0de')
   ink(c,word,w*.5,y+67,51,w-64,i===1?'#5d2326':'#38332d',font)
   ink(c,['B A R   &   D I N I N G','C O C K T A I L S','R I S T O R A N T E'][i],w/2,y+121,14,193,gray)
  }
 })
 card(f,0,.329,.251,1.407,3.041)
 S.light(scene,13.368,-.271,2.611,0xffe9c3,.214)
 S.post(12.832,-.496,.58)
}
function flank(V,k){
 const {S,f,B}=V
 const x=k*9.618
 const l=[[x,-.306],[x+k*.821,-.307],[x+k*1.19,-.117],[x+k*1.261,.81],[x+k*1.58,1.145],[x+k*3.551,1.145]]
 for(let i=1;i<l.length;i++){
  const q=V.along(...l[i-1],...l[i]),a=q.f,w=q.w
  a.block(w/2,-.646,0,w+.142,.952,.947,cast,5)
  a.block(w/2,.293,0,w+.137,5.843,.78,brick,2)
  for(const z of [-.394,.394]){
   const p=(x,y)=>a.p(x,y,z)
   B.poly([p(0,.312),p(w,.312),p(w,6.137),p(0,6.137)],brick,164,[0,.312,w,.312,w,6.137,0,6.137])
  }
  a.block(w/2,6.136,0,w+.211,.171,.993,cast,116)
  S.post(...l[i],.418)
 }
 for(const j of [0,4,5]){
  const [u,v]=l[j]
  for(let n=0;n<9;n++)f.block(u,-.31+n*.724,v,.742,.712,.866,cast,116)
  f.block(u,6.158,v,.844,.204,.968,cast,116)
 }
}
function alley(V){
 const {S,B}=V
 const bed=[[-10.709,.189],[-28.418,-1.087],[-27.312,-8.074],[-26.806,-33.028],[-10.094,-32.88]]
 S.surface(bed,0x64763a,4,.061)
 parkFence(S,[[-12.869,.927],[-27.848,-.603],[-28.434,-.931]],1.816,.168)
 for(let k=0;k<23;k++){
  const x=-13.364-k*.622,z=.661-k*.064
  shrub(B,S.ground(x,z),0,0,0,1.417,1.118+.137*sin(k*4.891),k%3?0x395225:0x40572c,k,6)
 }
 const borderwalk=[[-16.8,-1.235],[-14.31,-6.03],[-16.59,-19.84],[-10.122,-24.064]]
 for(let i=1;i<borderwalk.length;i++)S.path(...borderwalk[i-1],...borderwalk[i],1.761,gravel,4,.092)
 for(const [x,z,s]of [[-13.736,-.602,.871],[-17.473,-1.714,1.16],[-24.813,-3.259,1.278],
  [-20.667,-8.638,.833],[-23.991,-16.326,1.112],[-13.021,-15.043,1.377],[-11.969,-6.512,.985],
  [-21.364,-25.414,.797],[-17.302,-27.92,1.116],[-11.636,-29.772,.911]]){
  S.tree(x,z,s,0x72854e,.063)
 }
 for(const [x,z,s]of [[-17.64,-14.853,1],[-22.719,-24.277,-1],[-22.113,-12.87,-1]]){
  bench(S.ground(x,z,0,s),0,.16,2.285,0x906340,post)
  S.post(x,z,.437)
 }
 for(const z of [-6.282,-11.532,-16.804,-21.985,-27.066])for(const [x,k]of [[-11.312,1],[-25.821,-1]]){
  for(let j=0;j<4;j++){
   const d=z+j*.884
   shrub(B,S.ground(x,d),0,.042,0,1.568,.717+Math.abs(cos(x+d))*1.392,0x4d672d,j)
  }
 }
}


function bicycles(V){
 const {B,S}=V
 for(let i=0;i<7;i++){
  const x=12.719,z=-5.067-i*.894,f=S.ground(x,z)
  for(const k of [-1,1]){
   f.beam([k*.337,.064,0],[k*.337,.613,0],.029,metal,6)
   f.lathe(k*.337,0,[[.077,.053],[.073,.089],[.044,.097]],metal,6)
  }
  let a=[.337,.613,0]
  for(let j=1;j<=8;j++){
   const t=j*PI/8,b=[.337*cos(t),.613+.337*sin(t),0]
   f.beam(a,b,.029,metal,6)
   a=b
  }
  if(i===0||i===3||i===6){
   const d=.106*i-.266
   bicycle(B,S.ground(x,z-.186,cos(d),sin(d)),0,.062,0,[0x883425,0x416157,0x55586c][i/3])
  }
  S.post(x,z,.391)
 }
 // Hotel bicycles by the south corner, near the garden gate.
 for(let i=0;i<6;i++){
  const x=34.971+i*.648,z=-30.883-i*.379
  const f=S.ground(x,z,.502,.865)
  bicycle(B,f,0,.077,0,0xdd6624,true)
  f.block(-.532,.058,0,.357,.287,.25,post)
  S.post(x,z,.308)
 }
}
function terrace(V){
 const {S,B}=V
 const patio=[[28.057,-30.694],[33.738,-30.789],[38.263,-33.102],[41.23,-38.841],[39.383,-44.908],[27.569,-46.921]]
 S.surface(patio,0x695446,2,.108)
 parkFence(S,[patio[0],patio[1],patio[2],patio[3]],1.374,.331)
 for(let j=0;j<6;j++){
  const x=28.838+j*.816,z=-31.371
  shrub(B,S.ground(x,z),0,.217,0,1.262,1.189+.297*cos(3.21*j),0x394f25,j)
 }
 for(const [x,z,t]of [[29.481,-34.262,.64],[31.79,-33.12,.33],[30.128,-37.044,.92],[30.42,-40.731,.05]]){
  const f=S.ground(x,z,cos(t),sin(t))
  f.lathe(0,0,[[.267,.119],[.267,.16],[.063,.227],[.046,.794],[.561,.846],[.561,.872],[0,.877]],metal,12)
  for(const k of [-1,1]){
   f.block(k*.806,.169,0,.231,.391,.265,post)
   f.block(k*.806,.552,0,.466,.09,.506,0x94775c)
   f.block(k*1.01,.615,0,.081,.52,.478,post)
  }
  S.post(x,z,.711)
 }
 const q=V.frame(35.631,-34.084,.825,-.565)
 const {f}=q
 f.block(0,.141,0,3.923,.466,3.329,metal)
 for(let j=-2;j<=2;j++)for(const k of [-1,1])f.block(j*.936,.316,k*1.553,.084,2.735,.122,post)
 for(const j of [-1,1]){
  f.block(1.914*j,.461,0,.094,2.571,.114,metal)
  f.block(j*1.741,.501,0,.109,2.41,3.112,0x313638)
  f.block(0,.426,j*1.573,3.881,.146,.126,post)
  f.block(0,2.748,j*1.573,3.95,.242,.201,post)
 }
 f.block(0,2.952,0,4.388,.233,3.782,post)
 q.glass.panel(0,.602,1.531,3.846,2.196,0x798c94)
 f.panel(0,.597,-1.532,3.833,2.361,0x42545c,11)
 for(const [x,z,s]of [[30.927,-31.473,.803],[32.46,-38.697,.872],[37.706,-36.851,1.17]])S.tree(x,z,s,0x70874a,.1)
}


function guests(V){
 const {S,B}=V
 // A brass bell trolley behind the planters.
 const f=S.ground(20.676,-27.914,.802,-.597)
 f.block(0,.211,0,1.276,.121,.767,metal)
 f.block(0,.321,0,1.164,.063,.688,0x82271c)
 for(const k of [-1,1])for(const l of [-1,1]){
  f.lathe(k*.512,l*.257,[[.081,.058],[.085,.11],[.07,.213]],post,6)
  f.beam([k*.572,.341,l*.317],[k*.572,1.766,l*.317],.027,0xbfa36e,7)
  f.beam([k*.572,1.766,l*.317],[0,1.976,0],.027,0xbfa36e,7)
 }
 f.lathe(0,0,[[.012,1.922],[.081,1.977],[.054,2.034],[0,2.071]],0xe1c185,10)
 for(const [x,h,c]of [[-.326,.744,0x4c3732],[.027,.588,0x242b3b],[.388,.688,0x405154]]){
  f.block(x,.386,0,.28,h,.491,c)
  f.block(x,.386,.246,.29,.067,.028,metal)
  f.block(x,h+.37,0,.047,.123,.177,metal)
 }
 S.post(20.676,-27.914,.553)
 for(const [x,z,t,seed,size,pose,coat]of [
  [14.303,-24.387,-1.862,91,1.059,'',0x2c2c32],
  [13.561,-20.884,2.979,93,1.015,'phone',0xa34c35],
  [13.452,-19.725,-.161,57,.977,'cup',0xe5ddd0],
  [31.508,-29.668,-1.889,68,1.011,'',0x254062]
 ]){
  passenger(B,S.ground(x,z),0,.066+.88*size,0,seed,{turn:t,pose,size,standing:true,shorts:false,coat,cap:false})
 }
}
export function yard(V){
 const {S}=V
 for(const k of [-1,1])flank(V,k)
 directory(V)
 alley(V)
 bicycles(V)
 terrace(V)
 guests(V)
 for(const [x,z,s]of [[12.332,-3.459,.974],[12.256,-13.666,.956]]){
  const p=[[x-1,z-1.003],[x+.994,z-1.002],[x+.988,z+.917],[x-.93,z+.921]]
  S.surface(p,soil,4,.083)
  border(S,p,.076,.067,true)
  S.tree(x,z,s,0x537234,.093)
 }
 for(const [x,z]of [[14.115,-24.704],[18.314,-28.12],[17.937,-27.048]])S.post(x,z,.335)
 S.clear((x,z)=>x>10&&x<17&&z<-.432&&z>-16)
}
