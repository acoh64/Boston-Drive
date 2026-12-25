import * as T from 'three'
import {band} from './session.js'
import {performer} from './players.js'
import {quincy} from './marketPlan.js'
import {footfall} from './footfall.js'
import {type} from './redSign.js'
import {clamp} from '../roads.js'

const {hypot,abs,cos,sin,PI,floor}=Math
const music=[
 {name:'Coppers on the Cobbles',key:'D',bpm:108,bars:[
  'D:DFA AFD','A:E.A BcA','G:GAB dBG','D:F.A dAG',
  'D:FDF AFA','Bm:Bcd fed','G:B.d gfd','A:cee cBA',
  'D:dAd fef','A:efg agf','Bm:fef Bcd','A:c.A ABc',
  'D:dcd Adf','G:gba gfe','A:e.c BAG','D:FED D.A'
 ]},
 {name:'Last Ferry from Long Wharf',key:'G',bpm:94,bars:[
  'G:BGB dBG','C:ceg ega','G:b.a gdd','D:AGF D.G',
  'Em:EGA BAG','C:cBc ege','G:dGB ABd','D:cAF DEF',
  'G:G.d edB','Em:e.d efg','C:a.g age','D:fed dAF',
  'G:GBd gbf','C:ecc AGE','D:F.A dAF','G:GBG G.D'
 ]},
 {name:'On the North Steps',key:'G',bpm:111,bars:[
  'Em:E.G EGB','D:Adc AFA','C:cBG AGE','G:G.d BGD',
  'Em:EBB eBd','C:Gcc ecA','D:A.d fef','Em:gfe e.G',
  'G:bgg dgb','D:aff def','Em:gBd efe','C:c.e gec',
  'G:dBG GAB','Am:cBA edc','D:AdA FDF','Em:GFE E.-'
 ]}
]
const X=-4.33,D=-15.624
const group=[
 ['guitar',721,X-1.826,D+.473,-.386,{skin:0x9f6646,beard:14,coat:0x3c4635,cap:0x342823}],
 ['fiddle',1016,X-.551,D,.004,{skin:0xf2c390,coat:0x844635,hair:0x7a4024,long:true}],
 ['whistle',631,X+.619,D,.029,{skin:0xcb885f,coat:0x203342,hair:0x2c211d,beard:11}],
 ['drum',933,X+1.816,D+.465,.316,{skin:0x8f5941,coat:0xab7735,hair:0x382523,bun:true}]
]
const photo=i=>i%3?'tourist':i%7===0?'sox':undefined
export function plazaRoutes(){
 const audience=[]
 for(let j=0;j<22;j++){
  const t=-1.019+(j%12)*.184+(j>=12?.09:0),r=5.061+(j>=12?.992:0)+sin(j*7.711)*.175
  audience.push([X+sin(t)*r,-D-cos(t)*r,-t,photo(j)])
 }
 // Open street space beside the porticos. Two separate flows leave a
 // quiet crescent between the musicians and people stopping to listen.
 const paths=[
  [[[-41.746,4.093],[-26,4.31],[-13,6.46],[-10,6.967],[2.09,6.68],[25,6.171],[32.783,7.473],[37.681,7.523]],12,1.241,photo,.716],
  [[[51,3.29],[36.42,3.752],[28.6,6.352],[24,6.011],[9,4.872],[-6.781,5.101],[-10.732,3.949],[-14,4.021],[-31,3.09],[-41.58,3.107]],11,1.193,photo,.52],
  [[[1.643,18.166],[.37,13.938],[.581,1.795]],4,1.163,photo,.553],
  [[[.128,1.016],[-.571,7.961],[-17.423,7.844],[-22.028,11.849],[-22.24,14.221],[-17.538,15.962],[-16.991,22.999],[-15.511,47.682],[-16.06,73.203]],10,1.332,photo,.831],
  [[[8.22,57.191],[23.611,56.592],[22.864,47.395],[24.913,23.01],[24.883,14.015],[22.408,2.011]],10,1.47,photo,.673],
  [[[-24.393,-163.67],[-25.6,-121.119],[-25.761,-81.619],[-26.193,-52.41],[-24.18,-4.592],[-21.035,3.912]],20,1.37,photo,.549],
  [[[-18.449,5.428],[-22.711,2.034],[-22.873,-6.183],[-23.277,-64.44],[-22.812,-138.347],[-23.974,-160.443]],18,1.169,photo,.684],
  [[[35.715,2.697],[35.743,-58.541],[35.06,-108],[35.295,-157.89]],16,1.267,photo,.562],
  [[[17.383,-152.236],[17.579,-149.056],[20.993,-146.39],[21.618,-110.265],[21.318,-56.27],[25.729,-53.534],[31.781,-53.154],[33.875,-42.922],[33.689,-4.319]],15,1.372,photo,.611],
  [[[-37,-167.314],[-5,-168.011],[16,-167.762],[44,-168.849]],9,1.213,photo,.636],
  [[[32,-170.566],[4.116,-169.931],[-1.59,-169.284],[-.542,-165.061]],5,1.394,photo,.546],
  [[[4.137,62.371],[22.412,62.91],[26.275,65.174],[25.893,86.885],[26.463,95.773]],6,1.374,photo,.659],
  [[[33.214,77.794],[33.553,69.606],[33.397,62.472],[29.893,62.183],[26.369,61.557],[23.798,47.813],[23.934,40.312],[28.255,22.995],[27.64,12.432]],8,1.236,photo,.653],
  [[[-11.791,72.305],[2.681,72.711],[19.643,74.394],[24.541,79.537]],4,1.089,photo,.574],
  [[[-11.743,65.745],[-12.866,55.266],[-12.894,37.412],[-12.757,21.823],[-10.324,13.112]],6,1.33,photo,.641]
 ]
 for(const s of [-1,1])for(const d of [42,51,61,98,105,117]){
  const x=s*15.352
  audience.push([x,-d,s>0?-1.571:1.571,photo(d)])
 }
 return {paths,audience}
}
function festivalCrowd(v){
 const {paths,audience}=plazaRoutes()
 return footfall(v,paths,audience,{name:'Shoppers and an afternoon audience',range:83,seed:37463,locals:true})
}
export function cases(V){
 const {S,art}=V,f=S.ground(X,-D)
 f.block(0,.082,0,5.204,.019,2.419,0x892d32,4)
 for(const k of [-1,1]){
  f.block(2.47*k,.102,0,.115,.006,2.235,0xe2b66c)
  f.block(0,.102,k*1.052,5.02,.008,.086,0xe2b66c)
  f.block(2.73*k,.026,-.519,.441,.672,.488,0x2b2b29)
  for(const [y,r]of [[.271,.176],[.555,.068]]){
   f.beam([2.73*k,y,-.284],[2.73*k,y,-.233],r,0x75716b,12)
   f.block(2.73*k,y-.079,-.273,r*.746,.139,.014,0x1b1b1b)
  }
  S.post(X+2.73*k,-D-.519,.221)
 }
 f.block(0,.081,-1.616,1.75,.103,.608,0x342421)
 f.block(0,.161,-1.616,1.684,.041,.537,0x802923)
 f.block(0,.102,-1.371,1.734,.452,.091,0x2b1f1b)
 const q=S.ground(X,-D,-1,0)
 type(art,'LONG WHARF  •  LIVE','#fff2c6','bold 41px Georgia',331,51)(q,0,.304,1.426,1.54,.184)
 type(art,'REQUEST A TUNE','#fedd95','bold',301,43)(q,0,.171,1.426,1.231,.116)
 for(let i=0;i<19;i++){
  const a=sin(i*61)*.694,z=-1.666+cos(i*4.114)*.132
  f.block(a,.198+i*.001,z,.135,.004,.062,0x829065)
  f.block(a,.201+i*.001,z,.06,.005,.042,0xadb691)
 }
 for(const row of group)S.post(row[2],-row[3],.297)
}
export function buskers(scene,g,audio,sound,listen,toast){
 const plan={...quincy,range:189},at=plan.world(X,D),outdoor=new T.Group()
 outdoor.name='Market shoppers'
 outdoor.position.set(plan.x,plan.y,plan.z);outdoor.rotation.y=plan.yaw
 outdoor.visible=false;scene.add(outdoor)
 let now=0,off=true,live,festival
 const v={g,plan,group:outdoor,audio,sound,get current(){return !off},get time(){return now},get pulse(){return performance.now()*.001}}
 const song=band(v,music)
 const artistes=new T.Group()
 artistes.name='Long Wharf · street session'
 outdoor.add(artistes)
 g.activities.push({...plan.world(X,D+2.322),name:'Long Wharf · Street musicians',action:'Request a tune',r:4.957,
  use(){
   if(!audio.enabled)listen()
   song.set(song.index+1)
   toast('Now playing   ·   '+song.song.name)
  }
 })
 function step(x,z,dt,t,inside){
  const pos=plan.local(x,z)
  const near=hypot(pos.a-X,pos.d-D)
  const d=hypot(pos.a,Math.max(pos.d-165,-pos.d-34,0))
  outdoor.visible=d<159
  const active=near<38.405&&!inside
  if(!active&&!off)song.leave()
  off=!active
  if(!outdoor.visible)return false
  now=t
  festival??=festivalCrowd(v)
  festival.step(dt,t,d,pos)
  artistes.visible=near<80
  if(!artistes.visible)return false
  if(!live){
   live=group.map(([kind,seed,a,d,yaw,opt])=>{
    const p=plan.world(a,d),y=g.height(p.x,p.z)-plan.y+.111
    return performer({group:artistes},kind,seed,a,d,yaw,{...opt,standing:true,y,fill:.143})
   })
  }
  const gain=clamp((38-near)/29,0,1)**2*(g.onFoot?.764:.381)
  if(active)song.step(dt,gain)
  const u=active?song.playing:t*4.862
  for(const a of live)a.step(dt,t,u,floor(u/6))
  return active
 }
 return step
}
