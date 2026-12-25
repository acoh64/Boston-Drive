import {bright,metal,frame,ink,led,quad,sides} from '../entrances/kit.js'
import {word,countdown} from '../entrances/wayfinding.js'
import {fascia,blade,routePanel} from './signs.js'
import {granite,orange,slate,brick} from './lobby.js'
import {incline,elevator} from './south.js'
import {oldStateHouse} from './house.js'

const {PI,cos,sin,min}=Math
const blue=0x11569f,green=0x235448,copper=0x628374,cream=0xd8d0b9,black=0x222727
// Each street lobby serves both lines. Each display must sample its
// own train clock, including in the driving game. Build the casework
// and all architectural detail just once, whichever line loads first.
function boards(K,p,x,y,z,w,maps=true){
 const left=K.path.key==='orange',s=left?-1:1,col=left?orange:blue
 const f=K.plane(p),a=x+s*(w/2+.069)
 countdown(K,f,a,y,z,w)
 f.block(a,y-.055,z-.057,w+.086,.063,.131,col)
 for(const k of [-1,1])f.block(a+k*w*.401,y+.557,z-.139,.026,1.142,.029,slate)
 if(!maps)return
 const wall=K.plane(p,s*(p.w/2-.401),-.758,s*PI/2)
 routePanel(K,wall,0,.63,.039,.751)
}
function plaza(K,p){
 // The understated 28 State Street stairs open west toward City Hall.
 const {b,t}=K.pair(p)
 incline(K,p,{wall:0xb1aa9a,piers:0x817862,band:blue})
 b.block(0,3.187,-.364,p.w+.286,.879,1.513,granite,4)
 b.block(0,3.637,.354,p.w+.445,.387,.561,0xbeaf97,4)
 b.block(0,3.155,.185,p.w+.051,.053,.341,frame)
 for(const s of sides){
  const a=s*(p.w/2-.181)
  t.block(a,.236,.119,.523,3.425,.201,granite,4)
  t.block(a,1.941,.232,.332,.887,.047,bright)
  t.block(a,1.984,.258,.283,.799,.045,led,16)
  t.block(a,1.924,.236,.377,.073,.113,slate)
 }
 fascia(K,t,0,2.622,-.581,3.179,.417)
}
// Rusticated Exchange Place on the east and the granite office
// entrance opposite. Leave the adjoining retail windows intact.
function office(K,p,old){
 const {b,t}=K.pair(p)
 const [l,r]=p.well,a=(l+r)/2,edge=p.w/2
 const stance=(r+edge-.046)*.5
 const stonework=old?0x9d8673:0xb3a797
 incline(K,p,{wall:old?0xd0bc9f:0xbabfc0,piers:stonework,band:old?blue:orange,belt:old?0:-1})
 elevator(K,p,stance,-.186,edge-r-.524)
 b.block(r+.112,.037,-.344,.297,2.908,.902,metal)
 b.block(r+.119,.151,-.041,.336,.591,.342,slate)
 b.block(0,2.801,-.261,p.w,.977,.556,old?green:ink)
 b.block(0,3.733,-.36,p.w+.244,.661,1.161,stonework,4)
 b.block(0,3.683,.113,p.w+.334,.084,.526,metal)
 b.block(0,4.387,.096,p.w+.366,.134,.593,cream,4)
 t.block(0,3.617,.166,p.w-.411,.066,.147,led,16)
 for(const s of sides){
  const x=s*(edge-.21)
  if(old){
   for(let i=0;i<8;i++)b.block(x,-.301+i*.536,.104,.546,.489,.354,i%2===0?stonework:0xab9381,4)
   b.block(x,3.446,.121,.74,.249,.474,0xb9aa94,4)
  }else{
   b.block(x,.026,.106,.548,3.688,.418,stonework,4)
   t.block(x,.254,.308,.273,2.683,.049,slate)
   t.block(x,.273,.341,.196,2.641,.031,metal)
   t.block(x,2.144,.368,.152,.647,.027,led,16)
  }
 }
 fascia(K,t,a,2.942,.103,min(4.291,r-l+.054),.584)
 const door=old?'53 STATE ST':'60 STATE ST'
 word(K,t,stance,3.019,.062,1.681,.364,door)
 word(K,t,a,2.412,-1.044,2.413,.322,'↓   All trains')
 blade(K,p,edge-.238,3.163,.913)
}
function water(K,p){
 const {b,t}=K.pair(p),w=p.w
 incline(K,p,{piers:brick,tile:2,wall:cream,band:blue})
 b.block(0,2.786,-.261,w-.414,1.092,.691,green)
 b.block(0,3.678,.193,w+.291,.567,1.416,copper)
 b.block(0,4.162,.153,w+.483,.162,1.667,green)
 b.block(0,3.635,.762,w+.316,.139,.202,black)
 t.block(0,3.581,.381,w-.311,.082,.211,led,16)
 for(const s of sides){
  const x=s*(w/2-.231)
  b.block(x,-.331,-.094,.552,1.023,.634,granite,4)
  t.lathe(x,.174,[[.214,.602],[.214,.792],[.163,.838],[.136,2.799],[.189,2.837],[.206,2.961],[.174,3.037],[.257,3.537]],green,10)
  b.block(x,3.492,.176,.517,.113,.616,green)
  t.beam([x,2.927,.177],[x,3.637,.771],.061,green,7)
 }
 for(let i=-9;i<=9;i++)t.block(i*.357,3.793,.915,.146,.176,.083,green)
 fascia(K,t,0,2.938,.223,4.428,.584)
 blade(K,p,3.116,3.066,1.152)
}
function meeting(K,p){
 const {w,d}=p,{b,t}=K.pair(p)
 // Set the independent Washington/Milk pavilion into the tapered
 // passage by Old South Meeting House. The black steel screen is
 // kept to the side of the opening, never across the walk.
 incline(K,p,{wall:0xa19e93,piers:green,band:orange})
 b.block(0,2.914,-.266,w,1.035,.614,green)
 b.block(0,3.71,-d/2+.232,w+.129,.324,d+1.172,copper)
 b.block(0,3.912,-d/2+.212,w+.27,.171,d+1.372,green)
 b.block(0,3.704,.734,w+.231,.062,.136,metal)
 t.block(0,3.634,.321,w-.388,.075,.097,led,16)
 for(const s of sides){
  const x=s*(w/2-.178)
  b.block(x,-.446,-.103,.421,1.04,.571,granite,4)
  b.block(x,.529,.047,.369,2.623,.379,green)
  b.block(x,2.833,.08,.436,.151,.437,copper)
  t.beam([x,2.861,.109],[x,3.728,.753],.055,green,7)
  for(let j=0;j<3;j++)t.block(x+(j-1)*.085,.748,.238,.022,1.917,.043,copper)
  const f=K.plane(p,x-.089*s,.283)
  for(const q of sides)t.block(x-.089*s+q*.188,.14,.319,.038,2.374,.038,black)
  for(let j=0;j<4;j++){
   const at=i=>[.126*cos(i*PI/6),.651+j*.484+.194*sin(i*PI/6),.028]
   for(let i=0;i<12;i++)f.beam(at(i),at(i+1),.017,black,4)
   f.block(0,.462+j*.484,0,.028,.483,.038,black)
  }
 }
 const peak=5.436,half=w*.508
 for(const s of sides){
  quad(K.B,b,[[0,peak,.853],[s*half,4.069,.853],[s*half,4.069,-d],[0,peak,-d]],copper)
  t.beam([0,peak+.053,.938],[s*half,4.061,.938],.081,green,7)
  for(let j=0;j<9;j++)t.beam([0,peak+.037,.85-j],[s*half,4.097,.85-j],.027,green,5)
 }
 for(const z of [.813,-d+.012])quad(K.B,b,[[-half,4.04,z],[half,4.04,z],[0,peak,z]],0x7da299,8)
 for(let j=-3;j<=3;j++)t.block(j*.449,4.041,.842,.057,1.399-.296*Math.abs(j),.084,green)
 t.beam([0,peak,.997],[0,peak,-d],.089,green,7)
 fascia(K,t,0,3.018,.147,w-.697,.528)
 blade(K,p,-1.812,3.141,.832)
 word(K,t,0,2.671,-.39,2.573,.252,'Old South Meeting House')
}
export function state(K,E,first){
 if(first){
  oldStateHouse(K,E)
  plaza(K,E.cityhall)
  office(K,E.congress,false)
  office(K,E.exchange,true)
  water(K,E.water)
  meeting(K,E.meeting)
 }
 boards(K,E.cityhall,0,1.989,-2.67,1.977)
 boards(K,E.congress,-1.232,1.868,-2.73,1.689,false)
 boards(K,E.exchange,-1.101,1.885,-2.816,1.289,false)
 boards(K,E.water,0,2.134,-2.491,2.139)
 boards(K,E.meeting,0,1.988,-2.312,1.19)
 for(const p of [E.state,E.devonshire]){
  boards(K,p,0,1.745,-2.912,1.533,false)
  const s=K.path.key==='orange'?-1:1
  routePanel(K,K.plane(p,1.817*s,.563,s*PI/2),0,.591,.082,.748)
 }
}
