// A stepped Revere Street terrace. The west end turns into the
// narrow pedestrian passage, with a lower mansard row behind it.
import * as T from 'three'
import {batch} from '../architectural.js'
import {areaDetail,site} from '../publicWorks.js'
import {fireEscape} from '../ironwork.js'
import {bicycle} from '../bicycles.js'
import {masonry} from './federal.js'

const pale=0xe3ddcc,ivory=0xf5e8d1,green=0x226341,trim=0x3a8152,brown=0x994825
const dark=0x222020,iron=0x211f20,granite=0xaaa39b,brass=0xb99251
const {PI,sin,cos,hypot,atan2,round}=Math
const sides=[-1,1]

function door(f,F,x,y,z,w,h,c,caps=3){
 const t=c===brown?0x733515:c===ivory?0xa99e89:0x14291e
 f.block(x,y,z-.027,w,h,.068,c)
 for(let j=0;j<caps;j++){
  const Y=y+(j+.5)*h/caps,b=h/caps-.128
  F.block(x,Y-b*.5,z+.009,w-.135,b,.023,t)
  F.block(x,Y-b*.5+.032,z+.031,w-.177,b-.053,.023,c)
  F.panel(x,Y-b*.5+.064,z+.049,w-.224,.024,c===brown?0xce7946:c===ivory?0xfffbea:trim)
 }
 F.block(x+w*.293,y+.914,z+.064,.065,.123,.08,brass)
 F.beam([x+w*.293,y+.924,z+.118],[x+w*.165,y+.932,z+.119],.018,brass)
}

function fanlight(m,f,F,x,b,y,w){
 const r=w/2,d=1.31,h=.742,t=-d+.072,W=w/2-.083
 const {block}=f,{block:a,beam}=F
 m.cut(x,b,y,w,d,0x527460,true)
 m.voussoirs(x,y,w,-.541,true)
 block(x,b-.086,-.599,w,.147,1.552,granite,4)
 for(let i=0;i<4;i++){
  const Z=.298-i*.265,H=.187+.185*i
  block(x,-.453,(Z-d)/2,w,.453+H,Z+d,granite,4)
  a(x,H-.046,Z,w+.025,.047,.046,0xc2bdb0,4)
 }
 block(x,h,-d,w,y-h,.091,green)
 block(x,y-.698,t,2*W,.534,.062,0x56615a,8)
 for(let i=-2;i<=2;i++)a(x+i*.276,y-.695,t+.047,.036,.54,.076,trim)
 for(const k of sides){
  const u=x+k*(r-.09),X=x+.31*k
  block(u,h,t,.181,y-h,.127,green)
  block(x+k*.701,h,t,.127,y-h-.102,.132,green)
  block(x+k*.93,1.784,t+.015,.331,1.46,.062,0x556461,8)
  a(x+.922*k,1.069,t+.047,.293,.546,.034,trim)
  for(let j=0;j<=3;j++)a(x+.931*k,1.747+j*.485,t+.037,.385,.047,.064,trim)
  door(f,F,X,h,t+.06,.614,y-h-.775,brown)
  for(const q of [h+.912,h+1.177])a(x+k*.034,q,t+.108,.029,.119,.062,brass)
  a(u,h-.171,t,.241,.403,.234,green)
  a(u,h+.159,t+.102,.18,y-h-.471,.047,trim)
  const U=x+k*(r-.152)
  beam([U,1.046,.185],[U,1.596,-.75],.028,iron)
  for(const t of [.15,-.712])a(U,t>0?.158:.716,t,.039,.912,.037,iron)
 }
 for(const [u,z,h] of [[y-.776,.132,.152],[y-.616,.147,.024],[y-.121,.162,.144],[y+.022,.191,.04]]){
  block(x,u,t+.027,w,h,z,trim)
 }
 // Radiating green tracery, with five muntins under the crown.
 for(let j=1;j<6;j++){
  const u=j*PI/6
  beam([x,y,t],[x+r*cos(u),y+r*sin(u),t],.022,trim,6)
 }
 for(let j=0;j<24;j++){
  const P=i=>[x+(r-.078)*cos(i*PI/24),y+(r-.078)*sin(i*PI/24),t]
  beam(P(j),P(j+1),.078,green,8)
 }
 a(x-.913,1.414,t+.115,.151,.173,.043,ivory)
 for(let i=0;i<3;i++)a(x-.913,1.462+.037*i,t+.14,.072,.017,.009,brass)
 F.lathe(x,-.61,[[.029,4.594],[.101,4.644,0xffd590,16],[.099,4.796],[.037,4.845],[.022,5.07]],dark,10)
}
function basement(m,f,F){
 return (x,b,s,w)=>{
  m.cut(x,b,s,w,.274,0x594433)
  m.head(x,s,w,0)
  f.block(x,b-.282,-.076,w+.05,.353,.593,granite,4)
  door(f,F,x,b,-.219,w,s-b,green,2)
  f.panel(x,b+.974,-.126,w-.202,.613,0xbcb9ae,7)
  for(let i=-3;i<=3;i++)F.panel(x+i*.091,b+.982,-.118,.017,.584,ivory)
 }
}
function greenFront(m,f,F,L){
 const pitch=L/5,cap=15.037
 for(let j=-2;j<=2;j++){
  const x=pitch*(2.5+j)
  const rows=j?[
   j===1?[.484,2.55,.946,basement(m,f,F)]:
    [j===2?.836:.423,2.55,1.162,m.sash({style:0,bars:true,lights:j<0?3:1})],
   [3.507,5.391,1.127,m.sash({style:3,box:true})]
  ]:[[-.216,4.035,2.438,(x,b,y,w)=>fanlight(m,f,F,x,b,y,w),true]]
  for(let k=0;k<3;k++){
   const b=[6.541,9.512,12.462][k],s=b+(k===2?1.627:1.892)
   rows.push([b,s-(j?0:.448),1.107,m.sash({style:k===0?2:1,lit:(j*k+5)%3===0}),!j])
  }
  m.pier(x,pitch,-4.9,cap,rows)
 }
 m.cornice(L*.5,cap,L)
}
function neighbor(m,B,f,F,l,L){
 const w=L-l,c=l+w*.5
 for(const [X,dx] of [[l+.248,.496],[L-.246,.492]])f.block(X,.22,.004,dx,2.24,.087,granite,4)
 const side=w*.374,h=14.584
 for(const k of sides){
  const x=c+k*(w-side)*.5,pitch=side*.5
  f.block(x,2.413,-.014,side+.116,.24,.187,granite,4)
  for(let i=0;i<2;i++){
   const u=x+(i-.5)*pitch
   const rows=[[1.298,2.428,.894,m.sash({lit:false,style:0,bars:true,lintel:false,lights:1})]]
   for(let j=0;j<4;j++){
    const b=3.264+j*2.951
    rows.push([b,b+(j===3?1.606:1.872),1.107,m.sash({style:0,lights:2,trimColor:dark,lit:(i+j+k)%4===0,flowers:j===0,shutters:false})])
   }
   m.pier(u,pitch,-3.35,h,rows)
  }
  for(const s of sides){
   const X=x+s*1.544
   F.block(X,3.237,.068,.438,1.975,.082,dark)
   F.panel(X,3.312,.114,.378,1.843,0x373436,7)
   F.panel(X,4.17,.119,.414,.079,iron)
  }
 }
 const gap=w-2*side
 const rows=[[.986,4.973,1.374,(x,b,s,w)=>{
  m.cut(x,b,s,w,1.357,0x9d9483)
  f.panel(x,b,-1.355,w,s-b,ivory)
  door(f,F,x,b+.375,-1.192,1.083,2.484,ivory,4)
  f.panel(x,3.929,-1.161,1.094,.724,0x53605d,8)
  for(const v of [-1,0,1])F.block(x+v*.247,3.929,-1.144,.03,.762,.038,ivory)
  for(let i=0;i<2;i++){
   const d=.208-.297*i
   f.block(x,.542,(d-1.334)*.5,w,.626+i*.195,d+1.334,granite,4)
  }
  for(const k of sides)f.block(x+k*.776,b,.016,.207,s-b,.184,ivory)
  f.block(x,s-.1,0,w+.427,.235,.318,ivory)
 }]]
 for(let j=0;j<3;j++){
  const b=5.658+j*2.941,s=b+2.207
  rows.push([b,s,1.17,m.sash({style:0,trimColor:dark,lights:2})])
 }
 m.pier(c,gap,-3.35,h,rows)
 m.cornice(c,h,w,0x705342)
 fireEscape(B,f,c,.015,[5.361,8.293,11.241],2.42,{depth:1.132,metal:iron})
 for(let j=0;j<3;j++){
  const x=c+.675,y=5.361+j*2.949
  for(let i=0;i<10;i++)F.block(x,y+i*.291,1.183,.476,.022,.037,iron)
  for(const s of sides)F.block(x+s*.239,y,1.188,.046,2.952,.045,dark)
 }
}

function alley(S,D){
 const c=0x2e2b2c
 const f=S.ground(-1.463,-.184)
 const a=D.frame(...S.world(-1.463,-.184),.99806,-.0622,S.Y(-1.463,-.184))
 S.surface([[-2.977,.39],[.062,.39],[-.772,-36.8],[-3.701,-36.6]],0x996653,2,.033,1.709)
 for(const s of sides){
  f.lathe(s*1.36,0,[[.086,-.137],[.093,.411],[.055,.49],[.048,1.334],[.097,1.377],[.051,1.421],[.081,1.489],[0,1.58]],c,8)
  f.block(s*1.084,.264,.011,.519,.041,.046,c)
  f.block(s*1.084,1.023,.011,.519,.041,.046,c)
  for(let i=0;i<5;i++)a.block(s*(.811+i*.115),.123,0,.026,1.021,.032,c)
  for(let i=0;i<4;i++){
   const b=1.132-i*.016
   for(let j=0;j<10;j++){
    const pt=k=>[s*(.862+i*.119+cos(k)*.057),b+.054*sin(k),.011]
    a.beam(pt(j*PI*.2),pt((j+1)*PI*.2),.012,c,4)
   }
  }
  S.post(s*1.116-1.463,-.184,.236)
 }
 const bike=D.frame(...S.world(-2.372,.947),.974,-.226,S.Y(-2.372,.947))
 bicycle(D,bike,0,.098,0,0x332c2a)
}
function returnWall(S,H,B,D,pts,h,tint,openings=0){
 for(let i=0;i<pts.length-1;i++){
  const [x,z]=pts[i],[X,Z]=pts[i+1],w=hypot(X-x,Z-z)
  if(w<.012)continue
  const u=(X-x)/w,v=(Z-z)/w
  const f=S.F(x,z,u,v,H),a=D.F(x,z,u,v,H)
  const m=masonry(B,f,a,D.B,tint,421+i)
  m.wall(0,w,-5,h)
  f.block(w/2,h-.139,.039,w,.18,.198,0x7c6054)
  if(openings&&w>4){
   const n=round(w/2.957)
   for(let j=0;j<n;j++)for(let k=0;k<openings;k++){
    const y=h-2.863-k*2.93,t=w*(j+.54)/n
    f.panel(t,y-.112,.012,1.208,1.894,0x402f2b)
    f.panel(t,y,.024,1.004,1.642,0x57666b,j%3?8:11)
    f.block(t,y-.082,.068,1.333,.112,.138,0xa49789)
    a.panel(t,y+.838,.04,1.072,.063,dark)
    a.panel(t,y,.039,.035,1.652,0x68564a)
    if(k===0&&j%3===0)f.block(t,y,.206,.754,.356,.456,0x9e998b)
   }
  }
 }
}
function rooftop(B,f,pts,y,c=0x686864){
 const indices=T.ShapeUtils.triangulateShape(pts.map(q=>new T.Vector2(...q)),[])
 for(const row of indices)B.poly(row.reverse().map(i=>f.p(pts[i][0],y,pts[i][1])),c,4)
}
export function revere(scene,g,mat,lot){
 const [x,z]=lot.p[4],[X,Z]=lot.p[5],u=atan2(Z-z,X-x)
 const B=batch(T,mat),K=batch(T,mat),S=site(B,g,x,z,u),D=site(K,g,x,z,u)
 D.B=K
 const L=hypot(X-x,Z-z),a=13.25,H=15.284
 const f=S.F(0,0,1,0,H),fine=D.F(0,0,1,0,H)
 const brick=0xb66c59,russet=0x904d3c
 greenFront(masonry(B,f,fine,K,brick),f,fine,a)
 neighbor(masonry(B,f,fine,K,russet,71),K,f,fine,a,L)
 // Follow the bent party walls of the mapped L plan. Step down
 // the caps at both the east abutter and the rear row.
 const [p,q,r,s,,,t]=lot.p.map(v=>S.local(...v))
 const e=[a,-10.032],A=[a,0],C=[L,0],o=[0,0],mid=[-.201,-10.544]
 returnWall(S,H,B,D,[C,t,e],14.584,russet,4)
 returnWall(S,H,B,D,[e,p,mid],15.037,brick,4)
 returnWall(S,H,B,D,[A,e],15.037,brick)
 returnWall(S,H,B,D,[mid,o],15.037,0x9e5b40)
 const west=S.F(...mid,.019,1,H),wd=D.F(...mid,.019,1,H)
 west.block(8.307,-.871,.042,1.166,2.286,.093,dark)
 west.block(8.307,1.45,.062,1.423,.196,.193,granite)
 door(west,wd,8.307,-.698,.133,1.019,2.079,0x2a2727)
 west.block(10.061,2.433,.098,.954,.086,.176,stoneGray)
 wd.block(10.064,2.368,.093,.883,.045,.151,0xffdeac,16)
 rooftop(B,f,[o,A,e,p,mid],15.039)
 rooftop(B,f,[A,C,t,e],14.591)
 for(const [x,z,w,h] of [[2.481,-7.348,.86,1.228],[11.672,-7.634,1.142,1.518],[18.881,-7.449,.529,.497]]){
  f.block(x,14.53,z,w,h+.721,.86,russet,2)
  f.block(x,15.251+h,z,w+.113,.138,.976,granite,4)
  for(const k of sides)f.lathe(x+k*w*.24,z,[[.117,15.353+h],[.101,15.673+h],[0,15.676+h]],0x6d4b37,9)
 }
 const rear=[p,q,r,s,mid]
 returnWall(S,H,B,D,rear,8.959,0x945442,3)
 const deck=rear.map(([x,z])=>[3+(x-3)*.774,-24+(z+24)*.903])
 for(let i=1;i<deck.length;i++){
  const pt=(j,v,y)=>f.p(v[j][0],y,v[j][1])
  B.poly([pt(i-1,rear,8.926),pt(i,rear,8.926),pt(i,deck,11.28),pt(i-1,deck,11.28)],0x5a5552,3)
 }
 rooftop(B,f,deck,11.28)
 for(let i=0;i<4;i++){
  const b=-14-i*6.04
  f.block(2.916,11.226,b,6.32,.113,3.598,0x9e8266)
  for(const k of sides){
   f.block(2.916,12.124,b+1.891*k,6.32,.037,.035,iron)
   for(let j=0;j<=36;j++)fine.block(-.2+.173*j,11.237,b+1.891*k,.019,.899,.019,iron)
   f.block(2.916+k*3.159,12.124,b,.039,.037,3.787,iron)
   for(let j=0;j<=21;j++)fine.block(2.916+k*3.159,11.237,b-1.836+.172*j,.022,.899,.022,iron)
  }
 }
 alley(S,K)
 S.post(-2.372,.947,.234)
 S.light(scene,6.625,-.361,3.49,0xffd899,.631)
 const main=new T.Group(),details=new T.Group()
 main.add(B.mesh('Terrace, fanlights and rear mansards'))
 details.add(K.mesh('Joinery, stone consoles and ironwork'))
 areaDetail(scene,'Revere Street · uphill',x,z,1044,main)
 areaDetail(scene,'Revere Street · arches',x,z,164,details)
}
const stoneGray=0xa69282
