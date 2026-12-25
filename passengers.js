import {sculpture} from './forms.js'
import {dice} from './architectural.js'
const fabric=[0x8cbdce,0xd15851,0x394258,0x396881,0xf5e1b0,0x326659,0x683a38,0xf7f5e6,0x598377,0xae9acf,0xd7a141,0x9cb1ac,0x323e53,0xb64767]
const jeans=[0x3a4b62,0x353d49,0xb5a490,0x2d2d36,0x536d85,0x344057,0x3a3c4e,0xd1c7ac]
const hair=[0x402720,0x241f1c,0xd6a769,0x533529,0x5e4032,0xbfa894,0x241d17,0xac6c42,0x38241e,0x2c2828]
const skin=[0xcc8b68,0xd2a189,0xe69974,0x815444,0xeab69a,0x573429,0xbc7656,0x9e6247,0xe8b68d,0xd89f79]
// Sculpted in the same seat frame as the driver. The hands can rest on a
// lap, hold a camera, or grip a takeaway cup. Positive gaze looks left.
export function passenger(B,f,x,y,z,seed,{size=1,turn=0,gaze=0,pose='',pfd=false,coat,cap=null,shorts,lean=0,standing=false,pack=false,indoor=false}={}){
 const r=dice(43571*seed+341),choose=a=>a[Math.floor(r()*a.length)]
 const h=choose(hair),k=choose(skin),shirt=coat||choose(fabric),pants=choose(jeans),shoe=r()>.45?0xebeae2:0x2b2e36
 const long=r()>.63,sunny=r()>.62&&!indoor,hat=cap??(r()<.272?choose(fabric):null)
 const sleeve=r()>.55,summer=shorts??(r()>.534),full=1+(r()-.48)*.251
 const {sin,cos}=Math
 const P=(a,b,d)=>f.p(x+size*(a*cos(turn)+d*sin(turn)),y+b*size,z+size*(d*cos(turn)-a*sin(turn)))
 const {loft,oval}=sculpture(B,{p:P})
 function limb(start,end,R,W,col){
  const [X,Y,Z]=start.map((v,i)=>end[i]-v)
  const l=Math.hypot(X,Z)||1,H=Math.hypot(X,Y,Z)
  const u=X/l,v=Z/l
  const U=X||Z?v:1,V=X||Z?-u:0
  const A=V*Y/H,C=-U*Y/H,D=(U*Z-V*X)/H
  const at=([x,y,z],s,t)=>P(x+s*(U*cos(t)+A*sin(t)),y+s*D*sin(t),z+s*(V*cos(t)+C*sin(t)))
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3,b=a+Math.PI/3
   B.poly([at(start,R,a),at(start,R,b),at(end,W,b),at(end,W,a)],col)
  }
 }
 const toes=(r()-.5)*.146,body=.515+(.5-r())*.051
 for(let s of [-1,1]){
  const X=s*.123
  const bend=toes*s
  const a=[s*.086,.083,0],b=standing?[X,-.332,-.023+bend]:[X,.058,-.376+bend]
  const c=standing?[X*1.19,-.773,.043+1.829*bend]:[X*.96,-.341,-.437-bend]
  limb(a,b,.096,.073,pants);oval(...b,.071,.071,.068,summer?k:pants,7,4)
  limb(b,c,.067,.044,summer?k:pants)
  oval(c[0],c[1]-.038,c[2]-.047,.061,.067,.131,shoe,8,4)
  oval(c[0],c[1]-.076,c[2]-.062,.063,.026,.136,0xc9c8bd,8,4)
 }
 const mantle=(z)=>z-lean
 loft('y',[[0,.021,.003,.143,.105],[0,.152,0,.174*full,.127],[0,.226,-lean*.3,.154*full,.106,shirt],
  [0,body-.154,mantle(0),.178*full,.131,shirt],[0,body-.067,mantle(.002),.197*full,.102,shirt],
  [0,body-.018,mantle(0),.157,.097,shirt],[0,body+.014,mantle(0),.07,.057,shirt]],pants,10)
 if(pfd){
  loft('y',[[0,.216,-.042,.179,.148],[0,.259,-.036,.191,.157],[0,body-.051,mantle(-.017),.195,.152],[0,body+.017,mantle(0),.108,.119]],0xe26336,9)
  loft('y',[[0,.315,-lean*.7-.024,.208,.17],[0,.343,-lean*.7-.024,.207,.171]],0x343638,10)
 }
 for(const s of [-1,1]){
  const a=[s*.176*full,body-.08,mantle(0)],photo=pose==='photo'
  const down=standing&&!photo&&pose!=='phone'&&(pose!=='cup'||s<0)
  const b=[s*.217,photo?.367:.209,mantle(photo?-.195:down?.023:-.084)]
  const c=down?[s*.246,-.045,mantle(-.042)]:pose==='phone'?[s*.069,.311,mantle(-.248)]:photo?[s*.088,.644,mantle(-.218)]:[s*.081,pose==='cup'&&s===1?.313:.14,mantle(-.242)]
  const wave=pose==='wave'&&s>0,cheer=pose==='cheer'
  if(wave||cheer||pose==='dance'){
   const raised=wave||cheer
   b.splice(0,3,s*(raised?.298:.253),raised?.568:.278,mantle(raised?-.067:-.124))
   c.splice(0,3,s*(raised?.327:.156),raised?.825:.433,mantle(raised?-.098:-.297))
  }
  oval(...a,.062,.065,.065,shirt,7,4);limb(a,b,.067,.046,shirt)
  oval(...b,.047,.048,.044,shirt,6,4);limb(b,c,.048,.031,sleeve?shirt:k)
  oval(...c,.038,.048,.05,k,6,4)
 }
 if(standing){
  loft('y',[[0,.103,-.002,.173*full,.137],[0,.121,-.006,.174*full,.137],[0,.215,-lean*.24,.16*full,.115]],shirt,11)
  if(pack){
   const bag=choose(jeans)
   oval(0,.281,.171-lean,.17,.223,.116,bag,9,6)
   oval(0,.22,.259-lean,.147,.113,.047,0x222935,8,5)
   for(const s of [-1,1]){
    limb([s*.115,.462,mantle(.09)],[s*.115,.48,mantle(-.083)],.024,.023,bag)
    limb([s*.115,.48,mantle(-.083)],[s*.154,.19,mantle(-.069)],.021,.022,bag)
   }
  }
  if(pose==='phone'){
   const face=[[-.047,.264,-.281],[.047,.264,-.281],[.047,.401,-.341],[-.047,.401,-.341]]
   B.poly(face.map(([a,b,c])=>P(a,b,c-lean)),0x171b23)
   B.poly(face.map(([a,b,c])=>P(a*.9,.331+(b-.331)*.84,c-lean+.007)),0x578ab1)
  }
 }
 if(pose==='cup'){
  loft('y',[[.035,.226,mantle(-.269),.032,.032],[.035,.389,mantle(-.269),.044,.044],[.035,.411,mantle(-.269),.047,.047,0xffecda]],0xaa5831,8)
  limb([.035,.366,mantle(-.269)],[.059,.506,mantle(-.226)],.006,.006,0xe9823f)
 }
 if(pose==='photo'){
  const shape=[[-.083,.612],[-.082,.717],[.082,.715],[.083,.612]]
  for(const d of [-.243,-.203])B.poly(shape.map(([X,Y])=>P(X,Y,mantle(d))),0x252425)
  limb([0,.664,mantle(-.227)],[0,.664,mantle(-.316)],.038,.049,0x111922)
  oval(0,.665,mantle(-.319),.034,.034,.008,0x36566b,8,4)
 }
 const a=gaze+(r()-.5)*.38
 const face=sculpture(B,{p:(x,y,z)=>P(x*cos(a)+z*sin(a),body+y,mantle(z*cos(a)-x*sin(a)-.017))})
 face.loft('y',[[0,-.021,0,.057,.058],[0,.109,0,.059,.062],
  [0,.125,-.037,.078,.082],[0,.17,0,.095,.104],[0,.237,.009,.094,.104],[0,.293,.009,.047,.052]],k,10)
 face.oval(0,.263,.017,.104,.092,.119,h,9,5)
 face.oval(0,.218,.072,.093,.101,.061,h,8,5)
 if(long)face.oval(0,.125,.105,.1,.156,.062,h,8,5)
 face.oval(0,.17,-.102,.017,.025,.027,k,6,4)
 for(let s of [-1,1]){
  face.oval(.091*s,.181,.011,.013,.029,.021,k,6,4)
  if(long)face.oval(.089*s,.124,.042,.026,.125,.048,h,7,4)
  face.oval(s*.042,.198,-.09,sunny?.044:.009,sunny?.023:.008,.009,sunny?0x172531:0x403125,7,4)
 }
 face.oval(0,.145,-.108,.022,.006,.005,0x984c44,6,4)
 if(hat){
  face.loft('y',[[0,.227,.004,.107,.126],[0,.277,.008,.109,.126],[0,.352,.014,.069,.077],[0,.371,.012,.01,.01]],hat,9)
  face.oval(0,.239,-.103,.097,.015,.103,hat,9,4)
 }
}
