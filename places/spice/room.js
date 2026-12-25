import {serviceRail} from './display.js'
import {ink,rect} from '../../panels.js'
import {panorama} from './river.js'
import {specials} from './chalk.js'

const {PI,cos,sin}=Math
const cream=0xffefc2,white=0xf5efdf,wood=0x572b21,bar=0x332622,iron=0x27252a,steel=0xb1aca8

function walls(K){
 const {B,f}=K
 f.block(-.054,-.078,-9.105,6.39,.079,17.68,0xc1ac99,4)
 f.block(-.008,.002,-1.508,1.152,.012,.926,0x3b3631,11)
 f.block(-.002,.014,-1.49,1.119,.003,.865,0x51473d,10)
 for(const s of [-1,1]){
  const wall=s<0?-3.248:3.132
  f.block(wall+s*.055,.001,-9.128,.11,2.797,18.25,cream)
  const face=B.frame(wall,0,0,s),w=17.95
  face.block(-9.04*s,.014,.024,w,.98,.048,0x533126,1)
  face.block(-9.04*s,.159,.052,w,.709,.041,0x664232,2)
  face.block(-9.04*s,.001,.051,w,.101,.074,0x291910)
  for(const y of [.128,.88,.957])face.block(-9.04*s,y,.063,w,.063,.057,wood,1)
  for(let i=0;i<22;i++)face.block(-s*(.29+i*.812),.145,.081,.058,.754,.043,wood,2)
  for(let i=0;i<5;i++)face.block(-9.04*s,2.531+.043*i,.036+.013*i,w,.041,.056+.015*i,i%2===0?white:0xf5e7ce)
 }
 panorama(K)
 // West wall screen, diamond paper blessing and exit beyond the last row.
 const wall=B.frame(-3.241,0,0,-1)
 wall.block(10.026,1.364,.097,1.783,1.019,.127,iron)
 wall.block(10.026,1.39,.163,1.732,.971,.02,0x161a1d,16)
 wall.block(10.771,1.373,.165,.019,.007,.003,0xda2528,8)
 K.art.plate('Paper cutting',235,235,c=>{
  c.translate(117,117);c.rotate(PI/4)
  rect(c,-78,-78,156,156,'#971518');rect(c,-72,-72,144,144,'#e9b051');rect(c,-69,-69,138,138,'#b01d19')
  for(const x of [-52,52])for(const y of [-52,52]){
   rect(c,x-13,y-13,26,26,'#e9b051');rect(c,x-10,y-10,20,20,'#b01d19')
   rect(c,x-5,y-5,10,10,'#e9b051')
  }
  c.rotate(-PI/4);ink(c,'福',0,4,96,96,'#fdd169','bold 99px STKaiti,serif')
 })(wall,12.72,1.59,.016,.539,.542)
 wall.block(15.214,.016,.023,1.123,2.133,.054,bar)
 wall.block(15.216,.058,.057,.993,2.021,.027,0x464442,2)
 wall.block(15.222,.866,.081,.956,.076,.072,steel,15)
 wall.block(15.219,2.292,.11,.431,.202,.227,white)
 K.art.plate('Emergency exit',169,73,c=>ink(c,'EXIT',86,40,59,151,'#fa231e'))(wall,15.217,2.296,.228,.381,.185)
 // Dark service sideboard, glazed bottles, kitchen hatch with order checks.
 f.block(-.031,-.101,-17.924,6.554,2.951,.157,cream)
 f.block(.732,.071,-17.777,4.692,2.447,.239,bar,1)
 f.panel(.762,1.122,-17.641,4.463,1.268,0x160e0c)
 for(const x of [-1.526,.006,1.547,2.982])f.block(x,.103,-17.518,.064,2.401,.378,0x3b2b24,2)
 for(const y of [1.087,1.616,2.105,2.433])f.block(.74,y,-17.461,4.647,.065,.367,0x402119,1)
 for(const y of [1.68,2.17])for(let i=0;i<27;i++){
  const x=-1.385+.158*i
  if(i%7===1||i===9||i===18)continue
  f.lathe(x,-17.451,[[.047,y],[.049,y+.13],[.021,y+.162],[.021,y+.213],[0,y+.215,white]],
   [0x8a281a,0x3f4a26,0x61401a,0xecdbca][i%4],8,16)
  f.lathe(x,-17.451,[[.05,y+.028],[.05,y+.106]],i%3?0xffefd1:0xb37635,8)
 }
 f.block(.748,0,-17.526,4.688,1.132,.583,0x41251c,1)
 f.block(.748,1.109,-17.496,4.738,.061,.739,0x655043,14)
 f.block(-2.392,.018,-17.834,1.302,2.11,.101,bar)
 for(const s of [-1,1]){
  f.block(-2.389+.298*s,.017,-17.767,.59,2.017,.04,0x60402f,2)
  f.block(-2.389+.296*s,1.432,-17.733,.25,.378,.021,blackGlass)
 }
}
const blackGlass=0x231918
function roof(K){
 const {f,lamp}=K,H=2.762
 f.block(-.021,H,-9.007,6.421,.069,17.859,0xfffdf8,0,1.643)
 for(let j=-5;j<=5;j++)f.block(.608*j,H-.027,-9.251,.016,.029,17.391,0xd5d1c6)
 for(let j=0;j<29;j++)f.block(-.038,H-.03,-.714-j*.611,6.364,.031,.017,0xd5d1c6)
 for(const [j,x]of [-2.127,-.288,1.512].entries()){
  for(let i=0;i<9;i++){
   const d=1.037+1.833*i
   if(j===0&&i===2)continue
   f.lathe(x,-d,[[.099,H],[.098,H-.019],[.079,H-.02,white],[.073,H-.01],[0,H-.009,0xfff2cf,9]],0xcfc9bd,16)
   if(i%2===0||j===2&&i%3===0)lamp(x,2.631,d,j===0?.811:1.113)
  }
 }
 for(const d of [4.679,12.031,16.907]){
  f.block(.311,2.733,-d,.599,.032,.598,0xbdb7ab)
  for(let i=0;i<6;i++){
   const w=.512-i*.076
   f.block(.311,2.711,-d,w,.061-i*.004,w,0xe2dace)
   for(const s of [-1,1]){
    f.block(.311+s*w/2,2.701-i*.004,-d,.016,.013,w,0x8f8879)
    f.block(.311,2.701-i*.004,-d+s*w/2,w,.013,.016,0x8f8879)
   }
  }
  f.lathe(-.881,-d,[[.091,H],[.089,H-.046],[.055,H-.092],[0,H-.091]],0xd3cab1,14)
 }
 for(const d of [3.731,7.171,10.312,13.598])lamp(2.913,1.147,d,.251)
 f.block(-.081,2.542,-16.648,6.395,.246,.174,0xf5e8cb)
 lamp(.471,2.353,17.081,.658)
}
function plant(K,x,d,size,col=0xe5d8af){
 const {f,B}=K,p=f.p,z=-d
 f.lathe(x,z,[[.144,.017],[.184,.305],[.202,.309],[.218,.365],[.201,.372],[.181,.331],[0,.331,0x32211c]],col,21,16)
 for(let j=0;j<4;j++){
  const a=x+.083*sin(j*1.71),Z=z+.085*cos(j*1.71),h=size*(.709+.13*j)
  f.beam([a,.316,Z],[a+.045,.307+h,Z-.091],.014,0x807c38)
  for(let k=0;k<14;k++){
   const b=k*2.4+j,v=cos(b),u=sin(b),s=k/13,y=.302+h*(.291+.7*s)
   const D=Z-.059*s,A=a+.024*s,t=.319-.138*s
   const leaf=(l,w,Y)=>p(A+l*v-u*w,y+Y,D+l*u+w*v)
   const c=[0x49601d,0x447033,0x617d42,0x638228,0x79952f][(k+j)%5]
   for(const n of [-1,1]){
    B.poly([leaf(0,0,0),leaf(.057,.032*n,.063),leaf(t*.63,.036*n,.083),leaf(t*.61,0,.104)],c,0,null,n>0?.96:.76)
    B.poly([leaf(t*.61,0,.104),leaf(t*.63,n*.036,.083),leaf(t,0,.016*cos(b))],c)
   }
  }
 }
 K.shadow(x,d,.346,.346)
}
export function diningRoom(K){
 walls(K);roof(K)
 plant(K,2.623,.744,1.283)
 plant(K,-2.698,.712,.974)
 plant(K,-2.871,2.523,1.516,0xb14d30)
}

function supplies(K){
 const {f}=K
 for(let j=0;j<8;j++){
  const h=1.416+.019*j
  f.lathe(-1.465,-6.991,[[.074,h],[.122,h+.073],[.157,h+.099],[.165,h+.104],[.165,h+.11],[.157,h+.11],
   [.151,h+.098],[.119,h+.075],[.069,h+.011],[0,h+.01]],0xd6d3c6,23,3)
 }
 f.lathe(-1.441,-7.461,[[.054,1.423],[.057,1.525],[.049,1.526],[.036,1.502],[0,1.502]],white,13,4)
 for(let j=0;j<8;j++){
  const x=-1.444+.023*sin(j*9.739),z=-7.454+.029*cos(j*6.91)
  f.beam([x,1.484,z],[x+.033*sin(j*4.23),1.614+.019*sin(j),z+.036*cos(j*7.11)],.006,j%3===1?0xf17f21:0x9f1918,6)
 }
}
function register(K,face){
 const {f,art}=K
 f.block(-1.45,.92,-3.602,.381,.101,.373,iron)
 f.block(-1.503,1.014,-3.591,.064,.224,.082,iron,15)
 f.block(-1.47,1.143,-3.594,.049,.309,.434,iron)
 f.block(-1.53,1.181,-3.597,.094,.16,.316,0x393934,15)
 face.panel(3.59,1.164,1.806,.388,.261,0xeae7c9,8)
 art.plate('Receipt monitor',257,163,c=>{
  rect(c,0,0,257,163,'#eee8df')
  rect(c,0,0,257,38,'#8e231e')
  ink(c,'5 SPICES HOUSE',128,21,25,212,'#fff6e9','bold 25px Georgia')
  ink(c,'CENTRAL SQUARE',128,86,16,164,'#5f352d');ink(c,'Please pay here',128,116,18,211,'#483e32')
 })(face,3.59,1.166,1.81,.384,.257)
 f.block(-1.444,.937,-3.207,.223,.131,.142,0x393637)
 f.block(-1.446,1.064,-3.21,.009,.131,.079,white)
 f.block(-1.149,.938,-3.508,.095,.048,.144,iron)
 f.block(-1.149,.982,-3.508,.083,.009,.101,0xb4d3d9,8)
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)f.block(-1.136+.013*i,.991,-3.536+.028*j,.009,.002,.02,j===2?0x48b268:0x171718)
 const menu=art.plate('Takeout pile',182,249,(c,w,h)=>{
  rect(c,0,0,w,h,'#f7ecd7');ink(c,'5 SPICES HOUSE',91,27,26,169,'#732419','bold 26px Georgia')
  ink(c,'午   餐   特   价',91,56,19,136,'#b03313')
  for(let j=0;j<14;j++){
   rect(c,11,84+j*11,j%4?111:93,j%4?2:4,'#746243');rect(c,146,84+j*11,21,3,'#83291b')
  }
 })
 f.block(-1.163,.936,-3.926,.294,.041,.202,white)
 menu.face([f.p(-1.016,.979,-3.819),f.p(-1.016,.979,-4.026),f.p(-1.31,.979,-4.026),f.p(-1.31,.979,-3.819)])
}
export function counter(K){
 const {B,G,f,art,lamp,shadow}=K,wall=B.frame(-3.239,0,0,-1),window=G.frame(-3.239,0,0,-1)
 const board=(x,y,z,w,h)=>{
  wall.block(x,y,z,w,h,.107,iron,1)
  for(let i=0;i<3;i++){
   const W=w-.022*i,H=h-.023*i,D=z+.062+.0136*i
   for(const s of [-1,1]){
    wall.block(x+s*(W*.5-.011),y+.014*i,D,.021,H,.021,i===1?0x64555a:0x2c2428)
    wall.block(x,y+h/2+s*H/2,D,W,.021,.026,i===1?0x64555a:0x2c2428)
   }
  }
 }
 board(5.508,1.331,.074,2.124,1.108)
 art.plate('Rabbit with ladle',918,451,specials)(wall,5.508,1.371,.131,2.039,1.032)
 // Return rail, till and stainless dry-pot counter.
 f.block(-1.387,.005,-5.64,.739,.889,5.082,0x352c29,2)
 f.block(-2.384,.007,-3.309,1.366,.885,.451,wood,2)
 f.block(-2.287,.885,-3.293,1.506,.047,.599,0xcac6b6,14)
 wall.block(5.634,.036,2.217,5.108,.078,.057,0x221e1c)
 for(let j=0;j<9;j++){
  const x=3.377+.557*j
  wall.block(x,.142,2.227,.47,.632,.037,0x453834,2)
  wall.block(x,.164,2.247,.422,.58,.014,0x382c27,2)
 }
 f.block(-1.381,.861,-5.641,.853,.076,5.24,0xc3b997,14)
 serviceRail(K)
 for(const d of [4.731,6.915])lamp(-1.509,1.36,d,.237)
 lamp(-2.89,2.382,5.371,.338)
 supplies(K);register(K,wall)
 shadow(-1.37,5.663,.723,5.019,.85,.236)
 shadow(-2.351,3.3,1.936,.51,.82)
 // Tickets above the pass, a stack of china and take-out bags.
 wall.block(7.467,1.086,.041,1.495,1.102,.083,bar)
 wall.panel(7.467,1.158,.085,1.364,.939,0x342a20,3)
 wall.block(7.467,1.114,.169,1.417,.051,.37,steel,3)
 wall.block(7.462,2.056,.141,1.417,.026,.161,0xffce88,9)
 for(let j=0;j<6;j++){
  wall.block(6.991+j*.184,1.847+.047*sin(j),.14,.118,.24-.047*sin(j),.014,white)
  for(let i=0;i<11;i++)wall.panel(6.985+j*.184,1.916+.011*i,.149,.077+.021*sin(i),.003,bar)
 }
 for(let j=0;j<8;j++)f.lathe(-2.991,-7.744,[[.072,1.161+.019*j],[.111,1.211+.019*j],[0,1.21+.019*j]],white,15,16)
 for(let j=0;j<3;j++){
  const x=-2.764+j*.31
  f.block(x,.935,-3.341,.301,.32,.214,0xc2955d,10)
  f.block(x,1.217,-3.342,.293,.084,.178,0xbf915c,10)
  f.block(x,1.296,-3.344,.293,.012,.167,0x4a2c22)
  for(const z of [-3.418,-3.266]){
   f.beam([x-.057,1.295,z],[x-.046,1.41,z],.006,0xad824b)
   f.beam([x-.046,1.41,z],[x+.046,1.41,z],.006,0xad824b)
   f.beam([x+.046,1.41,z],[x+.057,1.295,z],.006,0xad824b)
  }
  f.block(x,1.103,-3.228,.116,.146,.009,white)
  for(let i=0;i<9;i++)f.panel(x,1.139+i*.011,-3.222,.068+.026*sin(i),.004,bar)
 }
}
