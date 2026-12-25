import {fenestration} from '../curtain.js'
import {ink} from '../../panels.js'
import {shrub} from '../../publicWorks.js'
import {sign} from '../eye/signs.js'
import {blossom} from './plan.js'
import {publicSpace} from '../public.js'

const {sin,cos}=Math
const red=0x9c5847,white=0xe2dfd3,metal=0x999c98,green=0x233438
const stone=0xc2b9aa,black=0x292d2c,gray=0x888681

function brickWing(V,q,first,n,side){
 const {f,w}=q,cap=42.785
 const wall=fenestration(q,first,cap,{tint:red,tile:2,scale:1.738})
 const centers=side?Array.from({length:n},(_,i)=>1.396+(w-2.792)*i/(n-1)):[4.205,7.527,10.849]
 for(let j=0;j<11;j++){
  const y=4.715+3.481*j
  if(y<first)continue
  for(let i=0;i<n;i++){
   if(side>0&&i>3&&i<7)continue
   const x=centers[i],span=side?1.464:1.619
   wall.aperture(x,y,span,1.953,.206,{splay:0,stone:0xbfb4a1})
   V.windows.open(f,x,y,-.202,span,1.953,1,1)
   for(const t of [-1,1])f.panel(x+t*(span*.5-.038),y,-.099,.083,1.957,white)
   f.block(x,y-.06,.006,span+.189,.096,.167,white,4)
   f.panel(x,y+1.774,-.103,span,.178,white)
   f.panel(x,y+1.129,-.12,span,.049,0xd2d6cf)
   if((i*7+j*11)%13===2)f.panel(x,y+1.148,-.172,span-.099,.539,0x56524b)
  }
 }
 wall.finish()
 f.block(w/2,42.634,-.228,w+.159,.172,.61,0x544940)
 V.windows.open(f,w/2,42.804,-.302,w,2.32,1,1)
 for(let j=.048;j<w;j+=1.298)f.block(j,42.732,-.201,.063,2.41,.075,white)
 f.block(w/2,45.018,.032,w+.726,.202,.95,metal,4)
 f.block(w/2,45.211,-.084,w+.58,.162,.696,white)
}

function warrenEntries(V){
 const portals=[[-139.39,-9.78,-128.56,-11.69],[-128.56,-11.69,-118.26,-11.52]]
 for(const [i,line]of portals.entries()){
  const {w,f}=V.along(...line)
  f.block(w/2,1,-.21,w,4.12,.462,stone,4)
  for(const [y,h]of [[5.078,3.151],[9.315,2.996]]){
   const panes=i===0?9:8
   for(let j=0;j<panes;j++){
    const d=w/panes,x=(j+.5)*d
    V.windows.open(f,x,y,-.131,d+.033,h,1,1)
    f.block(x-d/2,y,-.068,.049,h,.081,metal)
    f.block(x,y+h*.281,-.068,d,.045,.084,white)
   }
  }
  for(const [y,h]of [[8.172,1.165],[12.309,.419]])f.block(w/2,y,-.126,w,h,.324,0xc8c1b0,4)
  f.block(w/2,12.687,-.013,w+.203,.087,.718,0x656463)
  for(const t of [.005,.5,.995]){
   f.block(t*w,4.951,-.111,.547,7.604,.963,0xc8bda9,4)
   f.block(t*w,12.451,.056,.616,.156,.83,stone,4)
  }
 }
 const q=V.along(-132.09,-11.024,-124.342,-11.678),{f,w}=q
 const x=w*.5
 f.block(x,8.229,1.437,7.101,.19,3.197,0x959899,4)
 f.block(x,8.386,1.467,7.172,.081,3.268,0x757778)
 f.block(x,8.184,2.961,7.103,.202,.149,white)
 for(const t of [-1,1]){
  f.block(x+t*3.193,5.11,.333,.576,3.162,.76,stone,5)
  f.block(x+t*2.356,8.199,2.126,.411,.04,.486,0xffebc4,16)
 }
 for(let i=-2;i<=2;i++){
  const a=x+i*1.156
  f.block(a,5.097,.42,1.156,3.128,.089,green)
  V.windows.open(f,a,5.301,.49,1.012,2.02,1,1)
  V.windows.open(f,a,7.497,.49,1.048,.614,1,1)
  for(const y of [5.195,6.082,7.338])f.block(a,y,.537,1.155,.106,.103,metal)
  for(const t of [-1,1])f.block(a+t*.545,5.187,.524,.08,3.066,.094,metal)
  if(i===0||i===-1){
   f.lathe(a+.434,.646,[[.025,5.898],[.025,6.361]],white,6)
   f.panel(a,6.43,.568,.35,.264,0xeaeae4)
  }
 }
 V.art.plate('Warren entry',186,72,(c,w,h)=>ink(c,'275',w*.5,h*.5,62,171,'#62625e','700'))(f,x,8.729,.215,1.224,.516)
 sign(V,f,x,7.703,.661,2.36,.296,'Warren Building','#2c4056')
 sign(V,f,x+3.201,6.568,.723,.61,.184,'NO PARKING','#f8f7ea','#a62518')
 for(const a of [-130.674,-126.113])V.S.light(V.scene,a,-9.232,4.516,0xffe6c6,.29)
}

function screenedRoof(V){
 const {f}=V
 for(const [x,z,w,h]of [[-134,-17.7,5.316,2.141],[-126.65,-16.4,5.77,3.459]]){
  f.block(x,12.715,z,w,h,6.463,0x777877,4)
  f.block(x,12.741+h,z,w+.141,.087,6.648,metal)
  for(let j=-w/2+.042;j<w/2;j+=.166)f.block(x+j,12.819,z+3.27,.076,h-.163,.116,black)
 }
 for(let j=0;j<33;j++)f.block(-132.732+j*.145,12.701,-11.781,.026,1.29,.031,white)
 f.block(-130.404,13.943,-11.781,4.71,.048,.061,white)
}


const landingL=-132.751,landingR=-124.087,start=-146.641,end=-118.691
const depth=-3.461,rear=-6.139
function grade(x){
 if(x<landingL)return 3.748+(5.106-3.748)*(x-start)/(landingL-start)
 if(x>landingR)return 5.106+(3.434-5.106)*(x-landingR)/(end-landingR)
 return 5.106
}
function ramp(V,g){
 const {B,S,f}=V
 const posts=[start,landingL,landingR,end]
 function side(a,b,z){
  const l=grade(a),r=grade(b)
  const panel=(x,y,d,h1,h2,shade,t=4)=>{
   B.poly([f.p(x,h1(x),d),f.p(y,h1(y),d),f.p(y,h2(y),d),f.p(x,h2(x),d)],shade,t,
    [0,0,(y-x)/1.42,0,(y-x)/1.42,(h2(y)-h1(y))/1.42,0,(h2(x)-h1(x))/1.42])
  }
  panel(a,b,z,()=>2.819,grade,0xb6a997,5)
  panel(a,b,z+.036,grade,x=>grade(x)+.11,0xccc2b4)
  for(let x=a+.273;x<b;x+=1.666){
   f.block(x,grade(x)+.067,z-.147,.057,.839,.061,black)
   f.block(x,grade(x)+.079,z-.145,.131,.067,.131,0x464845)
  }
  for(const rise of [.273,.859])f.beam([a,l+rise,z-.146],[b,r+rise,z-.146],rise>.7?.042:.022,black,7)
  for(let i=a+.7;i<b;i+=1.006){
   if(grade(i)<3.84)continue
   f.block(i,3.537,z+.011,.019,grade(i)-3.539,.019,0x847969)
  }
 }
 for(let i=0;i<3;i++){
  const a=posts[i],b=posts[i+1]
  const p=(x,z)=>f.p(x,grade(x),z)
  B.poly([p(a,depth),p(b,depth),p(b,rear),p(a,rear)],stone,4,[a,0,b,0,b,1,a,1])
  side(a,b,depth)
  if(i!==1)side(a,b,rear)
  for(let x=a+.405;x<b;x+=1.016)f.beam([x,grade(x),depth-.134],[x,grade(x),rear],.009,gray,4)
 }
 f.block((landingL+landingR)/2,2.832,-8.965,landingR-landingL,2.271,5.659,0xb4aa9b,4)
 for(const x of [landingL,landingR]){
  f.beam([x,5.963,rear-.141],[x,5.963,-10.462],.036,black)
  for(let z=rear-.141;z>-10.538;z-=.874)f.block(x,5.1,z,.053,.88,.052,black)
 }
 const mid=-128.686
 for(let j=-15;j<=15;j++){
  const x=mid+j*.106
  f.block(x,3.34,-2.845,j%15===0?.053:.019,1.371,.031,0x1f2323)
 }
 for(const y of [3.58,4.451,4.56])f.block(mid,y,-2.836,3.241,.054,.048,black)
 for(const x of [mid-1.567,mid+1.567])f.block(x,3.396,-3.107,.043,1.159,.552,black)
 for(const x of [-142.751,-136.431,-123.68,-119.854]){
  const w=x<mid?5.833:2.79
  S.surface([[x-w*.5,-3.357],[x+w*.5,-3.357],[x+w*.5,-.462],[x-w*.5,-.462]],0x64503b,4,.068)
  for(let j=0;j<w*.93;j+=.512){
   const a=x-w*.45+j,z=-2.083+.352*sin(x+2*j)
   shrub(B,f,a,S.Y(a,z)+.032,z,1.291,.764+.217*cos(j*2),j%1>.5?0x82974c:0x526735,x+j,5)
  }
  S.line(x-w*.5,-.482,x+w*.5,-.482,.153,.219,-.091,stone,4)
 }
 const brick=V.along(-157.878,-3.655,-142.041,-6.183)
 brick.f.block(brick.w*.5,2.842,0,brick.w,2.78,.36,red,2)
 brick.f.block(brick.w*.5,5.611,0,brick.w+.109,.08,.429,0x665b4e)
 brick.f.block(7.42,3.519,.186,1.637,1.464,.32,0x313635)
 for(let j=0;j<9;j++)brick.f.panel(7.42,3.734+j*.128,.359,1.498,.032,0x737972)
 S.surface([[-157.85,-3.52],[-146.876,-5.371],[-146.988,-.867],[-156.48,-.746]],0x688142,4,.069)
 S.clear((x,z)=>x>start&&x<end&&z<-.08&&z>-11.79)

 // Give the two approaches and the landing a level of their own. Stop a
 // walker at the rails and a car at the stone wall. Leave the curb clear.
 const original=g.walkY,wall=g.deckWall,{local}=S
 function at(x,z){
  return x>=start&&x<=end&&z<depth&&z>=(x>landingL&&x<landingR?-11.031:rear)
 }
 g.walkY=p=>{
  const y=original(p)
  if(p.deck||p.z< -1112||p.z> -1055||p.x<377||p.x>442)return y
  const [x,z]=local(p.x,p.z)
  return at(x,z)?Math.max(y,grade(x)-.034):y
 }
 g.deckWall=(X,Z,r,d)=>{
  if(!d&&Z>-1112&&Z< -1055&&X>377&&X<442){
   const [x,z]=local(X,Z)
   if(x>start-r&&x<end+r){
    if(r>.52&&z> -11.161-r&&z<depth+r)return true
    if(x>start&&x<end){
     if(Math.abs(z-depth)<r+.117||Math.abs(z-rear)<r+.117&&(x<landingL+r||x>landingR-r))return true
     if(z<rear&&z>-11.516&&(Math.abs(x-landingL)<r||Math.abs(x-landingR)<r))return true
    }
   }
  }
  return wall?.(X,Z,r,d)
 }
}

export function warren(V,g){
 brickWing(V,V.along(-154.11,-6.43,-139.16,-8.43),.229,3,0)
 brickWing(V,V.along(-161.24,-45.9,-154.11,-6.43),.253,16,-1)
 brickWing(V,V.along(-139.16,-8.43,-146.21,-48.55),12.706,16,1)
 const next=V.along(-118.27,-9.87,-118.18,-35.68)
 const s=fenestration(next,1.26,33.968,{tint:0x976248,tile:2,scale:1.876})
 for(let j=0;j<6;j++)for(let i=0;i<7;i++){
  const x=1.639+3.597*i,y=10.184+3.835*j
  s.aperture(x,y,1.513,2.158,.198,{splay:.023,stone:0xd8cdb9})
  V.windows.open(next.f,x,y,-.185,1.513,2.158,2,1)
  next.f.block(x,y-.081,.008,1.696,.105,.246,stone,4)
 }
 s.finish()
 const rearWall=V.along(-172.73,-43.88,-124.78,-52.31),{w,f}=rearWall
 for(let j=0;j<12;j++){
  const y=12.72+j*3.92
  f.block(w/2,y,-.219,w,.805,.468,0x33495d)
  V.windows.open(f,w/2,y+.799,-.115,w,3.142,1,1)
  f.block(w/2,y+.796,-.021,w,.124,.141,0x8a99a5)
 }
 f.block(w/2,59.523,-.129,w,.251,.383,0x668099)
 for(let i=.08;i<w;i+=1.619)f.block(i,12.763,-.037,.037,46.933,.071,0x647582)
 f.block(8.46,1,-.31,8.936,11.839,.706,0x4d565a,5)
 screenedRoof(V);warrenEntries(V);ramp(V,g)
 V.walkers=publicSpace(V,blossom,g,-129,-4.74,63,({guests})=>{
  const foot=guests([
   [[[-153.86,-1.293],[-148.53,-1.433],[-147.589,-4.994],[-129.249,-5.131],[-129.203,-10.954]],2,1.011],
   [[[-127.738,-10.919],[-127.674,-4.433],[-119.053,-4.414],[-118.173,-.317],[-110.251,.141]],1,.992]
  ],[[-131.558,-6.701,-.841]],{
   name:'Warren · arrivals',seed:491,
   height:(x,z)=>x>=start&&x<=end&&z<depth?Math.max(grade(x)+.011,V.S.Y(x,z)+.056):V.S.Y(x,z)+.061
  })
  return foot.step
 })
}
