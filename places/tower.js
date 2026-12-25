// Central Plaza I. The city model joins this tower to the two-story
// building on Prospect. Its shared roof and all street cuts stay together.
import {frontage} from './frontage.js'
import {panes} from './massCorner.js'
import {glassEntry,glassWall} from '../shops/flagships.js'
import {type} from './redSign.js'
import {ink,rect} from '../panels.js'
import {passenger} from '../passengers.js'

export const centralPlaza={x:-2403.52,z:-1320.49,yaw:-.6818902141477381,y:4.973}
const plan=centralPlaza
const {sin,cos,PI}=Math
const W=27.306,D=27.42
const white=0xe6e6e4,gray=0xbfc1c6,cement=0xcacacc,seam=0x84868a,back=0x403f3e
const steel=0xb5aca1,iron=0x232123,dark=0x303034,red=0x962d33,oak=0x9c6343,navy=0x163f63
export function towerStores(stores){
 const at=x=>[plan.x+cos(plan.yaw)*x,plan.z-sin(plan.yaw)*x]
 for(const q of stores.rows){
  if(q[3]!==330||q[2]!=='675')continue
  const interval=q[0].startsWith('Leader')?[18.382,26.956]:q[0].startsWith('Jersey')?[.373,8.909]:null
  if(!interval)continue
  q.splice(4,4,...at(interval[0]),...at(interval[1]))
  q[10]='custom'
 }
}

// Three six-window bays across each side, with continuous cast concrete
// mullions, glass set back from the reveals, and a shadow slot at each slab.
function offices(f,L,entry,side){
 const height=53.99,start=9.689,rise=(height-start-2.011)/11
 const span=(L-.534)/3
 const b=span-.525,pitch=b/6
 const face=0xd3d3d3
 f.block(L/2,4.36,-.589,L,1.336,1.188,cement,4)
 f.block(L/2,8.358,-.519,L,1.419,1.038,gray,4)
 f.block(L/2,5.673,-.603,L,2.694,.263,iron)
 f.block(L/2,start,-.709,L,height-start,.597,back)
 f.block(L/2,height-2.344,-.317,L,2.329,.654,face,4)
 f.block(L/2,height-.064,-.273,L+.061,.118,.63,0x909399)
 f.panel(L/2,4.915,.009,L,.014,seam)
 for(let j=0;j<4;j++){
  const a=.267+span*j
  f.block(a,entry?-.38:0,-.417,.541,entry?4.758:4.404,.914,white,4)
  f.block(a,4.378,-.278,.526,height-4.47,.63,white,4)
  if(j===3)continue
  const x=a+span*.5
  if(!entry){
   f.block(x,-.327,-.61,b,4.749,1.17,gray,4)
   f.panel(x,.432,-.012,b-.5,3.08,0x999393,11)
  }else{
   for(let i=0;i<6;i++){
    const k=a+(i+.5)*span/6
    f.block(k,4.317,-.86,span/6-.012,.066,1.733,0xcac7c0)
    if(i===1||i===4){
     f.lathe(k,-.664,[[.002,4.301],[.092,4.301,0xffebc5,16],[.129,4.308],[.129,4.317]],back,12)
    }
   }
  }
  const count=side?6:5
  for(let i=0;i<count;i++){
   const mid=a+.263+b*(i+.5)/count
   f.panel(mid,5.706,-.448,b/count-.046,2.638,0x737478,11)
   f.panel(mid,5.685,-.429,b/count-.046,.068,0x161416)
  }
  for(let k=1;k<6;k++)f.block(a+.262+k*pitch,start-.047,-.143,.171,rise*11+.151,.37,face,4)
  for(let i=0;i<=11;i++){
   const y=start+i*rise
   f.block(x,y-.053,-.192,b,.775,.318,cement,4)
   f.block(x,y+.39,-.009,b,.347,.121,white,4)
   f.block(x,y-.064,-.008,b,.087,.144,0xb8babe)
   if(i===11)break
   f.block(x,y+rise-.237,-.149,b,.184,.295,face,4)
   for(let k=0;k<6;k++){
    const u=a+.263+(k+.5)*pitch
    f.panel(u,y+.789,-.403,pitch-.097,rise-1.052,0xaba59f,11)
   }
  }
  // Long form joints separate the pier from the spandrels.
  for(const h of [4.415,5.672,8.395,9.644,height-1.81]){
   f.panel(a+.291,h,.019,.016,h>40?1.718:1.232,seam)
  }
 }
}

function base(V){
 const {f}=V
 // A level landing and a shallow change of grade out to the two curbs.
 f.block(W*.5,-.474,-D*.5,W,.486,D,0xaca8a2,4)
 f.block(W*.5,4.299,-D*.5,W,.239,D,0xf3eddf)
 f.block(W*.5,9.592,-D*.5,W,.173,D,gray)
 for(let j=0;j<8;j++){
  const x=W*.5-.01
  f.block(x,-.353-j*.01,.042+j*.086,W,.364,.101,0x9e9082,4)
 }
 // Corridor between the low wing and the tower. The white tiled soffit
 // projects above the old brick elevator entrance.
 const p=V.frame(W,-27.43,0,-1).f
 p.block(2.011,-.428,-.901,3.925,4.907,1.481,0x663f35,2)
 p.block(1.934,.003,.187,3.861,2.968,.921,0x53342f,2)
 for(let j=0;j<5;j++)for(let i=0;i<3;i++){
  const x=.403+j*.785,z=.293+i*.701
  p.block(x,4.437,z,.751,.583,.673,0xa5a09c,4)
  p.block(x,4.416,z,.639,.081,.568,white)
  p.block(x,4.408,z,.492,.05,.409,0x878179)
  if(j%2===1&&i===1)p.lathe(x,z,[[0,4.391],[.084,4.391,0xfff3ce,16],[.104,4.422]],back,11)
 }
}


function ceiling(f,l,r,h,z1,z2){
 const n=Math.ceil((r-l)/1.263),m=Math.ceil((z1-z2)/1.295)
 const w=(r-l)/n,d=(z1-z2)/m
 for(let j=0;j<n;j++)for(let i=0;i<m;i++){
  const x=l+w*(j+.5),z=z1-d*(i+.5)
  const light=j%3===1&&i%2===1
  f.block(x,h,z,w-.018,.086,d-.018,light?0xfff3d8:0xd1cec6,light?16:0)
  if(light)f.block(x,h-.013,z,w*.85,.027,d*.85,0xfff3dc,16)
 }
}
function facade(A,l,r,z,door,width=1.966,h=3.418){
 const {f}=A
 function bay(a,b,n=Math.max(1,Math.round((b-a)/1.574))){
  glassWall(A,(a+b)*.5,.041,z,b-a,h-.052,n,1,dark,.058)
 }
 if(!door){bay(l,r);return}
 bay(l,door-width/2)
 bay(door+width/2,r)
 glassEntry(A,door,.036,z,2,width,2.316,iron)
 glassWall(A,door,2.436,z,width,h-2.45,1,1,iron,.051)
 for(const s of [-1,1])f.block(door+s*width*.25,.077,z+.022,width*.5,.101,.201,dark)
}
function title(A,x,z,len,bank){
 const {art,f}=A
 f.block(x,3.423,z-.081,len,.911,.255,0xefeae0,32)
 f.block(x,4.296,z-.011,len,.028,.197,0xa29986)
 const artName=bank?'compass':'subs'
 const color=bank?'#9b2737':'#b52225'
 for(const pass of [0,1]){
  const plate=art.plate(artName+pass,544,95,(c,w,h)=>{
   const tint=pass?color:'#422d2a'
   if(!bank){
    ink(c,'Jersey Mike’s',221,53,72,414,tint,'italic 900 76px Georgia')
    ink(c,'Subs',486,64,38,71,tint,'italic 900 42px Georgia')
    return
   }
   c.save();c.translate(56,44)
   for(let i=0;i<8;i++){
    c.beginPath();c.moveTo(0,-45);c.lineTo(10,3);c.lineTo(-9,2);c.closePath()
    c.fillStyle=pass&&(i&1)?'#292528':tint;c.fill();c.rotate(PI/4)
   }
   c.restore()
   ink(c,'Leader',227,52,75,240,tint,'bold 77px Georgia')
   ink(c,'Bank',448,52,75,182,pass?'#28292f':tint,'bold 77px Georgia')
  })
  const w=bank?4.377:4.534,h=.784
  plate(f,x+(1-pass)*.021,3.489-(1-pass)*.026,z+.052+pass*.048,w,h)
 }
}

function sandwich(V){
 const {f,art,B}=V
 title(V,4.761,-1.352,5.454,false)
 f.block(4.743,3.463,-1.58,8.643,.897,.105,0x494746)
 f.block(.573,.003,-5.305,.217,4.356,8.616,0x72443d,2)
 f.block(4.571,.009,-9.66,8.293,4.352,.217,0xa4d0d1)
 ceiling(f,.604,8.791,3.336,-1.26,-9.534)
 facade(V,.606,8.76,-1.512,3.862)
 // Sandwich boards, counter line, suspended menu boards and stools are
 // visible through the glazing beside the existing Red Line stair.
 f.block(5.828,.017,-6.846,5.696,1.057,1.078,0xc08252,1)
 f.block(5.827,1.062,-6.846,5.84,.059,1.117,0xe3dcd6)
 f.block(5.826,1.11,-6.373,5.707,.283,.149,steel)
 V.glass.panel(5.827,1.374,-6.32,5.567,.329,white)
 for(let j=0;j<4;j++){
  const a=2.34+j*1.798
  f.block(a,2.039,-8.12,1.753,1.019,.143,0x4c4842)
  const menu=art.plate('NJ sub '+j,181,104,(c,w,h)=>{
   rect(c,0,0,w,h,'#f6e3c4')
   rect(c,0,0,w,25,j===3?'#bd472d':'#234c68')
   ink(c,['COLD SUBS','HOT SUBS','THE ORIGINAL','SIDES'][j],w/2,12,19,w-9)
   for(let i=0;i<6;i++){
    rect(c,12,31+i*12,68+21*((2*i+j)%3),4,'#40352d');rect(c,151,31+i*12,17,5,'#96352a')
   }
  })
  menu(f,a,2.076,-8.039,1.66,.932)
 }
 for(let j=0;j<2;j++){
  const z=-3.494-2.049*j
  f.lathe(1.836,z,[[.29,0],[.3,.058],[.062,.098],[.062,.716],[.531,.717],[.535,.762],[.001,.763]],dark,12)
  f.block(1.836,.744,z,1.24,.07,.885,oak,4)
  for(const s of [-1,1]){
   f.block(1.836,.071,z+s*.667,.088,.344,.098,steel)
   f.block(1.836,.416,z+s*.668,.497,.071,.411,red)
   f.block(1.836,.422,z+s*.853,.469,.516,.085,oak)
  }
 }
 for(const j of [0,1]){
  const p={standing:true,coat:j?0x376581:0x253d61,turn:j?-.17:PI,cap:navy,indoor:true}
  passenger(B,f,4.214+j*.476,.883,j?-5.759:-7.827,j?71:219,p)
 }
 const poster=art.plate('Deli oval',203,263,(c,w,h)=>{
  rect(c,0,0,w,h,'#e7eee7')
  rect(c,0,0,w,46,'#b62231')
  ink(c,'SUBS',w/2,23,36,w*.84)
  c.fillStyle='#1d405c';c.beginPath();c.ellipse(102,117,91,53,0,0,2*PI);c.fill()
  c.fillStyle='#bb232e';c.beginPath();c.ellipse(102,117,76,37,0,0,2*PI);c.fill()
  ink(c,'Jersey Mike’s',101,119,24,132,'#f5eddf','italic bold 23px Georgia')
  ink(c,'ORDER',101,202,38,182,'#173351','900')
  ink(c,'ONLINE',101,238,38,172,'#173351','900')
 })
 poster(f,6.981,1.056,-1.419,1.097,1.302)
}


function vestibule(V){
 const {art,f}=V,x=13.667
 for(const a of [9.052,18.201]){
  f.block(a,-.044,-7.668,.398,4.368,13.988,0x9c8a78,5)
  f.block(a,.005,-1.544,.661,4.424,2.187,0xe0dcd2,4)
 }
 f.block(x,.013,-12.403,9.287,4.458,.481,0x886749,5)
 facade(V,9.311,17.949,-2.451,x,2.256,4.281)
 facade(V,11.349,16.051,-5.909,x,2.319,3.457)
 for(const d of [3.894,7.024]){
  f.block(x,.023,-d,3.229,.027,1.764,0x383234)
 }
 for(const a of [9.944,17.393]){
  f.block(a,.022,-5.973,1.809,4.241,.121,0x756b67,4)
  f.block(a,1.024,-5.823,.97,1.722,.211,iron)
  for(let i=0;i<9;i++)f.panel(a,1.219+i*.156,-5.696,.617,.044,0xd6c59e,32)
 }
 for(let i=0;i<4;i++)for(const a of [11.046,16.185]){
  f.block(a,4.203,-2.901-i*2.066,.813,.099,.458,0xffe8c3,16)
 }
 for(const h of [0,1,2]){
  const a=11.141+h*2.441
  f.block(a,.003,-11.937,2.024,2.807,.605,0x4c4039)
  for(const s of [-1,1])f.block(a+s*.452,.009,-11.612,.889,2.673,.154,steel,4)
 }
 for(let n=0;n<3;n++){
  type(art,String(675)[n],'#413933','bold',53,53)(f,9.109,2.523-.319*n,.086,.312,.358)
 }
 type(art,'675 MASSACHUSETTS AVENUE','#ede8d6','400',374,36)(f,x,2.702,-2.311,2.875,.236)
}

function leader(V,side){
 const {f,B,art}=V
 title(V,22.697,-1.045,8.207,true)
 title(side,4.512,-1.045,8.091,true)
 ceiling(f,18.388,26.419,3.438,-1.161,-27.052)
 facade(V,18.445,26.224,-1.142,22.649)
 facade(side,1.091,8.956,-1.082,5.472)
 for(let i=1;i<3;i++)facade(side,9.151*i,9.151*i+8.839,-1.082)
 f.block(22.453,.005,-27.171,9.206,4.308,.425,red,2)
 f.block(18.361,.015,-19.681,.367,4.431,15.198,0xdfd7c1)
 f.block(22.618,3.431,-14.618,8.732,.921,25.312,0xede8dc)
 // Stained walnut teller wall behind low frosted-glass dividers.
 const b=V.frame(18.664,0,0,-1).f
 b.block(12.945,.011,1.797,8.612,3.516,.331,0x582d28)
 for(let i=0;i<8;i++)b.block(12.945,.229+i*.447,1.971,8.598,.012,.023,0xa98672)
 b.block(12.945,.014,4.446,8.206,1.019,1.138,oak)
 b.block(12.945,1.012,4.403,8.379,.097,1.367,0xd3d5d3,4)
 type(art,'Leader Bank','#fff7e8','bold 49px Georgia',331,76)(b,12.972,2.199,1.986,3.741,.723)
 for(let j=0;j<3;j++){
  const a=10.474+j*2.519
  b.block(a,1.103,4.253,.093,.307,.084,iron)
  b.block(a,1.227,4.229,.576,.335,.101,dark)
  b.block(a+.925,1.079,4.627,.053,.694,1.042,steel)
  b.block(a-.713,.108,5.016,1.194,.881,.034,0xafc5c1)
  for(const s of [-1,1]){
   b.beam([a+s*.851,.037,5.941],[a+s*.851,1.004,5.941],.026,steel,7)
   b.block(a+s*.851,.035,5.941,.33,.033,.334,steel)
  }
  b.block(a,.837,5.941,1.68,.051,.024,red)
 }
 for(const a of [20.891,24.877]){
  for(const s of [-1,1]){
   b.block(a+s*.844,.01,4.884,.134,.707,.988,oak)
   b.block(a+s*1.451,.015,4.778,.454,.484,.473,dark)
   b.block(a+s*1.727,.447,4.778,.089,.408,.452,dark)
  }
  b.block(a,.706,4.884,2.207,.069,1.071,0xe5d1ad)
  b.block(a,.849,4.99,.083,.338,.495,dark)
  b.block(a+1.942,.015,3.571,.12,1.725,6.143,0x878783)
 }
 const ad=art.plate('Bank vinyl',133,184,(c,w,h)=>{
  rect(c,0,0,w,h,'#f9eee3');rect(c,0,0,w,35,'#942736')
  ink(c,'Leader Bank',67,17,22,122,'#fff','bold 24px Georgia')
  ink(c,'WELCOME',67,71,27,115,'#2f3639','900')
  ink(c,'CAMBRIDGE',67,96,22,119,'#96343d')
  for(let i=0;i<6;i++)rect(c,19,122+i*7,52+(i%2)*37,3,'#525352')
 })
 ad(f,21.023,.783,-.981,1.025,1.388)
 ad(side.f,22.23,1.101,-.932,.673,.906)
 for(const i of [0,1]){
  passenger(B,b,i?10.315:15.752,.892,3.484,888+i*13,{standing:true,coat:i?navy:0x9c6547,turn:PI,gaze:i?.36:0,indoor:true})
 }
}

export function plazaTower(scene,g,mat){
 const V=frontage(scene,g,mat,plan),mass=V.f,side=V.frame(W,0,0,-1)
 offices(mass,W,true,false)
 offices(side.f,D,true,true)
 offices(V.frame(W,-D,-1,0).f,W,false,false)
 offices(V.frame(0,-D,0,1).f,D,false,true)
 base(V);sandwich(V);vestibule(V);leader(V,side)
 panes(V.film)
 return V.finish('Central Plaza I · Massachusetts and Prospect',1324,W/2,-D/2)
}
