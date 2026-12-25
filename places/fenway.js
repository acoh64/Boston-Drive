import * as T from 'three'
import {plate,sellout,views} from './diamond.js'
import {actionBar,focus} from './actions.js'
import {fitout,finish as M} from './fitout.js'
import {type,mark} from './redSign.js'
import {ink,rect} from '../panels.js'
import {shortOrder,board} from './quick.js'
import {footfall} from './footfall.js'
import {patron} from './patrons.js'
import {clamp} from '../roads.js'
import {battingPractice} from './derby.js'
const {max,cos,sin,PI,hypot}=Math
const green=0x285d4c,dark=0x142d29,red=0xa72b34,navy=0x132a44,bone=0xf9efd5,brick=0xa9664f
const white='#fff6da'
function treasure(K,x,d){
 const {f,B,art}=K
 // Polygonal ticket offices by the eleven street gates. Show a game
 // ball, cap and mitt through each pane.
 f.lathe(x,-d,[[1.205,0],[1.138,.739,brick,M.brick],[1.18,.76],[1.166,.893],[1.042,.921],[1.048,2.03,0x413c34],[1.17,2.03],[1.17,2.481,green],[1.32,2.511],[1.29,2.641],[1.038,2.753],[0,2.753]],0xb8a686,8)
 for(let j=0;j<8;j++){
  const a=j*PI/4+.392699
  const F=B.frame(x+1.017*sin(a),-d+1.017*cos(a),cos(a),-sin(a))
  const G=K.G.frame(x+1.017*sin(a),-d+1.017*cos(a),cos(a),-sin(a))
  F.block(0,.919,.048,.746,.997,.072,0x24372e,M.enamel)
  F.block(0,1.901,.117,.802,.051,.168,0xffebac,M.bulb)
  F.block(.435,.869,.097,.071,1.22,.21,green)
  F.block(0,.943,.174,.755,.051,.247,bone,M.enamel)
  G.panel(0,.924,.294,.827,1.109,0xb2cfc6)
  F.block(0,.804,.217,.856,.159,.191,0x665a44,M.chrome)
  if(j%2){
   F.lathe(0,.161,[[.144,.988],[.159,1.081],[.113,1.154],[.046,1.204],[0,1.216]],navy,14)
   F.block(0,1.016,.311,.245,.021,.136,navy,M.felt)
   type(art,'B','#c03136','bold 47px Georgia',69,62)(F,0,1.04,.33,.104,.115)
  }else{
   F.lathe(0,.161,[[.089,.993],[.077,1.066],[.053,1.079]],0xc1984e,8)
   const rings=Array.from({length:11},(_,n)=>[.091*sin(PI*n/10),1.141-.091*cos(PI*n/10)])
   F.lathe(0,.173,rings,bone,14)
   for(const k of [-1,1])for(let i=0;i<7;i++){
    const u=.004*i*i-.023*i+.055
    F.block(k*u,1.076+.019*i,.243,.014,.005,.011,red)
   }
  }
  type(art,['HOME','1903','1912','1918','2004','2007','2013','2018'][j],white,'900 34px Georgia',128,47)(F,0,2.146,.077,.578,.225)
 }
 K.shadow(x,d,2.333,2.354,.679,.399)
}
function gates(v){
 const K=fitout(v.group,[-22.31,10.94,0,17.11,4.341],{windows:[.78,0,0,0],warm:0xffefdb,sheet:1024,res:128,probe:[.56,1.753,-6.141]})
 const {f,art,B}=K
 f.block(-3.83,-.348,-8.49,34.94,.349,17.039,0x978776,M.granite)
 f.block(-3.83,4.597,-8.79,34.94,.33,16.389,0x797b70,M.paint)
 for(let x=-21.2;x<10;x+=2.713)f.block(x,4.235,-9.016,.265,.362,16.261,0x606962,M.granite)
 for(const x of [-8.5,-1.337,5.832]){
  f.block(x,0,-9.682,.689,4.317,.691,0xb9aea1,M.granite)
  f.block(x,.154,-9.682,.756,1.476,.756,0x235343,M.bead)
  for(let j=0;j<2;j++)f.block(x,1.632+j*.082,-9.682,.76,.071,.761,j?red:bone)
  type(art,x<0?'A':'B',white,'900 57px Georgia',104,96,'#15333f')(f,x,2.265,-9.324,.644,.616)
  K.shadow(x,9.682,.776,.78,.36,.316)
 }
 for(const d of [3.39,8.307,12.687]){
  f.block(-3.83,4.045,-d,34.84,.237,.211,0x254638)
  for(let j=0;j<3;j++)f.beam([-21.1,4.263,-d-.289*j],[11,4.263,-d-.289*j],.089,j===1?0x813428:green,6)
  for(let x=-15.331;x<10;x+=4.83){
   f.block(x,3.893,-d,1.71,.118,.293,0x636154,M.steel)
   f.block(x,3.837,-d,1.523,.057,.204,0xfff0cc,M.bulb)
   K.lamp(x,3.702,d,1.423)
  }
 }
 f.block(-3.683,-.051,-16.84,34.821,4.724,.311,brick,M.brick)
 for(const x of [-17.002,10.803])f.block(x,-.051,-8.62,.305,4.864,16.671,brick,M.brick)
 for(const x of [-2.619,8.868,-14.116]){
  f.block(x,0,-1.094,1.06,3.623,.539,brick,M.brick)
  f.block(x,2.24,-1.14,.639,.128,.735,bone,M.lit)
 }
 f.block(-3.96,3.191,-.831,31.145,1.699,.377,brick,M.brick)
 for(const x of [-10.563,-4.026,3.922])treasure(K,x,5.447)
 for(const [x,w,t,L] of [[-15.699,2.519,'GATE E','Lansdowne'],[-7.58,5.29,'3RD BASE DECK','Tasty Burger'],[3.879,4.822,'BIG CONCOURSE','Tasty Burger']]){
  f.block(x,0,-14.947,w,4.547,3.371,brick,M.brick)
  f.block(x,.384,-13.227,w-.432,2.394,.171,dark)
  for(let j=0;j<6;j++)f.block(x,.637+j*.331,-13.125,w-.548,.303,.104,0x567368,M.bead)
  f.block(x,.974,-13.037,w-.176,.127,.625,bone,M.granite)
  type(art,t,white,'900',335,72,'#123c38')(f,x,2.761,-13.064,w-.062,.895)
  if(L==='Tasty Burger')mark(art)(f,x,1.517,-13,2.546)
  for(const a of [-1,1])f.block(x+a*(w/2-.325),.074,-13.166,.19,2.731,.42,green)
 }
 for(const [x,t]of [[-12.324,'GRANDSTAND'],[.053,'FIELD BOX']]){
  f.block(x,3.075,-13.456,3.833,1.315,.323,green,M.paint)
  f.block(x,2.814,-13.321,3.416,.562,.142,navy)
  type(art,'↑   '+t,white,'900',362,61,'#112a42')(f,x,2.826,-13.244,3.304,.538)
  for(let j=0;j<9;j++)f.block(x,0,-14.581-j*.25,3.312,.162*(j+1),.278,0xa89b85,M.granite)
  f.block(x,1.375,-16.5,3.312,2.81,.123,0x9caab3,M.lit)
  for(const c of [-1,1])f.beam([x+c*1.023,.901,-14.4],[x+c*1.024,2.35,-16.481],.045,green,7)
 }
 const board=art.plate('Concourse wayfinding',538,113,(c,w,h)=>{
  rect(c,0,0,w,h,'#102843')
  ink(c,'←  GREEN MONSTER      •      FIRST BASE  →',w/2,34,24,511,white,'900')
  ink(c,'FIELD BOX  ↑  BATTING PRACTICE',w/2,76,25,508,'#ffd273','900')
 })
 board(f,-.859,2.817,-6.413,4.277,.895)
 for(const x of [-2.75,1.024])f.block(x,3.714,-6.42,.034,.88,.034,dark)
 K.finishUp('Gate A · original octagonal ticket offices and open concrete framing')
 return K
}

// Concession service takes place at each stand. The quick routes from
// Gate A skip the long stairs and the narrow concourse behind right field.
function concession(v,deck){
 const x=deck?-1922.418:-1730.339,z=deck?813.624:823.729,y=deck?21.669:7.734
 const yaw=deck?PI*.46:-.328
 const group=new T.Group(),p=v.plan.local(x,z)
 group.position.set(p.a,y-v.plan.y,-p.d);group.rotation.y=yaw-v.plan.yaw;v.group.add(group)
 const plan={x,z,y,yaw,address:deck?'3rd Base Deck':'Big Concourse',boston:true,
  name:'Tasty Burger',district:'Fenway Park',menu:v.plan.menu,
  world:(a,d)=>({x:x+a*cos(yaw)-d*sin(yaw),z:z-a*sin(yaw)-d*cos(yaw)}),
  local:(X,Z)=>({a:(X-x)*cos(yaw)-(Z-z)*sin(yaw),d:-(X-x)*sin(yaw)-(Z-z)*cos(yaw)})}
 const K=fitout(group,[-5.81,5.81,-6,3.161,3.983],{windows:[deck?.961:.297,.468,0,.6],res:128,sheet:1024})
 const {f,art}=K
 f.block(0,-.213,1.221,11.616,.217,8.611,0x988d7f,M.granite)
 f.block(0,0,-2.173,10.94,3.626,.274,brick,M.brick)
 f.block(0,3.341,-.696,11.357,.271,3.359,green)
 f.block(0,.258,-1.881,7.742,1.905,.427,0xa49e95,M.steel)
 f.block(0,1.004,-1.498,7.852,.166,.633,0x3c3933,M.chrome)
 if(!deck)f.block(0,3.62,1.88,11.957,.296,8.726,dark)
 for(let a=-4;a<=4;a+=2){
  f.block(a,.416,-1.321,.936,.63,.179,0x413e39,M.steel)
  f.block(a,3.266,-.174,1.27,.082,.212,bone,M.bulb)
  K.lamp(a,2.875,-.067,1.322)
  for(let j=0;j<3;j++){
   f.lathe(a-.251+.173*j,-1.313,[[.077,1.126],[.066,1.431],[.037,1.464],[.012,1.548]],j%2?red:0xf9c83e,8)
  }
  if(a)f.block(a,.009,.311,.104,3.345,.133,green,M.enamel)
 }
 f.block(0,.002,.22,9.818,.937,.643,red,M.bead)
 f.block(0,.938,.23,9.957,.093,.787,0xc8c6b9,M.steel)
 f.block(0,.236,.548,9.855,.055,.027,bone)
 f.block(0,2.175,.296,10.153,1.089,.316,red,M.enamel)
 mark(art)(f,0,2.273,.482,2.521)
 for(const k of [-1,1]){
  board(art)(f,2.947*k,2.378,.46,2.978,.608)
  f.block(k*.963,1.031,.153,.133,.212,.192,dark)
  f.block(k*.963,1.23,.153,.456,.329,.144,0x3d3837)
  f.panel(k*.963,1.255,.228,.419,.271,0x567271,M.lit)
  f.block(4.623*k,0,1.758,.245,3.653,.244,green)
  f.block(4.623*k,1.931,1.758,.262,.231,.262,bone)
 }
 K.finishUp(plan.address+' · Tasty Burger')
 const stand=Object.assign(Object.create(v),{plan,group})
 const clerk=patron(stand,deck?48:19,0,.461,PI,{standing:true,style:'tee',cap:red,tee:navy})
 return {K,clerk,run:()=>shortOrder(stand,[0,1.032,-.376],undefined,deck?[3,0,4]:[0,0,0])}
}
function fieldSpace(v){
 const [x,y,z]=plate
 const point=v.plan.local(x,z),group=new T.Group()
 group.position.set(point.a,y-v.plan.y,-point.d)
 group.rotation.y=-v.plan.yaw
 v.group.add(group)
 let live=false
 const stands=new T.Group()
 group.add(stands)
 function seats(){
  if(live)return
  live=true;sellout(stands)
 }
 function cheer(level=0){
  if(stands.userData.cheer)stands.userData.cheer.value=level
 }
 function view(cam,[X,Y,Z],[a,b,d],fov=63){
  cam.position.set(x+X,y+Y,z+Z);cam.lookAt(x+a,y+b,z+d)
  cam.near=.039;cam.fov=max(fov,69/cam.aspect);cam.updateProjectionMatrix()
 }
 return {group,seats,view,cheer}
}
function seatTour(v,field){
 field.seats()
 let i=0,look=0,lift=0,seen=0
 const held=new Set()
 const u=actionBar(v,[],{pose(cam){
  const [x,y,z,X,Y,Z,fov]=views[i]
  const a=Math.atan2(X-x,z-Z)+look,t=Math.atan2(Y-y,hypot(X-x,Z-z))+lift
  field.view(cam,[x,y,z],[x+sin(a)*cos(t),y+sin(t),z-cos(a)*cos(t)],fov)
 },step(dt){
  look+=(held.has('ArrowRight')-held.has('ArrowLeft'))*dt*.879
  lift=clamp(lift+(held.has('ArrowUp')-held.has('ArrowDown'))*dt*.67,-.89,.94)
 },hotkey(code){
  if(!code.startsWith('Arrow'))return false
  held.add(code);return true
 }})
 function show(k){
  i=(k+views.length)%views.length;lift=look=0
  seen|=1<<i
  if(seen===31)v.complete()
  u.setTitle(views[i][7],views[i][8]+'  ·  Arrow keys to look around','Fenway Park    /    '+(1+i)+' of '+views.length)
  u.setButtons([['Next seat',()=>show(i+1)],['Previous',()=>show(i-1)],['Take batting practice',()=>v.play(v.plan.menu[0])]])
 }
 show(0)
 u.release=c=>held.delete(c);u.reset=()=>held.clear()
 return u
}
export function fenRoom(v){
 const K=gates(v),field=fieldSpace(v)
 let third,big
 const crowd=footfall(v,[
  [[[-2,1],[-1.844,-3.213],[-1.89,-7.562],[-10.226,-8.026],[-12.15,-12.155],[-12.146,-15]],6,1.28,'sox'],
  [[[.683,-15],[.441,-10],[2.27,-7.96],[5.963,-7.866],[6.405,-4.371],[3.774,-2.393],[3.5,.786]],5,1.406,'sox'],
  [[[-15.733,-3.018],[-13.74,-7.983],[-2.944,-8.46],[2.24,-8.06],[6.887,-10.19]],5,1.22,'tourist']
 ],[[2.34,-5.33,-1.653,'sox'],[-10.821,-3.347,0,'tourist'],[2.789,-12.413,0,'sox']],{height:()=>.026})
 let roar=0
 return {action(id){
  if(id==='view')return seatTour(v,field)
  if(id==='bat'){field.seats();return battingPractice(v,field)}
  if(id==='third')return (third??=concession(v,true)).run()
  if(id==='big')return (big??=concession(v,false)).run()
  if(id==='history'){
   v.complete()
   return actionBar(v,[['Go to the seats',()=>v.walk('view')],['Walk on',v.done]],{tag:'Gate A   /   Jersey St',
    label:'Opening day, 1912',detail:'Boston beat New York 7–6 in eleven innings. These old ticket booths now hold keepsakes.',
    pose:focus(v,[-1.787,1.434,4.986],[-3.36,1.426,5.494],55)})
  }
 },step(dt,t,d){
  crowd.step(dt,t,d)
  if(!v.current)return
  if(roar<=0&&v.sound.enabled){
   v.sound.rush(544,.682,.051,3.96)
   v.sound.rush(1168,.962,.029,3.22,.153)
   roar=1.34+sin(t)*.527
  }
  roar-=dt
  if(v.task==='third')third?.clerk.step(dt,t)
  if(v.task==='big')big?.clerk.step(dt,t)
 },dispose(){K.dispose();third?.K.dispose();big?.K.dispose()}}
}
export function jerseyRoom(v){
 const worker=patron(v,1817,49.699,-.702,PI,{standing:true,tee:navy,style:'tee',cap:red})
 return {step(dt,t,d){if(d<29)worker.step(dt,t,v.current)},action(){return shortOrder(v,[49.728,1.053,-2.286])}}
}
