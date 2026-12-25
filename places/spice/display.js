import * as T from 'three'
import {dice} from '../../architectural.js'
import {ink,rect} from '../../panels.js'
import {wok} from './wok.js'
import {morsels} from './cookware.js'
import {vegetables,proteins} from './menu.js'

// The route, cameras, pan rims, food meshes and both hands use the same
// coordinates. Positive d is down the restaurant, local z is negative d.
export const station={x:-1.431,d:5.094,y:1.035}
export const weighAt={x:-1.432,d:6.473,y:1.138}
export const wells=new Map()
for(const [s,menu] of [[-1,vegetables],[1,proteins]]){
 for(const [i,[key,name,zh]]of menu.entries()){
  const depth=i%3,t=Math.floor(i/3)
  const x=station.x+(depth-1)*.207,d=station.d+s*(.319+.145*t)
  wells.set(key,{key,name,zh,s,x,d,w:.205,l:.144})
 }
}
const bulk=['cabbage','bok','shrimp','lotus','beef','fishcake','quail','ear','crab','celtuce']
 .map((key,i)=>({key,x:-1.404+(i%2-.5)*.306,d:6.884+.191*Math.floor(i/2),w:.301,l:.188}))
const greens=[0xd4c78b,0x4e842e,0xc49c5b,0xc3c279,0xd5b780,0xc8a96f,0xb6804e,0x3e2115,0xc99547,0xbcaf88,0xc4a476,0x263f21,0xc2aa6e,0xe5d3a1,0x559c50]
const reds=[0x9a3838,0xac5244,0xdd8669,0xe7d9b2,0xab7748,0xc26644,0xac542e,0xc26454,0x982d19,0xedcf95,0xdf9e76,0xe6caab,0xd6a68a,0x70362b,0x966c49,0xc8a77a,0xae5826,0x572923]
const pans=[...wells.values(),...bulk]
const colors=new Map([...wells.keys()].map((k,i)=>[k,[...greens,...reds][i]]))

export function serviceRail(K){
 const {f,B,G,art}=K,face=B.frame(-3.239,0,0,-1),window=G.frame(-3.239,0,0,-1)
 // Open working space between the till and the covered refill pans.
 const steel=0xc6c5bc,black=0x272325
 f.block(-1.41,.926,-5.977,.79,.028,3.638,steel,3)
 f.block(-1.424,.953,-5.977,.746,.045,3.638,0x747372,15)
 f.block(-1.425,1.392,-7.275,.686,.034,1.018,steel,15)
 face.block(7.275,1.379,1.993,1.018,.011,.051,0xffefd1,9)
 for(const d of [6.772,7.781]){
  face.beam([d,.916,2.237],[d,1.398,2.13],.016,steel,8)
  face.block(d,.931,1.496,.029,.49,.024,steel,3)
 }
 const p=window.p
 G.poly([p(6.772,.952,2.214),p(7.781,.952,2.214),p(7.781,1.398,2.114),p(6.772,1.398,2.114)],0xc8e1e9)
 for(const {x,d,w,l,key,zh,s} of pans){
  f.block(x,.992,-d,w,.016,l,0x534a40,15)
  f.block(x,1.007,-d,w-.012,.01,l-.012,colors.get(key),4,.65)
  for(const j of [-1,1]){
   f.block(x,.997,-d+j*(l/2-.004),w,.039,.008,steel,3)
   f.block(x+j*(w/2-.004),.997,-d,.008,.039,l,steel,3)
   f.block(x,1.036,-d+j*(l/2-.004),w,.003,.007,0xe0ddd5,3)
  }
  if(zh){
   const label=art.plate('Market · '+key,101,29,c=>{
    rect(c,0,0,101,29,'#fff5dc')
    rect(c,0,0,6,29,s<0?'#24613c':'#ab3723')
    ink(c,zh,53,14,22,86,'#231918','bold 22px sans-serif')
   })
   const l=d-.062,r=d+.062
   label.face([[x+.105,1.043,-l],[x+.105,1.043,-r],[x+.077,1.057,-r],[x+.077,1.057,-l]])
  }
 }
 // Two separate work surfaces. The bowl rests on the bamboo pad
 // until the last scoop. The digital scale stays clear until then.
 const {x,d}=weighAt
 f.block(station.x,.998,-station.d,.696,.029,.478,0x814926,1)
 f.block(station.x,1.027,-station.d,.691,.008,.474,0xdfad70,1)
 for(const s of [-1,1])f.block(station.x,1.035,-station.d+s*.215,.691,.001,.007,0x8c5429,1)
 f.block(x,.998,-d,.552,.012,.478,black,15)
 f.block(x,1.01,-d,.544,.014,.472,0xbebdb4,15)
 f.block(x,1.024,-d,.522,.071,.457,0x373731,15)
 f.block(x,1.095,-d,.495,.026,.433,black,15)
 f.block(x,1.121,-d,.449,.017,.448,steel,3)
 for(const s of [-1,1]){
  f.block(x+.308,.947,-d+s*.19,.143,.047,.027,black)
  f.block(-1.044,.957,-d+s*.173,.021,.043,.027,s>0?0xbb3722:0x387358,16)
 }
 f.block(-1.081,.935,-d,.17,.067,.427,black,15)
 f.block(-1.069,1.002,-d,.129,.032,.43,0xddd4ba,15)
 f.block(-1.062,1.034,-d,.116,.004,.396,black,3)
 f.block(-1.062,1.038,-d,.101,.001,.364,0x92aa6d,8)
 art.plate('Scale · brand',193,33,c=>ink(c,'5 SPICES    /    麻辣香锅',96,17,22,184,'#ffebaa','bold 20px sans-serif'))(face,d,.951,2.244,.279,.037)
 for(const [j,w,txt,col] of [[0,.7,'蔬菜    VEGETABLES','#26543c'],[1,.849,'荤菜    PROTEINS','#8c261b']]){
  const D=station.d+(j?.682:-.608)
  f.block(-1.064,.932,-D,.062,.065,w,steel,15)
  art.plate('Rail '+j,342,36,c=>{
   rect(c,0,0,342,36,col)
   ink(c,txt,171,18,26,307,'#fff7da','bold 25px sans-serif')
  })(face,D,.933,2.208,w-.009,.06)
 }
}

// Each ingredient has one mesh, including the reserve pans at the pass.
export function casework(v){
 const rack=new T.Group(),rand=dice(24367),o=new T.Object3D()
 rack.name='Dry pot counter · 33 choices and ten refill pans'
 let index=0
 for(const key of wells.keys()){
  const tray=morsels('Ingredient pan',B=>wok(B,81+index++*73,true)(key,0,0,0))
  const trays=pans.filter(q=>q.key===key)
  const m=new T.InstancedMesh(tray.geometry,tray.material,16+(trays.length-1)*46)
  m.name='Pan · '+key
  m.castShadow=false
  let n=0
  for(const {x,d,w,l,zh} of trays){
   const rows=zh?3:6,cols=zh?4:6
   for(let j=0;j<(zh?16:46);j++){
    const u=j<rows*cols?((j%cols+.5+rand()*.46-.23)/cols-.5)*1.8:rand()*1.18-.59
    const a=j<rows*cols?((Math.floor(j/cols)+.5+rand()*.46-.23)/rows-.5)*1.73:rand()*1.13-.58
    const h=1.037-.014*(u*u+a*a)+rand()*.011+(j>=rows*cols?.015:0)
    o.position.set(x+u*(w-.034)*.5,h,-d+a*(l-.017)*.5)
    o.rotation.set(rand()-.51,rand()*6.28,rand()*1.07-.51)
    o.scale.setScalar(1.08+.481*rand())
    o.updateMatrix();m.setMatrixAt(n++,o.matrix)
   }
  }
  rack.add(m)
 }
 v.group.add(rack)
 return d=>rack.visible=v.current||d<12
}
