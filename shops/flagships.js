import {ink,rect} from '../panels.js'
import {lettering} from './signs.js'
import {mannequin} from './showcases.js'
import {dice} from '../architectural.js'
import {dotDisplay} from './dotDisplay.js'
import {berkleeSpecial} from './berklee.js'
import {plazaFlagship} from './parkPlaza.js'
import {bayFeature} from './bayVillage.js'
import {hillLandmark,dunkin} from './hill.js'
import {fenwayLandmark} from './fenway.js'
import {downtownLobby} from './theater.js'
import {gardenEnd} from './arlington.js'
import {courtyard} from './hundred.js'
import {hynes} from './hynes.js'
import {engineHouse} from './engineHouse.js'
import {balustrade} from './elevations.js'
import {exeterShop} from './exeter.js'
import {landwer} from './finishBlock.js'

const {sin,cos,PI,round,min,max}=Math
const iron=0x263036,smoke=0x435058,white=0xf6f4ea,warm=0xffecd0,oak=0xc69454,metal=0xb7bdb8,edge=0x8c9ea5
const aqua=0x90bcc2,azur=0x4c858d,sand=0xc8b899,stone=0xd0c6af

// Full-depth rooms replace the survey shell at all of the visible floors.
// The shadow behind the leading edge of a slab is especially visible at dusk.
export function atrium(ctx,q,w=q.width,high=q.cut){
 const {r}=ctx,D=-q.depth
 r.block(0,-.292,D/2,w,.36,-D+.843,stone)
 r.block(0,high-.181,D/2,w,.302,-D+.323,0x968e83)
 for(const d of [-1,1])r.block(d*(w*.5-.12),.01,D/2,.281,high,-D+.473,0xb6afa5)
 r.block(0,-.081,D,w,high+.437,.297,0x727473)
}

export function glassWall({f,glass},x,y,z,w,h,n,k,c=metal,thick=.065){
 glass.panel(x,y,z,w,h,white)
 for(let j=0;j<=n;j++)f.block(x+w*(j/n-.5),y,z,thick,h,.165,c)
 for(let j=0;j<=k;j++)f.block(x,y+h*j/k,z,w,thick,.159,c)
}

export function glassEntry({f,glass},x,y,z,n,w,h,c=metal){
 const {block}=f
 for(let j=0;j<=n;j++){
  block(x+w*(j/n-.5),y,z,.078,h,.151,c)
  if(j===n)continue
  const a=x+w*((j+.5)/n-.5),b=a+(j%2?-1:1)*(w/(2*n)-.173)
  block(a,y+.054,z,w/n,.104,.165,c)
  block(a,y+h-.106,z,w/n,.091,.123,c)
  glass.panel(a,y+.158,z,w/n-.077,h-.253,white)
  block(b,y+.787,z+.177,.033,.809,.049,c)
  for(const Y of [.852,1.539])block(b,y+Y,z+.086,.039,.033,.191,c)
 }
 block(x,y+h,z,w+.374,.064,.293,c)
}
function glassSpiral({r,rooms:B},xc,zc,start,high){
 const {beam}=r
 const count=48,sweep=3.31*PI
 const step=sweep/count,delta=high/count
 // The treads are trapezoids spanning two concentric curved stringers.
 const at=(a,r,y)=>[xc+r*cos(a),y,zc+r*sin(a)]
 const tint=0x729399,light=0x93b0b7
 for(let i=0;i<count;i++){
  const a=i*step-.823,b=a+step,y=start+delta*i
  const p0=at(a,1.026,y),p1=at(a,2.527,y),p2=at(b,2.527,y),p3=at(b,1.026,y)
  const world=p=>r.p(...p)
  B.poly([p0,p1,p2,p3].map(world),i%3?light:metal)
  B.poly([p0,p1,at(a,2.527,y-.065),at(a,1.026,y-.065)].map(world),0x58868c)
  for(const rad of [1.026,2.527]){
   B.poly([at(a,rad,y-.17),at(a,rad,y),at(b,rad,y+delta),at(b,rad,y+delta-.17)].map(world),tint)
   beam(at(a,rad,y+1.034),at(b,rad,y+delta+1.034),.028,edge,4)
   if(i%3===0)beam(at(a,rad,y-.03),at(a,rad,y+1.034),.025,edge,4)
  }
 }
}
function technology(ctx,q){
 const {f,r,signs,detail,glass}=ctx,{width:w,cut:H,depth:d}=q
 const rnd=dice(911)
 const {block,beam}=f
 atrium(ctx,q)
 // Set back the three-story glazing and bring a pair of dark limestone
 // cheeks forward, framing a transparent cantilevered canopy.
 for(const a of [-1,1]){
  block(a*(w/2-.163),-.173,.105,.366,H+.137,.666,0xa9a59d,6)
  block(a*(w/2-.168),.053,.147,.186,H-.323,.648,iron)
 }
 glassWall(ctx,0,3.044,.096,w-.656,H-3.167,8,4,edge,.042)
 for(const s of [-1,1])glassWall(ctx,s*(w/2+4.63)*.5,.097,.123,w/2-5.02,2.941,2,1,edge,.057)
 glassEntry(ctx,0,.119,.122,8,9.235,2.882)
 for(let i=0;i<9;i++){
  const x=(w-.667)*(i/8-.5)
  for(let j=1;j<5;j++){
   const y=3.044+j*(H-3.167)/4
   for(const s of [-1,1])block(x+s*.079,y-.089,.139,.047,.052,.116,metal)
  }
  if(i%2===0&&i>0&&i<8){
   block(x,2.998,-.437,.127,H-3.291,.918,0x758a90)
   block(x,3.045,.038,.042,H-3.374,.031,metal)
  }
 }
 block(0,2.994,.798,9.961,.047,1.449,edge)
 for(let j=-4;j<=4;j++)beam([j*1.023,3.087,1.518],[j*1.023,3.745,.136],.028,metal)
 // Central two-flight spiral framed by interrupted mezzanines.
 glassSpiral(ctx,.06,-6.235,.236,8.962)
 for(let j=0;j<3;j++){
  const y=.084+j*4.493
  r.block(0,y-.133,-1.779,w-.467,.161,2.93,metal)
  r.block(0,y-.129,-d+1.694,w-.47,.154,3.269,metal)
  if(j>0){
   r.block(0,y-.255,-.354,w-.599,.328,.246,edge)
   for(let k=-7;k<=7;k++)r.block(k*1.066,y,-.435,.038,1.041,.048,metal)
   r.block(0,y+1.043,-.432,w-.736,.037,.04,metal)
  }
  for(const s of [-1,1])r.block(s*5.532,y-.133,-6.015,5.219,.164,6.59,metal)
  for(let i=0;i<8;i++){
   const x=(i-3.5)*1.912
   r.block(x,y+4.026,-5.782,1.748,.091,10.472,white,32)
   r.block(x,y+3.956,-.768,1.752,.07,.183,white,32)
   r.block(x,y,-11.874,1.86,3.723,.32,0xa7a8a4)
   r.panel(x,y+1.221,-11.693,1.59,1.673,[0x181b28,0x29606e,0x783f46,0x908a74][i%4])
  }
  for(let s of [-1,1])for(let k=0;k<3;k++){
   const x=s*5.184,z=-1.735-k*4.051
   r.block(x,y+.828,z,3.778,.089,1.569,oak)
   for(let a of [-1,1])r.block(x+a*1.699,y,z,.107,.883,1.461,oak)
   for(let i=-1;i<=1;i++){
    const a=x+i*1.093
    r.block(a,y+.946,z,.117,.259,.101,metal)
    r.block(a,y+1.05,z,.77,.484,.062,0x22272b)
    r.panel(a,y+1.073,z+.038,.736,.432,[0x537497,0xb8576b,0x448c85][(i+j+k+7)%3],32)
    detail.block(a,y+.93,z+.358,.448,.016,.142,0xeae9e6)
    detail.block(a+.279,y+.93,z+.343,.063,.031,.104,metal)
   }
   if(rnd()>.45)mannequin(detail,x+s*1.043,z-1.14,y,1.71,0x27528f,0x323233)
  }
 }
 const logo=lettering(signs,q,3.46,3.411,{sign:'',mark:'apple',transparent:true})
 logo(f,0,8.794,.328,4.337,3.094)
 block(0,H-.157,-.051,w,.434,.578,0xb6bdc1)
 for(let j=-3;j<=3;j++){
  const x=j*2.224,z=3.777
  f.lathe(x,z,[[.113,-.088],[.116,.068],[.089,.816],[.075,.847],[.01,.857]],0x8f9394,10)
  if(Math.abs(j)>1){
   f.beam([x-.361,.038,z],[x-.361,.684,z],.028,iron)
   f.beam([x-.361,.684,z],[x+.361,.684,z],.028,iron)
   f.beam([x+.361,.684,z],[x+.361,.038,z],.028,iron)
  }
 }
}


function sport(ctx,q){
 const {f,r,detail,signs,print}=ctx,{width:w,cut:H}=q
 const {block}=f,green=0x39d37c,tile=0xb3a995
 const right=w*.5,left=-right
 atrium(ctx,q)
 // The darker entrance surround stands proud of the glazed corner.
 const badge=signs.plate('house-of-sport',746,221,(c,W,H)=>{
  rect(c,0,0,W,H,'#141b21')
  ink(c,'DICK’S',375,83,159,427,'#f9f5ee','900 155px Impact,Arial Black,sans-serif')
  ink(c,'HOUSE OF SPORT  •  BOSTON',373,187,39,679,'#f0eee0','900')
  c.fillStyle='#ff7c23';c.beginPath();c.arc(501,32,21,0,PI*2);c.fill()
  c.strokeStyle='#a8411c';c.lineWidth=2
  c.beginPath();c.arc(488,19,23,.01,1.581);c.stroke()
  c.beginPath();c.moveTo(489,49);c.lineTo(512,15);c.stroke()
 })
 for(const a of [-1,1]){
  block(a*18.293,3.811,.144,19.112,H-3.05,.554,tile,2)
  block(a*9.303,-.067,.844,1.206,H+1.859,2.517,iron,6)
  block(a*9.36,.07,1.936,.077,H+1.403,.537,0x171718)
  block(a*9.407,2.429,2.079,1.107,.055,.062,0xb59c60)
  for(let j=0;j<3;j++){
   const x=a*(14.266+j*4.332)
   block(x,3.92,.431,2.412,H-3.103,.129,smoke)
   for(let row=0;row<3;row++)for(const col of [-1,1]){
    f.panel(x+col*.599,4.193+3.049*row,.506,1.123,2.956,green,16)
   }
  }
  block(a*18.81,3.561,.269,18.123,.579,.586,iron,6)
  block(a*18.716,H+.427,.159,18.122,.547,.855,metal)
  const z=.187
  glassWall(ctx,a*17.868,.132,z,15.473,3.495,8,1,iron)
  block(a*10,.087,z,.477,3.566,.403,iron)
  block(a*26.51,-.141,.066,2.794,3.875,.833,a===1?iron:0x433d39,2)
  r.block(a*18.355,.173,-3.521,17.016,3.824,.114,0x29473c)
  r.block(a*18,3.416,-1.681,17.125,.123,3.522,0xf8f7df,32)
  for(let j=0;j<3;j++){
   const x=a*(12.627+5.15*j)
   r.block(x,.068,-1.399,3.171,.225,1.78,metal)
   mannequin(r,x-.706,-1.344,.308,1.798,[0x23673c,0x3d497d,0x8d2428][j],0x333439,a*.26)
   mannequin(r,x+.763,-1.693,.312,1.82,[white,0x285a3d,0x292d34][j],0x393e45,-a*.38)
   const poster=print.plate('sport-window-'+j,183,223,(c,W,H)=>{
    rect(c,0,0,W,H,['#1a5039','#365077','#872c2c'][j])
    rect(c,7,6,W-14,7,'#efe7d7');rect(c,7,H-14,W-14,7,'#efe7d7')
    ink(c,['BOSTON','NEW ENGLAND','BOSTON'][j],91,38,25,166,'#f2ebc7','900')
    ink(c,['33','12','34'][j],93,125,125,160,'#f4f2ee','900')
   })
   poster(r,x,.258,-3.412,2.585,2.849,white)
   for(let i=-1;i<=1;i++){
    const a=x+i*.341
    detail.lathe(a,-.521,[[.029,.156],[.119,.258],[.091,.337],[.035,.357]],0xc27728,7)
   }
  }
 }
 // Atrium, column lights, a ring of upper floor sports displays and a
 // miniature climbing wall seen through the six tall entrance panes.
 block(0,9.761,1.511,18.226,4.711,1.286,iron,6)
 badge(f,0,9.845,2.159,17.588,4.452)
 for(let j=0;j<8;j++)block((j-3.5)*2.204,9.698,1.611,1.862,.078,.144,white,16)
 block(0,3.493,.915,17.263,.344,2.37,iron)
 glassWall(ctx,0,3.808,.311,17.752,6.044,10,2,smoke,.076)
 for(const a of [-1,1]){
  glassWall(ctx,a*6.994,.138,.229,3.815,3.417,2,1,iron)
  r.block(a*6.627,4.012,-4.402,4.436,.265,8.298,0xd0c1a8)
  r.block(a*6.672,4.393,-1.69,4.382,.082,1.427,white,32)
  for(let j=0;j<3;j++)mannequin(detail,a*(4.846+j*1.329),-1.819,4.49,1.873,[0x439258,0xb64234,0x336592][j],smoke)
  balustrade(r,a*6.503,4.24,-.701,4.519,.934,edge)
 }
 glassEntry(ctx,0,.138,.109,8,10.216,3.249,iron)
 for(const side of [-1,1]){
  r.block(side*5.772,.142,-3.872,2.356,1.162,2.828,oak)
  r.block(side*5.772,1.238,-3.872,2.476,.176,2.856,0x3b4442)
  for(let i=0;i<4;i++)r.block(side*(5.14+i*.441),1.402,-3.322,.219,.321,.288,0xb38145)
  for(let i=0;i<3;i++)r.block(side*(3.938+i*1.681),.15,-5.648,.304,9.621,.338,0xd2c6aa)
  const pennant=print.plate('pennants'+side,169,259,(c,W,H)=>{
   rect(c,0,0,W,H,side>0?'#226848':'#b13534')
   ink(c,'BOSTON',84,51,34,146,'#fff6e9','900')
   ink(c,side>0?'18':'9',84,134,116,135,'#fff6e9','900')
   ink(c,'CHAMPIONS',84,209,21,148,'#f3d085','bold')
  })
  pennant(r,side*2.782,5.091,-3.567,1.62,3.009)
  r.block(side*2.782,8.088,-3.559,1.792,.055,.065,0xccae6b)
  r.block(side*2.782,8.138,-3.557,.03,1.686,.042,metal)
 }
 for(let j=0;j<9;j++)r.block((j-4)*1.823,9.771,-4.419,.259,.084,8.637,white,32)
 r.block(0,0,-7.369,7.462,9.743,.861,0x9f8265)
 const rnd=dice(3421)
 for(let i=0;i<83;i++)r.block((rnd()-.5)*7,.453+rnd()*8.857,-6.871,.117+.112*rnd(),.077+rnd()*.159,.248,[0xeabba4,0xb84422,0x427e50,0x4465aa][i%4])
 // Side return on Ring Road
 const a=q.u,b=q.v,x=w*.5+.169
 const wall=ctx.B.frame(q.x+x*a,q.z+x*b,b,-a,q.datum)
 wall.block(12.381,-.13,0,24.962,13.761,.587,tile,2)
 wall.block(12.269,3.497,.32,24.717,.416,.167,iron)
 wall.panel(12.211,.08,.337,24.224,3.393,0xf8ebe2,11)
 for(let j=0;j<14;j++)wall.block(.171+1.814*j,.084,.339,.079,3.395,.119,iron)
 wall.panel(2.584,3.991,.337,4.871,9.23,0xf6efea,11)
 for(let j=0;j<3;j++)wall.block(.124+2.462*j,3.954,.366,.114,9.338,.122,metal)
 wall.block(2.584,8.091,.377,4.873,.197,.149,metal)
 badge(wall,13.477,6.671,.344,9.821,3.255)
}

function concourse(ctx,q){
 const {f,r,signs}=ctx
 const {width:w,cut:H}=q
 atrium(ctx,q)
 for(const a of [-1,1]){
  f.block(a*(w*.5-.145),-.066,.633,.584,H+.036,2.463,smoke)
  for(let j=0;j<5;j++){
   const z=-(j+.51)*1.947
   r.lathe(a*4.713,z,[[.296,.034],[.297,10.993]],white,10)
   r.block(a*3.277,8.424,z,3.762,.311,.303,white)
   r.block(a*3.277,8.391,z,2.201,.071,.383,0xf6e6c5,16)
  }
  r.block(a*4.312,.818,-8.993,1.363,2.92,.238,0x91593b)
 }
 glassEntry(ctx,0,.147,.218,8,10.746,3.047,iron)
 glassWall(ctx,0,3.241,.328,w-.424,H-3.202,5,4,smoke,.067)
 for(let j=0;j<7;j++)f.block((j-3)*2.592,3.18,2.392,.117,.237,4.546,iron)
 f.block(0,3.433,2.33,15.802,.072,4.619,0x547571)
 f.block(0,3.282,4.598,15.826,.154,.158,iron)
 const text=lettering(signs,q,15.463,1.407,{transparent:true,sign:'P R U D E N T I A L   C E N T E R',font:'condensed',ink:0xede4d0})
 text(f,0,3.267,4.698,15.221,1.498)
}

export function flagship(ctx,q){
 if(dotDisplay(ctx,q,glassEntry,glassWall,atrium))return true
 if(plazaFlagship(ctx,q,glassEntry,glassWall,atrium))return true
 if(bayFeature(ctx,q,glassEntry,glassWall,atrium))return true
 if(hillLandmark(ctx,q,atrium,glassWall))return true
 if(fenwayLandmark(ctx,q,glassEntry,glassWall,atrium))return true
 if(downtownLobby(ctx,q,glassEntry,glassWall))return true
 if(gardenEnd(ctx,q,glassEntry,glassWall))return true
 if(berkleeSpecial(ctx,q,glassEntry))return true
 switch(q.opt.design){
  case 'landwer':landwer(ctx,q,glassEntry);return true
  case 'exeter':exeterShop(ctx,q,glassEntry,glassWall,atrium);return true
  case 'engine':case 'station':engineHouse(ctx,q);return true
  case 'courtyard':courtyard(ctx,q,glassEntry,glassWall);return true
  case 'hynes':hynes(ctx,q,glassWall,glassEntry);return true
  case 'glass':technology(ctx,q);return true
  case 'field':sport(ctx,q);return true
  case 'backCoffee':boylstonCoffee(ctx,q);return true
  case 'chase':case 'chaseBay':case 'serviceBay':centreRow(ctx,q);return true
  case 'arcade':concourse(ctx,q);return true
 }
 return false
}

// West side of Copley Square. Gray painted wood and a short orange
// drip rail, beside the separate narrow upper-floor entrance to 715.
function boylstonCoffee(ctx,q){
 const {f,signs}=ctx,{block}=f,w=q.width
 const base=0x898777,pale=0xb2ad98,wood=0x373329
 block(0,-.309,0,w,.451,.743,0xa19c94,4)
 for(const x of [-3.599,-2.158,3.481]){
  block(x,.032,0,.35,4.072,.633,base)
  block(x,.064,.291,.406,.2,.143,0xc0b8a4)
  block(x,.343,.341,.25,1.964,.062,0x767564)
  block(x,2.611,.323,.378,.116,.113,pale)
 }
 block(0,2.722,.042,w,1.393,.594,base)
 block(0,3.878,.237,w+.034,.124,.512,pale)
 block(0,4.015,.343,w+.189,.114,.528,pale)
 glassEntry(ctx,-2.873,.092,-.234,1,1.077,2.107,wood)
 block(-2.883,2.249,.234,1.162,.488,.189,wood)
 const addr=signs.plate('715',156,68,(c,w,h)=>ink(c,'715',w/2,h/2,57,145,'#eacf84','bold 61px Georgia'))
 addr(f,-2.885,2.288,.349,.873,.403)
 glassEntry(ctx,-1.012,.094,.025,2,1.995,2.616,0x2c2b22)
 glassWall(ctx,1.691,1.108,.013,3.319,1.614,2,1,wood,.075)
 block(1.697,-.083,.117,3.393,1.184,.334,base)
 for(const x of [.903,2.487]){
  block(x,.182,.308,1.47,.82,.068,pale)
  block(x,.251,.352,1.381,.697,.073,base)
 }
 block(1.715,1.07,.202,3.423,.085,.513,pale)
 block(.658,2.573,.226,5.315,.154,.652,0xce591c,32)
 block(.658,2.534,.525,5.351,.046,.106,0xe48636)
 block(.658,2.525,.34,5.181,.022,.216,0xffedde,16)
 dunkin(signs,f,.719,2.972,.348,3.019,.632)
}
function centreRow(ctx,q){
 const {f,r,signs}=ctx,{width:w}=q,{block}=f
 const front=q.opt.design==='chase',service=q.opt.design==='serviceBay'
 atrium(ctx,q)
 const limestone=0xbbb2aa,steel=0xb7b8bb
 const y=q.cut
 block(0,y-.16,.104,w,q.height-y+.164,.456,limestone,5)
 block(0,-.238,-.052,w,.322,.851,0xb7b1a9,4)
 if(service){
  const h=3.939
  block(0,h,.101,w,y-h,.44,limestone,5)
  for(const [x,a]of [[-5.577,.724],[-3.255,1.041],[5.266,1.306]]){
   block(x,-.063,.049,a,h+.109,.547,limestone,5)
   block(x,-.081,.083,a,.328,.608,edge)
  }
  block(-4.417,2.656,.057,1.735,1.343,.489,limestone,5)
  r.block(-4.42,-.1,-1.804,1.654,3.312,.113,0x322e29)
  r.block(-3.249,.062,-6.417,.912,3.879,13.147,0x988c7a)
  for(const k of [0,1]){
   const a=k?4.346:-2.117
   r.block(a,.041,-6.262,.733,.186,12.571,stone)
   if(!k)for(const Y of [.724,1.045])r.beam([a,Y,-.187],[a,Y,-12.856],.026,edge,7)
  }
  r.block(1.061,.025,-12.545,7.924,4.216,.533,0x16191b)
  r.block(.907,3.88,-6.438,8.651,.209,13.179,0x655d53)
  r.beam([-1.877,3.392,-.283],[-1.877,3.392,-12.852],.311,metal,14)
  for(let j=0;j<7;j++){
   const z=-.438-j*1.86
   r.beam([-1.877,3.392,z],[-1.877,3.392,z+.063],.337,smoke,14)
   r.beam([-2.115,.199,z],[-2.115,1.042,z],.018,edge,5)
   for(const x of [-.171,2.807])r.block(x,3.861,z,.264,.071,.526,0xfff8da,16)
  }
  const sign=signs.plate('Service entrance',140,111,(c,w,h)=>{
   rect(c,0,0,w,h,'#2d2625')
   ink(c,'SERVICE',70,36,23,117)
   ink(c,'ENTRANCE',70,69,23,122)
  })
  sign(f,-3.27,1.751,.341,.741,.571)
  return
 }
 for(const x of [-1,1]){
  block(x*(w/2-.357),-.03,.047,.748,y+.034,.569,limestone,5)
  block(x*(w/2-.357),-.083,.134,.766,.311,.463,edge)
 }
 const silver=0xc9cbd2
 block(0,2.585,.296,w-.811,1.958,.589,silver)
 for(let i=0;i<=5;i++)block((w-.832)*(i/5-.5),2.594,.591,.027,1.928,.016,0x61646d)
 if(front){
  glassEntry(ctx,0,.052,-.639,2,2.234,2.464,steel)
  for(const k of [-1,1]){
   glassWall(ctx,k*1.664,.101,-.629,1.034,2.425,1,1,steel)
   block(k*2.615,-.026,-.18,.963,2.701,1.118,limestone,5)
  }
 }else glassWall(ctx,0,.111,-.023,w-1.504,2.491,4,1,steel,.113)
 const word=signs.plate('Chase Bank',413,91,(c,w,h)=>ink(c,'CHASE',206,48,81,389,'#fffcf9','bold 85px Arial'))
 if(front)word(f,-.309,3.201,.644,3.491,.739)
 const X=front?1.795:-2.132
 for(let j=0;j<4;j++){
  const p=(x,y)=>{
   const a=PI*j/2
   return f.p(X+x*cos(a)-y*sin(a),3.56+x*sin(a)+y*cos(a),.668)
  }
  ctx.B.poly([p(-.429,.139),p(-.19,.392),p(.169,.392),p(.169,.139)],0x033189,32)
  ctx.B.poly([p(-.428,.129),p(-.204,.129),p(-.204,-.157),p(-.428,.018)],0x194588,32)
 }
 for(const k of [-1,0,1]){
  r.block(k*1.381,.01,-2.421,.866,1.746,.611,0x302d2e)
  r.panel(k*1.381,1.112,-2.097,.364,.276,0x3188be,16)
 }
}
