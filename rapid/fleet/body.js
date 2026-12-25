import * as T from 'three'
import {batch} from '../../architectural.js'
import {signs,tin,steel,trim,black,seal,dark,light,orange,paint,metal,coach,machinery,
 glow,headlights,tail,indicator,opening,rod} from '../cars/layout.js'

const {PI,cos,sin}=Math
const sill=1.998,head=2.888,doorTop=3.112,eave=3.353
const steelBright=0xced1d2,lightGray=0xe3e4df,graphite=0x252d36
const profile=[[1.4097,eave],[1.403,3.401],[1.367,3.477],[1.306,3.527],
 [1.192,3.569],[1.017,3.597],[.721,3.62],[.377,3.638],[0,3.644]]

// The width tapers into the cab and the crown wraps down onto the facing.
// The pan on a 0700 sits in a roof well, well below contact wire height.
function roof(B,f,L,cab,blind){
 const {half,nose,blue}=L
 for(const s of signs){
  for(let i=1;i<profile.length;i++){
   const [z,y]=profile[i-1],[w,h]=profile[i]
   B.poly([[-nose,y,s*z],[nose,y,s*z],[nose,h,s*w],[-nose,h,s*w]],tin,metal)
   for(const a of signs){
    const u=a*nose,p=(z,y)=>[a*half,y,s*z*.899]
    for(const part of a>0&&blind?[cab,blind]:[B]){
     const color=part===cab&&!blue?L.body:steelBright
     const finish=color===L.body?paint:metal
     part.poly([[u,y,z*s],[u,h,w*s],p(w,h),p(z,y)],color,finish)
     part.poly([p(z,y),p(w,h),p(0,eave)],color,finish)
    }
   }
  }
  // Seams in the stamped roof continue under the ventilation boxes.
  for(let i=0;i<5;i++){
   const z=.176+.192*i
   f.block(0,3.635-.052*z*z,z*s,2*nose,.023,.03,0x818b93,metal)
  }
  for(const x of blue?[2.97]:[-5.55,5.55]){
   if(s>0){
    f.block(x,3.598,0,2.922,.093,1.778,0x5a6267,metal)
    f.block(x,3.684,0,2.805,.071,1.724,0xb0b8bc,metal)
   }
   f.block(x,3.747,.493*s,2.527,.011,.587,graphite,machinery)
   for(let i=-6;i<=6;i++)f.block(x+i*.193,3.758,.492*s,.014,.018,.588,0x818689,metal)
   f.block(x,3.705,.864*s,2.57,.032,.019,seal,machinery)
  }
  if(blue){
   f.block(-3.02,3.632,s*.314,2.073,.054,.085,graphite,machinery)
   for(const x of [-3.86,-2.22])f.lathe(x,s*.314,[[.076,3.648],[.076,3.728],[.041,3.752],[.008,3.752]],0x815c4b,8)
  }
 }
 f.block(0,3.354,0,2*nose,.056,2.683,lightGray,coach)
}

function trucks(B,f,L){
 const {half,blue,axle}=L
 f.block(0,.794,0,2*half-.048,.282,2.63,seal,machinery)
 f.block(0,1.019,0,2*half-.053,.093,2.791,0x696f75,metal)
 const n=blue?3:5,span=(2*axle-3.48)/n
 for(let j=0;j<n;j++){
  const x=(j-(n-1)/2)*span
  f.block(x,.267,0,span-.089,.544,2.186,0x494c4f,machinery)
  for(const s of signs){
   f.block(x,.317,s*1.112,span-.216,.429,.076,j%2?0x45494b:0x6c6c6a,machinery)
   for(let i=0;i<5;i++)f.panel(x,.389+i*.065,1.152*s,span-.42,.024,black,machinery)
  }
 }
 for(const q of signs){
  const center=q*axle
  f.block(center,.441,0,3.07,.383,1.964,black,machinery)
  f.block(q*(half-.53),.55,0,.982,.427,2.05,dark,machinery)
  f.block(q*(half-.1),.636,0,.528,.219,.386,black)
  f.block(q*(half+.148),.601,0,.139,.334,.539,0x535451,machinery)
  for(const s of signs){
   f.block(center,.349,s*1.078,2.716,.289,.169,0x3a3f43,machinery)
   f.block(center,.492,s*1.106,1.439,.192,.301,black,machinery)
   f.block(center,.135,s*1.066,1.447,.093,.231,0x69675b,machinery)
   for(const d of signs){
    const x=center+d*(blue?.975:1.0415)
    f.beam([x,.3556,.648*s],[x,.3556,.789*s],.3556,dark,14)
    f.beam([x,.3556,.789*s],[x,.3556,1.13*s],.199,0x252a2f,8)
    f.block(x,.21,s*1.157,.358,.34,.192,0x3e4244,machinery)
    f.block(x,.27,s*1.267,.204,.207,.043,0x68635e,machinery)
    f.block(center+d*.544,.584,1.093*s,.289,.173,.329,0x46494d,machinery)
   }
  }
 }
}

function bank(B,G,art,L,f,x,w,main){
 const {blue,inner,side,body}=L
 const base=blue?1.477:1.398
 // Keep the driver's and platform camera's near plane from slicing a
 // whole 5-6 m run of facing into very long, nearly edge-on triangles.
 const panels=Math.ceil(w/1.16),length=w/panels
 for(let k=0;k<panels;k++){
  const a=x+(k-(panels-1)*.5)*length
  f.panel(a,1.009,side,length,base-1.009,steelBright,metal)
  f.panel(a,base,side,length,sill-base,body,paint)
  f.panel(a,base,side+.004,length,.017,blue?0x182c65:0xc05621)
  f.panel(a,head,side,length,doorTop-head,steelBright,metal)
  f.panel(a,L.platformHeight,inner,length,sill-L.platformHeight,lightGray,coach)
  f.panel(a,head,inner,length,doorTop-head,lightGray,coach)
  if(blue){
   for(let i=0;i<4;i++){
    f.panel(a,1.041+i*.113,side+.006,length,.022,0x868d8e,metal)
    f.panel(a,1.064+i*.113,side+.007,length,.015,steelBright,metal)
   }
  }else f.panel(a,1.122,side+.006,length,.026,0x818788,metal)
 }
 const n=main?(blue?3:2):1
 const span=main?(blue?1.412:1.471):blue?1.532:.945
 const gap=blue?.099:.128
 const width=span*n+gap*(n-1)
 // Leave a full leaf-length of uninterrupted wall beside each doorway.
 const u=main?x:x+Math.sign(x)*(blue?.268:.368)
 let edge=x-w*.5
 for(let i=0;i<=n;i++){
  const left=u-width*.5+i*(span+gap),right=i===n?x+w*.5:left
  const mid=(edge+right)*.5
  const count=Math.ceil((right-edge)/.726)
  for(let k=0;k<count;k++){
   const span=(right-edge)/count
   f.panel(edge+(k+.5)*span,sill,side,span,head-sill,steelBright,metal)
  }
  f.panel(mid,sill,inner,right-edge,head-sill,lightGray,coach)
  if(i<n)opening(B,G,f,left+span*.5,sill,1.341,span,head-sill,blue?.116:.088,.038,side+.009,inner-.014,black)
  edge=left+span
 }
 f.block(u,sill-.038,inner-.003,width+.012,.038,.057,tin,metal)
 if(!main){
  art.id(B,f,u,1.15,side+.01,.427,.149)
  art.flag(B,f,u-Math.sign(x)*(.214+span*.5),2.688,side+.014,.294)
  art.access(B,f,u-Math.sign(x)*(.213+span*.5),2.06,side+.014,.176)
 }else{
  const xs=blue?[-1.784,1.784]:[x-Math.sign(x)*1.127]
  for(const a of xs)art.logo(B,f,a,base+.038,side+.009,blue?.397:.478)
  f.panel(x,2.953,side+.004,1.287,.211,black)
  art.route(B,f,x,2.967,side+.012,1.196,.166)
  if(!blue)art.access(B,f,x+Math.sign(x)*2.063,2.058,side+.011,.182)
 }
}
function sideWall(B,G,art,L,s){
 const {blue,nose,side,inner,platformHeight:floor,doorCenters:doors}=L
 const f=B.frame(0,0,s),jamb=L.leaf+.037
 f.block(0,doorTop,(side+inner)/2,2*nose,eave-doorTop,side-inner,steelBright,metal)
 f.panel(0,eave-.035,side+.008,2*nose,.018,0x757f84,metal)
 for(let i=0;i<doors.length-1;i++)bank(B,G,art,L,f,(doors[i]+doors[i+1])*.5,doors[i+1]-doors[i]-2*jamb,true)
 const w=nose-doors.at(-1)-jamb
 for(const q of signs)bank(B,G,art,L,f,q*(nose-w*.5),w,false)
 for(const x of doors){
  for(const q of signs){
   const u=x+q*(jamb-.0185)
   f.block(u,floor,1.337,.037,doorTop-floor,.154,0x868a89,metal)
   f.panel(u-.009*q,floor+.011,side+.008,.018,1.955,black)
   f.panel(u-.01*q,floor+.009,inner-.008,.016,1.969,seal,coach)
  }
  f.block(x,floor-.038,1.323,2*jamb,.037,.207,steel,metal)
  f.panel(x,1.009,side,2*jamb,floor-1.009,tin,metal)
  f.panel(x,3.176,side+.01,blue?.196:.589,.089,seal)
  f.panel(x,3.19,side+.015,blue?.154:.535,.057,blue?orange:0xff7c1f,indicator)
 }
 const cab=s*(nose-.09)
 rod(B,[f.p(cab,1.271,side),f.p(cab,1.318,side+.031),f.p(cab,1.895,side+.031),f.p(cab,1.932,side)],.011,steel,metal,6)
}

function optic(B,f,x,y,z,r,color,kind){
 const p=(i,R,d)=>f.p(x+cos(i*PI/8)*R*r,y+sin(i*PI/8)*R*r,z+d)
 for(let i=0;i<16;i++){
  B.poly([p(i,1.173,0),p(i+1,1.173,0),p(i+1,.898,.019),p(i,.898,.019)],tin,metal)
  B.poly([p(i,.898,.019),p(i+1,.898,.019),f.p(x,y,z+.037)],color,kind)
 }
}

function end(B,G,art,L,a,front=a>0){
 const {blue,half,nose,body,side}=L
 const f=B.frame(a*half,0,0,-a)
 const W=side*.899
 const sky=front&&!blue?3.071:3.012
 const skirt=blue?1.477:1.398
 const cab=front&&!blue
 for(const s of signs){
  const p=(j,h)=>[a*(j?nose:half),h,s*(j?side:W)]
  for(const [b,t,color] of [[.944,skirt,steelBright],[skirt,sill,body],[sill,eave,steelBright]]){
   const tint=cab?body:color
   B.poly([p(0,b),p(1,b),p(1,t),p(0,t)],tint,tint===body?paint:metal)
  }
 }
 f.block(0,.917,-.059,W*2,skirt-.917,.119,cab?body:steelBright,cab?paint:metal)
 for(let j=0;j<3;j++)f.block(0,1.003+j*.052,.079,2*W+.024,.029,.176,0x77797a,metal)
 f.block(0,skirt,-.056,2*W,sill-skirt,.104,body)
 f.block(0,sky,-.059,2*W,eave-sky,.117,cab?body:steelBright,cab?paint:metal)
 // A recessed black cab mask on the 1400. Siemens cars retain stainless
 // cladding on the windshield posts and a blue band under the glazing.
 const outer=blue?.069:.116
 for(const s of signs){
  const w=W-.391-outer,u=s*(.391+w*.5)
  f.block((W-outer*.5)*s,sill,-.055,outer,sky-sill,.109,cab?body:steelBright,cab?paint:metal)
  f.block(s*.357,sill,-.059,.068,sky-sill,.119,cab?black:tin,cab?paint:metal)
  if(front){
   if(cab){
    f.panel(s*.586,1.257,.009,.936,.741,black)
    f.panel(s*.586,sky,.005,.938,.203,black)
    f.panel(s*1.084,1.736,.007,.145,.262,black)
   }
   opening(B,G,f,u,sill,-.042,w,sky-sill,cab?.143:.108,.049,.014,-.123,black)
   // Two-speed rubber wipers parked outboard of the operator's sightline.
   rod(B,[f.p(u-.144*s,sill-.027,.023),f.p(u+.119*s,sill+.066,.039),f.p(u+.299*s,sill+.182,.037)],.009,black,paint,5)
   rod(B,[f.p(u+.272*s,sill+.026,.048),f.p(u+.331*s,sky-.31,.048)],.012,black,paint,5)
   f.block(u-.144*s,sill-.037,.029,.117,.047,.053,black)
   if(blue){
    f.block(.948*s,1.203,.018,.472,.217,.059,black)
    f.block(1.017*s,1.234,.055,.238,.153,.025,steel,metal)
    f.panel(1.017*s,1.25,.071,.202,.119,0xffedca,headlights)
    f.panel(.802*s,1.258,.059,.083,.1,0xea201b,tail)
    f.block(1.056*s,3.081,.009,.176,.118,.03,seal)
    f.panel(1.056*s,3.107,.027,.138,.066,0xfe4123,tail)
   }else{
    f.block(.956*s,1.366,.021,.352,.431,.044,black)
    optic(B,f,.962*s,1.586,.048,.128,0xfff7d8,headlights)
    optic(B,f,.965*s,3.135,.026,.071,0xfb2d25,tail)
   }
  }else{
   f.block(u,sill,-.055,w,sky-sill,.113,tin,metal)
   f.block(s*1.117,1.293,.018,.077,1.464,.061,seal)
  }
  for(const j of [0,1,2])f.block(s*.42,1.262+j*.742,.041,.053,.103,.059,steel,metal)
 }
 f.block(0,1.099,.019,.726,sill-1.099,.072,cab?graphite:steelBright,cab?paint:metal)
 if(!cab)f.panel(0,skirt,.057,.718,sill-skirt,body)
 for(const s of signs){
  f.block(.332*s,sill,.019,.062,sky-sill,.068,cab?black:steel,cab?paint:metal)
  f.block(.379*s,1.097,.021,.035,sky-1.097,.065,seal)
  rod(B,[f.p(.446*s,1.276,.027),f.p(.446*s,1.342,.108),f.p(.446*s,1.902,.108),f.p(.446*s,1.977,.038)],.014,steel,metal,6)
 }
 opening(B,G,f,0,sill,.03,.602,sky-sill,.094,.039,.056,-.033,black)
 f.block(0,sky,.023,.732,.081,.084,cab?black:tin)
 f.block(.241,1.796,.067,.135,.026,.089,tin,metal)
 if(front){
  f.block(0,sky+.002,.04,1.38,.219,.065,black)
  art.route(B,f,0,sky+.021,.076,1.289,.183)
  art.logo(B,f,0,blue?1.542:1.344,.062,.389)
  if(!blue)f.panel(-.711,1.133,.019,.46,.114,steelBright,metal)
  art.id(B,f,-.711,1.142,.025,.409,.102)
 }else{
  art.exit(B,f,0,1.56,.065,.331)
 }
}

export function coachwork(L,material,art){
 const B=batch(T,material.shell,true),G=batch(T,material.pane),f=B.frame(0,0)
 const cab=L.blue?B:batch(T,material.shell,true)
 const blind=L.blue?null:batch(T,material.shell,true)
 roof(B,f,L,cab,blind);trucks(B,f,L)
 for(const s of signs)sideWall(B,G,art,L,s)
 end(B,G,art,L,-1)
 end(cab,G,art,L,1)
 // B cars have the same storm-door glass. The solid steel end panels
 // cover both sides of the unused windshields in the common pane mesh.
 if(blind)end(blind,null,art,L,1,false)
 return {skin:B.mesh(L.name+' · carbody'),glass:G.mesh(L.name+' · glazing'),
  front:blind&&cab.mesh(L.name+' · cab ends'),rear:blind?.mesh(L.name+' · vestibule ends')}
}

export function door(L,material,art){
 const B=batch(T,material.shell,true),G=batch(T,material.doorGlass)
 const f=B.frame(0,0),back=B.frame(0,0,-1)
 const {leaf,blue}=L
 const y=L.platformHeight+.006,t=blue?2.867:2.929,w=leaf-(blue?.177:.161)
 const base=blue?1.477:1.398
 f.block(0,y,0,leaf,sill-y,.056,steel,metal)
 f.block(0,t,0,leaf,doorTop-t,.056,steel,metal)
 if(blue)f.panel(0,base,.03,leaf,sill-base,L.body)
 f.panel(0,1.197,.034,leaf-.046,.037,0x70787d,metal)
 for(const s of signs){
  f.block(s*(w+leaf)*.25,sill,0,(leaf-w)*.5,t-sill,.056,steel,metal)
  f.block(s*(leaf*.5-.011),y,0,.022,doorTop-y,.076,seal)
 }
 opening(B,G,f,0,sill,0,w,t-sill,.096,.031,.032,-.033,black)
 art.warning(B,back,0,1.883,.038,leaf*.786,.062)
 art.hold(B,f,0,1.834,.036,leaf*.74,.055)
 return [B.mesh(L.name+' · sliding doors'),G.mesh(L.name+' · door glass')]
}
