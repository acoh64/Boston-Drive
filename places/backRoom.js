import {fitout,finish as M} from './fitout.js'
import {screens} from './sports.js'
import {redLight,service,shortOrder} from './quick.js'
import {flatDoor,canLight,pint,seat,pedestal,cooler,shakers,terminal,redExit,taps,benchSeat} from './diner.js'
import {mark,type,counterArt} from './redSign.js'
import {actionBar,focus} from './actions.js'
import {patron} from './patrons.js'
import {footfall} from './footfall.js'
const {PI}=Math
const gray=0xbcbabb,red=0xbc2c1d,black=0x222224,white=0xf1eddf
const top=3.712
function takeout(K){
 const {B,f,g,lamp,shadow,art}=K
 f.block(16,-.203,-3.632,20.093,.203,6.983,0xbdb4a8,M.tile)
 f.block(16,top,-3.631,20.171,.275,7.075,0x343134,M.tin)
 for(const x of [5.948,25.753])f.block(x,0,-3.672,.179,top,6.891,0xecddc0,M.bead)
 f.block(15.769,0,-7.097,19.969,top,.194,0x965741,M.brick)
 g.panel(15.774,0,-.201,19.869,3.741,0x61888b)
 const inward=B.frame(0,0,-1,0)
 for(let i=1;i<6;i++)f.block(i*5.275,0,-.713,1.342,3.735,.314,0xb0654d,M.brick)
 redExit(inward,art,-6.577,2.426,.381)
 f.block(6.823,0,-.851,1.621,.009,1.364,black,M.felt)
 for(let j=0;j<2;j++){
  const x=j?13.131:8.814,w=j?3.876:2.14
  f.block(x,1.061,-.55,w,.061,.589,white,M.marble)
  f.block(x,1.015,-.803,w+.019,.064,.073,gray,M.chrome)
  for(let i=0;i<(j?4:2);i++){
   const a=x+(i-(j?1.5:.5))*.913
   f.block(a,0,-.488,.059,1.061,.072,black)
   seat(inward,-a,1.276,{white:true,high:true})
   shadow(a,1.243,.48,.47)
  }
  for(const a of [-.292,.292]){
   redLight(f,x+w*a,-.812,2.069,top)
   lamp(x+w*a,2.064,.815,.46)
  }
  shakers(f,x-.019,-.482,1.128)
  shadow(x,.625,w,.568)
 }
 flatDoor(f,7.312,-6.853,1.123,0x727071)
 f.block(7.623,.016,-5.191,2.783,.907,.741,0x8c3928,M.bead)
 f.block(7.635,.919,-5.164,2.872,.069,.803,gray,M.steel)
 shakers(f,7.023,-5.074,.99)
 cooler(f,8.523,-5.166,.982,2.158)
 const left=B.frame(6.06,0,0,-1)
 counterArt(art)(left,2.957,1.072,.038,.927,1.462)
 mark(art)(left,4.625,1.725,.03,2.12)
 service(K,12.717,4.687,6.185,3.36)
 for(const x of [9.441,15.982])f.block(x,0,-5.619,.378,3.732,2.643,red,M.bead)
 for(let x=7;x<25;x+=2.917){
  f.block(x,3.483,-3.694,.119,.244,6.717,0x56443c,M.steel)
  canLight(f,x,3.462,-2.998,.083)
  lamp(x,3.439,2.979,.769)
 }
 for(const z of [-2.255,-3.996]){
  f.beam([6.06,3.373,z],[25.677,3.373,z],.061,red,9)
 }
}
function bar(v,K){
 const {f,B,art,lamp,shadow}=K
 const b=B.frame(0,0,1,0,.168)
 f.block(21.311,0,-3.657,8.964,.168,6.919,0xc49467,M.plank)
 f.block(16.842,.129,-3.788,.266,.041,6.717,gray,M.chrome)
 f.block(16.801,.137,-3.77,.046,.036,6.716,0xe5a83b)
 f.block(16.201,0,-.859,1.276,3.704,.149,0xe7d6c3,M.bead)
 f.block(16.629,0,-1.305,.109,1.154,.788,0x583a2e,M.oak)
 f.beam([16.613,1.161,-1.711],[16.613,1.16,-.83],.029,gray)
 // Raised second room with a narrow bar, window tables and a bank of TVs.
 for(const x of [17.416,19.734,22.511]){
  benchSeat(b,x,-.854,1.586,0x943327,0x94362d)
  pedestal(b,x,-1.577,1.107,.754)
  shakers(b,x+.309,-1.404)
  shadow(x,1.141,1.625,1.463,.461)
  redLight(b,x,-1.591,2.017,top-.168)
  lamp(x,2.185,1.596,.528)
 }
 b.block(21.307,0,-5.566,8.797,3.56,.208,0xc2a78f,M.brick)
 flatDoor(b,17.794,-5.376,1.01,0x753126)
 b.block(22.174,0,-4.773,6.623,.956,.64,0xba6731,M.bead)
 b.block(22.162,.906,-4.649,6.788,.121,.913,0x88452b,M.oak)
 b.block(22.197,1.061,-5.37,6.78,.156,.072,0xd2c8bc,M.chrome)
 taps(b,21.081,-4.878,1.033,7)
 terminal(b,24.704,1.037,-4.766)
 for(let j=0;j<6;j++){
  const x=19.662+j*.916
  seat(b,x,-3.891,{high:true,color:0x8c201a})
  if(j%2)pint(b,x,1.036,-4.568)
  shadow(x,3.922,.511,.51)
 }
 const frames=[]
 for(let j=0;j<3;j++){
  const x=19.955+j*2.107
  b.block(x,1.92,-5.299,1.938,1.115,.169,black)
  b.block(x,1.564,-5.271,1.963,.061,.337,0x794833,M.oak)
  for(let k=0;k<13;k++){
   const a=x+(k-6)*.144
   b.lathe(a,-5.276,[[.046,1.626],[.042,1.778],[.022,1.818],[.018,1.899],[0,1.899]],k%3?0x23412e:0x7e4328,6,M.enamel)
   b.lathe(a,-5.276,[[.045,1.672],[.045,1.742]],[red,white,0x643b28][k%3],6)
  }
  lamp(x,2.411,4.79,.783)
  const p=(a,h)=>b.p(x+a,h,-5.192)
  frames.push([p(-.92,1.967),p(.92,1.967),p(.92,2.992),p(-.92,2.992)])
 }
 const end=B.frame(25.657,0,0,1)
 mark(art)(end,-3.212,1.793,.025,2.323)
 type(art,'BACK BAY STATION','#813329','900',337,63)(end,-3.197,1.248,.029,2.18,.431)
 return screens(v,frames)
}
export function backRoom(v){
 const K=fitout(v.group,[5.989,25.671,.185,7.101,top],{windows:[1.061,.023,0,.026],grid:.324,probe:[13.145,1.455,-2.419]})
 takeout(K)
 const tv=bar(v,K)
 const m=footfall(v,[
  [[[-19.48,-5.23],[-19.3,1.436],[-20.839,3.486],[-26.031,3.562],[-36.251,4.223],[-49.61,4.119]],7,1.383,i=>i===1?'runner':null,.941],
  [[[-48.104,4.941],[-37.079,4.936],[-34.76,3.195],[-29.718,2.815],[-23.26,2.746],[-21.948,1.125],[-21.84,-5.15]],6,1.239,null,.652],
  [[[-16.454,-5.16],[-16.555,.698],[-13.363,3.426],[-9.546,3.003],[-5.211,3.353],[1.792,3.548],[6.363,1.56],[6.541,-.129]],5,1.588,i=>i===2?'tourist':null,.583],
  [[[15.738,4.683],[6.411,4.331],[-3.116,4.246],[-7.867,3.192],[-10.667,2.412],[-12.652,.449],[-12.727,-5.31]],7,1.499,null,.412]
 ],[[-15.103,5.185,3.041],[-16.054,5.293,3.486],[-25.079,-2.691,.136],[-6.682,2.152,-2.465,'tourist'],[-1.233,4.985,3.236]],{
  height(x,z){
   const p=v.plan.world(x,-z)
   return Math.max(z<.145?0:-5,v.g.height(p.x,p.z)+.057-v.plan.y)
  },name:'Dartmouth station · commuters',locals:true
 })
 K.finishUp('Back Bay · counter & bar')
 const cook=patron(v,812,11.513,5.47,PI+.181,{standing:true,style:'tee',cap:black,uniform:'TASTY BURGER',tee:red})
 const guests=[patron(v,429,14.322,5.558,PI-.721,{standing:true,style:'tee',cap:0xf0e9d7,tee:0x242425}),
  patron(v,81,12.717,1.221,PI-.23,{y:.839,cap:0x402842,beard:1,coat:0x42623d,pose:'cup'}),
  patron(v,354,17.189,.844,PI-.272,{y:.712,long:true,coat:0x334573}),
  patron(v,47,22.419,3.915,.459,{y:1.006,pose:'cup',style:'hood',coat:0x633b2c})]
 return {action(id){
  if(id==='order')return shortOrder(v,[11.819,1.021,4.608],[8.251,1.124,.597,PI],[1,0,2])
  if(id==='tv'){v.complete();return tv.watch()}
  return actionBar(v,[['Get a burger',()=>v.play(v.plan.menu[0])],['Back to the counter',v.done]],{
   label:'Dartmouth Street',tag:'BACK BAY STATION',detail:'Orange Line  ·  Commuter Rail  ·  Amtrak',
   pose:focus(v,[8.278,1.586,1.269],[7.688,1.676,-3.68],62)})
 },step(dt,t,d){
  m.step(dt,t,d);tv.step(dt,t,d)
  if(d>29)return
  cook.step(dt,t,v.current&&v.task==='order',v.g.dialogue?.active?.startsWith('jules_'))
  for(const p of guests)p.step(dt,t)
 },capture:K.capture,dispose:K.dispose,enter(){v.say('jules_hi')}}
}
