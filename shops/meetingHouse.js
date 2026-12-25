import {insetFrame,windowUnit,cornice,fanlight,gilded} from './elevations.js'
import {stonework} from '../stonework.js'
import {timepiece} from './timepiece.js'
const {PI,cos,sin}=Math
const brick=0xa25740,red=0x9c4e38,lintel=0xbea888,stone=0xb6ae9c,ivory=0xe8e1d0
const black=0x192825,iron=0x272521,gold=0xc4954e

function sash(f,x,y,d,w,h,r=4){
 windowUnit(f,x,y,d,w,h,ivory,{divide:.497,muntins:true,frame:ivory,lintel:.078})
 for(let i=1;i<r;i++)f.block(x,y+h*i/r,d+.061,w,.027,.034,ivory)
 for(const s of [-1,1])f.block(x+s*w*.25,y,d+.069,.024,h,.042,ivory)
}

export function meeting(ctx,q){
 const {B,f}=ctx,w=q.width
 const center=q.axis+205.108
 const {curve}=stonework(B)
 if(q.name!=='Tatte Bakery & Cafe'){
  if(q.name==='kodomo')gilded(ctx,f,'kodomo',-.517,2.094,.233,1.887,.411,'#fff')
  return
 }
 const {block}=f
 // Long side with five round-topped sashes, separated from the gable
 // across Mount Vernon. Anchor both halves to the same survey datum.
 block(center,3.047,-.231,23.557,8.197,.921,brick,2)
 for(let j=-2;j<=2;j++){
  const x=center+j*4.486
  sash(f,x,4.151,.261,1.689,4.813,8)
  fanlight(B,f,x,8.967,.299,.845,red,{rib:ivory,trim:red,lip:.071,bays:6})
  block(x,3.967,.367,1.976,.171,.163,lintel)
  block(x-1.947,3.166,.211,.272,7.855,.257,red,2)
 }
 cornice(f,center,11.381,.234,23.518,ivory,stone,44)
 block(center-11.448,-.233,.036,.587,3.567,.662,brick,2)
 block(center,2.95,.202,23.53,.444,.537,brick,2)
 for(const x of [center-10.625,center-6.29,center-1.1,center+3.49,center+7.28])block(x,-.142,.095,.642,3.435,.591,brick,2)
 block(-2.13,2.585,.471,2.517,.647,.163,ivory)
 gilded(ctx,f,'T A T T E',-2.13,2.631,.567,2.236,.488,'#221e1d')
 // At the south end, the two projecting tower returns cut the nave
 // gable into a pair of recessed blind arches.
 const tx=q.axis+191.368,tz=-11.834
 const [G]=insetFrame(B,f,tx+2.556,tz-11.749,tx+2.556,tz+11.749)
 G.block(0,-.389,-.407,23.51,11.511,1.017,brick,2)
 const pt=(x,y,d)=>G.p(x,y,d)
 B.poly([pt(-11.757,11.098,.154),pt(11.757,11.098,.154),pt(0,17.627,.154)],red,2,[0,0,11.733,0,5.864,3.213])
 for(const s of [-1,1]){
  const x=s*8.867
  G.block(x,-.141,.124,5.76,11.342,.147,red,2)
  curve(G,x,9.076,.249,1.429,.184,0x874433,{depth:.091})
  for(const t of [-1,1])G.block(x+1.521*t,-.062,.213,.178,9.19,.13,0x874433,2)
  G.beam([0,17.564,.227],[s*11.934,11.145,.227],.213,ivory,5)
  G.block(x,11.01,.22,6.163,.193,.52,ivory)
  G.block(x,.083,.267,1.542,2.599,.176,black)
  G.panel(x,.387,.369,1.121,1.973,ivory,11)
  G.block(x,2.773,.27,2.176,.291,.338,lintel)
 }
 const [a]=insetFrame(B,f,tx-3.164,tz-5.723,tx-3.164,tz+5.723)
 a.block(0,-.267,-2.938,11.497,17.244,6.239,brick,2)
 for(const s of [-1,1]){
  const [end]=insetFrame(B,a,5.742*s,2.975*(s-1),5.742*s,-2.975*(s+1))
  for(const y of [5.879,11.728])sash(end,0,y,.136,1.397,3.095,6)
  for(const y of [11.128,17.018])cornice(end,0,y,.12,5.984,lintel,stone,12)
  for(const X of [-2.313,2.312])end.block(X,-.185,.045,.369,16.801,.133,red,2)
 }
 for(const j of [-1,0,1]){
  const x=3.561*j,r=j?.754:1.081
  for(let k=0;k<5;k++)a.block(x,-.149,1.012+.255*k,2*r+.726,.845-k*.149,1.46,stone,4)
  a.block(x,.615,.227,r*2,3.08,.219,black)
  for(const k of [-1,1]){
   for(const y of [.889,1.615,2.52])a.block(x+k*r*.469,y,.345,r*.807,.637,.052,0x243630)
   a.block(x+k*r,.552,.357,.142,3.156,.314,ivory)
   if(!j)a.beam([x+k*1.28,1.749,.407],[x+k*1.28,.921,2.574],.031,iron,5)
  }
  a.block(x+.121,1.632,.428,.071,.379,.107,gold)
  fanlight(B,a,x,3.591,.341,r,brick,{rib:ivory,trim:red,lip:.082,bays:7})
  for(const y of [5.857,11.689]){
   sash(a,x,y,.227,1.244,2.954,6)
   if(y<7||!j)curve(a,x,y+3.046,.311,1.176,.105,0x883e31,{depth:.119,steps:18})
   else a.panel(x,y+3.721,.216,1.332,.861,ivory)
  }
 }
 for(const y of [5.331,11.121,17.036])cornice(a,0,y,.306,11.573,y<7?red:ivory,stone,y<7?0:31)
 for(const x of [-5.296,-1.795,1.795,5.296])a.block(x,5.019,.189,.266,11.527,.181,red,2)

 // Wooden clock stage, an octagonal belfry and a slightly domed roof.
 block(tx,16.923,tz,5.532,2.776,5.532,brick,2)
 block(tx,19.484,tz,5.989,.216,5.989,ivory)
 f.lathe(tx,tz,[[2.489,19.521],[2.519,19.912],[2.51,26.858],[2.792,27.088],[2.768,27.317],[2.342,27.413],[2.268,27.82],[1.943,28.36],[1.222,28.792],[.397,29.087],[.082,29.399]],ivory,8)
 function side(theta,r,l){
  const x=tx+r*sin(theta),d=tz+r*cos(theta)
  return insetFrame(B,f,x-l*cos(theta),d+l*sin(theta),x+l*cos(theta),d-l*sin(theta))[0]
 }
 for(let i=0;i<4;i++){
  const g=side(PI*i*.5,2.785,2.772)
  if(i===2)g.block(0,16.914,0,5.48,2.561,.156,ivory,1)
  g.beam([0,18.458,.098],[0,18.458,.227],1.107,black,26)
  timepiece(ctx,g,0,18.458,.238,1.053)
 }
 for(let i=0;i<8;i++){
  const p=side((i+.5)*PI/4,2.319,.963)
  p.block(0,19.703,.023,1.932,7.177,.124,ivory,1)
  for(const s of [-1,1]){
   const x=.867*s
   p.block(x,19.779,.117,.221,6.904,.29,ivory)
   p.block(x,26.351,.151,.309,.25,.347,stone)
  }
  p.panel(0,20.013,.128,1.27,5.455,iron)
  for(let k=0;k<34;k++){
   const w=k<30?1.253:2*Math.sqrt(.4096-((k-30)*.151)**2)
   p.block(0,20.043+.179*k,.175,w,.127,.183,black)
  }
  curve(p,0,25.448,.273,.644,.071,stone,{depth:.143})
  p.block(0,26.764,.171,2.209,.223,.487,ivory)
  for(const x of [-.728,-.252,.252,.728])p.block(x,26.514,.181,.085,.257,.292,ivory)
 }
 block(tx,29.26,tz,.056,1.389,.057,iron)
 block(tx,30.373,tz,1.311,.083,.058,gold)
 f.lathe(tx,tz,[[.056,29.327],[.189,29.481],[.066,29.704],[0,29.72]],gold,9)
}
