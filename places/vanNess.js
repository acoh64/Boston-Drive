import * as T from 'three'
import {floorPlan} from './space.js'
import {site} from '../publicWorks.js'
import {batch} from '../architectural.js'
import {mural} from './chalk.js'
import {board,shortOrder} from './quick.js'
import {actionBar,focus} from './actions.js'
import {type,mark} from './redSign.js'
import {fitout,finish as M} from './fitout.js'
import {benchSeat,terminal,seat,redExit,canLight,pedestal,pint,shakers,taps,cooler,pendant} from './diner.js'
import {patron} from './patrons.js'
import {screens} from './sports.js'
const {PI,sin,cos}=Math

const chalk=0xebe8dd,cardinal=0xb8281e,steel=0xc5c1bc,iron=0x212123,black=0x191818,wood=0xc98752
const heading=-2.788212734309414
const y=2.947
export const original=floorPlan({
 id:'van',district:'Fenway',street:'Van Ness Street',short:'Van Ness',name:'Tasty Burger',address:'86 Van Ness St',boston:true,
 x:-2005.36258487,z:998.9982128,yaw:heading,y,color:'#f15138',
 threshold(a,d){if(a>5.369&&a<8.328&&d>-.461&&d<.316)return -.03},
 outside:[6.913,-1.154],start:[6.907,1.327,2.133,4.825],exit:[6.951,1.164],
 limits:[-8.22,7.644,.534,10.743],
 fixtures:[
  [-8.935,-6.877,0,3.547,1],[-8.94,-5.683,4.311,8.471,1],[-9.126,-6.634,8.38,11.626,1],
  [-5.816,-.409,.231,2.249,1],[-.184,1.314,.135,1.137,1],[1.488,2.842,0,.805],
  [-5.614,-4.104,2.896,4.415,1],[-4.324,.313,4.964,8.328,1],[-2.637,1.143,9.601,11.719,1],
  [1.729,8.251,2.055,9.171,1],[7.221,9.284,.016,4.005,1],[6.682,8.512,9.035,11.64,1]],
 stations:[
  ['order','Order at the bar',1.399,4.615,3.654,4.619,'burger'],
  ['tv','Watch sports',1.295,8.173,6.013,7.379,'tv'],
  ['window','Corner table',-6.211,2.614,-6.621,.117,'seat']
 ]
})
const take=original.world(-8.735,8.666)
export const takeout=floorPlan({
 id:'ross',groupId:'van',district:'Fenway',name:'Tasty Take Out',address:'84 Van Ness St',street:'Richard B. Ross Way',short:'Ross Way',boston:true,
 x:take.x,z:take.z,yaw:heading-PI/2,y,color:'#ed5142',
 outside:[-6.984,-1.338],start:[-6.897,.896,-5.895,2.431],exit:[-6.931,.699],
 limits:[-7.942,-2.626,.451,2.373],fixtures:[[-8.551,-7.419,1.524,3.014,1]],
 stations:[['order','Pick up a burger',-5.936,1.859,-5.936,3.218,'bag']]
})
export function vanCorner(scene,g,mat){
 const q=original,D=batch(T,mat),S=site(D,g,q.x,q.z,-q.yaw)
 const f=S.F(0,0,1,0,q.y)
 S.clear((a,z)=>a>-14.77&&a<9&&z>.003&&z<6.607||a>-14.851&&a< -7.952&&z<=0&&z>-17.84)
 S.tree(2.831,4.833,.52,0x82ad47,.016)
 S.post(2.831,4.833,.128);S.post(-8.977,.426,.332)
 S.light(scene,-1.018,2.343,4.92,0xffdbad,.68)
 for(let j=0;j<4;j++)S.post(-7.203+j*2.161,1.521,.417)
 f.panel(0,0,-.693,17.491,5.823,0x917d63,11)
 S.F(-8.041,0,0,1,q.y).panel(-8.52,0,0,17.015,5.918,0x917d63,11)
 const lod=new T.LOD(),far=D.mesh('Ross Way · far glazing')
 lod.update=cam=>{
  const e=cam.matrixWorld.elements
  far.visible=(e[12]-q.entrance.x)**2+(e[14]-q.entrance.z)**2>53**2&&
   (e[12]-takeout.entrance.x)**2+(e[14]-takeout.entrance.z)**2>53**2
 }
 lod.add(far);scene.add(lod)
}
function room(K){
 const {B,f,g,G,art,lamp,shadow}=K
 f.block(-.316,-.242,-5.695,16.879,.242,11.335,0xb4a99c,M.tile)
 f.block(-.362,4.552,-5.695,16.992,1.289,11.455,0xe4ded3,M.steel)
 for(const [h,H,c,t]of [[0,1.167,chalk,M.bead],[1.119,.063,wood,M.oak],[1.182,3.418,cardinal,M.paint],[0,.081,steel,M.steel]]){
  f.block(-.319,h,-11.221,16.782,H,.142,c,t)
  f.block(8.029,h,-5.634,.151,H,11.296,c,t)
 }
 // Partitions between the takeout window, galley and dining room.
 f.block(-7.025,0,-9.992,3.332,4.572,.162,0xc33226,M.paint)
 f.block(-5.457,0,-10.521,.114,4.54,1.378,0xd22d24)
 f.block(-6.151,0,-10.613,1.52,2.771,1.192,0x484645)
 const a=B.frame(-8.735,-8.666,0,1),p=G.frame(-8.735,-8.666,0,1)
 for(const [q,glass,side] of [[f,g,1],[a,p,-1]]){
  for(const x of [-8.45,2.089,8.517])q.block(x*side,0,-.321,1.069,4.576,.447,iron)
  for(const x of [-7.196,.717])glass.panel(x*side,.651,-.082,1.573,2.658,steel)
  if(side>0)glass.panel(5.399,0,-.075,5.631,3.322,0x79908f)
  for(const j of [-6.472,-.092]){
   q.beam([j*side,3.219,-.02],[j*side,3.296,-2.715],.024,steel)
   q.beam([j*side,3.293,-2.664],[j*side,4.534,-2.664],.019,steel)
  }
  q.block(-3.217*side,3.397,-.915,6.114,.096,1.682,0xbabfc2,M.steel)
  q.block(-3.22*side,3.378,-.853,6.018,.044,.041,iron)
  for(let j=0;j<4;j++)q.block((-6.083+j*1.893)*side,3.352,-.838,.047,.105,1.693,steel,M.steel)
 }
 // Perimeter ducts, exposed joists and dropped tin above the bar.
 const hanging=B.frame(0,0,-1,0)
 redExit(hanging,art,-6.856,2.762,.138)
 f.block(6.903,.003,-.773,2.262,.011,1.462,0x2b2521,M.felt)
 f.block(3.218,3.826,-7.181,9.834,.923,7.937,0xfff1df,M.tin)
 f.block(-1.682,3.808,-7.234,.354,.768,8.081,black)
 f.block(3.126,3.807,-3.197,9.526,.771,.298,black)
 for(let i=0;i<9;i++){
  f.block(-8.28+i*1.975,4.369,-5.486,.063,.196,10.923,steel,M.steel)
  f.block(-1.854,4.129,-3.717-i*.805,.057,.207,.516,0x413c37)
 }
 for(const d of [1.511,8.716]){
  f.beam([-8.49,4.121,-d],[d<2?7.96:-1.84,4.121,-d],.208,steel,16)
  for(let i=0;i<(d<2?10:4);i++){
   const x=-7.974+i*1.661
   f.beam([x,4.121,-d],[x+.019,4.121,-d],.219,0x8e8881,12)
  }
 }
 f.beam([-6.816,4.126,-9.925],[-6.816,4.126,-1.576],.203,steel,16)
 for(const d of [1.046,3.875,6.96,9.437]){
  for(const x of [-7.213,-4.313,-1.973]){
   pendant(f,x,-d,d>8.3?2.453:2.394,4.533,x===-4.313,.917)
   lamp(x,2.416,d,.351)
  }
 }
 for(const x of [.079,2.611,5.622]){
  for(const z of [-5.334,-8.844])canLight(f,x,3.817,z)
 }
 for(let i=0;i<2;i++){
  const x=3.126+i*1.583
  pendant(f,x,-1.206,2.536,4.48)
  lamp(x,2.493,1.233,.517)
 }
 f.block(-3.797,0,-11.068,1.714,2.285,.092,iron)
 for(const s of [-1,1]){
  const x=-3.788+s*.416
  f.block(x,.043,-10.997,.812,2.197,.114,steel,M.steel)
  f.block(x,1.342,-10.924,.356,.523,.051,iron)
  f.panel(x,1.382,-10.892,.289,.445,0x5c625f,M.enamel)
 }
 shadow(-3.763,10.836,1.592,.682,.21)
}

function seats(K){
 const {B,f,shadow}=K
 const side=B.frame(0,0,0,-1),reverse=B.frame(0,0,-1,0),right=B.frame(0,0,0,1)
 for(let j=0;j<3;j++){
  const x=-4.824+1.787*j,z=-1.273
  pedestal(f,x,z,1.192,.776,.745,wood)
  for(const t of [-1,1]){
   seat(f,x+.258*t,z+.701,{white:true})
   seat(reverse,-x+.258*t,-z+.735,{white:true})
  }
  shadow(x,1.33,1.413,1.881,.332)
  if(j===0)shakers(f,x-.373,z+.089,.747)
 }
 for(const d of [1.143,2.693]){
  benchSeat(right,-d,7.893,1.442,0xbb7547,wood)
  pedestal(f,-7.322,-d,.675,.915)
  shadow(-7.684,d,1.371,1.438,.384)
 }
 for(const [x,d]of [[-7.232,5.021],[-7.242,6.352],[-7.281,7.713],[-1.852,10.136],[.432,10.119],[-4.826,3.716]]){
  pedestal(f,x,-d,.773,.758,.743,wood)
  for(const s of [-1,1])seat(s<0?side:right,-d*s,-x*s+.596,{white:true})
  shadow(x,d,1.741,.921,.377)
 }
 for(const s of [-1,1]){
  const k=B.frame(-1.991,-6.632,s,0)
  benchSeat(k,0,-.201,4.012,0xb86b34,wood)
  for(let i=0;i<3;i++){
   const x=(i-1)*1.301
   pedestal(k,x,-.892,.925,.763,.746,wood)
   seat(B.frame(-1.991,-6.632,-s,0),-x,1.488,{white:true})
  }
 }
 f.block(-1.992,.843,-6.622,4.168,.23,.224,wood,M.oak)
 f.block(-1.993,1.243,-6.612,4.109,.081,.113,wood,M.oak)
 for(let j=0;j<5;j++)f.block(.019-j*1.003,.98,-6.623,.057,.319,.076,wood,M.oak)
 shadow(-2,6.635,4.032,2.951,.391)
}
function mapleBar(K){
 const {f,B,lamp,art,shadow}=K
 const wall=B.frame(7.86,0,0,1)
 const menu=art.plate('Fenway · chalk',1944,694,(c,w,h)=>mural(c,w,h,true))
 menu(wall,-7.177,1.146,.006,7.473,2.685)
 const chrome=0xb6b4b1
 const front=B.frame(3.133,0,0,1)
 for(const [q,x,z,w,n]of [[front,-6.169,0,6.524,8],[f,5.063,-3.229,4.201,5]]){
  q.block(x,.018,z,w,.957,.526,chrome,M.steel)
  q.block(x,.949,z,w,.111,.782,0xc38951,M.oak)
  q.block(x,.052,z+.268,w,.167,.072,chrome,M.chrome)
  for(let i=0;i<w/.061;i++)q.block(x-w/2+i*.061,.217,z+.261,.036,.717,.058,0xadaeb0,M.steel)
  for(let i=0;i<n;i++){
   const a=x+w*((i+.5)/n-.5)
   seat(q,a,z+.736,{high:true,color:0x19191b})
   const [X,,Z]=q.p(a,0,z)
   if(i%2===0){
    pendant(q,a,z,2.134,3.957,false,1.067)
    lamp(X,2.135,-Z,.421)
   }
   shadow(X,-Z,.861,.812,.561)
  }
  q.beam([x-w/2,.248,z+.461],[x+w/2,.248,z+.461],.026,0xaa9168,8)
 }
 f.block(5.241,.04,-8.981,4.144,.991,.712,0x323438,M.steel)
 f.block(5.212,.997,-8.98,4.201,.091,.817,chrome,M.chrome)
 wall.block(-7.211,0,.204,7.476,.946,.637,iron,M.steel)
 wall.block(-7.208,.934,.261,7.476,.12,.672,chrome,M.chrome)
 for(let i=0;i<8;i++)wall.block(-4.116-i*.884,.115,.542,.726,.661,.029,0x36383a,M.steel)
 taps(wall,-6.774,.528,1.073,10)
 terminal(front,-6.112,1.064,0)
 for(let j=0;j<7;j++)pint(wall,-4.876-.114*j,1.059,.451)
 shakers(f,6.568,-3.271,1.065,true,11)
 shakers(front,-7.96,.059,1.065,false,13)
 const frames=[]
 for(const [q,x,y,w]of [[wall,-4.563,2.135,1.805],[wall,-6.86,2.135,1.861],[wall,-9.221,2.135,1.863],[f,4.474,2.285,2.144]]){
  const z=q===f?-11.026:.204,h=w*.557
  q.block(x,y,z,w+.086,h+.086,.133,black)
  for(const i of [-1,1])q.block(x+i*w*.29,y+h,z,.064,3.773-y-h,.057,black)
  const p=(a,k)=>q.p(x+a,y+k+.043,z+.077+k*.149)
  frames.push([p(-w/2,0),p(w/2,0),p(w/2,h),p(-w/2,h)])
 }
 for(const d of [4,6.81,9.828])lamp(6.938,2.916,d,.518)
 lamp(-3.041,2.987,9.494,.513)
 return frames
}
export function vanRoom(v){
 const K=fitout(v.group,[-8.672,8.029,.083,11.175,4.56],{sheet:2048,windows:[.819,0,0,.806],probe:[-1.265,1.671,-4.037],warm:0xffe8cc})
 room(K);seats(K)
 const frames=mapleBar(K)
 K.finishUp('Fenway · garage dining room')
 const tv=screens(v,frames)
 const server=patron(v,326,4.363,4.68,PI/2,{standing:true,uniform:'TASTY BURGER',tee:iron,cap:0x792523,style:'tee'})
 const guests=[
  patron(v,227,-2.782,1.979,PI,{coat:0xa63139,cap:0x223864,pose:'cup'}),
  patron(v,173,-3.32,.589,.154,{coat:0x36485c,long:true}),
  patron(v,13,-7.79,2.618,-PI/2,{coat:0xeed4bc,cap:0x19283c}),
  patron(v,27,5.029,2.513,.081,{y:.821,style:'hood',coat:0x824337}),
  patron(v,93,2.393,6.573,-PI/2,{y:.835,style:'tee',tee:0x1e345a,cap:0x8a2233}),
  patron(v,454,-.691,6.264,PI-.082,{coat:0xbbe1c9,long:true}),
  patron(v,273,-3.306,5.127,0,{coat:0x242324,long:true,pose:'phone'})]
 return {capture:K.capture,dispose:K.dispose,
  action(id){
   if(id==='order')return shortOrder(v,[4.549,1.061,3.215],[-4.665,.748,1.224,PI],[2,2,0])
   if(id==='tv'){v.complete();return tv.watch()}
   return actionBar(v,[['Get a burger',()=>v.play(v.plan.menu[0])],['Watch the game',()=>v.walk('tv')]],{
    tag:'FENWAY',label:'The Original Tasty',detail:'Van Ness Street  ·  Richard B. Ross Way',
    pose:focus(v,[-4.454,1.299,1.971],[-6.823,1.426,-1.938],61)})
  },step(dt,t,d){
   tv.step(dt,t,d)
   if(d>27)return
   for(const p of guests)p.step(dt,t)
   server.step(dt,t,v.current&&v.task==='order',v.g.dialogue?.active?.startsWith('jules_'))
  },enter(){v.say('jules_hi')}}
}
export function rossRoom(v){
 const K=fitout(v.group,[-8.311,-1.394,.065,5.473,3.484],{windows:[.917,0,0,0],grid:.456})
 const {f,art,g,lamp}=K
 f.block(-4.857,-.199,-2.722,6.967,.199,5.642,0xbdb4aa,M.tile)
 f.block(-4.857,3.458,-2.89,7.05,2.401,5.548,0xe2dccf,M.steel)
 g.panel(-5.451,0,-.079,5.569,3.346,0x738b92)
 for(const x of [-8.348,-1.473])f.block(x,0,-2.628,.167,3.497,5.579,0xe8dfd1,M.bead)
 f.block(-4.914,0,-5.378,7.046,3.511,.201,0xeae5dd,M.tile)
 f.block(-2.865,0,-2.955,2.856,3.473,.143,0xf4e8ce,M.bead)
 f.block(-7.876,0,-2.955,1.024,3.486,.121,0xf7eae0,M.bead)
 f.block(-5.891,0,-2.93,3.692,.924,.376,steel,M.steel)
 f.block(-5.879,.916,-2.927,3.731,.095,.51,wood,M.oak)
 f.block(-5.773,2.14,-2.89,3.447,1.327,.197,0xf1e8df)
 for(let i=0;i<5;i++)f.block(-7.445+.786*i,1.013,-2.933,.037,1.129,.038,chalk)
 for(let i=0;i<2;i++){
  const x=-3.684+i*1.196
  f.block(x,1.054,-2.796,.881,.477,.15,iron)
  f.panel(x,1.095,-2.709,.783,.401,0x8fc2d8,M.lit)
 }
 board(art)(f,-2.944,1.797,-2.844,2.716,.833)
 mark(art)(f,-5.773,2.313,-2.782,2.318)
 for(const x of [-7.84,-5.797,-3.192]){
  pendant(f,x,-.778,2.527,3.458);lamp(x,2.513,.837,.661);lamp(x,2.234,3.692,.681)
 }
 cooler(f,-6.812,-4.837,1.338,2.131)
 f.beam([-8.181,3.219,-1.153],[-1.537,3.219,-1.153],.156,steel,15)
 // Leave an opening above the pass-through for the paper menu.
 f.block(-4.723,0,-.207,.064,3.541,.119,chalk)
 for(const x of [-2.49,-3.567]){
  f.panel(x,1.157,-2.703,.622,.202,0x342731)
  type(art,x> -3?'TAKE OUT':'ORDER HERE',undefined,'900',217,53)(f,x,1.186,-2.695,.526,.141)
 }
 K.finishUp('Ross Way · separate takeout room')
 const cashier=patron(v,895,-5.423,3.691,PI,{style:'tee',tee:0x841b18,standing:true,cap:0x3c3036,uniform:'TASTY BURGER'})
 return {action(){return shortOrder(v,[-6.218,1.013,2.876])},
  capture:K.capture,dispose:K.dispose,step(dt,t,d){if(d<24)cashier.step(dt,t,v.current,v.current&&!!v.g.dialogue?.active)},
  enter(){v.say('jules_hi')}}
}
