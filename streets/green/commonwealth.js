// Hotel Commonwealth and Kenmore Row, looking south from the busway.
// The survey includes the two flanking towers and recessed lobby. Keep
// the subgrade outline, the rooftop service core and the Fenway wing.
import {ink,rect} from '../../panels.js'
import {doorTree,boxFlowers} from '../../shops/sidewalk.js'
import {site} from '../../publicWorks.js'
import {word,bronze} from './fixtures.js'

const {sin,cos,PI}=Math
const limestone=0xd6c9b5,pale=0xefe5cd,quoin=0xbfae96,brick=0xb8815c
const iron=0x262529,brass=0xcba45c,black=0x161819,glass=0xbccdd2
const warm=0xffe3aa,maroon=0x9e0b28,slate=0x45464a,sides=[-1,1]
const datum=3.12

function panes(f,t,a,b,d,w,h,n=1){
 f.panel(a,b,d,w,h,0x695c52)
 f.panel(a,b+.066,d+.018,w-.107,h-.122,glass,11)
 t.panel(a,b+h*.659,d+.038,w,.043,pale)
 for(let i=1;i<n;i++)t.panel(a+w*(i/n-.5),b,d+.04,.044,h,pale)
 for(const s of sides)t.panel(a+s*w*.5,b-.047,d+.046,.085,h+.129,pale)
 t.block(a,b-.096,d+.006,w+.142,.092,.193,limestone,4)
 t.panel(a,b+h,d+.045,w+.149,.079,pale)
}
function balusters(f,t,a,b,d,w,stone){
 const n=Math.round(w/(stone?.277:.169)),color=stone?limestone:iron
 const h=stone?.635:.888
 for(const y of [b,b+h])f.block(a,y,d,w,.094,stone?.201:.068,color)
 for(let j=0;j<=n;j++){
  const x=a+w*(j/n-.5)
  if(stone){
   t.lathe(x,d,[[.06,b+.074],[.088,b+.223],[.042,b+.464],[.073,b+h]],color,5)
  }else t.panel(x,b,d,.023,h,iron)
 }
 for(const s of sides)t.block(a+s*w/2,b,d,stone?.211:.054,h+.093,stone?.246:.077,color)
}
function gable(kit,f,t,a,b,d,w,pointed){
 f.block(a,b,d-.301,w,.195,.668,limestone,4)
 const n=pointed?2:12
 const at=(i,e,z)=>f.p(a+w*.497*cos(i*PI/n),b+.188+e+.711*sin(i*PI/n),d+z)
 for(let i=0;i<n;i++){
  kit.B.poly([f.p(a,b+.177,d),at(i,0,0),at(i+1,0,0)],limestone)
  kit.B.poly([at(i,0,.082),at(i,.146,.082),at(i+1,.146,.082),at(i+1,0,.082)],pale)
  kit.B.poly([at(i,.15,.119),at(i,.15,-.581),at(i+1,.15,-.581),at(i+1,.15,.119)],slate)
 }
 t.block(a,b+.156,d+.039,w+.067,.051,.195,pale)
}

// A three-sided oriel has angled glazed cheeks, a raised stone skirt,
// recessed spandrels and a balustrade in front of each roof dormer.
function oriel(kit,wall,a,width,center=false){
 const {f,t}=wall,d=.988
 const half=width*.371
 const back=center?7.783:6.131
 const cheek=(s,L,Z)=>{
  const [x,,z]=f.p(a+s*L,0,Z)
  return [x,z]
 }
 const points=[cheek(-1,width/2,.162),cheek(-1,half,d),cheek(1,half,d),cheek(1,width/2,.162)]
 const skirt=points.map(([x,z])=>[x,datum+back,z])
 kit.B.poly(skirt,quoin)
 kit.B.poly(points.map(([x,z])=>[x,datum+17.216,z]),pale)
 for(let j=0;j<3;j++){
  const {w,f:q,t:r}=kit.between(points[j],points[j+1],datum)
  q.panel(0,back,0,w,17.211-back,limestone,4)
  for(let k=0;k<3;k++){
   const b=6.36+k*3.551
   if(!k&&center)continue
   const x=j===1?w*.679:w*.607
   panes(q,r,0,b+.861,.062,x,2.224,j===1?3:1)
   r.panel(0,b+.121,.037,x+.09,.547,quoin,4)
   r.panel(0,b+.183,.049,x-.084,.42,limestone,4)
  }
  if(center)panes(q,r,0,8.25,.063,w*.713,1.557,j===1?3:1)
  for(const y of [back,9.932,13.481,17.009])q.block(0,y-.066,0,w+.059,.171,.202,pale,4)
 }
 const w=width*.627
 f.block(a,17.141,.289,w,3.846,.722,limestone,4)
 for(const s of sides)t.block(a+s*(w/2-.061),17.119,.645,.134,3.777,.109,quoin,4)
 panes(f,t,a,17.687,.697,w-.753,2.694,4)
 gable(kit,f,t,a,20.851,.771,w+.14,center)
 balusters(f,t,a,17.135,d,2*half,true)
}
function hipped(kit,wall,l,r,base,rise,inset,depth){
 const {f,t}=wall,start=.773
 const point=(s,u,v)=>f.p((s===-1?l:r)-s*inset*u,base+rise*u,start-depth*u-v)
 const roof=0x49484a
 kit.B.poly([point(-1,0,0),point(1,0,0),point(1,1,0),point(-1,1,0)],roof,6,[0,0,(r-l)/3.5,0,(r-l)/3.5,2,0,2])
 for(const s of sides)kit.B.poly([point(s,0,0),point(s,0,depth+6),point(s,1,6),point(s,1,0)],slate)
 const n=Math.ceil(rise/.212)
 for(let i=1;i<n;i++){
  const u=i/n
  t.panel((l+r)/2,base+u*rise,start-depth*u+.029,r-l-2*inset*u,.054,0x333331)
 }
 f.block((l+r)/2,base,start-.278,r-l+.102,.138,.843,0x302f2d)
 f.block((l+r)/2,base+rise-.063,start-depth+.01,r-l-2*inset+.421,.193,.71,slate)
 f.block((l+r)/2,base+rise+.072,start-depth-3.56,r-l-2*inset,.114,7.21,slate)
}
function elevation(kit,wall,l,r,n,{center=false,west=false}={}){
 const {f,t}=wall,w=r-l,X=(l+r)/2
 const h=20.422,low=center?7.47:6.011
 f.panel(X,low,.147,w,h-low,center?quoin:brick,center?4:2)
 f.panel(X,17.041,.206,w,h-17.041,limestone,4)
 for(const b of [9.932,13.481,17.049,h-.282])t.block(X,b-.043,.201,w,.111,.198,quoin,4)
 f.block(X,h-.112,.204,w+.08,.165,.723,pale,4)
 for(let a=l+.161;a<r;a+=.326)t.block(a,h-.273,.331,.123,.163,.226,quoin)
 const pitch=w/n
 for(let i=0;i<n;i++){
  const a=l+pitch*(i+.5)
  oriel(kit,wall,a,Math.min(5.14,pitch*.483),center)
  for(const side of sides){
   const x=a+pitch*side*.365
   if(!center)t.panel(x,6.324,.221,1.599,10.655,quoin,4)
   for(let j=0;j<4;j++){
    if(!j&&center)continue
    const y=7.188+j*3.551
    panes(f,t,x,y,.251,1.066,j===3?1.829:2.145)
    if(j&&j!==3)t.panel(x,y-1.157,.248,1.112,.841,limestone,4)
    if(!j&&west&&side===1){
     f.block(x,y-.107,.351,1.464,.105,.69,iron)
     balusters(f,t,x,y,.678,1.446,false)
    }
   }
  }
 }
 for(const x of [l+.156,r-.156])for(let j=0;j<22;j++){
  t.panel(x,low+j*(h-low)/22,.249,.297,(h-low)/22-.037,limestone,4)
 }
 if(west)hipped(kit,wall,l,r,h,3.208,1.131,1.844)
 else hipped(kit,wall,l-.079,r+.079,h,center?4.434:5.724,.66,.664)
}

function arches(kit,q,n){
 const {trim}=kit
 const f=trim.frame(q.x,q.z,q.u,q.v,q.datum)
 const w=(q.width-.149)/n,col=0xd9cdbc
 const high=6.13-(q.datum-datum)
 f.block(0,5.391,.135,q.width+.23,high-5.389,.62,col,4)
 for(let i=0;i<n;i++){
  const x=(i+.5-n/2)*w,R=w*.5-.276
  const crown=k=>[x+R*cos(PI*k/16),4.456+.831*sin(PI*k/16)]
  for(let k=0;k<16;k++){
   const [a,y]=crown(k),[b,h]=crown(k+1)
   trim.poly([f.p(a,y,.443),f.p(b,h,.443),f.p(b,5.46,.443),f.p(a,5.46,.443)],col)
   f.beam([a,y,.454],[b,h,.454],.067,pale,6)
   f.beam([a,y-.058,.302],[b,h-.058,.302],.049,iron,5)
   trim.poly([f.p(a,y,.441),f.p(b,h,.441),f.p(b,h,.109),f.p(a,y,.109)],quoin)
  }
  f.block(x,4.189,.222,w-.493,.058,.125,q.frame)
  f.block(x,5.111,.439,.339,.419,.133,pale,4)
 }
 for(let i=0;i<=n;i++){
  const x=(i-n/2)*w
  f.block(x,-.276,.257,.528,5.897,.439,col,4)
  for(let j=0;j<=6;j++)f.panel(x,.176+j*.631,.483,.543,.023,quoin)
  f.block(x,.021,.318,.55,.149,.468,quoin)
 }
}
function carriageLamp(kit,f,x){
 const z=.978
 f.block(x,3.208,.556,.145,.642,.13,black)
 f.beam([x,3.746,.56],[x,3.949,z],.04,black,6)
 f.lathe(x,z,[[.031,3.069],[.081,3.186],[.142,3.212],[.174,3.676,warm,16],[.201,3.721],[.046,3.871],[.025,3.965]],iron,6)
 for(const s of sides)f.beam([x+.117*s,3.191,z+.084],[x+.153*s,3.709,z+.097],.019,black,4)
 kit.light(f,x,3.405,z+.125,.368,warm)
}
function cart(f,x,d){
 f.block(x,.176,d,.848,.114,.623,0x7d1b29)
 for(const s of sides){
  for(const k of sides)f.beam([x+s*.299,.129,d+k*.207],[x+s*.299,.129,d+k*.283],.076,black,8)
  f.beam([x+s*.362,.194,d],[x+s*.362,1.32,d],.023,brass,7)
 }
 for(let i=0;i<12;i++){
  const p=k=>[x+.361*cos(PI*k/12),1.319+.339*sin(PI*k/12),d]
  f.beam(p(i),p(i+1),.024,brass,7)
 }
 f.lathe(x,d,[[.023,1.643],[.06,1.722],[0,1.79]],brass,8)
 f.block(x-.149,.291,d,.441,.571,.316,0x443932,4)
 f.block(x-.149,.871,d,.167,.048,.043,iron)
 f.block(x+.196,.288,d,.226,.369,.298,0x213244)
}
function valet(kit,f){
 const {limb,head,form}=bronze(kit.trim,f,1,[0x29201c,0xad7049,black])
 const x=-2.688,z=3.547,navy=0x18222d
 for(const s of sides){
  const a=x+.134*s
  f.block(a,.065,z+.042,.14,.112,.27,black)
  limb([a,.146,z],[x+s*.096,.922,z],.095,.107,navy)
  limb([x+.198*s,1.42,z],[x+.253*s,1.089,z+.021],.083,.089,navy)
  limb([x+.251*s,1.108,z+.021],[x+.079*s,1.03,z+.2],.071,.078,navy)
  form([x+.089*s,1.031,z+.209],[x+.003*s,1.04,z+.215],.052,.047,0xe9e3d4)
 }
 form([x,.738,z],[x,1.582,z],.226,.157,navy)
 f.panel(x,1.266,z+.146,.103,.211,pale)
 f.panel(x,1.233,z+.164,.042,.22,maroon)
 f.panel(x+.132,1.368,z+.136,.097,.035,brass)
 head(x,1.679,z)
 f.lathe(x,z,[[.128,1.711],[.141,1.795,brass],[.163,1.862],[0,1.869]],navy,11)
 f.block(x,1.711,z+.127,.243,.031,.138,black)
}
function lobby(kit,q){
 const {art,trim}=kit,f=trim.frame(q.x,q.z,q.u,q.v,q.datum),w=q.width
 f.block(0,5.392,.11,w+.156,1.533,.936,limestone,4)
 word(art,'HOTEL COMMONWEALTH',null,'#a98145','bold 61px Georgia',910,95)(f,0,5.932,.601,8.457,.816)
 balusters(f,f,0,6.906,.506,w,true)
 for(const s of sides){
  carriageLamp(kit,f,s*3.225)
  doorTree(f,s*3.572,1.584)
  f.block(s*2.148,.037,5.98,.14,2.936,.13,brass)
  f.lathe(s*2.148,5.976,[[.119,.122],[.079,.254],[.171,2.671],[.119,2.936]],maroon,9)
  const [x,,z]=f.p(s*2.231,0,3.16)
  const side=trim.frame(x,z,-q.v*s,q.u*s,q.datum)
  word(art,'500     HOTEL COMMONWEALTH     500','#830721','#fff0c8','30px Georgia',674,58)(side,0,2.745,.024,5.684,.398)
  for(const y of [1.141,3.62,5.761]){
   f.block(s*1.897,2.714,y,.121,.025,.121,warm,16)
  }
 }
 // Barrel vault with a rolled front and cloth valance.
 for(let i=0;i<20;i++){
  const end=k=>[2.234*cos(k*PI/20),3.097+.69*sin(k*PI/20)]
  const [x,y]=end(i),[a,b]=end(i+1)
  trim.poly([f.p(x,y,6.169),f.p(a,b,6.169),f.p(a,b,.335),f.p(x,y,.335)],maroon,0,null,.852+.147*sin(i*PI/20))
  trim.poly([f.p(x,y,6.169),f.p(a,b,6.169),f.p(a,2.711,6.169),f.p(x,2.711,6.169)],maroon)
 }
 for(const s of sides)f.block(s*2.211,2.711,3.262,.052,.39,5.817,0x851129)
 f.block(0,2.727,3.211,4.371,.032,5.772,0x672731)
 word(art,'HC',null,'#fff2e3','italic 122px Georgia',206,159)(f,0,2.791,6.192,1.037,.943)
 kit.light(f,0,2.613,5.249,.793,0xffdfa3)
 cart(f,3.531,2.626)
 valet(kit,f)
}

function canopy(kit,q,width,text,color,skirt,height){
 const f=kit.trim.frame(q.x,q.z,q.u,q.v,q.datum)
 const a=width*.5,p=(x,d)=>[x,height+.51-.136*d,d]
 kit.trim.poly([p(-a,.241),p(a,.241),p(a,3.479),p(-a,3.479)].map(v=>f.p(...v)),color)
 f.block(0,height-skirt+.02,3.43,width,skirt+.017,.144,color)
 word(kit.art,text,null,'#f7f2dd','bold',503,91)(f,0,height-skirt+.031,3.509,Math.min(width-.209,skirt*6.974),skirt)
 for(const s of sides){
  f.beam([a*s,height+1.383,.41],p(a*s,3.376),.028,iron,5)
  kit.trim.poly([p(a*s,.247),p(a*s,3.482),[a*s,height+.04,.247]].map(v=>f.p(...v)),color)
  f.block(a*s,height-skirt+.02,1.861,.069,skirt+.015,3.227,color)
 }
 for(let x=-a+.546;x<a;x+=1.41)f.block(x,height+.063,2.894,.204,.034,.126,warm,16)
 return f
}
function row34(kit,q){
 const f=canopy(kit,q,9.673,'ROW 34',0x20262a,.652,3.205)
 const bar=kit.art.plate('raw-bar',128,398,(c,w,h)=>{
  rect(c,0,0,w,h,'#151e20')
  for(let j=0;j<3;j++)ink(c,'ROW'[j],64,58+j*93,91,112,'#fff2d7','bold')
  ink(c,'34',64,345,91,111,'#fff2d7','bold')
 })
 for(const s of sides){
  const [x,,z]=f.p(-4.561,0,1.438)
  const t=kit.trim.frame(x,z,-q.v*s,q.u*s,q.datum)
  bar(t,0,3.712,.109,1,3.1)
  f.beam([-4.556,5.113+s*1.276,.351],[-4.556,5.113+s*1.276,1.432],.04,iron,6)
 }
 f.block(-4.561,3.711,1.438,.181,3.104,1.039,black)
 for(let i=0;i<2;i++)boxFlowers(kit.trim,f,1.45+1.89*i,3.582,.092,1.789,iron)
}
function rowDoors(kit,q){
 const f=kit.trim.frame(q.x,q.z,q.u,q.v,q.datum)
 if(q.number==='500A'){
  f.block(-.581,.299,.279,.8,2.534,.201,0x8c6e47)
  const plaque=kit.art.plate('norens',132,425,(c,w,h)=>{
   rect(c,0,0,w,h,'#d5b989')
   for(const [i,s] of ['青','BLUE','結','RIBBON','寿','SUSHI','司'].entries()){
    ink(c,s,w*.5,52+54*i,i%2?24:54,103,'#281918',i%2?'bold':'bold 54px serif')
   }
  })
  plaque(f,-.581,.327,.393,.756,2.453)
  f.lathe(-.583,.574,[[.15,2.571],[.04,2.764]],iron,7)
  kit.light(f,-.581,2.512,.564,.284,warm)
  boxFlowers(kit.trim,f,2.201,1.013,.481,2.557,black)
  f.block(2.201,.018,1.013,2.478,.48,.307,black)
  doorTree(f,3.841,.998)
 }else if(q.number==='514'){
  const W=q.width
  const sign=kit.art.plate('photo',702,98,(c,w,h)=>{
   rect(c,0,0,w,h,'#1f2123')
   ink(c,"HUNT’S",154,51,70,279,'#f33c32','italic bold 68px Arial')
   ink(c,'PHOTO & VIDEO',494,53,44,371,'#fffae9','bold')
  })
  f.block(0,2.816,.446,W-.34,.999,.46,black)
  sign(f,0,2.859,.694,7.332,.924)
  f.block(0,3.301,.27,W-.266,.088,.456,0xc4ab74)
  for(const s of sides){
   boxFlowers(kit.trim,f,s*3.115,1.014,.106,2.31,0x675d55)
  }
 }else if(q.number==='500'&&q.width<6){
  canopy(kit,q,5.376,'KENMORE',0x16452d,.574,3.125)
  word(kit.art,'GREEN LINE   •   B   C   D','#10663a','#ffffff','bold',409,48)(f,0,2.724,.547,3.726,.373)
  for(const x of [-1.802,1.879]){
   f.beam([x,.177,1.897],[x,1.104,1.897],.047,iron,6)
   f.beam([x,1.104,1.897],[x,1.104,.413],.048,iron,6)
  }
 }else if(q.number==='528'){
  // Former brasserie at the west end. Retain the long sloped glazing,
  // with paper in the windows pending the announced replacement.
  const w=q.width-.391
  for(let x=-w*.5+.471;x<w/2;x+=.907)for(const z of [.68,1.591,2.436]){
   const [u,,v]=f.p(x,0,z)
   kit.g.addPost(u,v,.479)
  }
  f.block(0,.027,2.726,w,3.53,.235,iron)
  const N=10
  for(let i=0;i<N;i++){
   const a=w*(i/N-.5),b=a+w/N,x=(a+b)/2
   f.panel(x,.406,2.854,b-a-.115,2.895,0x9b8672,4)
   f.block(x,.106,2.814,b-a-.12,.288,.123,0x564536,4)
   kit.trim.poly([f.p(a,3.548,2.921),f.p(b,3.548,2.921),f.p(b,5.308,.528),f.p(a,5.308,.528)],0x586f6b)
   f.beam([a,3.546,2.903],[a,5.325,.509],.039,black,5)
   for(const z of [1.004,1.602,2.211])f.beam([a,5.714-.732*z,z],[b,5.714-.732*z,z],.028,iron,4)
  }
  for(const s of sides){
   f.block(s*w*.499,.026,1.489,.091,3.51,2.767,iron)
   kit.trim.poly([f.p(s*w*.5,3.5,2.907),f.p(s*w*.5,5.288,.516),f.p(s*w*.5,3.505,.36)],0x436363)
  }
  word(kit.art,'528    •    KENMORE ROW','#242823','#f8e7d3','bold',641,62)(f,0,3.014,2.912,6.264,.552)
  for(const s of [-2,0,2])word(kit.art,'BUITONI     /     SPAGHETTI BAR     •     COMING SOON','#7d1618','#fff4c7','bold 31px Georgia',885,97)(f,s*3.182,1.228,2.885,5.816,.644)
 }else {
  for(const s of sides)doorTree(f,s*(q.width*.5-.683),.913)
  word(kit.art,'KENMORE ROW',null,'#cec1a4','bold 41px Georgia',485,87)(f,0,3.257,.272,3.511,.61)
 }
}

function forecourt(kit,wall,l,r,d){
 const {trim,g}=kit,[x,z,u,v]=wall.args
 const S=site(trim,g,x,z,Math.atan2(v,u))
 S.surface([[l,0],[r,0],[r,d],[l,d]],0xad7660,5,.064,2.413)
 for(const a of [d-1.818,d-.268])S.path(l,a,r,a,.227,0xb7a997,4,.078)
 for(let a=l+4.354;a<r;a+=4.891)S.path(a,0,a,d,.064,0xd2b7a2,4,.07)
}
export function hotelCommonwealth(kit){
 const east=kit.face(58366,16,17,datum),west=kit.face(58366,0,1,datum)
 const L=-east.w/2,R=east.w/2,m=west.w/2
 const a=L+10.22,b=L+19.64
 // Slate cladding around the rooftop service core behind the entrance.
 const roof=east.f
 roof.block((a+b)/2,24.398,-6.512,6.972,5.493,2.617,slate,6)
 roof.block((a+b)/2,29.651,-6.514,7.507,.313,3.012,iron)
 for(let i=0;i<22;i++)east.t.panel((a+b)/2,24.551+.236*i,-5.184,6.968,.057,0x24252a)
 for(const [l,r]of [[L,a],[b,R]]){
  roof.block((l+r)/2,26.015,-4.401,r-l+.172,.223,9.111,slate)
  for(const x of [l+.169,r-.169])roof.block(x,20.486,-4.43,.421,5.663,9.213,slate)
 }
 const back=x=>{
  const [u,,v]=east.f.p(x,0,-5.267)
  return [u,v]
 }
 const tip=x=>{
  const [u,,v]=east.f.p(x,0,.101)
  return [u,v]
 }
 elevation(kit,east,L,a,1)
 elevation(kit,east,b,R,1)
 elevation(kit,west,-m,m,7,{west:true})
 elevation(kit,kit.between(back(a),back(b),datum),-(b-a)/2,(b-a)/2,1,{center:true})
 for(const [p,q,low]of [[tip(a),back(a),7.52],[back(b),tip(b),7.52],[tip(R),kit.lot(58366)[0],-.266]]){
  const {f,t,w}=kit.between(p,q,datum)
  f.panel(0,low,.147,w+.068,20.38-low,brick,2)
  f.panel(0,17.002,.176,w+.143,3.43,limestone,4)
  f.panel(0,20.345,.199,w+.165,5.841,slate,6)
  for(const y of [6.172,9.904,13.421,17.042,20.294,26.071])if(y>low)f.block(0,y,.116,w+.291,.192,.48,pale,4)
  for(const y of [7.1,10.742,14.282,17.806])if(y>low)panes(f,t,0,y,.222,1.256,1.991)
 }
 east.f.block((a+b)*.5,7.369,-2.392,b-a+.106,.234,5.656,quoin,4)
 for(const [f,w]of [[east.f,east.w],[west.f,west.w]]){
  f.block(0,5.694,.142,w,.669,.634,limestone,4)
  f.block(0,6.281,.304,w,.163,.477,pale)
 }
 forecourt(kit,east,L,R,7.569)
 forecourt(kit,west,-m,m,12.124)
 for(const q of kit.g.outlets)if(q.id===58366&&q.opt.railStreet){
  arches(kit,q,q.name==='Hotel Commonwealth'?1:Math.max(1,Math.round(q.width/5.329)))
  if(q.name==='Hotel Commonwealth')lobby(kit,q)
  else if(q.name==='Row 34')row34(kit,q)
  else rowDoors(kit,q)
 }
}
