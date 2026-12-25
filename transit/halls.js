import {panelAtlas} from '../panels.js'
import {random} from '../roads.js'
import {dresser} from '../pedestrians.js'
import {clockBoard,stationArt} from './stationArt.js'
import {kit,shell,sole,bulb,iron,silver,green,white} from './hallKit.js'
import {museum} from './vintage.js'
import {sides} from './subwayTrack.js'

const {PI,sin,cos,abs,floor}=Math
const brass=0xc2a573,dark=0x252b2d,teal=0x1f7162,stone=0xb7b3a9
function structure(k){
 const {a,s,centre,post,id,width,edge}=k
 const n=floor((k.half-1.4)/6)
 for(let i=-n;i<=n;i++){
  const d=a+6*i
  const stairs=(!k.island||s<0)&&Math.abs(d-(a-s*(k.half-8)))<6.05
  const f=k.face(d,centre)
  const round=id==='haecl'||k.split||id==='prmnl'
  if(!stairs&&round){
   const r=k.split?.356:.308
   f.lathe(0,0,[[r+.069,sole],[r+.069,.541,iron],[r,.568,silver],[r,3.21],
    [r+.046,3.226],[r+.046,3.736,id==='haecl'?white:green,1],[r,3.761],
    [r,4.572],[r+.177,4.911],[r+.192,5.196,iron]],post,12,k.split?6:id==='haecl'?2:0)
   for(const h of [.683,3.18,3.79])f.lathe(0,0,[[r+.019,h],[r+.019,h+.044]],silver,12,6)
  }else if(!stairs){
   const masonry=id==='pktrm'
   f.block(0,sole,0,.553,.344,.549,dark,6)
   f.block(0,.637,0,.373,4.383,.324,post,masonry?6:0)
   for(const j of sides){
    f.block(0,.598,j*.181,.504,4.283,.073,post,masonry?6:0)
    f.block(0,3.219,j*.201,.508,.526,.058,green)
    if(masonry){
     for(const h of [.711,2.836])for(const x of [-.185,.185])f.block(x,h,j*.22,.042,.047,.036,silver)
    }else{
     f.beam([0,4.117,0],[j*1.193,5.153,0],.145,post,4)
    }
   }
   f.block(0,4.746,0,.841,.37,.702,post)
   f.block(0,4.74,0,.941,.082,.752,post)
  }
  // The structural concrete over North Station is exposed. Curved
  // haunches rest on the circular stainless platform columns.
  if(!stairs&&k.split)for(const j of sides){
   for(let u=0;u<7;u++){
    const t=PI*u/14,T=PI*(u+1)/14
    f.beam([j*3.022*(1-cos(t)),3.784+1.621*sin(t),0],
     [j*3.022*(1-cos(T)),3.784+1.621*sin(T),0],.332,stone,8)
   }
  }
  if(!stairs&&id==='gover'){
   f.beam([0,3.856,.051],[0,5.34,2.037],.152,white,4)
   for(const j of sides){
    f.beam([0,3.763,.228],[j*1.682,5.22,.228],.119,white,4)
    f.block(0,.349,j*.241,.41,.887,.083,silver,6)
   }
  }
  const head=k.face(d,width*.5)
  head.block(0,5.621,0,.293,.419,width+.01,k.roof)
  head.block(0,5.518,0,.393,.118,width,post)
  for(const l of k.four?[k.track,10.118]:[k.track]){
   const p=k.face(d,l)
   p.block(0,5.187,0,.063,.434,.057,silver)
   p.block(0,5.31,0,.148,.091,.145,iron)
  }
  const light=k.face(d,edge+(k.island?-.39:.295))
  if(id==='haecl'){
   light.lathe(0,0,[[.039,5.352],[.039,4.339],[.159,4.223],
    [.451,4.018],[.465,3.934],[.393,3.915,silver],[.283,3.795,bulb,16],[0,3.753,bulb,16]],0x544536,12)
  }else{
   for(const x of [-1.75,1.75])light.block(x,4.732,0,.034,.782,.049,iron)
   light.block(0,4.575,0,5.444,.213,.43,stone,6)
   const color=id==='prmnl'||id==='boyls'?0xffddac:0xf1ffff
   for(const a of [-.112,.112])light.block(0,4.508,a,5.266,.076,.127,color,16)
  }
  if(i%3===0&&!stairs){
   f.block(0,3.621,.436,.206,.568,.165,iron)
   f.lathe(0,.545,[[.196,3.846],[.204,3.719,white],[.199,3.68],[.135,3.568,dark],[.02,3.533,dark]],silver,9)
   const t=k.cross(d,centre,s)
   t.block(0,1.156,.367,.272,.813,.216,0xaf2628)
   t.block(0,1.253,.482,.208,.613,.051,white)
   t.block(0,1.673,.513,.161,.092,.022,dark)
   t.block(0,1.363,.528,.073,.089,.05,silver)
  }
 }
 // Low center fence between the two inside tracks.
 if(s===1&&(k.four||id==='hymnl'||id==='armnl')){
  for(let d=a-k.half+1;d<a+k.half-1;d+=3){
   const f=k.face(d,0)
   f.block(0,-.214,0,.07,1.854,.069,iron)
   for(let i=0;i<13;i++)f.block((i+.5)*3/13,-.096,0,.022,1.691,.031,silver)
   for(const h of [.069,1.164,1.554])f.block(1.5,h,0,3.034,.068,.068,iron)
  }
 }
}

function bench(f){
 const wood=0xb37847
 for(const x of [-1.137,1.137]){
  f.block(x,sole,0,.113,.515,.592,silver,6)
  f.block(x,.707,-.213,.104,.774,.128,silver)
 }
 for(const j of [-1,0,1]){
  f.block(0,.771,j*.159,2.925,.079,.132,wood)
  f.block(0,1.246+j*.139,-.241,2.925,.119,.08,wood)
 }
 for(const x of [-1.388,0,1.388]){
  f.block(x,.849,.147,.059,.226,.058,iron)
  f.block(x,1.062,0,.061,.076,.431,iron)
 }
}
function kiosk(f,sign){
 f.block(0,sole,0,1.121,2.277,.593,iron,6)
 f.block(0,.492,.311,1.013,1.692,.081,silver,6)
 f.block(0,.667,.361,.168,1.379,.063,teal)
 f.block(0,1.32,.376,.686,.598,.071,dark)
 f.panel(0,1.392,.421,.567,.459,0x78d0dd,32)
 for(let i=0;i<4;i++)f.panel(-.141+.285*(i%2),1.424+floor(i/2)*.179,.429,.246,.132,i===3?0xffb759:0xe4f7ea)
 for(const x of [-.252,.252]){
  f.block(x,1.084,.413,.219,.079,.092,dark)
  f.block(x,1.114,.459,.163,.016,.014,0x44df78,16)
 }
 f.block(0,.722,.408,.366,.188,.094,dark)
 f.block(0,2.207,.345,1.091,.301,.104,green)
 sign.stripe(f,0,2.261,.403,.987)
}
function steps(k,sign){
 if(k.island&&k.s===1)return
 const {s,half,a}=k
 const w=k.island?2.343:k.four||k.museum?1.998:2.514
 const z=k.island?0:k.centre
 const f=k.face(a-(half-13.131)*s,z,s)
 for(let i=0;i<32;i++){
  const h=sole+.172*(i+1)
  f.block(-i*.324,h-.194,0,.332,.195,w,stone,4)
  f.block(-i*.324+.157,h-.057,0,.043,.069,w,iron)
 }
 for(const j of sides){
  for(let i=0;i<28;i+=3){
   f.block(-i*.324,sole+.17*i,j*w*.493,.074,1.088,.074,silver)
   f.block(-i*.324-.38,sole,j*w*.492,.981,.467+.172*i,.098,iron,6)
  }
  for(const h of [.869,1.091])f.beam([.237,sole+h,j*w*.49],[-8.864,sole+h+4.861,j*w*.49],.053,silver)
 }
 const signFace=k.cross(a-(half-14.568)*s,z,s)
 signFace.block(0,3.09,0,2.881,.711,.16,dark)
 sign.way(signFace,0,3.133,.089,2.807)
 for(const x of [-1.12,1.12])signFace.block(x,3.729,0,.042,1.816,.057,silver)
}


function wallArt(k,sign){
 const {id,s,a,width,half}=k
 let n=0
 for(let d=a-12*floor((half-4)/12);d<a+half-3;d+=12){
  const f=k.face(d,width-.216)
  f.block(0,3.043,0,4.396,.724,.186,iron)
  sign.stripe(f,0,3.068,.102,4.222,.68)
  if(id==='haecl')sign.stripe(k.face(d,.17,s),0,2.881,.008,4.232,.673)
  const mural=id==='prmnl'||id==='symcl'||id==='coecl'
  if(mural){
   if(id==='symcl'){
    for(let i=0;i<5;i++)f.block(0,1.831+i*.145,.006,10.607,.032,.019,dark)
    for(let i=0;i<16;i++){
     const x=-4.937+i*.673,y=1.78+.074*((i*i+3*i+2)%11)
     f.block(x,y,.021,.219,.122,.034,dark)
     f.block(x+.091,y,.021,.029,.419,.034,dark)
    }
   }else if(id==='prmnl'){
    for(let i=0;i<29;i++){
     const h=1.062+.454*sin(i*1.348)+.42*cos(i*.584)
     f.panel((i-14)*.364,1.029,.014,.357,h,[0xc8845a,0x64a3ac,0x306569,0xe6b957][(i*i+i*7+floor(i/3))%4],1)
    }
   }else{
    f.block(0,1.674,.016,5.641,1.158,.071,brass,1)
    f.block(0,1.78,.041,5.42,.961,.079,0x305650,1)
    sign.stripe(f,0,1.882,.088,4.656,.749)
    for(const x of [-2.57,2.57])for(const h of [1.842,2.51])f.block(x,h,.084,.132,.126,.044,brass,6)
   }
  }
  const ads=mural?[-4.022,4.022]:[-3.671,-1.196,1.196,3.671]
  for(const [i,x] of ads.entries()){
   const w=1.368
   f.block(x,.873,.14,w+.109,1.991,.124,dark)
   const map=(n+i)%5===1&&!mural
   const ad=map?sign.info:sign.poster((n+i+4+s)%4)
   ad(f,x,.923,.211,w,1.89)
   f.block(x,2.879,.24,w+.08,.061,.246,silver)
   f.block(x,2.853,.278,w-.062,.024,.104,bulb,16)
  }
  n++
 }
}
function hang(k,sign,boards){
 const {a,s,centre,edge,back,four}=k
 // Split the arrival boards at Kenmore and Park Street. The wall and
 // fence tracks serve different branches on the outbound platform.
 for(const [i,board] of boards.entries()){
  const outer=four?!!i:undefined
  const l=four?(outer?back-1.151:edge+1.151):(edge+centre)*.5
  const w=four?2.201:3.254
  for(const u of [-1,1]){
   const d=a+s*(u>0?18.921:-14.9)
   const f=k.cross(d,l,u*s)
   const label=k.id==='pktrm'&&s<0&&!outer?sign.way:sign.directional(s,outer)
   f.block(0,3.508,0,w,.811,.156,iron)
   f.block(0,2.764,0,four?w:2.938,.739,.192,dark)
   for(const t of [-1,1]){
    const p=k.cross(d,l,t*s)
    label(p,0,3.571,.088,w-.126,.686)
    f.block(t*w*.375,4.312,0,.047,1.419,.051,silver)
    board.add(p,0,3.128,.105)
   }
   if(k.id==='pktrm'){
    const z=outer?back-.26:edge+.26
    const p=k.cross(d-2.266*s,z,s)
    p.block(0,2.928,0,.684,.929,.131,dark)
    p.block(0,3.84,0,.051,1.812,.051,iron)
    for(const t of sides)sign.track(s>0?2-i:3+i)(k.cross(d-2.266*s,z,t),0,2.954,.079,.634,.872)
   }
  }
 }
 for(const u of [-22.5,-9,9,22.5]){
  const p=k.face(a+u*s,k.island?.899:centre-.365,k.island?s:-s)
  p.block(0,2.623,0,3.944,.734,.191,dark)
  for(const j of sides)p.block(j*1.423,3.343,0,.046,1.764,.047,silver)
  sign.stripe(p,0,2.672,.103,3.807,.616)
  if(four){
   const t=k.face(a+u*s,centre+.292,s)
   sign.stripe(t,0,2.662,.091,3.763,.634)
  }
  const x=k.cross(a+u*s,centre,s)
  const transfer=abs(u)<11&&sign.change
  const offset=k.island?-.32:four?-.566:-.117
  x.block(offset,3.563,0,2.324,.593,.136,dark)
  for(const j of sides)x.block(offset+.983*j,4.138,0,.046,1.062,.048,iron)
  ;(transfer||sign.way)(x,offset,3.594,.082,2.246,.525)
 }
 for(const l of four?[edge,back]:[edge]){
  const gap=l===edge&&!k.island?1:-1
  for(let i=-3;i<=3;i++){
   const f=k.face(a+8*i,l,-s*gap)
   const p=(x,z)=>f.p(x,sole+.013,z)
   sign.mind.face([p(-.402,-.437),p(.402,-.437),p(.402,-.558),p(-.402,-.558)])
  }
 }
}
function waiting(k,rand,people,path){
 const {a,s,four,island,id,edge,back}=k
 const n=(four?19:k.orange||id==='gover'?14:10)+floor(rand()*5)
 for(let i=0;i<n;i++){
  const d=a+((i+.34+.35*rand())/n-.5)*45
  const outer=four&&i%3===1
  const dir=outer||island?-s:s
  const l=s*(outer?back:edge)+dir*(.792+rand()*.439)
  const p=path.sample(d,l,3.1)
  people.push({...dresser(rand),x:p.x,z:p.z,base:path.level(d,s)+sole,
   yaw:p.yaw-dir*PI/2+(rand()-.5)*1.514,phase:rand()*6.28,pause:1,
   alpha:1,phone:rand()<.49,motion:0,range:2,react:0,look:0})
 }
}
export function hall(B,path,stop,group,rail){
 const [id,name,m]=stop,art=panelAtlas(1024,{pack:true}),sign=stationArt(art,id,name)
 const rand=random(m+739),people=[],boards=[]
 for(const s of sides){
  const k=kit(B,path,stop,s)
  const displays=k.four?[clockBoard(group,rail,id,s,false),clockBoard(group,rail,id,s,true)]
   :[clockBoard(group,rail,id,s)]
  boards.push(...displays)
  shell(k)
  structure(k)
  if(k.museum)museum(B,k,art)
  wallArt(k,sign)
  hang(k,sign,displays)
  steps(k,sign)
  for(const i of [-1,1]){
   const d=k.a+i*9
   const l=k.island?.582:k.centre
   const f=k.face(d,l,k.island?s:-s)
   bench(f)
   f.lathe(2,0,[[.222,sole],[.25,.377],[.236,1.152],[.27,1.173],[.27,1.203],[.22,1.224],[.183,1.224,iron],[0,1.156,dark]],silver,10,6)
  }
  const y=k.a+15*s
  const t=k.face(y,k.island?.645:k.centre,k.island?s:-s)
  if(k.split&&s<0||id==='gover')kiosk(t,sign)
  else{
   t.block(0,sole,0,.136,2.229,.112,silver)
   t.block(0,.623,0,1.238,1.776,.122,iron)
   sign.info(t,0,.678,.068,1.143)
  }
  waiting(k,rand,people,path)
 }
 art.finish(group,'Green Line · '+name+' signs')
 return {people,boards}
}
