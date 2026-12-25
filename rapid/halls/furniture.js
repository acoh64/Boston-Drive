import {H,edge,overlooks,sides,steel,red,graphite,ink,cream,brass,hazard} from './room.js'
const {min,max,abs}=Math

function stairs(k,sign,s){
 const {B,id,face,hand,to,island,center}=k
 if(island&&k.dir<0)return
 const paired=island&&!center||id==='portr'||id==='sstat'
 const w=island?min(4.342,2*(to-edge-2.257)):min(3.762,to-edge-2.872)
 const x=island?to:to-.528-w/2
 const t=s*46.479,f=face(t,x,s*hand),r=w*.5
 const stone=id==='alfcl'||id==='davis'?0x9f6550:0xaca99e
 const n=20,rise=.164,tread=.299,len=n*tread,y=H+rise*n
 const stairWidth=paired?w*.592:w,join=-r+stairWidth
 // A return landing disappears behind the tiled cheek walls. A door
 // into the upper hall is implied beyond the visible flight of steps.
 f.block(len+1.379,H,0,2.81,y-H,w,stone,4)
 f.block(len+2.783,y,0,.229,k.vault(x)-y+.014,w,graphite)
 for(let j=0;j<n;j++){
  const a=j*tread,b=a+tread,h=H+(j+1)*rise,p=f.p
  B.poly([p(a,h,-r),p(b,h,-r),p(b,h,r),p(a,h,r)],stone,4)
  B.poly([p(a,h-rise,-r),p(a,h-rise,r),p(a,h,r),p(a,h,-r)],0x7b7a76)
  B.poly([p(a-.003,h-.047,-r),p(a-.003,h-.047,r),p(a-.003,h,r),p(a-.003,h,-r)],j%5===0?hazard:ink)
  if(paired){
   B.poly([p(a,h+.006,join),p(b,h+.006,join),p(b,h+.006,r),p(a,h+.006,r)],0x676a66,9)
   B.poly([p(a,h+.009,join),p(a+.032,h+.009,join),p(a+.032,h+.009,r),p(a,h+.009,r)],hazard)
  }
 }
 for(const j of sides){
  const d=j*r,p=f.p,z=d+j*.035
  const A=p(-.168,H,z),C=p(len,H,z),D=p(len,y+.441,z),E=p(-.168,H+.441,z)
  B.poly([A,C,D,E],stone,1,[0,0,len/2.4,0,len/2.4,(y-H+.441)/2.4,0,.18],[.521,.537,1,1])
  f.block(len+1.38,H,z,2.78,max(.47,k.vault(x+j*r*s*hand)-H),.166,stone,1)
  f.beam([-.21,H+.41,z],[len,y+.457,z],.101,steel,4)
 }
 for(const z of paired?[-r+.048,join,r-.048]:[-r+.048,r-.048]){
  const rubber=paired&&z>0
  for(let j=0;j<=4;j++)f.block(j*len/4,H+rise*n*j/4,z,.05,1.096,.057,steel)
  for(const h of [.775,1.035]){
   const c=rubber&&h>1?ink:steel
   f.beam([0,H+h,z],[len,y+h,z],rubber?.062:.043,c,6)
   f.beam([-.369,H+h,z],[0,H+h,z],.044,c,5)
  }
 }
 const posts=k.cross(t-s*.732,x,-s)
 const width=min(w+.122,3.12)
 posts.block(0,3.517,0,width,.684,.158,ink)
 sign.way(s)(posts,0,3.548,.089,width-.069,.62)
 for(const j of sides){
  const d=j*width*.383,h=k.vault(x+d*hand*s)
  posts.block(d,4.197,0,.052,h-4.188,.054,steel)
 }
 const side=k.cross(t-3.186*s,x,-s)
 side.block(0,3.577,0,2.256,.571,.146,ink)
 sign.change(side,0,3.593,.084,2.196,.531)
 for(const j of sides)side.block(j*.899,4.144,0,.043,k.vault(x+j*.899*s*hand)-4.134,.05,steel)
}

function elevator(k,sign,t,x){
 const {face,cross,vault,id}=k,h=vault(x),f=face(t,x)
 f.block(0,H,0,2.821,h-H,2.19,id==='davis'?0x879498:0x757e7d,6)
 for(const s of sides){
  const g=cross(t,x,s)
  g.block(0,H,1.43,1.724,2.389,.112,graphite,6)
  for(const a of sides){
   g.panel(a*.359,H,1.49,.704,2.137,steel,6)
   g.panel(a*.359,H+1.121,1.501,.434,.778,0x253742,6)
   g.panel(a*.359,H+1.148,1.506,.384,.724,0x47616c,6)
   g.block(a*.998,H,1.427,.136,h-H,.148,steel,6)
  }
  g.block(0,H+2.431,1.442,1.94,.416,.163,ink)
  sign.lift(g,0,H+2.454,1.535,1.851,.367)
  g.panel(.789,H+.962,1.493,.09,.287,brass,6)
  g.panel(.789,H+1.147,1.51,.054,.056,0x70ffbc,16)
  const p=face(t,x,s)
  p.block(0,3.018,1.127,2.771,.543,.102,ink)
  sign.stripe(p,0,3.039,1.189,2.699,.492)
  if(id==='davis'){
   sign.history(p,0,1.534,1.105,2.55,1.419)
  }else sign.glass(p,0,1.794,1.104,2.589,.954)
 }
}

function seat(k,t,x,i){
 const modern=k.id==='dwnxg'&&k.dir<0
 const f=k.face(t,x),B=k.B
 if(modern){
  // A grouping of separately chamfered granite seats.
  for(let j=-1;j<=1;j++){
   const a=j*.967,d=(i+j)%2*.13
   const outline=[[-.41,-.23],[.305,-.3],[.432,.198],[.317,.325],[-.384,.287]]
   const pts=outline.map(([x,z])=>f.p(a+x,H+.497,z+d))
   for(let m=0;m<pts.length;m++){
    const n=(m+1)%pts.length,A=pts[m],C=pts[n]
    B.poly([A,C,[C[0],C[1]-.497,C[2]],[A[0],A[1]-.497,A[2]]],0xa9a49f,4)
    B.poly([A,C,f.p(a,H+.497,d)],0xb6b4ae,4)
   }
   if((j+i)%2)f.block(a,H+.423,d-.316,.787,.52,.162,0x9e9a95,4)
  }
  return
 }
 const color=k.id==='alfcl'||k.id==='andrw'?0x9d613e:0xc28449
 for(const a of [-1.101,1.101]){
  f.block(a,H,0,.128,.462,.526,graphite,6)
  f.block(a,H+.304,-.258,.101,.712,.119,graphite,6)
 }
 for(let j=-1;j<=1;j++){
  f.block(0,H+.429,j*.169,2.836,.067,.141,color)
  f.block(0,H+.781+.128*j,-.226,2.836,.111,.057,color)
 }
 for(const a of [-1.349,.007,1.339]){
  f.block(a,H+.489,.16,.048,.197,.052,steel,6)
  f.block(a,H+.68,-.02,.053,.065,.447,steel,6)
 }
}

function posterCase(k,art,t,x,side,map=false){
 const f=k.face(t,x,side),w=map?1.143:1.177,h=map?1.691:1.67
 f.block(0,1.352,0,w+.123,h+.096,.078,graphite,6)
 art(f,0,1.401,.048,w,h)
 f.block(0,1.41+h,.063,w+.139,.076,.166,steel)
 f.panel(0,1.42+h,.152,w-.03,.036,cream,16)
}

export function displays(k,sign){
 const {island,otherWall,id,face,from,to}=k
 function gallery(x,side,behind){
  for(let i=-5;i<=5;i++){
   const t=i*11.833,f=face(t,x,side)
   if(!behind&&(k.split&&!k.lower&&overlooks(t)||i===0&&id!=='pktrm'))continue
   f.block(0,3.142,0,4.097,.695,.098,graphite,6)
   sign.stripe(f,0,3.163,.061,4.021,.651)
   if(id==='davis'&&abs(t)<5||id==='andrw'&&abs(t)<5)continue
   if(!behind&&abs(t)>46&&abs(t)<54)continue
   if(id==='cntsq'&&i%2===0){
    f.block(0,1.343,0,5.859,1.773,.048,brass,6)
    sign.glass(f,0,1.369,.031,5.784,1.698)
    sign.tablet(f,0,1.911,.051,2.924,.678)
   }else if((id==='sstat'||id==='brdwy'||id==='pktrm')&&i%3===0){
    sign.tablet(f,0,1.946,.054,3.944,.909)
   }else{
    const j=(i+9+k.dir+Number(behind))%4
    const pair=behind||i%2===0
    for(const s of pair?sides:[0]){
     const map=!behind&&s===1
     posterCase(k,map?sign.map:sign.ads[(j+s+4)%4],t+s*1.128,x,side,map)
    }
   }
   if(i!==5&&i%2===0&&id!=='davis'&&id!=='andrw'){
    const t2=t+5.913,g=face(t2,x,side)
    if(behind&&id==='brdwy')sign.tablet(g,0,2.114,.033,3.722,.822)
    else if(behind||id==='knncl')sign.local(g,0,1.762,.036,3.417,1.073)
   }
  }
 }
 if(!island)gallery(to-.121,-1,false)
 if(otherWall)gallery(from+.189,1,true)
}

function hung(k,sign,boards){
 const {island,id,face,cross,dir,hand,to,suspension}=k
 // The nearer board is readable looking along the platform from the
 // boarding camera. One printed route sign and one clock face each way.
 for(const t of [-59.7,-25.18,8.267,25.18,59.7]){
  if(abs(t)<9&&k.center)continue
  const x=edge+1.176,w=2.253
  const f=cross(t,x,1)
  f.block(0,3.38,0,w,1.066,.149,ink)
  if(k.lower&&overlooks(t))f.block(0,5.583,0,w+.524,.113,.18,graphite)
  for(const j of sides){
   const g=cross(t,x,j)
   sign.direction[dir](g,0,3.934,.081,w-.063,.481)
   boards.add(g,3.423,.082,w-.074,dir)
   f.block(j*.918,4.441,0,.043,suspension(t,x-j*.918*hand)-4.435,.051,steel)
  }
  if(id==='alfcl'||id==='andrw'){
   const track=sign.track(dir>0?1:2)
   const g=cross(t-1.553,edge+.444,1)
   g.block(0,3.58,0,.553,.687,.112,ink)
   g.block(0,4.263,0,.044,suspension(t,edge+.444)-4.258,.051,steel)
   for(const j of sides)track(cross(t-1.553,edge+.444,j),0,3.603,.063,.509,.632)
  }
 }
 for(const i of [-5,-3,-2,-1,1,2,3,5]){
  const t=i*11.833,x=min(to-.381,edge+(island?2.559:2.422)),g=face(t,x)
  const width=3.967
  g.block(0,3.308,0,width,.727,.151,ink)
  for(const j of sides){
   g.block(j*1.618,4.024,0,.053,suspension(t,x)-4.021,.061,steel)
   sign.stripe(face(t,x,j),0,3.339,.082,width-.076,.657)
  }
 }
}

export function furniture(k,sign,boards){
 const {to,island,face,id,center,dir}=k
 for(const j of sides)stairs(k,sign,j)
 if(!center)displays(k,sign)
 hung(k,sign,boards)
 if(island&&dir>0)elevator(k,sign,0,to)
 if(!island&&id!=='pktrm')elevator(k,sign,0,to-1.181)
 const outer=k.split&&!k.lower?40.271:35.49
 for(const [i,t] of [-outer,-11.83,11.83,outer].entries()){
  const x=island?to-.481:to-.968
  seat(k,t,x,i)
  if((i+Number(dir>0))%2===0){
   const g=face(t+1.906,x)
   g.lathe(0,0,[[.234,H],[.234,H+.092,ink],[.264,H+.904],[.288,H+.927],
    [.281,H+.978],[.177,H+.978,graphite],[.042,H+.913,ink]],steel,9,6)
  }
 }
 if(!island)return
 // A fixed map in a two-sided stainless steel case.
 for(const t of [-23.667,23.667]){
  const x=to-.39,f=face(t,x)
  f.block(0,H,0,.107,2.012,.125,steel)
  posterCase(k,sign.map,t,x-.104,-1,true)
 }
}
