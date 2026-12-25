// West Broadway's two entrances are on opposite sides of the junction.
// The narrow bridge island puts the flight at right angles to the doors.
import {annex,cornerLot,roundedEnd} from './layout.js'
import {descent,doors,glassBlock,curtain,bench,quad,pad,sides,metal,bright,
 frame,ink,led,red,stone,frost} from './kit.js'
import {word,fascia,diagram,countdown,roundel,totem} from './wayfinding.js'
const {PI}=Math
const green=0x3b645b,cream=0xd1c7b1,slate=0x5a7172,cap=0xa6a395,brick=0xa56146

function boxes(K,p,x,z){
 for(const [j,c] of [0x266657,0x347491,0x3e6c4e].entries()){
  const a=x+j*.512
  const f=K.plane(p,a,z,0,K.level(p,a,z))
  f.block(0,-.103,0,.408,.493,.377,c)
  f.block(0,.327,0,.473,.711,.386,c)
  f.block(0,1.032,0,.487,.059,.431,metal)
  f.panel(0,.407,.197,.373,.396,0xddd8c8)
  f.panel(0,.719,.204,.332,.042,ink)
  for(let i=0;i<4;i++)f.panel(0,.602-.047*i,.203,.314-.022*i,.014,slate)
  f.block(0,.834,.219,.367,.057,.056,bright)
  word(K,f,0,.911,.203,.417,.113,['DAILY','NEWS','METRO'][j])
  K.post(p,a,z,.253)
 }
}
function market(K,p){
 // Preserve the original wedge profile, including the street setback
 // where it meets the higher apartment building on the east.
 const {b,t}=K.pair(p)
 const H=7.969
 const contour=i=>cornerLot[i%cornerLot.length]
 for(let i=0;i<cornerLot.length;i++){
  const [x,z]=contour(i),[u,v]=contour(i+1)
  quad(K.B,b,[[x,-.287,z],[u,-.287,v],[u,H,v],[x,H,z]],brick,2)
  quad(K.B,b,[[x,H,z],[u,H,v],[6,H,-1.043]],0x635e55,6)
 }
 b.block(10.632,7.733,1.183,11.539,.267,.387,cream,4)
 b.block(10.632,4.527,1.198,11.488,.196,.281,cap,4)
 for(let i=0;i<5;i++){
  const x=6.063+2.272*i
  t.block(x,.078,1.208,2.098,4.384,.117,frame)
  t.panel(x,4.961,1.238,1.943,2.497,ink)
  t.block(x,4.87,1.253,2.117,.169,.223,cream,4)
  for(const s of sides){
   t.panel(x+s*.476,5.057,1.256,.878,2.302,0xbed6df,8)
   t.panel(x+s*.476,6.827,1.279,.892,.068,frame)
   if(i!==1){
    t.panel(x+s*.486,.492,1.286,.937,2.823,0xe4cfb4,11)
    t.panel(x+s*.486,2.572,1.303,.961,.077,green)
   }
  }
  t.block(x,.018,1.298,2.198,i===1?.077:.387,.127,cap,4)
 }
 doors(K,p,8.333,1.366,2.067,2,{open:0,color:green})
 for(let j=0;j<6;j++)t.block(4.935+j*2.27,-.194,1.242,.175,4.798,.331,brick,2)
 t.block(10.612,3.32,1.381,11.229,.905,.201,0x1f493b)
 t.block(10.631,4.184,1.419,11.297,.062,.299,0x779382)
 word(K,t,10.563,3.464,1.502,7.336,.595,'S T A R B U C K S   C O F F E E','#214737')
 t.block(10.651,3.275,1.366,11.307,.049,.313,led,16)
 K.light(p,8.347,3.113,1.598,.442)
}
function main(K,p){
 const {w,d}=p,{b,t}=K.pair(p)
 const a=w/2,H=6.435
 descent(K,p,{belt:-1,wall:0xe1dacf})
 b.block(0,-.224,-d+.134,w,H+.264,.281,cap,4)
 b.block(0,H-.42,-d/2,w+.139,.441,d+.315,stone,4)
 b.block(0,H,-d/2,w+.287,.086,d+.448,slate)
 for(const s of sides){
  const side=K.plane(p,s*a,-d/2,-s*PI/2)
  side.block(0,-.223,-.112,d,1.102,.216,cap,4)
  side.block(0,.867,-.106,d,5.277,.213,slate)
  glassBlock(K,side,0,1.086,.009,d-.357,4.746)
  for(let j=-2;j<=2;j++)side.block(j*1.401,.788,.036,.089,5.317,.118,bright)
  side.block(0,3.462,.079,d,.119,.113,cap)
  const x=s*(a-.687)
  b.block(x,-.143,-.141,1.39,H+.183,.312,slate)
  glassBlock(K,t,x,.697,.034,1.275,2.442)
  t.block(x,.072,.079,1.411,.541,.217,cap,4)
  t.block(x,2.874,.051,1.431,.141,.191,metal)
  t.block(s*(a-.106),-.171,.083,.218,5.986,.354,stone,4)
  t.block(s*2.102,.103,.102,.178,3.084,.338,metal)
  t.block(s*2.103,.718,.261,.103,1.727,.051,led,16)
  t.block(s*1.632,5.867,-d/2,.209,.118,d-.318,led,16)
 }
 b.block(0,2.511,-.019,w,H-2.926,.27,slate)
 glassBlock(K,t,0,4.827,.142,w-.365,1.156)
 for(let j=-2;j<=2;j++)t.block(j*1.417,4.746,.166,.049,1.236,.08,bright)
 b.block(0,4.638,.874,w+.311,.181,1.926,cap,4)
 b.block(0,3.197,.893,w+.293,1.443,1.751,red)
 word(K,t,.614,3.319,1.799,w-1.882,1.181,'BROADWAY','#c5122a')
 roundel(K,p,-2.628,3.919,1.931,1.176,0,false)
 // Canopy doubles as the shelter at the Red Line stop.
 b.block(-.725,2.989,.564,w+1.844,.223,2.117,metal)
 t.block(-.723,3.128,1.626,w+1.9,.099,.132,cap)
 t.block(-.723,2.912,1.259,w+1.417,.086,.143,led,16)
 for(const x of [-4.844,3.322]){
  t.block(x,-.125,.987,.101,3.161,.165,slate)
  K.post(p,x,.987,.096)
 }
 bench(K,p,-3.562,.669,2.238)
 boxes(K,p,2.417,.434)
 t.block(0,2.414,.024,4.169,.486,.241,ink)
 word(K,t,0,2.463,.169,3.996,.372,'RED LINE   •   ALL TRAINS')
 t.block(0,.512,-d+.381,3.417,1.615,.128,slate)
 word(K,t,0,.947,-d+.487,2.981,.501,'BROADWAY','#b51626')
 totem(K,p,-5.496,1.582,-.396)
 K.light(p,0,2.677,1.264,.477)
 const S=K.plaza(p)
 pad(S,-5.81,4.1,.021,2.796,0xbdafa2)
}
function traveler(K,p){
 const q=annex.brdwy.stairs
 const {b,t}=K.pair(p)
 descent(K,q,{wall:0xddd6c8,sign:'Red Line'})
 const [R,back]=roundedEnd(15),L=-11.243,W=R-L,X=(L+R)/2
 const H=8.451,h=3.583
 // The passage turns left behind the doors and the metal railings guard
 // that well. A compact, rounded lantern is at the point of the island.
 b.block(L,-.317,back/2,.357,H+.338,-back,cap,4)
 b.block(X,-.279,back,W,1.579,.316,cement,4)
 b.block(X,1.281,back,W,H-1.29,.251,slate)
 const rear=K.plane(p,X,back,PI)
 glassBlock(K,rear,0,1.39,.147,W-.277,5.484)
 for(let j=-4;j<=4;j++)rear.block(j*1.741,1.187,.181,.094,6.723,.174,metal)
 b.block(X,7.067,back,W,.927,.469,red)
 word(K,rear,0,7.133,.263,6.766,.771,'BROADWAY','#c7122d')
 b.block(X,H-.382,back/2,W,.429,-back+.362,cap,4)
 b.block(X,H+.026,back/2,W+.178,.076,-back+.56,slate)
 b.block(-6.648,-.232,.078,9.113,1.251,.211,cap,4)
 curtain(K.pair(p),-6.628,.132,9.101,h,6,slate,1.013)
 b.block(X,h-.066,.063,W,H-h,.248,slate)
 glassBlock(K,t,X,4.325,.199,W-.332,3.467)
 b.block(X,h-.172,.082,W+.141,.882,.383,cream,4)
 t.block(X,7.877,.169,W,.177,.188,stone,4)
 for(let j=0;j<=10;j++)t.block(L+.087+j*(W-.16)/10,h+.688,.217,.116,3.682,.133,metal)
 for(const s of sides){
  b.block(s*2.033,-.344,-.091,.317,3.947,.468,zinc)
  t.block(s*2.041,.101,.171,.217,.267,.094,led,16)
 }
 doors(K,p,0,-.166,3.797,3)
 fascia(K,t,0,2.527,.157,4.211,.719)
 t.block(2.819,-.201,-.046,1.311,3.628,.237,slate)
 diagram(K,t,2.817,.542,.164,1.068)
 countdown(K,t,2.818,2.293,.201,1.156)
 const z=back/2
 const pt=(i,y,shift=0)=>{const [x,z]=roundedEnd(i,shift);return [x,y,z]}
 for(let j=0;j<15;j++){
  const P=(i,y,s=0)=>pt(j+i,y,s)
  for(const [y,Y,c] of [[-.23,.987,cap],[.987,h,slate],[h,h+.669,cream],
   [h+.669,H-.433,slate],[H-.433,H,cap],[H,H+.129,slate]]){
   quad(K.B,b,[P(0,y),P(1,y),P(1,Y),P(0,Y)],c)
  }
  quad(K.T,t,[P(0,H+.128),P(1,H+.128),[R,H+.128,z]],slate)
  t.beam(P(0,1.026,.073),P(0,H-.353,.073),.047,metal,6)
  quad(K.G,t,[P(0,1.021,.019),P(1,1.021,.019),P(1,h,.019),P(0,h,.019)],frost)
  quad(K.T,t,[P(0,h+.764,.011),P(1,h+.764,.011),P(1,H-.498,.011),P(0,H-.498,.011)],0xa9cbd1,11)
 }
 t.block(2.697,5.638,.221,.194,1.347,.521,slate)
 roundel(K,p,2.683,6.371,.558,2.022,.309,false)
 const Xb=-4.407
 t.block(Xb,2.614,.751,4.318,.168,1.696,slate)
 t.block(Xb,2.562,1.218,3.531,.054,.106,led,16)
 for(const x of [-6.436,-2.437]){
  t.block(x,-.137,.329,.078,2.823,.151,frame)
  t.beam([x,2.157,.303],[x,2.648,1.381],.028,metal)
 }
 bench(K,p,Xb,.789,2.973)
 K.light(p,0,2.265,-.244)
}
const zinc=0x7f898a,cement=0xaea997
export function broadway(K,E){
 market(K,E.main)
 main(K,E.main)
 traveler(K,E.traveler)
}
