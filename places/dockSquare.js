import {bronze,sculpture} from '../forms.js'
import {site,bench,shrub} from '../publicWorks.js'
import {acorn} from '../parks.js'
import {bicycle} from '../bicycles.js'
import {type} from './redSign.js'

const {sin,cos,PI}=Math
const grey=0x938f86,rough=0xafa998,polished=0x695f58,polled=0x544f4e,iron=0x28252a
const X=5.67,Z=81.98,height=3.048
// Stone dimensions in metres, converted from 9', 4'3", 3' and 3'8".
// Roll the top of each corner guard down onto a tapered shaft.
function base(V){
 const {S,B,art}=V,f=S.ground(X,Z)
 const faces=[[1,0],[0,1],[-1,0],[0,-1]]
 function ledge(r,R,b,t,c){
  for(const [a,d]of faces){
   const g=S.ground(X,Z,a,d)
   B.poly([g.p(-r,b,r),g.p(r,b,r),g.p(R,t,R),g.p(-R,t,R)],c,4,[0,0,r,0,R,t-b,0,t-b])
  }
 }
 function block(y,r,h,c){f.block(0,y,0,r*2,h,r*2,c,4)}
 block(-.099,1.372,.373,grey)
 block(.274,1.341,.027,polled)
 block(.301,1.354,.157,rough)
 ledge(1.354,.682,.458,.657,rough)
 block(.654,.684,.061,polished)
 for(const [i,[a,d]]of faces.entries()){
  const r=S.ground(X,Z,a,d)
  r.block(0,.317,1.358,.013,.135,.008,polled)
  r.beam([0,.46,1.354],[0,.659,.681],.0064,polled,4)
  const x=1.398*(a-d),z=1.398*(a+d)
  f.lathe(x,z,[[.233,0],[.209,.301],[.188,.31,polled],[.195,.332],[.176,.593],
   [.165,.605,polled],[.175,.632],[.162,.705],[.105,.78],[.051,.808],[0,.813]],grey,14,4)
  S.post(X+x,Z+z,.192)
  for(let k=-1;k<=1;k++)S.post(X+1.081*(a*k-d),Z+1.081*(a+d*k),.369)
  const inscription=[['S A M U E L   A D A M S','1722    –    1803'],['A  P A T R I O T','G O V E R N O R'],
   ['E R E C T E D','A. D.   1880'],['A   S T A T E S M A N','I N C O R R U P T I B L E']][i]
  for(const [j,line]of inscription.entries()){
   const w=j?.595:.802,y=1.985-.166*j
   type(art,line,'#ab9f87','bold 34px Georgia',360,47)(r,0,y,.459,w,.106)
   type(art,line,'#392f27','bold 34px Georgia',360,47)(r,.003,y+.005,.462,w,.106)
  }
 }
 S.post(X,Z,.95)
 block(.714,.648,.236,polished)
 block(.95,.651,.058,polled)
 ledge(.651,.513,1.008,1.292,polished)
 block(1.292,.503,.046,polled)
 block(1.338,.481,.042,grey)
 block(1.38,.46,1.02,polished)
 block(2.4,.452,.025,polled)
 block(2.425,.457,.185,polished)
 block(2.61,.49,.051,polled)
 ledge(.487,.558,2.661,2.736,polished)
 block(2.736,.559,.071,polled)
 ledge(.559,.399,2.807,2.863,polished)
 block(2.863,.393,height-2.863,polished)
}
const patina=0x516153,brown=0x786042,bronzed=0x645537,moss=0x54604c
const gold=0xae8b51,fold=0x423a2b,shine=0x8c754a
function statue(V){
 const metal=bronze('Dock Square · bronze casting',V.group)
 const B=metal.B,[x,z]=V.S.world(X,Z),S=site(B,null,x,z,-.12455+PI/2)
 const f=S.F(0,0,1,0,V.S.Y(X,Z)+height),{oval,loft}=sculpture(B,f)
 function pill(a,b,r,c=bronzed){
  f.beam(a,b,r,c,8)
  for(const p of [a,b])oval(...p,r,r,r,c,6,4)
 }
 f.block(0,0,0,.721,.073,.686,bronzed)
 f.block(0,.072,0,.713,.041,.667,moss)
 // Forward toe projects over the self-base. The other leg bears the weight.
 for(const side of [-1,1]){
  const a=side<0?-.284:.201,z=side<0?.144:-.123
  const b=side<0?-.171:.176,k=a*.66+b*.34
  f.block(a,.106,z-.068,.131,.073,.152,fold)
  loft('z',[[a,.196,z-.152,0,0],[a,.197,z-.106,.077,.081],[a,.202,z+.031,.089,.095],
   [a+.016*side,.173,z+.166,.083,.059],[a+.04*side,.161,z+.272,.081,.049],
   [a+.042*side,.157,z+.31,.039,.033],[a+.045*side,.159,z+.314,0,0]],fold)
  f.block(a,.249,z+.129,.139,.029,.071,shine)
  f.block(a,.273,z+.129,.073,.016,.052,fold)
  loft('y',[[a,.192,z,.06,.084],[a,.317,z,.061,.079],[a,.41,z-.014,.058,.08],
   [k,.58,z-.018,.092,.107],[k,.684,z-.024,.096,.113],[k,.783,z-.012,.074,.091],
   [k,.871,z,.077,.101],[b,.946,z+.017,.103,.113],[b,1.023,z+.017,.112,.114]],patina)
  loft('y',[[k,.78,z,.082,.103],[k,.811,z,.091,.113],[k,.844,z,.095,.114,fold],
   [b,.888,z+.022,.101,.114],[b,.939,z+.035,.121,.131],[b,.989,z+.038,.118,.129,shine],
   [b,1.151,z*.906,.141,.155],[b*.796,1.36,z*.55,.153,.187]],bronzed)
  oval(k+.103*side,.851,z,.022,.051,.031,gold)
 }
 loft('y',[[.01,1.177,.013,.13,.14],[.032,1.297,.013,.261,.19],
  [.034,1.508,.025,.236,.193],[.034,1.721,-.012,.265,.181],
  [.038,1.989,-.047,.314,.174],[.042,2.032,-.047,.32,.169],
  [.035,2.117,-.061,.145,.12],[.04,2.141,-.062,.118,.095]],bronzed,18)
 // Flared tails taper under the folded arms. A separate series of
 // sculpted piping and buttons traces the edge of the waistcoat.
 let last=null
 for(let j=0;j<=36;j++){
  const t=j*2*PI/36,p=cos(t),r=sin(t),wave=sin(13*t)*.019
  const front=Math.max(0,r)
  const hem=.747+front**3*.482+.021*cos(7*t)
  const edge=(y,a,b,u=1)=>f.p(.025+(a+wave*u)*p,y,-.043+(b+wave*u)*r)
  const row=[edge(hem,.394,.332),edge(hem+.026,.4,.337),edge(1.35,.302,.233),
   edge(1.507,.281,.221,.408),edge(1.677,.281,.216,.33),edge(2.045,.339,.219,.315),edge(2.115,.171,.153,.066)]
  if(last){
   for(let k=0;k<row.length-1;k++)if(r<.964||k>3)
    B.poly([last[k],last[k+1],row[k+1],row[k]],k===0?brown:wave<-.01?moss:bronzed)
  }
  last=row
 }
 for(let i=0;i<6;i++)oval(.056,1.266+i*.079,.218,.018,.021,.018,gold,7,4)
 for(const s of [-1,1]){
  pill([.047+s*.126,2.112,.035],[.025+s*.158,2.028,.148],.064,moss)
  pill([.025+s*.158,2.028,.148],[.05,1.686,.219],.039,shine)
  pill([.041+s*.238,1.343,.078],[.036+s*.14,.976,.256],.024,brown)
  for(let i=0;i<3;i++)oval(.051+s*.221,1.545-.063*i,.133,.023,.022,.02,shine,7,4)
 }

 for(const s of [-1,1]){
  const a=.039+.283*s
  loft('y',[[a,1.633,.128,.024,.017],[a,1.672,.135,.104,.097],[a,1.747,.104,.106,.114],
   [a,1.845,.042,.104,.116],[a,1.941,-.007,.103,.13],[a,2.027,-.029,.087,.111],
   [a-.017*s,2.085,-.029,.061,.075],[a-.028*s,2.09,-.029,0,0]],moss)
 }
 loft('x',[[-.334,1.72,.097,.053,.066],[-.288,1.729,.16,.104,.108],[-.11,1.789,.252,.099,.106],
  [.063,1.813,.269,.092,.106],[.191,1.846,.239,.101,.101],[.212,1.858,.226,.093,.095,shine]],brown)
 loft('x',[[-.146,1.683,.207,.08,.083],[-.088,1.669,.231,.102,.097,shine],
  [.219,1.671,.231,.107,.114],[.334,1.692,.182,.105,.105],[.413,1.724,.114,.06,.069]],moss)
 oval(-.164,1.713,.189,.087,.09,.08,brown)
 oval(.25,1.857,.206,.075,.075,.095,shine)
 pill([.277,1.755,.215],[.187,2.061,.177],.044,patina)
 for(let i=0;i<4;i++){
  const h=.026*i
  pill([.222,1.85+h,.253],[.299,1.838+h,.236],.019,shine)
  pill([-.111,1.687+h,.248],[-.214,1.713+h,.229],.014,brown)
 }
 // Stock and cravat, turned-out hair, high forehead and a level gaze.
 loft('y',[[.034,1.858,.151,.03,.029],[.057,2.03,.16,.089,.037],
  [.04,2.092,.043,.137,.095],[.04,2.176,.033,.144,.12]],shine)
 oval(.072,2.045,.158,.052,.066,.059,patina)
 oval(.041,2.119,.044,.158,.036,.117,shine)
 loft('y',[[.052,2.154,.087,.063,.081],[.05,2.191,.078,.101,.108],[.038,2.239,.05,.119,.127],
  [.034,2.278,.045,.126,.135],[.032,2.351,.038,.136,.145],[.035,2.393,.026,.14,.148],
  [.031,2.457,.021,.118,.14],[.032,2.491,.018,.075,.11],[.031,2.521,.013,.021,.047]],shine,14)
 oval(.031,2.359,-.046,.162,.185,.167,moss)
 oval(.033,2.149,-.164,.079,.12,.079,brown)
 for(const s of [-1,1]){
  const a=.032+s*.14
  for(let j=0;j<4;j++)oval(a,2.329+.037*j,-.056+.044*j,.04,.054,.061,bronzed,8,5)
  for(let j=0;j<4;j++)oval(a-.013*s,2.201+.038*j,-.063,.055,.059,.092,patina,8,5)
  oval(a,2.292,.021,.02,.05,.027,brown)
  const e=.044+s*.057
  oval(e,2.319,.172,.043,.013,.014,fold,8,5)
  pill([e-s*.031,2.342,.191],[e+s*.027,2.356,.167],.015,shine)
  oval(e,2.315,.179,.012,.009,.009,patina,7,4)
  pill([e,2.268,.164],[e-.011*s,2.208,.167],.013,brown)
 }
 loft('y',[[.048,2.263,.186,.023,.021],[.046,2.282,.192,.022,.037],[.042,2.35,.171,.014,.018]],gold,8)
 oval(.048,2.231,.179,.042,.007,.012,fold,9,4)
 oval(.048,2.19,.17,.048,.024,.026,brown,8,5)
 metal.finish()
}
function lamps(V,x,z){
 const {S,scene}=V,f=S.ground(x,z)
 f.lathe(0,0,[[.228,-.039],[.206,.101],[.164,.274],[.142,.902],[.105,1.031],
  [.077,3.496],[.131,3.528],[.117,3.632],[.081,4.016],[.154,4.063]],iron,12)
 for(const a of [-1,0,1]){
  const u=a*.732,y=a===0?4.116:3.716
  if(a){
   f.beam([0,2.95,0],[u,3.547,0],.039,iron)
   f.beam([0,3.516,0],[u,3.516,0],.056,iron)
  }
  f.lathe(u,0,[[.071,y-.219],[.141,y-.081],[.161,y-.048],[.102,y]],iron,8)
  f.lathe(u,0,[[.106,y],[.181,y+.125],[.192,y+.23],[.116,y+.375],[.076,y+.43]],0xfff5db,10,16)
  f.lathe(u,0,[[.098,y+.39],[.107,y+.452],[.039,y+.511],[.022,y+.602],[0,y+.61]],iron,10)
 }
 S.post(x,z,.232)
 S.light(scene,x,z,3.891,0xffe0ae,.941)
}
export function dockSquare(V){
 const {S,scene,B}=V
 base(V)
 statue(V)
 for(let i=0;i<10;i++){
  const x=-13.862+.147*sin(i*.61),z=22.542+i*3.619
  const f=S.ground(x,z)
  f.block(0,-.055,0,.346,.807,.356,grey,4)
  f.block(0,.739,0,.336,.047,.348,rough,4)
  S.post(x,z,.197)
 }
 for(let i=0;i<3;i++)acorn(S,scene,-11.56,24.527+i*13.262,1.231)
 for(const s of [-1,1]){
  for(let j=0;j<2;j++){
   const x=5.796+s*(j?12.42:13.152),z=66.771+j*15.716
   lamps(V,x,z)
   const w=2.581,seat=S.ground(x,z-1.611,.039,s)
   bench(seat,0,0,w,0x7d5234)
   for(const d of [-.774,0,.774])S.post(x,z-1.611+d,.419)
   const pot=S.ground(x,z+2.192)
   pot.lathe(0,0,[[.561,.018],[.777,.12],[.91,.347],[.981,.575],[.956,.64],[.878,.662],[0,.557,polished]],grey,16,4)
   shrub(B,pot,0,.612,0,1.175,2.124,0x577035,s*7+j,13)
   S.post(x,z+2.192,.826)
  }
 }
 const rack=S.ground(14.03,61.064,.122,.9925)
 bicycle(B,rack,0,.047,0,0x39494a)
 bicycle(B,rack,.176,.048,.559,0xac483c)
 for(const a of [-.398,.398])rack.block(a,.03,.312,.067,.816,.067,iron)
 rack.block(0,.814,.311,.849,.066,.068,iron)
 S.post(13.89,61.071,.566)
}
