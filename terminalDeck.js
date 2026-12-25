import * as T from 'three'
import {areaDetail} from './publicWorks.js'
import {pathKit} from './footbridges.js'
import {batch} from './architectural.js'
import {lamp} from './spans.js'
import {recordPavement} from './ride/pavement.js'
import {passenger} from './passengers.js'
import {panelAtlas,rect,ink} from './panels.js'
import {smooth} from './waterPhysics.js'

const {min,ceil,PI}=Math
const dull=0x787772,grey=0xc8c7be,red=0xce3034,white=0xf5f5ec,black=0x232931,al=0xadada6
export function suitcase(f,x,y,z,color=0x902e38,S=1){
 const dark=0x181c23
 for(const i of [-1,1]){
  f.beam([x+i*S*.148,y+.054*S,z-.071*S],[x+i*S*.148,y+.054*S,z+.071*S],.051*S,dark,9)
  f.beam([x+i*S*.092,y+.546*S,z],[x+i*S*.092,y+1.055*S,z],.011*S,0xc4c9c9)
 }
 f.block(x,y+1.044*S,z,.212*S,.038*S,.033*S,dark)
 f.block(x,y+.083*S,z,.41*S,.523*S,.22*S,color)
 f.block(x,y+.091*S,z,.42*S,.513*S,.046*S,dark)
 f.block(x,y+.087*S,z,.369*S,.548*S,.193*S,color)
 for(let k=-2;k<=2;k++)f.block(x+k*.061*S,y+.163*S,z+.111*S,.021*S,.361*S,.018*S,color,0,1.29)
 f.block(x+.094*S,y+.534*S,z+.113*S,.077*S,.04*S,.014*S,0xe2cfaf)
}
function gate(art,id,airline){
 return art.plate(id,514,96,(c,w,h)=>{
  rect(c,0,0,w,h,'#e4e6e2')
  rect(c,3,3,w-6,h-6,'#1f2827')
  for(const x of [6,w-91]){
   rect(c,x,6,85,84,'#b8152b')
   ink(c,'B',x+42,51,72,74)
  }
  ink(c,id+'   '+airline,w/2,31,39,307)
  ink(c,airline==='American'?'✈   Gates B1 – B22':'✈   Gates B23 – B40',w/2,68,28,284)
 })
}
function board(c,w,h,top,sub){
 rect(c,0,0,w,h,'#b9b7a6')
 rect(c,3,3,w-6,h-6,'#111c24')
 rect(c,11,11,119,h-22,'#bf2630')
 ink(c,'B',71,h*.52,97,107)
 ink(c,top,155,h*.358,60,w-175,'#fafaf6','bold','left')
 ink(c,sub,157,h*.748,37,w-179,'#ffd272','bold','left')
}
function arrival(B,art,t,d,step){
 const p=t.sample(d,0,5.116)
 const f=B.frame(p.x,p.z,-p.dz,p.dx,t.y(d))
 const sign=art.plate('turn'+step,678,142,(c,w,h)=>board(c,w,h,...[
  ['Departures    ↗','Arrivals keep left'],
  ['Terminal B    ↑','American   •   United   •   Southwest'],
  ['Exit   ↑','All terminals    •    I-90']
 ][step]))
 for(const s of [-1,1]){
  f.beam([s*5.59,.21,0],[s*5.59,6.7,0],.163,0x7f8386,8)
  let x=5.59,y=6.7
  for(let i=1;i<=6;i++){
   const X=4.59+Math.cos(i*PI/12),Y=6.7+Math.sin(i*PI/12)
   f.beam([s*x,y,0],[s*X,Y,0],.156,0x828889,8)
   x=X;y=Y
  }
  f.block(s*5.59,.031,0,.52,.87,.63,dull,4)
 }
 f.beam([-4.599,7.7,0],[4.599,7.7,0],.161,0x898c8c,8)
 f.block(0,5.439,.093,8.53,1.834,.24,black)
 sign(f,0,5.465,.231,8.452,1.779)
 for(const s of [-1,1]){
  f.block(s*2.98,5.36,.762,.078,.08,1.294,dull)
  f.block(s*2.98,5.263,1.287,1.21,.119,.371,black)
  f.block(s*2.98,5.382,1.328,1.19,.011,.265,white,16)
 }
}
function slabs(scene,g,B,group,deck,art){
 const surf={},a=deck.path,{length:n}=a
 const {pos:P,beam,quad,frame}=pathKit(B,a)
 function pave(k,d,D,l,r,v){
  const p=[P(d,l,v),P(d,r,v),P(D,r,v),P(D,l,v)]
  if(k==='road')recordPavement(deck,p)
  const m=g.pavement[k]
  ;(surf[k]??=batch(T,m.mat)).poly(p,0xffffff,0,p.flatMap(([x,,z])=>[x/m.tile,z/m.tile]))
 }
 const cuts=[]
 for(const p of a.points)if(p.len){
  const c=ceil(p.len/3.36)
  for(let i=0;i<c;i++)cuts.push(p.d+p.len*i/c)
 }
 cuts.push(n)
 const w=5.268
 for(let i=1;i<cuts.length;i++){
  const d=cuts[i-1],D=cuts[i],u=(d+D)/2
  const covered=u>deck.enter-11&&u<deck.exit+18
  const h=.023+.069*(1-smooth(27,54,min(u,n-u)))
  const q=a.sample(u),rise=a.y(u)-g.height(q.x,q.z)
  if(covered){
   const shade=.86+.046*Math.sin(i*1.73)
   quad(d,D,-w,w,-w,w,.023,.023,.023,.023,0xab9e86,4,[shade*.75,shade,shade,shade*.75])
   recordPavement(deck,[P(d,-w,.023),P(d,w,.023),P(D,w,.023),P(D,-w,.023)])
   if(i%4===2)quad(d,d+.052,-w,w,-w,w,.029,.029,.029,.029,0x655c55)
  }else pave('road',d,D,-w,w,h)
  quad(d,D,-w,w,-w,w,-.346,-.346,-.346,-.346,0x77756e,5)
  if(i%3===0||covered&&i%2===0){
   for(const x of [-1.608,1.851])pave(covered?'gold':'paint',d,D,x-.069,x+.069,h+.021)
  }
  for(const s of [-1,1]){
   const l=w*s
   beam(d,D,l,l,-.376,.437,.188,al,-.376,4)
   if(rise<.22||d<36||D>n-27)continue
   const striped=s===1&&covered
   pave(s<0||covered?'gold':'paint',d,D,l*.934,l*.957,h+.024)
   if(!striped){
    beam(d,D,l,l,-.01,.317,.48,dull,-.01,4)
    beam(d,D,l,l,.302,.773,.34,0xbcb9ae,.302,4)
    beam(d,D,l,l,1.076,.055,.342,0xd7d5cb)
   }
   if(rise<3.17){
    quad(d,D,l,l,l,l,-3.71,-.368,-3.71,-.368,al,5)
   }else if(!covered)beam(d,D,l*.798,l*.798,-1.189,.858,.488,0x696766)
   if(!covered&&i%13===9&&s===1&&rise>2.61){
    const f=frame(u)
    f.block(0,.931,l,.52,.51,.52,al)
    f.beam([0,1.226,l],[0,9.19,l],.086,0x444648,9)
    f.beam([0,8.65,l],[0,9.25,l-1.1],.047,dull)
    f.beam([0,9.14,l],[0,9.25,l-1.6],.054,dull)
    f.block(0,9.15,l-1.84,.43,.173,.898,black)
    f.block(0,9.133,l-1.88,.38,.021,.798,0xfff4d2,32)
    lamp(scene,f.p(0,9.108,l-1.86),1.068,0xffe0ae,a.y(u))
   }
  }
  if(!covered&&rise>3.4&&i%9===1){
   const f=frame(u)
   f.block(0,-1.515,0,.997,.627,10.154,grey,5)
   for(const v of [0,-3.22,3.22]){
    const [x,,z]=f.p(0,0,v)
    const hit=g.nearest(x,z,s=>s.bridge!==deck)
    if(hit&&hit.d<hit.s.w+1.034)continue
    f.beam([0,-rise-.83,v],[0,-1.26,v],.621,al,11)
    break
   }
  }
 }
 for(const m of Object.values(surf))group.add(m.mesh('Passenger drop-off road'))
 arrival(B,art,a,143,1)
 arrival(B,art,a,1042,2)
 // Last overhead board before the two levels separate.
 const approach=deck.approach
 if(approach){
  const t=approach.p,p=t.at(-1),b=t[0],dx=p[0]-b[0],dz=p[1]-b[1],l=Math.hypot(dx,dz)
  const q={x:p[0]-42*dx/l,z:p[1]-42*dz/l,dx:dx/l,dz:dz/l}
  arrival(B,art,{y:()=>g.height(q.x,q.z),sample:()=>q},0,0)
 }
}

function canopy(scene,B,deck,art){
 const road=deck.path,{beam,quad,frame}=pathKit(B,road)
 const start=deck.enter-13.12,end=deck.exit+19.34
 const units=ceil((end-start)/6.37),gap=(end-start)/units
 const main=art.plate('thru',398,71,(c,w,h)=>{
  rect(c,0,0,w,h,'#202625');rect(c,5,5,65,61,'#bc2130')
  ink(c,'B',37,38,51,53);ink(c,'↑    Thru Traffic',235,37,42,286)
 })
 const pedestrian=art.plate('walk',448,65,(c,w,h)=>{
  rect(c,0,0,w,h,'#eebf26');ink(c,'CAUTION    •    CROSSWALK',224,34,34,412,'#2c211a')
 })
 const clearance=art.plate('limit',164,164,(c,w,h)=>{
  c.save();c.translate(82,82);c.rotate(PI/4)
  rect(c,-55,-55,110,110,'#d78517',7);rect(c,-51,-51,102,102,'#111516',6)
  rect(c,-47,-47,94,94,'#ffbe20',5);c.restore()
  ink(c,'11′–0″',82,84,37,99,'#231e10')
  for(const s of [-1,1])ink(c,s>0?'▼':'▲',82,85+35*s,27,33,'#232320')
 })
 const ride=art.plate('ride',262,177,(c,w,h)=>{
  rect(c,0,0,w,h,'#1e2631');rect(c,74,5,52,51,'#be2633')
  ink(c,'B',100,35,49,48);ink(c,'↓',43,49,68,52)
  ink(c,'Ride App',158,89,41,171);ink(c,'Keep Left',148,145,23,143)
 })
 for(let i=0;i<units;i++){
  const d=start+i*gap,D=d+gap,t=(d+D)/2
  const f=frame(t),left=-6.91,right=10.251
  const j=(a,b,l,r,L,R,h,k,col,t=0,lux=1)=>quad(a,b,l,r,L,R,h,k,h,k,col,t,lux)
  const parts=t>deck.enter+214&&t<deck.exit-220?4:2
  for(let k=0;k<parts;k++){
   const x=d+k*gap/parts,y=d+(k+1)*gap/parts
   // Garage slabs extend past the curb under the open side screen.
   j(x,y,left,right,left,right,4.875,4.875,0xb5afa4,4,.81)
   j(x,y,-6.9,10.412,-6.9,10.412,11.03,11.03,0x928e85,4)
   beam(x,y,7.822,7.822,-.238,.414,5.382,0xbbb9b0,-.238,5)
   if(!(t>deck.enter+233&&t<deck.exit-227)){
    beam(x,y,10.034,10.034,.182,.978,.119,black)
    beam(x,y,10.034,10.034,1.169,.064,.182,0xb4b7b9)
    j(x,y,10.17,10.17,10.17,10.17,1.12,4.761,0xbac7cb,11,.91)
   }
   for(const v of [-5.821,-3.274,-.744,1.962,4.66,7.923])beam(x,y,v,v,4.539,.34,.264,0x9c9584)
   for(let h=5;h<11;h+=2.974)beam(x,y,right,right,h,1.216,.41,0xc2bdb5,h,5)
   if(i%4===1)beam(x,y,-5.782,-5.782,.892,2.429,.312,al)
  }
  f.block(0,4.267,1.651,.51,.668,17.216,0x959084,5)
  f.block(0,.569,-5.312,5.115,.29,.111,0xc4bfb6)
  if(i%2===1){
   for(const l of [-6.143,9.591])f.beam([.315,.053,l],[.315,11.016,l],.334,0xb5b1a7,12)
   f.block(0,2.336,-6.154,.657,.984,.7,grey)
  }
  if(!(i%5)){
   f.lathe(.224,-3.876,[[.172,.035],[.155,.069],[.069,.072,0xf67632],[.046,.651,white],[.046,.727,0xf67632],[.038,.863]],black,8)
  }
  for(const l of [-2.34,3.437,8.046]){
   f.block(-1.523,4.625,l,1.121,.206,.317,0x555552)
   f.block(-1.523,4.609,l,.924,.032,.285,0xffefaa,32)
   if(i%2===1&&l>0)lamp(scene,f.p(-1.52,4.569,l),.82,0xffe0a1,road.y(t))
  }
  if(i%6===3||!i){
   const q=road.sample(t,0,2.419),front=B.frame(q.x,q.z,-q.dz,q.dx,road.y(t))
   const spot=deck.doors.some(p=>p.d>=t&&p.d<t+21)
   ;(spot?pedestrian:main)(front,-.132,4.285,.272,3.176,.515)
  }
 }
 const q=road.sample(start,0,4.03),f=B.frame(q.x,q.z,-q.dz,q.dx,road.y(start))
 f.block(0,4.081,1.891,17.514,.868,3.916,dull,4)
 f.block(0,4.998,2.927,17.969,5.96,.34,0x383635)
 for(let k=0;k<3;k++){
  f.block(0,4.86+2.968*k,3.799,18.18,1.216,.481,0xc5c2b8,5)
  f.block(0,4.676+2.968*k,3.691,18.1,.252,.338,0x878376)
  for(let j=-1;j<4;j++){
   f.block(j*4.26,6.016+2.968*k,3.79,.052,.249,.08,0x5a5a57)
  }
  f.block(0,6.251+2.968*k,3.815,18.214,.05,.069,grey)
 }
 for(const x of [-6.223,6.219])f.beam([x,.026,3.282],[x,11.15,3.282],.344,al,14)
 clearance(f,0,4.891,4.086,1.08,1.06)
 ride(f,-3.479,4.917,4.077,1.467,1.038)
 pedestrian(f,3.477,5.263,4.081,2.623,.411)
}

function lobby(scene,B,deck,art){
 const {frame,quad}=pathKit(B,deck.path)
 const trolley=art.plate('trolley',164,154,(c,w,h)=>{
  rect(c,0,0,w,h,'#233451')
  ink(c,'Baggage',82,35,31,142)
  ink(c,'Carts',82,80,36,137);ink(c,'→',82,122,48,105,'#ffc341')
 })
 for(const [i,p] of deck.doors.entries()){
  const {d,number,airline}=p,at=frame(d,9.248,-1)
  const name=gate(art,number,airline)
  for(const k of [-1,1]){
   at.block(k*3.82,.191,-.411,1.292,4.348,1.136,grey,5)
   at.block(k*3.82,.19,.158,1.311,.948,.11,0x707274,6)
   at.block(k*3.78,3.742,.266,.72,.239,.13,0xdac390,16)
  }
  at.block(0,.198,-.15,6.622,4.245,.302,al,6)
  at.block(0,3.252,.293,6.408,1.067,.296,black)
  name(at,0,3.284,.45,6.272,.981)
  for(let j=-2;j<=2;j++){
   at.panel(j*1.258,.251,.094,1.198,2.925,0xb2c0c4,11)
   at.panel(j*1.258,1.373,.116,1.205,.094,0xd7d8c5)
   at.panel(j*1.258,.275,.124,1.195,.081,dull)
   at.block(j*1.258-.556,.237,.126,.056,2.858,.089,al)
   if(j&&i%3===0)at.panel(j*1.258,1.723,.171,.302,.392,white)
  }
  for(let k=-2;k<=2;k++){
   at.lathe(k*1.971,3.39,[[.143,.169],[.148,.275],[.144,.925],[.137,.984,0xe8c937],[.133,1.027],[.12,1.069],[0,1.075]],al,10)
  }
  if(i%2===1){
   const f=frame(d+10.224)
   f.block(0,.179,6.843,.61,1.243,.51,0x16305a)
   trolley(f,0,.464,7.12,.551,.412)
   for(let k=0;k<3;k++){
    const a=.931+k*.431
    f.block(a,.28,7.06,.385,.069,.889,al)
    for(const s of [-1,1]){
     f.beam([a+s*.147,.29,6.86],[a+s*.147,1.022,6.677],.021,al)
     f.beam([a+s*.147,.257,6.896],[a+s*.147,.257,6.795],.071,black,7)
    }
    f.beam([a-.19,1.022,6.677],[a+.19,1.022,6.677],.029,black)
   }
  }
  const f=frame(d+4.102)
  if(i%2===0){
   quad(d-2.46,d+2.46,-5.037,5.087,-5.037,5.087,.052,.052,.052,.052,0x985644,2)
   for(const v of [-1,1])f.block(-4.102+v*2.45,.056,0,.167,.031,10.09,0xf6e3af)
  }
  for(let j=0;j<3;j++)f.block(1+j*4,.067,3.53,.096,.019,2.984,0xdab235)
  lamp(scene,at.p(0,3.126,1.198),.82,0xffdfaf,deck.path.y(d))
  const k=i%2?-1:1
  const size=.931+(i*5%9)*.014
  passenger(B,f,k*1.3,.179+.876*size,6.536,i+523,{size,standing:true,turn:k*.722,pack:i%3!==2,pose:['phone','','cup'][i%3]})
  suitcase(f,k*1.3+.458,.176,6.428,[0x343444,red,0x375765,0xb6934d][i%4],i%3?.861:1.02)
  if(i%4===1)passenger(B,f,-.506,1.022,6.62,435+i,{size:.963,standing:true,pose:'phone',turn:1.453})
 }
}

export function terminalUpper(scene,g,mat){
 if(!g.departures)return
 const deck=g.departures,group=new T.Group(),B=batch(T,mat),art=panelAtlas(2048,{brightness:1.09})
 slabs(scene,g,B,group,deck,art)
 canopy(scene,B,deck,art)
 lobby(scene,B,deck,art)
 group.add(B.mesh('Logan · upper deck and garage'))
 art.finish(group,'Airlines and garage directions')
 areaDetail(scene,'Terminal B · departures',4540,-1130,1041,group)
}
