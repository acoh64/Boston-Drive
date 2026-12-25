import {fenestration} from '../curtain.js'
import {ink,rect} from '../../panels.js'
import {sign} from './signs.js'
import {passenger} from '../../passengers.js'

const {cos,PI}=Math
const bronze=0xa48665,slab=0xd2c9bf,cap=0x975035,muted=0x614736
const gray=0x908984,yellow=0xffc128,black=0x212527,iron=0x666864

function receiving(V,q){
 const {w,f}=q
 const {B}=V
 const tower=fenestration(q,9.461,33.962,{tint:bronze,tile:2,scale:1.805})
 const stone=fenestration(q,.456,9.475,{tint:slab,tile:5,scale:4.232})
 function window(x,y,W,H,detail=0){
  const e=y>9.461?tower:stone
  e.aperture(x,y,W,H,.205,{splay:.055,stone:slab})
  for(const s of [-1,1]){
   f.block(x+s*W*.485,y,-.169,.071,H,.095,0xede4d8)
   f.block(x,y+H*.5+s*(H/2-.029),-.141,W,.074,.062,0xb8af9c)
  }
  f.block(x,y-.113,.012,W+.299,.136,.344,slab,4)
  V.windows.open(f,x,y,-.196,W,H,detail===1?2:1,1)
  if(!detail)return
  B.poly([f.p(x-.142,y+H+.038,.046),f.p(x+.142,y+H+.038,.046),
   f.p(x+.249,y+H+.571,.046),f.p(x-.249,y+H+.571,.046)],slab,4)
 }
 for(let i=0;i<15;i++){
  const x=1.631+i*3.206
  for(let level=0;level<5;level++){
   const y=10.174+3.859*level
   window(x,y,1.532,2.463,1)
   if([1,6,12].includes(i))window(x+1.626,y,.602,1.911)
  }
  if(i<2||i>3)window(x,6.653,1.442,1.903)
  if(i<2||i>3&&i<13)window(x,3.625,1.387,1.717)
 }
 for(let i=0;i<25;i++)window(1.187+i*1.946,29.286,1.472,2.042)
 for(let j=0;j<6;j++)f.block(.198+j*9.628,9.64,.021,.262,19.308,.165,bronze,2)
 for(const [y,h,d,c]of [[2.827,.272,.111,gray],[5.725,.381,.214,slab],[9.089,.818,.216,slab],
  [9.862,.125,.261,0xeee8db],[28.548,.382,.217,gray],[28.956,.092,.241,slab],[31.608,.109,.238,cap],
  [31.741,.292,.318,cap],[32.173,.463,.47,muted],[32.584,.267,.577,cap],[32.882,.18,.787,0xbc784f],
  [33.076,.381,.563,cap],[33.463,.497,.251,muted]]){
  f.block(w*.5,y,.483*d,w+.134,h,d,c,4)
 }
 for(let i=0;i<w;i+=.351)f.block(i,31.937,.23,.128,.649,.393,0xdd9875)
 f.block(10.068,5.296,.253,6.028,.245,.736,0xaca393,4)
 for(let i=0;i<39;i++){
  const t=7.253+.146*i
  f.block(t,5.424,.637,.039,.988,.038,black)
 }
 f.block(10.082,6.381,.63,5.811,.073,.099,black)
 V.art.plate('United',710,76,(c,w,h)=>{
  ink(c,'MASSACHUSETTS   EYE   AND   EAR',w/2,h/2,43,w-15,'#454245','bold 48px Georgia')
 })(f,27.023,5.857,.103,12.51,.759)
 tower.finish();stone.finish()
}
function dock(V,q){
 const {w,f}=q
 const screen=fenestration(q,.423,33.975,{tint:bronze,tile:2,scale:1.799})
 for(const cx of [3.077,9.356]){
  screen.aperture(cx,3.341,5.24,4.301,5.336,{splay:.032,stone:gray})
  f.block(cx,2.389,-2.571,5.411,.988,5.836,gray,4)
  f.panel(cx,3.318,-5.334,5.396,4.402,0x2d2e2a,7)
  for(const s of [-1,1]){
   const X=cx+s*2.179
   f.block(X,2.602,.191,.351,1.077,.321,black)
   f.lathe(X,1.186,[[.114,2.27],[.111,3.539],[.094,3.599],[0,3.603]],yellow,9)
   f.block(cx+s*.726,7.32,-1.884,.229,.026,1.617,0xffedbf,16)
  }
  f.block(cx,3.088,.352,3.135,.078,.683,0x393938,4)
 }
 for(let i=0;i<4;i++)for(let j=0;j<6;j++){
  const x=1.501+3.066*i,y=10.051+3.792*j
  screen.aperture(x,y,1.43,2.122,.248)
  f.block(x,y-.134,.016,1.753,.17,.237,slab,4)
  V.windows.open(f,x,y,-.226,1.43,2.122,2,1)
 }
 screen.finish()
 for(const y of [8.661,32.13,33.119])f.block(w*.5,y,.111,w+.211,.477,.363,cap,4)
 f.block(w*.5,7.984,2.138,w+.228,.275,4.922,0x444544,7)
 f.block(w*.5,7.188,4.606,w+.196,.897,.119,0x343b44)
 V.lit.plate('MGH receiving',619,81,(c,w,h)=>{
  rect(c,0,0,w,h,'#173d60');ink(c,'MGH   RECEIVING DOCK',w/2,h/2,49,w-19,'#f0efde')
 })(f,w*.5,7.325,4.686,w-.494,.641)
 sign(V,f,w/2,4.793,.099,.768,.341,'STOP','#b32d19')
 for(const x of [.193,6.172,12.424]){
  f.block(x,2.316,4.421,.227,5.634,.196,iron)
  f.block(x,2.362,4.39,.337,2.099,.385,yellow)
  for(let j=0;j<5;j++)f.beam([x-.141,2.673+j*.332,4.586],[x+.144,2.811+j*.332,4.586],.061,black,5)
 }
 for(const i of [1,2,3,4,5]){
  const j=i*2.109
  f.beam([j,8.068,4.513],[j,11.341,.06],.027,iron)
 }
 const q2=V.along(-56.371,-10.836,-56.371,-17.593)
 q2.f.panel(q2.w*.5,.283,-.003,q2.w,33.667,0xa17d60,2)
}

function hoist(q,x){
 const {f}=q
 for(const t of [-1,1]){
  for(const z of [1.586,2.392])f.block(x+t*.448,4.362,z,.083,31.829,.075,iron)
  for(let j=0;j<27;j++){
   const y=4.463+j*1.148,X=x+t*.448
   f.beam([X,y,2.401],[x-t*.448,y+1.143,2.395],.027,iron)
   f.beam([X,y,t<0?1.598:2.391],[X,y+1.14,t<0?2.391:1.598],.029,iron)
   if(j%3===0)f.beam([X,y,1.61],[X,y,.016],.054,iron)
  }
 }
 f.block(x,5.738,2.417,1.639,1.14,.744,0xa93122)
 f.panel(x,6.302,2.827,.898,.438,0xc4d8a7)
 for(const t of [-1,1]){
  f.lathe(x+t*.474,2.251,[[.154,5.525],[.156,5.772]],black,9)
  f.block(x+t*.295,35.527,1.913,.229,.589,.661,yellow)
 }
}

function coned(f,x,z,y=0){
 f.block(x,y,z,.359,.057,.365,black)
 f.lathe(x,z,[[.128,y+.058],[.094,y+.252],[.081,y+.334,0xe9e1da],[.066,y+.463],
  [.054,y+.541,0xe7e2de],[.041,y+.697],[0,y+.701]],0xe14b1f,10)
}
function can(V,x,z,w,l,tone){
 const f=V.S.ground(x,z)
 f.block(0,.049,0,w,2.567,l,tone,4)
 f.block(0,2.566,0,w+.074,.11,l+.131,0x848687,4)
 for(const s of [-1,1]){
  f.block(0,.018,s*l/2,w+.071,.19,.121,0x59616a)
  for(let i=-w*.5+.202;i<w*.5;i+=.341)f.block(i,.17,s*l/2,.106,2.391,.076,tone)
  for(let j=-l/2+.182;j<l/2;j+=.291)f.block(w/2*s,.233,j,.112,2.3,.106,tone)
 }
 f.block(0,1.644,l*.5+.052,.846,.432,.081,0xe2d9c7)
 sign(V,f,0,1.747,l*.5+.101,.773,.193,'H-24')
}
function construction(V,q){
 const {f}=q
 for(let k=0;k<5;k++)hoist(q,2.678+k*10.783)
 for(let j=0;j<2;j++){
  const length=24.216,height=6.14+1.689*j
  const x0=j*length+.468
  f.block(x0+length/2,height,1.567,length,.214,3.235,0x51473d)
  for(let a=0;a<12;a++){
   const x=x0+2.018*a
   f.block(x+.996,height+.304,3.206,2.023,.828,.042,0x323636)
   for(const y of [.248,.764,1.242])f.block(x+1,height+y,3.242,2.075,.06,.062,yellow)
   f.block(x,height+.112,3.276,.057,1.186,.067,yellow)
   f.beam([x,height-.447,3.12],[x+1.93,height,3.118],.037,iron)
   if(a%3===0){
    f.beam([x,height,.045],[x,height-1.687,3.124],.069,iron)
    f.block(x,height-1.817,2.832,.199,2.065,.168,iron)
   }
  }
 }
 // Temporary ribbed storage in the three surveyed yard enclosures.
 can(V,-97.345,-5.121,15.133,2.096,0x8a9497)
 can(V,-78.579,-4.62,9.586,2.89,0x828d94)
 can(V,-86.489,-6.446,2.263,5.42,0xc6c3b6)
 for(let j=0;j<19;j++){
  const x=-116.019+j*2.829
  const k=V.S.ground(x,-2.576)
  k.block(0,-.116,0,.35,.289,.473,0x655745)
  k.block(0,0,0,.063,2.321,.062,iron)
  for(const y of [.116,1.17,2.305])k.block(1.413,y,0,2.844,.039,.036,iron)
  for(let i=0;i<13;i++)k.block(i*.216,0,0,.009,2.311,.009,gray)
  if(j%3===0){
   sign(V,k,.953,1.263,.031,1.181,.4,'NO PARKING','#f6f6ef','#96251a')
   coned(k,0,.53)
  }
 }
 const p=V.S.ground(-89.057,-1.97)
 passenger(V.B,p,0,.881,0,8123,{standing:true,turn:2.16,coat:0xd9811c,cap:0xe29c1c})
}
export function yard(V){
 const a=V.along(-118.274,-9.88,-68.974,-9.88)
 receiving(V,a);construction(V,a)
 V.along(-68.974,-9.88,-68.996,-10.896).f.panel(.51,0,0,1.034,33.97,bronze,2)
 dock(V,V.along(-68.996,-10.896,-56.37,-10.814))
 const {S}=V
 S.surface([[-118,-9.847],[-69,-9.847],[-56.37,-10.836],[-52.261,-10.704],[-52.261,-1.512],
  [-58.11,2.585],[-70.077,2.055],[-118.044,.956]],0xaca79d,4,.065)
 for(let j=0;j<4;j++){
  S.path(-66.726+j*3.476,-8.736,-66.726+j*3.476,-1.974,.083,0xe2dcb1,0,.082)
 }
 S.park(-65.16,-3.317,-.09,0,0xacadb1)
 S.park(-58.327,-3.124,2.931,3,0x514739)
}
export function parking(V,g){
 const {S}=V
 // Room for an accessible sidewalk behind the diagonal stalls.
 S.surface([[-51.792,1.796],[-12.284,1.812],[-10.242,6.415],[-31.86,6.514],[-51.747,5.63]],0x8a8077,4,.069)
 for(const x of [-47.366,-38.154,-29.948,-20.996,-12.297,-4.761]){
  const z=x>-12?2.954:.888
  const f=S.ground(x,z)
  const w=1.38
  f.block(0,.004,0,w,.088,w,0x624332,4)
  for(const a of [-1,1]){
   f.block(0,.064,w*.5*a,w+.132,.066,.133,0xb4a694,4)
   f.block(w*.5*a,.064,0,.127,.065,w-.096,0xb4a694,4)
  }
  S.tree(x,z,1.055+.111*cos(x*27.91),0x85a544)
  const tree=g.planted.at(-1)
  tree.nearKind=x< -29?9:3;tree.locust=x> -29;tree.sy=1.27+.084*cos(x)
 }
 const pitch=3.409
 for(let i=0;i<11;i++){
  const x=-46.624+pitch*i
  S.path(x,2.019,x+1.736,Math.min(6.188,5.452+i*.151),.078,0xe5e0d7,4,.092)
  const car=[null,null,[3,0xc2c6c9],[0,0x1a1d1d],null,[3,0x7d1f1b],[0,0xebe9e1],null,[3,0x242934],null][i]
  if(car)S.park(x+2.456,i<3?3.363:3.717,.426+(i%3===0?PI:0),...car)
 }
 for(const x of [-30.637,-27.092,-25.065])coned(S.ground(x,5.961),0,0,.073)
}
