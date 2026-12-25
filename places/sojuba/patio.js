import {dice} from '../../architectural.js'

const iron=0x2a2d2a,red=0xb43731
const {sin,cos,PI}=Math
function seat({block,beam}){
 for(const x of [-.18,.18])for(const z of [-1,1]){
  beam([x*1.197,.006,z*.216],[x,.435,.171*z],.018,red)
 }
 block(0,.398,0,.411,.043,.409,red)
 for(let j=-2;j<=2;j++)block(j*.071,.441,.015,.011,.002,.153,0x7a241b)
 for(const x of [-.18,.18]){
  beam([x,.389,.168],[x,.842,.242],.019,red)
  beam([x,.27,-.18],[x,.27,.18],.01,red)
 }
 beam([-.184,.838,.241],[.184,.838,.241],.024,red,7)
 for(let i=-2;i<3;i++)beam([i*.052,.454,.185],[i*.061,.838,.241],.016,red)
}
function pot(B,f,j,rand){
 const {block}=f
 block(0,.023,0,2.492,.416,.507,0x393b3a,6)
 block(0,.419,0,2.52,.057,.537,0x484c47)
 block(0,.477,0,2.463,.007,.474,0x392c26,4)
 for(let i=0;i<93;i++){
  const a=(rand()-.5)*2.31,b=(rand()-.5)*.37,t=i*2.4+j
  const h=rand()*.226+.149
  const l=.182*rand(),u=sin(t)*l,v=cos(t)*l
  const color=[0x4d7136,0x445c37,0x618442,0x8e9442,0xa83b45][(i%13===0)?4:i%4]
  const p=(k,w,y)=>f.p(a+u*k+w*.035*cos(t),.466+h*y,b+v*k-w*.035*sin(t))
  const r=p(0,0,0),m=p(.63,1,.74),n=p(.63,-1,.74)
  B.poly([r,m,p(1,0,1),n],color,0,null,[.26,.89,1,.63])
 }
}
export function patio(B,S,y){
 const rand=dice(1265)
 for(let i=0;i<6;i++){
  const x=-8.74+2.545*i
  const h=S.Y(x,1.934)+.053
  const f=S.F(x,1.934,1,0,h)
  f.lathe(0,0,[[.287,.014],[.276,.051],[.048,.117],[.048,.688],[.25,.728],
   [.42,.738],[.42,.784,0x514745],[0,.784,0x655a53,4]],iron,14)
  for(const sign of [-1,1]){
   const a=(i>1&&i<5?.09:.056)*(i%3-1)-sign*PI*.5
   seat(S.F(x+.711*sign,1.934+rand()*.21-.105,cos(a),sin(a),h))
  }
  pot(B,S.ground(x,3.34),i,rand)
 }
 const f=S.F(0,0,1,0,y),l=-10.524,r=6.12
 const {beam,block}=f
 for(const x of [l,(l+r)/2,r]){
  beam([x,-.784,3.328],[x,2.913,3.328],.035,iron,8)
  block(x,2.846,3.328,.091,.123,.087,iron)
 }
 const string=(x,z,X,Z,n,drop=.32)=>{
  let prev
  for(let i=0;i<=n;i++){
   const t=i/n,a=x+(X-x)*t,b=z+(Z-z)*t,h=2.889-4*drop*t*(1-t)
   const p=[a,h,b]
   if(prev)beam(prev,p,.008,iron,4)
   if(i){
    block(a,h-.071,b,.048,.075,.048,iron)
    f.lathe(a,b,[[.009,h-.151],[.041,h-.13],[.043,h-.099],[.018,h-.066]],0xffcc81,7,16)
   }
   prev=p
  }
 }
 const m=(r+l)*.5
 string(l,3.323,m,3.323,17)
 string(m,3.323,r,3.323,17)
 string(l,.062,l,3.329,6,.106)
 string(r,.129,r,3.329,6,.106)
 string(-4.35,.274,m,3.329,8,.151)
 string(m,3.329,4.35,.274,15,.192)
}
