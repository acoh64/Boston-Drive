import {frontage} from '../frontage.js'
import {ink,rect,panelAtlas} from '../../panels.js'
import {dice} from '../../architectural.js'
import {spice} from './plan.js'
import {masthead,menuBill,oval} from './paint.js'
import {shoes} from './shoes.js'

const {abs,sin,cos,PI}=Math
const black=0x1d1d20,brown=0x534749,cream=0xdfd7c5,gray=0x999289,stone=0xb3a08b
function airbox(f,x,y){
 f.block(x,y,.134,.423,.347,.443,0xd7d3c4,4)
 f.block(x,y+.029,.359,.366,.29,.017,0x5a5a56)
 for(let j=0;j<12;j++)f.block(x,y+.042+.024*j,.368,.362,.007,.013,0xc3bfaf)
 for(let j=-4;j<=4;j++)f.block(x+.039*j,y+.039,.369,.006,.283,.009,0x9d9987)
 f.block(x,y+.018,.37,.103,.025,.018,0x363948)
 f.block(x-.05,y-.043,.216,.337,.035,.327,gray)
}
function sash(V,x,y,i){
 const {B,f}=V,single=i%3===2,W=single?.993:3.086,h=2.217
 f.block(x,y-.073,.057,W+.157,.113,.264,0xbab2a2,4)
 f.block(x,y+.027,.042,W,.045,.124,0x524741)
 f.block(x,y+.05,-.061,W,h-.044,.128,0x191615)
 for(const j of [-1,1]){
  const X=x+j*(W*.5-.079)
  f.block(X,y+.05,.012,.158,h-.05,.156,brown)
  f.block(X+j*.043,y+.059,.105,.021,h-.072,.037,black)
 }
 for(const s of single?[0]:[-1,1]){
  const a=x+s*1.105
  for(let j=0;j<2;j++){
   const d=.041-.037*j,b=y+.093+j*1.023
   f.block(a,b,d,.621,1.045,.027,i===0&&s<0?0xd7d2c9:0xbbbbb4,4)
   f.panel(a,b+.041,d+.017,.539,.937,i===0?0xc3cdcc:i===3?0xbbbcba:0x98b5c0,11)
   f.block(a,b+.035,d+.044,.546,.013,.046,0xf1e9dc)
  }
  if(i===1||i===2||i===3&&s<0)airbox(f,a,y+.111)
 }
 if(!single){
  for(const n of [-1,1])f.block(x+n*.745,y+.055,.029,.148,h-.1,.174,brown)
  if(i===3||i===4){
   f.panel(x,y+.062,.003,1.372,h-.106,0x765547,4)
   const r=dice(944+i)
   for(let k=0;k<132;k++){
    const a=x-.652+r()*1.301,b=y+.066+r()*1.993
    f.panel(a,b,.006,.009+.019*r(),.008+.103*r(),k%3?0xcda98d:0x513b32)
   }
  }else{
   if(i===0){
    for(let k=0;k<35;k++){
     const a=x-.66+.039*k,L=1.996-.031*cos(k*14)
     f.panel(a,y+.137+.017*sin(k),.024,.0391,L,0xf1f0e7,0,.73+.116*cos(k*4)+.095*sin(k*.51))
    }
    f.block(x,y+.054,.052,1.387,.081,.052,cream)
    f.block(x,y+2.121,.056,1.397,.061,.056,cream)
    V.glass.panel(x,y+.121,.075,1.325,1.997,0xadbbc5)
   }else f.panel(x,y+.07,.025,1.356,2.119,0xc3c7d2,11)
  }
 }
 f.block(x,y+h-.068,.041,W+.04,.073,.184,black)
 const p=f.p,H=y+h
 for(let j=-5;j<=5;j++){
  const u=j*W/11,l=u-W/22,r=u+W/22,D=.014
  B.poly([p(x+l,H,D),p(x+r,H,D),p(x+r*1.14,H+.394,D),p(x+l*1.14,H+.394,D)],
   j===0||abs(j)===5?0xd6be9e:j%2===0?0xa95940:0x974938,4,[0,0,.11,0,.11,.16,0,.16])
 }
}
function shell(V){
 const {B,f}=V,p=f.p
 const brick=0xaa5a43,l=-3.439,r=9.852
 f.block(3.211,2.837,-12.878,13.291,8.53,25.634,brick,2)
 f.block(-4.336,-.478,-13.757,1.81,11.783,23.963,0x914939,2)
 f.block(3.194,-.434,-21.925,13.274,3.309,7.846,0x653c2c,2)
 f.block(6.554,-.416,-9.73,6.508,3.341,16.934,0x764939,2)
 f.block(-3.368,-.561,-9.056,.137,4.807,17.99,0x844c38,2)
 f.block(3.209,3.946,-.052,r-l,6.994,.102,brick,2)
 f.block(3.209,3.966,.023,r-l,.079,.109,0x8c5843,2)
 for(const [j,y]of [4.457,7.723].entries()){
  for(const [i,x]of [-.592,4.282,8.567].entries())sash(V,x,y,i+3*j)
  for(const x of [-2.672,2.352,6.392])f.block(x,y+.096,.028,.147,.068,.074,0x44271e)
 }
 // Aged projecting cornice with paired end brackets and a copper drip edge.
 for(const [y,h,d,col]of [[10.801,.184,.138,0x574338],[10.975,.112,.247,0x705f51],[11.061,.245,.237,0x382d2c],
  [11.306,.074,.549,0x61554d],[11.38,.117,.509,0x362f30],[11.482,.079,.592,0x716961],
  [11.556,.174,.443,0x494344],[11.721,.069,.511,0x767675]]){
  f.block((l+r)/2,y,d*.5-.061,r-l+.108,h,d+.12,col,4)
 }
 for(let j=0;j<=24;j++){
  const x=l+.142+j*(r-l-.284)/24,w=j%6?.156:.227
  f.block(x,11.074,.223,w,.231,.158,0x594a41,4)
  f.block(x,11.164,.313,w,.135,.286,0x6b5e53,4)
  f.block(x,11.251,.378,w+.041,.062,.228,0x786b5e,4)
  f.block(x,11.236,.437,w,.028,.098,0x3a3331)
 }
 // Rolled roof, parapet, vents and the narrow left return by Cheapo.
 f.block(2.33,11.35,-12.718,14.94,.083,24.971,0x767376,4)
 for(const x of [-3.375,9.691]){
  f.block(x,11.288,-12.831,.16,.39,25.657,brick,2)
  f.block(x,11.667,-12.831,.198,.067,25.657,gray,4)
 }
 f.block(3.209,11.294,-25.583,13.296,.397,.179,brick,2)
 for(const [x,z]of [[-1.92,-17.41],[-.693,-17.42],[5.26,-9.384],[1.621,-11.68]]){
  f.block(x,11.376,z,.817,.439,.891,gray,7)
  f.lathe(x,z,[[.326,11.811],[.323,11.923],[0,11.923,black]],0x635f57,16)
  for(let j=-3;j<=3;j++)f.block(x+.072*j,11.923,z,.019,.008,.469,gray)
 }
 const gate=V.frame(-4.304,-.877).f
 gate.block(0,-.39,0,1.79,3.286,.136,black)
 for(let j=-8;j<=8;j++)gate.block(j*.102,-.23,.073,.036,3.113,.027,0x2a2928)
 for(const y of [.31,2.741])gate.block(0,y,.081,1.814,.113,.026,0x222122)
 gate.panel(-.366,1.364,.102,.301,.442,0xe0ded5)
 for(const y of [1.412,1.537,1.619,1.697])gate.panel(-.366,y,.108,.244,.031,y>1.634?0x8a2520:0x6d6a69)
 gate.block(-.134,1.123,.139,.036,.214,.053,gray)
 for(let j=0;j<3;j++){
  const x=-4.68+j*.28
  gate.beam([x,2.611,-.133],[x-.111,3.63,-.382],.048,black,8)
  gate.beam([x-.111,3.63,-.382],[x+.382,3.73,-.806],.048,black,8)
 }
 B.poly([p(l,2.731,-1.172),p(l,2.731,.097),p(l,4.042,.097),p(l,4.042,-1.172)],stone,4)
}

function doors(V,lights){
 const {art,f,glass,B}=V
 const granite=0x745c57,skirt=0x685451
 // Two inward angled plate-glass windows flank a tiled porch. The
 // 546 transom spans a pair of narrow sidelights and a working leaf.
 for(const s of [-1,1]){
  const l=s<0?-3.412:3.018,r=s<0?-3.026:3.31
  f.block((l+r)*.5,-.334,-.113,r-l,3.187,.319,granite,4)
  for(let j=0;j<4;j++)f.panel((l+r)*.5,.036+.665*j,.049,r-l,.01,brown)
  const [a,A,b,C]=s<0?[-3.051,-.079,-.892,-.571]:[.892,-.571,3.051,-.079]
  const {f:F,glass:G,w}=V.along(a,A,b,C)
  F.block(w/2,-.375,-.089,w+.074,.938,.248,skirt,4)
  for(let j=0;j<2;j++){
   F.panel(w/2,.021+.28*j,.039,w,.006,brown)
   F.block(w/2,.541+j*2.106,0,w+.022,.079,.115,black)
  }
  for(let j=0;j<=4;j++){
   F.panel(w*j/4,-.06,.04,.009,.601,brown)
   if(j%2)continue
   F.block(w*j/4,.571,-.028,j===2?.055:.074,2.16,.129,black)
   F.block(w*j/4,.594,.039,.024,2.118,.006,0x383432)
  }
  G.panel(w/2,.565,-.024,w,2.109,0x7f8887)
  F.block(w/2,.554,-.15,w,.045,.29,0x464143)
  const side=V.frame(.89*s,-.807,0,-s)
  side.glass.panel(0,.039,-.026,.454,2.589,0x9a9d99)
  for(const y of [.03,2.617])side.f.block(0,y,-.027,.47,.083,.14,black)
  for(const z of [-.583,-1.033])f.block(s*.877,-.073,z,.098,2.796,.148,black)
  menuBill(art,1)(F,w*(.5-s*.25),1.326,-.039,1.021,.615)
  if(s===1)continue
  menuBill(art,0)(F,w*.25,1.308,-.038,1.003,.656)
  for(let j=0;j<2;j++)menuBill(art,2)(F,w*(.25+j*.5),.68,-.039,1.004,.577)
  F.beam([.332,2.339,-.088],[.27,2.693,-.1],.006,black)
  F.beam([.661,2.339,-.088],[.746,2.693,-.1],.006,black)
  lights.plate('Open neon',274,146,c=>{
   oval(c,137,73,134,68,'#181724')
   c.lineWidth=5;c.strokeStyle='#658aff';c.stroke()
   c.shadowBlur=9;c.shadowColor='red';ink(c,'OPEN',137,80,66,216,'#ff392e')
   c.shadowBlur=0;ink(c,'OPEN',137,80,64,212,'#ffaba1','normal')
  })(F,.488,2.054,-.091,.638,.342)
 }
 f.block(0,.001,-1.072,1.815,.066,.191,0x68625a)
 f.block(0,2.143,-1.055,1.724,.111,.098,black)
 for(const s of [-1,1]){
  f.block(s*.556,.011,-1.055,.074,2.218,.113,black)
  glass.panel(s*.691,.066,-1.063,.289,2.112,0x969999)
 }
 glass.panel(0,2.222,-1.065,1.717,.481,0x999c99)
 f.block(0,2.613,-.972,1.791,.109,.201,black)
 art.plate('546 transom',174,78,c=>ink(c,'546',87,45,64,164,'#fffbf4','bold 67px Verdana'))(f,0,2.31,-1.049,.387,.162)
 // Doorbell, take-out hours, green inspection seal, downlights.
 f.block(-.914,1.052,-.502,.237,.358,.032,black)
 art.plate('Takeout note',123,176,c=>{
  rect(c,0,0,123,176,'#f6f3eb');ink(c,'PICKUP',61,46,21,112,'#411914')
  ink(c,'ORDER AT',61,96,18,101,'#222');ink(c,'COUNTER',61,121,18,101,'#222')
  rect(c,23,153,74,5,'#a24322')
 })(f,-.914,1.06,-.481,.204,.33)
 art.plate('Grade',85,153,c=>{
  oval(c,42,43,40,40,'#429361');ink(c,'✓',42,43,38,49)
  rect(c,7,93,67,39,'#317876',4);ink(c,'PICKUP',42,111,15,60)
 })(f,-.691,1.133,-1.044,.197,.331)
 f.block(0,2.677,-.406,6.128,.115,1.621,black)
 for(const x of [-2.119,-1.169,-.395,0,.395,1.169,2.119]){
  const z=abs(x)<1?-.731:-.023
  f.lathe(x,z,[[.079,2.684],[.088,2.661],[.065,2.647,0x555052],[.06,2.658],[0,2.657,0xffdea4,16]],black,15)
 }
 f.block(0,2.601,-1.02,.119,.075,.089,0x9d1919)
 f.block(0,2.573,-.971,.066,.027,.023,0xff5d23,16)
 f.beam([-3.222,.844,.015],[-3.222,.844,.113],.061,gray,14)
 f.block(-3.222,.804,.121,.071,.092,.029,0xb6b2a3)
 // Herringbone-like speckles on the small square stone tiles and a
 // shallow bevel down to the brick carriage walk.
 const p=f.p,lt=-3.071,rt=3.073
 for(let i=0;i<6;i++)for(let j=0;j<24;j++){
  const x=lt+(rt-lt)*j/24,z=.324-i*.232
  const pt=(x,z)=>p(x,z>.072?-.239*(z-.072):.001,z)
  B.poly([pt(x,z),pt(x+.256,z),pt(x+.256,z-.232),pt(x,z-.232)],0xcfbfaa,4,
   [0,0,.345,0,.345,.301,0,.301],.956+.035*sin(i*31+j))
  if(i)f.panel(x,.0012,z,.248,.001,gray)
 }
 for(let j=0;j<=10;j++)f.block(-1.273+j*.254,.001,-.516,.004,.002,1.14,gray)
 for(let i=1;i<=5;i++)f.block(0,.001,.324-.232*i,2.571,.002,.004,gray)
}
export function mass546(scene,g,mat){
 const V=frontage(scene,g,mat,spice,1024)
 V.film.opacity=.232
 // The two tree wells bracket the door. Reserve the approach, including
 // space for the inward angled display windows, before seating the racks.
 V.S.clear((x,z)=>abs(x)<.76&&z>2.424&&z<5.59)
 for(const [x,z,h,r,radius]of [[-2.986,4.401,7.43,.112,1.722],[2.767,4.327,3.751,.032,.693]]){
  V.S.tree(x,z,h/9.731)
  Object.assign(g.planted.at(-1),{kind:12,well:.662,h,r,radius,source:0,park:false,a:spice.yaw-PI})
 }
 const {f}=V,lights=panelAtlas(1024,{brightness:1.197})
 shell(V)
 doors(V,lights)
 shoes(V)
 f.block(-.078,2.713,-.051,6.708,1.214,.199,0xd3bea5,4)
 for(const x of [-2.792,-.284,2.514])f.block(x,3.394,.184,.043,.589,.051,0x3d3937)
 f.block(-.031,2.716,.177,6.328,1.004,.328,black)
 f.panel(-.031,2.755,.345,6.264,.924,0x2b2a2c,4)
 for(const y of [2.716,3.698])f.block(-.031,y,.336,6.318,.022,.037,0x3d3939)
 const title=lights.plate('Five Spices House',1008,158,masthead)
 title(f,-.031,2.738,.351,6.196,.966,0x493a2c)
 title(f,-.031,2.75,.417,6.196,.966)
 for(const x of [-3.153,3.085])for(const y of [2.793,3.637])f.block(x,y,.349,.013,.013,.019,0x998971)
 lights.finish(V.group,'546 Mass Ave · gold and neon')
 V.finish('Central Square · 546 to 550 Massachusetts Avenue',689,2,-11.5)
}
