import {dice} from '../../architectural.js'
import {ink} from '../../panels.js'
import {finish as M} from '../fitout.js'

const {sin,cos,PI}=Math
const walnut=0x482829,wood=0x8b5532,steel=0xaea6a0,black=0x211d22

function tapBank(f,center){
 const {block,beam}=f
 block(.014,1.069,center,.91,.083,.437,0x686066,M.steel)
 block(.018,1.143,center,.811,.244,.252,steel,M.chrome)
 block(.012,1.334,center,.912,.041,.277,0x6b717c,M.steel)
 for(let i=0;i<7;i++){
  const x=-.353+.118*i,h=1.597+.099*Math.sin(i*13.12)
  beam([x,1.291,center+.1],[x,1.291,center+.198],.022,steel,8)
  block(x,1.214,center+.17,.035,.098,.043,0x444046,M.chrome)
  block(x,1.306,center+.174,.016,.134,.016,steel,M.chrome)
  const tint=[0xe42f31,0xfceadb,0x24538e,0xb57837,0xe75329,0x225b48,0xc9b176][i]
  f.lathe(x,center+.178,[[.022,1.414],[.031,1.442],[.029,h+.135],[.018,h+.17],[0,h+.17]],tint,7,M.enamel)
  block(x,h+.005,center+.212,.028,.108,.01,0xe3cc98)
 }
}
const names=['서울','PEACH','참','ORIGINAL','진','GRAPE','복숭아','YUZU']
function bottleRows(K){
 const {art}=K,f=K.B.frame(-7.399,-9.88,0,-1),rand=dice(2504)
 const labels=names.map((s,i)=>art.plate('Label '+i,107,73,c=>{
  c.fillStyle=i%3===1?'#693e35':'#e9dbbf';c.fillRect(0,0,107,73)
  ink(c,s,54,39,33,102,i%3===1?'#fff6df':'#144a41')
 }))
 for(const y of [1.14,1.542,1.915]){
  f.block(0,y-.068,.013,13.543,.068,.536,0x5c4935,M.steel)
  f.block(0,y-.031,.292,13.581,.014,.012,0xf0b881,M.lit)
  for(let i=0;i<68;i++){
   if(i%22===0)continue
   const x=i*.197-6.569,r=.032+.022*rand(),h=.199+rand()*.115
   const color=[0x3f8953,0x96621d,0x433332,0xabc2c9,0xb64524,0x276550,0x4277a1][Math.floor(rand()*7)]
   f.lathe(x,.074,[[r,y],[r*1.02,y+h*.644],[r*.395,y+h*.814],[r*.389,y+h*.943],
    [r*.438,y+h*.95,0xb5ab9c],[r*.43,y+h,0xf1d4b4]],color,6,M.enamel)
   labels[Math.floor(rand()*labels.length)](f,x,y+.038,.074+r+.001,r*1.56,h*.31,0xcbb89e,.757)
  }
 }
 for(const x of [-6.692,-4.308,.057,4.326,6.679])f.block(x,1.14,.123,.056,1.152,.216,0x332734,M.steel)
}

function edge(K,x,d,front,r,sweep){
 const f=K.f
 const slice=(theta,h,R)=>[x+sin(theta)*R,h,-d+cos(theta)*R]
 const n=18
 for(let i=0;i<n;i++){
  const a=sweep*i/n,b=sweep*(i+1)/n
  const p=(a,h,r)=>slice(a,h,r).map((v,j)=>j===2&&!front?-2*d-v:v)
  for(const [h,H,R,t,m] of [[.055,.144,r-.039,black,M.enamel],[.12,.971,r-.063,walnut,M.oak],
   [.97,1.05,r,wood,M.oak],[1.05,1.071,r,0x452d28,M.enamel],[.153,.173,r-.028,0x4b8aff,M.bulb]]){
   K.B.poly([p(a,h,R),p(b,h,R),p(b,H,R),p(a,H,R)],t,m)
  }
  K.B.poly([p(a,1.071,r),p(b,1.071,r),p(b,1.071,.421),p(a,1.071,.421)],0x754135,M.oak)
  f.beam(p(a,.258,r+.103),p(b,.258,r+.103),.02,0x997353,6)
 }
}

export function bar(K){
 const {f}=K,{block}=f
 const x=-6.586,d=9.88
 const cf=K.B.frame(x,-d,0,-1)
 const half=5.704,R=1.158,w=2*half
 cf.block(0,.04,.861,w,.932,.458,walnut,M.bead)
 cf.block(0,.091,1.085,w,.112,.068,black)
 cf.block(0,.154,1.122,w,.022,.013,0x4b8aff,M.bulb)
 cf.block(0,.968,.748,w,.103,.82,0x774837,M.oak)
 cf.block(0,.963,1.123,w,.083,.064,0x4d322b,M.enamel)
 cf.block(0,1.071,.623,w,.004,.436,0x704c45,M.enamel)
 cf.block(0,1.077,.523,w,.007,.18,0x48212a,M.griddle)
 cf.beam([-half,.258,R+.103],[half,.258,R+.103],.021,0xa88c65,8)
 for(let j=0;j<14;j++){
  const a=-half+(j+.5)*w/14
  cf.block(a,.16,1.085,.048,.821,.092,0x643829,M.oak)
  cf.block(a,.786,1.145,.027,.043,.029,0xb68e4e,M.chrome)
  cf.beam([a,.258,1.091],[a,.258,1.264],.014,0xbf975e)
 }
 for(const side of [-1,1]){
  edge(K,x,d-side*half,side>0,R,PI*.5)
  const z=-d+side*(half+R*.68)
  block(-7.931,.035,z,2.71,.985,.573,walnut,M.oak)
  block(-7.931,.965,z,2.711,.106,.74,wood,M.oak)
  const p=K.B.frame(x+.491,-d+side*3.367,0,-1)
  tapBank(p,0)
  K.lamp(-6.88,2.106,d+side*3.367,1.228)
  // Small register, neck of the soda gun and pickup screen.
  const pos=side*5.274
  cf.block(pos,1.071,.794,.185,.201,.137,black)
  cf.block(pos,1.162,.828,.466,.29,.088,0x282427,M.enamel)
  cf.block(pos,1.187,.874,.434,.242,.021,0x47707c,M.lit)
 }
 bottleRows(K)
 block(-8.176,.023,-d,.825,2.492,13.816,0x352021,M.oak)
 block(-7.459,.012,-d,.691,1.098,13.832,0x494246,M.steel)
 block(-7.417,1.084,-d,.781,.079,13.881,0x8e8376,M.steel)
 K.shadow(-6.277,d,2.01,13.777,.849,.749)
}
