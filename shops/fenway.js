import {fenwayDiner} from './tastySigns.js'
import {ink,rect} from '../panels.js'
import {stonework} from '../stonework.js'
import {dice} from '../architectural.js'
import {upper,windowUnit,balustrade,cornice,gilded,insetFrame} from './elevations.js'
import {atTable} from './guests.js'
import {bistro,mannequin} from './showcases.js'
import {doorTree} from './sidewalk.js'

const {abs,cos,sin,min,max,round,PI,hypot}=Math
const edge=0x858786,slate=0x38414a,iron=0x26282c,white=0xf3f1e9,off=0xe1dacc,carbon=0x1d2227
const stone=0xb2ab9c,smoke=0x5e6463,cherry=0xc62b32,orange=0xe57e29,aqua=0x5b8884
const oak=0xa1754f,honey=0xbb905d,brown=0x5e4131,brick=0x9f5746,warm=0xffdb8c
function globe(c,x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill()
}
function bullseye(ctx){
 return ctx.signs.plate('red-bullseye',274,274,(c,W,H)=>{
  for(const [r,col] of [[136,'#ed2026'],[91,'#fff'],[46,'#ed2026']])globe(c,W/2,H/2,r,col)
 })
}
function curtain(f,x,y,d,w,h,n,k,frame=slate,shade=0x627b84,inset=.028){
 const {panel,block}=f
 const W=w/n,H=h/k
 for(let j=0;j<k;j++){
  for(let i=0;i<n;i++){
   const x0=x+w*((i+.5)/n-.5),y0=y+j*H
   panel(x0,y0,d,W+.033,H+.003,0xfaf9f4,11,.834+.121*sin(x0*y0+.45))
   block(x0,y0+H*.669,d+inset,W,.056,.107,frame)
   block(x0,y0+H*.816,d+inset,W,H*.171,.124,shade,0,.8+.127*sin(j+i))
   block(x0-W/2,y0,d+inset,.086,H,.181,frame)
  }
  block(x,y+j*H,d+.089,w,.103,.301,frame)
 }
 block(x+w*.5,y,d+inset,.106,h,.179,frame)
 block(x,y+h,d+.081,w,.128,.277,frame)
}
function target(ctx,q,entry,wall,atrium){
 const {B,f,panes,r,detail,glass}=ctx
 const {p,block,panel,beam}=f,w=q.width,l=-w/2,bull=bullseye(ctx)
 atrium(ctx,q)
 // Target is above street level. A bank of escalators runs to the sales
 // floor. The storefront glass continues around the corner onto Kilmarnock.
 r.block(0,0,-q.depth+.177,w,11.772,.178,0x383635)
 for(let i=0;i<6;i++){
  const x=(i-2.5)*3.209
  r.block(x,.042,-4.837,1.144,10.736,.487,off)
  for(let j=0;j<5;j++)r.block(x,6.723+j*.837,-4.528,3.039,.767,.077,j%3?0xe8e7d7:0xcac7bc)
  r.block(x,10.171,-4.36,3.178,1.177,.307,cherry)
 }
 r.block(0,5.504,-3.955,w,.504,2.759,stone)
 r.block(0,5.902,-2.664,w,.354,.158,cherry)
 for(let i=0;i<5;i++){
  r.block(0,11.387,-.667-i*.842,w-.596,.091,.096,white,32)
  r.block(4.946,4.961,-.667-i*.823,9.137,.087,.122,white,32)
 }
 for(let i=0;i<2;i++){
  const z=-1.419-i*1.607
  for(let j=0;j<33;j++){
   const y=.093+j*.176,x=1.476-j*.291
   r.block(x,y,z,.305,.196,1.139,0x7a766d)
   detail.block(x+.142,y+.189,z,.031,.02,1.032,0xf3d25c)
  }
  for(const s of [-1,1]){
   const d=z+s*.583
   for(const y of [-.064,.811])r.beam([1.688,y+.242,d],[-8.047,y+6.033,d],.079,y<0?smoke:iron,6)
   r.beam([1.947,1.036,d],[2.253,.488,d],.051,iron,8)
   r.beam([1.565,1.043,d],[1.986,1.043,d],.065,iron,8)
  }
 }
 for(let i=0;i<8;i++){
  const x=4.367+i*.506
  r.block(x,.126,-3.535,.526,.14,.692,iron)
  r.block(x,.266,-3.54,.556,.504,.641,cherry)
  detail.block(x,.72,-3.226,.511,.058,.129,iron)
 }
 wall(ctx,-4.333,.103,.066,w-8.708,5.386,6,2,slate,.089)
 wall(ctx,5.653,2.856,.06,w-11.342,2.613,5,1,slate,.088)
 doorTree(ctx.outside,1.34,.908)
 doorTree(ctx.outside,9.242,.854)
 entry(ctx,5.598,.132,.04,8,7.878,2.67,slate)
 wall(ctx,0,6.392,.094,w-.123,5.68,11,2,0x525b65,.103)
 block(0,5.482,.136,w,.872,.44,slate)
 block(0,5.397,.267,w,.119,.339,edge)
 block(0,12.018,.096,w,.479,.583,slate)
 for(let i=0;i<4;i++)block((i-1.5)*w/3,0,.127,.263,12.368,.299,slate)
 block(5.381,3.533,1.468,9.044,.207,3.093,slate)
 for(let i=0;i<7;i++)beam([1.32+i*1.361,3.729,2.926],[1.32+i*1.361,5.434,.191],.037,edge)
 block(5.55,3.646,2.839,8.484,.877,.076,0x292c2e)
 gilded(ctx,f,'target',5.774,3.685,2.899,3.384,.825,'#fe373a','bold 73px Arial')
 bull(f,3.521,3.752,2.911,.734,.734)
 bull(f,-5.157,1.31,.353,3.672,3.672)
 gilded(ctx,f,'Pharmacy',-4.979,5.616,.379,4.476,.568,'#ff4639')
 gilded(ctx,f,'target',.42,7.318,.428,9.731,3.654,'#f3282c','bold 76px Arial')
 bull(f,-6.329,7.826,.466,2.929,2.929)
 // Curve tangent to the sidewalk and to the return wall, sampled from
 // the individual survey edges. Face coordinates are relative to Target.
 const arc=[[-5.234,-10.931],[-5.368,-7.46],[-5.333,-5.129],[-4.491,-2.747],[-2.509,-.729],[0,.034]]
 for(let j=1;j<arc.length;j++){
  const [a,b]=arc[j-1],[c,d]=arc[j],[edge,L]=insetFrame(B,f,l+a,b,l+c,d)
  edge.block(0,-.279,-.051,L,.727,.329,slate)
  curtain(edge,0,.398,.18,L,11.737,max(1,round(L/2.01)),2)
  edge.block(0,5.392,.283,L+.116,.928,.474,slate)
  edge.block(0,12.03,.263,L+.083,.529,.528,slate)
  curtain(edge,0,12.42,.177,L,42.275,max(1,round(L/2.024)),12,0x4f5b61,0x536c74)
  if(j===4)bull(edge,0,7.486,.356,2.462,2.462)
 }
 curtain(f,0,12.491,.08,w,42.214,11,12,0x465459,0x536d78)
 for(const x of [-8.58,8.419]){
  beam([x,6.779,.132],[x,6.779,2.366],.044,smoke,6)
  const [v]=insetFrame(B,f,x,.668,x,2.249)
  v.block(0,2.844,0,1.661,3.937,.057,cherry)
  for(const s of [-1,1]){
   const [side]=insetFrame(B,f,x,s===1?.668:2.249,x,s===1?2.249:.668)
   bull(side,0,4.068,.052,1.361,1.361)
  }
 }
}

// The glass slab of the Van Ness offices sits over a lower retail plinth.
function vanNess(ctx,q){
 const {f}=ctx,w=q.width,e=q.axis,{block}=f
 const main=q.street==='Boylston Street'
 if(!main){
  curtain(f,0,q.height,.215,w,8.158,round(w/1.922),2,0x393e43,0x454549)
  if(q.street==='Kilmarnock Street')curtain(f,0,13.344,.214,w,41.346,round(w/2.284),11,slate,0x48596a)
  return
 }
 const top=e< -119.611?18.627:51.846
 block(0,q.height-.091,-.053,w,.519,.667,0x6b6b63)
 const n=round(w/1.968)
 curtain(f,0,5.804,.109,w,top-5.801,n,e< -119.611?3:12,slate,0x566672)
 if(q.name==='Sephora')for(const x of [-1,1]){
  block(x*(w*.5-.153),.024,.298,.376,q.height-.087,.323,white)
  for(let j=0;j<11;j++)block(x*(w*.5-.153),.023+j*.477,.469,.376,.232,.067,carbon)
 }
 if(e< -119.611){
  for(let j=0;j<3;j++){
   const y=5.887+4.192*j
   block(0,y,.229,w,1.051,.367,j===0?0x543f35:0x493d37)
   for(let k=-1;k<=1;k++)block(0,y+.511+k*.268,.409,w,.047,.083,0x785f4d)
  }
  for(const x of [-w/2+.167,w/2-.167])block(x,.117,.28,.359,18.731,.443,0x424242)
 }
 if(q.name==='Eventide Fenway'){
  const logo=ctx.signs.plate('oyster',234,234,(c,w,h)=>{
   globe(c,117,117,116,'#22405b');globe(c,117,117,108,'#f9f2dd');globe(c,117,117,103,'#22405b')
   c.fillStyle='#f2f2db';c.beginPath();c.ellipse(117,92,62,32,-.23,0,2*PI);c.fill()
   c.fillStyle='#365b6f';c.beginPath();c.ellipse(117,84,54,15,-.23,0,2*PI);c.fill()
   globe(c,122,81,12,'#ebcd8f')
   ink(c,'EVENTIDE',117,154,33,167,'#f4efdc')
  })
  logo(f,2.469,1.012,.22,1.178,1.178)
 }
}
function verb(ctx,q){
 const {B,f}=ctx,{p,panel,block,beam}=f,w=q.width
 // Narrow vertical battens on the end of the motel and angled neon.
 block(0,-.302,.033,w+.079,6.068,.388,0x432e23)
 for(let j=0;j<69;j++){
  const x=w*((j+.5)/69-.5)
  block(x,.017,.272,.132,5.753,.167,[0x81532c,0x9c6738,0x9e7243,0x70432e][j*7%4])
 }
 block(0,5.734,.027,w+.164,.207,.913,off)
 block(0,5.732,.425,w+.194,.029,.089,0xff3b5e,16)
 // Original hand-lettered hotel window sign, including the long V stroke.
 const brand=ctx.signs.plate('verb',631,371,(c,W,H)=>{
  c.save();c.translate(322,167);c.rotate(-.223)
  c.shadowBlur=11;c.shadowColor='#ffbebf'
  c.strokeStyle='#ffcebd';c.lineWidth=11;c.lineJoin='round'
  c.beginPath();c.moveTo(-289,-102);c.lineTo(-173,119);c.lineTo(-85,-163);c.stroke()
  c.lineWidth=5;c.strokeStyle='#fffbee';c.stroke()
  ink(c,'THE',-167,-69,41,91,'#f4f2ed','bold 36px Arial')
  ink(c,'erb',74,10,0,365,'#fff9ee','bold italic 282px Georgia')
  c.restore()
 })
 brand(f,0,.94,.373,w-.968,4.821)
 const [side]=insetFrame(B,f,-w/2,-8.337,-w/2,0)
 for(let j=0;j<3;j++){
  const x=(j-1)*2.661
  windowUnit(side,x,3.348,.121,2.071,1.782,off,{frame:white,sashes:2})
  side.block(x,.133,.156,2.556,2.301,.091,0x483328)
  for(let k=0;k<4;k++)side.panel(x+(k-1.5)*.617,.285,.207,.553,2.123,[0xf9ca56,0x5f8faf,0xcb6d54,0x8778a3][(k+j*2)%4])
 }
 balustrade(side,0,2.885,.859,8.394,1.036,off)
 side.block(0,2.621,.469,8.438,.286,1.164,white)
 const neon=ctx.signs.plate('hojoko-sign',333,243,(c,W,H)=>{
  rect(c,0,0,W,H,'#1c1921')
  c.shadowBlur=13;c.shadowColor='#fe6b33'
  ink(c,'H O J O K O',166,53,58,305,'#fb493c')
  ink(c,'JAPANESE TAVERN',166,121,37,303,'#effff2')
  ink(c,'COCKTAILS',166,173,47,286,'#ffbc55')
  ink(c,'+  BURGERS  +',166,219,29,247,'#d9f5f3')
 })
 const [a]=insetFrame(B,f,-w/2-4.803,.369,-w/2-1.2,.369)
 a.block(0,2.528,0,3.729,2.571,.179,iron)
 neon(a,0,2.567,.097,3.553,2.481)
 for(const x of [-1.603,1.603])a.block(x,-.134,0,.09,2.737,.102,iron)
}
function poolside(ctx,q){
 const {f,B,outside,micro}=ctx,w=q.width
 // Outdoor tables face the one-storey Hojoko front. The hotel lobby is
 // immediately to its left. Both share a mid-century covered drop-off.
 if(q.name==='The Verb Hotel'){
  const {block}=f
  block(0,3.361,4.489,w+1.316,.286,10.017,off)
  for(const x of [2.671,-2.671]){
   f.beam([x,.026,8.332],[x*1.297,3.366,8.332],.086,white,7)
   f.beam([x,.026,8.332],[x*.601,3.366,8.332],.086,white,7)
   for(let z=1;z<10;z+=2)block(x,3.264,z,.122,.099,.836,0xffdda1,16)
  }
  block(0,3.601,9.516,w+1.314,.364,.103,0x3d4147)
  gilded(ctx,f,'T H E   V E R B   H O T E L',0,3.614,9.589,5.641,.344,'#fff3c9')
  for(const side of [-1,1])doorTree(outside,side*3.116,9.847)
 }else{
  for(let j=0;j<4;j++){
   const x=(j-1.5)*2.998,z=3.28+.811*(j%2)
   bistro(outside,x,z,white,honey,.051,j)
   if(j%2)atTable(outside,x,z,.051,j,1,-1)
   outside.lathe(x,z,[[.023,.965],[.026,2.167],[1.363,2.21],[1.356,2.364],[.268,2.883],[.036,2.93]],j%2?white:0xdd5737,11)
  }
  for(const s of [-1,1]){
   const x=s*(w*.25+.338)
   f.block(x,-.089,5.471,w*.434,.657,.534,0x625041)
   for(let j=-4;j<=4;j++)outside.lathe(x+j*.611,5.472,[[.083,.543],[.377,.818],[.196,1.101],[0,1.144]],j%4?0x626f30:0x759846,7)
  }
 }
}

function pumpIsland(ctx,x,z,index){
 const {f,signs,outside}=ctx
 f.block(x,-.131,z,1.382,.279,7.344,stone,4)
 f.block(x,.131,z,1.448,.039,7.402,off)
 f.block(x,.152,z,.475,4.596,.651,off)
 f.block(x,.687,z,.51,.821,.667,0x25527b)
 const label=signs.plate('bay'+index,87,64,(c,W,H)=>{
  rect(c,0,0,W,H,'#104371')
  ink(c,String(index),44,33,57,75,'#fff')
 })
 label(f,x,2.96,z+.341,.513,.449)
 for(const s of [-1,1]){
  const Z=z+s*2.391
  f.lathe(x,z+s*3.465,[[.101,.132],[.094,.926],[.057,1.003],[.009,1.009]],0xf2bd39,8)
  f.block(x,.141,Z,.692,1.491,1.348,0x54595a)
  f.block(x,.16,Z,.754,.656,1.39,0x19477a)
  f.block(x,1.53,Z,.773,.373,1.456,0xefcc4f)
  f.block(x,1.841,Z,.912,.224,1.633,0x1e467a)
  for(const a of [-1,1]){
   const p=x+a*.367
   f.block(p,1.086,Z,.038,.299,.497,0x1f2220)
   f.block(p+.021*a,1.117,Z,.044,.237,.406,0x7ea8bb,16)
   for(let k=0;k<3;k++)outside.block(p+.041*a,.929,Z+.191*(k-1),.032,.096,.163,k?0xf2cf35:0xbf3124)
   let last
   for(let j=0;j<=15;j++){
    const d=PI*j/15
    const r=[x+.349*a+.108*sin(d),1.29+.617*cos(d)-.356*sin(d),Z+.656*a+.483*a*sin(d)]
    if(last)outside.beam(last,r,.021,iron,5)
    last=r
   }
  }
 }
}
function pumps(ctx,q){
 const {f,B,signs}=ctx,w=q.width
 const {block}=f
 if(q.id!==61757){
  block(0,-.044,.037,w,5.142,.316,0xe8e5d9,5)
  for(const x of [-1.868,1.868]){
   block(x,.074,.227,3.316,3.194,.091,0xc3c0ae,7)
   f.panel(x,1.467,.307,2.964,.681,0xc8c1b2,11)
  }
  block(0,3.557,.29,w+.176,.61,.631,0xf3c328)
  block(0,3.537,.299,w+.191,.128,.666,0xc63616)
  return
 }
 // Two drive-through aisles, with three pairs of dispensers. Only the
 // islands and bollards project into the driving surface.
 const z=-5.121
 const sign=signs.plate('fuel-sun',456,169,(c,W,H)=>{
  c.fillStyle='#f0b824'
  c.beginPath();c.moveTo(0,84);c.lineTo(216,2);c.lineTo(456,84);c.lineTo(211,167);c.closePath();c.fill()
  rect(c,12,61,439,49,'#eee126')
  ink(c,'SUNOCO',226,88,0,432,'#12448d','900 italic 84px Arial')
  rect(c,119,120,218,4,'#c61f1c')
 })
 block(0,4.699,z,w+1.122,.211,10.734,0xe1e1db,6)
 block(0,4.882,z,w+1.193,.694,10.801,0x134586)
 block(0,4.955,z,w+1.211,.097,10.846,0xf2cd3b)
 block(0,5.601,z,w+1.132,.086,10.73,0xdcd7c5)
 for(let j=0;j<9;j++)for(const d of [-3.43,0,3.43])block((j-4)*2.681,4.65,z+d,.547,.066,.574,white,16)
 for(let j=-1;j<=1;j++)pumpIsland(ctx,j*8.51,z,2*j+3)
 block(-8.618,4.579,.291,6.887,1.366,.128,0x134586)
 block(8.618,4.579,z-5.394,6.887,1.366,.128,0x134586)
 sign(f,-8.618,4.601,.383,6.764,1.319)
 sign(f,8.618,4.601,z-5.475,-6.764,1.319)
 const x=w*.5+.554
 f.lathe(x,4.127,[[.216,-.22],[.152,.178],[.137,4.8]],stone,10)
 block(x,1.518,4.114,2.239,2.683,.388,0x1d365a)
 // The canopy and the pole are approached from both streets. A solid
 // diamond cabinet separates the two prints, including the clear corners.
 const rim=[[-1.544,4.736],[0,4.134],[1.544,4.736],[0,5.341]]
 const face=d=>rim.map(([a,y])=>f.p(x+a,y,d))
 const front=face(4.316),back=face(3.912)
 B.poly(front,0x174179)
 B.poly(back.slice().reverse(),0x174179)
 for(let k=0;k<4;k++){
  const j=(k+1)%4
  B.poly([front[k],back[k],back[j],front[j]],0xe2ac32)
 }
 block(x,4.542,4.114,2.932,.397,.419,0x174179)
 sign(f,x,4.192,4.343,2.944,1.086)
 sign(f,x,4.192,3.885,-2.944,1.086)
 const prices=signs.plate('pump-board',208,231,(c,W,H)=>{
  rect(c,0,0,W,H,'#113360')
  ink(c,'F U L L   S E R V I C E',104,32,23,191,'#fff3b2')
  for(const [j,s] of ['Regular','Plus','Premium'].entries()){
   rect(c,7,59+j*57,192,49,'#15191a')
   ink(c,s,55,82+57*j,19,81,'#fff')
   ink(c,['3.19','3.59','3.89'][j],145,84+57*j,34,93,'#ff5f38','bold 36px Menlo')
  }
 })
 prices(f,x,1.614,4.355,2.143,2.423)
 prices(f,x,1.614,3.873,-2.143,2.423)
}
function market({B,f,signs},q){
 const w=q.width
 f.block(0,-.196,.125,w,8.522,.697,0xaaa69a,5)
 f.block(0,1.126,.432,w,.743,.289,0x857e70,4)
 f.block(0,2.833,1.076,w,.477,2.701,0xbcb7a5)
 f.block(0,3.311,2.394,w,.241,.226,slate)
 for(let j=0;j<18;j++){
  const x=w*((j+.5)/18-.5)
  f.block(x,.209,.539,3.292,1.827,.117,0x938c75,4)
  f.block(x,3.728,.549,3.543,3.938,.186,j%2?0xbdb4a2:0xc6bca9,5)
  f.block(x+1.722,3.323,.455,.309,4.93,.536,0xaca492)
  f.block(x,2.776,1.992,.69,.059,.086,white,16)
  if(j%2===0)f.block(x,-.098,2.252,.179,3.146,.198,slate)
 }
 f.block(0,8.182,.575,w,.243,.533,stone)
 const mark=signs.plate('star-market',840,134,(c,W,H)=>{
  ink(c,'Star',187,83,0,237,'#205188','bold italic 112px Arial')
  ink(c,'Market',595,82,0,371,'#205188','bold italic 112px Arial')
  c.beginPath()
  for(let j=0;j<10;j++){
   const a=j*.628318-.5*PI,r=j%2===0?63:24
   c.lineTo(356+r*cos(a),66+r*sin(a))
  }
  c.fillStyle='#58ad48';c.fill()
 })
 mark(f,8.334,5.147,.793,14.431,2.071)
 for(let j=0;j<3;j++){
  f.block(-w/2+3.418+j*10.866,.326,.668,5.584,1.968,.127,0x373f43)
  f.panel(-w/2+3.418+j*10.866,.485,.748,5.268,1.651,0xc4b298,11)
 }
}

function cisco(ctx,q){
 const {B,f,outside,signs}=ctx
 const sea=0x225388,sky=0x477ea4,wedge=0x164365
 // The year-round bar has a seasonal lawn facing Boylston. There is
 // another group of picnic tables on the hidden side of the brewpub.
 const icon=signs.plate('brewery',246,246,(c,W,H)=>{
  for(const [r,col] of [[122,'#213e68'],[115,'#f4ede0'],[109,'#204678'],[104,'#f4edda']])globe(c,123,123,r,col)
  ink(c,'C I S C O',123,57,31,141,'#19365d')
  ink(c,'BREWERS',123,167,31,167,'#19365d')
  ink(c,'NANTUCKET',123,196,17,113,'#19365d')
  for(let j=0;j<3;j++){
   c.beginPath();c.moveTo(46,127+j*9)
   for(let i=0;i<157;i++)c.lineTo(46+i,125+j*8+4*sin(i*.084+j))
   c.lineWidth=2;c.strokeStyle='#3155a5';c.stroke()
  }
  c.beginPath();c.moveTo(108,116);c.lineTo(114,69);c.lineTo(124,69);c.lineTo(131,116);c.closePath()
  c.fillStyle='#173863';c.fill()
  rect(c,108,71,22,4,'#1a3b61');rect(c,117,81,4,8,'#f9eedc')
  ink(c,'N E',147,108,19,25,'#bf503f')
 })
 const base=f.p(6.811,0,16.534)
 const y=ctx.g.height(base[0],base[2])
 const plane=(b,a=0)=>{
  const u=q.u*cos(a)-q.v*sin(a),v=q.v*cos(a)+q.u*sin(a)
  return b.frame(q.x,q.z,u,v,y)
 }
 const lot=plane(B),m=plane(ctx.micro)
 lot.block(6.719,-.11,8.33,28.921,.187,15.879,0x698e48,4)
 for(let i=0;i<8;i++)for(let j=0;j<3;j++){
  const x=-6.066+i*3.611,z=3.633+j*4.135
  if(i===1||i===6&&j===1)continue
  bistro(m,x,z,0x2570ad,j===2?0x376e9b:0xcaa477,.108,j)
  if((i*5+2*j)%3)atTable(m,x,z,.108,i*3+j,j+3,i%2?-1:1)
  if((j+i)%3===1){
   lot.lathe(x,z,[[.033,.797],[.033,2.46],[1.467,2.461],[1.467,2.672],[.107,3.191],[0,3.218]],sea,10)
   icon(lot,x,2.478,z+1.467,.21,.21)
  }
 }
 for(const [X,Z] of [[19.219,4.346],[19.219,11.176],[18.995,-6.391]]){
  lot.block(X,-.1,Z,2.896,3.061,6.416,off)
  lot.block(X,2.658,Z,2.969,.342,6.449,sea)
  lot.block(X-1.454,1.196,Z,.106,1.256,5.301,carbon)
  lot.block(X-1.563,1.093,Z,.467,.105,5.91,oak)
  for(let j=0;j<20;j++)lot.block(X-1.465,.161,Z+j*.307-2.829,.056,.927,.18,j%3===0?honey:oak)
  icon(lot,X,1.265,Z+3.226,1.621,1.621)
 }
 for(const [x,d] of [[-4.444,7.089],[13.793,14.039]]){
  lot.block(x,-.129,15.751,d,1.132,.107,0x8b734d)
  for(let j=0;j<d/.247;j++)m.block(x-d/2+j*.247,.051,15.834,.193,1.006,.089,j%3?honey:oak)
  for(let k=0;k<2;k++)lot.block(x,.193+.685*k,15.849,d,.111,.085,brown)
 }
 for(const x of [-7.396,-.586,5.947,14.786,20.496])lot.block(x,-.106,15.702,.142,3.994,.151,wedge)
 for(const x of [-7.398,-.581,5.937,14.778,20.493]){
  const at=i=>[x,3.81-.502*sin(i*PI/18),.329+15.371*i/18]
  for(let j=0;j<18;j++){
   m.beam(at(j),at(j+1),.009,iron,4)
   const [a,b,c]=at(j)
   m.block(a,b-.111,c,.063,.099,.061,warm,16)
  }
 }
 lot.block(2.711,2.693,15.683,6.854,.917,.457,wedge)
 gilded(ctx,lot,'CISCO   BREWERS',2.711,2.754,15.929,6.382,.697,'#fff1cc','bold 63px Georgia')
 icon(lot,5.917,3.277,15.757,1.44,1.44)
 icon(lot,-.511,3.277,15.757,1.44,1.44)
 // Picnic benches on the Jersey Street return.
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
  const x=-3.257+i*4.744,z=-17.142-j*3.286
  const [X,a,Z]=f.p(x,0,z)
  const at=ctx.micro.frame(X,Z,q.u,q.v,ctx.g.height(X,Z))
  for(const Y of [-.711,0,.711]){
   const h=Y?.45:.744
   at.block(0,h,Y,2.479,.084,Y?.351:.937,oak)
   for(const s of [-1,1])at.block(s*.838,0,Y,.124,h,.195,wedge)
  }
 }
}
function annex({f,B,signs},q){
 const w=q.width,{block,panel}=f
 block(0,-.121,.038,w,10.512,.436,0xb98b74,2)
 for(let i=0;i<5;i++){
  const x=(i-2)*4.681
  windowUnit(f,x,5.568,.319,3.705,2.501,off,{frame:smoke,sashes:4,muntins:true})
  block(x,0,.311,3.651,3.821,.242,0xbebaa8,i===2?11:7)
  for(const s of [-1,1]){
   f.lathe(x+s*1.614,.796,[[.108,.059],[.094,.917],[.01,1.027]],0xf3c247,7)
   block(x+s*2.199,-.119,.283,.379,9.589,.483,0xa47a65,2)
  }
 }
 block(0,4.128,.363,w-1.083,.986,.284,0x213c59)
 gilded({signs},f,'UNITED STATES POSTAL SERVICE',0,4.302,.527,13.896,.641,'#fff','italic bold 55px Arial')
 block(0,3.918,1.066,w+.073,.189,2.28,edge)
 cornice(f,0,10.442,.372,w,stone,off)
}

function training(ctx,q,entry,wall,atrium){
 const {f,r,signs}=ctx,w=q.width
 atrium(ctx,q)
 const pulse=0xfb8043
 f.block(0,4.321,.082,w,.865,.453,slate)
 for(let j=0;j<10;j++)f.block(0,4.334+j*.08,.314,w,.027,.081,edge)
 f.block(0,3.446,.1,w,.831,.301,0xcf6a42)
 const logo=signs.plate('OTF',536,62,(c,w,h)=>{
  globe(c,32,32,11,'#fffaee');globe(c,32,32,6,'#c96637')
  for(let j=0;j<4;j++){
   const a=.74+j*PI/2+.25,x=32+cos(a)*22,y=32+sin(a)*22
   globe(c,x,y,6,'#fffaee')
   c.strokeStyle='#fff7ed';c.lineWidth=3;c.beginPath();c.moveTo(32+cos(a)*8,32+sin(a)*8);c.lineTo(x,y);c.stroke()
  }
  ink(c,'orangetheory',193,35,44,251)
  ink(c,'F I T N E S S',424,34,31,195,'#fffbf1','600')
 })
 logo(f,0,3.521,.265,5.962,.681)
 const rgt=w/2-.213,x=(rgt-1.886-w/2)/2
 for(let i=0;i<5;i++){
  const t=x+(i-2)*(w-2.155)/5
  f.block(t,-.153,.013,(w-2.164)/5-.012,1.083,.204,0xe78454)
  r.block(t,.036,-1.797,.895,.254,1.753,0x343436)
  r.block(t,.266,-1.797,.772,.052,1.686,iron)
  r.block(t,.317,-1.067,.041,1.046,.044,smoke)
  r.block(t,1.179,-1.088,.558,.313,.062,iron)
  r.panel(t,1.209,-1.05,.51,.258,0x6f8184,11)
 }
 wall(ctx,x,.93,-.019,w-2.149,2.518,5,1,iron)
 entry(ctx,rgt-.931,.051,-.016,2,1.872,2.352,iron)
 wall(ctx,rgt-.931,2.407,-.016,1.872,.989,2,1,iron)
 gilded(ctx,f,'88',rgt-.931,2.652,.106,.51,.32,'#fff')
 for(const a of [-1,1])f.block(a*(w/2-.122),-.2,.067,.301,5.348,.483,carbon)
 r.block(0,1.832,-q.depth+.427,w,.168,.087,pulse,16)
 curtain(f,0,5.184,.132,w,42.319,5,11,slate,0x566672)
}
function guitar(ctx,q){
 const {f,r,detail,outside}=ctx
 const {block,beam}=f,w=q.width
 block(0,4.331,.086,w,1.458,.514,0x32291c)
 for(let j=0;j<8;j++)block(0,4.358+j*.178,.343,w,.145,.116,j%2?0x5b3928:0x684430)
 gilded(ctx,f,'Guitar Center',0,4.287,.472,10.661,1.533,'#fe382c','italic bold 80px Georgia')
 for(let j=0;j<3;j++)block(0,4.31+j*.111,.477,10.423,.016,.061,0xd65639,16)
 // Glossy guitars suspended in the pane nearest the entrance.
 for(let j=0;j<12;j++){
  const x=(j<6?j-9.331:j-2.824)*1.236,Z=-.277
  const h=1.063+.117*cos(j*9)
  detail.beam([x,3.981,Z],[x,1.582,Z],.012,iron,4)
  guitarBody(detail,x,h,Z,[0xd03828,0xf2bf77,0x743e29,0x446e84][j%4],1)
 }
 guitarBody(outside,-5.847,4.58,.516,cherry,1.316)
}
function guitarBody(f,x,y,z,tint,K){
 const p=(a,b,d=0)=>[x+a*K,y+b*K,z+d*K]
 for(const [r,Y]of [[.189,0],[.149,.254]])f.beam(p(0,Y,-.039),p(0,Y,.043),r*K,tint,14)
 f.beam(p(0,.167,.043),p(0,.167,.05),.079*K,iron,10)
 f.block(x,y+.276*K,z+.057,.067*K,.689*K,.066,brown)
 f.block(x,y+.918*K,z+.049,.099*K,.181*K,.076,tint)
 for(let j=-1;j<2;j++)f.beam(p(.014*j,-.043,.101),p(.012*j,1.046,.101),.004*K,off,4)
 for(let j=0;j<3;j++)f.block(x,y+K*(.954+j*.058),z+.059,.144*K,.017*K,.031,stone)
}

export function fenwayOrnaments(ctx,q,entry){
 const {f}=ctx,w=q.width,h=q.height
 const {block,panel}=f
 const band=(y,d,depth,body)=>{
  block(0,y,d,w,.283,depth,body)
  block(0,y+.288,d,w,.042,depth+.137,edge)
 }
 const modern=(top,body,shade,grain=5,size=.712,pitch=3.288,bays=2,frame=slate,header=false)=>{
  const n=max(1,round(w/pitch)),levels=max(1,round((top-h)/3.655))
  upper(ctx,q,{levels,top,body,shade,grain,n,sashes:bays,frame,size,division:.291,pier:body,header})
 }
 const axis=q.axis
 switch(q.id){
  case 58242:
   if(axis<-300){
    curtain(f,0,h-.036,.218,w,12.98,4,3,slate,smoke)
    block(0,h-.094,.113,w,.716,.824,iron)
    break
   }
   modern(37.411,0xa04d3c,0xded0bb,2,.749,3.991,2,0x8eb8b4)
   for(const j of [5.396,14.727,26.262,36.697])band(j,.172,.489,j<6?0xdfdccb:0xb89577)
   for(const s of [-1,1])block(s*(w*.5-.271),-.016,.226,.431,6.203,.676,off,5)
   break
  case 16222:
   curtain(f,0,h-.081,.313,w,1.997,round(w/2.511),1,iron,smoke)
   block(0,7.767,.264,w,.433,.589,slate)
   break
  case 58334:vanNess(ctx,q);break
  case 71698:band(5.354,.013,.749,off);break
  case 58917:
   modern(17.903,0x924932,0xae836b,2,.782,3.881,3,0x455954)
   band(4.047,.16,.426,stone)
   break
  case 59038:poolside(ctx,q);break
  case 62006:cisco(ctx,q);break
  case 58820:
   modern(14.672,0xb08968,0xcfb192,2,.756,3.631,3,iron)
   band(h-.146,.243,.647,0xb19073)
   if(q.name==='Guitar Center')guitar(ctx,q)
   else if(q.name==='SOJUba'){
    block(-6.754,5.406,.431,1.263,5.571,.201,iron)
    for(const [idx,s]of [...'SOJU'].entries())gilded(ctx,f,s,-6.754,9.487-idx*1.345,.579,.983,1.192,'#ffefc8')
   }
   break
  case 58991:{
   const t=axis<27?43.739:axis<45.75?49.481:axis<61?30.458:60.321
   const cream=0xcdc5b8
   modern(t,cream,0xddd4c8,6,.717,3.511,2,0x525b55)
   for(let x=-w/2+2;x<w/2;x+=8.431){
    block(x,5.523,.185,.259,t-5.623,.488,frameTint(axis))
    block(x+.78,5.523,.185,.263,t-5.623,.485,frameTint(-axis))
   }
   block(0,h-.103,.106,w,.414,.766,cream)
   if(q.name==='The Viridian'){
    block(0,3.698,1.74,8.071,.234,3.661,0x40545a)
    for(let j=0;j<11;j++)block((j-5)*.729,3.894,1.739,.087,.142,3.756,smoke)
   }
   break
  }
  case 58390:{
   if(axis< -119.998){
    const harlo=axis> -149.899
    modern(harlo?15.208:55.818,harlo?0x816c58:slate,harlo?stone:edge,6,.743,3.043)
    band(h-.067,.156,.671,slate)
    if(harlo)balustrade(f,0,15.223,.451,w,1.141,slate)
   }else if(axis< -93.388){
    curtain(f,0,5.187,.201,w,37.856,round(w/2.091),10,0x828d88,0x627f87)
    for(const s of [-1,1])block((w*.5-.311)*s,.036,.244,.654,43.247,1.038,0xbb8a6b,5)
   }else{
     modern(50.692,0x9d533f,0xb57854,2,.774,4.054,3,0x36383a)
    band(5.072,.37,.897,0xb2a69c)
    band(11.826,.22,.634,0xbea99b)
    for(const s of [-1,1])block((w*.5-.314)*s,.019,.21,.611,5.356,.573,0xa6998b,5)
   }
   break
  }
  case 54542:{
   // Cantilevered upper storeys of The Bon.
   upper(ctx,q,{top:55.447,start:6.943,levels:15,body:0x404047,grain:6,shade:0x646268,frame:0x434346,sashes:1,n:round(w/2.003),size:.683,lit:.748,sill:.141,division:.217,depth:2.843,recess:3.283})
   block(0,5.961,1.41,w,1.136,3.12,0x55545b,6)
   for(let j=0;j<round(w/5.623);j++){
    const x=w*((j+.5)/round(w/5.623)-.5)
    block(x,5.919,1.186,1.317,.053,.081,white,16)
   }
   const n=1
   for(let j=0;j<=n;j++)block((w-.421)*(j/n-.5),-.091,1.954,.344,6.187,.62,0xa99f90,6)
   break
  }
 }
}
const frameTint=a=>a>0?0x8c6545:0xb6885a
export function fenwayLandmark(ctx,q,entry,wall,atrium){
 switch(q.opt.design){
  case 'bullseye':target(ctx,q,entry,wall,atrium);return true
  case 'verb':verb(ctx,q);return true
  case 'pumps':pumps(ctx,q);return true
  case 'supermarket':market(ctx,q);return true
  case 'annex':annex(ctx,q);return true
  case 'tasty-fenway':fenwayDiner(ctx,q,curtain);return true
  case 'zone':training(ctx,q,entry,wall,atrium);return true
 }
 return false
}
