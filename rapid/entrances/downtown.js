// Downtown Crossing. The street entrances are cut into existing shopfronts
// on five different streets. Franklin is a freestanding, rounded headhouse.
import {annex} from './layout.js'
import {descent,doors,lift,quad,bench,sides,metal,bright,frame,ink,
 led,red,stone,frost,brass,black} from './kit.js'
import {word,fascia,roundel,totem} from './wayfinding.js'
import {clocks} from './dials.js'

const {PI,sin,cos,round}=Math
const slate=0x31423c,leaf=0x385f52,marble=0xd8ceae,iron=0x283130,
 granite=0x948c83,brick=0xae583b,bronze=0xa3815c,orange=0xdf751e

function stairs(K,p){
 // The masonry above the lower entrance continues to belong to the
 // surveyed building. Cut only the first few treads outside its wall.
 const [l,r,b,t]=p.well,w=r-l,d=t-b
 const f=K.plane(p),n=round(d/.295),run=d/n
 f.block(0,-1,b-.036,w+.549,3.913,.136,black)
 // The last visible tread sits against the existing building. Set a
 // second, lower lintel inside the reveal and line its piers with tile.
 f.block(0,1.947,b+.097,w+.111,.654,.26,stone,5)
 for(const s of sides){
  const a=s*w*.419
  f.block(a,-1,b+.077,.153*w,2.927,.181,0x4a4942,5)
  f.block(a,.899,b+.163,.149*w,.096,.054,s>0?0x87502d:0x8c3234)
  f.block(a,.257,b+.166,.161*w,.109,.064,0x736450)
  f.block(a,1.574,b+.163,.161*w,.081,.085,led,16)
 }
 f.block(0,1.217,b+.042,w*.714,.697,.151,0x444745,7)
 for(let j=0;j<3;j++)f.block(0,1.321+j*.164,b+.121,w*.703,.013,.031,0x92907d)
 f.block(0,1.109,b+.086,2.199,.319,.19,ink)
 for(const s of sides){
  f.block(s*w/4,1.911,b+.232,w/2,.143,.081,s>0?orange:red)
  f.block(s*w/4,1.814,b+.198,w/2-.357,.055,.085,led,16)
  f.block(s*(w/2+.152),-1,(b+t)/2,.356,3.649,d+.218,stone,4)
  f.block(s*(w/2+.114),1.441,(b+t)/2,.271,.093,d+.272,s>0?orange:red)
 }
 f.block(0,-.151,t+.137,w+.072,.246,.287,granite,4)
 f.block(0,.086,t+.086,w,.019,.142,0xe4b33d)
 for(let j=0;j<n;j++){
  const y=.091-.164*(j+1),z=t-run*(j+.5)
  f.block(0,y-.178,z,w,.178,run+.012,granite,4,1-.099*j)
  f.block(0,y,z+run/2-.027,w,.012,.05,bright)
 }
 for(const x of [0,l+.161,r-.161]){
  f.beam([x,1.023,t+.213],[x,1.023,t],.038,metal,7)
  f.beam([x,1.023,t],[x,1.023-n*.164,b],.038,metal,7)
  for(const a of [.03,.81])f.beam([x,1.012-n*.164*a,t-d*a],[x,-.076-n*.164*a,t-d*a],.027,metal)
 }
 word(K,f,0,1.117,b+.193,2.147,.297,'Trains  ↓')
 K.light(p,0,2.346,-.143,.486)
}
// Metal and stone piers, recessed spandrels and modillions echo the
// surviving lower storeys. Scratch-built details sit proud of the wall.
function pier(f,x,z,H=5.621,w=.914){
 f.block(x,-.507,z,w,H+.526,.417,marble,4)
 for(const [y,a,h,c] of [[.031,1.212,.432,granite],[.488,1.201,.129,stone],[.623,1.146,.136,marble],
  [H-.689,1.197,.107,stone],[H-.578,1.244,.287,marble],[H-.277,1.397,.144,stone],
  [H-.134,1.474,.141,marble]])f.block(x,y,z,w*a,h,.583,c,4)
 for(let i=-2;i<=2;i++)f.block(x+i*.148,.873,z+.222,.052,H-1.691,.048,0xcabda1,4)
 for(const s of sides){
  f.block(x+s*w*.397,.786,z+.248,.077,H-1.476,.092,stone,4)
  f.block(x+s*w*.298,H-.554,z+.297,.216,.199,.141,stone,4)
  f.beam([x+s*w*.298,H-.461,z+.331],[x+s*w*.298,H-.461,z+.428],.067,marble,9)
 }
}
function casework(K,p,primary){
 const {w,d}=p,a=w/2,{b,t}=K.pair(p)
 const depth=primary?1.887:1.417
 stairs(K,p)
 for(const s of sides){
  const x=s*(a-.429)
  b.block(x,-.337,-d/2,.88,5.719,d,stone,4)
  pier(t,x,-.13,5.426,.896)
  t.block(s*(a-.97),-.222,-.293,.164,3.656,.61,slate)
  t.block(s*(a-.947),.179,.026,.135,2.286,.047,metal)
  t.block(s*(a-.959),2.319,.09,.103,.178,.111,led,16)
  t.block(x,2.963,.197,.324,.857,.161,iron)
  t.block(x,3.078,.284,.206,.644,.173,led,16)
 }
 b.block(0,2.537,-depth/2-.083,w-1.082,2.933,depth+.076,iron)
 t.block(0,4.902,.001,w+.307,.39,.403,marble,4)
 t.block(0,5.283,.023,w+.47,.167,.566,stone,4)
 t.block(0,5.424,.011,w+.563,.083,.668,marble,4)
 for(let i=-3;i<=3;i++){
  const x=i*(w-1.708)/7
  t.panel(x,3.349,.017,(w-1.777)/7-.078,1.546,0x86afa6,11)
  t.panel(x,4.409,.029,(w-1.797)/7,.047,bronze)
  t.block(x,5.051,.154,.187,.154,.159,stone,4)
 }
 // Suspended canopy of glass fins and a projecting illuminated fascia.
 const W=w-1.287
 for(let j=0;j<=7;j++){
  const x=W*(j/7-.5)
  t.beam([x,3.543,-.047],[x,3.369,1.371],.045,bright,6)
  if(j%3===2||j===0||j===7)t.beam([x,4.568,.066],[x,3.382,1.246],.023,metal)
  if(j===7)break
  const X=x+W/7-.027
  quad(K.G,t,[[x,3.534,0],[X,3.534,0],[X,3.367,1.383],[x,3.367,1.383]],frost)
 }
 t.block(0,3.264,1.361,W+.173,.133,.139,metal)
 t.block(0,3.198,1.332,W+.074,.067,.092,led,16)
 fascia(K,t,0,2.58,.167,w-1.891,.663)
 if(primary){
  totem(K,p,-4.626,.427,-.237)
  roundel(K,p,4.967,3.979,.703,1.284,.332)
  for(const s of sides)word(K,t,s*(a-.418),1.427,.213,.694,.581,'↓','#1f2c2d')
 }else{
  roundel(K,p,-2.773,4.384,.516,.957,-.386,false)
  t.block(-2.773,4.271,.314,.097,.162,.491,slate)
 }
}
function storeClock(K,dials,p,x,z){
 // Side-facing dials on a projecting case, each supported from the
 // restored wall by two decorated brackets and a pair of iron tie rods.
 const h=8.285,f=K.plane(p,x,z,0,K.level(p,x,z))
 const span=1.469
 f.block(0,5.258,-.267,2.044,4.747,.664,marble,4)
 for(const y of [5.403,6.061,9.884])f.block(0,y,-.17,2.295,.238,.688,stone,4)
 f.block(0,5.565,.099,.849,4.293,.243,slate)
 f.block(0,h-1.406,span,.69,2.776,2.237,leaf)
 f.block(0,h-1.373,span,.839,.478,2.307,iron)
 f.block(0,h+1.078,span,.892,.166,2.456,iron)
 f.block(0,h+1.241,span,.941,.091,2.517,brass)
 f.lathe(0,span,[[.399,h+1.312],[.113,h+1.643],[.194,h+1.766],[.116,h+1.921],[.021,h+1.986]],leaf,12)
 for(const s of sides){
  const x=s*.223
  f.beam([x,h-2.364,.054],[x,h-1.407,1.582],.049,leaf,6)
  f.beam([x,h+1.544,.114],[x,h+1.329,2.178],.029,leaf,6)
  f.block(x,h-1.484,1.14,.183,.092,2.137,brass)
  const center=f.p(s*.357,h,span)
  const face=K.T.frame(center[0],center[2],s*p.v,-s*p.u,center[1])
  dials.face(face,0,0,.003,.86,slate)
  for(let j=0;j<8;j++)face.block(-.891+j*.254,-1.218,.089,.169,.067,.06,brass)
 }
}
function market(K,p,kind){
 const {w,d}=p,{t,b}=K.pair(p)
 const arch=kind==='101 Arch',store=kind==='Macy’s',grocery=kind==='Roche Bros.'
 const trim=arch?brass:store?0x8b7870:frame
 const width=w-(arch?1.346:1.564)
 const n=arch?3:round(width/1.114)
 b.block(0,-.281,-d+.153,w,4.684,.441,ink)
 b.block(0,2.415,-d/2,w,2.071,d+.146,trim)
 b.block(0,4.328,-d/2,w+.391,.321,d+.611,store?marble:metal)
 for(const s of sides){
  const x=s*(w/2-.348)
  b.block(x,-.279,-d/2,.716,4.812,d+.23,arch?0x584443:store?marble:granite,4)
  t.block(x,.086,.129,.841,.424,.134,trim)
  t.block(x,2.287,.149,.084,1.586,.148,led,16)
  t.block(x,4.069,.132,.838,.173,.16,trim)
  t.block(s*(width/2+.05),.072,-.137,.113,2.421,.348,trim)
 }
 for(let j=0;j<n;j++){
  const x=width*((j+.5)/n-.5)
  t.panel(x,.285,-d+.388,width/n-.082,1.962,0x789497,11)
  t.panel(x,3.493,.093,width/n-.087,.76,0x86a3aa,11)
  t.block(x,2.378,.027,width/n-.137,.081,.189,led,16)
 }
 doors(K,p,0,-.168,width,n,{color:trim,open:arch?1:2})
 if(arch||store||grocery){
  word(K,t,0,3.396,.137,width-.021,.584,arch?'101   ARCH STREET':store?'MACY’S':'ROCHE BROS.',
   arch?'#392a2b':store?'#651b27':'#183425',arch?'#f9cd80':'#fffdf4')
  word(K,t,0,2.616,.141,width-.04,.458,'↓  Downtown Crossing')
  t.block(0,2.523,.105,width,.089,.067,red)
 }else fascia(K,t,0,2.571,.204,width,.707)
 const x=-w/2+.211
 roundel(K,p,x,3.393,.511,.951,-.281,false)
 t.block(x,3.293,.331,.159,.162,.411,frame)
 K.light(p,0,2.251,.171,.302)
}
// Bracketed iron fanlight and a brass nameplate above Temple Place.
function temple(K,p){
 const {w,d}=p,a=w/2,{t,b}=K.pair(p)
 b.block(0,-.131,-d+.053,w,4.293,.21,ink)
 b.block(0,2.469,-d/2,w,1.851,d+.093,slate)
 for(const s of sides){
  const x=s*(a-.351)
  b.block(x,-.189,-d/2,.715,4.291,d+.143,slate)
  const profile=[[.34,-.092],[.343,.374],[.292,.494],[.314,.636],[.245,.679],
   [.211,2.951],[.266,3.043],[.242,3.147],[.349,3.337],[.342,3.496]]
  t.lathe(x,.107,profile,leaf,12)
  for(const y of [.591,2.983,3.121,3.353])t.lathe(x,.107,[[.332,y],[.332,y+.059]],brass,12)
  t.block(x,3.432,.059,.753,.66,.611,slate)
  t.block(x,.711,.234,.311,.743,.202,iron)
  t.block(x,.812,.329,.246,.491,.154,led,16)
 }
 const edge=(i,h,r)=>[2.521*cos(i*PI/20),h+r*sin(i*PI/20),.09]
 for(let j=0;j<20;j++){
  const A=edge(j,4.029,1.269),B=edge(j+1,4.029,1.269)
  quad(K.T,t,[A,B,[0,4.029,.09]],leaf)
  t.beam(A,B,.084,slate,7)
  if(j%2===1)t.beam([A[0],A[1]-.07,.128],[0,4.047,.128],.031,bronze,5)
 }
 b.block(0,3.917,-.324,w+.385,.257,1.472,slate)
 t.block(0,3.881,.313,w+.392,.049,.213,brass)
 for(let j=-8;j<=8;j++)t.block(j*.303,3.758,.191,.118,.156,.215,leaf)
 doors(K,p,0,-.209,w-1.414,4,{color:bronze,open:2})
 fascia(K,t,0,2.536,.172,w-1.409,.619)
 word(K,t,0,3.264,.164,w-1.374,.409,'T E M P L E   P L A C E','#213633','#dfc892')
 roundel(K,p,0,4.646,.366,1.019,0,false)
 t.block(0,4.362,.209,.142,.436,.312,slate)
 K.light(p,0,2.361,.101,.412)
}

function flowerStall(K,p){
 const X=-4.187,Z=.111
 const f=K.plane(p,X,Z,-.229,K.level(p,X,Z))
 f.block(0,.023,0,2.247,.608,.872,leaf)
 f.block(0,.628,0,2.386,.092,1.017,oak)
 for(const x of [-1.076,1.076]){
  f.block(x,.341,-.364,.047,1.907,.04,metal)
  f.beam([x,2.308,-.357],[x,2.012,.649],.036,metal)
 }
 const flowers=[0xdb5663,0xf6d98b,0xb471b4,0xf48148,0xf9f2dd]
 for(let i=0;i<10;i++){
  const x=(i%5-2)*.449,z=i<5?-.239:.218,y=i<5?.933:.719
  f.lathe(x,z,[[.104,.695],[.164,y+.229],[.149,y+.261],[.034,y+.271]],i%2?slate:ink,7)
  for(let j=0;j<5;j++){
   const a=x+.146*cos(j*1.222),b=z+.151*sin(j*1.222)
   const h=y+.438+.066*sin(i*3.73+j)
   f.beam([x,y+.169,z],[a,h,b],.016,0x466c42,4)
   f.lathe(a,b,[[.03,h-.041],[.069,h],[.084,h+.059],[.014,h+.098]],flowers[i%5],5)
  }
 }
 for(let j=-4;j<=4;j++){
  const l=j*.266-.134,r=l+.267,c=j%2?0x8a2c3a:0xe7d9c4
  quad(K.T,f,[[l,2.352,-.41],[r,2.352,-.41],[r,2.055,.707],[l,2.055,.707]],c)
  f.panel(j*.266,1.929,.707,.266,.13,c)
 }
 word(K,f,0,.207,.446,1.537,.284,'FLOWERS','#223a32')
 for(let i=-1;i<=1;i++)K.post(p,X+i*.726,Z-i*.169,.484)
}
const oak=0x956243
function winter(K,p){
 const {w,d}=p,{b,t}=K.pair(p)
 stairs(K,p)
 b.block(0,2.426,-d/2,w+.156,.87,d+.243,slate)
 b.block(0,3.277,-d/2,w+.326,.176,d+.61,metal)
 b.block(0,3.434,-d/2,w+.484,.105,d+.773,leaf)
 fascia(K,t,0,2.534,.161,w-.178,.658)
 for(const s of sides){
  const x=s*(w/2-.263)
  t.block(x,.068,-.258,.542,2.496,.652,slate)
  t.block(x,.117,.022,.554,.37,.164,metal)
  t.block(x,1.286,.087,.101,.926,.083,led,16)
 }
 roundel(K,p,-2.202,3.986,.044,.994,-.146,false)
 t.block(-2.202,3.311,.011,.109,.643,.115,slate)
 lift(K,annex.dwnxg.lift,{tone:leaf,roof:slate,name:'Winter St  •  Elevator'})
 flowerStall(K,p)
}
function franklin(K,E){
 const p=E.franklin,{w,d}=p,{b,t,gl}=K.pair(p)
 descent(K,p,{belt:1,wall:0xcba586,band:orange,sign:'Red  •  Orange'})
 // The two round ends of the glass roof are linked by a ridge. Coloured
 // lights turn the radial steel bays into an asymmetric fan after dark.
 const A=-1.869,B=-8.493,r=3.083
 const point=(j,s,q)=>{
  const a=PI*j/18
  return [r*cos(a)*q,5.091-1.296*q,s*sin(a)*r*q+(s>0?A:B)]
 }
 for(const s of sides){
  const x=s*(w/2-.132)
  b.block(x,-.231,-d/2,.298,1.419,d,brick,2)
  b.block(x,1.164,-d/2,.351,.116,d,granite,4)
  b.block(x,3.481,(A+B)/2,.289,.331,A-B+.233,leaf)
  const col=K.plane(p,x,-d/2,-s*PI/2)
  K.plane(p,x,-d/2,-s*PI/2,K.level(p),K.G).panel(0,1.217,0,d-.393,2.397,frost)
  for(let j=0;j<=6;j++)col.block((j/6-.5)*(d-.581),1.207,0,.087,2.433,.129,leaf)
  for(const z of [-.196,A,B,-d+.276]){
   b.block(x,-.137,z,.381,3.876,.496,brick,2)
   t.block(x,3.427,z,.491,.274,.561,marble,4)
   t.block(x,3.611,z,.572,.148,.581,leaf)
  }
  for(let j=0;j<18;j++){
   const a=point(j,s,1),c=point(j+1,s,1),h=point(j,s,0)
   b.beam(a,c,.099,leaf,6)
   t.beam(a,h,.047,bright,6)
   quad(K.G,gl,[a,c,h],[0x91c5c9,0x94aec1,0xd0bb8e,0xa6c8b1][j%4])
   t.beam(point(j,s,.624),point(j+1,s,.624),.023,leaf,5)
  }
  const edge=(x,z)=>[s*r*x,5.091-1.296*x,z]
  quad(K.G,gl,[edge(0,A),edge(1,A),edge(1,B),edge(0,B)],frost)
  for(let j=0;j<=6;j++){
   const z=B+(A-B)*j/6
   b.beam(edge(0,z),edge(1,z),.066,leaf)
  }
  t.beam(edge(.481,A),edge(.481,B),.034,bright)
  b.beam(edge(1,A),edge(1,B),.096,leaf)
 }
 b.beam([0,5.097,A],[0,5.097,B],.122,leaf,7)
 b.block(0,2.312,-.114,w,1.278,.218,leaf)
 t.block(0,3.46,.083,w+.112,.123,.415,metal)
 t.block(0,2.346,.073,w-.218,.061,.187,led,16)
 fascia(K,t,0,2.769,.081,w-.344,.641)
 word(K,t,0,2.454,.066,w-.374,.271,'FRANKLIN ST. ENTRANCE')
 b.block(0,-.212,-d+.193,w,3.842,.381,brick,2)
 t.block(0,.453,-d+.406,w-.679,2.318,.126,0xb0694f,2)
 t.block(0,1.67,-d+.492,3.122,.292,.134,orange)
 roundel(K,p,3.548,3.684,.393,1.134,.261)
 bench(K,p,3.824,-5.913,2.247,-PI/2)
 lift(K,E.franklinelev,{tone:leaf,name:'Franklin St  •  Lift'})
 K.light(p,0,2.365,-.192,.414)
}
export function downtown(K,E){
 casework(K,E.summer,true)
 casework(K,E.summereast,false)
 market(K,E.macys,'Macy’s')
 market(K,E.rochebros,'Roche Bros.')
 market(K,E['101arch'],'101 Arch')
 market(K,E.chauncy,'Chauncy')
 temple(K,E.temple)
 winter(K,E.winter)
 franklin(K,E)
 const dials=clocks(K)
 storeClock(K,dials,E.summer,-19.139,-1.968)
 storeClock(K,dials,E.summereast,17.62,-1.492)
 dials.finish()
}
