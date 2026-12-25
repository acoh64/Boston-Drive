import {nightMix} from '../../nightState.js'
import {frontage} from '../frontage.js'
import {ink,rect} from '../../panels.js'
import {streetRoom} from './windows.js'
import {plan,opening} from './plan.js'
import {mural,fascia,blade,flag,banner,beer} from './paint.js'

const {sin,cos,PI}=Math
const scarlet=0xbf2722,wine=0x8f1c1d,brick=0x8c4330,shadow=0x641b18,coal=0x221f20,
 black=0x111924,leaf=0xf5bd57,brass=0xc78e37,iron=0x383736,pearl=0xffdf9d

function details(V){
 const {f,along}=V
 // Surveyed tapered site. The upper storey has a flat parapet and the
 // side entrance sits on the narrow service alley toward Vialé.
 const R=along(3.911,0,3.094,-26.407),L=along(-3.965,-26.253,-3.911,0)
 const rear=along(-3.965,-26.253,3.094,-26.407)
 for(const {f:q,w} of [L,R,rear]){
  q.block(w*.5,-.772,0,w,8.31,.195,brick,2)
  q.block(w*.5,7.479,0,w,.11,.221,coal)
  q.block(w*.5,7.575,0,w,.044,.23,iron)
 }
 f.block(-.033,3.679,-1.519,7.677,3.801,3.078,0xd1cbb2,4)
 f.block(-.26,-.14,-20.933,7.273,3.918,.225,0x362625)
 f.block(-.26,3.594,-11.138,7.196,.32,18.637,0x272021)
 f.block(-.392,7.148,-13.129,7.137,.347,26.288,0x807d74,4)
 f.block(-.29,7.447,-8.301,1.195,.681,2.24,0x989d9a,6)
 for(const z of [-7.841,-8.817]){
  f.lathe(-.27,z,[[.449,8.1],[.449,8.186],[.403,8.175],[.399,8.142],[0,8.142,coal]],iron,14)
  for(let j=-3;j<=3;j++){
   const x=-.27+j*.105,h=Math.sqrt(.402**2-(j*.105)**2)
   f.beam([x,8.162,z-h],[x,8.162,z+h],.012,iron)
  }
 }
 for(const d of [4.98,9.305,15.61,20.146]){
  L.f.panel(d,4.675,.104,1.437,1.234,0x494745,7)
  L.f.block(d,4.593,.149,1.557,.091,.175,0xa7a19b,4)
  L.f.block(d,5.879,.178,1.557,.156,.185,0xd8cec2,4)
  L.f.block(d-1.242,-.45,.162,.068,7.915,.091,iron)
 }
 L.f.block(19.164,0,.101,1.127,2.31,.127,iron)
 L.f.panel(19.164,0,.171,1.029,2.243,0x433e3b)
 L.f.block(19.49,.984,.208,.17,.037,.077,brass)
 L.f.block(19.164,2.26,.351,1.302,.071,.735,coal)
 // The gate is open and tucked against the alley wall.
 const gate=V.frame(-3.923,-2.11,0,1).f
 gate.block(1.055,-.141,.19,.93,.836,.085,wine)
 for(let k=0;k<=8;k++)gate.block(.59+k*.117,.607,.19,.038,1.378,.031,coal)
 for(const h of [.649,1.731,1.953])gate.block(1.055,h,.19,1,.049,.049,coal)
 for(let k=0;k<2;k++)gate.block(.56+k*.99,-.141,.19,.081,2.243,.095,coal)
 f.block(0,3.851,-.037,7.787,.173,.403,wine)
 f.block(0,4.018,.039,7.794,3.496,.046,0xe3dcd2)
 f.block(0,7.487,.055,7.945,.118,.279,iron)
 f.block(0,7.595,.012,7.965,.031,.339,0x767671)
 V.art.plate('Phoenix rising',1180,519,mural)(f,0,4.038,.067,7.746,3.446)
 for(let j=0;j<3;j++)f.block(0,3.87+j*.057,.241-j*.037,7.835,.054,.267,j===1?scarlet:wine)
}

function bladeSign({f,art,frame}){
 const x=2.225,z=1.082
 f.block(x,4.184,.139,.104,.747,.127,coal)
 f.block(x,4.468,.971,.069,.072,1.848,coal)
 f.beam([x,4.909,.151],[x,4.509,1.318],.026,iron)
 f.lathe(x,1.903,[[.074,4.395],[.086,4.459],[.04,4.573],[0,4.609]],brass,8)
 for(const u of [-.413,.413])f.block(x,4.067,z+u,.026,.401,.024,iron)
 f.block(x,2.767,z,.107,1.426,1.337,0x142e58)
 const face=art.plate('Hanging blade',302,326,blade)
 for(const sign of [-1,1]){
  const q=frame(x,z,0,sign).f
  face(q,0,2.818,.064,1.247,1.333)
  for(const y of [2.766,4.144])q.block(0,y,.051,1.372,.051,.045,brass)
  for(const a of [-.644,.644])q.block(a,2.795,.055,.039,1.393,.031,brass)
 }
}

function lantern(V,x){
 const {f}=V,y=2.343,z=.544
 f.block(x,y-.143,.259,.103,.314,.061,iron)
 f.beam([x,y-.086,.275],[x,y-.123,z],.027,coal,6)
 f.lathe(x,z,[[.017,y-.344],[.044,y-.309],[.042,y-.249],[.114,y-.222],[.117,y-.183],
  [.162,y+.123,pearl,16],[.184,y+.13],[.182,y+.181],[.042,y+.294],[.036,y+.337],[0,y+.35]],coal,6)
 for(let j=0;j<6;j++){
  const a=j*PI/3
  f.beam([x+.117*sin(a),y-.195,z+.117*cos(a)],[x+.166*sin(a),y+.141,z+.166*cos(a)],.01,iron,4)
 }
 V.S.light(V.scene,x,z+.094,y+.04,0xffc47f,.392)
}

function pinstripe(f,x,y,z,w,h,r=.012,tone=leaf){
 for(const s of [-1,1]){
  f.panel(x+s*(w-r)/2,y,z,r,h,tone)
  f.panel(x,y+(h-r)*(s+1)*.5,z,w,r,tone)
 }
}
function trim(V){
 const {f,art}=V
 f.block(0,2.746,-.028,7.824,1.165,.437,wine)
 for(const [y,h,w,z,t] of [[2.676,.069,7.823,.433,scarlet],[2.743,.035,7.837,.417,leaf],[2.778,.092,7.847,.45,wine],
  [2.862,.949,7.791,.331,0xefe2c1],[3.762,.058,7.797,.444,shadow],[3.82,.024,7.823,.478,brass],
  [3.851,.074,7.854,.592,scarlet],[3.917,.059,7.897,.629,shadow]]){
  f.block(0,y,z*.5-.051,w,h,z+.1,t)
 }
 art.plate('Mass Ave fascia',1216,142,fascia)(f,0,2.879,.339,7.684,.872)
 f.block(-1.163,-.326,.019,5.435,.979,.217,wine)
 for(let j=0;j<3;j++){
  const x=-2.928+1.662*j
  f.block(x,.119,.139,1.492,.481,.042,scarlet)
  pinstripe(f,x,.137,.167,1.432,.424)
  f.block(x,.165,.165,1.366,.373,.031,wine)
  f.block(x,2.233,.079,1.569,.428,.192,scarlet)
  pinstripe(f,x,2.253,.185,1.493,.377,.013)
  pinstripe(f,x,2.288,.185,1.417,.307,.009)
  f.block(x,.591,.134,1.633,.081,.257,scarlet)
  f.block(x,2.171,.093,1.599,.085,.219,shadow)
  V.glass.panel(x,.656,.038,1.589,1.559,0xb4b2a1)
  // Dark venetian blinds shade the tops of the windows.
  for(let k=0;k<11;k++)f.block(x,1.778+k*.036,-.032,1.593,.019,.067,k%3===0?0x493021:0x2b201a)
  for(const side of [-1,1]){
   f.block(x+.779*side,.669,.086,.069,1.537,.137,coal)
   f.block(x+.747*side,.676,.151,.013,1.484,.012,brass)
   f.block(x+.409*side,1.797,-.051,.009,.395,.011,iron)
  }
 }
 f.block(-1.174,-.241,.093,5.254,.335,.344,shadow)
 f.block(-1.174,.084,.145,5.254,.049,.326,scarlet)
 f.block(-1.174,.599,.165,5.281,.044,.258,brass)
 for(const x of [-2.097,-.435]){
  f.block(x,.11,.111,.118,2.569,.152,wine)
  f.block(x,.66,.165,.069,1.536,.121,coal)
  f.block(x,.66,.231,.016,1.536,.017,leaf)
 }
 for(const x of [-3.729,1.209,3.659]){
  f.block(x,-.247,.051,.364,2.998,.374,scarlet)
  f.block(x,-.283,.095,.44,.94,.472,wine)
  for(const a of [-.139,.139])f.block(x+a,.735,.249,.016,1.821,.022,leaf)
  for(const [y,t,c] of [[.66,.084,shadow],[.744,.032,brass],[2.506,.093,wine],[2.596,.096,scarlet]])f.block(x,y,.118,.448,t,.365,c)
  lantern(V,x)
 }
 const pub=art.plate('Gilt on red',233,63,beer)
 pub(f,-1.262,2.306,.19,1.216,.261)
 const etching=art.plate('Window gold',190,84,(c,w,h)=>{
  ink(c,'EST. 1995',w*.5,h*.327,h*.439,w*.899,'#ffe294','bold 39px Georgia')
  ink(c,'C A M B R I D G E',w*.5,h*.803,h*.205,w*.942,'#ffd979')
 })
 etching(f,-2.913,1.119,.071,.622,.307)
 const neon=art.plate('Neon',151,74,(c,w,h)=>{
  rect(c,0,0,w,h,'#302328',20)
  c.strokeStyle='#ffbd64';c.lineWidth=3;c.strokeRect(7,9,w-14,h-18)
  ink(c,'O P E N',w*.5,h*.529,h*.47,w*.812,'#ffbf8a')
 })
 neon(f,.724,1.388,-.066,.574,.269)
 for(const a of [.532,.916])f.block(a,1.638,-.072,.013,.563,.016,coal)
}

function threshold(V){
 const {f,B,glass,art}=V,x=opening
 f.block(x,-.257,-.069,2.179,.257,1.456,0x857566,4)
 f.block(x,-.071,-.05,2.097,.083,1.314,0x989393,3)
 f.block(x,.012,-.361,1.441,.009,.579,coal)
 f.block(x,2.163,-.728,2.17,.684,.147,shadow)
 for(const s of [-1,1]){
  const a=x+s*.473
  f.block(x+1.008*s,0,-.347,.141,2.797,.936,wine)
  f.block(x+1.031*s,.144,-.356,.188,.394,.721,shadow)
  f.block(x+.973*s,.006,-.701,.084,2.339,.208,coal)
  f.block(x+.965*s,.016,-.578,.058,2.208,.092,scarlet)
  f.block(a,.021,-.663,.939,.663,.099,wine)
  f.block(a,.641,-.658,.929,.067,.155,brass)
  f.block(a,.079,-.589,.744,.469,.073,scarlet)
  pinstripe(f,a,.126,-.549,.693,.35,.014)
  f.block(a,2.098,-.662,.932,.163,.118,scarlet)
  glass.panel(a,.683,-.647,.804,1.441,0xd7c09c)
  for(const j of [-1,1]){
   f.block(a+.415*j,.024,-.663,.098,2.223,.109,scarlet)
   f.block(a+.372*j,.687,-.6,.022,1.429,.071,leaf)
  }
  f.block(a,1.122,-.647,.843,.058,.142,wine)
  const pull=a-.306*s
  f.beam([pull,.926,-.501],[pull,1.314,-.501],.023,leaf,9)
  for(const h of [.971,1.259])f.beam([pull,h,-.591],[pull,h,-.499],.015,brass,6)
 }
 f.block(x,2.187,-.742,1.877,.324,.082,coal)
 art.plate('512',113,54,(c,w,h)=>ink(c,'512',w*.5,h*.525,h*.809,w*.927,'#ffe6a1','bold 47px Georgia'))(f,x,2.224,-.637,.525,.211)
 const arc=(i,r=1,y=0,z=.207)=>f.p(x+1.048*cos(i*PI/26)*r,2.117+y+.435*sin(i*PI/26)*r,z)
 for(let i=0;i<26;i++){
  const a=arc(i),b=arc(i+1)
  B.poly([a,[a[0],plan.y+2.712,a[2]],[b[0],plan.y+2.712,b[2]],b],scarlet)
  B.poly([a,b,arc(i+1,1,0,-.737),arc(i,1,0,-.737)],shadow)
  for(const h of [.031,.093]){
   B.poly([arc(i,1.015,h,.213),arc(i,1.015,h+.019,.214),arc(i+1,1.015,h+.019,.214),arc(i+1,1.015,h,.213)],leaf)
  }
 }
 f.block(x,2.522,.221,.132,.177,.066,brass)
 f.block(x,2.068,-.267,.406,.036,.037,0xffe99d,16)
}
function cloth(V){
 const {f,art}=V
 const irish=art.plate('Tricolour',117,70,(c,w,h)=>{
  for(const [j,tint]of ['#118958','#fffce4','#e58c25'].entries())rect(c,j*w/3,0,w/3,h,tint)
 })
 const reds=art.plate('Reds flag',227,154,flag)
 for(const [x,sign,tilt] of [[-3.65,irish,-.28],[1.068,reds,.224]]){
  f.block(x,3.875,.392,.207,.204,.231,coal)
  f.beam([x,3.941,.408],[x+tilt,5.59,1.652],.017,iron,7)
  f.lathe(x+tilt,1.65,[[0,5.538],[.039,5.58],[0,5.634]],brass,8)
  const corner=(u,h)=>{
   const w=.379+1.251*h
   return f.p(x+tilt*h+.813*u,3.923+1.643*h-.451*u+.097*sin(5*u+h),
    w+.829*u+.116*sin(8*u+2*h))
  }
  for(let i=0;i<14;i++){
   const u=i/14,v=u+1/14
   sign.strip([corner(u,.658),corner(v,.658),corner(v,.975),corner(u,.975)],u,v)
  }
 }
}

function pavement(V){
 const {S,art}=V
 // Small café tables kept to the shop edge. The through path to the
 // right-hand opening remains more than two metres wide.
 for(const a of [-2.645,-.786]){
  const f=S.ground(a,1.189)
  f.lathe(0,0,[[.282,.033],[.237,.069],[.076,.137],[.054,.698],[.172,.746],[.363,.772],[.362,.808],[0,.808]],iron,16)
  for(let j=0;j<7;j++)f.block(0,.805,(j-3)*.085,Math.sqrt(.414-(j-3)**2*.031),.006,.013,coal)
  S.post(a,1.189,.414)
  for(const j of [-1,1]){
   const x=a+j*.598,z=1.066+.182*j
   const q=S.ground(x,z,.327,-j*.945)
   for(let s of [-1,1]){
    const X=s*.185
    q.beam([X,.04,.256],[X,.478,-.163],.018,iron,6)
    q.beam([X,.04,-.197],[X,.925,.242],.018,iron,6)
   }
   for(let k=0;k<6;k++)q.block(0,.479,-.162+.066*k,.411,.023,.057,iron)
   for(let k=0;k<3;k++)q.block(0,.661+.094*k,.139+.039*k,.405,.063,.035,iron)
   S.post(x,z,.229)
  }
 }
 const board=S.ground(.639,1.236,.983,.184)
 for(const i of [-1,1]){
  board.block(0,.234,i*.185,.651,.85,.062,0x795231)
  for(const j of [-1,1])board.beam([j*.273,.045,i*.284],[j*.273,1.128,i*.101],.028,0x785335,5)
 }
 board.block(0,1.056,0,.689,.089,.441,0x5c3c2a)
 art.plate('Matchday chalk',272,237,banner)(board,0,.324,.247,.555,.687)
 S.post(.639,1.236,.229)
}

export function buildPhoenix(scene,g,mat){
 if(!g.phoenixLot)return
 const V=frontage(scene,g,mat,plan,1280)
 details(V);trim(V);threshold(V);bladeSign(V);cloth(V);pavement(V)
 V.finish('The Phoenix Landing · 512 Massachusetts Avenue',310,0,-8)
 // Put the GPU origin on this block. With the original city coordinates
 // the projection loses precision between the trim and its backing.
 for(const m of V.group.children){
  m.geometry.translate(-plan.x,-plan.y,-plan.z)
  m.position.set(plan.x,plan.y,plan.z)
 }
 g.phoenixWindows=streetRoom(V.group)
 V.group.updateMatrixWorld(true)
 for(const m of V.group.children)if(m.name.endsWith(' · signs')){
  const material=m.material
  material.customProgramCacheKey=()=> 'Phoenix · gilded boards'
  material.onBeforeCompile=shader=>{
   shader.uniforms.afterDark=nightMix
   shader.fragmentShader='uniform float afterDark;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight+=diffuseColor.rgb*vec3(.66,.524,.375)*afterDark;
    #include <opaque_fragment>
   `)
  }
 }
 return V
}
