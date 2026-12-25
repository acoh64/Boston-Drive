import * as T from 'three'
import {batch,dice} from '../architectural.js'
import {panelAtlas,ink,rect} from '../panels.js'
import {site,areaDetail,bench,shrub} from '../publicWorks.js'
import {parkFence,acorn} from '../parks.js'
import {dock} from '../bicycles.js'
import {stonework} from '../stonework.js'
import {upper,cornice,gilded,windowUnit} from './elevations.js'

const {abs,sin,cos,PI,round}=Math
const black=0x202428,ivory=0xd7d3c2,rock=0xa79684,brick=0x9e6049,stone=0x988d81
const bronze=0x604830,silver=0xbebeb4
const ochre=0xb69c5e,iron=0x2a2b30,sky=0x3759bd,red=0xb45337,glass=0xc8d2ce

export function doubleGlobe(S,scene,x,z){
 const f=S.ground(x,z)
 const {lathe,block,beam}=f
 lathe(0,0,[[.178,-.261],[.186,.158],[.166,.251],[.109,.693],[.132,.771],[.069,.916],[.063,4.371],[.184,4.41],[.094,4.629],[0,4.689]],black,10)
 block(0,4.132,0,1.383,.171,.166,black)
 for(const s of [-1,1]){
  beam([0,3.876,0],[s*.604,4.262,0],.055,black)
  lathe(.552*s,0,[[.072,4.169],[.149,4.261],[.134,4.383],[.223,4.552,0xffe9ca,16],[.199,4.765,0xfff0d8,16],[.133,4.838,0xffeacc,16],[.158,4.879],[.049,4.991],[0,5.045]],black,10)
 }
 S.post(x,z,.128);S.light(scene,x,z,4.438,0xffdbb4,.72)
}
function allee(B,S,scene){
 S.clear((x,z)=>x>=14&&x<171&&abs(z)<14.1)
 for(const d of [-1,1]){
  const z=x=>(x<83?2.519:x<121?2.271:1.946)+d*6.419
  for(const x of d<0?[26.76,51,73,100.53,118.59,152,162]:[24.55,60.576,101,120,141,159])doubleGlobe(S,scene,x,z(x))
  for(const x of d<0?[18.3,37.6,54,68,75,81.3,107,147.783,155.577]:[19,29,51,62.056,89,96,109,129,137,148,157]){
   const a=z(x)+.405*d
   S.tree(x,a,(x<30?1:.645)+.064*sin(x),x<38?0x8f9945:0x8daa52)
   S.ground(x,a).block(0,.003,0,1.935,.077,1.499,0x513d2e,4)
  }
 }
 S.tree(19.144,-18.623,1.114,0xa69c4d)
 S.tree(24.35,-10.473,.963,0xa6a456)
 S.surface([[5.486,-7.103],[8.923,-24.047],[15.917,-29.662],[35.117,-10.464],[30.116,-4.47],[17.367,-3.637]],0xb07560,2,.052,1.62)
 for(const [x,z]of [[122.21,-3.991],[150.734,8.482],[88.127,9.547]]){
  const f=S.ground(x,z)
  f.lathe(0,0,[[.147,-.124],[.107,.067],[.1,.494],[.12,.534],[.112,.591],[.072,.624,0xc32e29],[.057,.702,0x9d241e],[0,.709]],stone,9)
  f.beam([-.177,.426,0],[.177,.426,0],.066,iron,8)
 }
 for(const [x,z] of [[24.858,-6.043],[99.234,-4.247],[90.115,9.318],[157.617,8.999]]){
  const f=S.ground(x,z)
  f.lathe(0,0,[[.302,0],[.298,.091],[.32,.816],[.349,.887],[.35,.917],[.24,.928],[.209,.823],[.008,.704]],iron,13)
  for(let i=0;i<12;i++)f.block(.323*cos(PI*i/6),.068,.323*sin(PI*i/6),.028,.816,.027,black)
 }
}
function fountain(S,x,z){
 const f=S.ground(x,z)
 const {lathe}=f,c=0x494b46
 lathe(0,0,[[1.239,-.155],[1.253,.118],[1.022,.214],[1.071,.355],[1.047,.436],[.946,.426],[.897,.224,0x558996],[.069,.223,0x669c9f]],stone,26)
 lathe(0,0,[[.313,.199],[.383,.427],[.299,.472],[.229,.62],[.226,.746],[.132,1.179],[.196,1.263],[.62,1.394],[.753,1.539],[.769,1.623],[.711,1.681],[.543,1.579,0x75a8aa],[.066,1.576,0x66989b],[.068,1.766],[.127,1.841],[0,1.93]],c,22)
 for(let i=0;i<9;i++){
  const a=i*PI*2/9
  const p=(x,y)=>[x*cos(a),y,x*sin(a)]
  f.beam(p(.729,1.578),p(.809,1.297),.019,0x9dbbbc,4)
  f.beam(p(.809,1.297),p(.861,.212),.013,0x85aeb7,4)
 }
 S.post(x,z,1.157)
}


function littlePark(B,S,scene,art,g){
 S.clear((x,z)=>x>22.786&&x<152&&z>-20&&z<4.2||x>159&&x<190&&z>-15&&z<22||x>199&&x<246&&z>-9&&z<2)
 // Fayette to Melrose. The granite bowl is tucked into a curve in the
 // perennial beds and can be seen through either of the two iron gates.
 S.surface([[163.74,4.52],[188.417,3.379],[190.236,6.473],[169.085,22]],0x708147,4,.074,2.46)
 const court=[[163.724,5.485],[167.54,5.294],[172.764,6.483],[175.217,6.181],[176.391,6.351],[178.631,7.748],[184.623,5.644],[189.123,5.116],[189.393,6.018],[182.416,9.691],[168.394,19.712],[167.431,16.621],[166.649,12.982]]
 S.surface(court,0xaf775f,2,.132,1.513)
 S.path(186.63,5.933,169.253,17.335,2.862,0xaf7658,2,.136)
 S.path(169.253,17.335,170.4,7.394,3.181,0xa16c54,2,.129)
 S.surface([[174.135,7.311],[171.617,6.71],[168.235,7.114],[168.93,10.48],[172.837,10.122],[175.352,8.687]],0xa87256,2,.139,1.413)
 fountain(S,175.833,7.787)
 parkFence(S,[[189.409,4.836],[188.342,3.692],[165.53,4.824],[164.079,5.621],[167.314,15.888]],1.203,.121)
 parkFence(S,[[168.067,18.745],[168.969,21.435],[189.732,6.771]],1.203,.121)
 for(const [x,z,a]of [[173.897,12.414,2.566],[178.395,9.707,2.559],[171.66,6.224,0],[186.366,4.864,-.11],[166.731,10.431,-1.93]]){
  const f=S.ground(x,z,cos(a),sin(a));bench(f,0,0,1.955,0x635345)
 }
 for(const [x,z,r] of [[166.633,6.791,.83],[179.103,4.865,.87],[167.26,11.679,.757],[187.284,4.412,.781],[172.259,17.019,.779]]){
  S.tree(x,z,r,0x879f59)
 }
 for(let i=0;i<63;i++){
  const x=165.228+(i*1.31)%22.321,z=4.452+.048*(189-x)+.262*sin(i)
  const f=S.ground(x,z)
  shrub(B,f,0,.067,0,.713,.588+.122*sin(i),[0x667139,0x738452,0x899347][i%3],i,3)
  if(i%3===0)for(let j=0;j<5;j++){
   const a=sin(j*1.598+i),b=cos(j*2.19+i)
   f.lathe(.29*a,.23*b,[[.017,.412],[.076,.446],[.11,.551],[0,.557]],j%3?0xdd7793:0xedd6ac,6)
  }
 }
 for(const [x,z] of [[170.531,16.944],[178.48,6.528],[187.441,6.574],[166.319,8.42]])acorn(S,scene,x,z,.858)

 // Fenced runs, plantings and stepping paths on the park side opposite.
 for(const path of [
  [[146.636,-32.21],[146.311,-20.775],[151.06,-21]],
  [[153.012,-21.071],[157.514,-21.122],[158.519,-39.387]],
  [[171.945,-26.41],[171.919,-21.668],[190.118,-21.782],[190.113,-37.19]]
 ])parkFence(S,path,1.445,.055)
 S.surface([[146.15,-20.442],[157.71,-20.913],[158.41,-38.738],[154.068,-40.256],[153.316,-32.596],[146.209,-32.282]],0x977a5d,4,.036,2.441)
 const label=art.plate('dogs',211,171,(c,W,H)=>{
  rect(c,0,0,W,H,'#143f37');ink(c,'BAY VILLAGE',106,48,33,194,'#eed492')
  ink(c,'DOG PARK',105,101,36,182,'#fcf6ee')
  for(let i=0;i<8;i++)rect(c,12+24*i,134,16,4,'#c1b781')
 })
 label(S.ground(149.649,-20.912),0,.591,.232,1.013,.824)
 for(let i=0;i<18;i++)shrub(B,S.ground(203.263+i*1.322,-23.684+.659*cos(i)),0,.027,0,2.192,.806+.263*sin(i),i%3?0x738640:0x9a813e,i)
 S.path(196.173,-20.572,234.126,-20.446,2.063,0xaa7958,2)
 S.path(222.796,-20.406,235.188,-40.751,2.319,0x9e7962,2)
 for(const x of [178.68,198.672,224.368]){
  bench(S.ground(x,-21.114));acorn(S,scene,x+2.471,-22.357)
 }
 for(const x of [30.354,56.626,72.025,100.553,124.19,145.831,174.814,197.75,213.923]){
  doubleGlobe(S,scene,x,-5.887-Math.min(x*.024,4.16)-5.917)
 }
 for(const x of [42.718,70.771,99.692,111.475,136.251,159.052,179.189,198.671,227.722]){
  const z=-5.887-Math.min(x*.024,3.61)+Math.max(0,x-218.76)*.202
  acorn(S,scene,x,z+6.164)
  if(x!==42.718&&x!==179.189&&x!==227.722)S.tree(x-2.794,z+6.57,.649+.077*sin(x),0x719647)
 }
 for(const x of [50.311,67.619,94.751,117.238,142.1,150.908,172.338,183.576,207.448,219.68,228.935])
  S.tree(x,-5.887-Math.min(x*.024,4.16)-6.84,.745+.116*sin(x),0x7d9645)
 if(!g.dockNetwork)dock(B,S,art,33.886,-13.459,13,1,555)
 S.path(29.141,-14.328,74.34,-16.212,5.094,0xa16c54,2,.022)
 for(const [x,z] of [[125.431,-16.401],[145.328,-16.511]]){
  const f=S.ground(x,z)
  f.lathe(0,0,[[.109,-.113],[.094,.146],[.063,.361],[.042,2.78],[.047,2.841],[0,2.841]],iron,7)
  art.plate('hour',109,155,(c,W,H)=>{
   rect(c,0,0,W,H,'#fff9f1')
   rect(c,3,4,103,26,'#b82f25')
   ink(c,'2 HR',54,61,35,86,'#16594a')
   ink(c,'PARKING',54,95,17,91,'#16594a')
   ink(c,'↔',54,125,33,84,'#16594a')
  })(f,0,2.139,.061,.407,.614)
 }
 S.tree(206.411,-1.235,.776,0x93ab45)
 S.tree(227.911,-.55,.863,0x74934a)
}
export function parkStreet(scene,g,mat){
 const B=batch(T,mat),group=new T.Group(),art=panelAtlas()
 const A=site(B,g,620,166,1.28),S=site(B,g,664,322,1.435)
 allee(B,A,scene)
 littlePark(B,S,scene,art,g)
 group.add(B.mesh('Park Square | Twin globes, bicycle docks and planting'))
 art.finish(group,'Bay Village | Dog park')
 return areaDetail(scene,'Charles Street South | Bay Village',...S.world(25,-11),386,group)
}


function law(ctx,q,{atrium,wall}){
 const {f,detail,r,signs,print,glass:g,B}=ctx,w=q.width,L=-w/2,R=w/2
 const {block,panel}=f
 atrium(ctx,q)
 const base=5.336
 const bays=7,p=w/bays
 block(0,-.971,.063,w,1.575,.646,ivory,5)
 block(0,4.066,.039,w,1.374,.694,ivory,5)
 for(let j=0;j<=bays;j++){
  const a=L+p*j
  block(a,0,.076,.537,4.536,.643,ivory,5)
  if(j===bays)continue
  const x=a+p*.5
  r.block(x,0,-4.052,p-.053,2.817,.362,0x865738)
  r.block(x,3.476,-3.284,2.43,.096,.194,0xffffde,16)
  for(let k=0;k<7;k++){
   r.block(x,2.61-k*.343,-3.796,p-.217,.053,.163,0xaa8256)
   for(let v=-9;v<=9;v++)detail.block(x+v*.215,2.66-k*.343,-3.827,.211,.245,.237,[0x614234,0x42564f,0x66312a,0x865b3a,0x262837][(v+10+j*k)%5])
  }
  const width=p-.531
  wall(ctx,x,.681,.217,width,3.519,3,1,black)
  block(x,1.129,.19,width,.068,.107,iron)
  for(let k=0;k<43;k++){
   const a=x+width*((k+.5)/43-.5),light=0x998573
   detail.block(a,1.169,.06,.034,3.023,.041,light)
   if(k%6)detail.block(a,.804,.074,.019,.37,.041,light)
  }
 }
 const blue=0x26274e
 const logo=signs.plate('law-boston',742,83,(c,W,H)=>{
  ink(c,'NEW ENGLAND LAW',219,44,48,409,'#292853')
  ink(c,'BOSTON',601,44,48,226,'#292853')
  c.fillStyle='#b7a060';c.beginPath();c.moveTo(437,12);c.lineTo(487,12);c.lineTo(486,49)
  c.lineTo(462,75);c.lineTo(437,48);c.closePath();c.fill()
  for(let i=0;i<4;i++){
   c.strokeStyle='#614b29';c.lineWidth=2.1
   c.beginPath();c.moveTo(441,15+i*8);c.lineTo(482-i*5,52+i*5);c.stroke()
  }
 })
 logo(f,L+5.261,4.357,.406,9.395,.787)
 upper(ctx,q,{top:22.548,levels:4,n:bays,body:0x785849,shade:0xc9bd9e,frame:0x343031,start:5.247,size:.804,lit:.699,sashes:3,cap:ivory})
 for(const y of [5.331,9.291,22.481])cornice(f,0,y,.19,w,stone,ivory)
 for(let j=0;j<=bays;j++)block(L+p*j,5.575,.224,.281,3.241,.337,ivory,5)
}
function loading(ctx,q,{atrium}){
 const {f,r,B}=ctx,w=q.width
 const {block,panel}=f
 const {curve}=stonework(B)
 const c=0x995b48
 block(0,-.228,-.247,w,25.096,.628,c,2)
 block(0,-.258,.075,w,1.635,.493,stone,5)
 for(const x of [-6.747,.41,6.747]){
  block(x,-.13,.199,.831,24.148,.316,c,2)
  for(let i=0;i<10;i++)block(x,1.012+i*.368,.307,5.321,.149,.38,c,2)
 }
 for(const y of [7.741,18.226,24.814])cornice(f,0,y,.417,w,stone,ivory)
 const x=2.537
 block(x,0,.334,4.844,5.224,.416,0x493d37,5)
 block(x,1.19,.578,4.642,4.059,.193,0xa4a2a1,7)
 curve(f,x,4.514,.773,2.023,.539,rock,{depth:.374,steps:15})
 for(const s of [-1,1])for(let i=0;i<7;i++)block(x+2.326*s,.643+.566*i,.554,.592,.548,.378,rock,5)
 gilded(ctx,f,'NO PARKING ANYTIME',x,.794,.651,3.501,.291,'#f7f5d3')
 for(let j=0;j<3;j++)windowUnit(f,-7.414+j*1.87,2.274,.663,.374,1.261,0x86523f,{muntins:true,frame:black})
}
function hotel(ctx,q,api){
 const {f,r,detail,outside:o,B}=ctx,w=q.width
 const {block,beam}=f
 api.atrium(ctx,q)
 r.block(0,0,-5.889,w,3.746,.303,0xaa815d)
 for(let j=-3;j<=3;j++)r.block(j*3.056,3.683,-3.782,1.546,.084,.138,0xffdda1,16)
 for(let k=0;k<6;k++)r.block(0,k*.137,-.817-k*.393,2.812,.158,.411,stone)
 api.entry(ctx,0,.842,-3.108,2,2.412,2.621,0x806549)
 const L=-w/2,H=5.198
 for(const s of [-1,1]){
  block((w/4+.855)*s,-.302,.147,w*.5-1.663,H+.184,.611,ivory,5)
  for(let j=0;j<15;j++)block((w/4+.85)*s,j*.346,.465,w*.5-1.64,.016,.024,rock)
  for(let j=0;j<4;j++){
   const x=s*(2.981+j*3.036),cloth=j===0?0xeb8043:sky
   windowUnit(f,x,2.11,.528,1.116,1.739,rock)
   windowUnit(f,x,.238,.512,1.104,.79,rock,{muntins:true})
   for(let i=-4;i<=4;i++)block(x+i*.134,2.011,.674,.021,1.277,.019,iron)
   f.block(x,1.989,.727,1.199,.222,.296,ochre)
   if(j%2===0)shrub(B,f,x,2.142,.773,.981,.26,0x6b792b,j,4)
   const m=x-.682,n=x+.682
   B.poly([f.p(m,3.277,1.464),f.p(n,3.277,1.464),f.p(n,4.039,.418),f.p(m,4.039,.418)],cloth)
   block(x,3.112,1.444,1.36,.166,.034,cloth)
  }
 }
 for(const s of [-1,1]){
  const x=1.741*s
  block(x,-.137,4.102,.104,4.104,.104,ochre)
  block(x,3.728,2.191,.071,.549,4.225,0x203874)
  const text=ctx.signs.plate('hotel-found',392,59,(c,W,H)=>{
   ink(c,'FOUND  HOTEL    ♥ ♥',196,29,42,344,'#fcf2e0')
  })
  const p=(u,v)=>f.p(x+.064*s,v,2.254-s*u)
  text.face([p(-1.642,3.774),p(1.642,3.774),p(1.642,4.15),p(-1.642,4.15)])
 }
 block(0,3.69,2.103,3.582,.534,4.423,0x293f89)
 gilded(ctx,f,'78',0,3.701,4.341,.778,.531,'#f1f2ff')
 const color=0xa75e4c
 upper(ctx,q,{n:10,levels:4,top:19.682,body:color,start:4.859,lit:.594,shade:ivory,size:.387,depth:.592,keys:true,cap:stone,band:ivory})
 for(let i=0;i<4;i++){
  const y=5.059+3.611*i
  for(const d of [.921,1.619]){
   block(0,y,d,w*.806,.064,.106,black)
   block(0,y+.938,d,w*.806,.047,.049,black)
  }
  for(let j=-52;j<=52;j++){
   const x=w*j/130
   o.block(x,y+.013,1.597,.021,.939,.021,black)
   o.block(x,y,1.274,.041,.071,.81,iron)
  }
  for(const s of [-1,1])beam([s*11.436,y,1.61],[s*11.436,y-.782,.702],.029,black,5)
  if(i===3)continue
  const sta=(j,k)=>[(j*.373-1.865)*(i%2?1:-1)+1.472,y+j*.36,k]
  for(const z of [1.695,2.413]){
   beam(sta(0,z),sta(10,z),.076,iron,6)
   beam(sta(0,z).map((v,j)=>v+(j===1?.934:0)),sta(10,z).map((v,j)=>v+(j===1?.934:0)),.029,iron,5)
  }
  for(let j=0;j<11;j++){
   const [x,a]=sta(j,2.034)
   o.block(x,a,2.051,.379,.049,.801,black)
   for(const z of [1.695,2.413])o.block(x,a,z,.022,.941,.019,iron)
  }
 }
}

// The lower levels are garage decks, not a conventional window grid.
// The balcony tower is set back well behind the concrete parapet.
function decks(ctx,q){
 const {f,B,detail}=ctx,w=q.width
 const {block,panel}=f
 const x=q.axis,top=26.758,step=2.973
 const short=x<53,mid=x>53&&x<62
 const z=short?.138:mid?-4.686:.136
 const start=short?6.397:mid?8.188:5.931
 const c=0xb3b1a6
 block(0,start,z-1.191,w+.039,top-start,2.733,0x4f5154)
 for(let i=0;i<7;i++){
  const y=5.79+step*i
  if(i===0&&mid)continue
  block(0,y,z+.488,w+.174,1.446,.544,c,5)
  panel(0,y+1.425,z+.29,w+.122,1.617,0x242525)
  block(0,y+1.419,z+.447,w+.243,.132,.566,0x827d78)
  block(0,y-.132,z+.514,w+.231,.166,.522,stone)
  for(let j=0;j<=round(w/8);j++){
   const X=w*(j/round(w/8)-.5)
   f.block(X,y-.011,z+.489,.375,step+.03,.467,0x93928e,5)
   if(j&&i%3===0)detail.block(X-3.84,y+2.334,z+.355,.661,.049,.028,0xf2e2b4,16)
  }
 }
 block(0,top-.522,z+.427,w+.293,.633,1.192,c,5)
 if(short){
  // The end wall along Stuart appears almost edge-on from the terrace.
  block(w*.5+1.376,-.524,-1.331,2.851,71.815,3.381,0x9a9689,5)
  for(let j=1;j<18;j++)block(w*.5+1.375,j*3.863,.364,2.852,.042,.016,0x716b68)
 }
 const d=z-4.034-(q.axis-60)*.002
 if(short||mid)return
 const n=9
 block(0,top,d-1.199,w+.06,42.857,3.192,0x85837d,5)
 for(let k=0;k<14;k++){
  const y=top+3.046*k
  block(0,y,d+.789,w,.287,2.776,c)
  for(let j=0;j<n;j++){
   const X=w*((j+.5)/n-.5)
   panel(X,y+.314,d+.423,w/n-.013,2.554,0x929a9d,11)
   block(X,y+.318,d+1.931,w/n,.977,.107,0x595b57)
   block(X+w/(2*n),y,d+1.307,.153,3.07,1.614,c)
  }
 }
}
function parkGarage(ctx,q,{atrium,entry,wall}){
 const {f,r,signs}=ctx,w=q.width
 const {block,panel}=f
 atrium(ctx,q)
 if(q.axis<62){
  wall(ctx,0,.231,.196,w-.653,5.143,7,2,iron)
  block(0,5.186,.219,w,1.224,.368,0x7a7972,5)
  block(0,-.234,.226,w,.868,.373,stone,5)
  panel(0,.386,-.266,w,5.37,0x444c47)
  for(const s of [-1,1])block(w*.481*s,-.224,.021,.463,6.237,.773,stone,5)
  const X=-3.816
  block(X,4.319,.787,.216,1.826,1.423,0x244599)
  const disc=signs.plate('garage-blade',171,223,(c,W,H)=>{
   rect(c,0,0,W,H,'#2a4888')
   ink(c,'Ⓟ',86,87,114,143,'white')
   ink(c,'PARKING',86,177,32,153,'white')
  })
  for(const s of [-1,1]){
   const p=(u,v)=>f.p(X+.134*s,4.331+v,.805-s*u)
   disc.face([p(-.631,0),p(.631,0),p(.631,1.794),p(-.631,1.794)])
  }
  return
 }
 for(const s of [-1,1]){
  const a=s*w*.5
  block(a,-.228,.13,.813,6.676,1.014,ivory,5)
 }
 block(0,3.764,.163,w,2.433,.784,0xaca9a0,5)
 const x=w*.329
 block(x,0,.038,8.27,3.773,.516,0x1f2333)
 for(let j=-7;j<=7;j++)block(x+j*.523,.014,.353,.072,3.694,.127,0x383c45)
 gilded(ctx,f,'HOTEL PARKING',x,4.157,.569,4.366,.645,'#fdf7da')
 for(let i=0;i<3;i++){
  const a=w*(.08-.219*i)
  block(a,.038,.043,6.493,4.333,.674,0x95938b,5)
  panel(a,0,.403,5.672,3.624,0x676766,7)
  block(a,3.783,.361,5.86,.256,.397,stone)
 }
}
function rebel(ctx,q,api){
 const {B,f,r,detail,signs}=ctx,w=q.width
 const {block,panel,beam}=f
 api.atrium(ctx,q)
 api.wall(ctx,0,.904,.247,w-.384,4.887,10,2,0x7e7772)
 const cladding=0x9e5732
 block(0,-.074,.094,w,1.069,.844,cladding)
 block(0,4.922,.673,w+.278,1.256,1.896,cladding)
 for(let i=0;i<9;i++)block(0,4.953+.144*i,1.624,w+.284,.021,.034,0x70462e)
 gilded(ctx,f,'Rebel’s Guild',2.108,5.054,1.674,5.986,.943,'#3e2621','bold 51px Georgia')
 for(const x of [-5,-2,1,4]){
  f.beam([x,6.191,1.114],[x,6.574,2.261],.033,iron)
  f.lathe(x,2.283,[[.046,6.59],[.183,6.4],[.166,6.371,0xf6dfae,16],[.041,6.336,0xffeccf,16]],black,8)
  r.block(x,.811,-2.913,2.689,.623,.596,0x5a2824)
  r.block(x,1.764,-1.942,2.011,.111,1.286,0x6e422b)
  r.block(x,1.172,-1.933,.143,.613,.369,iron)
 }
 for(let j=0;j<20;j++){
  const a=j*2*PI/20,b=(j+1)*2*PI/20
  const eye=(a,d)=>[w/2-1.327+cos(a)*d,5.584+sin(a)*d*.478,1.761]
  for(let d of [.569,1.143])beam(eye(a,d),eye(b,d),.045,0x30345c,6)
 }
 block(0,0,3.836,w+.476,1.283,8.114,0xa65d3c)
 block(0,1.236,3.887,w+.466,.092,8.113,0xc78456)
 for(let i=0;i<8;i++)block(0,i*.147,7.891,w+.478,.019,.021,0x653820)
 for(let i=0;i<5;i++){
  const a=(i-2)*2.542
  const y=i<3?2.749:2.225
  block(a,1.282,7.883,2.538,y-1.282,.083,0x9e1d26)
  block(a-1.268,1.285,7.881,.055,y-1.154,.121,iron)
  block(a,y,7.881,2.57,.059,.122,silver)
  block(a,1.884,4.717,1.113,.135,.998,0x44251d)
  for(const s of [-1,1]){
   const c=a+s*.756
   block(c,1.714,4.717,.42,.157,.404,0x812d24)
   block(c+s*.17,1.811,4.717,.104,.568,.411,0x842424)
   block(c,1.295,4.717,.101,.487,.111,iron)
  }
  if(i%2===1)continue
  f.lathe(a,4.717,[[.043,1.314],[.036,3.862],[1.406,3.884,red],[.164,4.382,0xb75033],[0,4.454]],0x51402c,8)
 }
 for(let j=0;j<7;j++)block(w*.5+.722,.166*j,4.991-.389*j,1.964,.18,.424,stone,5)
 for(const t of [0,1])beam([w*.5-.171,.881+.111*t,5.283],[w*.5-.171,2.095+.111*t,2.237],.032,iron)
}


function trade(ctx,q,api){
 const {f,r}=ctx,w=q.width
 api.atrium(ctx,q)
 const p=w/6
 const red=0x8d5645
 f.block(0,3.173,.114,w,1.079,.492,red,2)
 f.block(0,0,.164,w,.599,.428,black)
 f.block(0,4.042,-.293,w,4.373,.98,red,2)
 f.block(0,8.417,-.132,w,.097,.981,iron)
 for(let j=0;j<6;j++){
  const x=p*(j-2.5)
  windowUnit(f,x,5.174,.204,p*.71,2.115,red,{frame:ivory,sashes:3,divide:.341})
  f.block(x-p*.5,-.219,.037,.681,3.823,.729,red,2)
  f.panel(x,.319,.312,p-.693,2.99,0x788788,11)
  f.block(x,2.988,.338,p-.653,.56,.131,black)
  if(j===1||j===3){
   f.block(x,2.879,.797,p-.477,.194,1.249,j===1?0x305173:0x1b2b4c)
   f.block(x+.188,.106,.378,1.241,2.779,.161,iron)
   api.entry(ctx,x+.177,.138,.527,1,1.141,2.567,black)
  }
 }
}
function church(ctx,q){
 const {f,B}=ctx,w=q.width
 const {block}=f
 const frame=0x2e3736,c=0xc7b377
 const {curve}=stonework(B)
 block(0,-.614,-.127,w+.264,11.674,.777,0xb9ac92,5)
 block(0,-.513,.528,w+.297,1.448,.799,rock,5)
 const n=7
 for(let i=0;i<n;i++){
  const x=w*(i-3)/n
  if(i===3){
   block(x,.021,.869,3.121,5.236,1.413,0xaa9581,5)
   block(x,.714,1.591,2.441,3.372,.307,frame)
   for(let j=-1;j<=1;j+=2)f.panel(x+j*.601,1.185,1.766,1.137,2.721,0x707d79,11)
   for(let j=0;j<5;j++)block(x,.164*j,3.302-j*.366,3.343,.191,.421,stone,5)
   block(x,4.02,1.227,3.584,.236,1.47,stone,5)
   gilded(ctx,f,'波士頓基督教救恩堂',x,4.477,1.587,2.746,.433,'#372c27')
   f.block(x,7.297,.719,.158,2.574,.169,bronze)
   f.block(x,8.906,.713,1.451,.176,.17,bronze)
   continue
  }
  for(const y of [2.129,6.517])windowUnit(f,x,y,.652,1.738,2.678,ivory,{sashes:2,muntins:true,frame,reflect:0x909b9c})
  block(x-w/(2*n),.517,.223,.649,10.653,.893,0xb49f8b,5)
 }
 cornice(f,0,11.283,.41,w,rock,ivory)
}
function loggia(ctx,q,api){
 const {f}=ctx,w=q.width
 f.block(0,0,-3.707,w,10.154,.417,brick,2)
 for(const h of [0,3.421,6.776]){
  for(const s of [-1,1])f.block((w/2-.246)*s,h,-1.752,.572,3.479,4.223,brick,2)
  f.block(0,h+3.098,-1.4,w,.293,3.777,ivory)
  f.block(0,h+3.042,-1.014,.229,.08,.254,0xffe3cb,16)
  if(h>0){
   f.block(0,h-.37,.068,w,1.518,.663,brick,2)
   f.block(0,h+1.098,.089,w,.088,.734,stone)
   windowUnit(f,0,h+.39,-3.409,3.065,2.045,black,{sashes:2})
  }else{
   f.block(0,.04,-1.361,w,.031,3.111,stone,4)
   api.entry(ctx,-1.236,.094,-3.296,2,2.621,2.894,black)
  }
 }
}
export function bayFeature(ctx,q,entry,wall,atrium){
 const api={entry,wall,atrium}
 switch(q.opt.design){
  case 'law':law(ctx,q,api);break
  case 'loading':loading(ctx,q,api);break
  case 'found':hotel(ctx,q,api);break
  case 'rebel':rebel(ctx,q,api);decks(ctx,q);break
  case 'decks':parkGarage(ctx,q,api);decks(ctx,q);break
  case 'trade':trade(ctx,q,api);break
  case 'vestry':church(ctx,q);break
  case 'loggia':loggia(ctx,q,api);break
  default:return false
 }
 return true
}
export function bayCorner(ctx,q){
 const {B,f,detail:m,r,signs}=ctx,w=q.width
 const {block,panel,lathe}=f
 if(q.id===59013){
  upper(ctx,q,{levels:2,n:4,top:12.053,body:0x9e684a,shade:ivory,size:.516})
  cornice(f,0,4.115,.154,w,rock,ivory)
  return
 }
 if(q.id===59519){
  const tall=q.axis<138.8
  upper(ctx,q,{levels:tall?4:1,n:3,top:tall?19.355:7.233,body:0x9e624a,shade:0x84624a,size:.683,band:tall?0x676465:0,depth:.245})
  if(tall)for(let j=-1;j<=1;j+=2)block(j*w*.465,.014,.316,.456,19.437,.417,0x64686b)
  return
 }
 const bay=0x905746
 block(0,3.862,-.034,w,6.249,.716,bay,2)
 for(let j=-1;j<=1;j+=2){
  const x=j*w*.229
  windowUnit(f,x,5.074,.379,1.342,1.668,bay,{frame:iron,sashes:2})
  block(j*(w*.5-.177),-.131,.098,.459,4.912,.614,bay,2)
 }
 windowUnit(f,0,7.844,.412,w*.79,1.604,bay,{sashes:6,frame:black})
 if(q.name==='Bella Florist'){
  const palette=[0xd9667a,0xc93d64,0x9b264a,0xfaf1d2,0xdf8e3a]
  const rnd=dice(913)
  for(const [x,z]of [[-2.426,.897],[2.808,.948],[-1.81,-.869],[-.636,-.74],[.452,-.86],[1.381,-.682]]){
   const level=z>0?0:.724
   lathe(x,z,[[.227,level],[.295,level+.538],[.312,level+.568],[.312,level+.688],[0,level+.694]],iron,9)
   shrub(B,f,x,level+.61,z,.846,.391,0x5c7934,x,5)
   for(let i=0;i<28;i++){
    const u=x+.664*(rnd()-.5),d=z+(rnd()-.5)*.501,h=level+.797+rnd()*.544
    f.beam([x,level+.694,z],[u,h,d],.008,0x486327,4)
    const color=palette[i%5]
    f.lathe(u,d,[[.012,h-.088],[.066,h-.035],[.073,h+.034],[.015,h+.066]],color,5)
   }
  }
 }
 if(q.name==='Corner Store'){
  gilded(ctx,f,'O P E N',w*.298,2.116,.419,1.694,.521,'#ff8170')
  for(let j=0;j<7;j++){
   for(let k=0;k<4;k++){
    const a=-w*.373+.273*j,b=.993+.264*k
    m.block(a,b,-.334,.212,.235,.216,[0xde9636,0xd33724,0x4b88aa,0xf3d188,0x598144][(j+k)%5])
   }
  }
 }
}
