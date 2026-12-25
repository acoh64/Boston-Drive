import {descent,rail,quad,bright,metal,frame,led,stone,sides} from '../entrances/kit.js'
import {word,countdown} from '../entrances/wayfinding.js'
import {fascia,blade,routePanel} from './signs.js'
import {orange,slate,granite,brick} from './lobby.js'

const {PI,min,max,round}=Math
const white=0xe0ded4,dark=0x38393a,black=0x1b2226,oxide=0x855033
const blue='#165284'

// Open stair inside a street wall. The rectangular hole in the terrain
// matches the flight, so the landing, cheek tiles and fluorescent rails
// continue down below the pavement even on a sloping block.
export function incline(K,p,{belt=0,band=orange,wall=0xc3b9a5,ceiling=3.655,
 piers=granite,tile=4,light=led,sign='Trains    ↓'}={}){
 const {b,t}=K.pair(p),w=p.w,[l,r,back,front]=p.well,d=-back+.38
 const gray=0x7f7871
 b.block(0,-.28,-d+.163,w-.053,ceiling+.327,.412,0x534d48,5)
 b.block(0,-.363,front/2+.011,w,.444,-front+.114,stone,4)
 b.block(0,-.593,back-.303,w,.691,.766,gray,4)
 b.block(0,ceiling,-d/2,w,.342,d+.291,gray,4)
 for(const [a,c,s]of [[-w/2,l,-1],[r,w/2,1]]){
  b.block((a+c)/2,-.363,back*.5,c-a,.451,-back+.123,gray,4)
  const x=s*(w/2-.149),dt=max(1,p.d+.319)
  b.block(x,-.231,-d/2,.381,ceiling+.413,d,wall,5)
  b.block(x-s*.188,.773,-d/2,.081,.168,d,band)
  t.block(x-s*.204,.354,-d/2,.053,.043,d,bright)
  t.block(x-s*.202,2.36,-d/2,.046,.081,d,band)
  b.block(x,-.36,-dt/2+.076,.427,ceiling+.633,dt,piers,tile)
  b.block(x,-.112,-dt/2+.115,.446,.433,dt,gray,4)
  for(const y of [.365,1.278,2.191,3.104])t.block(x,y,.074,.423,.014,.026,dark)
  const a0=(l+r)*.5+s*(r-l)*.293
  t.block(a0,ceiling-.187,-d/2,.273,.197,d-.176,dark)
  t.block(a0,ceiling-.214,-d/2,.168,.036,d-.582,light,16)
 }
 const n=max(4,round(d/.948))
 for(let j=0;j<n;j++){
  const z=-(j+.5)*d/n
  t.block(0,ceiling-.09,z,w-.412,.116,.111,slate)
  t.block(0,ceiling-.097,z+.062,w-.412,.047,.035,bright)
 }
 descent(K,p,{band,wall,sign,belt,split:r-l>4.541})
 rail(t,l-.056,back,front);rail(t,r+.056,back,front)
 K.light(p,0,ceiling-.654,.018,.443)
}
// Paired glazed lift doors, steel returns, call lamp and Braille plate.
export function elevator(K,p,x,z,w){
 const {b,t,gl}=K.pair(p,x,z)
 b.block(0,.076,-.294,w,2.701,.581,slate)
 b.block(0,.085,-.213,w-.135,2.532,.492,metal,7)
 for(const s of sides){
  b.block(s*.432,.103,.049,.859,2.378,.064,0x575e5e)
  t.panel(s*.432,.391,.089,.761,1.784,0x273330)
  gl.panel(s*.432,.391,.099,.761,1.784,0x9fcdca)
  for(const a of [.064,.828])t.block(s*a,.098,.102,.067,2.411,.055,bright)
  for(const y of [.127,.341,1.163,2.092,2.372])t.block(s*.432,y,.104,.821,.064,.06,bright)
  t.block(s*.934,.113,.053,.125,2.451,.24,frame)
  for(const y of [.869,.888,.91])t.block(s*1.023,y,.087,.086,.009,.019,bright)
 }
 const call=min(1.155,w/2-.12)
 t.block(call,1.027,.079,.155,.319,.092,frame)
 t.block(call,1.13,.14,.068,.071,.044,0x7ce391,16)
 t.block(call,1.232,.14,.111,.018,.043,metal)
 t.block(0,2.481,.052,2.04,.14,.164,black)
 t.block(0,.068,.073,w,.093,.356,bright)
 word(K,t,0,2.511,.14,1.537,.217,'Elevator   ⇅',blue)
}
function chinLift(K,p){
 const {b,t}=K.pair(p),w=p.w
 b.block(0,-.118,-.204,w,4.138,.471,0x574b45)
 for(const s of sides){
  const x=s*(w/2-.146)
  b.block(x,-.096,-.172,.377,4.192,.689,0xcfb591,4)
  b.block(x,.132,.057,.412,.483,.283,granite,4)
  for(let j=1;j<8;j++)t.block(x,.483*j+.223,.179,.344,.021,.016,0x7e7266)
 }
 b.block(0,3.672,-.082,w+.127,.359,.736,granite,4)
 b.block(0,3.742,.291,w+.291,.137,.167,stone)
 t.block(0,3.634,.171,w-.277,.044,.116,led,16)
 elevator(K,p,-.371,.052,2.523)
 fascia(K,t,0,2.921,.162,w-.593,.577,'ORANGE LINE   •   FOREST HILLS')
 blade(K,p,1.812,3.257,.779,0,.906)
 routePanel(K,t,1.304,.814,.152,.691)
 countdown(K,t,1.309,2.038,.193,.734,1)
 K.light(p,0,2.736,.305,.268)
}
function chinStair(K,p,dir,lift=false){
 const {b,t}=K.pair(p),{w}=p
 const darkStone=dir>0?0x866750:lift?0x786b59:0x8f7f70
 incline(K,p,{belt:lift?-1:0,wall:0xccc3ad,piers:dir>0?0xaf916e:lift?stone:brick,tile:lift||dir>0?4:2})
 const [l,r]=p.well
 const track=(r-l)*.5+.123,x=(r+l)/2
 if(lift){
  elevator(K,p,2.493,-.034,2.612)
  b.block(.971,.076,-.839,.441,2.817,1.781,0xb9bcb3,5)
  b.block(.969,.167,-.037,.492,.394,.234,granite,4)
 }
 // Recessed tracks for the rolling grille, a silver barrel above the
 // first landing and a separate direction plate inside the mezzanine.
 for(const s of sides){
  const a=x+s*track
  b.block(a,.09,-.313,.097,2.879,.162,metal)
  t.block(a,.142,-.222,.043,2.531,.026,dark)
 }
 b.block(x,2.622,-.342,2*track,.331,.336,frame)
 for(let j=0;j<6;j++)t.block(x,2.633+.046*j,-.155,track*2,.031,.059,metal)
 b.block(0,2.816,-.218,w-.418,.934,.417,darkStone,4)
 b.block(0,3.648,-.137,w+.228,.421,.706,darkStone,4)
 b.block(0,3.755,.209,w+.475,.124,.236,stone,4)
 b.block(0,3.991,.174,w+.379,.077,.188,0xbaa488,4)
 t.block(0,3.608,.075,w-.331,.054,.089,led,16)
 const dest=K.path.destination(dir)
 const W=min(5.069,w-.539)
 fascia(K,t,lift?-1.031:0,2.923,.097,W,min(W*.186,.583),'ORANGE LINE   •   '+dest.toUpperCase())
 word(K,t,x,2.479,-1.963,min(2.617,r-l-.095),.363,'↓   '+dest)
 // Chinatown’s two platforms are separate. Only quote the train served
 // by this entrance on both sides of the street.
 countdown(K,t,x,2.032,-2.898,min(2.04,r-l-.473),dir)
 const side=dir>0?1:-1
 blade(K,p,side*(w/2-.164),3.051,.684,0,.961)
 const wall=lift?1:side,q=K.plane(p,wall*(.394-w/2),-.668,-wall*PI/2)
 routePanel(K,q,0,.613,.047,.764)
 if(lift)word(K,t,2.48,2.889,.13,1.211,.469,'⇅',blue)
}
export function chinatown(K,E){
 chinLift(K,E.fhelevator)
 chinStair(K,E.foresthills,1)
 chinStair(K,E.ogelevator,-1,true)
 chinStair(K,E.ogessex,-1)
}
function oak(K,p){
 const {b,t}=K.pair(p),{w}=p
 incline(K,p,{piers:0xb9aea1,wall:0xb9b7b2})
 b.block(0,2.762,-.183,w-.274,1.193,.378,0xa1a09b,4)
 b.block(0,3.723,-1.764,w+.316,.836,5.094,0x9d9486,4)
 b.block(0,4.514,-1.699,w+.38,.116,5.321,0x6e7073)
 b.block(0,3.666,.609,w+.153,.091,.205,bright)
 t.block(0,3.607,.31,w-.683,.059,.18,led,16)
 fascia(K,t,0,2.919,.103,w-.942,.607)
 blade(K,p,2.851,3.157,1.061)
 for(const s of sides){
  const x=s*(w/2-.194)
  t.block(x,.227,.079,.462,2.487,.112,0x8b8d89)
  for(const y of [.694,.769,2.191,2.26])t.block(x,y,.149,.428,.037,.039,white)
  t.block(x,1.991,.148,.437,.138,.047,orange)
  b.block(s*(w/2-.017),2.808,-1.781,.114,1.446,3.568,0xa9a390,4)
  t.block(s*(w/2+.028),3.528,-1.779,.081,.159,3.455,orange)
 }
 routePanel(K,K.plane(p,-2.698,-.816,-PI/2),0,.551,.131,.874)
 countdown(K,t,0,2.029,-2.626,2.173)
}
function campus(K,p){
 const {b,t}=K.pair(p),{w}=p
 const [l,r]=p.well
 incline(K,p,{belt:1,wall:0xc7b8a8,ceiling:5.008,piers:granite})
 // The entrance sits beneath Tufts' broad concrete transfer beams.
 // Sew the piers back into the survey shell at the top of the cut.
 b.block(0,5.158,-.536,w+.81,.971,3.238,0xab9f8f,4)
 b.block(0,6.109,-.694,w+1.062,.166,3.684,0x786f65)
 for(const [x,s]of [[-6.243,1],[3.289,-1],[6.233,-1]]){
  b.block(x,-.877,-.489,1.083,6.221,2.37,0xafa594,4)
  b.block(x,-.111,-.471,1.132,1.131,2.484,0x928877,4)
  b.block(x,1.006,-.465,1.161,.063,2.495,stone,4)
  for(const y of [1.916,2.789,3.683,4.647])t.block(x,y,.701,1.077,.017,.028,dark)
  for(let i=0;i<3;i++)t.block(x-.39+i*.398,1.103,.704,.011,3.806,.026,0x877e77)
  const a=x+s*.39,d=x+s*1.487
  const P=[[a,3.48],[d,5.183],[a,5.183]]
  for(const z of [.716,-1.433])quad(K.B,b,P.map(([x,y])=>[x,y,z]),0xb9ab97,4)
  quad(K.B,b,[[a,3.48,.716],[d,5.183,.716],[d,5.183,-1.433],[a,3.48,-1.433]],0x918778,4)
 }
 b.block(0,3.955,-.484,w-.456,.672,2.273,0xb0a595,4)
 b.block(0,3.513,-.137,w-.721,.491,.961,0x746f68,4)
 b.block(0,3.487,.344,w-.558,.12,.172,metal)
 t.block(-1.473,3.436,.237,7.726,.062,.136,led,16)
 for(const x of [-4.773,2.033])t.block(x,3.736,.728,.109,1.491,.158,dark)
 fascia(K,t,-1.37,3.66,.816,7.364,.896)
 blade(K,p,-6.24,3.683,1.292,0,1.339)
 const q=K.plane(p,-6.222,.736)
 routePanel(K,q,0,1.405,.093,.879)
 countdown(K,t,-1.281,2.343,-2.012,3.264)
 elevator(K,p,4.783,-.108,2.239)
 b.block(4.761,2.812,-.134,2.517,.637,.351,frame)
 word(K,t,4.761,2.911,.056,1.672,.456,'⇅',blue)
 t.block(3.281,1.464,.707,1.038,1.463,.089,bright)
 word(K,t,3.281,2.548,.766,.936,.34,'Tufts','#3277b2')
 for(const [i,txt]of ['Medical Center','Washington St','Orange Line'].entries()){
  word(K,t,3.281,2.243-i*.309,.767,.936,.279,txt,'#114778')
 }
 // Square vent stacks flank the steps. Each louvre catches a thin edge
 // of sky, with bronze mesh set back from its concrete surround.
 for(const x of [l-.222,r-.171]){
  b.block(x,.064,-.654,.557,1.505,.768,0x8d8a7d,4)
  b.block(x,.344,-.272,.446,1.131,.059,oxide,7)
  for(let j=0;j<15;j++)t.block(x,.382+j*.071,-.219,.389,.029,.077,black)
  b.block(x,1.531,-.658,.596,.112,.816,stone,4)
 }
 K.light(p,4.499,3.012,.523,.417)
}
export function tufts(K,E){
 oak(K,E.tremont)
 campus(K,E.washington)
}
