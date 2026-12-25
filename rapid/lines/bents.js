import * as T from 'three'
import {batch} from '../../architectural.js'
import {areaDetail} from '../../publicWorks.js'
import {panelAtlas,ink,rect} from '../../panels.js'
import {bounds} from './borders.js'
import {orangePath} from './routes.js'

const {min,max,abs,hypot,ceil}=Math
const stone=0xada99b,steel=0x8e5b43,iron=0x613e36,galv=0xb5b9b1
const sides=[-1,1]
const near=(q,p)=>q.distance<14&&abs(p.dx*q.dx+p.dz*q.dz)>.934

function girder(f,top,left,right,c=steel){
 const h=top-1.84,w=right-left,m=(right+left)*.5
 f.block(0,h,m,.71,.604,w,c,6)
 for(const v of [h-.089,top-1.264])f.block(0,v,m,1.294,.106,w+.063,c,6)
 const n=ceil(w/2.7)
 for(let i=0;i<=n;i++)f.block(0,h,left+i*w/n,.991,.583,.113,iron,6)
}
function supports(B,g,plan,p){
 const f=B.frame(p.x,p.z,p.dx,p.dz),lo=min(...plan.map(a=>a.l)),hi=max(...plan.map(a=>a.r))
 function find(side){
  const center=side>0?hi:lo
  for(let k=0;k<15;k++){
   const a=center+side*(2.123+k*1.21)
   const [x,,z]=f.p(0,0,a)
   if(g.expressClear(x,z,1.747)||g.solids.contains(x,z)||g.water.contains(x,z))continue
   if(g.north.decks.some(b=>b.contains(x,z,1.14)))continue
   const hit=g.nearest(x,z,s=>!s.bridge)
   if(hit&&hit.d<hit.s.w+2.657)continue
   if(g.pierSites.some(o=>hypot(o.x-x,o.z-z)<3.812))continue
   return {x,z,a,h:g.height(x,z)-.48}
  }
 }
 const A=find(-1),Z=find(1)
 if(!A||!Z||Z.a-A.a>43.7)return
 const low=plan[0].y,high=plan.at(-1).y
 if(low-max(A.h,Z.h)<3.32)return
 for(const leg of [A,Z]){
  const {x,z,a,h}=leg
  g.pierSites.push(leg)
  g.addPost(x,z,.975)
  const sign=a===A.a?1:-1
  f.block(0,h,a,2.465,1.285,2.465,stone,4)
  f.block(0,h+1.23,a,2.066,.27,2.11,0x72716a,4)
  const y=h+1.456
  f.block(0,y,a,1.49,low-y-1.832,1.477,stone,4)
  f.block(0,low-2.257,a,1.971,.426,1.973,stone,4)
  if(high>low+2){
   f.block(0,low-1.439,a,1.017,high-low-.371,1.017,iron,6)
   for(const s of sides)f.block(s*.507,low-1.4,a,.09,high-low-.415,1.225,steel,6)
   f.beam([0,high-4.079,a],[0,high-1.646,a+sign*2.67],.264,steel,5)
  }
 }
 for(const {y} of plan)girder(f,y,A.a-.78,Z.a+.78)
}
// Keep the bridge cap below its deck and the sides beyond every track.
// Heights include the crossfall margin on the curved approach to Zakim.
function approach(B,g,arm,others,t0,t1,interval){
 for(let t=t0;t<t1;t+=interval){
  const p=arm.sample(t,0,2.75)
  if(p.z> -2111)continue
  const y=arm.grade(p.x,p.z,t)
  const box={y,l:-arm.w,r:arm.w},plan=[box]
  for(const other of others){
   const q=other.project(p.x,p.z)
   if(!near(q,p))continue
   const h=other.grade(q.x,q.z,q.d),s=(q.z-p.z)*p.dx-(q.x-p.x)*p.dz
   const deck=plan.find(a=>abs(a.y-h)<1.84)
   if(deck){
    deck.l=min(deck.l,s-other.w);deck.r=max(deck.r,s+other.w)
    deck.y=min(deck.y,h)
   }else if(h>y+5.75)plan.push({l:s-other.w,r:s+other.w,y:h})
  }
  plan.sort((a,b)=>a.y-b.y)
  supports(B,g,plan,p)
 }
}

function interstate(c,x,y){
 c.save();c.translate(x,y)
 c.beginPath();c.moveTo(-57,-51)
 c.quadraticCurveTo(-32,-39,0,-54);c.quadraticCurveTo(30,-40,57,-51)
 c.bezierCurveTo(70,-15,60,37,0,57);c.bezierCurveTo(-60,37,-70,-15,-57,-51)
 c.closePath();c.fillStyle='#f4f7f4';c.fill();c.clip()
 rect(c,-57,-50,114,25,'#aa3027');rect(c,-57,-21,114,73,'#144a91')
 ink(c,'INTERSTATE',0,-34,14,104,'#fff','800')
 ink(c,'93',0,11,63,102,'#fff','700')
 c.restore()
}
function wayfinding(B,art,arm,d,north){
 const p=arm.sample(d,0,5),y=arm.grade(p.x,p.z,d)
 const f=B.frame(p.x,p.z,-p.dz,p.dx,y)
 const color='#136047',w=arm.w-.244
 const sign=art.plate('highway '+north,479,184,(c,W,H)=>{
  rect(c,0,0,W,H,'#f5f7f2',12)
  rect(c,5,5,W-10,H-10,color,9)
  interstate(c,81,82)
  ink(c,north?'NORTH':'SOUTH',291,48,42,292,'#fff','600')
  ink(c,north?'Medford':'Boston',291,103,59,296,'#fff','700')
  for(const a of [211,362]){
   rect(c,a-4,138,8,25,'#fff')
   c.beginPath();c.moveTo(a-19,152);c.lineTo(a+19,152);c.lineTo(a,172);c.fillStyle='#fff';c.fill()
  }
 })
 // These panels face the oncoming traffic. Keep the truss off the lane.
 for(const s of sides){
  f.block(s*w,0,0,.417,1.119,.479,stone,4)
  f.beam([s*w,.94,0],[s*w,7.17,0],.151,galv,8)
  f.beam([s*w,5.128,0],[s*(w-1.513),6.417,0],.108,galv,7)
 }
 for(const j of [6.29,7.05])f.beam([-w,j,0],[w,j,0],.094,galv,7)
 for(let i=0;i<16;i++)f.beam([w*(i/8-1),6.29+(i%2)*.76,0],[w*((i+1)/8-1),7.05-(i%2)*.76,0],.046,galv,4)
 f.block(0,5.309,.247,6.872,2.656,.198,galv)
 sign(f,0,5.36,.368,6.701,2.57)
 for(let i=-1;i<=1;i++){
  f.block(2.4*i,5.232,.495,.096,.071,.909,iron)
  f.block(2.4*i,5.242,.89,.584,.143,.232,0x4b4d4b)
  f.block(2.4*i,5.388,.886,.528,.042,.146,0xffefbb,16)
 }
}

export function buildExpressway(scene,g,mat){
 if(!g.north?.express)return
 const [{all:s},{all:n}]=g.north.express
 g.pierSites=[]
 g.expressClear=(x,z,reach=0)=>{
  if(z< -3814||z> -1910||x< -283||x>792)return false
  const q=orangePath.project(x,z,791,3063)
  const [a,b]=bounds(orangePath,q.d)
  return q.side>a-reach-1.31&&q.side<b+reach+1.31
 }
 const B=batch(T,mat),root=new T.Group(),atlas=panelAtlas(512,{lit:true})
 const parallel=[s[2],n[1],n[3]]
 approach(B,g,s[0],parallel,116,s[0].length,28.7)
 approach(B,g,s[4],[n[5]],94,s[4].length-46,33.8)
 for(const [arm,a,b] of [[n[1],180,639],[n[1],1467,1951],[n[6],140,513],[n[5],823,1211]]){
  approach(B,g,arm,[],a,b,35.7)
 }
 wayfinding(B,atlas,n[1],1043,true)
 wayfinding(B,atlas,s[0],280,false)
 root.add(B.mesh('I-93 · piers, steel bents and sign supports'))
 atlas.finish(root,'I-93 · overhead directions')
 areaDetail(scene,'Northern Expressway · viaduct',67,-2887,1540,root)
}

export function expressStart(g,direction){
 if(!g.north?.express)return null
 const north=direction==='north'
 const deck=g.north.express[+north]
 const arm=deck.all[+north]
 const p=arm.sample(north?917:203)
 return g.nearest(p.x,p.z,s=>s.bridge===deck&&s.road.w>=11,true)
}
