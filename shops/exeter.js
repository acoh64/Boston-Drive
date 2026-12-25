// The two-storey base and projecting office bays of 699 Boylston. The
// survey already contains the taller, recessed tower (59904). Replace
// only its old narrow, L-shaped OSM infill (802) on Boylston and Exeter.
import {lobbyDrum} from './backBay.js'
import {ink,rect} from '../panels.js'
import {lettering} from './signs.js'

const {PI,cos,sin}=Math
const zinc=0x889297,edge=0xc6ced0,slate=0x323b42,steel=0x434a4c,white=0xf7f4ed
const fired=0x974f39,terra=0xb16b4b,brick=0x8a4837,oak=0x815239

// Upper bays share one static batch with Copley. All the luminous room
// detail, doors, typography and merchandise below stream with shops.
export function exeterBays(S){
 const y=S.Y(-155,-18.8)
 const f=S.F(0,-18.8,1,0,y)
 const side=S.F(-180.72,0,0,1,y)
 const corner=S.F(-180.72,-20,Math.SQRT1_2,Math.SQRT1_2,y)
 const {block}=f
 block(-155.73,-.15,-5.26,47.81,7.57,.19,slate)
 block(-155.73,7.163,-2.654,47.85,.51,5.631,zinc)
 block(-155.73,7.41,-2.984,47.85,29.55,4.64,brick,2)
 block(-155.73,36.871,-2.746,48.078,.369,5.337,steel)
 block(-155.73,37.164,-2.746,48.131,.134,5.4,edge)
 side.block(-32.41,-.26,-2.176,24.942,37.129,4.352,brick,2)
 side.block(-32.41,36.871,-2.176,25.138,.356,4.488,steel)
 corner.block(.833,-.131,-.86,1.732,37.233,1.692,brick,2)
 corner.panel(.84,.04,.013,1.644,6.978,white,11)
 side.block(-32.41,-.14,.071,24.914,7.53,.275,steel)
 for(let j=0;j<8;j++){
  const x=-21.433-3.12*j
  side.panel(x,.216,.239,2.821,4.224,white,11)
  side.panel(x,4.575,.239,2.821,2.378,white,8)
  side.block(x,.163,.26,.057,6.89,.077,edge)
 }
 for(const wall of [side,corner]){
  const x=wall===side?-32.41:.832,w=wall===side?25.045:1.818
  wall.block(x,7.079,.138,w,.372,.387,zinc)
  wall.block(x,4.318,.148,w,.224,.271,zinc)
  wall.block(x,.021,.139,w,.24,.311,edge)
 }
 // Long bronze window bands and chamfered bays follow the old roof
 // footprint. Reveal returns stop at the brick spine behind the glass.
 const bay=(wall,x,w,offset,count,pier=false)=>{
  const pitch=w/count
  wall.panel(x,7.446,offset,w,29.508,pier?terra:fired,2)
  for(let j=0;j<9;j++){
   const base=7.57+3.236*j
   wall.panel(x,base+.15,offset+.03,w,2.372,slate)
   for(let k=0;k<count;k++){
    const a=x+(k+.5)*pitch-w/2
    wall.panel(a,base+.22,offset+.062,pitch-.089,2.195,white,8)
   }
   wall.block(x,base+.037,offset+.049,w,.107,.172,steel)
  }
 }
 for(const [start,end]of [[-179.51,-170.71],[-161.88,-158],[-152.92,-149.7],[-143.97,-140.75],[-135.53,-132.17]]){
  const center=(start+end)/2,w=end-start
  block(center,7.46,-.791,w,29.476,1.568,fired,2)
  bay(f,center,w-.221,.003,w>5?5:2)
  for(const sign of [-1,1]){
   const dir=-sign*Math.SQRT1_2
   const cheek=S.F(sign>0?end:start,-18.8,Math.SQRT1_2,dir,y)
   bay(cheek,sign*1.093,2.218,.006,1,true)
   cheek.block(0,7.49,.022,.16,29.412,.113,brick,2)
  }
  block(center,36.861,-.068,w+.113,.296,.391,zinc)
 }
 for(const [a,b] of [[-169.62,-163.04],[-156.99,-153.94],[-148.672,-145.014],[-139.716,-136.55]])bay(f,(a+b)/2,b-a,-.651,Math.round((b-a)/1.65))
 bay(side,-32.431,24.565,.017,13)
 bay(corner,.847,1.616,.016,1)
 // The two fascias bridge the tenancies, even at the shop LOD boundary.
 for(const h of [4.295,7.026]){
  block(-155.728,h,.085,47.778,.349,.437,steel)
  block(-155.728,h+.278,.227,47.778,.091,.326,edge)
 }
}

// A true projecting set of metal numerals, legible in both directions.
// Six and nine share the same stroke reflected through their centre.
function address({B,f}){
 for(let i=-1;i<=1;i++){
  const x=i*.969,d=i<0?1:-1
  const point=(a,r,z)=>f.p(x+d*r*cos(a),4.424+d*(r*sin(a)-.217),z)
  function band(a,b,outside,inside){
   const A=point(a,outside,1.911),C=point(b,outside,1.911)
   const D=point(b,inside,1.911),E=point(a,inside,1.911)
   B.poly([A,C,D,E],0xf3edda,16)
   B.poly([point(a,outside,1.724),point(b,outside,1.724),C,A],zinc)
   B.poly([E,D,point(b,inside,1.724),point(a,inside,1.724)],steel)
  }
  for(let j=0;j<24;j++)band(j*PI/12,(j+1)*PI/12,.435,.261)
  const at=(s,t,z)=>f.p(x+d*(-.432+.436*t*t+.176*s),4.424+d*(-.21+.98*t-.091*s),z)
  for(let j=0;j<8;j++){
   const a=j/8,b=a+.125
   B.poly([at(0,a,1.912),at(1,a,1.912),at(1,b,1.912),at(0,b,1.912)],0xf3edda,16)
   for(const s of [0,1])B.poly([at(s,a,1.724),at(s,b,1.724),at(s,b,1.912),at(s,a,1.912)],zinc)
  }
  f.block(x,3.689,1.785,.081,.214,.126,zinc)
 }
}

function vestibule(ctx){
 const {r,f,glass,panes,detail}=ctx
 // Revolving door, two curved glass leaves, brass handrails.
 const {center,z,radius}=lobbyDrum
 f.lathe(center,z,[[.003,2.659],[radius,2.659],[radius,2.841],[.002,2.841]],steel,28)
 f.lathe(center,z,[[radius,.068],[radius,.133],[radius-.077,.133]],zinc,28)
 f.lathe(center,z,[[.061,.11],[.061,2.662]],edge,8)
 const at=(a,y)=>[center+radius*cos(a),y,z+radius*sin(a)]
 const pt=(a,y)=>glass.p(...at(a,y))
 for(const side of [-1,1]){
  for(let j=0;j<9;j++){
   const a=(j-4.5)*.178+(side<0?PI:0),b=a+.178
   panes.poly([pt(a,.131),pt(b,.131),pt(b,2.651),pt(a,2.651)],white)
   if(j===0||j===8)f.beam(at(j?b:a,.133),at(j?b:a,2.65),.036,edge)
  }
 }
 for(let j=0;j<3;j++){
  const a=.28+j*PI*2/3
  panes.poly([pt(a,.128),glass.p(center,.128,z),glass.p(center,2.64,z),pt(a,2.64)],white)
  f.beam(at(a,.136),at(a,2.64),.033,edge)
  f.beam(at(a,.979),[center,.979,z],.025,edge)
 }
 for(const d of [-1,1]){
  f.block(d*1.926,3.611,.896,.081,.152,2.418,edge)
  f.beam([d*1.926,5.199,.093],[d*1.926,3.674,1.974],.019,zinc)
 }
 f.block(0,3.541,2.068,5.841,.162,.155,zinc)
 for(const x of [-2.812,-.925,.925,2.812])f.block(x,3.583,1.07,.051,.083,2.106,steel)
 glass.block(0,3.586,1.031,5.739,.035,2.018,white)
 address(ctx)
 // Walnut reception and an up-lit, jointed marble wall.
 for(let k=-2;k<=2;k++){
  r.block(k*1.327,.015,-4.141,1.315,4.077,.096,k%2?0xe2dcd2:0xd3d0c9)
  r.block(k*1.327,3.978,-4.065,1.299,.034,.058,0xffedc9,16)
  r.block(k*1.327,.118,-4.065,1.299,.036,.058,0xffd9a1,16)
 }
 r.block(.49,.072,-2.871,3.351,1.053,.798,oak)
 for(let j=0;j<25;j++)detail.block(-1.047+j*.128,.128,-2.462,.079,.925,.049,j%3?0x9b6847:0x774123)
 r.block(.469,1.07,-2.885,3.46,.114,.924,0xf5eadb)
 r.block(.343,1.165,-2.966,.657,.422,.127,slate)
}

function branch({r,detail,f,signs}){
 // Red ATM surrounds, recessed cash dispensers and a continuous counter.
 for(const x of [-3.883,-2.356,-.829]){
  r.block(x,.064,-1.948,1.433,2.414,.456,0xbc2132)
  r.block(x,.126,-1.677,1.163,1.951,.184,0x575d67)
  r.panel(x,1.066,-1.573,.846,.601,0x264d79)
  r.panel(x,1.127,-1.552,.662,.413,0x8cc9eb,32)
  detail.block(x,.879,-1.47,1.135,.086,.339,edge)
  detail.block(x,.649,-1.578,.572,.083,.11,slate)
  detail.panel(x,2.195,-1.708,.797,.087,0xffeee4,32)
 }
 r.block(2.253,.046,-3.124,4.251,1.117,1.065,0xcfc6b3)
 r.block(2.253,1.128,-3.119,4.343,.083,1.105,white)
 const atm=signs.plate('exeter-atm',197,72,(c,W,H)=>{
  rect(c,0,0,W,H,'#b51e2a')
  ink(c,'ATM',W/2,H/2,49,W-39)
 })
 atm(f,-2.343,2.693,.131,1.147,.379)
}

function mobile({r,detail}){
 for(const x of [-4.68,-1.73,1.22,4.178]){
  r.block(x,.022,-1.687,2.196,.825,.66,0xc59c6b)
  r.block(x,.802,-1.687,2.289,.086,.761,0xefe9dc)
  for(let j=-2;j<=2;j++){
   const a=x+j*.397
   detail.block(a,.872,-1.66,.116,.194,.044,slate)
   detail.panel(a,.896,-1.633,.092,.157,j%2?0x409ccd:0xfc9376,32)
  }
  r.panel(x,1.131,-3.935,2.749,1.981,0xdde0e2)
  r.panel(x,1.21,-3.921,2.596,1.833,0x087bad,32)
  for(let j=0;j<4;j++)detail.panel(x,2.73-j*.248,-3.906,1.862-j*.324,.067,white,32)
 }
}

function conservatory({r,f,detail,signs}){
 // Foyer facing the public, with a view to the rehearsal floor. Do not
 // imply a particular current tenant in the adjoining takeaway space.
 for(let j=0;j<6;j++){
  const x=-2.91+j*1.154
  r.panel(x,.135,-4.096,1.144,3.215,j%2?0x9caeb3:0xa7b4b5)
  r.block(x-.546,.174,-3.979,.046,3.136,.051,steel)
 }
 for(const y of [.838,1.128]){
  r.beam([-3.511,y,-3.771],[3.51,y,-3.771],.038,0xd7aa75,7)
  for(const x of [-3,-1,1,3])r.beam([x,y,-3.771],[x,y,-4.063],.031,steel)
 }
 for(const s of [-1,1])for(let k=0;k<12;k++)r.block(s*(3.554+.127*k),.11,-3.601,.138,4.03,.298+.106*sin(k*4.14),k%2?0x523236:0x7e4449)
 for(const x of [-3.112,-.602,1.909])r.block(x,3.822,-2.391,1.844,.041,.119,0xffefd4,32)
 for(const y of [.367,2.673])r.block(-2.771,y,-1.521,3.64,.113,.56,oak)
 for(let j=0;j<3;j++){
  const x=-3.957+j*1.191
  detail.block(x,.493,-1.491,1.078,2.111,.047,white)
  detail.panel(x,.557,-1.452,.954,1.948,[0xac2532,0x343d50,0xe3aa47][j])
  for(let k=0;k<5;k++)detail.panel(x,2.211-k*.123,-1.446,.804-k*.107,.044,white)
 }
 const panel=signs.plate('studio-directory',161,211,(c,w,h)=>{
  rect(c,0,0,w,h,'#b32634')
  ink(c,'DANCE',w/2,49,38,w-14)
  ink(c,'S T U D I O S',w/2,81,22,w-21)
  rect(c,16,113,w-32,2,'#ffe8df')
  ink(c,'→',w/2,153,59,w-41)
 })
 panel(f,-.081,1.074,.15,.618,.816)
}

export function exeterShop(ctx,q,glassEntry,glassWall,atrium){
 const {r,f,signs}=ctx,{width:w,kind}=q
 atrium(ctx,q,w,7.351)
 const lobby=kind==='lobby'
 const center=lobby?-.621:kind==='phone'?-1.931:kind==='bank'?2.156:1.672
 const door=lobby?2.312:2.009
 // Floor-to-ceiling glass flanking the lit entry. Avoid a second
 // transparent face in front of either the handles or revolving door.
 for(const s of [-1,1]){
  const a=s*(w/2-.164),b=center+s*door/2
  const span=Math.abs(a-b)
  glassWall(ctx,(a+b)/2,.097,.02,span,4.209,Math.max(1,Math.round(span/1.596)),1,zinc,.053)
  f.block(s*(w/2-.086),-.16,.029,.175,7.22,.377,steel)
  f.block(s*(w/2-.086),.086,.231,.066,7.061,.039,edge)
 }
 if(!lobby)glassEntry(ctx,center,.085,.053,2,door,2.622,zinc)
 glassWall(ctx,center,lobby?2.841:2.718,.021,door,lobby?1.474:1.597,1,1,zinc)
 glassWall(ctx,0,4.661,.016,w-.319,2.371,Math.round(w/1.617),1,zinc,.051)
 f.block(0,-.146,.034,w,.245,.289,zinc)
 f.block(0,4.291,.063,w,.383,.458,slate)
 r.block(0,4.263,-2.178,w,.312,4.418,steel)
 for(let i=0;i<Math.ceil(w/2.44);i++){
  const x=(i+.5)*w/Math.ceil(w/2.44)-w/2
  r.block(x,4.191,-1.688,1.219,.112,.241,0xffe5b5,16)
  r.block(x,6.913,-2.371,1.159,.094,.217,0xf2eee2,32)
  r.block(x,4.609,-3.698,2.246,1.147,.448,i%2?0x9a8d7d:0x8f9595)
  r.block(x,5.666,-3.73,.572,.451,.152,steel)
 }
 if(lobby)return vestibule(ctx)
 const W=kind==='phone'?4.131:kind==='bank'?8.421:8.529
 const H=kind==='school'?1.136:.946
 f.block(0,3.188,.123,W+.503,H,.24,kind==='bank'?white:slate)
 lettering(signs,q,W,H,{transparent:true})(f,0,3.188,.274,W,H)
 if(kind==='bank')branch(ctx)
 else if(kind==='phone')mobile(ctx)
 else conservatory(ctx)
}
