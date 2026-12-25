// Roof coordinates are measured along the long axis (x) and across it
// (z). Solar racks follow the surveyed compound pitch. The other units
// sit level, with a plinth reaching down to the lowest support.
const {sin,cos,PI,min,max,round,floor,abs}=Math
const metal=0x90908b,dark=0x363d42,rim=0x4d5455,grille=0x41474c,cap=0xaaa9a2
const paint=[0xb4b2a6,0xbebfb4,0x858a84,0xabafa7,0x9d9c98,0xc2c3c4]
const blockwork=[0x934c3a,0x8b4939,0x754338,0xaa694d,0x7f5e4a]
const edges=[-1,1]
function rack(B,f,q,near){
 const {w,d,dx,dz}=q
 const {p,beam}=f
 const pt=(a,b,t=0)=>p(a,dx*a+dz*b+t,b)
 function face(x,z,X,Z,t,color,tag=0,uv=null){
  B.poly([pt(x,Z,t),pt(X,Z,t),pt(X,z,t),pt(x,z,t)],color,tag,uv)
 }
 const x=w*.5,z=d*.5,cols=max(1,round(w/(d>1.5?1.082:1.761))),rows=max(1,round(d/(d>1.5?1.739:1.031)))
 face(-x,-z,x,z,0,0x9ca2a1)
 face(-x+.018,-z+.018,x-.018,z-.018,.012,0x2f4572,96,[0,0,cols,0,cols,rows,0,rows])
 for(const k of edges){
  const l=x*k,t=z*k
  B.poly([pt(l,-z,-.076),pt(l,z,-.076),pt(l,z),pt(l,-z)],rim)
  B.poly([pt(-x,t,-.076),pt(x,t,-.076),pt(x,t),pt(-x,t)],metal)
 }
 if(!near)return
 for(const a of [-.27,.27]){
  const z=a*d
  for(let i=0;i<max(2,round(w/3)+1);i++){
   const x=w*(i/max(1,round(w/3))-.5)*.875
   const hi=dx*x+dz*z
   f.block(x,-q.base-.612,z,.078,max(.12,hi+.573+q.base),.069,metal)
  }
  beam([-x,-dx*x+dz*z-.035,z],[x,dx*x+dz*z-.035,z],.034,metal,4)
 }
}
function chimney(B,f,q,near){
 const {w,d,h,seed,base}=q
 const color=blockwork[seed%blockwork.length]
 f.block(0,-base,0,w,h+base-.085,d,color,2)
 f.block(0,h-.108,0,w+.143,.106,d+.118,seed%3?0x93897a:0x615854,4)
 if(near){
  f.block(0,h-.192,0,w+.089,.067,d+.073,color)
  f.block(0,h-.27,0,w+.042,.074,d+.039,color)
  f.block(0,-base,0,w+.122,base+.098,d+.124,0x4a4640)
 }
 const count=w>1.186?3:w>.733?2:1
 for(let i=0;i<count;i++){
  const x=w*((i+.5)/count-.5)*.893
  const r=min(.138,.212*d),H=.134+(i+seed)%5*.042
  if(near){
   f.lathe(x,0,[[r,h],[r,h+H-.049],[r*1.118,h+H-.048],[r*1.117,h+H],[r*.756,h+H],[r*.752,h+H-.116,0x6f3723],[0,h+H-.124,0x31251e]],0xb36139,8)
  }else f.block(x,h,0,2*r,H,2*r,0xb56749)
 }
}
function hood(B,f,q,near){
 const {h,w,d,base,seed}=q
 const r=min(w,d)*.463
 const m=paint[seed%paint.length],n=near?12:7
 f.block(0,-base,0,w,h*.216+base,d,rim)
 f.lathe(0,0,[[r*.737,h*.161],[r*.737,h*.638],[r,h*.687,grille],[r,h*.852],[r*.791,h],[.001,h]],m,n)
 if(!near)return
 f.lathe(0,0,[[r*.821,h*.401],[r*.821,h*.441,metal],[r*.75,h*.441]],cap,n)
 if(w>d*1.88)for(const k of edges)f.block(k*(w*.5-.219),.035,0,.379,.174,d*.9,dark)
 for(let j=0;j<4;j++){
  const a=cos(j*PI*.5)*r*.794,b=sin(j*PI*.5)*r*.794
  f.block(a,h*.322,b,.028,h*.39,.03,dark)
 }
}
function housing(B,f,q,near){
 const {w,d,h,seed,base,k}=q
 const c=paint[seed%paint.length]
 const {block,panel,beam}=f
 const r=min(1,d*.389,w*.336,h*.681)
 const skirt=min(.16,h*.217)
 block(0,-base,0,w,base+skirt,d,dark)
 block(0,skirt-.015,0,w,h-skirt,d,c,4)
 block(0,h-.04,0,w+.093,.068,d+.092,metal)
 if(h>.469){
  for(const sign of edges){
   const point=(a,b)=>f.p(a,b,sign*(d*.5+.008))
   const a=-w*.468,b=-w*.468+w*(k===5?.58:.326)
   B.poly([point(a,h*.205),point(b,h*.205),point(b,h*.876),point(a,h*.876)],grille,7)
  }
 }
 if(k===8){
  const z=d*.5+.012
  panel(.335,.08,z,1.081,2.186,0x544f49)
  panel(.335,.09,z+.017,.956,2.071,0x848483)
  block(.743,.991,z+.062,.167,.048,.085,dark)
  if(!near)return
  for(const i of edges)block(-w*.5-.13,.149,.249*i,.048,h+.613,.055,rim)
  for(let y=.252;y<h+.668;y+=.323)block(-w*.5-.13,y,0,.046,.037,.551,rim)
  return
 }
 const count=min(5,max(1,round(w/d))),rad=min(.453*w/count,d*.398,.737)
 for(let i=0;i<count;i++){
  const x=w*((i+.5)/count-.5)
  if(!near){block(x,h+.013,0,rad*1.72,.061,rad*1.72,grille);continue}
  f.lathe(x,0,[[rad,h+.017],[rad,h+.076],[rad*.869,h+.093],[rad*.827,h+.046,dark],[0,h+.041,0x252934]],rim,12)
  const pt=(R,a,H)=>f.p(x+cos(a)*R,h+H,sin(a)*R)
  for(let j=0;j<6;j++){
   const a=j*PI/3
   B.poly([pt(.11*rad,a,.054),pt(.753*rad,a+.195,.051),pt(.729*rad,a+.492,.068),pt(.11*rad,a+.752,.071)],0x5c5e5c)
  }
  f.block(x,h+.052,0,.152*rad,.064,.152*rad,metal)
  if(rad>.244)for(let j=-4;j<=4;j++){
   const z=j*.177*rad,W=Math.sqrt(.715*rad*rad-z*z)
   beam([x-W,h+.097,z],[x+W,h+.097,z],.009,rim,4)
  }
 }
 if(!near)return
 for(let i=1;i<min(22,round(w/.884));i++){
  const x=w*(i/min(22,round(w/.884))-.5)
  for(const s of edges)block(x,skirt,s*(d*.5+.007),.046,h-skirt,.029,rim)
 }
 if(h>.554){
  const x=w*.327
  panel(x,h*.283,d*.5+.019,w*.236,h*.504,rim)
  panel(x,h*.305,d*.5+.026,w*.209,h*.451,c)
  panel(x,h*.597,d*.5+.033,.15*r,.079*r,0xba572b)
 }
 if(k===2)for(const k of edges){
  const x=w*.453*k
  f.lathe(x,0,[[.089,h],[.091,h+.706],[.139,h+.725],[.034,h+.81]],dark,7)
 }
}
function antenna(f,q,near){
 const {h,w,d,base}=q
 f.block(0,-base,0,w,base+.229,d,metal)
 f.block(0,0,0,.032,h,.032,rim)
 f.block(0,h-.182,0,1.53,.026,.026,rim)
 for(let i=0;i<(near?6:3);i++)f.block(.674-.247*i,h-.174,0,.025,.024,1.242-.129*i,metal)
 if(near)for(const a of edges)f.beam([0,h*.683,0],[a*.734,-base,.08],.007,rim,4)
}
export function install(B,q,near){
 const f=B.frame(q.x,q.z,q.u,q.v,q.y)
 switch(q.k){
  case 3:rack(B,f,q,near);break
  case 4:chimney(B,f,q,near);break
  case 0:case 6:if(q.w<1.6*q.d)hood(B,f,q,near);else housing(B,f,q,near);break
  case 7:antenna(f,q,near);break
  default:housing(B,f,q,near)
 }
}
