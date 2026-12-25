import * as T from 'three'
import {site,bench} from './publicWorks.js'
import {sculpture} from './forms.js'
import {objects} from './riverSurvey.js'
import {parkFence} from './parks.js'
import {ink,rect} from './panels.js'
const {cos,sin,hypot,abs,PI}=Math
const wood=0xc9965b,iron=0x3e4b50,silver=0xc3bfb0,rope=0x27363a,blue=0x234886,orange=0xe8752f,straw=0xedc955,red=0xbc3726,white=0xf3ecd9,spruce=0x397867
const grounds=new Map(objects)
function turf(D,x,z,w,d,col,lift=.034){
 D.surface(Array.from({length:26},(_,j)=>[x+w*cos(j*PI/13),z+d*sin(j*PI/13)]),col,4,lift)
}
function swings(D,x,z,n,body=blue,type=0){
 const f=D.ground(x,z),w=1.816*n/2+.337,h=3.02
 f.beam([-w,h,0],[w,h,0],.082,body,9)
 for(const s of [-1,1]){
  D.post(x+w*s,z,.182)
  for(const t of [-1,1])f.beam([s*w,h,0],[s*w,-.255,t*1.23],.071,body,7)
 }
 for(let i=0;i<n;i++){
  const q=(i-(n-1)/2)*1.816,v=.12*sin(i*5+x),a=type?.52:.24
  for(const s of [-1,1]){
   f.beam([q+s*.454,h,0],[q+s*a,.433,v],.016,rope,5)
   f.beam([q+s*.44,2.924,0],[q+s*.462,3.126,0],.046,silver)
  }
  if(type)f.lathe(q,v,[[.56,.477],[.481,.477],[.404,.391],[.068,.354]],iron,12)
  else{
   f.block(q,.403,v,.556,.043,.262,rope)
   for(const s of [-1,1])f.block(q+.259*s,.418,v,.041,.111,.238,rope)
   if(i===0)f.lathe(q,v,[[.214,.431],[.26,.682],[.251,.761]],iron,8)
  }
 }
}
function web(D,x,z,h,L,tint,twist=.31){
 const f=D.ground(x,z),net=8
 D.post(x,z,.166)
 f.lathe(0,0,[[.122,-.223],[.123,.284],[.086,.334],[.079,h],[.169,h+.023],[.134,h+.151],[0,h+.211]],silver,10)
 const point=(i,j)=>{
  const t=i*PI*2/net+twist*j,r=.054+L*(1-j/10)**1.368
  return [r*cos(t),.242+j*(h-.242)/10,r*sin(t)]
 }
 for(let i=0;i<net;i++){
  const t=i*PI*2/net,a=cos(t),b=sin(t)
  f.beam([a*L,-.34,b*L],[a*L,.354,b*L],.078,iron)
  f.beam([a*L,.328,b*L],[0,h,0],.027,tint,5)
  for(let j=0;j<10;j++){
   const p=point(i,j)
   f.beam(p,point(i,j+1),.021,tint,4)
   f.beam(p,point(i-1,j+1),.017,tint,4)
   f.beam(p,point(i+1,j),.021,j%3?rope:tint,4)
   f.block(p[0],p[1]-.039,p[2],.078,.078,.078,iron)
  }
 }
}
function tube(B,f,p,tint,r=.578,open=false){
 const path=new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),n=28
 const frames=path.computeFrenetFrames(n,false),points=path.getSpacedPoints(n),N=open?8:14
 let last
 for(let i=0;i<=n;i++){
  const l=points[i],u=frames.normals[i],v=frames.binormals[i],a=frames.tangents[i]
  const y=new T.Vector3(0,-1,0).addScaledVector(a,a.y).normalize()
  const x=new T.Vector3().crossVectors(y,a).normalize()
  const ring=[]
  for(let j=0;j<=N;j++){
   const t=open?(j/N-.5)*PI*1.167:j*2*PI/N,d=r*(i%5===0?1.044:1)
   const m=l.clone().addScaledVector(open?y:u,d*cos(t)).addScaledVector(open?x:v,d*sin(t))
   ring.push(f.p(m.x,m.y,m.z))
   if(i&&j)B.poly([last[j-1],last[j],ring[j],ring[j-1]],tint,0,null,i%5?.871:1.15)
  }
  last=ring
  if(i%7===0&&i&&i<n)f.beam([l.x,-.341,l.z],[l.x,l.y-r*.949,l.z],.07,iron,6)
 }
}
// Climbing fort, bridge, slalom poles and a covered spiral slide.
function fort({B},D,x,z,h,tint,slide,roof){
 const f=D.ground(x,z)
 D.post(x,z,1.191)
 for(const s of [-1,1])for(const t of [-1,1]){
  f.beam([s*1.008,-.23,t*1.009],[s*1.008,h+2.253,t*1.009],.092,tint,7)
  f.block(s*1.008,h+2.231,t*1.009,.236,.11,.239,white)
 }
 f.block(0,h,0,2.176,.139,2.176,wood)
 for(const s of [-1,1]){
  for(let j=-5;j<=5;j++)f.block(1.018*s,h+.049,.172*j,.04,1.109,.038,tint)
  f.beam([s*1.01,h+1.159,-1.036],[s*1.01,h+1.159,1.036],.052,tint)
  f.beam([s*.571,h,1],[s*.571,-.246,1+h*.751],.057,silver)
 }
 for(let j=0;j<=h/.29;j++)f.beam([-.635,h-j*.29,1+j*.218],[.635,h-j*.29,1+j*.218],.041,silver,7)
 if(roof)f.lathe(0,0,[[1.913,h+2.142],[1.915,h+2.352],[.136,h+3.032],[0,h+3.265]],roof,4)
 tube(B,f,[[0,h+.61,-1],[0,h+.594,-2],[.899,h+.086,-3.246],[2.616,h*.663,-3.512],[3.995,h*.48,-2.358],[5.083,.847,-1.523],[6.573,.784,-1.522]],slide,.568,h<2.3)
}
function obstacles(D,x,z,shade=iron){
 const f=D.ground(x,z)
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   f.beam([1.733*t,-.227,.648*s],[1.733*t,2.66,.648*s],.068,shade,7)
   f.block(1.733*t,2.613,.648*s,.156,.119,.156,orange)
  }
  f.beam([-1.822,2.528,.648*s],[1.822,2.528,.648*s],.059,shade)
 }
 for(let j=-4;j<=4;j++)f.beam([j*.411,2.535,-.642],[j*.411,2.535,.642],.031,silver,6)
}
function rubber({B,art,S,g}){
 const D=site(B,g,-10.1,-208.6,-.514)
 const pts=grounds.get(165358914)
 D.clear((x,z)=>abs(x)<29.55&&abs(z)<12.727)
 S.surface(pts,0xd5b17b,4,.025)
 for(let i=0;i<pts.length;i++)if(![5,9,16,23,30].includes(i)){
  const [x,z]=pts[i],[X,Z]=pts[(i+1)%pts.length]
  S.line(x,z,X,Z,.433,.451,-.127,0xb6b09e,5)
 }
 turf(D,10.24,-4.76,6.76,6.827,0x809579)
 web(D,10.4,-4.754,6.886,5.419,0x70ab55)
 fort({B},D,-5.579,-4.946,3.48,iron,0x285e94)
 // Rope bridge to the ridge.
 for(const s of [-1,1]){
  const f=D.ground(-5.579,-4.946)
  const end=(i,h)=>[-1.089-i*.491,h+3.67-i*.113-.752*sin(i*PI/18),.594*s]
  for(let j=0;j<18;j++){
   f.beam(end(j,1),end(j+1,1),.038,rope)
   f.beam(end(j,0),end(j+1,0),.044,rope)
   f.beam(end(j,0),end(j,1),.019,0x88b361)
   if(s>0)f.block(end(j,0)[0],end(j,0)[1]-.091,0,.398,.085,1.232,wood)
  }
  for(let i of [0,18])f.beam(end(i,1.33),[end(i,0)[0],-.413,.594*s],.084,iron,7)
 }
 // Twin cable run. A hanging tyre travels below each cross bar.
 const line=D.ground(0,3.14)
 for(const s of [-1,1]){
  for(const d of [-1,1])line.beam([s*21.754,3.288+s*.286,d*2.439],[s*21.754,-.37,d*2.987],.092,iron,8)
  line.beam([s*21.754,3.288+s*.286,2.62],[s*21.754,3.288+s*.286,-2.62],.07,iron,7)
  const p=t=>[21.754*t,3.281+t*.286-.421*cos(PI*.5*t),s*1.264]
  for(let i=-9;i<9;i++)line.beam(p(i/9),p((i+1)/9),.017,rope,4)
  const a=p(.652*s)
  line.beam(a,[a[0],.49,a[2]],.041,rope)
  line.lathe(a[0],a[2],[[.217,.49],[.22,.593],[0,.595]],iron,9)
 }
 swings(D,-21.81,-6.468,3,iron,true)
 for(const x of [-18,17])bench(D.ground(x,7.2,-1,0))
 const f=D.ground(23.84,7.34)
 for(const x of [-.86,.86])f.block(x,-.093,0,.112,2.15,.109,spruce)
 art.plate('playspace',312,97,c=>{
  rect(c,0,0,312,97,'#305c49')
  ink(c,'ESPLANADE',156,25,24,269,'#f7ebd5')
  ink(c,'PLAYSPACE',156,68,46,274,'#ebb63b')
 })(f,0,1.689,.067,2.048,.654)
}
function stoneman(c){
 const {B,S,g}=c,D=site(B,g,-996,160,-.288),p=grounds.get(33608526)
 D.clear((x,z)=>x> -59.3&&x<51.65&&abs(z)<10.92)
 S.surface(p,0xd7bf87,4,.021)
 const q=p.map(t=>D.local(...t))
 parkFence(D,[[0,-9.531],q[0],...q.slice(-4).reverse()],1.318,0)
 parkFence(D,[...q.slice(1,10),[-39,6.196]],1.318,0)
 for(let i=0;i<q.length;i++){
  const a=q[i],b=q[(i+1)%q.length]
  if(i>=1&&i<9||i>21)continue
  if(hypot(a[0]-b[0],a[1]-b[1])<5.22)continue
  const n=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/5.646)
  for(let j=0;j<n;j++){
   const point=k=>a.map((v,l)=>v+(b[l]-v)*k/n)
   const x=point(j+.5)[0]
   if(x> -14&&x< -4||i===0&&x>0)continue
   parkFence(D,[point(j),point(j+1)],1.318,0)
  }
 }
 turf(D,17,.16,14.996,7.966,0xbe9065)
 fort(c,D,11.484,-1.366,2.587,spruce,0x677969,0x476343)
 fort(c,D,-33.745,-1.85,1.339,red,straw,0xb93c32)
 web(D,24.121,.674,3.858,2.884,0xb33928)
 swings(D,0,-3.791,4,spruce)
 swings(D,36.586,3.194,4,spruce)
 obstacles(D,-22.713,-1.767,spruce)
 for(const x of [-42,-29,7,30])bench(D.ground(x,-6.362))
}
function fitness({B,S,g}){
 const D=site(B,g,-2046,307,.014)
 D.clear((x,z)=>abs(x)<28.2&&abs(z)<9.5)
 S.surface(grounds.get(800194008),0x9c7554,4,.008)
 for(let j=0;j<2;j++){
  const x=18*(1-2*j),z=j?3.1:-3.73
  obstacles(D,x,z)
  for(let k=0;k<4;k++){
   const m=(8+k*2.413)*(1-2*j),f=D.ground(m,z+3.574*(1-2*j))
   f.beam([0,-.156,0],[0,2.6,0],.11,wood,8)
   f.beam([.109,.993,0],[.109,-.111,1.896],.069,iron)
   if(k)f.beam([0,1.653+k*.216,0],[(j?1:-1)*2.412,1.653+k*.216,0],.041,iron,7)
  }
  for(let k=0;k<3;k++){
   const f=D.ground(x+(k-1)*3.161,z+(j?-3.757:3.864))
   for(const t of [-1,1]){
    f.beam([.4*t,.946,-1.121],[.4*t,.946,1.121],.044,iron)
    for(const s of [-1,1])f.beam([.4*t,-.2,s],[.4*t,.95,s],.059,wood)
   }
  }
 }
}


// Golden football climber, a tiny Zakim and two boat play structures.
function gronk({B,g,art,S}){
 const D=site(B,g,430.76,-1293.5,.55),gold=0xe2ab39
 D.clear((x,z)=>x> -14.663&&x<13.225&&abs(z)<26)
 const pts=grounds.get(304374264)
 S.surface(pts,0x446f8a,4,.022)
 turf(D,-2.69,-8.254,9.895,16.366,0x244d69)
 turf(D,2.014,12.637,12.442,8.737,0x94b6b9)
 const f=D.ground(-4.23,-10.048),tilt=.392
 const p=(x,y,z)=>[x*cos(tilt)+y*sin(tilt),3.655+y*cos(tilt)-x*sin(tilt),z]
 for(let j=0;j<10;j++){
  const t=j*.2*PI
  f.beam([1.822*sin(t),-.386,1.822*cos(t)],[1.822*sin(t),3.405,1.822*cos(t)],.112,iron,7)
 }
 const skin=(j,k,a=0)=>{
  const t=j*PI/13,l=k/10,r=2.33*(1-l*l)**.716+a
  return p(r*sin(t),l*3.782,r*cos(t))
 }
 for(let i=0;i<26;i++)for(let k=-10;k<10;k++){
  const P=[skin(i,k),skin(i+1,k),skin(i+1,k+1),skin(i,k+1)]
  const net=abs(k)<6&&i>=6&&i<=20
  if(!net)B.poly(P.map(a=>f.p(...a)),[0xddad38,0xdaa02b,0xeeb94a][i%3],6,null,1.123)
  if(net||i%4===0)f.beam(P[0],P[3],.042,net?straw:gold,4)
  if(net||k===6||k===-6)f.beam(P[0],P[1],.04,net?blue:white,4)
 }
 for(let j=-4;j<4;j++){
  f.beam(skin(0,j,.063),skin(0,j+1,.063),.097,white)
  for(const s of [-1,1])f.beam(skin(0,j,.095),skin(s*.746,j,.076),.058,white)
 }
 tube(B,f,[[2.066,4.312,-.16],[3.203,4.26,-.339],[4.781,3.581,-1.684],[6.331,2.445,-3.613],[8.656,1.028,-3.737],[10.877,.922,-3.977]],0xc9cdd2,.657)
 tube(B,f,[[-.946,3.958,-1.773],[-2.11,3.577,-2.97],[-2.147,2.364,-5.437],[-1.36,1.474,-7.103],[.561,.804,-8.555],[2.176,.762,-8.7]],silver,.706)
 const bridge=D.ground(1.277,12.773)
 for(const s of [-1,1]){
  bridge.block(1.989*s,-.184,0,.236,4.343,.258,silver)
  for(const t of [-1,1]){
   bridge.beam([s*1.989,-.233,t*1.384],[s*1.989,3.231,0],.121,silver,7)
   for(let j=1;j<=5;j++)bridge.beam([1.989*s,3.293-j*.193,0],[(1.989+j*.677)*s,.762,t*1.218],.022,orange)
  }
  bridge.beam([-5.123,.75,s*1.241],[5.123,.75,s*1.241],.103,blue)
 }
 bridge.block(0,.578,0,10.555,.196,2.631,straw)
 for(const [x,z,c]of [[4.692,-4.888,0x469779],[-6.473,9.874,straw]]){
  const h=D.ground(x,z,0,1)
  sculpture(B,h).loft('x',[[-2.22,.765,0,.024,.686],[-1.47,.531,0,.362,.949],[1.671,.531,0,.434,.981],[2.189,.639,0,.301,.768],[2.326,.748,0,.122,.094]],c,8)
  h.block(.137,1.987,0,3.568,.224,1.992,0xeceaaf)
  for(const s of [-1,1]){
   for(const a of [-1.455,0,1.687])h.beam([a,.753,s*.858],[a,2.016,s*.858],.054,c)
   for(const a of [-1.236,1.186]){
    const {loft}=sculpture(B,h)
    loft('z',[[a,.317,.784*s,.288],[a,.317,.859*s,.334],[a,.317,.961*s,.33],[a,.317,1.003*s,.244],[a,.317,1.009*s,.167],[a,.317,1.022*s,.165,.165,silver],[a,.317,1.034*s,.08,.08,silver],[a,.317,1.038*s,0]],rope,12)
   }
   art.plate('duck',193,41,c=>{
    ink(c,'BOSTON',96,22,34,173,'#fcf1ac')
   })(D.ground(x,z,0,s),0,.592,.991,1.288,.294)
  }
 }
 swings(D,.493,-22.78,4,red,1)
 web(D,-6.813,1.886,3.696,2.641,straw)
 obstacles(D,10.104,2.536,red)
 const q=D.ground(8.975,20.924)
 for(const x of [-1.43,1.43])q.block(x,-.191,0,.163,2.706,.176,blue)
 art.plate('gronk',333,161,c=>{
  rect(c,0,0,333,161,'#172943')
  ink(c,'GRONK',166,56,96,302,'#fdf8e6','italic 1000 102px Arial')
  rect(c,27,105,279,6,'#e34132')
  ink(c,'P L A Y G R O U N D',166,135,28,294,'#faf1e3')
 })(q,0,1.633,.102,3.026,1.479)
}
export function playField(c,which){
 if(which==='east')rubber(c)
 if(which==='centre')stoneman(c)
 if(which==='west')fitness(c)
 if(which==='north')gronk(c)
}
