import {ink,rect} from '../panels.js'
import {site,shrub} from '../publicWorks.js'
import {label,turn,pavement,hip,brass,limestone,iron,ivory} from './masonry.js'
import {footways} from './survey.js'
import {freedomTrail} from './footways.js'

const {sin,cos,PI,sqrt}=Math
const cabinet=0x1c463d,enamel=0x255e53,eaves=0x15332e,peach=0xd8ae8e,copper=0x597469

function glazing(f,x,y,z,w,h){
 f.block(x,y,z,w,.087,.14,cabinet)
 f.block(x,y+h-.09,z,w,.091,.14,cabinet)
 f.panel(x,y+.083,z+.04,w-.06,h-.164,0x98afa9,11)
 for(const s of [-1,1])f.block(x+s*(w-.092)/2,y,z,.093,h,.135,enamel)
}

function wing(B,q,w,d,h,n){
 q.block(0,-.265,0,w,h+.265,d,peach,4)
 q.block(0,-.148,0,w+.122,.572,d+.122,0x9c9183,4)
 q.block(0,h-.247,0,w+.346,.231,d+.346,cabinet)
 q.block(0,h-.053,0,w+.482,.116,d+.482,enamel)
 for(const s of [-1,1]){
  const f=turn(B,q,0,s*d/2,s===1?0:PI)
  f.block(0,.427,0,w,.103,.196,cabinet)
  for(let i=0;i<=n;i++){
   const x=(i/n-.5)*(w-.18)
   f.block(x,.24,.01,.169,h-.32,.206,enamel)
   f.block(x,h-.383,.01,.305,.193,.327,cabinet)
   if(i===n)continue
   const u=x+(w-.18)/(2*n)
   glazing(f,u,1.11,.033,w/n-.648,1.748)
   f.block(u,1.039,0,w/n-.475,.071,.333,cabinet)
   f.block(u,2.324,.091,w/n-.682,.052,.07,enamel)
   f.block(u,1.18,.088,.054,1.587,.071,cabinet)
  }
 }
 hip(B,q,w+.777,d+.777,h+.16,1.895,copper,cabinet)
}

function entry({B,art},q){
 const f=turn(B,q,0,4.371)
 f.block(0,-.109,.816,4.205,3.519,1.86,peach,4)
 for(const side of [-1,1]){
  const a=side*2.084
  const panel=turn(B,f,a,.876,-PI/2*side)
  glazing(panel,0,.512,.06,1.412,2.101)
  panel.block(0,.413,.09,1.61,.099,.287,cabinet)
  panel.block(0,.578,.141,.062,1.973,.073,cabinet)
 }
 // Build the gabled projecting entrance over the two glass doors.
 const d=1.746
 B.poly([f.p(-2.101,3.407,d),f.p(2.101,3.407,d),f.p(0,5.084,d)],peach,4)
 const point=(x,y,z)=>f.p(x,y,d+z)
 for(const s of [-1,1]){
  const x=2.369*s
  B.poly([point(x,3.175,.66),point(0,5.215,.66),point(0,5.215,-4.62),point(x,3.175,-4.62)],copper)
  f.beam([0,5.174,d+.627],[x,3.134,d+.627],.111,cabinet)
  f.beam([0,5.082,d+.606],[x,3.042,d+.606],.081,enamel)
  for(let i=0;i<=13;i++){
   const t=i/13
   f.beam([x*t,5.205-2.048*t,d+.621],[x*t,5.205-2.048*t,d+.726],.034,ivory,5)
  }
  f.block(x*.842,-.155,d,.253,3.553,.23,cabinet)
  f.block(x*.842,.199,d+.125,.167,3.109,.079,enamel)
  f.block(x*.842,3.048,d,.387,.119,.468,cabinet)
 }
 f.beam([0,5.207,d+.656],[0,5.207,d-4.44],.093,cabinet)
 f.block(0,-.081,d+.126,3.665,.151,.462,limestone,4)
 f.panel(0,.069,d+.015,3.728,2.812,eaves)
 for(const side of [-1,1]){
  const x=side*.542
  glazing(f,x,.077,d+.057,1.08,2.245)
  f.block(x,.082,d+.144,.974,.181,.046,cabinet)
  f.beam([x*.27,.879,d+.216],[x*.27,1.385,d+.216],.022,brass)
  for(const y of [.873,1.397])f.beam([x*.27,y,d+.216],[x*.27,y,d+.114],.019,brass)
  glazing(f,side*1.463,.428,d+.052,.639,1.874)
 }
 // A glazed semicircle. Clip both families of diagonal lead strips
 // against the arc instead of drawing through the timber frame.
 const r=1.532,ctr=2.846
 for(let k=0;k<24;k++){
  const p=(i,a)=>[a*cos(i*PI/24),ctr+a*sin(i*PI/24),d+.085]
  B.poly([f.p(...p(k,r)),f.p(...p(k+1,r)),f.p(0,ctr,d+.085)],0x395457)
  for(const a of [r,r+.096])f.beam(p(k,a),p(k+1,a),.063,a===r?enamel:cabinet)
 }
 for(let i=-6;i<5;i++)for(const sign of [-1,1]){
  const k=i*.318,l=sqrt(2*r*r-k*k)/2
  const p=y=>[sign*(k+y),ctr+y,d+.101]
  f.beam(p(Math.max(0,-k/2-l)),p(-k/2+l),.016,0x89a292,4)
 }
 f.block(0,2.31,d+.042,3.824,.548,.334,cabinet)
 label(art,'Visitor Information',638,83,'#133932','#f8dc9a','bold 58px Georgia')(f,0,2.357,d+.22,3.718,.444)
 label(art,'139',108,65,'#10312b','#f5d99a','bold 48px Georgia')(f,0,3.216,d+.167,.568,.323)
 for(const side of [-1,1]){
  const x=side*2.426,z=d+.384
  f.lathe(x,z,[[.29,-.06],[.396,.15],[.436,.673],[.482,.691],[.492,.793],[.41,.822],[.034,.782]],cabinet,12)
  shrub(B,f,x,.681,z,.952,1.53,0x456936,side)
  for(let i=0;i<6;i++){
   const a=i*PI/3
   shrub(B,f,x+.306*cos(a),.693,z+.312*sin(a),.393,.334,i%3?0x648939:0xbc7546,i,4)
  }
 }
}

function marker({art,S},x,z){
 const f=S.ground(x,z,.549,-.835)
 f.lathe(0,0,[[.475,-.054],[.475,.073],[.422,.081],[.42,.085],[.001,.085]],brass,36)
 const face=art.plate('Trailhead',192,192,(c,w,h)=>{
  c.fillStyle='#50432f';c.beginPath();c.arc(96,96,95,0,2*PI);c.fill()
  for(const r of [71,87]){
   c.strokeStyle='#c7ad78';c.lineWidth=3;c.beginPath();c.arc(96,96,r,0,2*PI);c.stroke()
  }
  ink(c,'BOSTON',96,51,16,83,'#e8c884')
  ink(c,'FREEDOM',96,91,23,121,'#ebd19e')
  ink(c,'TRAIL',96,118,23,93,'#ebd19e')
  rect(c,58,68,76,2,'#b29b6e')
  rect(c,58,139,76,2,'#b29b6e')
 })
 face.face([[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>f.p(u*.423,.09,v*.423)))
}

function trail({S,art}){
 // The two halves of relation 976514 meet across the Beacon Street
 // pavement. Trace only the Common side, without painting live roads.
 for(const id of freedomTrail){
  const way=footways.find(row=>row[0]===id)[2]
  for(let j=1;j<way.length;j++){
   const [x,z]=way[j-1],[X,Z]=way[j]
   const l=Math.hypot(X-x,Z-z),u=.049*(X-x)/l,v=.049*(Z-z)/l
   S.path(x-u,z-v,X+u,Z+v,.206,0xb6402b,2,j%2?.043:.044)
  }
 }
 marker({S,art},924.64,-155.67)
}

export function visitors(ctx){
 const {B,S,art,g,scene}=ctx
 const C=site(B,g,913.43,-162.82,Math.atan2(.549,.835))
 const f=C.ground(0,0)
 wing(B,turn(B,f,-7.003,0),8.366,8.362,3.254,3)
 f.block(-1.496,-.117,0,2.719,3.135,4.144,enamel)
 hip(B,turn(B,f,-1.488,0),3.165,4.764,3.144,1.037)
 const q=turn(B,f,4.171,0,-PI/2)
 wing(B,q,12.042,8.734,3.373,4)
 entry({B,art},q)
 for(const side of [-1,1]){
  const long=turn(B,q,side*6.023,0,-PI/2*side)
  long.block(0,.427,0,8.756,.103,.196,cabinet)
  for(const i of [-1,0,1]){
   const a=2.49*i
   glazing(long,a,1.083,.051,1.916,1.788)
   long.block(a,.985,.091,2.188,.105,.261,cabinet)
   long.block(a,1.132,.146,.061,1.673,.073,enamel)
   long.block(a,2.319,.149,1.843,.055,.076,enamel)
  }
  for(const x of [3.16,4.846])glazing(q,x*side,1.083,4.41,1.421,1.796)
  q.block(4*side,.957,4.424,3.454,.123,.242,cabinet)
  C.post(10.616,side*2.426,.416)
  C.light(scene,10.993,side*2.178,3.347,0xffd591,.244)
 }
 const apron=[[8,-5],[11,-5],[16,-3],[18,-2],[18,2],[16,3],[11,5],[8,5]]
 C.surface(apron,0xc1b9a7,5,.024)
 pavement(g,apron.map(p=>C.world(...p)))
 trail(ctx)
}
