import {rotunda} from './plan.js'
import {ring,cornice,ashlar,vault,high,raised,dressed,quoins,edge,black} from './ashlar.js'
import {frame,fan} from './windows.js'

const {PI,sin,cos,hypot}=Math
const slate=0x686d77,zinc=0x989799,lead=0x494e56,cream=0xe7dfcf
const lantern=[[-1.6,-38.58],[2.68,-38.6],[3.84,-39.64],[3.81,-44.15],
 [2.69,-45.33],[-1.29,-45.32],[-2.84,-44.09],[-2.87,-39.89]]

// Coordinate the butt joints to the eave and the exposed gauge to the
// slope of the facet. Abutting sides share the same raised metal flashing.
function pitch(V,A,B,C,D=null,hip=true){
 const {B:batch,f}=V
 const a=B[0]-A[0],b=B[2]-A[2],k=hypot(a,b),u=a/k,v=b/k
 const verts=D?[A,B,C,D]:[A,B,C]
 const uv=verts.flatMap(([x,y,z])=>[
  (x-A[0])*u+(z-A[2])*v,hypot((z-A[2])*u-(x-A[0])*v,y-A[1])
 ])
 batch.poly(verts.map(p=>f.p(...p)),slate,148,uv)
 if(hip)f.beam(A,D||C,.103,zinc,6)
 f.beam(A,B,.096,lead,5)
}
function wings(V){
 const {f}=V
 const west=[[-10.21,high,.391],[10.206,high,.391],[10.394,high,-29.516],[-10.034,high,-29.517]]
 const north=[[-26.36,high,-52.144],[-26.36,high,-32.842],[-12.117,high,-32.99],[-11.895,high,-52.218]]
 const south=[[28.354,16.751,-32.058],[28.352,16.751,-51.083],[13.527,16.751,-51.415],[13.65,16.751,-32.379]]
 for(const [[a,b,c,d],p,r] of [
  [west,[.522,23.335,-10.034],[.687,23.335,-29.542]],
  [north,[-22.175,23.355,-42.435],[-11.956,23.355,-42.524]],
  [south,[18.461,22.935,-41.946],[13.339,22.935,-41.96]]
 ]){
  pitch(V,a,b,p)
  pitch(V,b,c,r,p)
  pitch(V,d,a,p,r,false)
  f.beam(p,r,.178,zinc,8)
 }
 const peak=[1.064,22.941,-54.87],t=[1.1,22.275,-75.7]
 pitch(V,[-8.482,16.751,-78.58],[-8.65,16.751,-54.878],peak,t,false)
 pitch(V,[10.488,16.751,-54.835],[10.717,16.751,-73.429],t,peak,false)
 f.beam(peak,t,.128,zinc,7)
 // Six stacks on the surviving wings of the jail. The upper shoulder
 // steps in under its flat granite coping.
 for(const [x,z,w,d,y] of [
  [.58,-10.566,1.16,1.12,25.555],[.49,-22.042,1.418,1.466,25.555],
  [-15.569,-42.256,1.004,1.307,25.555],[-22.325,-42.147,1.007,2.326,25.555],
  [17.12,-41.908,1.079,.977,25.675],[23.85,-41.985,.981,2.267,24.035]
 ]){
  f.block(x,y-5,z,w,4.617,d,quoins,116)
  f.block(x,y-.421,z,w+.15,.312,d+.15,raised,116)
  f.block(x,y-.116,z,w+.242,.116,d+.24,dressed,116)
  f.block(x,y+.007,z,w-.285,.064,d-.294,lead)
 }
}

function chimney(V,q){
 const {f,w}=q,x=w*.5
 const d=-1.134,y=30.916
 f.block(x,26.234,d,3.927,1.915,1.218,quoins,116)
 f.block(x,28.129,d,3.795,2.787,1.074,raised,116)
 f.block(x,y-.252,d,3.912,.184,1.217,edge)
 f.block(x,y-.099,d,4.03,.327,1.276,raised,116)
 for(const side of [-1,1]){
  f.block(x+side*.982,y+.227,d,1.912,.112,1.169,dressed,116)
  f.block(x+side*.986,y+.342,d,1.486,.049,.865,lead)
  const x0=x+side*1.901
  q.B.poly([f.p(x0,28.272,d-.311),f.p(x0,28.272,d+.311),
   f.p(x0,29.814,d+.311),f.p(x0,29.814,d-.311)],0x6b6764)
  for(let i=0;i<9;i++){
   const at=j=>f.p(x0,29.814+.311*sin(j*PI/9),d+.311*cos(j*PI/9))
   q.B.poly([f.p(x0,29.813,d),at(i),at(i+1)],0x706b66)
  }
  for(const k of [-1,1]){
   const a=x+side*.927+k*.425,r=.298,b=-.59
   f.panel(a,28.272,b,r*2,1.549,0x777066,116)
   f.panel(a,28.272,-1.678,r*2,1.549,0x797571,116)
   for(let j=0;j<9;j++){
    const t=j*PI/9,f0=t=>f.p(a+r*cos(t),29.819+r*sin(t),b)
    q.B.poly([f.p(a,29.819,b),f0(t),f0(t+PI/9)],0x666262)
    const at=u=>f.p(a+r*cos(u),29.819+r*sin(u),-1.678)
    q.B.poly([f.p(a,29.819,-1.678),at(t),at(t+PI/9)],0x736e6a)
   }
   ring(q,a,29.814,r,r,-.531,.084,quoins,11,0,PI,.028,b)
   for(const l of [-1,1])f.block(a+l*.346,28.216,-.575,.094,1.601,.104,quoins,116)
  }
 }
}
function cupola(V,j){
 const [x,z]=lantern[j],[X,Z]=lantern[(j+1)%8],q=V.along(x,z,X,Z)
 const {f,w}=q,c=w/2,y=32.229,b=y+1.481,a=41.115
 const lights=[]
 if(j%2===0){
  const r=c*.369
  for(const k of [-1,1])lights.push(vault(c+c*.402*k,b,2*r,5.786,r,16))
 }
 ashlar(q,lights,31.824,a,0,cream,116)
 f.block(c,32.25,.02,w+.154,.286,.265,raised,116)
 f.block(c,b-.116,.031,w+.082,.141,.168,dressed,116)
 f.block(c,b-.228,.015,w+.091,.103,.105,raised,116)
 if(lights.length){
  for(const p of lights){
   V.windows.open(f,p.x,b,-.181,p.w,p.h,8,1)
   frame(q,p,black,-.073)
   fan(q,p.x,p.base,p.r,-.074,black,4)
   f.block(p.x,p.base-.071,-.087,p.w,.081,.077,black)
   f.block(p.x,b,-.095,.047,p.base-b,.078,black)
  }
  const r=w*.416
  for(const [d,T,U,col] of [[.028,.062,0,raised],[.063,.071,.072,dressed],[.054,.033,.162,cream]]){
   const base=38.126
   ring(q,c,base,r+U,r+U,d,T,col,24)
   for(const k of [-1,1])f.block(c+k*(r+U+T*.5),b,.012,T,base-b,(d-.012)*2,col,116)
  }
 }else{
  const h=5.767
  f.block(c,b+.023,.093,w-.033,h+.199,.211,raised,116)
  f.block(c,b+.149,.171,w-.298,h-.152,.114,cream,116)
 }
 cornice(q,a,.43)
 const count=Math.round(w/.387)
 for(let j=0;j<count;j++){
  const p=(j+.5)*w/count
  f.block(p,40.183,.216,.19,.315,.115,dressed,116)
  f.block(p,40.371,.277,.213,.238,.149,cream,116)
 }
}


// Project the measured eight-sided plan onto a low metal dome. Keeping
// the seams in geometry gives them a silhouette even at shallow angles.
function cap(V){
 const {f,B}=V
 const apex=[.33,-41.92],m=10
 for(let j=0;j<8;j++){
  const [x,z]=lantern[j],[X,Z]=lantern[(j+1)%8]
  const n=j%2?1:3
  const p=(s,t)=>{
   const k=1.101*cos(t*1.54),u=.33+(x+(X-x)*s-apex[0])*k,v=-41.92+(z+(Z-z)*s-apex[1])*k
   return [u,41.124+2.824*sin(t*1.54),v]
  }
  for(let k=0;k<n;k++)for(let l=0;l<m;l++){
   const a=p(k/n,l/m),b=p((k+1)/n,l/m),c=p((k+1)/n,(l+1)/m),d=p(k/n,(l+1)/m)
   B.poly([a,b,c,d].map(x=>f.p(...x)),j%2?0x696a6b:0x848284,4)
   f.beam(a,d,.027,lead,4)
   if(l===4||l===7)f.beam(a,b,.016,lead,4)
  }
 }
 f.lathe(.33,-41.92,[[.21,43.93],[.228,44.063],[.117,44.158],[.146,44.268],[.113,44.41],
  [.084,44.618],[.285,44.735],[.328,44.827],[.049,44.901],[.04,45.24],[0,45.255]],lead,12)
 f.beam([.33,44.847,-41.92],[.33,50.209,-41.92],.028,lead,6)
}
export function rooftop(V){
 wings(V)
 for(let i=0;i<8;i++){
  const j=(i+1)%8
  const [x,z]=rotunda[i],[X,Z]=rotunda[j]
  const h=26.674
  const expand=([x,z])=>[x*1.031,h,(z+42)*1.031-42]
  const base=([x,z])=>[x,32.235,z]
  pitch(V,expand(rotunda[i]),expand(rotunda[j]),base(lantern[j]),base(lantern[i]))
  const q=V.along(x,z,X,Z)
  if(i%2===0)chimney(V,q)
  const n=Math.floor(q.w/.914)
  for(let j=0;j<n;j++){
   const c=(j+.5)*q.w/n
   q.f.beam([c,h,-.116],[c,h+.453,-.116],.021,lead,4)
   q.f.beam([c,h+.411,-.116],[c,h,-.633],.016,lead,4)
  }
  q.f.beam([0,h+.338,-.116],[q.w,h+.338,-.116],.023,lead,4)
  cupola(V,i)
 }
 cap(V)
}
