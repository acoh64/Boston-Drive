import * as T from 'three'
import {batch,dice} from '../../architectural.js'
import {areaDetail,site,bench} from '../../publicWorks.js'
import {panelAtlas,ink,rect} from '../../panels.js'
import {sculpture} from '../../forms.js'
import {bicycle} from '../../bicycles.js'
import {opal} from '../../lanterns.js'
import {bubble,barry,field} from './briggs.js'
import {courtside} from './surface.js'
import {benches,tennis} from './plan.js'

const {cos,sin,PI,abs,sign}=Math
const coal=0x1b2028,iron=0x313e45,steel=0x819092,silver=0xa9b2b6,porcelain=0xeef4ef,wine=0x971f35
// Surveyed floodlight pylons on and beyond the baseline fencing.
const poles=[[-.41,12.62],[-2.57,-20.91],[49.82,17.12],[49.60,-17.75],[-50.11,17.29],[-49.78,-17.14],[-97.81,9.81],[-98.43,-14.30],[97.97,11.72],[97.2,-14.31]]
function bankLights(B,scene,S,x,z){
 const out=abs(x)>75,u=out?0:sign(z),v=out?-sign(x):0
 const h=out?13.026:15.96
 const f=B.frame(x,z,u,v)
 f.lathe(0,0,[[.358,-.64],[.344,.324],[.267,.383],[.207,.391],[.209,.594],[.176,.64],[.111,h+.258],[.006,h+.266]],silver,14)
 for(const s of [-1,1]){
  f.block(0,1.837,s*.316,.416,1.116,.277,steel,6)
  f.panel(0,1.874,s*.462,.381,1.021,0xb6bcbc)
  f.block(-.146,2.225,s*.464,.04,.061,.012,coal)
  f.beam([-.121,.375,s*.071],[-.121,1.391,s*.24],.036,steel)
  for(const y of [1.405,2.311,2.794,7.983,h-1.552])f.block(0,y,s*.17,.485,.061,.079,steel)
  f.beam([0,h-1.491,0],[s*1.826,h,.071],.038,steel)
 }
 f.block(0,h,.09,4.112,.116,.165,silver)
 for(let j=-2;j<=2;j++){
  const X=j*.777
  // Individual tilted banks, including reflector, heat sink and visor.
  const a=j*.235,c=cos(a),s=sin(a)
  const lamp=B.frame(x+X*u-v*.32,z+X*v+u*.32,u*c-v*s,v*c+u*s,h)
  const p=(x,y,z)=>lamp.p(x,.18+y*.75-z*.66,-.34+.66*y+.75*z)
  const shell=(y,d)=>[p(-.336,y,d),p(.336,y,d)]
  for(const y of [-.227,.227]){
   const [A,C]=shell(y,.028),[D,E]=shell(y,.352)
   B.poly([A,C,E,D],steel)
   if(y>0)B.poly([D,E,p(.352,y,.444),p(-.352,y,.444)],silver)
  }
  for(const k of [-.337,.337])B.poly([p(k,-.229,.027),p(k,-.229,.352),p(k,.229,.352),p(k,.229,.027)],steel)
  for(const d of [.028,.355]){
   const [A,C]=shell(-.227,d),[D,E]=shell(.227,d)
   B.poly([A,C,E,D],d>.2?0xf4feff:steel,d>.2?16:6)
  }
  for(const k of [-.322,0,.322])lamp.beam([k,-.292,-.133],[k,.02,-.383],.023,iron,4)
 }
 const [X,Z]=S.world(x,z)
 opal(scene,[X,h,Z],0xe5f0ff,.812)
}

function sportsBag(B,f,x,z,index){
 const {loft,oval}=sculpture(B,f)
 const color=[0xa62336,0x1d4e75,0x252831,0x35495d][index%4],a=0xe5e6dd
 const offsets=[[-.44,.036,.038],[-.393,.121,.115],[-.24,.168,.138],[.006,.147,.13],[.326,.091,.074],[.439,.076,.064],[.47,.023,.029]]
 loft('x',offsets.map(([d,h,w])=>[x+d,.488+h,z,h,w]),color,12)
 for(const k of [-1,1]){
  const pt=([d,h,w])=>[x+d,.497+h,z+k*w]
  for(let j=1;j<offsets.length;j++)f.beam(pt(offsets[j-1]),pt(offsets[j]),.0082,a)
  for(let j=0;j<3;j++){
   const t=j-.7
   f.beam([x+.111*t,.664,z+k*.124],[x+.085*t,.844,z+k*.097],.0137,coal)
  }
  f.beam([x-.091,.844,z+k*.097],[x+.132,.844,z+k*.097],.0192,iron)
 }
 f.lathe(x+.707,z,[[.05,.486],[.05,.641],[.044,.678],[.052,.704],[.027,.725],[.029,.759,iron],[.003,.762]],index%2?0x5db6c2:0xc4462d,10)
 oval(x-.552,.533,z+.063,.038,.036,.038,0xd2e842,10,6)
}

function hut(B,x,z,w,d,h,small){
 const f=B.frame(x,z),wall=small?0xe4ded0:0xab9b7b,roof=small?0x625f55:0x414d51
 f.block(0,-.081,0,w,.231,d,0x777d79,4)
 f.block(0,.146,0,w,h-.146,d,wall,small?1:2)
 for(const u of [-1,1]){
  const side=B.frame(x,z,u,0)
  side.block(0,h-.154,d*.496,w+.126,.141,.086,porcelain)
  side.panel(0,.113,d*.5+.024,w*.67,h-.376,porcelain)
  side.panel(0,.156,d*.5+.031,w*.67-.108,h-.459,small?0xa6a493:0x39464d,small?1:7)
  for(const k of [-1,1])side.block(k*(w/2-.042),.128,d/2,.095,h-.221,.056,porcelain)
  side.block(w*.262,.966,d/2+.052,.056,.165,.077,silver)
  if(small){
   B.poly([side.p(-w/2,h,d/2),side.p(w/2,h,d/2),side.p(0,h+.392,d/2)],wall,1)
   const e=w/2+.154,q=d/2+.194
   B.poly([side.p(0,h+.412,q),side.p(e,h-.039,q),side.p(e,h-.039,-q),side.p(0,h+.412,-q)],roof,4)
   for(const k of [-1,1])side.beam([0,h+.411,k*q],[e,h-.038,k*q],.06,porcelain,4)
  }
 }
 if(!small){
  f.block(0,h,0,w+.131,.122,d+.146,roof)
  f.block(-.5,h+.125,0,.899,.492,1.301,0x899496,6)
  const a=B.frame(x+w/2,z,0,-1)
  a.panel(0,1.215,.051,3.35,1.139,0x677e8c,8)
  for(const t of [-1,0,1])a.block(1.667*t,1.168,.067,.079,1.212,.084,porcelain)
  for(const t of [1.144,2.346])a.block(0,t,.06,3.456,.088,.121,porcelain)
 }
}

function entry(B,S,art){
 const f=B.frame(0,0)
 function pad(l,r,z,Z,y,Y,c){
  B.poly([[l,y,z],[r,y,z],[r,Y,Z],[l,Y,Z]],c,4,[l*.45,z*.45,r*.45,z*.45,r*.45,Z*.45,l*.45,Z*.45])
 }
 for(let i=0;i<17;i++){
  const z=-18.99+i*2.086
  for(const [l,r]of [[-4.482,-1.888],[-1.874,1.88],[1.894,4.4]])pad(l,r,z,z+2.071,0,0,[0xc5c1b6,0xc6c2b8,0xc5c1b7][i%3])
 }
 f.block(0,-.326,-1.27,8.613,.312,35.39,steel)
 for(const s of [-1,1]){
  f.block(3.363*s,-.052,17.205,1.603,.092,1.58,steel)
  for(const u of [-1,1]){
   const x=s*(u>0?4.234:3.951)
   f.beam([x,-.119,14.549],[x,-.119,16.77],.081,0xb8afa1)
  }
 }
 // Accessible grade from the Amherst Alley curb to the concrete aisle.
 pad(-2.67,2.67,16.46,20.31,-.002,-.153,0xbcb9b1)
 f.block(0,-.232,20.302,5.364,.081,.063,0xaaa596,4)
 for(let i=0;i<2;i++)for(let k=0;k<24;k++)f.block((k-11.5)*.079,-.134-i*.003,19.85+.083*i,.046,.033,.045,0xcd9e45)
 hut(B,-3.025,12.84,1.606,2.61,2.437,true)
 hut(B,-1.982,-14.13,3.151,5.109,2.71,false)
 const ctr=B.frame(3.734,-6.75)
 ctr.lathe(0,0,[[.31,0],[.292,.083],[.313,.904],[.341,.954],[.341,1.046],[.235,1.064],[.231,.94],[.003,.917]],iron,16)
 for(let j=0;j<17;j++)ctr.beam([cos(j*.37)*.309,.088,sin(j*.37)*.309],[cos(j*.37)*.32,.926,sin(j*.37)*.32],.017,0x4b5b53,4)
 for(let i=0;i<benches.length;i++){
  const [x,z,s]=benches[i],seat=B.frame(x,z,0,-s)
  bench(seat,0,0,2.814,i%2?0x904526:0x985133,0x363c40)
  if([1,3,5,7,9].includes(i))sportsBag(B,seat,-.22,.024,i)
 }
 const house=art.plate('duPont',502,221,(c,w,h)=>{
  rect(c,0,0,w,h,'#f9f7ef');rect(c,6,6,w-12,h-12,'#9e1c32')
  rect(c,14,14,w-28,h-28,'#fbfaf2')
  ink(c,'MIT',81,71,65,122,'#9b1e31','900')
  ink(c,'duPont',308,69,71,278,'#243040','bold')
  rect(c,32,115,438,4,'#9e1c32')
  ink(c,'OUTDOOR TENNIS COURTS',251,159,37,439,'#9b1e31')
 })
 const board=art.plate('club',301,389,(c,w,h)=>{
  rect(c,0,0,w,h,'#dfe1d6')
  rect(c,6,6,w-12,h-12,'#202b3a')
  ink(c,'MIT',150,63,67,230,'#fff','900')
  ink(c,'Club Tennis',150,117,39,245,'#e6eb89')
  for(let k=0;k<2;k++){
   const x=27+k*129
   rect(c,x,157,112,203,k?'#ebe5d0':'#f5f0ec')
   ink(c,k?'MATCH DAY':'PRACTICE',x+56,188,18,93,'#9e1431')
   for(let i=0;i<7;i++)rect(c,x+13,216+17*i,i%3?85:63,5,'#53596b')
   rect(c,x+51,161,9,9,'#b23024',3)
  }
 })
 house(f,-1.989,1.83,-11.516,2.104)
 // A notice board and side-mounted emergency box at the path edge.
 const q=B.frame(-3.548,10.125,0,-1)
 q.block(0,0,0,.105,2.22,.132,steel)
 q.block(0,1.067,0,.745,.995,.165,coal)
 board(q,0,1.102,.087,.695)
 f.block(-5.143,.239,16.679,.14,2.09,.157,steel)
 f.block(-5.143,1.255,16.743,.252,.468,.153,0xbd2130)
 f.block(-5.143,1.345,16.827,.149,.169,.029,0x331c20)
 f.block(-5.143,1.733,16.74,.207,.103,.184,0xf33222,16)
 for(const s of [-1,1]){
  const note=art.plate('sign',236,271,(c,w,h)=>{
   rect(c,0,0,w,h,'#eeeae3',7);rect(c,9,8,w-18,51,'#9e1f35')
   ink(c,'TENNIS',w/2,36,38,199)
   for(const [i,text]of ['Court access','at center aisle','TENNIS SHOES','ONLY'].entries())ink(c,text,w/2,93+i*42,23,202,i<2?'#1b252a':'#9e1f35')
  })
  const z=s>0?18.442:18.14
  f.block(s*10.006,1.499,z-.014,.679,.775,.027,0xb5bcbd)
  note(f,10.006*s,1.503,z+.008,.665)
 }
 for(const [x,z,y]of [[1.71,-16.79,4.92],[-97.9,11.45,4.6]]){
  f.lathe(x,z,[[.151,-.24],[.139,.28],[.073,.423],[.055,y],[.21,y+.062],[.27,y+.286,porcelain,16],[.34,y+.338],[.07,y+.435]],iron,9)
 }
 for(const [x,z,u]of [[-3.77,19.468,.472],[5.856,25.986,.066]]){
  const sign=B.frame(x,z,u,Math.sqrt(1-u*u))
  sign.block(0,-.35,0,.065,3.067,.044,steel,6)
  sign.panel(0,1.739,0,.763,.777,silver)
  art.plate('one way',182,182,(c,w,h)=>{
   rect(c,0,0,w,h,'#ecefee',7)
   c.fillStyle='#d32532';c.beginPath();c.arc(91,91,87,0,PI*2);c.fill()
   rect(c,21,78,140,27,'#fff')
   ink(c,'DO NOT',91,56,24,131)
   ink(c,'ENTER',91,129,24,115)
  })(sign,0,1.743,.031,.757)
 }
 for(let i=0;i<6;i++){
  const x=96.776+i*.652,z=15.742
  const rail=B.frame(x,z,0,-1)
  for(const d of [-.331,.331])rail.beam([d,-.159,0],[d,.757,0],.024,steel)
  rail.beam([-.33,.757,0],[.33,.757,0],.024,steel)
  if(i%3!==2)bicycle(B,rail,.076,S.Y(x,z)-tennis.y+.03,.092,[0x8d1d30,0x36517b,0xb8ba92,coal,0x163d32][i])
 }
}

function planting(B,f,S,g){
 const rand=dice(15284)
 const grass=[0x908438,0x917a43,0xb08c51,0xe7c787,0x708146,0x8b9e4e,0xb5a361]
 for(const side of [-1,1]){
  const L=7.14+rand(),R=side>0?92.568:87.357,m=(L+R)/2,h=S.Y(10*side,19)-tennis.y
  const lz=side>0?18.387:18.075,rz=side>0?17.97:18.21
  const hedge=(g.siteHedges??=[])
  const n=Math.ceil((R-L)/2.417)
  for(let i=0;i<n;i++){
   const r=(i+.5)/n
   const [x,z]=S.world((L+(R-L)*r)*side,lz+(rz-lz)*r+.503)
   hedge.push({x,z,a:tennis.yaw,width:(R-L)/n,k:1})
  }
  const left=2.724*side
  const col=0x574435
  B.poly([[L*side,-.062,18.038],[4.104*side,-.04,15.565],[left,-.077,16.521],[left,-.152,19.863]],col,4,[0,0,1,0,2,1,0,2])
  B.poly([[L*side,-.062,18.038],[left,-.152,19.863],[L*side,-.14,19.863]],col,4)
  for(let i=0;i<17;i++){
   const x=side*(3.341+i*.24),z=16.753+Math.min(i,8)*.187+rand()*.908
   for(let j=0;j<29;j++){
    const phase=rand()*6.283,d=.135*rand(),a=cos(phase),b=sin(phase)
    const y=rand()*.649+.483,c=grass[Math.floor(rand()*grass.length)]
    const p=(w,r,h)=>[x+a*(d+r)+b*w,y*h-.168,z+b*(d+r)-a*w]
    B.poly([p(-.014,.02,0),p(.014,.02,0),p(.012,.111,.59),p(-.012,.111,.59)],c,0,null,[.39,.39,.89,.89])
    B.poly([p(-.012,.111,.59),p(.012,.111,.59),p(0,d+.243,.902)],c)
    if(j%9===0)f.beam(p(0,.202,.667),p(0,d+.219,1.152),.017,0xd5bc85,4)
   }
  }
  f.block(side*m,h-.131,19.774,R-L,.159,.114,0xb5afa2,4)
 }
}

export function outdoorCourts(scene,g,mat){
 const group=new T.Group(),art=panelAtlas(1024,{lit:true,pack:true})
 const {x,z,yaw,y}=tennis
 group.position.set(x,y,z);group.rotation.y=yaw
 const B=batch(T,mat),f=B.frame(0,0),S=site(B,g,x,z,-yaw)
 courtside(group,B,[field])
 bubble(group,f,art)
 barry(B,art)
 for(const [u,w]of poles)bankLights(B,scene,S,u,w)
 entry(B,S,art)
 planting(B,f,S,g)
 const name='duPont Tennis Courts'
 group.add(B.mesh(name+' · fencing, benches and field equipment'))
 art.finish(group,name+' · grounds')
 areaDetail(scene,name,x,z,354,group)
}
