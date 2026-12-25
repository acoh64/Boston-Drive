import * as T from 'three'
import {fitout,finish as M} from './fitout.js'
import {seat,benchSeat,pendant,shakers,rail,redExit,terminal,flatDoor,pedestal,canLight,cooler,pint,taps} from './diner.js'
import {shortOrder,service,redLight} from './quick.js'
import {type,mark,counterArt} from './redSign.js'
import {billiards} from './pool/index.js'
import {actionBar,focus} from './actions.js'
import {screens} from './sports.js'
import {patron} from './patrons.js'

const {PI,cos}=Math
const red=0xc12c2c,white=0xf5ede3,gray=0xcac8c7,black=0x201f22,oak=0xad6937
const wall=11.206,span=20.664,height=3.304
const chalk='#fff6db'
function corner(K){
 const {f,g,B,G,art,shadow,lamp}=K
 const j=B.frame(0,0,-.073907,.997265),w=G.frame(0,0,-.073907,.997265)
 f.block(10.515,-.234,-5.792,20.579,.234,10.811,0xafa393,M.granite)
 f.block(10.427,height,-5.781,20.702,.117,10.871,0xfff8de,M.tin)
 f.block(10.682,0,-wall,20.809,height,.179,0xf4e6cc,M.bead)
 f.block(span,0,-5.79,.151,height,10.895,0xb43f35,M.brick)
 g.panel(10.598,.021,-.398,20.066,3.29,0x5d8798)
 w.panel(-5.76,.01,-.398,10.571,3.305,0x5e758f)
 for(const x of [.425,5.224,10.493,15.71,20.667])f.block(x,0,-.529,.387,height,.289,0x923c31,M.brick)
 for(const d of [.52,6.954,11.21])j.block(-d,0,-.509,.414,height,.259,0xab4c39,M.brick)
 f.block(10.43,2.961,-.517,20.326,.397,.283,black)
 j.block(-5.86,2.944,-.519,10.688,.372,.278,black)
 // The entrance is on the shorter, slightly skewed JFK face.
 const inward=B.frame(0,0,.073907,-.997265)
 redExit(inward,art,4.129,2.595,.61)
 j.block(-4.1,.001,-1.346,2.17,.009,1.679,0x363032,M.felt)
 for(let i=0;i<4;i++){
  const x=2.821+5.145*i
  f.block(x,1.012,-.833,4.793,.059,.63,white,M.marble)
  f.block(x,1.017,-1.14,4.802,.031,.027,gray,M.chrome)
  shadow(x,1.097,4.712,.726,.31)
  for(let m=0;m<5;m++){
   const n=x+(m-2)*.897
   seat(f,n,-1.533,{high:true,white:true})
   shadow(n,1.558,.433,.439,.41)
   if(!(m%2)){
    redLight(f,n,-.913,2.058)
    lamp(n,2.042,.941,.364)
    f.block(n,0,-.821,.087,1.016,.081,gray,M.steel)
   }
  }
  shakers(f,x-.462,-.671,1.072,true,i)
  shakers(f,x+1.331,-.664,1.072,false,i)
 }
 const r=B.frame(0,0,.073907,-.997265)
 for(const [x,d]of [[1.743,2.424],[6.156,1.28]]){
  j.block(-x,1.016,-.834,d,.058,.606,white,M.marble)
  j.block(-x,0,-.783,.063,1.036,.081,gray,M.chrome)
  redLight(j,-x,-.893)
  for(let i=0;i<(d>2?2:1);i++)seat(r,x+(d>2?-.452+.893*i:0),1.432,{white:true,high:true})
 }
 // Stairs beside the doors to the downstairs seating & games.
 f.block(3.124,.001,-10.102,3.826,.042,2.026,0x212125)
 rail(f,1.839,-8.997,2.6,-8.997)
 rail(f,4.114,-8.997,5.193,-8.997)
 for(const s of [2.578,4.115]){
  f.beam([s,.911,-9.01],[s,.112,-10.271],.028,gray)
  f.block(s,0,-9.694,.022,.436,1.334,black)
 }
 f.block(3.297,0,-10.979,3.814,2.395,.257,black)
 f.block(3.287,1.884,-10.839,3.51,.521,.204,red,M.enamel)
 type(art,'↓  BAR    /    POOL  ↓',chalk,'900',466,72)(f,3.278,1.927,-10.732,3.223,.403)
 for(let m=0;m<3;m++){
  const x=2.219+m*1.099
  f.block(x,2.473,-10.943,.89,.579,.072,0x422219)
  mark(art)(f,x,2.592,-10.891,.831)
 }
 for(let j=0;j<2;j++){
  const y=1.447+.176*j
  f.block(3.357,y,-10.839,1.579,.046,.056,0x725040)
 }
 f.block(5.211,0,-9.611,.14,height,3.191,0xe0caa8,M.bead)
 f.block(5.223,0,-7.784,.28,height,.389,red,M.bead)
 counterArt(art)(f,5.213,1.09,-7.514,.761,1.184)
 lamp(3.114,2.604,9.073,.64)
 service(K,8.729,6.525,5.092,height)
 service(K,13.609,6.525,4.655,height)
 f.block(11.153,0,-9.847,11.731,height,2.415,0xeccd99,M.tile)
 for(const a of [5.682,11.276,16.247])f.block(a,0,-8.176,.28,height,.691,0xababab,M.steel)
 for(const x of [5.597,15.509])cooler(f,x,-7.017,.853,2.34)
 f.block(18.414,0,-6.17,4.672,3.315,.608,red,M.bead)
 f.block(18.382,.06,-5.797,4.329,1.305,.161,white,M.bead)
 mark(art)(f,18.349,1.774,-5.797,3.344)
 // A short end bay with the fire door and the condiment rail.
 const r1=B.frame(span,0,0,1)
 flatDoor(r1,-4.602,-.176,.958,0x2b2826)
 for(const x of [17.277,19.404]){
  benchSeat(f,x,-3.664,1.477,0x704833,0x885439)
  shadow(x,3.658,1.557,.629)
  pedestal(f,x,-4.346,1.09,.641)
  shakers(f,x-.356,-4.578)
  shadow(x,4.351,1.09,.747)
 }
 for(const n of [4,7,10,13,16,19]){
  canLight(f,n,height,-3.935,.138)
  lamp(n,3.165,4.351,.692)
  f.block(n,3.141,-5.684,.134,.169,10.383,0xeee7dd)
 }
 f.block(10.434,3.113,-5.33,19.751,.195,.249,gray,M.steel)
}
function tavern(v){
 // The bar sits below the same footprint, including the pool camera and
 // ray intersections. Everything is created only when the guest heads down.
 const shell=new T.Group(),dy=4.011
 shell.position.y=-dy;v.group.add(shell)
 const visit=Object.create(v,{group:{value:shell},plan:{value:{...v.plan,y:v.plan.y-dy}}})
 const K=fitout(shell,[.781,20,.285,11.076,3.226],{probe:[9,1.472,-4.684],windows:[0,0,0,0],warm:0xffdebf,exposure:.93})
 const {f,B,art,lamp,shadow}=K
 f.block(10.406,-.155,-5.573,19.916,.155,11.397,0x9c806b,M.plank)
 f.block(10.351,3.24,-5.575,19.904,.102,11.386,black,M.tin)
 for(const [y,h,col,m]of [[0,1.164,0x633a28,M.bead],[1.129,2.176,0x9e4e37,M.brick],[1.108,.061,0x57331a,M.oak]]){
  for(const z of [-11.081,-.342])f.block(10.5,y,z,19.53,h,.164,col,m)
  for(const x of [.794,20.051])f.block(x,y,-5.709,.154,h,10.821,col,m)
 }
 // The back bar runs parallel to Mount Auburn.
 const c=8.64
 f.block(c,0,-8.619,10.086,1.116,.566,0x5a3629,M.bead)
 f.block(c,1.032,-8.578,10.271,.094,.893,0x904d2d,M.oak)
 f.beam([3.586,.232,-8.121],[13.654,.232,-8.121],.029,0xcc9a3f)
 f.block(c,0,-10.553,10.144,1.029,.757,0x432520,M.oak)
 f.block(c,.985,-10.516,10.181,.063,.759,0xa96842,M.oak)
 f.block(c,1.324,-10.677,10.251,.053,.479,0x865334,M.oak)
 shadow(c,8.496,10.294,1.174)
 taps(f,8.698,-8.736,1.13,8);terminal(f,12.897,1.129,-8.524)
 for(let j=0;j<62;j++){
  const x=3.796+.157*j,y=1.372,h=.257+.085*cos(7*j)
  f.lathe(x,-10.583,[[.046,y],[.043,y+h*.66],[.021,y+h*.78],[.018,y+h],[0,y+h]],j%3?0x643819:0x26482e,7,M.enamel)
  f.lathe(x,-10.583,[[.044,y+.041],[.044,y+.154]],[red,0xd19845,white,0x2e393d][j%4],7)
 }
 const frames=[]
 for(let i=0;i<4;i++){
  const x=4.766+i*2.553
  f.block(x,1.803,-10.806,1.873,1.075,.169,black)
  frames.push([[x-.891,1.851,-10.706],[x+.891,1.851,-10.706],[x+.891,2.852,-10.706],[x-.891,2.852,-10.706]])
 }
 for(let j=0;j<11;j++){
  const x=4.122+j*.897
  seat(f,x,-7.69,{high:true,color:0x722126})
  shadow(x,7.777,.582,.582)
  if(j%2===0){
   pendant(f,x,-8.392,2.247,3.24,true)
   lamp(x,2.211,8.369,.701)
   pint(f,x+.143,1.129,-8.414)
  }
 }
 mark(art)(f,16.377,1.498,-10.932,3.642)
 for(const n of [2.244,16.982]){
  for(const d of [2.441,5.921,9.251]){
   for(const s of [-1,1]){
    const other=B.frame(n,-d,s,0)
    benchSeat(other,0,.726,1.741,0x783023,0x8a3932)
   }
   pedestal(f,n,-d,1.468,.752)
   shakers(f,n+.496,-d)
   redLight(f,n,-d,2.13)
   lamp(n,2.062,d,.853);shadow(n,d,1.866,2.258,.583)
  }
 }
 for(const x of [4.711,12.056,14.76]){
  f.block(x,0,-5.948,.253,3.255,.301,0x761f23,M.steel)
  f.block(x,3.009,-5.717,.332,.243,10.633,black)
 }
 const cx=8.55,d=4.229
 for(const x of [7.878,9.215]){
  f.beam([x,2.883,-d],[x,3.237,-d],.007,black)
  lamp(x,2.816,d,1.668)
 }
 f.block(cx,2.794,-d,1.715,.135,.38,0x0e524a,M.enamel)
 f.block(cx,2.789,-d,1.641,.012,.301,white,M.bulb)
 type(art,'T A S T Y    B U R G E R',chalk,'bold',482,53)(f,cx,2.809,-d+.192,1.349,.105)
 for(const x of [3,5.986,10.906,14.343,18.641])lamp(x,3.08,5.411,.338)
 const game=billiards(visit,K,cx,d),tv=screens(visit,frames)
 const people=[patron(visit,94,7.104,9.53,PI,{standing:true,style:'tee',tee:black,uniform:'TASTY BURGER'}),
  patron(visit,86,5.899,7.696,-.109,{y:.821,style:'hood',coat:0x71302e}),
  patron(visit,779,11.314,7.711,.48,{y:.821,long:true,coat:0x1c302e})]
 K.finishUp('Harvard · below JFK')
 shell.updateMatrixWorld(true)
 return {open(){
  shell.visible=true
  const at=game.open()
  return {...at,close(){at.close();shell.visible=false}}
 },capture(renderer){if(shell.visible)K.capture(renderer)},step(dt,t,dist){
  game.step(dt)
  if(shell.visible){
   tv.step(dt,t,dist)
   people.forEach(p=>p.step(dt,t))
  }
 },dispose:K.dispose}
}
export function jfkRoom(v){
 const K=fitout(v.group,[.56,span,.4,wall,height],{windows:[.937,.041,0,.703],sheet:1024,probe:[8.159,1.558,-3.673]})
 corner(K)
 K.finishUp('The Garage · JFK takeout room')
 let cellar
 const cashier=patron(v,433,8.509,7.347,PI+.079,{standing:true,style:'tee',uniform:'TASTY BURGER',long:true,bun:true,cap:0x711e1c,tee:black})
 const people=[
  patron(v,441,12.214,7.441,-1.505,{standing:true,style:'tee',cap:0xf3e2ca,tee:0x363536}),
  patron(v,35,2.811,1.53,PI-.17,{y:.831,coat:0x762431,style:'hood',cap:0x15263a,pose:'cup'}),
  patron(v,127,12.21,1.539,PI+.21,{y:.834,coat:0x676038,long:true}),
  patron(v,327,16.732,1.516,PI-.21,{y:.832,coat:0x373743,pose:'phone'})]
 const spot=[9.757,1.074,.856,PI]
 return {action(id){
  if(id==='pool')return (cellar??=tavern(v)).open()
  if(id==='order')return shortOrder(v,[8.123,1.021,6.417],spot)
  return actionBar(v,[['Order here',()=>v.play(v.plan.menu[0])],['Head downstairs',()=>v.walk('pool')]],{
   label:'Corner seat',tag:'HARVARD SQUARE',detail:'Mount Auburn & JFK',
   pose:focus(v,[9.757,1.561,1.511],[8.016,1.279,-1.735],64)})
 },enter(){v.say('jules_hi')},step(dt,t,d){
  cellar?.step(dt,t,d)
  if(d>25)return
  cashier.step(dt,t,v.current&&v.task==='order',v.g.dialogue?.active?.startsWith('jules_'))
  for(const p of people)p.step(dt,t)
 },capture(renderer){K.capture(renderer);cellar?.capture(renderer)},dispose(){K.dispose();cellar?.dispose()}}
}
