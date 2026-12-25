import {stonework} from '../stonework.js'
import {timepiece} from './timepiece.js'
import {insetFrame,windowUnit,balustrade,cornice,fanlight,gilded,pediment} from './elevations.js'
import {boxFlowers,doorTree} from './sidewalk.js'
import {rect,ink} from '../panels.js'

const {sin,cos,PI,round}=Math
const ash=0x916c57,sand=0xb08a71,brown=0x78543e,shade=0x583e34,black=0x282320
const granite=0xa69786,cream=0xd6c9b2,brass=0xdfb96b,dark=0x342823

function glass(ctx){
 return ctx.signs.plate('memorial-windows',127,357,(c,w,h)=>{
  rect(c,0,0,w,h,'#29252a')
  const colors=['#dcb334','#834731','#52757b','#536982','#bb8b58','#738151','#f4d984','#3e5569']
  for(let j=0;j<13;j++)for(let i=0;i<5;i++){
   const x=i*24+14,y=j*27+15
   c.beginPath();c.moveTo(x-11,y);c.lineTo(x,y-13);c.lineTo(x+11,y);c.lineTo(x,y+13)
   c.fillStyle=colors[(3*i+5*j+round(8*sin(j)+8))%8];c.fill()
  }
  c.beginPath();c.ellipse(w/2,h*.506,36,117,0,0,2*PI)
  c.fillStyle='#365e69';c.fill()
  c.strokeStyle='#b88c42';c.lineWidth=4;c.stroke()
  for(let i=0;i<11;i++){
   c.beginPath();c.moveTo(61,155)
   c.quadraticCurveTo(i<6?23:104,112+i*5,64,87+i*11)
   c.lineWidth=4;c.strokeStyle=i%2?'#a9bd93':'#d5d0ad';c.stroke()
  }
  c.beginPath();c.arc(64,137,16,0,2*PI);c.fillStyle='#e3bd62';c.fill()
  for(let i=-3;i<=3;i++){
   c.beginPath();c.moveTo(64,158);c.quadraticCurveTo(41+i*4,188,64+i*8.3,258-i*i)
   c.strokeStyle=i%2?'#e5b676':'#678c87';c.lineWidth=7;c.stroke()
  }
  for(let y=46;y<h;y+=44)rect(c,0,y,w,3,'#30292c')
  for(let x=23;x<w;x+=80)rect(c,x,0,3,h,'#30292c')
 })
}
export function houseSteps(f,x,z,N,height,width,depth,sides=[-1,1],rail=black){
 const step=depth/N,h=height/N
 for(let k=0;k<N;k++){
  f.block(x,-.164,z+(N-k-.5)*step,width,h*(k+1)+.164,step+.018,granite,5)
  f.block(x,h*(k+1)-.048,z+(N-k)*step,width,.059,.065,cream)
 }
 for(const a of sides){
  const u=x+a*(width*.5-.114)
  for(let k=0;k<=4;k++){
   const Y=.12+height*k/4,d=z+depth*(1-k/4)
   f.block(u,Y-.184,d,.038,1.078,.039,rail)
   f.block(u,Y+.865,d,.067,.082,.067,rail)
  }
  f.beam([u,1.039,z+depth],[u,height+1.039,z],.035,rail,6)
 }
}
function belfry(ctx,x,z){
 const {f,B}=ctx,{ring,column,curve}=stonework(B)
 // Shield the low-resolution faces of the spire with square masonry,
 // four louver frames, clocks, an octagonal lantern and a tapered finial.
 f.block(x,15.628,z,9.912,11.996,9.912,ash,5)
 f.block(x,26.803,z,8.032,8.171,8.032,0x785543,5)
 f.block(x,34.554,z,6.46,3.387,6.46,brown,5)
 function side(j,r,n=4){
  const a=j*2*PI/n,X=x-r*sin(a),Z=z+r*cos(a)
  return insetFrame(B,f,X-.5*cos(a),Z-.5*sin(a),X+.5*cos(a),Z+.5*sin(a))[0]
 }
 for(let j=0;j<4;j++){
  const w=9.96,g=side(j,4.981),{block,panel}=g
  block(0,16.646,-.249,w,10.147,.59,ash,5)
  for(const s of [-1,1])for(let a=0;a<14;a++)block(4.558*s,17.703+.619*a,.056,a%2?.934:.636,.381,.372,sand,5)
  curve(g,0,22.447,.314,2.468,.283,brown,{depth:.336})
  for(const s of [-1,1])block(s*2.581,16.992,.126,.286,5.511,.285,sand,5)
  windowUnit(g,0,18.627,.122,1.663,4.005,brown,{frame:black,sashes:2,muntins:true})
  fanlight(B,g,0,22.646,.141,.848,ash,{trim:brown,depth:.221})
  cornice(g,0,26.887,.155,w+.269,ash,sand,29)
  const b=side(j,4.063)
  b.block(0,26.844,-.087,8.391,7.526,.228,ash,5)
  b.block(0,26.921,.144,8.654,.229,.451,brown)
  for(const sign of [-1,1]){
   column(b,sign*2.63,.258,27.163,6.011,.368,ash,sand)
   b.block(sign*3.602,27.048,.034,.688,6.243,.369,brown,5)
   b.block(sign*3.607,33.178,.084,.915,.267,.564,sand)
  }
  b.panel(0,27.968,.096,2.439,4.079,0x312823)
  for(let i=0;i<10;i++)b.block(0,28+i*.377,.176,2.241,.138,.186,0x766250)
  fanlight(B,b,0,31.914,.116,1.192,brown,{trim:sand,bays:3})
  cornice(b,0,34.331,.174,8.481,brown,sand,24)
  const c=side(j,3.322)
  pediment(B,c,0,34.571,.181,6.73,3.427,ash)
  ring(c,0,35.917,.276,0,1.526,shade,26)
  ring(c,0,35.917,.349,1.192,.163,sand,24)
  timepiece(ctx,c,0,35.917,.377,1.064)
 }
 f.lathe(x,z,[[3.311,37.537],[3.436,38.126],[2.872,38.322],[2.879,42.997],[3.313,43.215],[3.211,43.572],[2.588,44.242],[2.313,44.563]],ash,8,5)
 for(let i=0;i<8;i++){
  const b=side(i+.5,2.734,8)
  b.panel(0,38.461,.023,1.296,3.048,0x42332b)
  column(b,-.932,.086,38.163,4.771,.179,sand,ash)
  fanlight(B,b,0,41.558,.053,.655,ash,{trim:sand,bays:2})
  cornice(b,0,43.227,.113,2.461,ash,sand,6)
  const a=PI*i/4
  f.beam([x+2.157*sin(a),44.617,z+2.157*cos(a)],[x,57.347,z],.061,0x876149,4)
 }
 f.lathe(x,z,[[2.388,44.246],[2.151,44.531],[.177,56.726],[.33,56.819,brass],[.102,57.083,brass],[.054,58.104,brass]],0xb39474,8,5)
 f.beam([x-.819,57.681,z],[x+.977,57.681,z],.044,brass)
 B.poly([f.p(x+.5,57.713,z),f.p(x+1.178,58.029,z),f.p(x+1.178,57.307,z)],brass)
}
function arlington(ctx,q){
 const {f,B}=ctx,{block,panel}=f
 const {curve,ring,column}=stonework(B)
 const w=q.width
 const tiffany=glass(ctx)
 block(0,-.341,-.204,w,20.421,.726,ash,5)
 block(0,.01,.237,w,2.165,.878,brown,4)
 for(let i=-2;i<=2;i++){
  const x=i*5.378
  for(let k=0;k<2;k++){
   const y=k?9.916:3.043,h=k?5.284:3.916
   block(x,y-.074,.214,2.331,h+.12,.211,shade)
   tiffany(f,x,y,.343,2.015,h,0xadaca6)
   fanlight(B,f,x,y+h,.368,1.128,brown,{trim:sand,bays:3})
   block(x,y-.188,.416,2.948,.178,.389,sand,4)
   for(const s of [-1,1])block(x+s*1.23,y,.262,.246,h,.419,brown,5)
  }
  for(let s of [-1,1])block(x+s*2.382,1.961,.237,.596,16.972,.586,ash,5)
 }
 for(let y of [2.361,9.041,18.417,19.641])cornice(f,0,y,.368,w,sand,brown,round(w*2.135))
 block(0,.017,1.318,w,.161,2.116,0x697444)
 balustrade(f,0,.143,2.231,w,1.337,black)
 for(let i=0;i<7;i++)block((i-3)*4.837,.12,2.194,.421,1.551,.437,shade,4)
 for(let i=0;i<13;i++)ctx.outside.lathe((i-6)*2.164,1.397,[[.283,.114],[.638,.457],[.521,.897],[.117,1.244]],i%2?0x405c31:0x536537,6)
 // The church faces the Public Garden across Arlington, perpendicular to Boylston.
 const [g,W]=insetFrame(B,f,23.294,-3.917,23.294,-19.987)
 g.block(0,1.373,-.092,W,14.702,.542,ash,5)
 g.block(0,-.228,-.054,W,2.504,.773,shade,4)
 g.block(0,15.53,-1.303,W+.227,.828,3.758,sand,5)
 for(let s of [-1,1]){
  g.block(s*8.862,-.093,-2.726,2.118,15.266,1.011,ash,5)
  column(g,s*3.251,.516,2.136,12.659,.482,ash,sand)
  g.block(s*6.937,2.165,.249,1.024,12.553,.994,ash,5)
  windowUnit(g,s*5.596,3.926,.195,1.813,3.804,brown,{frame:black,muntins:true})
  windowUnit(g,s*5.596,10.821,.206,2.049,1.669,brown,{frame:black,sashes:2,muntins:true})
  g.block(s*5.591,10.391,.184,2.523,.236,.562,sand)
  g.lathe(s*2.807,.544,[[.076,2.183],[.059,6.947],[.155,7.121],[.213,7.378,0xffebb1,16],[.115,7.577,0xffebb1,16],[.031,7.622]],dark,8)
  boxFlowers(ctx.micro,g,s*3.105,.419,2.318,1.113,shade)
 }
 const flag=ctx.signs.plate('sanctuary',84,158,(c,W,H)=>{
  const colors=['#bb3643','#e88f41','#efbd4c','#438b62','#4875b4','#764982']
  colors.forEach((color,j)=>rect(c,j*14,0,14,H,color))
 })
 flag(g,5.586,4.135,.382,1.666,3.279)
 const label=ctx.print.plate('church',162,216,(c,W,H)=>{
  rect(c,0,0,W,H,'#372f28')
  ink(c,'ARLINGTON',81,32,22,142,'#f3e3b9','bold 27px Georgia')
  ink(c,'STREET CHURCH',81,62,19,142,'#f3e3b9','bold 21px Georgia')
  for(let j=0;j<7;j++)rect(c,24,94+12*j,103-(j%3)*11,4,'#d7bf9c')
 })
 label(g,-5.595,4.072,.397,1.627,2.149)
 g.block(0,1.953,.185,3.996,7.224,.432,dark)
 for(let i=-1.5;i<=1.5;i++)for(let j=0;j<3;j++){
  g.block(i*.942,2.5+2.057*j,.397,.849,1.961,.106,black)
  g.block(i*.942,2.689+2.057*j,.449,.614,1.602,.09,0x38302a)
 }
 g.block(0,9.028,.372,4.314,.287,.627,brown)
 fanlight(B,g,0,9.393,.348,1.981,ash,{rib:shade,trim:brown,mid:true})
 curve(g,0,9.382,.697,2.331,.218,sand)
 for(const s of [-1,1])column(g,s*2.214,.416,2.073,7.346,.21,brown,sand)
 pediment(B,g,0,15.667,.733,16.119,3.319,sand)
 cornice(g,0,15.732,.784,16.25,ash,sand,31)
 ring(g,0,16.995,.809,0,.832,0x526368)
 ring(g,0,16.995,.862,.826,.19,brown)
 houseSteps(g,0,.483,13,2.186,7.757,4.364,[-1,-.316,.316,1])
 // Returns tie the tower to the nave behind the projecting portico.
 for(const s of [-1,1]){
  const d=s>0?-2.926:-21.036
  block(18.946,-.261,d,8.493,16.517,2.39,ash,5)
  block(18.947,1.971,d+s*1.227,8.49,.271,.491,brown)
  cornice(f,18.94,16.292,d+1.185,8.723,ash,sand,24)
  for(let i=0;i<2;i++){
   const a=17.321+3.27*i
   if(s<0)continue
   windowUnit(f,a,4.36,d+1.331,1.413,5.357,brown,{sashes:2,muntins:true,frame:black})
   fanlight(B,f,a,9.705,d+1.373,.698,ash,{trim:brown})
   for(let t=0;t<6;t++)block(22.481,2.776+t*1.941,d+1.206,t%2?.653:.882,.421,.188,sand,5)
  }
 }
 belfry(ctx,17.918,-11.987)
}

function gallery(ctx,q,glassEntry,glassWall){
 const {B,f,glass,r}=ctx
 const {block,beam,panel}=f
 const {column,ring}=stonework(B)
 const brick=0x954330,buff=0xb68c72,shade=0x65493e
 const w=q.width
 block(0,8.576,-.337,w,11.847,1.031,brick,2)
 block(0,0,-1.142,w,2.037,2.544,brown,5)
 r.block(0,1.768,-2.379,w,.365,5.178,cream)
 r.block(0,1.923,-4.806,w,7.372,.282,0x8d745f)
 r.block(0,8.241,-2.617,w,.44,5.629,0xac8569)
 for(let s of [-1,1]){
  block(s*8.776,1.974,-.288,8.558,7.028,.979,brick,2)
  for(let j of [0,1]){
   const x=s*(6.733+j*4.198)
   for(let k=0;k<2;k++){
    const y=2.887+8.28*k
    windowUnit(f,x,y,.34,2.237,4.537,buff,{frame:black,sashes:2,muntins:true,divide:.47})
    fanlight(B,f,x,y+4.54,.355,1.119,brown,{alt:ash,trim:buff,bays:5})
    for(const u of [-1,1])column(f,x+1.273*u,.546,y-.018,4.741,.154,buff,sand)
   }
  }
  for(let i=0;i<2;i++)column(f,s*(4.071-i*1.079),.729,2.136,16.103,.339,buff,cream)
  block(s*4.028,1.939,.327,.879,17.337,.899,buff,5)
  for(let j=0;j<14;j++)block(s*(w/2-.46),2.082+j*1.183,.23,j%2?.953:.728,1.154,.463,ash,5)
 }
 block(0,8.848,.186,8.471,9.733,.43,buff,5)
 windowUnit(f,0,10.706,.461,4.706,4.827,brown,{frame:black,sashes:4,muntins:true})
 fanlight(B,f,0,15.523,.485,2.348,ash,{trim:brown,bays:7,mid:true})
 cornice(f,0,19.603,.296,w,sand,brown,52)
 cornice(f,0,10.069,.387,w,ash,buff,52)
 pediment(B,f,0,19.643,.537,11.037,3.383,brown)
 ring(f,0,20.851,.614,0,.903,0x503d33)
 ring(f,0,20.851,.62,.932,.147,buff)
 const grill=0x33302d
 glassEntry(ctx,0,2.146,1.184,4,5.194,3.115,grill)
 glassWall(ctx,0,5.318,1.173,5.203,3.234,4,2,grill)
 block(0,5.285,2.317,6.239,.131,2.931,grill)
 glass.panel(0,5.384,3.698,6.157,.794,0xfcfcf5)
 for(let s of [-1,1]){
  beam([s*2.709,7.244,.746],[s*2.709,5.249,3.592],.038,black)
  block(s*2.665,2.086,.788,.248,6.671,1.228,grill)
  r.block(s*3.625,2.153,-1.823,1.358,6.666,6.039,0x8d604b)
 }
 houseSteps(f,0,1.198,12,2.14,6.275,4.031,[-1,0,1])
 for(const s of [-1,1]){
  block(s*3.39,-.1,3.253,.576,2.438,4.435,sand,5)
  block(s*3.394,2.246,3.278,.699,.151,4.614,cream,5)
  doorTree(ctx.outside,s*4.191,5.418)
  for(let i=0;i<4;i++){
   const x=s*(5.514+i*2.116)
   block(x,-.131,5.626,2.099,.743,1.164,granite,5)
   f.lathe(x,5.642,[[.522,.55],[.818,.881],[.756,1.427],[.234,1.78]],0x455835,8)
  }
  block(s*8.432,-.111,2.462,9.381,.248,5.223,0x6a7746)
  // Cylinders of blown glass on three tiers inside the old museum.
  for(let h=0;h<4;h++){
   const x=s*(1.072+.366*(h%2))
   const z=-2.514+h*.46
   r.beam([x,8.537,z],[x,5.723,z],.018,brass,6)
   r.lathe(x,z,[[.034,5.111],[.437,5.445],[.425,5.777],[.037,6.241]],0xffd99e,9,16)
  }
 }
 block(0,8.481,.836,6.39,1.268,1.368,shade,5)
 gilded(ctx,f,'R H',0,8.587,1.548,2.191,1.162,'#fff3d2','58px Georgia,serif')
}

function eastEntrance(ctx,q,glassEntry,glassWall){
 const {f,r,B}=ctx,{block}=f
 const cream=0xe0dcd0,stone=0xc3bbaa,iron=0x2a2727,white=0xf6f0df
 const h=q.height,w=q.width
 r.block(0,.112,-2.872,w,1.033,6.172,stone,5)
 r.block(0,1.003,-5.832,w,9.576,.323,0x75624f)
 r.block(0,9.017,-2.86,w,.475,6.453,cream)
 block(0,9.38,-.704,w,1.766,2.273,cream,5)
 for(let i=-1;i<=1;i++){
  const x=i*4.014
  glassEntry(ctx,x,1.186,-1.762,2,2.818,2.786,iron)
  glassWall(ctx,x,4.046,-1.763,2.764,5.463,6,10,iron,.066)
  block(x,3.863,-1.706,3.228,.771,.285,iron)
  for(let j=0;j<7;j++)for(let k=0;k<2;k++){
   const X=x+(j-3)*.402
   block(X,3.977+k*.277,-1.557,.328,.191,.079,0x6c5c45)
   block(X,4.024+k*.277,-1.521,.211,.104,.029,iron)
  }
  block(x,8.981,-.601,.491,.097,.38,0xffe6b1,16)
 }
 for(let i=-1.5;i<2;i++){
  const x=i*4.014
  block(x,1.144,-.643,1.194,8.568,2.118,cream,5)
  for(let j=0;j<11;j++)block(x+(j-5)*.108,1.421,.423,.051,7.724,.031,stone,0,.951)
  for(let y of [1.185,9.099,9.298])block(x,y,-.367,1.273,.174,1.818,white)
 }
 for(const s of [-1,1]){
  block(s*7.654,-.151,-.757,1.979,10.856,2.271,cream,5)
  block(s*7.003,.039,1.352,1.648,1.387,2.721,stone,5)
  boxFlowers(ctx.micro,ctx.outside,s*7.022,1.496,1.443,1.412,shade)
 }
 houseSteps(f,0,.218,7,1.167,12.897,2.296,[-1,-.321,.321,1])
 cornice(f,0,11.081,.367,w+.282,cream,stone,31)
 gilded(ctx,f,'501   BOYLSTON',0,9.832,.478,5.398,.769,'#4b4644','59px Georgia')
 // The continuous office floors span both storefront wings.
 const X0=-51.883,N=24,W=102.662,NW=W/N
 block(X0+W*.5,10.831,-2.146,W,31.864,.855,cream,5)
 for(let j=0;j<N;j++){
  const x=X0+(j+.5)*NW
  const tint=(j===0||j===N-1)?0xc6c2b5:cream
  block(x-NW*.5,10.551,-1.636,1.027,32.244,.866,tint,5)
  for(let k=0;k<8;k++)windowUnit(f,x,11.32+k*3.94,-1.486,2.914,2.326,stone,{frame:0x465056,sashes:3,divide:.656,muntins:true})
 }
 for(const y of [11,42.24])cornice(f,X0+W*.5,y,-1.365,W,tint(y),stone)
 function tint(y){return y===11?stone:white}
}
export function gardenEnd(ctx,q,entry,wall){
 switch(q.opt.design){
  case 'arlington':arlington(ctx,q);return true
  case 'museum':gallery(ctx,q,entry,wall);return true
  case 'five01':eastEntrance(ctx,q,entry,wall);return true
 }
 return false
}
