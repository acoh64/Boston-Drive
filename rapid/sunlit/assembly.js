import {paint as p} from './kit.js'
import {furniture} from './platform.js'
import {bridge,curtain,entrance,flag,lift,stairs} from './structures.js'

const sea=0x63918a,grey=0x626f74
const landing=5.79

// Two independent glass bridges: an elevator and escalator hall at Foley,
// and a compact stair pavilion at the Revolution Drive end.
function headhouse(k,north){
 const foley=north
 const gate=foley?'foley':'revol'
 const [a,b]=k.plan.doors[gate]
 const x=foley?-61.84:57.27,z=foley?27.08:21.545
 const west=foley?32.86:30.03,east=foley?21.3:13.06
 const l=foley?24.48:8.82,w=west-east
 const y=k.ground(a,b),h=landing-y,top=h+(foley?4.126:3.644)
 const f=k.frame(x,z,y),d=f.detail
 f.block(0,-1.36,0,l,1.377,w,p.granite,4)
 f.block(0,top,0,l+.911,.258,w+.79,p.alum,6)
 f.block(0,top+.234,0,l+.684,.094,w+.712,grey)
 for(const t of [-1,1]){
  if(foley||t<0){
   const wall=f.move(0,0,t*w*.5,0,t)
   curtain(wall,l,top,{rail:grey,tint:sea,step:1.463})
   for(const u of [-1,1])wall.block(0,h+.24*u,.098,l,.141,.183,p.alum,6)
   for(let j=0;j<9;j++)wall.detail.block(0,top-.25-j*.147,.226,l,.063,.285,grey)
   for(let j=0;j<=l;j+=4.52)wall.block(-l/2+j,0,.117,.192,top,.177,p.alum)
  }
  if(!foley||t>0)curtain(f.move(t*l*.5,0,0,t,0),w,top,{rail:grey,tint:sea})
  const Z=(foley?2.265:1.976)*t
  d.block(0,top-.094,Z,l*.913,.095,.222,p.glow,16)
  for(const q of [-1,1])f.block(q*(l*.5-.243),0,t*(w*.5-.137),.392,top,.381,p.putty)
 }
 entrance(k,gate,{width:foley?w:l,height:top,board:k.art.face,address:foley?'499 FOLEY STREET':'REVOLUTION DRIVE',
  metal:grey,shade:2.171,doors:foley?6:4,top:3.924})
 const front=k.gate(gate)
 flag(k,front.move((foley?-4.576:3.363),0,1.937))
 // Glazed awning with a tensile rod grid and transom over the lift side.
 k.G.poly([front.p(-4.23,3.954,-.28),front.p(4.23,3.954,-.28),front.p(4.23,3.954,2.964),front.p(-4.23,3.954,2.964)],p.sky)
 for(let i=-3;i<=3;i++)front.detail.block(1.426*i,3.95,1.331,.081,.115,3.111,p.alum)
 for(let j=0;j<10;j++)front.detail.block(0,top-.271-j*.163,.182,foley?w:l,.061,.256,grey)
 if(foley){
  // A silver elevator tower shows through the street glass.
  lift(k,k.cross(-67.08,23.59,y,-1),2.918,h,{metal:grey})
  stairs(k.frame(-67.47,28.07,y),4.71,h,12.113,{moving:true})
  f.block(9.334,h-.322,0,5.652,.31,w-.23,p.putty,5)
  f.block(-7.872,h-.278,-3.245,8.55,.277,4.736,p.putty,5)
  f.block(1.487,h-.274,-4.117,11.23,.272,2.52,p.alum)
  for(let i=0;i<3;i++)f.detail.block(1.379,h+.311+i*.292,-2.845,11.741,.044,.074,grey)
 }else{
  // Two opposing flights meet at a half-height landing in the south hall.
  stairs(k.cross(x-1.892,25.156,y,1),3.21,h*.5,6.57)
  stairs(k.cross(x+1.892,18.586,y+h*.5,-1),3.21,h*.5,6.57)
  f.block(0,h*.5-.271,-4.36,7.991,.267,2.611,p.putty)
  f.block(0,h-.257,4.881,8.442,.249,2.778,p.putty)
  f.block(-2.489,h-.256,-.844,3.339,.255,14.484,p.alum)
 }
}

function accessTower(k,dir){
 const north=dir<0
 const a=north?-55.06:57.27
 const top=landing+3.607
 const start=north?-41.074:41.982
 const end=north?-62.78:63.07
 const z=north?21.74:13.14
 const L=Math.abs(end-start),center=(end+start)/2
 const f=k.frame(center)
 bridge(k.cross(a,(z+4.088)/2,landing),z-4.088,7.336,3.624,{frame:grey})
 stairs(k.frame(start,0,0,dir),north?3.681:3.026,landing,10.241,{moving:north})
 if(north)lift(k,k.cross(-60.673,0,0,1),2.88,landing,{metal:p.pewter})
 f.block(0,top,0,L+.467,.343,8.621,p.enamel,6)
 f.block(0,top+.324,0,L+.58,.115,8.733,grey)
 f.block((L*.5-5.136)*dir,landing-.416,0,10.315,.412,8.231,p.alum,6)
 for(const t of [-1,1]){
  const g=f.move(0,0,t*4.076,0,t)
  curtain(g.move(0,3.623,0),L,top-3.623,{rail:grey,bottom:0,tint:sea})
  g.block(0,3.381,0,L,.329,.341,p.porcelain,6)
  for(let j=0;j<=5;j++){
   const x=L*(j/5-.5)
   g.block(x,3.394,0,.175,top-3.394,.283,p.alum)
   // Keep supporting piers inside the service island, clear of walking.
   f.block(x,0,t*1.873,.263,3.405,.263,p.alum)
   f.beam([x,2.425,t*1.873],[x,3.384,t*3.879],.086,p.pewter)
  }
  k.strip(g,0,3.278,-1.341,L,.111,.14,.788)
  for(const h of [4.24,4.682,5.122,5.535])g.detail.block(0,h,.167,L,.099,.181,p.alum)
  const sign=k.curve(a,t*1.616,0,t)
  sign.block(0,1.786,0,4.711,.844,.18,p.iron)
  k.art.sign(sign,0,1.817,.098,4.637,.769)
  for(const x of [-2.126,2.126])sign.detail.block(x,0,0,.105,3.359,.105,p.steel)
 }
 curtain(k.cross(end,0,0,dir),8.143,top,{rail:grey,tint:sea,bottom:.291})
 curtain(k.cross(start,0,3.757,-dir),8.143,top-3.757,{rail:grey,bottom:0,tint:sea})
 const fascia=k.cross(start,0,0,-dir)
 const title=north?'Foley Street':'Revolution Drive'
 fascia.block(0,2.414,0,3.244,.673,.112,p.coal)
 k.art.label('Exit   •   '+title,'ASSEMBLY ROW')(fascia,0,2.441,.069,3.118,.596)
 for(const x of [-1.311,1.311])fascia.detail.block(x,3.086,0,.049,.62,.046,p.steel)
}

export function assembly(k){
 for(const t of [-1,1]){
  headhouse(k,t<0)
  accessTower(k,t)
 }
 const f=k.frame()
 f.block(.437,3.76,0,83.178,.262,8.647,p.putty,6)
 f.block(.437,4.018,0,83.251,.124,8.815,p.rail)
 for(const t of [-1,1]){
  f.block(.437,3.486,4.253*t,83.17,.514,.225,p.porcelain,6)
  f.detail.block(.437,3.282,2.938*t,82.978,.102,.161,p.enamel)
  for(let j=0;j<18;j++)k.strip(f,-38.41+4.549*j,3.222,2.936*t,3.758,.093,.144,.414,0xf5fbff)
  for(let j=0;j<=6;j++)f.detail.block(.437,3.699,t*(.274+j*.504),83,.062,.067,p.alum)
 }
 for(let j=-4;j<=4;j++){
  const x=j*9.746
  f.lathe(x,0,[[.357,.013],[.355,.182],[.264,.223],[.257,3.267],[.388,3.358]],p.enamel,10)
  f.block(x,3.329,0,.294,.396,8.434,p.porcelain)
  for(const t of [-1,1])f.beam([x,2.551,0],[x,3.404,2.877*t],.091,p.pewter)
 }
 furniture(k,{height:3.759,names:[-34.016,-14.61,14.61,34.016],sets:[-24.6,4.535,24.24],
  board:[-31.4,-7.429,8.731,31.062],finish:0x96643d})
 // An original wayfinding panel about the former assembly works. Punched
 // rivets and a belt of wheel-and-car forms echo the historic factory.
 const history=k.art.plate('works',492,129,(c,w,h)=>{
  c.fillStyle='#335156';c.fillRect(0,0,w,h)
  for(let j=0;j<8;j++){
   c.fillStyle=['#70a7a9','#ddb067','#eef1da'][j%3]
   c.fillRect(j*67+3,77,57,18);c.fillRect(j*67+16,61,28,22)
   for(const x of [16,48]){
    c.fillStyle='#1f383c';c.beginPath();c.arc(j*67+x,95,10,0,Math.PI*2);c.fill()
   }
  }
  c.fillStyle='#f1ead5';c.fillRect(0,109,w,4)
  c.font='bold 23px Arial';c.fillText('SOMERVILLE   /   ASSEMBLY SQUARE',16,35)
 })
 for(const t of [-1,1]){
  const g=k.frame(-5.911,.197*t,0,t)
  g.block(0,.32,0,4.639,1.496,.112,grey)
  history(g,0,.481,.064,4.454,1.16)
 }
}
