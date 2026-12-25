import {sculpture} from '../../forms.js'
import {axis,apse,floorY as Y,radius} from './plan.js'
import {M,ebony,stone,cream,ivory,bronze,gold,iron} from './finishes.js'
import {archivolt,bookcase,doors,legend,post,windowBay,wallLight} from './details.js'
import {vault,span,spring} from './vault.js'

const {PI,sin,cos,abs}=Math
const blue=0x395269,rust=0xaf6442,onyx=0x322f27
const names=['LAPLACE','PLATO','KANT','MOLIÈRE','TITIAN','LEONARDO','LEIBNITZ','SHAKESPEARE','CERVANTES','CONFUCIUS',
 'SOCRATES','HOMER','ARISTOTLE','EUCLID','HERODOTUS','BACON','MILTON','LUTHER','MOSES','RAPHAEL','DANTE','CUVIER',
 'LINNAEUS','NEWTON','COPERNICUS','GALILEO','KEPLER','BEETHOVEN','HUMBOLDT','GUTENBERG','GOETHE','BUONARROTI']

function mantel(f){
 f.block(0,.006,.207,3.79,2.92,.414,stone,M.marble)
 f.block(0,.115,.42,2.11,1.327,.082,iron)
 for(const s of [-1,1]){
  f.block(s*1.315,.141,.493,.462,1.961,.067,rust,M.marble)
  f.block(s*1.395,.148,.478,.123,1.864,.139,cream)
 }
 f.block(0,1.534,.451,2.04,.144,.197,gold,M.brass)
 f.block(0,1.824,.471,3.322,.438,.132,rust,M.marble)
 for(let i=-6;i<=6;i++)f.block(i*.137,.172,.536,.036,.922,.036,bronze,M.brass)
 for(const y of [.235,.94,1.079])f.block(0,y,.531,1.931,.059,.044,bronze,M.brass)
 for(const y of [.077,2.354,2.609,2.804])f.block(0,y,.379,3.943,.094,.526,cream,M.marble)
}
// Two small, anonymous marble busts above the former Delivery Room
// and Children's Room doors. The scrolls and stone plinth sit on the lintel.
function bust(B,f,side){
 const {oval,loft}=sculpture(B,f)
 const hair=0xc2ad8b
 f.block(0,4.459,.315,.923,.311,.543,onyx,M.marble)
 f.block(0,4.734,.315,1.018,.079,.591,bronze)
 for(const s of [-1,1]){
  oval(.592*s,4.596,.368,.161,.155,.161,gold,8,5)
  oval(.594*s,4.59,.526,.074,.077,.038,onyx,8,5)
 }
 f.lathe(0,.316,[[.259,4.812],[.261,4.872],[.164,4.916],[.153,5.064]],cream,11,M.marble)
 loft('y',[[0,4.985,.335,.158,.122],[0,5.081,.326,.32,.179],[0,5.197,.316,.431,.159],
  [0,5.268,.321,.325,.122],[0,5.359,.316,.112,.089],[0,5.482,.316,.111,.095]],ivory)
 for(const s of [-1,1]){
  f.beam([s*.222,5.286,.427],[s*.014,5.043,.499],.037,cream,6)
  f.beam([s*.317,5.25,.412],[s*.095,5.061,.488],.019,stone,6)
 }
 const head=sculpture(B,{p:(x,y,z)=>f.p(x*.974+side*z*.224,y+5.56,.333+z*.974-side*x*.224)})
 head.oval(0,.081,-.027,.163,.205,.157,hair,11,7)
 if(side<0)head.oval(0,.119,-.171,.107,.125,.096,hair,9,6)
 head.loft('y',[[0,-.152,.095,.063,.08],[0,-.061,.067,.139,.139],
  [0,.072,.047,.156,.145],[0,.191,.044,.145,.139],[0,.246,.019,.079,.096]],ivory)
 head.oval(0,.021,.195,.027,.057,.048,cream,7,4)
 for(const s of [-1,1])head.oval(.069*s,.069,.177,.043,.019,.017,stone,7,4)
}
function sideDoor(B,f,side){
 f.block(0,.022,.061,2.82,4.18,.196,onyx,M.marble)
 doors(f,0,.16,2.49,3.66,ebony)
 for(const s of [-1,1]){
  post(f,1.473*s,.297,3.875,.205,onyx,gold)
  f.block(s*.614,1.548,.247,.454,.791,.091,gold,M.brass)
  f.block(s*.614,1.571,.278,.386,.735,.08,0x313e38)
 }
 for(const [y,w,t,col] of [[3.81,3.61,.182,onyx],[4.003,3.29,.226,bronze],[4.214,3.71,.166,onyx],[4.362,3.872,.097,gold]])
  f.block(0,y,.349,w,t,.657,col,M.marble)
 bust(B,f,side)
}
function portal(B,f,art){
 for(const s of [-1,1]){
  f.block(1.82*s,0,-.107,1.323,3.682,.281,stone,M.marble)
  f.block(1.31*s,0,.211,.33,3.326,.589,cream,M.marble)
  for(const a of [1.17,1.41,1.52])f.block(s*a,0,.342,.057,3.347,.363,ivory)
 }
 f.block(0,3.254,.193,3.413,.486,.541,stone,M.marble)
 f.block(0,3.751,.252,3.653,.173,.865,cream,M.marble)
 f.block(0,3.897,.312,3.426,.113,.694,ivory)
 f.block(0,3.99,.023,2.034,2.88,.057,ebony,M.oak)
 doors(B.frame(0,-14.158,1,0,Y+4.011),0,0,1.945,2.726)
 for(let i=-6;i<=6;i++){
  const a=i*.238
  f.lathe(a,.578,[[.079,3.958],[.098,4.074],[.062,4.184],[.093,4.343],[.033,4.633],[.083,4.746]],ivory,8)
 }
 f.block(0,4.716,.579,3.263,.141,.19,cream)
 archivolt(B,f,0,6.732,1.032,.159,.114,.113,cream)
 const {oval}=sculpture(B,f)
 oval(0,5.899,.114,.609,.609,.297,gold,22,10)
 f.block(0,5.821,.412,1.65,.099,.072,bronze,M.brass)
 legend(art,'G R A N D   S T A I R')(f,0,3.335,.473,2.207,.303)
}

function pier(f,a,z){
 f.block(a,0,z+.172,.672,spring,.431,stone,M.marble)
 f.block(a,.237,z+.381,.519,7.639,.036,0xdac299,M.marble)
 for(const [y,h,w,l,c] of [[0,.257,.791,.59,rust],[2.824,.143,.814,.601,cream],
  [7.44,.071,.742,.472,cream],[7.652,.213,.807,.479,stone],[7.89,.175,.913,.593,cream],
  [8.088,.116,.833,.492,ivory],[8.403,.182,.996,.517,stone],[8.584,.171,1.041,.676,cream]])
  f.block(a,y,z+l*.5,w,h,l,c,M.marble)
 for(const s of [-1,1])wallLight(f,a+s*.139,3.09,z+.44)
}
function bay(B,f,art,width,number,{east=false,portalBay=false,side=false,fire=false,blank=false,panels=false}={}){
 const w=width+.018
 if(portalBay)portal(B,f,art)
 const y=portalBay?3.693:0
 f.block(0,y,-.121,w,spring+.38-y,.239,0xc5aa81,M.marble)
 const r=Math.min(width*.354,1.645)
 if(east)windowBay(B,f,0,3.068,6.828,r,.044)
 else if(!portalBay&&!blank){
  f.panel(0,3.076,.037,r*2,3.752,0xd9bf95)
  for(let i=0;i<20;i++){
   const point=t=>f.p(cos(t*PI/20)*r,6.828+sin(t*PI/20)*r,.037)
   B.poly([f.p(0,6.828,.037),point(i),point(i+1)],0xd9bf95)
  }
 }
 if(!blank){
  archivolt(B,f,0,6.828,r,.151,.152,.173,cream)
  archivolt(B,f,0,6.828,r+.177,.054,.179,.113,ivory)
  for(const s of [-1,1])f.block((r+.079)*s,3.018,.086,.157,3.821,.182,cream,M.marble)
 }
 for(const [y,h,l,c] of [[8.511,.293,.267,stone],[8.341,.123,.189,cream],[8.616,.099,.38,ivory],
  [8.293,.03,.199,gold],[8.462,.039,.222,gold]])
  f.block(0,y,l*.5,w,h,l,c)
 legend(art,names[number],'','#654729')(f,0,8.312,.21,2.144,.259)
 if(portalBay)return
 if(side){sideDoor(B,f,number>16?-1:1);return}
 f.block(0,2.731,.14,w,.421,.32,blue)
 for(const y of [2.816,3.037,3.104])f.block(0,y,.321,w,.036,.083,gold,M.brass)
 if(fire)mantel(f)
 else bookcase(f,art,0,0,w-.379,number*3,2.787,panels)
}
export function batesHall(B,art){
 const f=B.frame(0,0,1,0,Y)
 const near=axis-radius,far=axis+radius
 f.block(0,-.098,-axis,2*apse,.083,2*radius,0xc1a281,M.floor)
 for(let i=0;i<55;i++){
  const a=(i-27)*span/5
  for(let j=0;j<13;j++){
   const z=-axis+(j-6)*radius*2/13
   const p=(u,v)=>f.p(a+u*span/10,0,z+v*radius/13)
   B.poly([p(-1,1),p(1,1),p(1,-1),p(-1,-1)],0xc1a281,M.floor)
  }
 }
 for(const side of [-1,1]){
  const d=side>0?far:near
  for(let i=-5;i<=5;i++){
   const a=i*span,g=B.frame(a,-d,side,0,Y)
   bay(B,g,art,span,i+(side>0?16:5),{
    east:side<0,portalBay:side>0&&!i,side:side>0&&abs(i)===4,fire:side>0&&abs(i)===3
   })
  }
  const e=B.frame(0,-d,side,0,Y)
  for(let i=-5.5;i<=5.5;i++)pier(e,i*span,0)
 }
 // Facets carry the panels and bookcases. The barrel itself resolves
 // into two hemispheres, with a daylight apse towards Blagden Street.
 for(const side of [-1,1]){
  const delta=PI/5,apothem=radius*cos(delta*.5),w=2*radius*sin(delta*.5)
  for(let i=0;i<5;i++){
   const a=(i+.5)*delta,x=side*(apse+apothem*sin(a)),z=-axis+apothem*cos(a)
   const g=B.frame(x,z,-cos(a),side*sin(a),Y)
   bay(B,g,art,w,22+i+(side>0?5:0),{east:side<0,panels:side<0,blank:side>0&&i===2})
   if(i>0)pier(g,w*.5*side,0)
   B.poly([f.p(side*apse,0,-axis),g.p(-w*.5,0,0),g.p(w*.5,0,0)],0xc1a281,M.floor)
  }
 }
 vault(B,f)
}
