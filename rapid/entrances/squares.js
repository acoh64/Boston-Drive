// Add station details to the existing civic landmarks. The Green and Red
// Line entrances opposite Park Street Church are the same two structures.
import {ink as lettering,rect} from '../../panels.js'
import {annex} from './layout.js'
import {frame,metal,bright,ink,red,stone,led,frost,sides,
 bench,doors,descent,lift,quad,glassBlock} from './kit.js'
import {diagram,countdown,word,roundel,fascia,totem} from './wayfinding.js'

const {PI,sin,cos}=Math
// A geographic key to the bus connections and community path at Davis.
// The line diagram beside it marks the current station in yellow.
function pathMap(K){
 return K.art.plate('Davis map',272,162,(c,w,h)=>{
  rect(c,0,0,w,h,'#f3ecdb')
  const line=(points,width,color)=>{
   c.beginPath()
   for(const [x,y] of points)c.lineTo(x,y)
   c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  c.lineJoin='round'
  for(const [x,y,w,h] of [[86,47,56,32],[158,83,46,19],[24,54,43,26],[161,36,19,29]])
   rect(c,x,y,w,h,'#d6cfbd',4)
  for(const row of [[[1,43],[106,86],[267,123]],[[93,160],[110,83],[166,13]],
    [[106,86],[264,64]],[[106,86],[25,116]],[[106,86],[260,158]],[[5,87],[239,39]]])
   line(row,6,'#b4ad9f')
  line([[0,29],[77,60],[134,54],[193,57],[230,40],[267,33]],5,'#477957')
  line([[0,33],[76,68],[145,81],[270,136]],4,'#bc1f33')
  for(const [x,y] of [[77,67],[146,81]]){
   rect(c,x-6,y-6,12,12,'#090c14',3);rect(c,x-4,y-4,8,8,'#f8f6e9',3)
  }
  rect(c,0,0,w,22,'#132022')
  lettering(c,'Davis Square',9,12,15,122,'#fcf8eb','bold','left')
  lettering(c,'Community Path',w-9,12,11,115,'#8ad895','bold','right')
  for(const [s,x,y,b] of [['Holland St',40,83,57],['College Ave',117,36,59],
    ['Busway',182,53,48],['Elm St',148,119,45],['Davis',110,71,46],['Highland Ave',225,83,72]])
   lettering(c,s,x,y,12,b,'#131d22')
 })
}
export function davis(K,E){
 const map=pathMap(K)
 for(const p of [E.busway,E.holland]){
  const east=p===E.busway
  const at=(x,z=0)=>K.plane(p,x,z,0,K.level(p,x,z))
  const f=at(0)
  // Fit a metal rim and illuminated faces to the existing flat sign.
  const x=east?3.863:-12.092,z=east?2.582:2.541
  roundel(K,p,x,3.519,z,1.182,PI/2,false)
  K.post(p,x,z,.096)
  // Route cases fasten to existing brick walls, clear of the bench.
  const mid=east?-6.642:-11.829,g=at(mid)
  g.block(0,.866,-.353,3.74,1.676,.118,frame)
  g.block(0,2.528,-.325,3.827,.057,.184,metal)
  word(K,g,0,2.283,-.266,3.684,.235,'DAVIS     •     RED LINE','#b7182b')
  diagram(K,g,-1.331,.954,-.18,.844)
  map(g,.497,.973,-.278,2.471,1.255)
  // The two arrivals are legible at the doors on each side of the square.
  countdown(K,f,2.716,2.49,.073,1.979)
  f.block(0,2.486,-.012,3.169,.398,.119,ink)
  word(K,f,0,2.502,.054,1.367,.358,'Davis')
  word(K,f,-2.638,2.534,-.02,2.04,.214,east?'COLLEGE AVE':'HOLLAND ST')
  for(const x of [-4.17,4.17]){
   const m=at(x)
   m.block(0,.026,.226,.594,.257,.469,0x7b7b70,4)
   m.block(0,2.693,.419,.433,.147,.102,metal)
   m.panel(0,2.703,.483,.375,.111,led,16)
   m.block(0,1.121,.427,.192,.318,.106,frame)
   m.panel(0,1.156,.488,.149,.208,0xebbd4d)
  }
  for(let i=-2;i<=2;i++){
   const x=i*1.916
   const a=at(x,.538)
   a.block(0,3.154,0,1.654,.052,.139,frame)
   a.panel(0,3.16,.073,1.601,.036,led,16)
  }
  K.light(p,0,2.835,.263)
 }
 // Across the College Avenue busway the concrete band continues along
 // the blank end of the structure above a row of clerestory windows.
 const p=E.busway
 for(const s of sides){
  const x=s*8.961-.703
  for(let i=0;i<6;i++){
   const z=-2.195-2.972*i
   const f=K.plane(p,x,z,-s*PI/2,K.level(p,x,z))
   f.block(0,3.153,0,2.986,1.163,.61,0xb0aa9d,6)
   f.block(0,4.305,0,3.002,.094,.731,0x716961)
   f.block(0,2.113,.035,2.63,.936,.134,frame)
   for(const k of sides)f.panel(k*.633,2.187,.109,1.226,.777,0xa6cdd9,11)
   f.block(1.412,-.17,.049,.224,3.351,.287,0x9c5941,2)
  }
 }
 const r=K.plane(p,-.701,-18.695,PI,K.level(p,0,-18.7))
 r.block(0,3.188,0,18.497,1.158,.571,0xb3ac9e,6)
 r.block(0,4.334,0,18.618,.093,.674,0x756f69)
 for(const x of [-6.51,6.51])r.block(x,.457,.096,2.513,2.299,.138,metal,7)
 word(K,r,0,2.213,.164,4.123,.563,'DAVIS • RED LINE','#b91f2d')
}

const copper=0x64887c,patina=0x334943,brick=0xaa5744
function churchStairs(K,p,brattle=false){
 const {w,d}=p,a=w/2
 const {b,t}=K.pair(p)
 const eave=2.991
 descent(K,p,{wall:0xcfbda3,split:brattle,sign:brattle?'Buses and trains':'Red Line'})
 b.block(0,-.279,-d+.153,w,eave+.28,.342,brick,2)
 for(const s of sides){
  const u=s*(a-.134),m=K.plane(p,u,-d/2,-s*PI/2)
  b.block(u,-.322,-d/2,.298,1.416,d,brick,2)
  b.block(u,1.094,-d/2,.342,.128,d,stone,4)
  b.block(u,1.194,-d/2,.247,.096,d,patina)
  b.block(u,2.789,-d/2,.292,.248,d,patina)
  for(const z of [-.193,-d+.234]){
   b.block(u,.041,z,.311,2.849,.416,brick,2)
   t.block(u,2.633,z,.347,.146,.471,stone,4)
  }
  K.plane(p,u,-d/2,-s*PI/2,K.level(p),K.G).panel(0,1.217,0,d-.413,1.625,frost)
  for(let j=0;j<=6;j++){
   const X=(d-.754)*(j/6-.5)
   m.block(X,1.226,0,.073,1.654,.109,patina)
   if(j===6)continue
   m.block(X+(d-.754)/12,2.401,0,(d-.754)/6,.041,.071,metal)
  }
  m.block(0,.143,.16,d-.009,.101,.026,0xbb8066,2)
  for(const z of [-1.18,-d*.5,-d+1.27]){
   t.block(u*.731,2.721,z,.087,.074,1.816,metal)
   t.block(u*.731,2.648,z,.081,.082,1.693,led,16)
  }
 }
 // A shallow copper vault is folded over steel purlins.
 const arch=(j,z,dy=0)=>[(a+.116)*cos(PI*j/12),eave+dy+.421*sin(PI*j/12),z]
 for(let j=0;j<12;j++){
  const point=(k,z)=>arch(j+k,z)
  quad(K.B,b,[point(0,.229),point(1,.229),point(1,-d-.11),point(0,-d-.11)],j%2?copper:0x6a8e86)
  for(const z of [.23,-d-.11])quad(K.B,b,[point(0,z),point(1,z),[0,eave-.015,z]],patina)
  for(const z of [.241,-d-.116])t.beam(point(0,z),point(1,z),.036,bright,5)
  if(j%2===0)t.beam(arch(j,.21,.018),arch(j,-d-.132,.018),.031,patina,5)
 }
 b.block(0,2.351,-.083,w+.133,.654,.351,patina)
 fascia(K,t,0,2.416,.185,w-.057,.524,0,brattle?'BUSES AND TRAINS':'RED LINE  •  ALL TRAINS')
 const rear=K.plane(p,0,-d,PI)
 rear.block(0,.48,.061,w-.514,1.746,.116,metal,7)
 rear.block(0,2.363,0,w,.643,.273,ink)
 word(K,rear,0,2.421,.159,w-.256,.413,'HARVARD')
 K.light(p,0,2.386,-.267,.332)
}
function harvardLobby(K,p){
 const f=K.plane(p)
 for(const x of [-2.16,2.16]){
  f.block(x,.186,-4.28,1.382,2.154,.195,0x7f8577,5)
  f.block(x,1.883,-4.175,1.382,.112,.045,red)
  f.block(x,2.116,-4.166,1.351,.047,.087,led,16)
 }
 // Keep the opening behind the existing pair of inclined handrails.
 for(const s of sides){
  const k=s*1.918
  f.panel(k,.862,-4.134,.676,.662,0x20303b)
  f.panel(k,1.257,-4.117,.521,.197,0x89bbb9,32)
  for(let i=0;i<3;i++)f.panel(k,1.099-.064*i,-4.117,.48-.045*i,.027,bright)
  for(const x of [1.324,2.581]){
   f.block(s*x,.413,-.286,.134,.526,.174,0xa99576)
   f.block(s*x,.592,-.159,.127,.104,.081,x<2?0x7dea70:0xf16a44,16)
  }
  f.block(s*3.093,.112,-.024,.384,.38,.286,stone,4)
  const m=K.plane(p,s*3.27,-4.399,-s*PI/2)
  m.block(0,.201,0,8.62,.121,.191,0x9e7c61,4)
  m.block(0,2.194,.028,8.711,.215,.178,0x668f88)
  for(let i=-3;i<=3;i++){
   m.block(i*1.162,.734,.021,1.057,1.199,.156,patina)
   m.panel(i*1.162,.796,.111,.965,1.071,0x86b0ae,11)
   m.panel(i*1.162,1.448,.112,.991,.043,bright)
  }
 }
 word(K,f,0,1.523,-4.146,2.774,.345,'↓ Trains   •   Buses →')
 f.block(0,2.278,-.185,5.879,.061,.263,frame)
 f.panel(0,2.289,-.043,5.622,.043,led,16)
 K.light(p,0,2.016,-.481,.462)
 totem(K,p,-4.134,.278,-.192)
}
export function harvard(K,E){
 harvardLobby(K,E.square)
 for(const p of [E.church,E.yard,E.brattle])churchStairs(K,p,p===E.brattle)
 totem(K,E.church,2.836,.359,.182,0,true)
 roundel(K,E.yard,-1.214,3.765,-.048,.98,.144,false)
 K.plane(E.yard).block(-1.214,2.916,-.048,.078,.508,.076,frame)
 const c=annex.harsq.lift
 lift(K,c,{tone:patina,roof:copper,name:'Harvard  •  Elevator'})
 roundel(K,c,0,4.256,.07,.961,0,false)
 K.plane(c).block(0,3.554,.07,.135,.366,.105,patina)
 bench(K,E.church,5.32,-.523,2.35,-.417)
}
export function central(K,E){
 // Keep the flower boxes, bike racks and existing direction signs clear.
 totem(K,E.ibmass,1.698,.473,.211,1)
 totem(K,E.obmass,-1.94,.056,-.216,-1)
}

// The entrance near Boylston is a separate marble-lined flight.
function common(K,p){
 const {w,d}=p,a=w/2
 const {b,t}=K.pair(p)
 descent(K,p,{split:true,wall:0xd5cbb9,sign:'Green Line  •  Red Line'})
 b.block(0,-.738,-d+.244,w,4.647,.489,stone,4)
 b.block(0,3.629,-d/2,w+.22,.343,d+.213,stone,4)
 b.block(0,3.955,-d/2,w+.45,.127,d+.461,0x756450)
 b.block(0,4.078,-d/2,w+.32,.081,d+.352,copper)
 b.block(0,2.448,-.053,w,1.185,.375,stone,4)
 for(const s of sides){
  const x=s*(a-.291)
  b.block(x,-.794,-d/2,.586,1.848,d,0x95887d,4)
  b.block(x,1.046,-d/2,.664,.164,d,stone,4)
  const side=K.plane(p,x,-d/2,-s*PI/2)
  side.block(0,1.191,0,d,2.503,.252,patina)
  for(let i=0;i<6;i++){
   const x=(i-2.5)*(d-.664)/6
   side.block(x,1.451,.176,1.506,1.912,.121,metal)
   side.panel(x,1.523,.251,1.354,1.76,0xa2c3be,11)
   side.panel(x,1.523,.269,.049,1.76,patina)
   side.panel(x,2.838,.271,1.399,.057,patina)
  }
  for(let j=0;j<=6;j++){
   const x=(j-3)*(d-.664)/6
   side.block(x,1.152,0,j%2===0?.571:.091,2.545,.555,stone,4)
  }
  for(const y of [.535,1.118,2.237,3.364])t.block(x,y,-.281,.625,.072,.631,0xb2a698,4)
  t.block(x,.061,-.313,.603,3.628,.641,stone,4)
  t.block(s*1.213,3.556,-d/2,.193,.096,d-.281,led,16)
 }
 const corners=[[-a,.12],[a,.12],[a,-d-.12],[-a,-d-.12]]
 for(let k=0;k<4;k++){
  const [x,z]=corners[k],[u,v]=corners[(k+1)%4]
  const pt=(f,y,r)=>[(x+f*(u-x))*r,y,(z+f*(v-z)+d/2)*r-d/2]
  quad(K.B,b,[pt(0,4.138,1),pt(1,4.138,1),pt(1,4.689,.62),pt(0,4.689,.62)],copper)
  for(let j=0;j<6;j++)t.beam(pt(j/6,4.138,1),pt(j/6,4.694,.62),.029,patina,4)
 }
 b.block(0,4.667,-d/2,w*.633,.08,(d+.249)*.621,patina)
 doors(K,p,0,-.33,w-1.343,3)
 fascia(K,t,0,2.51,.218,w-1.162,.764)
 word(K,t,0,3.366,.156,w-1.46,.173,'BOSTON COMMON')
 roundel(K,p,3.356,3.582,.297,1.147)
 bench(K,p,-3.414,-3.591,2.486,PI/2)
 K.light(p,0,2.615,-.441)
}
function winter(K,p){
 const {w,d}=p,a=w/2
 const {b,t}=K.pair(p)
 descent(K,p,{wall:0xd6d0c1,sign:'Park Street'})
 const z=-d/2
 b.block(0,-.64,-d+.16,w,3.523,.276,0x837972,4)
 b.block(0,2.754,z,w+.296,.321,d+.412,metal)
 b.block(0,3.063,z,w+.356,.115,d+.541,frame)
 for(const s of sides){
  const x=s*(a-.084)
  b.block(x,-.629,z,.225,1.354,d,0x7f766e,4)
  b.block(x,.722,z,.241,2.154,d,metal)
  const m=K.plane(p,x,z,-s*PI/2)
  glassBlock(K,m,0,.736,.133,d-.291,2.013)
  for(let j=0;j<=4;j++)m.block((d-.151)*(j/4-.5),.679,.034,.089,2.103,.247,metal)
  for(const k of [0,PI/2,-PI/2]){
   const face=K.plane(p,x,-.121,k)
   glassBlock(K,face,0,.176,.172,.301,2.308)
  }
  t.block(x,.025,-.121,.326,2.572,.328,metal)
  t.block(x,2.482,-.086,.371,.091,.427,bright)
  t.block(s*.559,2.676,z,.072,.071,d-.161,led,16)
 }
 fascia(K,t,0,2.481,.291,w+.081,.516)
 roundel(K,p,-1.763,3.334,.188,.927,-.218)
 K.light(p,0,2.228,-.315,.318)
}
function commonLift(K,p){
 lift(K,p,{tone:patina,roof:patina,name:'Park St  •  Elevator',h:4.553})
 const f=K.plane(p)
 f.block(0,3.324,.075,p.w-.171,1.002,.071,metal)
 glassBlock(K,f,0,3.363,.126,p.w-.214,.911)
 roundel(K,p,0,3.79,.237,.964,0,false)
}
export function park(K,E){
 // Existing Park Street roofs, T globes, lamps and stairs belong to
 // streets/green/pavilions.js. Place a directory on the opposite jamb.
 totem(K,E.tremonte,3.679,.046,.213)
 totem(K,E.tremontw,-4.456,.155,-.242)
 commonLift(K,E.elevatoreb)
 commonLift(K,E.elevatorwb)
 common(K,E.west)
 winter(K,E.winter)
}
