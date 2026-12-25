// Original station buildings in street coordinates. The survey solids
// still stop people at granite walls and allow passage under the busway.
import * as T from 'three'
import {batch} from '../../architectural.js'
import {aperture,roofOpenings} from '../../storrowTunnel.js'
import {ink,rect} from '../../panels.js'
import {site,bench} from '../../publicWorks.js'
import {tDisc,tMarker,acorn} from '../../parks.js'
import {glazing} from '../../shops/showcases.js'
import {nightMix} from '../../nightState.js'
import {builder} from './builder.js'
import {word,bronze as figure} from './fixtures.js'

const {sin,cos,PI,atan2}=Math
const iron=0x2c3233,ivory=0xf7eedb,steel=0x97a5ac,frost=0xe5eff3,stone=0xb6a799
const led=0xfff5ce,granite=0x968a7d,bronze=0x423c34,red=0xc43228
const sides=[-1,1]
export function reservePavilions(g,data){
 const pits=g.portals??=[],slabs=g.foundations??=[]
 // Cut the turf underneath the common apron and the two staircases.
 const S=site(null,g,1043.25,-263.9,-2.522)
 const paved=g.pavedPlazas??=[]
 paved.push([[-5.51,-16.2],[23.96,-16.2],[23.96,-12.49],[26.64,-12.49],[26.64,12.91],[-5.51,12.91]].map(([x,z])=>S.world(x,z)))
 function opening([x,z],angle,l,r,a,b){
  const S=site(null,g,x,z,angle)
  const q=aperture([[l,a],[r,a],[r,b],[l,b]].map(([u,v])=>{
   const [x,z]=S.world(u,v)
   return {x,z}
  }))
  pits.push(q)
  slabs.push({...q,cut:roofOpenings([q])})
 }
 for(const id of [66575,66576]){
  const [,[x,z],[X,Z]]=data.buildings[id].p
  opening([(x+X)/2,(z+Z)/2],atan2(Z-z,X-x),-1.622,1.622,-9.573,-1.318)
 }
 opening([-1703.28,571.882],-.0144,-3.009,14.218,-4.964,-1.964)
}
function glassFor(kit,name){
 const b=batch(T,glazing())
 return {b,finish(){
  const panes=b.mesh(name+' | Curtain glass')
  panes.castShadow=panes.receiveShadow=false
  kit.body.add(panes)
 }}
}
function gateSign(art,east){
 return art.plate('Park Street '+east,848,108,(c,w,h)=>{
  rect(c,0,0,w,h,'#fffae7')
  ink(c,'PARK STREET',424,27,46,505,'#10151d','900')
  rect(c,8,55,485,49,'#026543',22);rect(c,495,55,344,49,'#b71e28',22)
  ink(c,east?'GREEN LINE • GOV CTR & NORTH':'GREEN LINE • COPLEY & WEST',250,80,32,456)
  ink(c,'RED LINE • ALL TRAINS',667,80,32,322)
 })
}

function kiosk(kit,glass,id,east){
 const {trim,art,scene,g,light}=kit
 const {f,t,w,args}=kit.face(id,1,2),[x,z,u,v,y]=args
 const a=w*.5,d=11.388,m=a+.17
 const gl=glass.frame(...args)
 const S=site(trim,g,x,z,Math.atan2(v,u))
 const sign=gateSign(art,east)
 f.block(0,-.161,-.681,w,.228,1.432,granite,4)
 f.block(0,-.939,-d+.853,w,.969,1.881,granite,4)
 f.block(0,-3.831,-6.02,w,.188,8.972,0x5c5c56)
 f.block(0,-3.751,-9.599,w,4.072,.216,iron)
 for(const s of sides)f.block(s*1.943,-3.785,-5.764,.738,4.136,8.764,0xb8ac94,5)
 f.block(0,-.015,-d+.21,w,3.788,.438,stone,4)
 for(let j=0;j<22;j++){
  const H=.055-.166*j,Z=-1.425-j*.31
  t.block(0,H-.175,Z,3.312,.183,.331,0x858079,4)
  t.block(0,H,Z+.144,3.311,.015,.059,j===0?0xe4c158:0xafa799)
 }
 for(const s of sides){
  const X=s*(a-.42)
  f.block(X,-.132,-.31,.864,3.989,.78,stone,4)
  f.block(X,.007,-.297,.97,.482,.847,granite,4)
  for(const h of [1.23,2.29,3.429,3.805])t.panel(X,h,.092,.868,.018,granite)
  t.block(X,3.496,-.28,.914,.085,.834,granite)
  t.beam([X,3.71,.09],[X,3.71,.157],.107,stone,20)
  t.beam([s*1.29,.998,-.44],[s*1.29,.992,-1.429],.041,steel,9)
  t.beam([s*1.29,.992,-1.429],[s*1.29,-2.548,-8.041],.042,steel,9)
  const side=S.F(s*(a-.129),-d/2,0,-s,y)
  side.block(0,-.19,0,d,.737,.353,granite,4)
  side.block(0,.547,0,d,1.498,.287,stone,4)
  side.block(0,2.047,.02,d,.126,.39,granite)
  for(let j=0;j<=5;j++){
   const X=(j-2.5)*1.795
   side.block(X,2.133,0,j===0||j===5?1.39:.383,1.452,.261,stone,4)
  }
  for(let j=0;j<5;j++){
   const X=(j-2)*1.795
   const gs=glass.frame(...S.world(s*(a-.129),-d/2),s*v,-s*u,y)
   gs.panel(X,2.221,.077,1.537,1.14,frost)
   for(const k of [-1,0,1])side.block(X+.705*k,2.199,.09,.06,1.33,.092,iron)
   for(const h of [2.212,2.581,3.438])side.block(X,h,.085,1.482,.049,.064,iron)
   for(const k of sides){
    const x=X+k*.352
    side.beam([x-.336,2.604,.115],[x+.336,3.403,.115],.012,bronze,4)
    side.beam([x-.336,3.403,.115],[x+.336,2.604,.115],.012,bronze,4)
   }
  }
  for(let i=0;i<50;i++)side.block((i-24.5)*.223,3.918,.164,.102,.127,.205,stone)
  t.panel(s*(a-.36),1.69,.107,.364,.437,bronze)
  for(let j=0;j<7;j++)t.panel(s*(a-.36),1.991-j*.033,.114,.259,.009,ivory)
 }
 // Three door lights, with the middle leaf open against the jamb.
 const clear=w-1.702,bay=clear/3
 for(let i=0;i<4;i++)f.block(bay*(i-1.5),.029,-.154,.102,3.641,.155,iron)
 for(let i=-1;i<2;i++){
  const swung=i===0
  const [X,Z]=S.world(swung?.51:i*bay,swung?.446:-.156)
  const U=swung?u*.21+v*.978:u,V=swung?v*.21-u*.978:v
  const door=trim.frame(X,Z,U,V,y)
  for(const s of sides)door.block(s*(bay*.5-.067),.065,0,.089,2.367,.079,iron)
  door.block(0,.071,0,bay-.064,.245,.083,iron)
  door.block(0,2.329,0,bay-.064,.137,.089,iron)
  door.block(0,1.12,.04,bay-.121,.085,.087,steel)
  glass.frame(X,Z,U,V,y).panel(0,.282,0,bay-.139,2.081,frost)
  gl.panel(i*bay,2.927,-.154,bay-.082,.562,frost)
 }
 f.block(0,2.419,-.155,clear,.536,.15,iron)
 f.block(0,3.492,-.161,clear,.111,.182,iron)
 sign(f,0,2.457,-.074,clear-.073,.46)
 for(let i=-9;i<=9;i++)t.block(i*.187,3.913,.104,.085,.117,.148,stone)
 for(const [h,r,k,c]of [[3.575,.379,0,stone],[3.886,.074,.056,granite],[4.013,.094,.16,stone],[4.096,.058,.206,granite],[4.16,.093,.134,bronze]]){
  for(const s of sides){
   f.block(0,h,s*(d/2-.213+k)-d/2,w+k*2,r,.488,c,4)
   f.block(s*(a-.21+k),h,-d/2,.494,r,d,c,4)
  }
 }
 // Glass slopes in four directions over the central stair.
 const corners=[[-m,.159],[m,.159],[m,-d-.159],[-m,-d-.159]]
 for(let i=0;i<4;i++){
  const [x,z]=corners[i],[X,Z]=corners[(i+1)%4]
  const rim=a=>[x+a*(X-x),4.247,z+a*(Z-z)]
  const ridge=a=>[(x+a*(X-x))*.01,5.311,-d/2+(z+a*(Z-z)+d/2)*.546]
  const n=i%2?16:8
  for(let j=0;j<n;j++){
   const a=j/n,b=(j+1)/n
   glass.poly([rim(a),rim(b),ridge(b),ridge(a)].map(v=>f.p(...v)),frost)
   f.beam(rim(a),ridge(a),.056,0x374340,6)
  }
  f.beam(rim(0),rim(1),.083,bronze,7)
 }
 f.beam([0,5.315,-d+2.462],[0,5.315,-2.462],.112,0x516960,8)
 for(const D of [-2.019,-4.984,-7.754]){
  t.beam([0,3.655,D],[0,5.047,D],.035,bronze,5)
  t.lathe(0,D,[[.316,3.305],[.295,3.525],[.16,3.636],[.027,3.691]],led,13,16)
  t.lathe(0,D,[[.318,3.294],[.325,3.342]],bronze,14)
  t.beam([0,3.286,D],[0,3.321,D],.304,led,12,16)
 }
 light(f,0,3.367,-.25,.44,0xffdd95)
 tMarker(S,art,east?-3.53:3.53,.659,1,0,3.649)
 acorn(S,scene,east?-4.228:4.228,-5.949,1.037)
}

function plazaCart(kit){
 const {trim,g,art}=kit,S=site(trim,g,1037.926,-271.116,-2.477)
 const f=S.ground(0,0)
 S.post(0,0,.744)
 f.block(0,.213,0,1.652,.779,.947,0xb92318)
 f.block(0,.905,0,1.766,.173,.989,steel)
 for(const s of sides){
  f.beam([s*.536,.197,.436],[s*.536,.197,.539],.201,iron,13)
  f.beam([s*.536,.197,.547],[s*.536,.197,.563],.135,steel,13)
  f.block(s*.441,1.054,0,.742,.069,.882,0xd7dbcb)
  f.block(s*.417,1.112,0,.194,.042,.123,iron)
 }
 for(let i=0;i<3;i++)f.lathe(.537-i*.143,.353,[[.049,1.118],[.066,1.318],[.018,1.361],[.01,1.424]],[red,0xffbc27,0xe7e1ce][i],9)
 // Vendor in a white apron reaching for a mustard bottle.
 const navy=0x22334c,skin=0xb37951
 const {limb,head,form}=figure(trim,f,1,[0x35271d,skin,navy])
 const a=.413,d=-.785
 for(const s of sides){
  const x=a+s*.117
  f.block(x,.066,d+.057,.141,.111,.293,iron)
  limb([x,.158,d],[x,.888,d],.112,.109,navy)
  const elbow=[a+s*.289,1.17,d+.291],wrist=[a+s*.18,1.262,d+.588+s*.11]
  limb([a+s*.19,1.423,d+.086],elbow,.087,.087,navy)
  limb(elbow,wrist,.063,.067,skin)
  form(wrist,[wrist[0]-.034,wrist[1]-.062,wrist[2]+.128],.055,.048,skin)
 }
 form([a,.74,d],[a,1.555,d+.11],.243,.161,navy)
 f.block(a,.676,d+.185,.346,.688,.048,ivory)
 f.block(a,1.286,d+.222,.256,.033,.024,red)
 head(a,1.654,d+.162)
 f.lathe(a,d+.16,[[.124,1.678],[.129,1.746],[.085,1.8],[0,1.825]],red,12)
 f.block(a,1.682,d+.315,.211,.024,.146,red)
 const menu=word(art,'HOT DOGS','#b00e18','#ffe566','900 47px Arial',314,88)
 menu(f,0,.471,.479,1.538,.402)
 f.beam([0,.18,-.311],[0,2.971,-.311],.037,steel,8)
 for(let i=0;i<12;i++){
  const v=2*PI*i/12,u=2*PI*(i+1)/12,col=i%2?0xc52a25:0xffd054
  const top=(q,y=2.354)=>[1.523*cos(q),y,1.523*sin(q)-.311]
  const centre=[0,2.944,-.311]
  trim.poly([top(u),top(v),centre].map(p=>f.p(...p)),col)
  trim.poly([top(v),top(u),top(u,2.175),top(v,2.175)].map(p=>f.p(...p)),col)
  f.beam(centre,top(u),.014,bronze,4)
 }
}

// The two kiosks face the paved apron at the start of the Common.
// Follow the slope in narrow courses, leaving both stair wells clear.
function pavement(kit){
 const {trim,g}=kit
 const S=site(trim,g,1043.25,-263.9,-2.522)
 const fill=(a,b,l,r,c,t,raise)=>S.surface([[a,l],[b,l],[b,r],[a,r]],c,t,raise,2.91)
 fill(-5.5,26.623,-.14,12.888,0xb4aca1,5,.075)
 fill(-5.425,-1.996,-16.182,0,0xc39579,2,.073)
 fill(2.22,17.865,-15.4,0,0xc19a81,5,.077)
 fill(23.96,26.623,-12.484,0,0xb4aca1,5,.079)
 for(const z of [1.232,6.456,11.622]){
  fill(-5.5,26.63,z,z+.291,0x827974,5,.088)
  fill(-5.5,26.63,z+.31,z+.377,0xf3dcc2,5,.097)
 }
 for(let j=0;j<7;j++){
  const x=-5.31+5.271*j
  fill(x,x+.206,-.05,12.883,0x968d7c,4,.103)
 }
 for(const x of [2.697,17.962]){
  for(const z of [-3.94,-6.43]){
   bench(S.F(x+(x<5?1.21:-1.21),z,0,x<5?-1:1,S.Y(x,z)+.075))
  }
 }
}
function park(kit){
 pavement(kit)
 const glass=glassFor(kit,'Park Street')
 kiosk(kit,glass.b,66575,true)
 kiosk(kit,glass.b,66576,false)
 plazaCart(kit)
 glass.finish()
}

function cityHall(kit){
 const {g,B,trim,body,art,light}=kit
 const glass=glassFor(kit,'Government Center')
 // Long axis runs SW to NE. Plate-glass volume on the plaza side, a
 // separate low glass and steel box facing west toward Cambridge St.
 const [x,z]=[1289.47,-631.52],u=.8487,v=.5289
 const level=11.847
 const xy=(a,b)=>[x+u*a-v*b,z+v*a+u*b]
 const F=(b,a,d,c=1,s=0)=>b.frame(...xy(a,d),c*u-s*v,c*v+s*u,level)
 const f=F(B,0,0),t=F(trim,0,0)
 const mat=new T.MeshBasicMaterial({color:0xf3f4e6,side:T.DoubleSide})
 // A single material for the exposed steel frame. Daylight on the white
 // steel gives way to local LED uplighting in the evening.
 const night=batch(T,mat),lit=F(night,0,0)
 const X=5.484,w=9.561,d=40.05,h=12.381
 const length=d/2
 f.block(X,-2.476,0,w+.53,2.527,d+.437,0x958d85,4)
 f.block(X,h-.164,0,w+.069,.216,d+.06,0x65747b)
 f.block(X,h-.183,0,w-.313,.038,d-.382,0xebf5f2)
 f.block(-4.973,-2.472,0,11.457,2.516,32.78,granite,4)
 f.block(-4.992,4.225,0,11.686,.358,32.91,steel,6)
 f.block(-4.925,4.561,0,11.661,.074,32.95,frost)
 f.block(-5.378,4.132,0,11.209,.129,32.462,ivory)
 for(const s of sides){
  const side=F(trim,X+s*w*.5,0,0,-s)
  const gs=F(glass.b,X+s*w*.5,0,0,-s)
  const start=s>0?0:4.48
  for(let i=0;i<=22;i++){
   const a=d*i/22-length
   side.block(a,start,0,.043,h-start,.086,iron)
   if(i===22)continue
   for(let j=1;j<3;j++)side.block(a,h*j/3,.081,.261,.084,.081,steel)
  }
  gs.panel(0,start,0,d,h-start,frost)
  const end=F(trim,X,s*length,s,0),eg=F(glass.b,X,s*length,s,0)
  eg.panel(0,.041,0,w,h-.049,frost)
  for(let i=0;i<=5;i++)end.block(w*(i/5-.5),0,0,.044,h,.086,iron)
  for(let j=0;j<4;j++){
   side.block(0,.068+(h-.158)*j/3,0,d,.043,.085,iron)
   end.block(0,.068+(h-.158)*j/3,0,w,.043,.082,iron)
  }
  const rail=F(night,X+s*(w/2-.901),0,0,-s)
  for(const y of [4.152,h-.947])rail.block(0,y,0,d-1.37,.173,.259,frost)
  for(let i=0;i<=10;i++){
   const j=(i-5)*3.831
   rail.block(j,0,0,.21,h-.475,.331,frost)
   rail.block(j,0,.103,.334,h-.414,.051,frost)
   t.block(X+s*(w/2-.947),.114,j,.523,.112,.511,0x749efa,16)
  }
  const Z=s*(length-.775)
  for(const r of sides)lit.beam([X-r*3.827,4.365,Z],[X+r*3.827,h-.959,Z],.066,frost,8)
  const extension=F(trim,-4.886,s*16.264,s,0)
  extension.block(0,0,0,11.307,.253,.25,steel)
  F(glass.b,-4.886,s*16.264,s,0).panel(0,.173,0,11.227,4.057,frost)
  for(let i=-3;i<=3;i++)extension.block(i*1.744,0,0,.114,4.266,.164,steel)
 }
 for(let i=-5;i<=5;i++){
  const j=i*3.831
  lit.block(X,h-.965,j,w-.923,.218,.157,frost)
  if(i%2===0)t.block(X,h-.994,j,w-1.091,.084,.089,0xa4e2fd,16)
  for(const s of sides)f.block(-5+s*3.659,4.074,j*.81,1.932,.091,.217,led,16)
 }
 const beams=night.mesh('Government Center | LED frame')
 const day=new T.Color(0xaab9c0),blue=new T.Color(0x487bff)
 beams.castShadow=beams.receiveShadow=false
 beams.onBeforeRender=()=>mat.color.copy(day).lerp(blue,nightMix.value)
 body.add(beams)
 // A bank of turnstiles, ticket machines and the glass lift enclosure.
 const lobby=F(trim,-10.529,0,0,1),doors=F(glass.b,-10.529,0,0,1)
 lobby.block(0,2.731,.084,32.472,.562,.197,0x171f24)
 doors.panel(0,.013,0,32.507,4.129,frost)
 const title=word(art,'Government Center','#131b22','#ffffff','bold 59px Arial',619,82)
 for(let i=-9;i<=9;i++){
  const a=i*1.753
  lobby.block(a,0,0,.138,4.228,.129,steel)
  lobby.block(a,.056,-4.513,.189,4.191,.221,steel)
  if(i%6===0){
   title(lobby,a,2.765,.195,3.693,.47)
   tDisc(art)(lobby,a+2.159,2.748,.197,.509,.509)
  }
  if(i===9)continue
  const b=a+.875
  lobby.block(b,.036,0,1.645,.108,.119,steel)
  lobby.block(b,2.443,0,1.643,.124,.091,steel)
  if(Math.abs(i%6)>2)continue
  lobby.block(b,0,0,.059,2.448,.123,steel)
  for(const c of sides)lobby.block(b+c*.426,1.007,.091,.721,.096,.103,frost)
 }
 for(let i=-5;i<=5;i++){
  const a=i*1.229
  lobby.block(a,.028,-5.035,.351,.947,1.611,steel)
  lobby.block(a,.998,-5.035,.301,.071,1.61,iron)
  lobby.block(a,.85,-4.204,.164,.149,.068,0x82ee9c,16)
  if(i<5)lobby.panel(a+.608,.41,-4.912,.711,.52,0x75b3bc)
 }
 for(const z of [-11.424,12.716]){
  f.block(4.47,0,z,3.669,4.743,4.731,0x6d7e82,6)
  for(const s of sides)t.block(4.47+s*.499,0,z+2.398,.952,2.64,.091,steel,7)
  light(f,1.186,3.714,z,.782,0xbad0ff)
 }
 for(let i=-2;i<=2;i++){
  const a=i*1.32
  f.block(X+a,.024,0,1.265,2.022,.71,0x495053)
  t.panel(X+a,.871,.375,.956,1.109,0xe6d51e)
  t.panel(X+a,1.217,.391,.603,.464,0x80b7c2,16)
  t.panel(X+a,.734,.392,.758,.186,0x121f24)
 }
 glass.finish()

 // Short flights and illuminated edges take up the grade change across
 // City Hall Plaza. Keep the entrance side level with the sidewalk.
 const S=site(trim,g,x,z,Math.atan2(v,u))
 const wall=F(trim,-17.12,-9.711,0,1)
 const b=F(B,-17.12,-9.711,0,1)
 b.block(0,-.838,0,9.421,1.243,.758,granite,4)
 b.block(0,.371,0,9.461,.114,.769,stone,4)
 word(art,'G O V E R N M E N T   C E N T E R',null,'#26282b','bold 37px Arial',940,75)(wall,0,-.23,.407,7.653,.498)
 for(let i=-4;i<=4;i++)S.post(-17.12,-9.711+i,.553)
 tMarker(S,art,-17.141,-6.831,0,1,4.926)
 const sign=F(trim,-12.706,5.343,0,1)
 sign.block(0,.14,0,.678,2.352,.411,iron)
 sign.panel(0,.611,.226,.582,1.674,0xe4e1d9,16)
 for(let j=0;j<7;j++)sign.panel(0,1.772-j*.141,.246,.523,.041,0x32484c)
 for(const s of sides){
  const t=F(trim,4.725,s*(length+.141),s,0)
  for(let i=0;i<7;i++){
   t.block(0,-1.953,i*.379,11.416,2.048-i*.151,.414,0xb4aca0,4)
   for(const u of sides)t.block(u*4.827,-.031-i*.151,i*.379+.216,.335,.089,.063,0xffe8bc,16)
  }
 }
 for(let i=0;i<6;i++)f.block(-5.062,-1.923,-16.61-i*.361,10.881,2.002-i*.152,.398,0xbcb4a5,4)
 for(let j=0;j<5;j++){
  const Z=-14+j*7.981
  S.tree(14.528,Z,.738,0x95ac6a,.045)
  S.ground(14.528,Z).block(0,0,0,2.66,.201,2.66,0x8d867b,4)
  if(j<4)bench(S.ground(14.473,Z+4,0,-1),0,0,3.012,granite,iron)
 }
}

// Through buses sweep off the public road and round the tight loop by
// the signal. Keep the paving flush with the surveyed intersection.
function busway(kit){
 const {trim,g,art}=kit,S=site(trim,g,0,0)
 const points=[[-1774.21,580.18],[-1764.63,574.953],[-1748.97,565.013],[-1740.292,561.327],[-1733.5,559.633],
  [-1680.352,556.677],[-1675.67,555.813],[-1673.11,554.31],[-1670.471,551.317],[-1669.79,548.235],
  [-1672.49,544.821],[-1661.52,544.27],[-1661.936,552.189],[-1663.629,556.561],[-1667.02,559.935],
  [-1671.635,562.018],[-1676.122,562.944],[-1735.858,566.298],[-1744.916,569.986],[-1763.491,580.659],[-1774.43,584.754]]
 S.surface(points,0x535052,6,.082,3.194)
 const strip=(x,z,X,Z,w,c)=>S.path(x,z,X,Z,w,c,6,.101)
 strip(-1726.38,565.684,-1676.212,562.868,.185,0xf3c154)
 strip(-1726.38,565.194,-1676.224,562.416,.084,0xe6e0d1)
 strip(-1732.869,560.096,-1680.42,557.218,.092,0xe8e2db)
 for(let j=0;j<5;j++){
  const x=-1728.421+11.026*j,z=562.401-.604*j
  strip(x,z,x+2.853,z-.163,.102,0xeee5d3)
 }
 for(const k of [0,1,2]){
  const x=-1682.74-12.365*k,z=564.024+.698*k
  const face=trim.frame(x,z,-.9984,.0563,g.height(x,z))
  face.block(0,.411,-.096,2.087,.575,.133,iron)
  for(const s of sides)face.block(s*.851,0,-.086,.051,.51,.074,iron)
  const front=word(art,['A     57','B     60','C    8   19'][k],'#181819','#fbd54e','bold 55px Arial',365,80)
  front(face,0,.454,-.012,1.991,.46)
  const back=trim.frame(x,z,.9984,-.0563,g.height(x,z))
  word(art,['57    Watertown','60    Chestnut Hill','8    /    19'][k],'#181819','#fbd54e','bold 46px Arial',366,78)(back,0,.454,.177,1.991,.46)
 }
}
function kenmore(kit){
 const {B,trim,art,g,light}=kit
 const glass=glassFor(kit,'Kenmore')
 busway(kit)
 const x=-1703.28,z=571.882,u=.999896,v=-.0144,y=3.495
 const f=B.frame(x,z,u,v,y),t=trim.frame(x,z,u,v,y)
 const S=site(trim,g,x,z,Math.atan2(v,u))
 const curve=(a,p)=>{
  const theta=PI*.5*p
  return [a,.671+(5.475+a*.046)*sin(theta),-(8.67+a*.143)*(1-cos(theta))]
 }
 // Twin curved ribs, tension diagonals, a shield of glass turning
 // into the bus roof. The canopy fans toward the east.
 for(let j=0;j<=10;j++){
  const X=(j-5)*4.12
  t.block(X,-.273,-.044,.651,.964,.948,0x484d4d)
  for(const s of sides){
   const a=X+s*.132
   for(let i=0;i<16;i++){
    const p=curve(a,i/16),q=curve(a,(i+1)/16)
    f.beam(p,q,.074,0x77838a,7)
    if(i%2)continue
    t.beam(p,curve(a-s*.264,(i+2)/16),.035,iron,5)
    t.beam(p,curve(a-s*.264,i/16),.042,steel,5)
   }
  }
  if(j===10)continue
  const pt=(a,i)=>{
   const [X,Y,Z]=curve(a,i/16)
   return f.p(X,Y+sin(i/16*PI*.5)*.153,Z+cos(i/16*PI*.5)*.143)
  }
  for(let i=0;i<16;i++){
   const a=X,b=X+4.12
   glass.b.poly([pt(a,i),pt(b,i),pt(b,i+1),pt(a,i+1)],frost)
   if(i%4===0)t.beam(curve(a,i/16),curve(b,i/16),.032,steel,5)
  }
  f.beam(curve(X,1),curve(X+4.12,1),.075,steel,8)
  t.block(X+2.03,4.91+X*.046,-4.59-X*.084,3.506,.071,.096,led,16)
  if(j%2===0)light(f,X+2.03,4.764+X*.046,-4.81-X*.084,.417,0xe7f5ff)
  if(j!==4&&j!==8)continue
  for(const s of sides)t.beam([X-.893*s,.096,-3.697],[X,4.518+X*.046,-3.66],.109,steel,8)
 }
 f.block(0,-.419,-.119,41.526,1.047,.548,0x4d5353,4)
 for(let j=0;j<15;j++){
  const a=-20.818+j*2.781
  f.block(a+1.402,-.261,-1.067,2.802,.312,2.118,0xc5c6bd,5)
  if(j<6||j>12)f.block(a+1.402,-.261,-3.492,2.802,.312,2.949,0xc5c6bd,5)
 }
 f.block(5.56,-3.188,-3.55,18.32,.277,3.511,0x2f3536,7)
 for(const z of [-4.949,-1.973])f.block(5.561,-3.129,z,17.461,3.251,.197,0x777a76,6)
 const label=word(art,'Kenmore    /    All trains','#182128','#f2f5f1','bold 43px Arial',492,70)
 for(const s of sides){
  const a=5.6+s*8.61
  const face=trim.frame(...S.world(a,-3.456),v*s,-u*s,y)
  for(const k of sides)face.block(k*1.329,0,0,.106,3.22,.109,iron)
  face.block(0,2.531,0,2.848,.712,.267,iron)
  face.panel(0,3.061,.15,2.781,.141,0x07824e)
  label(face,0,2.601,.15,2.73,.438)
  face.block(0,-.435,.644,2.945,.502,1.388,0x8d9594,5)
  for(let i=0;i<19;i++){
   face.block(0,-.101-.16*i,-.158-i*.329,2.864,.174,.336,0x707574,7)
   face.block(0,.069-.16*i,-.014-i*.329,2.811,.011,.035,0xeddf79)
  }
  for(const k of sides)face.beam([k*1.23,.927,.247],[k*1.23,-1.962,-6.132],.045,steel,8)
  tDisc(art)(face,0,3.375,.089,.701,.701)
 }
 for(const k of [-4.969,-1.966]){
  f.block(5.604,.033,k,17.374,.602,.216,granite,4)
  t.block(5.604,1.117,k,17.423,.083,.102,steel)
  for(let i=0;i<20;i++)t.block(-2.796+i*.888,.634,k,.039,.493,.041,steel)
 }
 // Lead arrivals at Bay C away from the exit-only escalator.
 const board=trim.frame(...S.world(4.743,-5.124),-u,-v,y)
 board.block(0,2.516,0,7.32,.772,.128,iron)
 for(const a of [-3.116,3.116])board.block(a,3.17,0,.045,2.831,.052,steel)
 word(art,'←   Green Line trains     /     Kenmore','#095837','#ffffff','bold 52px Arial',754,85)(board,0,2.611,.08,7.165,.595)
 for(const a of [-17.319,-12.911,-8.589]){
  bench(S.F(a,-1.268,-1,0,y+.079),0,0,3.32,0x697479,iron)
  S.post(a,-1.288,.34)
 }
 tMarker(S,art,-15.741,-3.294,-1,0,4.348)
 for(const [X,routes]of [[-17.89,'C    8   19'],[7.856,'B   60    A   57']]){
  const face=trim.frame(...S.world(X,-5.75),-u,-v,y)
  face.block(0,.009,0,.096,3.169,.105,steel)
  face.block(0,1.337,0,.72,1.733,.155,iron)
  word(art,'Kenmore','#f9cb41','#252634','bold 38px Arial',192,58)(face,0,2.591,.088,.676,.401)
  word(art,routes,'#18191a','#fff7e5','bold 38px Arial',267,80)(face,0,2.275,.094,.7,.315)
  face.panel(0,1.419,.101,.599,.853,ivory)
  for(let i=0;i<8;i++)face.panel(0,2.166-i*.081,.111,.473,.025,iron)
 }
 glass.finish()
}

export function transitBuildings(scene,g,data,mat){
 for(const [name,x,z,fn]of [
  ['Park Street',1033,-270,park],['Government Center',1289,-631,cityHall],['Kenmore',-1703,567,kenmore]
 ]){
  const kit=builder(scene,g,data,mat,name,x,z,309)
  fn(kit);kit.finish()
 }
}
