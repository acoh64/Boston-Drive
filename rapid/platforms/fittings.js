import {both,ink,steel,ivory,red,iron} from './geometry.js'

const {min,max,abs,cos,PI,ceil}=Math
const gray=0x8f918c,trim=0x58616a,wood=0x925b3c
const clear=(k,d,guard=3)=>d>k.a+guard&&d<k.b-guard

function light(k,from,to,x){
 const {ceiling,face,lamp,id}=k
 const d=(from+to)*.5,span=to-from-.052
 const f=face(d,x)
 const h=min(ceiling(from,x),ceiling(d,x),ceiling(to,x))-.366
 f.block(0,h,0,span,.149,.293,iron,6)
 f.block(0,h-.083,0,span-.159,.104,.19,lamp,16)
 for(const s of both){
  f.block(s*(span*.45),h+.077,0,.032,.334,.036,trim,6)
  if(id==='north'||id==='aqucl')f.block(0,h+.011,s*.146,span,.147,.042,steel,6)
 }
}
// Match the wave over Aquarium in three dimensions. Joined band faces
// are cheaper than lots of cylinders and carry the same metal finish.
function rib(k,d){
 const {point,lo,hi,ceiling,B,id,face,height}=k
 const a=lo(d),b=hi(d),curve=id==='aqucl'||id==='mvbcl'
 if(curve){
  const n=id==='aqucl'?22:8
  const y=(t,x)=>ceiling(t,x)-.12
  for(let i=0;i<n;i++){
   const x=a+(b-a)*i/n,u=a+(b-a)*(i+1)/n
   const L=d-.044,R=d+.044
   const p=[point(L,x,y(L,x)),point(R,x,y(R,x)),point(R,u,y(R,u)),point(L,u,y(L,u))]
   B.poly(p,steel,6)
   B.poly([p[0],p[3],point(L,u,y(L,u)+.137),point(L,x,y(L,x)+.137)],trim,6)
   B.poly([p[1],p[2],point(R,u,y(R,u)+.137),point(R,x,y(R,x)+.137)],trim,6)
  }
 }else if(id==='state'||id==='dwnxg'||id==='north'){
  for(const [x,z] of [[a,1.327],[1.327,b]]){
   const f=face(d,0,1)
   f.beam([0,ceiling(d,x)-.117,x],[0,ceiling(d,z)-.117,z],.144,k.roof,6)
  }
 }else{
  const f=face(d,0,1),z=(a+b)/2
  const deep=id==='bbsta'||id==='tumnl'
  const base=height-(deep?.436:.226)
  f.block(0,base,z,deep?.464:.208,height-base+.022,b-a,deep?k.post:trim,4)
  if(!deep)f.block(0,base-.027,z,.386,.064,b-a,gray,6)
 }
}
function column(k,sign,d,x,i){
 const {id,H,face,post,ceiling,color,cross}=k
 const f=face(d,x),h=ceiling(d,x)
 k.shade(d,x,.827,.715)
 const round=['north','haecl','dwnxg','mvbcl','aqucl'].includes(id)
 const tiled=['state','milk','bomnl','gover'].includes(id)
 if(round){
  const r=id==='north'||id==='haecl'?.318:.245
  f.lathe(0,0,[[r+.022,H],[r+.022,H+.112,iron],[r,H+.136,trim],[r,3.271,post],
   [r+.012,3.321,gray],[r+.012,3.487,id==='haecl'||id==='north'?steel:color,0],[r,3.52,gray],
   [r,h-.477,post],[r+.123,h-.286,post],[r+.157,h,trim]],post,12,6)
  for(const y of [2.013,3.109])f.lathe(0,0,[[r+.002,y],[r+.002,y+.021]],trim,12,6)
 }else if(tiled){
  const width=id==='state'||id==='milk'?.762:.598
  f.block(0,H,0,width+.057,.154,width+.057,gray,6)
  for(const dir of both){
   const front=face(d,x,dir),side=cross(d,x,dir)
   for(const v of [front,side]){
    const body=id==='milk'?post:id==='bomnl'?ivory:k.tile
    v.panel(0,H+.138,width/2,width,2.044,body,1)
    v.panel(0,H+2.182,width/2,width,.544,id==='gover'?0x9a988a:color)
    v.panel(0,H+2.726,width/2,width,h-H-2.726,post,1)
   }
  }
  f.block(0,h-.294,0,width+.279,.295,width+.291,k.roof)
  if(id==='bomnl')for(const a of both)for(const b of both)f.block(a*width*.5,H,b*width*.5,.047,h-H,.048,steel,6)
  if(id==='gover'&&i%3===0){
   // Bright red riser and valve on the renovated white piers.
   const v=cross(d,x,i%2?1:-1)
   v.beam([0,H,.376],[0,h-.276,.376],.064,red,7)
   v.beam([0,H+1.111,.36],[0,H+1.111,.628],.066,red,7)
   for(let j=0;j<8;j++){
    const bend=q=>[.141*cos(q),H+1.111+.141*Math.sin(q),.613]
    v.beam(bend(PI*j/4),bend(PI*(j+1)/4),.021,red,4)
   }
  }
 }else{
  const stout=id==='tumnl'||id==='bbsta'
  if(stout){
   f.block(0,H,0,.65,h-H,.596,post,4)
   f.block(0,H,0,.692,.206,.663,gray)
   f.block(0,h-.899,0,.694,.976,.646,post)
   f.block(0,3.32,0,.677,.388,.614,color)
  }else{
   f.block(0,H,0,.147,h-H,.294,post)
   for(const s of both){
    f.block(0,H,.192*s,.394,h-H,.08,post,6)
    f.beam([0,h-.764,0],[s*.756,h-.18,0],.073,post,4)
    for(let j=0;j<5;j++)f.panel(s*.116,H+.211+.475*j,.241,.047,.049,steel)
   }
   f.block(0,H,0,.562,.154,.504,iron)
   f.block(0,h-.308,0,.634,.266,.504,gray)
  }
 }
 if(i%4===2){
  const v=cross(d,x,i%8===2?-1:1)
  v.block(0,2.01,.364,.321,.593,.171,red)
  v.panel(0,2.119,.457,.242,.391,ivory)
  for(let n=0;n<5;n++)v.panel(0,2.392+.019*n,.466,.171,.01,iron)
  v.block(0,2.156,.452,.133,.084,.08,red)
  sign.help(v,0,2.521,.457,.306)
 }
}
export function structure(k,sign){
 const {a,b,id,m,blue}=k
 const n=ceil((b-a)/(blue?5.56:6.43)),step=(b-a)/n
 for(let i=0;i<n;i++){
  const d=a+step*i
  light(k,d,d+step,id==='aqucl'?1.229:1.393)
  if(id!=='bomnl')light(k,d,d+step,k.shared?7.974:k.island?id==='bbsta'?4.732:k.back(d)-.774:k.back(d)-.483)
  if(i===0)continue
  const t=d-m
  rib(k,d)
  if(abs(t)<3.782||abs(abs(t)-7.552)<2.338)continue
  if(k.passage&&abs(d-k.passage.d)<k.passage.w*.5+.972)continue
  const exit=blue?30.653:43.464
  if(abs(abs(t)-exit)<7.976)continue
  if(abs(abs(t)-(blue?17.27:25.759))<1.553)continue
  if(id==='aqucl'&&i%2||id==='bomnl'&&k.back(d)<6.04)continue
  if(k.island&&abs(abs(t)-13)<2.79&&id==='bbsta')continue
  const x=id==='mvbcl'?4.941:id==='north'?4.58:id==='aqucl'?5.187:4.287
  column(k,sign,d,x,i)
 }
}
function overhead(k,sign,clocks,d,live){
 const {cross,dir,ceiling}=k
 const x=live?3.19:3.25
 const bottom=live?3.435:3.473
 const w=live?2.614:2.871,h=live?1.124:.604
 const f=cross(d,x)
 f.block(0,bottom,0,w,h,.17,ink)
 f.block(0,bottom+h,0,w+.066,.066,.198,steel,6)
 for(const s of both){
  const mount=ceiling(d,x-s*k.hand*.731)-bottom-h
  f.block(s*.731,bottom+h,0,.048,max(.079,mount),.064,trim,6)
  const v=cross(d,x,s)
  if(live){
   clocks.add(v,bottom+.052,.094,w-.129,dir)
   sign.direction[dir](v,0,bottom+.558,.094,w-.097,.528)
  }else sign.name(v,0,bottom+.038,.094,w-.061,.527)
 }
}
function furniture(k,sign,d,x,ad){
 const f=k.face(d,x),{H}=k
 k.shade(d,x,.771,.431)
 const graphic=ad?sign.ads[ad<0?0:1]:sign.map
 const w=ad?.946:1.113
 f.block(0,H,.01,.083,1.91,.122,trim,6)
 f.block(0,H,.01,.598,.093,.252,steel,6)
 f.block(0,H+.397,0,w+.094,1.728,.153,iron)
 f.panel(0,H+.441,.08,w,1.634,ivory)
 graphic(f,0,H+.453,.084,w-.037,1.598)
 sign.emblem(f,0,H+2.123,.086,w+.088,.295)
 f.block(0,H+2.114,0,w+.129,.312,.153,iron)
 const rear=k.face(d,x,1)
 sign.emblem(rear,0,H+2.123,.086,w+.088,.295)
 ;(ad?sign.map:sign.ads[0])(rear,0,H+.467,.083,w-.05,1.572)
}
// Cast-aluminium arms and a curved wooden back, or slatted stainless
// seats in newer stations. Bench feet leave the tiled surface visible.
function bench(k,d,x,flat){
 const {H}=k,f=k.face(d,x)
 const material=flat?steel:wood
 k.shade(d,x,1.901,.671)
 for(const u of [-1.143,1.143]){
  f.block(u,H,0,.193,.443,.386,iron,6)
  f.block(u,H+.421,0,.286,.048,.579,trim,6)
  f.block(u,H+.445,-.211,.111,.444,.088,iron,6)
 }
 for(let j=0;j<6;j++){
  const c=flat?steel:j%2?0xb8724d:wood
  f.block(0,H+.457-.026*cos(j*.714),j*.105-.22,3.013,.052,.085,c,flat?6:0)
 }
 for(let i=0;i<4;i++)f.block(0,H+.555+i*.122,-.266-i*.028,3.013,.102,.066,material,flat?6:0)
 for(const q of [-1.461,-.49,.49,1.461]){
  f.beam([q,H+.456,.231],[q,H+.738,.193],.026,trim)
  f.beam([q,H+.738,.193],[q,H+.738,-.26],.026,trim)
 }
}
function bin(k,d,x){
 const f=k.face(d,x),H=k.H
 k.shade(d,x,.627,.595)
 f.lathe(0,0,[[.242,H],[.268,H+.141,ink],[.301,H+.863,trim],[.322,H+.924,steel],[.254,H+.991,iron],[.173,H+.986,ink]],trim,10,6)
 f.lathe(0,0,[[.293,H+.683],[.304,H+.79]],k.color,10)
 f.block(0,H+.913,0,.361,.025,.348,ink)
}
function help(k,sign,d,x){
 const f=k.face(d,x),H=k.H
 k.shade(d,x,.869,.467)
 f.block(0,H,0,.891,2.031,.304,0x194572)
 f.block(0,H+.276,.155,.843,1.594,.063,steel,6)
 f.block(0,H+1.986,.029,1.239,.286,.259,ink)
 sign.emergency(f,0,H+2.025,.165,1.197,.212)
 f.panel(0,H+.712,.194,.527,.971,ivory)
 for(let j=0;j<8;j++)f.panel(0,H+1.391+.028*j,.198,.292,.016,iron)
 f.block(0,H+.995,.2,.188,.166,.055,red)
}
export function furnishings(k,sign,clocks){
 const {m,blue,id,island,back}=k
 const live=blue?17.27:25.759
 for(const s of both){
  if(clear(k,m+s*live))overhead(k,sign,clocks,m+s*live,true)
  if(clear(k,m+s*6.517))overhead(k,sign,clocks,m+s*6.517,false)
  const d=m+s*13.137
  if(!clear(k,d,5))continue
  const x=island?min(6.854,back(d)-.648):back(d)-.884
  bench(k,d,x,blue&&id!=='bomnl'||id==='north')
  if(clear(k,d+s*2.548))bin(k,d+s*2.548,x)
  const t=k.passage&&s<0?m-21.926:m+s*(blue?21.694:31.809)
  if(clear(k,t))furniture(k,sign,t,min(5.238,back(t)-.421),s)
 }
 const x=min(4.815,back(m)-.29)
 furniture(k,sign,m-7.821,x,0)
 help(k,sign,m+9.216,min(x,back(m+9.216)-.29))
}
