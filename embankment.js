import * as T from 'three'
import {batch,dice} from './architectural.js'
import {areaDetail,site,shrub,bench} from './publicWorks.js'
import {panelAtlas,ink,rect} from './panels.js'
import {bronze,sculpture} from './forms.js'
import {jets} from './spray.js'
import {acorn} from './parks.js'
import {objects} from './riverSurvey.js'
import {banner} from './hatch.js'
const {PI,abs,round,sin,cos,hypot,min,max,atan2}=Math
const granite=0xc0b6a5,cap=0xd3cbbd,ash=0xa69d90,green=0x294f43,red=0x97493c
const metal=0x303c3e,gilt=0xb29153,cast=0x728675,shade=0x524939
const survey=new Map(objects)
export function parkService(data,blocks){
 const b=data.buildings
 if(b[17764]?.p[0][0]!==137.4)return
 const removed=new Set([67796,68087,70986,71367,66574,66801,67347,70300,62878])
 for(const block of blocks)block.rows=block.rows.filter(r=>{
  if(!removed.has(r.id))return true
  block.facets-=r.nf;block.nv-=r.nv
  b[r.id].retired=true
  return false
 })
 b[17764].handBuilt=true
 b[17360].retired=true
 for(const i of [86438,86439])if(b[i]?.p[0][1]<=-1161)b[i].retired=true
 for(const [p,h] of [[survey.get(826329213),9.774],[survey.get(165358915),4.67],[survey.get(826329220),3.517],[b[62878]?.p,4.368]])if(p)b.push({handBuilt:true,p,h})
}
// Balusters alternate turned spindles with square piers. There are gaps
// where a launch crosses the rail, and a lower run of steps at midspan.
function balustrade(S,x,z,X,Z){
 const n=hypot(X-x,Z-z),u=(X-x)/n,v=(Z-z)/n,c=max(1,round(n/4.913)),w=n/c
 for(let j=0;j<c;j++){
  const a=x+u*w*(j+.5),b=z+v*w*(j+.5)
  const f=S.ground(a,b,u,v)
  f.block(0,-.388,0,w+.024,.681,.784,ash,5)
  f.block(0,.208,0,w+.019,.135,.61,cap,4)
  f.block(0,.973,0,w+.016,.115,.619,granite,4)
  f.block(0,1.074,0,w+.033,.086,.761,cap)
  const N=round((w-.69)/.336)
  for(let i=0;i<N;i++){
   const p=((i+.5)/N-.5)*(w-.63)
   f.lathe(p,0,[[.154,.329],[.157,.426],[.122,.488],[.084,.524],[.119,.764],[.123,.837],[.082,.892],[.139,.937],[.144,1.038]],granite,7)
  }
  for(const q of j===c-1?[-w/2,w/2]:[-w/2]){
   f.block(q,-.223,0,.715,1.382,.795,granite,4)
   f.block(q,1.141,0,.891,.136,.943,cap)
  }
  if(S.Y(a,b)>.048)S.post(a,b,.421)
 }
}
function landings({S,scene,B,art,g}){
 const comm=site(B,g,127.7,-442.9,atan2(-91.2,26.1))
 for(const x of [0,33,60,94]){
  const f=comm.ground(x,1.306)
  f.block(0,-.202,0,1.96,1.332,1.673,granite,5)
  f.block(0,1.102,0,2.145,.161,1.853,cap)
  f.block(0,.215,.84,1.417,.732,.048,ash,4)
  comm.post(x,1.306,.911)
 }
 for(const [a,b] of [[.81,32.11],[60.966,93.067]]){
  balustrade(comm,a,1.341,b,1.341)
  for(let x=a+1.78;x<b;x+=5.147)bench(comm.ground(x,2.222),0,0,2.081,0x867555,green)
 }
 comm.surface([[.123,.1],[94,.1],[94,7.091],[.123,7.091]],0xb3a795,4,.012)
 for(let j=0;j<4;j++)comm.ground(46.5,.172).block(0,-.514+j*.134,-.177+j*.477,27,.201,.477,granite,4)
 for(const x of [12,39,64,85]){
  acorn(comm,scene,x,7.928)
  comm.tree(x+1.759,11.106,.956,0x728954)
 }
 const f=comm.ground(33,1.306)
 art.plate('commission',395,91,c=>{
  rect(c,0,0,395,91,'#5b503e')
  ink(c,'COMMISSIONERS',197,28,28,356,'#e3c794','700 28px Georgia')
  ink(c,'L A N D I N G',197,63,22,286,'#e3c794','700 22px Georgia')
 })(f,0,.55,.889,1.42,.425)
}


// A quarter-circle bench marks the site of the old Holmes Path.
function terraces({S,B,art,g,scene}){
 for(const [x,z,t,w,left,right,plaza] of [[-381.5,-90.98,-.353,42,-4.63,4.63,17],[-909.174,102.063,-.342,28,-3.689,1.539,24]]){
  const D=site(B,g,x,z,t)
  D.clear((a,b)=>abs(a)<w+3.6&&abs(b-6.3)<9.32)
  D.surface([[-w,7.655],[-8.05,7.655],[-8.05,.185],[8.05,.185],[8.05,7.655],[w,7.655],[w,16.303],[10.88,16.303],[8.5,plaza],[-9.7,plaza],[-11.074,16.303],[-w,16.303]],0xb4a896,4,.021,4.892)
  for(const s of [-1,1]){
   const a=s===1?right:left,b=s===1?w-.418:.418-w
   balustrade(D,a,.852,7.762*s,.852)
   balustrade(D,7.762*s,1.534,7.762*s,7.957)
   balustrade(D,7.762*s,8.177,b,8.177)
   for(let a=11.071;a<w-.921;a+=4.707){
    const f=D.ground(a*s,9.501)
    for(const d of [-.631,.631])f.block(d,-.163,0,.302,.558,.491,ash,4)
    f.block(0,.387,0,1.844,.132,.571,cap,4)
   }
   acorn(D,scene,s*7.182,9.035)
   for(let i=11.407;i<w;i+=9.416)D.tree(i*s,19.124,.843,0x8aaf4d)
  }
  const f=D.ground(-6.33,4.972)
  banner(B,f,0,0,14.64,1.32)
  f.lathe(0,0,[[.619,-.108],[.62,.19],[.48,.247],[.269,.643],[.14,.732]],granite,14)
  D.post(-6.33,4.972,.53)
  if(z>0){
   D.surface([[11.13,20.039],[21.699,18.994],[23.826,27.634],[14.201,28.861]],0x785133,5,.025)
   const f=D.ground(17.23,23.744,-1,0)
   f.block(0,-.274,0,2.021,1.757,.731,granite,4)
   f.block(0,1.478,0,2.308,.243,.954,cap,4)
   plaque(art,'JAMES JACKSON STORROW',f,.86,.379,1.425)
   for(let j=0;j<25;j++){
    const t=j*2*PI/25
    shrub(B,D.ground(17.23+4.384*cos(t),23.744+3.362*sin(t)),0,0,0,1.227,.592,0x6a953d,t,4)
   }
  }
 }
 const d=site(B,g,-455.9,-26.4,-.542),a=d.Y(0,0)
 for(let i=-8;i<=8;i++){
  const t=i*.112,n=sin(t),m=cos(t),f=d.F(n*5.692,5.692*m-5.692,m,-n,a)
  f.block(0,-.126,0,.746,.542,.766,ash,4)
  f.block(0,.387,0,.751,.121,.855,granite,4)
  f.block(0,.504,.246,.746,.514,.274,granite,4)
  f.block(0,.993,.231,.772,.078,.368,cap,4)
  if(i%2===0)d.post(n*5.692,5.692*m-5.692,.491)
 }
 d.clear((x,z)=>abs(x)<3.982&&abs(z+2.548)<4.722)
 const f=d.F(0,.3,-1,0,a)
 f.block(0,.81,0,2.189,.712,.406,cap,4)
 plaque(art,'OLIVER WENDELL HOLMES',f,1.213,.219,1.55)
}
function plaque(art,label,f,y,d,w){
 art.plate('monument'+label,292,65,c=>{
  rect(c,0,0,292,65,'#4a4940')
  c.strokeStyle='#b49351';c.lineWidth=2;c.strokeRect(5,5,282,55)
  ink(c,label,146,33,24,261,'#eedbb3','600 24px Georgia')
 })(f,0,y,d,w,w*.223)
}
// Horizontal plate sculpture by the Music Oval. Thin flanges, different
// centre lines for the brow and cheek, and the shadow gaps are the relief.
function plates({S,B,art}){
 const x=-36.6,z=-277.9,f=S.ground(x,z,.525,-.851)
 S.clear((a,b)=>hypot(a-x,b-z)<5.4)
 S.post(x,z,1.33)
 f.block(0,-.18,0,5.455,.242,5.455,0xc7c0ae,4)
 f.block(0,.047,0,2.22,.525,2.187,0xb8a394,4)
 f.block(0,.551,0,2.275,.066,2.236,cap)
 plaque(art,'ARTHUR FIEDLER',f,.326,1.11,1.077)
 const row=[
  // height, width, forward, back, nose, hair
  [0,.995,.607,1,0,0],[.137,.782,.508,.866,0,0],[.263,.722,.538,.85,0,0],
  [.308,.568,.954,.804,0,0],[.439,.643,1.024,.819,0,0],[.57,.703,.968,.866,0,0],
  [.651,.714,1.021,.892,0,0],[.698,.71,.966,.938,.068,0],[.771,.74,1.041,.989,.034,0],
  [.82,.773,1.067,1,.081,.045],[.889,.793,.961,.976,.107,.06],[.946,.802,.936,.99,.353,.062],
  [1.023,.79,.891,1.002,.322,.121],[1.139,.748,.792,1,.297,.151],[1.209,.733,.731,.994,.227,.14],
  [1.269,.751,.843,1,.141,.121],[1.333,.769,.943,1.016,.052,.094],[1.451,.772,.905,1.042,0,.088],
  [1.572,.779,.868,1.014,0,.099],[1.729,.762,.818,.979,0,.117],[1.871,.699,.772,.914,0,.126],
  [2.018,.61,.691,.782,0,.075],[2.123,.451,.477,.588,0,.042],[2.197,.16,.177,.319,0,.03],[2.211,0,0,.122,0,0]]
 for(let j=0;j<51;j++){
  const h=.0434*j,y=h+.618,k=row.findIndex(a=>a[0]>h),l=row[k-1],r=row[k]
  const [,w,b,e,n,a]=r.map((v,i)=>l[i]+(v-l[i])*(h-l[0])/(r[0]-l[0]))
  function point(i,h0){
   const t=2*PI*i/84,u=sin(t),v=cos(t)
   const p=abs(u),ear=a*max(0,1-abs(v+.193)*3.638)
   const bell=(q,c,d)=>Math.exp(-(((q-c)/d)**2))
   const cheek=bell(p,.592,.171)*bell(h,.997,.213),eye=bell(p,.372,.116)
   const earBump=bell(v,-.234,.163)*bell(h,1.107,.244)
   const hair=bell(h,1.711,.433)*max(0,.74-v)*(.688+.096*sin(t*22+h*4))
   const x=(w+.087*hair)*u+Math.sign(u)*(ear+.073*earBump)+.024*cos(h*5)
   const lip=bell(p,.17,.212)*(.071*bell(h,.728,.113)-.125*bell(h,.693,.023))
   const lids=eye*(.091*bell(h,1.177,.057)-.079*bell(h,1.245,.035))
   const brow=bell(p,.359,.266)*.111*bell(h,1.349,.087)
   const z=(v>0?b*v+n*Math.exp(-p*p*61)+.144*cheek+lip+lids+brow:e*v)-.106-.169*hair
   return f.p(x,y+h0,z)
  }
  for(let i=0;i<84;i++){
   const c=point(i,0),d=point(i+1,0),C=point(i,.038),D=point(i+1,.038)
   B.poly([c,d,D,C],j%3?0x97998f:0x8b8d86)
   B.poly([C,D,f.p(0,y+.038,0)],0xb2b4ad)
   B.poly([d,c,f.p(0,y,0)],0x52544e)
  }
 }
}


// Small cast figures around the Music Oval. Keep the plinths distinct
// in silhouette, including the round step at the Patton memorial.
function oval({S,group,g,art}){
 const {B,finish}=bronze('Bronzes around the Music Oval',group)
 let id=0
 for(const [x,z,name,tone,y,cloth] of [[128.6,-329.2,'PATTON',0xc19a82,2.052,0x61614e],[128,-284.7,'DEVENS',0xa09589,2.366,0x405044],[82.3,-253.9,'WALSH',0xb5a58f,1.917,0x5a5a4c],[72.5,-344.4,'TOBIN',0xad8b81,1.754,0x637569]]){
  const a=atan2(x-95,-295-z)
  const f=S.ground(x,z,cos(a),sin(a)),F=B.frame(x,z,cos(a),sin(a),g.height(x,z)+y)
  S.post(x,z,1.014)
  S.clear((u,v)=>hypot(u-x,v-z)<3.4)
  if(!id)f.lathe(0,0,[[2.278,-.336],[2.278,.16],[1.971,.16],[1.971,.29],[0,.29]],tone,22,4)
  else f.block(0,-.341,0,2.371,.585,2.286,tone,4)
  f.block(0,.19,0,1.786,.24,1.689,tone,4)
  f.block(0,.427,0,1.416,y-.574,1.302,tone,4)
  f.block(0,y-.152,0,1.638,.13,1.545,tone,4)
  plaque(art,name,f,y*.625,.656,.887)
  const {loft,oval}=sculpture(B,F)
  F.block(0,-.027,0,1.011,.123,1.021,cloth)
  for(const s of [-1,1]){
   oval(s*.235,.17,s*.169+.058,.127,.091,.272,cloth)
   loft('y',[[s*.234,.174,s*.174,.096,.144],[s*.228,.65,s*.151,.167,.184],[s*.151,1.26,0,.184,.23]],cloth)
  }
  loft('y',[[0,id===1?.45:.919,0,.044],[0,id===1?.495:.926,0,.394,.298],[0,1.346,0,.311,.218],[0,1.791,0,.39,.237],[0,1.922,0,.247,.194],[0,1.968,0,.117,.126]],cloth,15)
  F.lathe(0,0,[[.113,1.844],[.119,2.084]],cast,9)
  oval(0,2.119,.043,.158,.213,.189,cast,12)
  oval(0,2.114,.217,.034,.061,.054,cast)
  if(id<2)F.lathe(0,.049,[[.183,2.168],[.229,2.207],[.192,2.237],[.162,2.337],[.041,2.391]],cloth,14)
  else oval(0,2.218,.003,.17,.136,.181,cloth)
  for(const s of [-1,1]){
   const elbow=[.445*s,1.459,id?.077:-.113]
   const hand=s===1&&id>0?[.106,1.671,.303]:[.368*s,1.144,.225]
   F.beam([.309*s,1.792,0],elbow,.123,cloth,9)
   F.beam(elbow,hand,.107,cloth,9)
   oval(...hand,.086,.111,.081,cast)
   oval(.307*s,1.794,.015,.154,.132,.176,cloth)
   F.beam([s*.127,1.892,.138],[.017*s,1.496,.24],.024,gilt)
  }
  if(id===0)F.beam([-.381,.089,.391],[-.368,1.155,.241],.019,gilt,6)
  id++
 }
 finish()
 const f=S.ground(81,-381.5,-.7,.714143)
 S.post(81,-381.5,.963)
 f.block(0,-.142,0,2.211,.248,3.964,granite,4)
 for(const s of [-1,1]){
  const x=s*.743
  f.block(x,.074,0,.354,.258,1.254,metal)
  f.beam([0,.719,0],[x,.719,0],.111,metal,8)
  for(let i=0;i<14;i++){
   const p=t=>[x,.719+.614*cos(t*PI/7),.614*sin(t*PI/7)]
   f.beam(p(i),p(i+1),.064,metal)
   f.beam([x,.719,0],p(i),.029,metal)
  }
  f.beam([.399*s,.792,.061],[.138*s,.137,-1.728],.121,metal)
 }
 f.beam([0,.739,0],[0,1.241,0],.394,metal,10)
 f.beam([0,1.018,-.574],[0,1.873,1.873],.162,metal,10)
 f.beam([0,1.083,-.391],[0,1.424,.59],.212,metal,10)
 f.beam([0,1.824,1.733],[0,1.894,1.923],.196,metal,12)
}


function hip(B,f,w,d,y,r,color,cut=d){
 const p=(x,h,z)=>f.p(x,h,z),a=p(cut-w,y+r,0),b=p(w-cut,y+r,0)
 for(const s of [-1,1]){
  B.poly([p(-w,y,d*s),p(w,y,d*s),b,a],color,5,[0,0,w,0,w-cut*.5,d*.56,cut*.5,d*.56])
  B.poly([p(w*s,y,-d),p(w*s,y,d),s<0?a:b],color,5,[0,0,d,0,d*.5,d*.54])
  for(let x=cut-w;x<w-cut;x+=.565)f.beam([x,y,d*s],[x,y+r,0],.022,color,4)
  f.beam([s*w,y,d],[(w-cut)*s,y+r,0],.038,color,5)
  f.beam([s*w,y,-d],[(w-cut)*s,y+r,0],.038,color,5)
 }
 f.block(0,y-.143,0,w*2,.15,d*2,color)
 f.beam([cut-w,y+r,0],[w-cut,y+r,0],.067,color)
}
function sanitary({B,g,S,art,scene}){
 const brick=0x94573f,copper=0x458572
 const D=site(B,g,-420.477,-46.71,1.221)
 D.clear((x,z)=>abs(x)<12.604&&abs(z)<7)
 const f=D.ground(0,0)
 f.block(0,-.46,0,19.936,3.75,7.626,brick,2)
 f.block(0,2.997,0,20.198,.139,7.792,copper)
 hip(B,f,10.664,4.376,3.362,1.478,0x508674)
 for(const s of [-1,1]){
  const h=D.F(0,3.824*s,s,0,D.Y(0,0))
  h.block(0,-.213,.493,9.018,3.352,1.106,brick,2)
  h.block(0,.957,1.107,7.853,1.855,.226,green)
  for(let j=0;j<15;j++)h.block((j-7)*.508,1.174,1.218,.471,1.466,.052,0x899783,8)
  for(let j=0;j<3;j++)h.block(0,1.396+.469*j,1.245,7.68,.049,.037,copper)
  h.block(0,.914,1.221,8.061,.11,.289,cap)
  h.block(0,2.822,1.225,8.181,.247,.421,copper)
  for(let i of [-1,1]){
   const x=i*5.973
   h.block(x,-.21,.093,1.899,2.692,.12,0x1a2c29)
   h.block(x,.009,.136,.997,2.31,.121,green)
   h.block(x+.39,.922,.236,.116,.071,.17,granite)
   h.block(x,2.366,.186,1.326,.181,.266,0xfff1cb,16)
   for(let j=0;j<3;j++)h.block(x+i*(1.799+j*.572),2.122,.1,.557,.497,.063,0xc2c6a8,8)
   h.block(x+i*.821,0,1.682,.298,1.513,3.426,brick,2)
   h.block(x+i*.821,1.492,1.682,.379,.089,3.577,cap)
  }
  hip(B,h,4.831,1.606,3.284,1.017,copper,.281)
  art.plate('rest',220,49,c=>{
   rect(c,0,0,220,49,'#284b40');ink(c,'RESTROOMS',110,24,26,191,'#fcf1c9')
  })(h,0,2.929,1.447,1.698,.293)
  D.light(scene,0,5.457*s,2.365)
 }
}
function service({S,B}){
 const brick=0x9b5b44
 // Curved back-of-house building east of the Hatch.
 const left=[[120.6,-387],[125.9,-382.6],[129.9,-376.8],[132.6,-370.7],[133,-363.2]]
 const right=[[123.7,-391.8],[128.6,-388.3],[134.8,-380.8],[137.4,-374.6],[138.7,-363.2]]
 for(let j=0;j<4;j++){
  const pt=([x,z],h)=>[x,1.784+h,z],a=left[j],b=left[j+1],c=right[j+1],d=right[j]
  B.poly([a,b,c,d].map(t=>pt(t,3.537)),0x676656,5)
  for(const [u,v] of [[a,b],[d,c],...(j===0?[[a,d]]:j===3?[[b,c]]:[])]){
   B.poly([pt(u,-.753),pt(v,-.753),pt(v,3.417),pt(u,3.417)],brick,2,[0,0,3.44,0,3.44,1.7,0,1.7])
   B.poly([pt(u,3.405),pt(v,3.405),pt(v,3.537),pt(u,3.537)],cap)
  }
  const [x,z]=d,angle=atan2(c[1]-z,c[0]-x),l=hypot(x-c[0],z-c[1])
  const h=B.frame(x,z,cos(angle),sin(angle),1.784)
  h.block(l*.5,2.858,0,l+.12,.226,.212,granite)
  h.block(l*.5,-.242,-.092,2.651,2.657,.19,green)
  for(let i=1;i<=10;i++)h.block(l*.5,.217*i,-.193,2.596,.016,.029,metal)
  h.block(l*.5,2.525,-.127,.519,.147,.164,0xfff5cd,16)
 }
}
function shelter({S,B}){
 const r=S.ground(-285,-107.438,.946,-.324)
 for(let s of [-1,1]){
  for(let e of [-1,1])r.block(3.644*s,-.289,.928*e,.168,2.866,.163,green)
  bench(r,s*1.923,0,2.731)
 }
 hip(B,r,4.455,1.821,2.673,.913,0x458572)
}
function table(f,w=2.286,c=0xb88e5c){
 for(let j=0;j<6;j++)f.block(0,.784,(j-2.5)*.127,w,.053,.116,c,4)
 for(const s of [-1,1]){
  f.block(0,.447,s*.68,w,.068,.314,c,4)
  for(const t of [-1,1]){
   f.beam([t*w*.377,-.162,s*.741],[t*w*.377,.768,s*.195],.046,metal)
   f.block(t*w*.377,.396,0,.095,.058,1.552,metal)
  }
 }
}
function umbrella(f,tone){
 f.lathe(0,0,[[.032,.819],[.032,2.855],[.072,2.917],[.033,3.041]],cap,8)
 f.lathe(0,0,[[1.597,2.032],[1.597,2.218],[.714,2.537],[.054,2.866]],tone,10)
 for(let j=0;j<10;j++){
  const a=j*.2*PI
  f.beam([0,1.953,0],[1.575*cos(a),2.203,1.575*sin(a)],.011,cap,3)
 }
}
function cafe({B,S,g,art,scene}){
 const D=site(B,g,38.061,-251.78,-.857),f=D.ground(0,0)
 D.clear((x,z)=>abs(x)<9.099&&abs(z)<14.555)
 D.surface([[-5,-4],[4,-4],[6,4],[6,12],[-5,12]],0xb3aa99,4,.018)
 f.block(0,-.307,0,6.452,3.256,6.992,0xc5c2b8,2)
 for(const s of [-1,1]){
  const frame=D.F(3.243*s,0,0,-s,D.Y(0,0))
  B.poly([frame.p(-3.49,2.919,0),frame.p(3.49,2.919,0),frame.p(0,5.032,0)],0xc7c2b8,2)
  frame.block(0,2.142,0,4.626,.771,.129,0x263f3c)
  for(let j=-6;j<=6;j++)frame.block(j*.337,2.234,.071,.298,.574,.048,0x434c42,8)
  B.poly([f.p(-3.71,2.925,s*3.872),f.p(3.71,2.925,s*3.872),f.p(3.71,5.159,0),f.p(-3.71,5.159,0)],0x4d534d,4,[0,0,3,0,3,2,0,2])
  for(let j=-11;j<=11;j++)f.beam([j*.33,2.925,s*3.872],[j*.33,5.159,0],.025,0x54594b,4)
  for(const a of [-1,1])f.beam([a*3.69,2.888,s*3.872],[a*3.69,5.159,0],.069,green,5)
  f.block(0,2.862,s*3.856,7.47,.194,.144,green)
  art.plate('cafe',395,70,c=>{
   rect(c,0,0,395,70,'#eee5d2');ink(c,'Esplanade Café',197,35,45,366,'#6d2c2b','italic 700 46px Georgia')
  })(frame,0,3.486,.089,3.88,.692)
 }
 f.block(0,1.021,3.531,5.279,1.321,.063,0x303633,8)
 f.block(0,.969,3.79,5.721,.139,.729,green)
 for(let j=-3;j<=3;j++)f.block(j*.829,1.033,3.58,.077,1.404,.164,0xe6dbbf)
 for(let j=-11;j<=11;j++){
  const a=j*.277,t=j%2?0xf2e8d0:0x9d362d
  B.poly([f.p(a-.14,2.817,3.446),f.p(a+.14,2.817,3.446),f.p(a+.14,2.373,4.584),f.p(a-.14,2.373,4.584)],t)
  f.block(a,2.215,4.584,.277,.161,.026,t)
 }
 D.light(scene,0,4.093,2.539,0xffbc67)
 for(let i=0;i<6;i++){
  const x=i%3*3.51-3.479,z=6.62+(i>=3?3.725:0),t=D.ground(x,z)
  table(t);if(i%2)umbrella(t,0xebddba)
  D.post(x,z,.671)
 }
 const k=S.ground(34.073,-264.863)
 k.lathe(0,0,[[1.443,-.288],[1.443,.067],[1.367,.071],[1.367,1.168],[1.434,1.177],[1.441,1.237],[1.382,1.258,cap],[1.333,2.698,0x3d504b,8],[1.387,2.792,0xe4e0cf],[1.387,3.106,red],[1.561,3.172,cap],[1.574,3.328],[.211,4.523,0x40776d],[.147,4.637,green],[.074,4.931,gilt]],0xaa5e41,8)
 for(let i=0;i<16;i++){
  const t=i*PI/8,x=1.381*cos(t),z=1.381*sin(t)
  k.block(x,1.145,z,.095,1.634,.095,0xf6ecdb)
  if(!(i%2))k.beam([1.147*x,3.334,1.147*z],[0,4.672,0],.028,0x749d8c)
 }
 for(const s of [-1,1])art.plate('gondola',311,44,c=>{
  rect(c,0,0,311,44,'#923834')
  ink(c,'G O N D O L A',155,22,29,302,'#fff5de','bold 30px Georgia')
 })(S.ground(34.073,-264.863,.92388*s,.382683*s),0,2.945,1.303,1.007,.207)
}


function lotta({B,S,art,group}){
 const f=S.ground(-100.8,-166.6,.386,.9225)
 S.post(-100.8,-166.6,.955)
 f.block(0,-.204,0,3.653,.424,.948,ash,4)
 f.block(0,.198,0,2.292,1.041,.739,granite,4)
 f.block(0,1.223,0,2.451,.136,.824,cap,4)
 f.block(0,1.345,0,1.318,.265,.624,granite,4)
 for(let s of [-1,1]){
  f.block(s*2.387,-.09,.225,1.591,.514,.757,granite,4)
  f.block(s*2.387,.41,.22,1.774,.146,.862,cap,4)
  f.lathe(s*1.361,0,[[.216,.211],[.208,.764],[.303,.925],[.177,.97],[.039,.899]],ash,11)
  f.lathe(s*1.361,0,[[.031,.89],[.059,1.045],[.027,1.072]],gilt,9)
 }
 const {oval,loft}=sculpture(B,f)
 oval(0,1.731,0,.427,.183,.177,ash)
 oval(.311,1.875,.046,.189,.202,.165,ash)
 for(let s of [-1,1]){
  loft('y',[[.322+s*.114,1.957,.021,.084,.086],[.322+s*.144,2.161,.053,.024,.019]],granite,7)
  oval(.315+s*.06,1.918,.195,.019,.021,.013,shade)
  f.block(.271*s,1.594,.108,.083,.108,.213,ash)
 }
 f.beam([-.422,1.724,-.051],[-.503,1.919,-.144],.046,granite)
 f.lathe(0,1.063,[[.985,-.119],[.985,.12],[.915,.137],[.837,.126],[.778,.086],[0,.085,0x6c9595]],cap,23)
 f.block(0,.567,.449,.149,.089,.18,gilt)
 plaque(art,'LOTTA',f,.898,.382,.579)
 const [x,y,z]=f.p(0,.571,.517)
 jets(group,[[x,y,z,.034,.027,127,-.342,.142]])
}
function nightShift({scene,B,g,art}){
 const D=site(B,g,-174.6,-208.8,-.365),s=0x20262b,copper=0xc77443
 D.clear((x,z)=>abs(x)<18&&abs(z)<12.09)
 D.surface([[-15.621,-9.964],[16.157,-9.964],[16.157,9.698],[-15.621,9.698]],0x998169,4,.016)
 D.path(-4,8,-3,17,4.712,0xad9e84)
 const f=D.ground(0,-7.447)
 f.block(0,-.186,0,11.947,2.883,2.589,s)
 for(let i=-39;i<=39;i++)if(abs(i)>28||abs(i)<4)f.block(i*.15,-.118,1.285,.065,2.813,.092,0x37393a)
 for(const x of [-2.287,2.287]){
  f.block(x,.921,1.347,3.33,1.289,.141,copper)
  f.block(x,1.033,1.413,3.17,1.087,.079,0x211f1d,11)
  f.block(x,.96,1.684,3.424,.093,.743,0xb27b55)
  f.block(x,2.211,1.689,3.897,.084,.962,s)
  f.block(x,2.147,1.765,3.533,.066,.078,0xffdfb6,16)
  for(let k=0;k<9;k++){
   const a=x+1.256-k*.312
   f.block(a,1.157,1.548,.042,.448,.043,granite)
   f.block(a,1.328,1.539,.066,.355,.072,[green,gilt,red][k%3])
  }
 }
 f.block(0,2.722,0,12.05,.122,2.741,s)
 art.plate('night-shift',444,61,c=>{
  rect(c,0,0,444,61,'#182421')
  ink(c,'N I G H T   S H I F T',222,22,27,397,'#ffedc3')
  ink(c,'B  R  E  W  I  N  G',222,47,14,310,'#ffcc85')
 })(f,0,2.994,1.147,6.776,.879,0xffffff,1.281)
 for(const a of [-5.3,5.3]){
  f.block(a,2.62,1.051,.066,1.663,.065,metal)
  f.block(a*3/5,2.67,1.028,.098,.805,.094,green)
  f.block(a,2.919,1.186,1.447,.803,.103,0x314033)
  art.plate('owls-nest',144,80,c=>{
   rect(c,0,0,144,80,'#25372c')
   for(let s of [-1,1]){
    const x=72+s*19
    c.beginPath();c.arc(x,24,14,0,PI*2);c.lineWidth=4;c.strokeStyle='#fbe3bb';c.stroke()
    c.beginPath();c.arc(x,24,6,0,PI*2);c.fillStyle='#fbe3bb';c.fill()
   }
   ink(c,'OWLS NEST',72,59,25,129,'#fbe3bb')
  })(f,a,2.919,1.24,1.443,.801)
 }
 for(let i=-5;i<=5;i++)D.post(i,-7.447,1.224)
 for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
  if(!i||abs(i)<2&&j===0)continue
  const x=i*4.06+.177*(j%2),z=-2.264+4.124*j,t=D.ground(x,z)
  table(t)
  if((abs(i)+j)%2===0)umbrella(t,(i-j)%3===0?0xd8b375:0x27624b)
  D.post(x,z,.791)
 }
 for(const p of [-1,1]){
  for(const [u,v] of [[0,9.47*p],[15.783*p,0]]){
   const N=u?8:14
   for(let j=0;j<N;j++){
    if(!u&&p===1&&[4,5,7].includes(j))continue
    const d=(j+.5-N*.5)*2.286
    const h=D.ground(u?u:d,v?v:d,v?1:0,u?1:0)
    h.block(-1.111,-.114,0,.084,1.121,.081,s)
    h.block(0,.936,0,2.309,.081,.07,s)
    h.block(0,.182,0,2.324,.065,.07,s)
    for(let k=-5;k<6;k++)h.block(k*.196,.211,0,.019,.732,.019,s)
   }
  }
 }
 for(let j=-1;j<=1;j++){
  const t=D.ground(0,4.331*j+.14)
  for(let i=-1;i<=1;i++)t.block(15.256*i,-.24,0,.083,4.784,.09,metal)
  for(let k=-20;k<20;k++){
   const p=i=>[15.256*i/20,4.498-.904*sin(PI*((20+i)%20)/20),0]
   const a=p(k)
   t.beam(a,p(k+1),.014,s,3)
   t.block(a[0],a[1]-.162,0,.074,.115,.074,0xffc974,16)
  }
  for(let x of [-8,8])D.light(scene,x,4.331*j,3.543,0xffbd68,.716)
 }
}


function pitch({B,g},x,z,t,w,d,basket=false){
 const F=site(B,g,x,z,t),c=0xe1ddc8,surface=basket?0x66837e:0x7c9a55
 F.surface([[-w,-d],[w,-d],[w,d],[-w,d]],surface,4,.019)
 const lines=(x,z,X,Z)=>F.path(x,z,X,Z,.126,c,0,.037)
 lines(-w,0,w,0)
 for(let i=0;i<28;i++){
  const r=w*(basket?.246:.364)
  lines(cos(i*PI/14)*r,sin(i*PI/14)*r,cos((i+1)*PI/14)*r,sin((i+1)*PI/14)*r)
 }
 for(const s of [-1,1]){
  const u=w*(basket?.324:.598),v=s*(d-(basket?5.62:.278*d))
  lines(-w,s*d,w,s*d);lines(w*s,-d,w*s,d);lines(-u,v,u,v)
  for(const t of [-1,1])lines(u*t,v,u*t,d*s)
  const f=F.ground(0,d*s,s,0)
  if(basket){
   f.block(0,-.343,.95,.147,3.743,.15,green)
   f.block(0,3.289,-.142,.147,.158,2.362,green)
   f.block(0,2.968,-1.301,1.793,1.241,.11,0xe3e3d7)
   f.block(0,3.066,-1.367,.616,.468,.024,0xc0432b)
   f.block(0,3.119,-1.384,.503,.347,.021,0xe6e3db)
   f.lathe(0,-1.619,[[.229,3.041],[.229,3.081],[.201,3.081],[.201,3.041]],red,12)
   for(let j=0;j<12;j++){
    const t=j*PI/6
    f.beam([.229*cos(t),3.05,-1.619+.229*sin(t)],[.11*cos(t+.446),2.662,-1.619+.11*sin(t+.446)],.008,cap,3)
   }
   continue
  }
  const width=w*.162
  for(const t of [-1,1]){
   f.beam([width*t,-.31,0],[width*t,2.36,0],.062,c,7)
   f.beam([width*t,.013,1.436],[width*t,2.36,0],.041,c,7)
  }
  f.beam([-width,2.32,0],[width,2.32,0],.063,c,7)
  for(let j=0;j<=10;j++)f.beam([-width,.232*j,1.483-j*.144],[width,.232*j,1.483-j*.144],.012,0xd3ccaf,3)
  for(let j=0;j<=20;j++)f.beam([width*.1*(j-10),0,1.483],[width*.1*(j-10),2.315,.031],.012,0xd3ccaf,3)
 }
}
function fields(c){
 const {S,g,B,art}=c
 S.surface(survey.get(826329215),0x819859,4,.004,4.896)
 S.clear((x,z)=>x>185&&x<333&&z< -956&&z> -1189&&x<292+(z+1132)*.887+18&&x<302-(z+1022)*.853)
 pitch(c,241,-1120,.646,22.72,31.738)
 pitch(c,296.49,-1060.482,-.755,14.17,19.731)
 S.surface(survey.get(264946698),0xba8457,4,.023)
 const q=site(B,g,294.15,-1184.1,.63)
 q.surface([[0,3],[9.973,13.214],[0,23.406],[-9.973,13.214]],0x76954e,4,.029)
 for(const d of [-1,1])q.path(0,1.73,17.671*d,19.258,.114,0xf4e5c7,0,.061)
 for(const [x,z] of [[0,1.68],[-11.69,13.284],[11.69,13.284],[0,24.97]])q.ground(x,z,.707,.7071).block(0,-.147,0,.514,.23,.52,0xfdf2e1)
 q.ground(0,13.377).lathe(0,0,[[1.55,-.09],[1.512,.182],[0,.26]],0xb8845b,18)
 for(let k=-3;k<=3;k++){
  const x=2.212*k,z=-3.756+.376*k*k
  q.ground(x,z).block(0,-.693,0,.118,6.371,.117,green)
  if(k!==3){
   const [a,b]=q.world(x,z),[u,v]=q.world(x+2.212,-3.756+.376*(k+1)**2),E=S.ground((a+u)/2,(v+b)/2)
   const c=[(u-a)/2,(v-b)/2]
   for(let j=0;j<=18;j++)E.beam([-c[0],.306*j,-c[1]],[c[0],.306*j,c[1]],.012,green,4)
   for(let j=-5;j<=5;j++)E.beam([c[0]*j*.2,0,c[1]*j*.2],[c[0]*j*.2,5.578,c[1]*j*.2],.009,green,3)
  }
 }
 for(const [x,z,t] of [[301,-1158,2.886],[266.7,-1182,-1.49],[174.9,-1027,-1.502],[254,-981,2.25],[181.1,-1082,-1.468],[287,-1123,1.86],[216,-946,2.722]]){
  const f=S.ground(x,z,cos(t),sin(t))
  for(let j=0;j<4;j++){
   f.block(0,.36+.368*j,-j*.797,8.166,.111,.362,0xafaea9)
   f.block(0,.11+.368*j,.343-j*.797,8.166,.064,.499,0x909291)
   for(const x of [-3.5,0,3.5])f.block(x,-.32,-j*.797,.068,.726+.368*j,.069,green)
  }
  for(const y of [1.93,2.451])f.block(0,y,-2.812,8.272,.065,.061,green)
  for(let x=-4;x<=4;x+=2)f.block(x,.414,-2.812,.068,2.041,.068,green)
 }
 const f=S.ground(299.311,-1127.442,-.743,.669)
 for(const s of [-1,1])f.block(s*1.652,-.356,0,.103,2.815,.091,green)
 art.plate('ebersol',430,104,c=>{
  rect(c,0,0,430,104,'#134435')
  c.lineWidth=3;c.strokeStyle='#b3ae73';c.strokeRect(5,5,420,94)
  ink(c,'TEDDY EBERSOL’S',215,26,27,390,'#d6cc9e','bold 26px Georgia')
  ink(c,'RED SOX FIELDS',215,68,45,395,'#fff1d4','bold 46px Georgia')
 })(f,0,1.972,.073,3.864,.972)
}
// Based on the preliminary public plan. Clerestory and viewing deck
// face the arts lawn, with a canopy on slender posts toward the water.
function smith(c){
 const {S,B,scene,art,g,group}=c,angle=.3496
 const D=site(B,g,351.4,-1194.5,angle),wood=0x9e6b41,sill=0xbf8a55
 D.clear((x,z)=>x<35&&x> -34&&z<81&&z> -12)
 D.surface([[-26,5],[-22,-8],[13,-11],[35,-7],[34,42],[8,42],[0,30],[-10,27],[-19,24]],0xb0aa9f,4,.015)
 D.surface([[-46,11],[-24,7],[-19,25],[6,32],[-4,52],[-29,48]],0x91a951,4,.011)
 D.path(-31,5,-17,68,3.6,0xb3ab92)
 D.path(29,28,-19,68,3.749,0xb3ab92)
 const f=D.F(0,0,1,0,2.542)
 f.block(15.751,-1.33,10,31.25,4.71,19.945,0x4d5147,6)
 f.block(25.281,-.329,26.039,12.113,3.82,12.144,wood)
 f.block(9.178,3.376,10.1,46.816,.497,27.442,wood)
 f.block(22.144,3.412,26,20.662,.492,13.451,sill)
 f.block(14.953,3.77,9.23,31.048,4.288,19.298,wood,1)
 f.block(9.255,7.99,9.219,47.481,.421,25.614,wood)
 f.block(9.255,8.402,9.219,47.676,.131,25.792,0xc3a072)
 f.block(9.255,8.527,9.219,47.518,.124,25.701,0x607e46)
 f.block(25.568,3.824,25.262,11.179,3.7,12.24,wood,1)
 f.block(25.568,7.467,25.17,14.316,.336,14.148,wood)
 function glazing(x,z,u,v,n,y,h){
  const w=1.573,q=D.F(x,z,u,v,2.542)
  for(let i=0;i<n;i++){
   q.block((i+.5)*w,y,.064,w,h,.091,0x668086,8)
   q.block(i*w,y,.143,.09,h,.133,metal)
   q.block((i+.5)*w,y+.712,.15,w,.044,.084,metal)
  }
  q.block(n*w,y,.141,.167,h,.139,metal)
  q.block(n*w*.5,y+h,.117,w*n,.104,.163,metal)
 }
 glazing(1.711,20,1,0,10,-.394,3.596)
 glazing(1.619,18.917,1,0,7,3.967,3.954)
 glazing(-.643,.421,0,1,10,3.943,3.974)
 glazing(28.548,-.422,-1,0,8,4.088,3.847)
 glazing(20.817,31.442,1,0,6,4,3.467)
 glazing(20.771,32.134,1,0,6,-.092,3.522)
 glazing(19.15,21.031,0,1,6,.037,3.41)
 glazing(0,1.291,0,1,11,-1.137,4.489)
 for(let x of [3.1,7.243,11.638,14.22,21.15,25.412]){
  const d=x<18?20.3:32.433
  f.block(x,0,d,.913,2.663,.197,metal)
  f.block(x,.224,d+.102,.782,2.317,.047,0x605e53,11)
  f.block(x+.21,.972,d+.183,.047,.434,.092,sill)
  f.block(x,2.86,d,.647,.094,.173,0xffdeb7,16)
 }
 for(let i=0;i<10;i++){
  const a=2+i*1.74
  f.block(a,.656,-.071,.093,1.804,.235,sill)
 }
 for(let i=0;i<6;i++){
  const x=-6.612+i*3.124,z=25.514
  shrub(B,D.ground(x,z),0,0,0,2.151,1.197,i%2?0x799452:0x759552,i)
  if(i%2===1)D.tree(x,z,.463,0xa7bc65)
 }
 glazing(19.98,20.16,0,1,6,4,3.469)
 glazing(31.44,18.644,0,-1,9,-.134,3.462)
 for(let i=0;i<32;i++)f.block(13.518+i*.186,3.796,19.016,.081,4.199,.174,sill)
 for(let x=-13;x<=31;x+=4){
  for(const z of [-2.8,21.316]){
   f.block(x,-1.607,z,.172,9.707,.179,metal)
   f.block(x,7.84,9.183,.162,.167,25.236,sill)
   if(z>0&&x<13)f.block(x,3.812,23.467,.069,1.223,.06,metal)
  }
 }
 for(let z=-2.362;z<22;z+=4.68)f.block(-13.21,-1.98,z,.183,5.716,.171,metal)
 for(let i=0;i<6;i++){
  f.block(-13.749,3.997+i*.189,10.129,.041,.024,27.193,metal)
  f.block(-.963,3.997+i*.189,23.477,26.312,.024,.042,metal)
 }
 for(let i=0;i<=12;i++)f.block(-13.704,3.792,-3.299+i*2.213,.058,1.21,.064,metal)
 art.plate('smith',466,40,c=>{
  rect(c,0,0,466,40,'#9d6b46')
  ink(c,'SMITH FAMILY PAVILION',233,20,30,444,'#faf0df')
 })(f,5.39,3.634,23.856,8.246,.631)
 for(const [x,z]of [[-11,16],[-11,1],[10,21],[28,30]])D.light(scene,x,z,3.642,0xffc688,1.205)
 const a=D.world(-6.067,64.461)
 pitch(c,...a,angle,7.616,14.108,true)
 for(const s of [-1,1]){
  const [x,z]=D.world(10.263,64.461+7.885*s)
  pitch(c,x,z,angle-PI/2,7.212,14.077,true)
 }
 const r=dice(6236)
 for(let i=0;i<125;i++){
  const x=(i%3===0?-26:i%3===1?29.161:12.546)+6*(r()-.5),z=i%3===2?-6-r()*4:31+r()*57
  if(i%10===1)D.tree(x,z,.44+r()*.397,0x84a161)
  else shrub(B,D.ground(x,z),0,0,0,.919+r()*1.27,.428+r()*.789,i%3?0x95a83c:0x77974e,i,3)
 }
 const p=survey.get(470844046)
 S.surface(survey.get(828456209),0xc6bba4,4,.017)
 S.surface(p,0x4da0bc,4,.034)
 const spray=[]
 for(let i=0;i<12;i++){
  const x=413.316+5.893*cos(i*PI/6)-1.5*sin(i*PI/6),z=-1235.126+7.638*sin(i*PI/6)
  spray.push([x,S.Y(x,z)+.053,z,1.969,.382,261,(413.3-x)*.474,(-1235.15-z)*.474])
  S.ground(x,z).lathe(0,0,[[.19,-.08],[.167,.056],[.076,.091]],0xc8c2af,8)
 }
 jets(group,spray,653)
}
import {playField} from './playground.js'
export function embankment(scene,g,mat){
 function reach(which,x,z,r,name,build){
  const B=batch(T,mat),group=new T.Group(),art=panelAtlas(1024,{lit:true})
  const c={scene,g,B,S:site(B,g,0,0),group,art}
  for(const fn of build)fn(c)
  playField(c,which)
  group.add(B.mesh(name))
  art.finish(group,name+' · inscriptions')
  areaDetail(scene,name,x,z,r,group)
 }
 reach('east',42,-331,519,'Music Oval · Commissioners Landing',[landings,plates,oval,cafe,lotta,nightShift,service])
 reach('centre',-671,61,684,'Back Bay · Dartmouth and Gloucester',[terraces,sanitary,shelter])
 reach('west',-2046,307,324,'Esplanade outdoor gym',[])
 reach('north',328,-1141,683,'Charlesbank · sports fields and pavilion',[fields,smith])
}
