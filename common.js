// The Tremont Street subway headhouses, the southern edge of the Common,
// and the walk from Arlington to Charles through the Public Garden.
import * as T from 'three'
import {interior} from './common/interior.js'
import {batch,dice} from './architectural.js'
import {site,areaDetail,bench} from './publicWorks.js'
import {panelAtlas,rect,ink} from './panels.js'
import {insetFrame,windowUnit,cornice,fanlight} from './shops/elevations.js'
import {acorn,parkFence,gatepost,descent,tDisc,tMarker} from './parks.js'
import {bistro} from './shops/showcases.js'
import {atTable} from './shops/guests.js'
import {stonework} from './stonework.js'

const {sin,cos,PI,round,hypot}=Math
const stone=0xbdb8aa,trim=0xded7c7,dull=0x8e887a,metal=0x262a2b,brass=0xb49058
const teal=0x354f45,iron=0x252e2b,slate=0x464541,warm=0xffe0a4
function headhouse(scene,B,S,art,x,z,u,v,inbound){
 const d=10.216,w=5.003,a=w/2
 const f=descent(B,S,art,x,z,u,v,3.668,3.003,4.33,'Boylston',inbound?'Park St & North':'Westbound')
 const {p,block,beam,panel}=f
 const sign=art.plate('green-pediment'+inbound,565,116,(c,W,H)=>{
  rect(c,0,0,W,H,'#076740');rect(c,0,81,W,35,'#e5e1c9')
  ink(c,'B O Y L S T O N',283,42,62,501,'#ffffe9')
  ink(c,inbound?'GREEN LINE    •    PARK ST & NORTH':'GREEN LINE    •    WESTBOUND',283,100,24,508,'#121b19')
 })
 block(0,-.328,-(d+4.291)/2,w-.063,3.673,d-4.193,stone,4)
 for(const s of [-1,1]){
  const X=s*(a-.269)
  block(X,-.216,-d/2,.606,3.631,d,stone,4)
  block(X,0,-.151,.795,3.258,.436,stone,5)
  block(X,.056,-.112,.876,.568,.664,dull)
  block(X,2.761,-.035,.883,.127,.713,trim)
  block(X,2.902,.102,.974,.169,.622,stone)
  const [side]=insetFrame(B,f,a*s,(s-1)*d/2,a*s,-(s+1)*d/2)
  side.block(0,-.137,-.151,d+.049,.588,.515,dull)
  side.block(0,.421,.021,d+.071,.116,.233,trim)
  side.block(0,2.09,.01,d,.108,.122,dull)
  side.block(0,1.934,.013,d,.162,.083,stone)
  for(let j=0;j<6;j++){
   const x=(j-2.5)*1.498
   windowUnit(side,x,2.304,.063,1.273,.796,dull,{frame:metal,sashes:3,divide:.463,muntins:true,reflect:0xc2b5a2})
   side.block(x,2.279,.174,1.236,.029,.158,brass)
  }
  for(let j=0;j<=30;j++)side.block(d*(j/30-.5),3.344,.094,.112,.139,.166,stone)
  for(let j=0;j<3;j++){
   const D=-.734-2.057*j
   S.post(x+u*X-v*D,z+v*X+u*D,.317)
  }
 }
 block(0,3.061,-d*.5,w+.172,.477,d+.178,stone,4)
 block(0,3.476,-d*.5,w+.351,.139,d+.331,trim)
 block(0,3.609,-d*.5,w+.442,.119,d+.414,metal)
 block(0,2.853,.212,3.967,.764,.139,iron)
 sign(f,0,2.878,.289,3.891,.699)
 const [back]=insetFrame(B,f,a,-d,-a,-d)
 for(let j=-1;j<=1;j++)windowUnit(back,j*1.411,2.279,.084,1.19,.841,dull,{frame:metal,sashes:3,muntins:true})
 back.block(0,.004,.033,w+.046,.549,.396,dull)
 // Hipped glass-and-iron roofs, with ribbed ridge, skylight and corner caps.
 const m=w*.5+.228,k=d/2+.198
 const points=[[-m,k],[m,k],[m,-k],[-m,-k]]
 for(let i=0;i<4;i++){
  const [X,Z]=points[i],[A,D]=points[(i+1)%4]
  const rim=t=>[X+(A-X)*t,3.747,Z+(D-Z)*t-d/2]
  const top=t=>[.02*(X+(A-X)*t),5.057,(Z+(D-Z)*t)*(1-m/k)-d/2]
  const n=i%2?13:7
  for(let j=0;j<n;j++){
   const a=j/n,b=(j+1)/n
   B.poly([rim(a),rim(b),top(b),top(a)].map(v=>p(...v)),j%3?0x86968e:0xa7aaa1,0,null,[.736,.84,1,.973])
   beam(rim(a),top(a),.036,metal,5)
  }
  beam(rim(0),rim(1),.067,metal,5)
 }
 beam([0,5.064,-d+m],[0,5.064,-m],.103,metal,8)
 for(const b of [-m,-d+m])f.lathe(0,b,[[.078,5.024],[.099,5.169],[0,5.412]],iron,9)
 block(0,3.871,-d/2,.223,.109,d-2.751,warm,16)
 S.light(scene,x,z,2.761,0xffdbad,.361)
 S.post(x+v*6,z-u*6,1.754)
 S.post(x+v*9,z-u*9,1.531)
}

function buryingGround(B,S,art,scene){
 const rng=dice(1756),ground=[[55.4,-20.8],[109.6,-87.2],[168.5,-92.7],[169.4,-91.2],[159.4,-42.1],[158.9,-20.5]]
 S.surface(ground,0x698347,4,.026,6.37)
 parkFence(S,[[141.37,-20.21],ground[0],[109.6,-87.2],[168.5,-92.7],...ground.slice(3),[145.133,-20.25]],2.144,.622)
 for(const x of [141.217,145.29])gatepost(S.ground(x,-20.222),0,0,.626,2.431)
 const f=S.ground(143.153,-20.214)
 const name=art.plate('burying',406,64,(c,W,H)=>{
  rect(c,0,0,W,H,'#2f382d');rect(c,5,3,W-10,H-6,'#c9bc86');rect(c,6,4,W-12,H-8,'#2f382d')
  ink(c,'CENTRAL BURYING GROUND',W/2,H*.526,0,W-19,'#eed6a0','bold 24px Georgia')
 })
 f.block(0,2.067,.203,3.409,.629,.441,iron)
 name(f,0,2.091,.428,3.331,.57)
 S.path(143,-13.291,141,-69.18,1.841,0xbba887,4,.066)
 S.path(98,-55,164,-57,1.378,0xab9c7c,4,.07)
 for(let k=0;k<14;k++){
  const z=-23.34-k*4.713
  for(let x=61+3.741*k;x<155;){
   const X=x+rng()*.432,Z=z+rng()*.532,r=.187+rng()*.233
   x+=1.464+2.651*rng()
   if(X>138.66&&X<145.029||Math.abs(Z+56)<1.703)continue
   const a=rng()*.368-.074,f=S.ground(X,Z,cos(a),sin(a))
   const c=[0x756f64,0x8d8773,0x565951,0x515450,0xbdb5a4,0x847862][round(rng()*5)]
   if(rng()>.941){
    f.block(0,-.173,0,.727,.502,.644,stone,4)
    f.lathe(0,0,[[.329,.28],[.318,.56],[.188,.634],[.113,2.363],[0,2.592]],c,4)
    continue
   }
   const h=.391+rng()*.53
   f.block(0,-.164,0,2*r,h+.184,.131,c,4)
   if(rng()>.176){
    for(let i=0;i<7;i++){
     const pt=(j,d)=>f.p(.856*r*cos(j*PI/7),h+.011+.721*r*sin(j*PI/7),d)
     B.poly([f.p(0,h,.058),pt(i,.061),pt(i+1,.061)],c)
     B.poly([f.p(0,h,-.059),pt(i,-.061),pt(i+1,-.061)],c)
     B.poly([pt(i,.061),pt(i,-.061),pt(i+1,-.061),pt(i+1,.061)],c)
    }
   }
   for(let j=0;j<3;j++)f.panel(0,h-.046-j*.066,.074,r*(j===1?1.453:.873),.013,0x474137)
  }
 }
 S.path(56,-12.83,185,-12.092,4.54,0xbdbcab,5,.061)
 for(let j=0;j<8;j++){
  const x=61.83+j*16.31
  acorn(S,scene,x+(j===5?5.186:0),-16.27+.003*x)
  if(j!==5){
   bench(S.ground(x+3.461,-17.037),0,0,2.354,0x534232)
   bench(S.ground(x+5.895,-17.037),0,0,2.354,0x534232)
  }
 }
}

function corner(scene,B,S,art,green){
 const inkBlue=0x4e315f,rosa=0x934b66
 S.surface([[185,-12],[194,-48],[202,-54],[233,-58],[236,-34],[233,-10.4],[212,-10.4]],0xbeb5a3,4,.029)
 S.surface([[188,-15.8],[196.623,-48.02],[199.32,-50.495],[214.342,-30.059],[216.884,-23.332],[215.053,-16.327],[212,-15.56]],0x92a958,4,.038)
 S.surface([[199,-54.723],[187,-13.926],[181.675,-16.471],[192.613,-55.013]],0xbdb7a7,4,.052)
 S.path(201,-55,219.7,-29.845,4.876,0xb6b3a9,4,.044)
 S.path(223,-31,228,-67,5.331,0xb8b5a7,4,.046)
 headhouse(scene,B,S,art,228.21,-19.498,.989,.148,true)
 // Tremont Street has separate platforms. Walk north on the Common
 // for the second entrance opposite the road to the theater district.
 if(green){
  const [x,z]=S.local(860.26,87.36)
  headhouse(scene,B,S,art,x,z,.943,.333,false)
  S.path(222.95,-65.6,x,z,4.97,0xb8b5a7,4,.071)
  tMarker(S,art,x+3.245,z+2.631,.943,.333)
 }else{
  headhouse(scene,B,S,art,212.5,-32.327,.771,-.637,false)
  tMarker(S,art,209.401,-30.215,.812,-.584)
 }
 tMarker(S,art,232.843,-17.058,.99,.138)
 acorn(S,scene,234.283,-31.19)
 acorn(S,scene,223.076,-42.35)
 acorn(S,scene,199.785,-15.11)
 acorn(S,scene,186.06,-15.177)
 for(const [a,b] of [[[200.561,-17.124],[191.112,-17.229]],[[191.112,-17.229],[194.829,-29.23]],[[196.5,-34.275],[198.496,-41.615]],[[209.491,-27.495],[214.282,-23.331]],[[214.282,-23.331],[212.382,-17.115]],[[212.382,-17.115],[203.5,-17.115]]])parkFence(S,[a,b],1.041,0,inkBlue)
 // Open-air acoustic stage with a real drum kit and standing microphones.
 const f=S.ground(198.495,-31.747,.9542,-.2992)
 const {block,beam,lathe,p}=f
 block(0,-.184,0,7.11,.677,4.061,0x242324)
 for(let j=0;j<9;j++)block(0,.447,j*.438-1.771,7.111,.071,.418,0xb09065)
 block(0,.536,-1.924,6.892,3.149,.154,inkBlue)
 for(const s of [-1,1]){
  block(s*3.401,.341,0,.096,3.697,4.133,0x132439)
  block(s*3.401,3.646,0,.159,.239,4.492,metal)
  for(const z of [1.96,-1.96])beam([s*3.396,.438,z],[s*3.396,3.89,z],.082,0x677175,6)
  B.poly([p(s*3.709,3.755,2.794),p(0,4.546,2.794),p(0,4.546,-2.352),p(s*3.709,3.755,-2.352)],inkBlue)
  block(s*3.044,.536,1.676,.544,1.508,.478,0x222124)
  for(let j=0;j<3;j++){
   const {ring}=stonework(B)
   ring(f,s*3.048,.811+j*.482,1.934,.173,.032,0x3d4141,12)
  }
  for(let j=1;j<=5;j++){
   const x=s*j*.615
   block(x,3.75-.049*j,1.899,.219,.25,.237,metal)
   block(x,3.696-.049*j,1.961,.149,.057,.183,j%2?0xeeb1fb:0xffdda6,16)
  }
 }
 const banner=art.plate('uncommon',544,147,(c,W,H)=>{
  rect(c,0,0,W,H,'#162d42');rect(c,0,6,W,4,'#dc6e44')
  ink(c,'UnCommon Stage',272,69,56,511,'#f4ecde','bold 64px Georgia')
  ink(c,'E  M  E  R  S  O  N       C  O  L  L  E  G  E',272,125,20,483,'#f2b55d')
 })
 banner(f,0,2.066,-1.836,5.689,1.411)
 f.beam([0,1.096,-.133],[0,1.096,.569],.55,0xbc512e,19)
 f.panel(0,.569,.592,1.099,1.073,0xf8f6da,13)
 for(let j=-1;j<=1;j++){
  const x=j*1.045
  lathe(x,-.213,[[.069,.517],[.023,1.217],[.273,1.256],[.27,1.558,0xa9472d],[.293,1.582,0xd4c9ab],[0,1.589]],stone,12)
  if(j){
   const X=x*1.412
   lathe(X,.3,[[.032,.51],[.015,1.862],[.432,1.879],[.135,1.99],[.023,2.073]],brass,10)
   lathe(x+.3,1.511,[[.182,.549],[.022,.594],[.017,2.024]],metal,8)
   beam([x+.342,2.023,1.578],[x+.187,2.145,1.259],.04,metal)
  }
 }
 const tavern=S.ground(210.731,-21.067,0,1)
 tavern.block(0,-.114,0,6.742,1.217,2.662,0x503a28)
 for(let i=0;i<48;i++)tavern.block((i-23.5)*.139,.029,1.334,.126,1.074,.031,i%3?0xa37444:0x946a46)
 tavern.block(0,1.064,.074,6.809,.106,3.114,0xb07d4d)
 tavern.block(0,1.137,-1.318,6.731,1.536,.188,0x202325)
 for(let k=0;k<7;k++){
  const x=k*.85-2.511
  tavern.lathe(x,.561,[[.071,1.167],[.054,1.58],[.124,1.614],[.084,1.816]],brass,7)
  tavern.block(x,1.724,.72,.078,.255,.092,k%2?rosa:teal)
 }
 tavern.block(0,2.639,0,6.859,.602,3.064,0x867867)
 for(const sign of [-1,1])tavern.block(sign*3.254,.98,.995,.118,1.776,.121,metal)
 const bar=art.plate('harpoon',512,68,(c,W,H)=>{
  rect(c,0,0,W,H,'#173052')
  ink(c,'HARPOON    BEER    GARDEN',W/2,H*.529,39,491,'#fff1d9','bold 41px Georgia')
 })
 bar(tavern,0,2.674,1.544,6.579,.537)
 for(let i=0;i<3;i++)for(let j=0;j<5;j++){
  const x=194.639+i*4.111+(j%2)*.669,z=-18.661-j*2.173,a=.773*sin(i*5+j*3)
  if(i===0&&j===4)continue
  const table=S.ground(x,z,cos(a),sin(a))
  bistro(table,0,0,metal,0xcfa675,.066,i+3*j)
  if((i+j)%3!==0){
   atTable(table,0,0,.066,i+3*j,i,1)
   if(j%2)atTable(table,0,0,.066,i+3*j,j,-1)
  }else table.lathe(0,0,[[.018,.871],[.019,2.176],[1.256,2.154],[1.25,2.294],[.169,2.781],[.008,2.817]],i%2?0x314971:0xf0e2c9,9)
 }
 const garland=S.ground(201.123,-22.465)
 for(const s of [-1,1]){
  garland.block(-7.416+.71*s,0,s*4.113,.086,3.863,.077,metal)
  garland.block(7.148,0,s*4.113,.086,3.863,.077,metal)
  const pt=i=>[-7.416+.71*s+(14.564-.71*s)*i/36,3.762-.788*sin(i*PI/36),4.113*s]
  for(let i=0;i<36;i++){
   garland.beam(pt(i),pt(i+1),.012,iron,4)
   const [x,y,d]=pt(i)
   garland.block(x,y-.119,d,.072,.107,.071,warm,16)
  }
 }
 S.light(scene,198.373,-30.084,3.481,0xffbb94,.92)
 S.light(scene,208.992,-21.07,2.37,0xfed499,.7)
 S.post(198.495,-31.747,1.922)
 S.post(210.731,-21.067,1.488)
}

// A small cast bronze figure on a granite plinth. Each memorial has a
// different stance and attributes. These are unanimated architectural props.
export function bronzeFigure(B,f,pedestal,pose,scale){
 const c=pose===5?0x484439:0x415044,b=pose===5?0x564a38:0x546353
 const d=0x2a322d,y=pedestal,h=scale
 const xyz=(x,y,z)=>[x*h,pedestal+y*h,z*h]
 const limb=(from,to,r,color=c,n=9)=>f.beam(xyz(...from),xyz(...to),r*h,color,n)
 const statue=(x,z,a,color,n=10)=>f.lathe(x*h,z*h,a.map(([r,t])=>[r*h,y+t*h]),color,n)
 const panel=(pts,c)=>B.poly(pts.map(q=>f.p(...xyz(...q))),c)
 const poe=pose===5,leg=poe?.387:.171,m=0
 for(const s of [-1,1]){
  const dx=s*.136,z=leg*s
  limb([s*.098,.879+m,0],[dx,.457,z*.626],.098)
  limb([dx,.457,z*.626],[dx,.074,z],.078,b)
  limb([dx,.069,z-.09],[dx,.043,z+.192],.064,c)
  limb([dx,.142,z-.007],[dx,.053,z],.088,d)
 }
 statue(0,0,[[.324,.656+m],[.286,.819+m],[.178,1.09+m],[.226,1.309+m],[.202,1.47+m],[.069,1.549+m]],c,11)
 const pts=[[-.211,1.416+m,.125],[-.091,1.503+m,.102],[0,1.273+m,.24],[-.213,1.331+m,.164]]
 panel(pts,b);panel(pts.map(([x,y,z])=>[-x,y,z]),b)
 statue(0,.041,[[.074,1.443+m],[.071,1.561+m],[.094,1.593+m],[.122,1.726+m],[.117,1.818+m],[.048,1.867+m],[0,1.873+m]],b,11)
 statue(0,.013,[[.129,1.711+m],[.145,1.789+m],[.113,1.852+m],[.057,1.89+m],[0,1.895+m]],d,11)
 limb([.009,1.714+m,.148],[.014,1.674+m,.185],.019)
 for(const s of [-1,1]){
  const step=poe?s*.121:.01,elbow=[s*.258,1.154+m,.066+step]
  const hand=[s*.225,1.012+m,.214+step]
  if(poe){hand[1]=.874;hand[2]=s*.206}
  if(pose===0){
   hand[0]=s*.07;hand[1]=1.227-.071*s;hand[2]=.233
   if(s===1)limb([0,1.416,.247],[.11,1.089,.297],.032,b)
  }
  if(pose===1&&s===1)hand[2]=.419
  if(pose===2&&s===-1){hand[0]=-.012;hand[1]=1.336;hand[2]=.245}
  if(pose===3&&s===1){elbow[0]=.498;elbow[1]=1.438;hand[0]=.633;hand[1]=1.697}
  if(pose===4&&s===1){hand[0]=.056;hand[1]=1.209;hand[2]=.277}
  limb([s*.169,1.407+m,.01],elbow,.086)
  limb(elbow,hand,.066)
  limb(hand,[hand[0]+.031,hand[1]-.069,hand[2]+.043],.054,b)
  if(pose===1&&s===1)limb(hand,[.155,.041,.383],.024,d)
  if(pose===4||poe){
   const tail=poe?-.725:-.293
   panel([[s*.057,1.144,.011],[s*.211,1.124,.055],[s*.449,.461,tail],[0,.514,tail-.081]],b)
   panel([[s*.211,1.124,.055],[s*.21,.875,.178],[s*.31,.417,tail+.173],[s*.449,.461,tail]],c)
  }
 }
 if(pose===2||pose===1){
  limb([-.226,1.022,.231],[-.374,.191,-.176],.022,d)
  limb([-.181,1.035,.265],[-.304,.988,.191],.021,b)
 }
 if(poe){
  f.block(-.286,.286,-.239,.226,.501,.686,c)
  f.block(-.293,.749,-.259,.211,.073,.649,b)
  for(let j=0;j<2;j++)f.block(-.283,.295,-.458+.423*j,.242,.511,.024,d)
  // A bird rises out of the case. Primary feathers open into a fan.
  const wing=0x313932
  limb([-.292,.842,-.479],[-.626,1.176,-.41],.104,wing)
  limb([-.624,1.143,-.408],[-.764,1.238,-.372],.085,d)
  limb([-.751,1.234,-.373],[-.9,1.197,-.345],.031,b)
  for(const s of [-1,1]){
   const a=[-.495,.978,-.448],end=[-.834,1.539,-.403+s*.472]
   for(let j=0;j<10;j++){
    const t=i=>[-.881+i*.084,1.738+.141*cos(i*.418),-.399+s*(.861-.035*i)]
    panel([a,end,t(j)],s<0?d:wing)
    panel([a,t(j),t(j+1)],j%3?c:d)
    limb(a,t(j),.014,wing,5)
   }
  }
  for(let k=0;k<15;k++)f.block(.713*sin(k*2.5)-.2,.095+.009*sin(k),-.68-.287*k,.237,.018,.306,b)
 }
}
function monuments(B,S,art){
 const {column,curve,ring}=stonework(B)
 const names=['SUMNER','KOŚCIUSZKO','CASS','PHILLIPS','CHANNING']
 for(const [j,x,z,h] of [[0,83.48,-35.917,2.514],[1,146.913,-36.119,2.063],[2,173.44,-36.673,2.196],[3,203.412,-36.481,2.163],[4,9.586,-29.83,1.397]]){
  const f=S.ground(x,z,j===4?.227:1,j===4?.974:0)
  const {p,block}=f
  block(0,-.314,0,3.327,.509,2.772,dull,4)
  block(0,.151,0,2.844,.223,2.317,stone,4)
  block(0,.349,0,2.232,.143,2.014,trim)
  block(0,.449,0,1.972,.197,1.821,dull)
  block(0,.586,0,1.693,h-.705,1.634,j===1?dull:stone,4)
  block(0,h-.209,0,1.94,.137,1.787,trim)
  block(0,h-.104,0,2.076,.155,1.811,stone,4)
  const label=art.plate('dedicate'+j,274,54,(c,W,H)=>ink(c,names[j],W/2,H*.53,0,W-7,'#3c3d37','bold 41px Georgia'))
  label(f,0,h*.571,.822,1.31,.246)
  bronzeFigure(B,f,h+.04,j,1.478)
  S.post(x,z,1.35)
  if(j!==4)continue
  // Channing stands in a deep niche across from Arlington Street Church.
  block(0,-.198,-1.05,4.38,5.419,.661,stone,5)
  for(const s of [-1,1]){
   block(s*1.951,-.137,0,.588,5.662,2.489,stone,4)
   gatepost(f,s*1.918,.915,.71,1.662)
   column(f,s*1.856,1.21,1.65,3.199,.223,trim,stone)
   block(s*1.911,4.691,0,.967,.36,2.777,trim)
  }
  curve(f,0,4.844,1.374,1.661,.614,stone,{depth:2.796,steps:22})
  curve(f,0,4.868,1.418,1.597,.131,trim,{depth:.221,steps:22})
  for(let i=0;i<14;i++){
   const q=j=>p(1.913*cos(j*PI/14),4.84+1.913*sin(j*PI/14),-.709)
   B.poly([q(i),q(i+1),p(0,4.84,-.715)],stone,4)
  }
  block(0,6.38,.004,4.684,.492,2.831,stone,4)
  cornice(f,0,7.014,1.11,4.791,dull,trim,16)
  ring(f,0,6.411,1.589,.242,.119,trim)
 }
}

function arlingtonStairs(scene,B,S,art){
 for(const [x,z,s,d] of [[-10.17,-13.101,1,5.1],[-5.022,15.448,-1,4.531],[-3.861,28.31,1,4.182],[9.431,14.35,-1,4.497],[10.504,27.19,1,4.326]]){
  const a=-.107,u=s*cos(a),v=s*sin(a)
  const f=S.ground(x,z,u,v),{block,beam,panel}=f
  block(0,-.12,-d/2,2.154,.222,d+.113,0x413e39,4)
  for(let k=0;k<9;k++){
   block(0,.093,-.198-k*.385,1.85,.023,.363,0x565556,0,1-k*.084)
   block(0,.117,-.063-k*.385,1.855,.011,.043,0x9d9787,0,1-k*.097)
  }
  for(const s of [-1,1]){
   const x=s*.99
   block(x,-.057,-d*.5,.127,.237,d+.156,stone)
   for(let j=0;j<=22;j++)block(x,.127,-d*j/22,.028,1.141,.022,metal)
   for(const y of [.293,1.111,1.203])block(x,y,-d/2,.07,.043,d,metal)
   block(x,.011,.024,.084,2.642,.082,metal)
   beam([x*.817,1.018,.169],[x*.817,.173,-2.033],.027,brass)
  }
  for(let j=0;j<=11;j++)block(-.99+1.98*j/11,.034,-d,.027,1.141,.043,metal)
  block(0,1.164,-d,2.119,.062,.099,metal)
  block(0,2.149,0,2.193,.541,.176,metal)
  const name=art.plate('Arlington',366,92,(c,w,h)=>{
   rect(c,0,0,w,h,'#132021');rect(c,0,0,w,20,'#0b8053')
   ink(c,'Arlington',w/2,57,63,w-37)
  })
  name(f,0,2.182,.096,2.041,.493)
  tDisc(art)(f,0,2.741,.019,.49,.49)
  f.block(0,2.643,0,.065,.294,.03,metal)
  S.post(x+v*d*.66,z-u*d*.66,.98)
  S.light(scene,x,z,2.31,0xffe3bf,.32)
 }
}
function mall(scene,B,S,art){
 arlingtonStairs(scene,B,S,art)
 S.path(11,-18.393,120,-20.715,4.187,0xccbdac,5,.045)
 S.path(124,-20.735,246,-21.369,4.207,0xccbdac,5,.045)
 S.path(24,-29.733,239,-31.228,4.968,0xcdbfa7,4,.071)
 S.path(131,-18.055,131.986,-46.088,5.259,0xbfae94,4,.067)
 for(const edge of [[[246,-25.193],[136.341,-25.027]],[[126.022,-24.997],[31.645,-24.427]],[[26.447,-24.031],[10.08,-22.985],[8.683,-37.197]]])parkFence(S,edge,1.396)
 for(const x of [126.373,135.871,31.42,26.83]){
  const z=x>100?-24.998:-24.252
  gatepost(S.ground(x,z),0,0,.631,1.681)
  S.post(x,z,.391)
 }
 for(let j=0;j<14;j++){
  const x=33.7+15.231*j,z=-27.426-.004*x
  if(x>120&&x<139)continue
  acorn(S,scene,x,z,.935)
  bench(S.ground(x+3.411,z-.038,-1,0),0,0,2.371,0x4b3e30)
  bench(S.ground(x+5.86,z-.061,-1,0),0,0,2.371,0x4b3e30)
 }
 monuments(B,S,art)
}
function corners(S,B,art){
 const f=S.ground(20.217,18.412,-.673,-.74)
 S.surface([[15,7.361],[30.517,3.842],[32.366,28.486],[18.986,34.261]],0xaf7360,2,.049)
 bronzeFigure(B,f,.076,5,1.089)
 S.post(20.217,18.412,.487)
 for(const a of [31.074,27.716,23.888])bench(S.ground(a,24.47,-.768,.641),0,0,2.057,0x64533e)
 for(const x of [351,368.497,381.013]){
  const z=3.74-(x-351)*.059
  S.tree(x,z,x===368.497?1.253:.933,0x7b9b4c)
  const tree=S.ground(x,z)
  tree.lathe(0,0,[[1.363,-.126],[1.385,.311],[1.411,.336],[1.411,.424],[1.197,.438],[1.163,.273],[.02,.233]],stone,16,4)
  for(let j=0;j<19;j++){
   const a=j*PI*2/19
   tree.lathe(.984*cos(a),.984*sin(a),[[.138,.211],[.21,.488],[.093,.588],[.007,.597]],j%3?0x607434:0xbd6d39,6)
  }
 }
 S.surface([[336,6.559],[336,4.213],[388.518,-6.352],[388.802,9.766]],0xbb8271,2,.071)
 for(let i=0;i<14;i++){
  const x=377.913+5.254*cos(i*1.4),z=2.138+4.938*sin(i*1.4)
  S.path(x,z,x+1.299*cos(i*1.976),z+1.299*sin(i*1.976),.945,[0xc85142,0x83a5b7,0xf8c965,0xe3e1c4][i%4],4,.075+i*.001)
 }
 bench(S.ground(363.305,4.775,-.994,.11))
 bench(S.ground(363.155,5.573,.994,-.11))
 const gate=S.ground(368.462,1.717,-.994,.11)
 gate.block(0,.039,0,1.176,1.472,.284,0x4a443a)
 art.plate('liberty',212,104,(c,W,H)=>{
  rect(c,0,0,W,H,'#4a4036')
  ink(c,'LIBERTY TREE',106,39,0,194,'#e4c88d','bold 25px Georgia')
  ink(c,'P L A Z A',106,76,26,177,'#e3cfaa')
 })(gate,0,.867,.155,1.128,.576)
}
export function common(scene,g,mat){
 if(g.common)interior(scene,g,mat,bronzeFigure)
 const result=[]
 for(const [X,Z,a,name] of [[619,165,.076,'Boston Common'],[354,233,-.264,'Public Garden']]){
  const B=batch(T,mat),S=site(B,g,X,Z,a),art=panelAtlas(),group=new T.Group()
  if(X===619){
   S.clear((x,z)=>(x>175.032&&x<187.408&&z>-.34&&z<5.156)||(x>=178&&x<235&&z< -12&&z> -47)||(x>341&&x<389&&z<9&&z> -4))
   buryingGround(B,S,art,scene)
   corner(scene,B,S,art,g.rail)
   corners(S,B,art)
  }else{
   S.clear((x,z)=>x>11&&x<246&&z> -32.211&&z< -24.892||x>154&&x<181&&z>5.139&&z<12.485)
   S.tree(151.6,7.64,1.236)
   S.tree(182.7,7.58,1.033)
   mall(scene,B,S,art)
  }
  group.add(B.mesh(name+' | Boylston Street'))
  art.finish(group,name+' | Lettering')
  result.push(areaDetail(scene,name+' | South walk',...S.world(X===619?193:125,-20),X===619?392:347,group))
 }
 return result
}
