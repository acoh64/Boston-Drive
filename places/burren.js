import {floorPlan} from './space.js'
import {fitout,finish as M} from './fitout.js'
import {actionBar,focus} from './actions.js'
import {listen,join} from './shortSet.js'
import {band,frontSet,backSet} from './session.js'
import {performer,stand,drumkit} from './players.js'
import {patron} from './patrons.js'
import {passenger} from '../passengers.js'
import {pint,shakers,flatDoor,redExit,terminal} from './diner.js'
import {backbar,longBar,woodChair,molding,framed,liquor,ceilingFan} from './saloon.js'
import {gigs} from './posters.js'
import {type} from './redSign.js'
import {dice} from '../architectural.js'
import {ink,rect} from '../panels.js'
import {dinner,trivia} from './sessionFood.js'

const {cos,sin,PI,floor,min,max}=Math
const red=0xa64b35,wood=0x5d2b19,trunk=0x3d211a,black=0x1e1b1c,coal=0x302c2a,gold=0xc59443,navy=0x17222e
const outer=[-6.336,6.349,.085,39.982,3.439]

export const burren=floorPlan({
 id:'burren',name:'The Burren',district:'Davis Square',address:'247 Elm St',short:'Elm St',street:'Elm Street',
 x:-3848.57625,z:-4599.28096,yaw:-1.106013,y:7.809,color:'#edbb6f',
 outside:[0,-1.683],exit:[0,.916],start:[0,1.334,-.912,8.926],
 limits:[-5.766,5.756,.671,38.144],
 fixtures:[
  [-6.871,-1.356,.105,4.076,1],[1.271,6.814,.108,3.24,1],[-6.644,-3.629,4.647,15.424,1],
  [2.128,6.92,3.217,15.764,1],[.327,6.898,13.624,15.989,1],[-6.855,-2.389,15.211,18.621,1],
  [-7,-1.773,18.611,25.181],[.644,7,15.653,23.378],
  [.047,6.946,24.165,27.566,1],[-6.956,-3.274,25.852,33.638,1],[-2.228,.537,27.669,33.498,1],
  [1.816,6.72,28.092,33.667,1],[-5.488,5.41,34.871,41]
 ],
 stations:[
  ['session','Irish session',-1.033,3.511,-3.83,1.957,'song'],
  ['drum','Join on drum',-1.461,4.233,-4.281,2.623,'star'],
  ['order','Pub kitchen',1.471,6.332,3.842,6.473,'bag'],
  ['seat','Window seat',.989,2.536,3.263,1.631,'seat'],
  ['trivia','Pub trivia',-2.132,14.834,-3.578,14.522,'trophy'],
  ['back','Backroom set',1.153,31.689,.184,36.457,'mic']
 ],via:[[-.658,17.93],[-.692,23.807],[-2.781,25.661],[-2.69,34.166],[1.238,34.142]],
 threshold(a,d){if(Math.abs(a)<.881&&d<=.364&&d>=-.596)return -.006}
})
const frontViews=[
 [[-1.347,1.397,3.747],[-3.82,1.005,2.076],61],
 [[-3.039,1.447,2.559],[-4.542,1.056,1.823],56],
 [[-4.661,1.447,3.944],[-2.829,1.01,1.735],53],
 [[-2.797,1.478,1.448],[-4.114,1.075,3.353],46]]
const rearViews=[
 [[.589,1.726,32.326],[.073,1.733,36.991],56],
 [[-3.318,1.961,33.781],[.01,1.683,36.594],45],
 [[1.971,1.926,35.188],[.423,1.739,37.074],52],
 [[1.229,1.543,30.053],[-.246,2.067,36.917],51]]
function gallery(f,photo,x,z,w,rows=3,seed=17){
 const rand=dice(seed),n=Math.round(w/.833)
 molding(f,x,z,w,1.132,trunk)
 for(let i=0;i<n;i++){
  const a=x+w*((i+.5)/n-.5)
  for(let j=0;j<rows;j++){
   const width=w/n*(.511+rand()*.374)
   const h=(1.901/rows)*(.637+rand()*.219)
   const lower=1.151+(j+.5)*(1.901/rows)-h*.5
   const tone=[0x1f1c17,0x2a1b13,0x83552d,gold][floor(rand()*4)]
   framed(f,a,lower,z+.022,width,h,photo('music',(seed+floor(rand()*17)+i*7+j*3)%38),tone,j%2?0xe8d1a1:0xd1ac73)
  }
 }
}
function lantern(K,x,y,d,h,tone=0xffdda2,strength=.781){
 const {f}=K,z=-d
 f.beam([x,y,z],[x,h,z],.009,black)
 f.lathe(x,z,[[.049,y-.153],[.094,y-.099,tone,M.bulb],[.09,y-.047,tone,M.lit],[.253,y-.046,0xf6d59f,M.lit],[.26,y-.03,coal],[.234,y+.013,coal],[.106,y+.107,coal],[.031,y+.148,black]],coal,16)
 K.lamp(x,y-.176,d,strength)
}
function strands(f,x,y,z,width,warm=0xffbe65){
 const n=floor(width/.132)
 for(let i=0;i<n;i++){
  const a=x-width*.5+width*i/n,Y=y+.031*cos(i*.45)
  f.beam([a,Y,z],[a+width/n,y+.031*cos((i+1)*.45),z],.006,black,4)
  f.lathe(a,z,[[0,Y-.048],[.023,Y-.031],[.018,Y-.007],[0,Y]],i%5?warm:0xfff1d1,6,M.bulb)
 }
}
function glass(K){
 const {f,B,g,art}=K
 const h=outer[4],w=outer[1]-outer[0]
 f.block(0,2.59,-.069,w,h-2.59,.16,red)
 const back=B.frame(0,-.182,-1,0)
 for(const j of [-1,1]){
  const x=3.086*j
  f.block(x,0,-.068,4.381,.773,.193,trunk,M.bead)
  f.block(x,.747,-.193,4.416,.052,.184,wood,M.oak)
  for(const [a,n]of [[1.197,.647],[4.997,.587],[5.745,1.261]])f.block(a*j,0,-.093,n,2.746,.174,red)
  g.panel(x,.733,-.041,3.331,1.931,0x829797)
  f.block(x,.834,-.093,3.332,.084,.062,trunk)
  f.block(5.222*j,0,-.658,.163,2.673,1.361,trunk)
  f.block(5.733*j,.03,-1.327,1.18,2.749,.194,red)
  f.block(6.167*j,0,-.638,.433,2.837,1.444,trunk)
  f.block(.856*j,0,-.595,.118,2.568,1.276,black)
  for(let k=0;k<=7;k++)f.block(x+(k-3.5)*.462,.792,-.083,.048,1.812,.056,0x6c2a20)
  for(let k=0;k<6;k++)f.block(x,.811+.355*k,-.091,3.269,.044,.048,0x692218)
  strands(back,x,2.674,.084,3.719,j>0?0x9cf2a1:0xffac50)
  for(const a of [-1.231,0,1.237]){
   const u=x+a
   f.beam([u,h,-.31],[u,2.39,-.31],.007,black)
   f.lathe(u,-.31,[[.081,2.24],[.148,2.36],[.168,2.401]],wood,8,M.clay)
   for(let i=0;i<9;i++){
    const A=2.4*i,X=u+cos(A)*.143,Z=-.312+sin(A)*.14
    f.beam([u,2.391,-.31],[X,2.389+.083*cos(3*A),Z],.008,0x698739)
    f.lathe(X,Z,[[0,2.187+.083*sin(A)],[.081,2.337],[.056,2.421],[0,2.445]],i%2?0x527840:0x314f21,6)
   }
  }
 }
 f.block(0,2.459,-.521,1.923,.232,1.195,black)
 redExit(B.frame(0,-1.134,-1,0),art,0,2.453,0)
 f.block(0,.015,-.971,1.421,.021,1.941,coal,M.felt)
 f.block(0,-.063,.24,1.701,.064,.481,0x74706c,M.granite)
}
function hall(K,v){
 const {B,G,f,art}=K,[l,r,F,b,h]=outer,paint=0xb34c35
 const photo=gigs(art)
 f.block(0,-.068,-20,r-l,.069,40,0x90512a,M.plank)
 f.block(0,h,-20,r-l,.147,40,0x252325,M.tin)
 for(const dir of [-1,1]){
  f.block(dir*6.41,-.014,-20,.153,h+.053,40,paint)
  K.shadow(dir*6.287,20,.18,40,.636,.324)
 }
 f.block(0,-.026,-b,r-l,h+.085,.116,red)
 const left=B.frame(l+.034,0,0,-1),right=B.frame(r-.024,0,0,1)
 glass(K)
 gallery(left,photo,9.345,0,16.073,3)
 gallery(right,photo,-2.846,0,2.797,2,288)
 gallery(left,photo,31.939,0,14.031,3,18)
 gallery(right,photo,-33.624,0,10.962,3,947)
 gallery(f,photo,0,-39.892,12.527,3,426)
 gallery(f,photo,-4.337,-18.923,3.662,3,98)
 for(const [x,w,z]of [[-4.228,4.211,-21.577],[3.694,5.323,-19.437]]){
  const a=x<0?18.972:16.378,d=x<0?5.618:7.105
  f.block(x,0,z,w,h,d,red)
  f.block(x,2.601,-a+.253,w,.391,.477,trunk,M.oak)
  f.block(x,0,-a+.034,w,1.059,.093,wood,M.bead)
  if(x<0)flatDoor(f,-5.434,-18.724,1.124,trunk)
  else gallery(f,photo,3.713,-15.859,5.23,2,831)
 }
 f.block(-.453,2.576,-16.045,3.458,h-2.576,.345,trunk,M.bead)
 f.block(-.453,2.576,-23.266,3.458,h-2.576,.311,wood,M.oak)
 for(const j of [-1,1]){
  const t=j<0?-2.087:1.002
  const q=B.frame(t,0,0,j)
  molding(q,-j*20.823,.134,j<0?5.499:6.826,1.151,trunk)
  q.block(-j*20.823,1.147,.057,5.873,2.54,.114,0x9c6543,M.brick)
  strands(q,-j*20.814,2.694,.167,5.89)
  for(let i=0;i<5;i++)framed(q,-j*(18.716+i*1.072),1.408,.124,.893,1.158,photo('street',i+7))
 }
 type(art,'THE   BACKROOM','#ffc762','bold 59px Georgia',391,82,'#251b16')(f,-.448,2.681,-15.842,2.65,.424)
 redExit(B.frame(-.489,-23.451,-1,0),art,0,2.681,0)
 type(art,'THE   FRONT   ROOM','#ffc762','bold 53px Georgia',451,89,'#251b16')(B.frame(-.437,-23.544,-1,0),0,2.667,0,2.653,.359)
 for(const side of [-1,1]){
  const x=side*2.874
  for(const d of [2.879,6.324,10.501,14.473,25.596,29.951,33.692])lantern(K,x,2.916,d,h,0xffdda7,1.162)
 }
 for(const d of [4.041,12.063,20.709,26.351,32.878])lantern(K,-.521,2.854,d,h)
 // Rolled seams on the low, exposed ceiling duct.
 for(const x of [-.536,4.652]){
  for(const [near,far] of [[.401,15.911],[23.519,33.98]]){
   f.beam([x,3.187,-near],[x,3.187,-far],.202,coal,18)
   for(let d=near;d<far;d+=1.628)f.beam([x,3.187,-d],[x,3.187,-d-.037],.217,0x373438,18)
  }
 }
 for(let i=0;i<19;i++)f.block(0,h-.097,-1.183-2.091*i,r-l,.111,.064,coal,M.steel)
 for(const z of [-7.298,-13.144,-28.664,-33.867])f.block(0,3.338,z,r-l,.139,.184,black,M.oak)
 strands(left,9.713,3.177,.147,16.621)
 strands(right,-8.618,3.061,.465,13.886)
 strands(left,31.722,3.121,.128,13.548)
 strands(right,-31.722,3.156,.162,13.54)
 const bar=B.frame(6.304,0,0,1),glassBar=G.frame(6.304,0,0,1)
 backbar(K,bar,glassBar,-8.645,0,10.461,1.091,2.691,0x502b1d,6,477)
 longBar(bar,-8.636,2.076,10.953,{top:0x3b241a,c:trunk,rail:true,turned:true,n:11,handles:6})
 longBar(f,2.988,-14.849,4.247,{top:0x3b241a,c:trunk,rail:true,n:4,turned:true})
 longBar(f,3.713,-26.809,5.197,{top:0x3b241a,c:trunk,rail:true,n:5,turned:true,handles:4})
 K.shadow(4.183,8.611,.898,11.37)
 K.shadow(3.625,26.741,5.374,1.212)
 terminal(bar,-4.921,1.076,1.994)
 for(let i=0;i<10;i++){
  const x=-4.076-1.018*i
  if(i%4&&i!==2)liquor(bar,x,1.076,2.263,i)
  if(i!==2)pint(bar,x+.162,1.076,2.354,i%2?0xd18d2a:0x29120b)
 }
 const pl=type(art,'THE  BURREN','#ffd787','bold 69px Georgia',462,104,'#39211a')
 pl(bar,-9.27,2.453,.462,2.016,.451)
 const fans=[ceilingFan(v,K,1.42,9.247,h),ceilingFan(v,K,-3.159,8.712,h)]
 return (dt,t)=>fans.forEach(f=>f(dt,t))
}

function seating(K){
 const {B,f}=K
 function table(x,d,w=.911,l=1.031,stain=wood){
  f.block(x,.098,-d,.102,.632,.115,black)
  for(const a of [-.166,.166]){
   f.block(x+a,.028,-d,.066,.093,.634,black)
   f.block(x,.031,-d+a,.634,.069,.053,black)
  }
  f.block(x,.64,-d,w-.155,.076,l-.187,wood,M.bead)
  f.block(x,.695,-d,w,.061,l,stain,M.oak)
  K.shadow(x,d,w+.144,l+.122)
 }
 table(-3.718,2.231,.816,.996,trunk)
 for(let i=0;i<5;i++){
  const x=-3.722+.279*cos(i*2.118),d=2.243+.314*sin(i*2.118)
  pint(f,x,.756,-d,i%3?0x4d2b1b:0xe6b456)
 }
 for(let j=0;j<4;j++){
  const x=j===3?-3.416:-4.991,d=j===3?16.402:6.184+3.49*j
  table(x,d,1.218,1.92)
  for(const h of [-1,1])for(const i of [-1,1]){
   const z=d+i*.496,p=x+.882*h
   woodChair(B.frame(p,-z,0,h),0,0,false,trunk)
   if(j!==1&&i!==h)passenger(B,f,p,.522,-z,377+17*j+h*19+i,{turn:PI*.5*h,pose:i>0?'cup':'',shorts:false})
   else if(j%2===1)pint(f,p-.51*h,.758,-z)
  }
  shakers(f,x,d*-1-.704,.759)
 }
 for(let j=0;j<2;j++){
  const x=2.591+j*2.384,d=1.922
  table(x,d,.929,1.236)
  for(const i of [-1,1]){
   const z=d+i*.929
   woodChair(B.frame(x,-z,-i,0),0,0,false,trunk)
   if(j===1&&i===1)passenger(B,f,x,.52,-z,189+37*j+i,{turn:i>0?PI:0,shorts:false})
  }
  shakers(f,x+.344,-d,.761)
 }
 for(let i=0;i<11;i++){
  if([0,2,3,5,7,8].includes(i))continue
  passenger(B,f,3.482,.835,-8.636+10.953*((i+.5)/11-.5),2401+i*19,{turn:-PI/2,shorts:false})
 }
 const rand=dice(9259)
 for(const x of [-4.684,-.824,3.675]){
  for(let n=0;n<3;n++){
   const d=28.484+n*1.846
   table(x,d,1.269,1.395,trunk)
   for(const j of [-1,1]){
    const a=x+1.017*j
    woodChair(B.frame(a,-d,.712,.702*j),0,0,false,black)
    const u=rand()
    if(u<.796){
     passenger(B,f,a,.532,-d,floor(u*10701),{turn:.787*j,pose:u<.268?'cup':'',shorts:false})
     pint(f,x+.401*j,.763,-d-.307,0x832b18)
    }
   }
   shakers(f,x,-d+.491,.758,false)
  }
 }
}
// Use a shared shell preset for all stages. The wings are hidden behind
// line arrays, the house console and steel lighting grid stay in view.
export function speaker(f,x,y,z,w=.491,h=.612){
 const d=w*.757
 f.block(x,y,z,w,h,d,0x1b191b,M.felt)
 f.block(x,y+.05,z+d/2,w*.846,h-.091,.013,0x17181c,M.steel)
 for(let j=0;j<8;j++)f.block(x,y+h*.227+h*.083*j,z+d/2+.012,w*.744,.016,.011,0x292731)
 f.block(x,y+.071,z+d/2+.022,.112,.039,.007,0xbab8ac)
}
export function grid(K,l,r,z,y,h,col=0x463c44){
 const {f}=K
 for(const j of [-1,1])f.beam([l,y,z+.119*j],[r,y,z+.119*j],.027,col)
 f.beam([l,y+.177,z],[r,y+.177,z],.023,col)
 const n=floor((r-l)/.481)
 for(let i=0;i<n;i++){
  const x=l+i*(r-l)/n
  for(const j of [-1,1])f.beam([x,y,z+.121*j],[x+.479,y+.186,z],.016,col)
  if(i%4===0)f.beam([x,y,z],[x,h,z],.021,black)
 }
}
function backStage(K){
 const {f,B,art}=K
 const height=.426
 f.block(0,0,-37.537,9.394,height,4.917,0x4c3831,M.plank)
 f.block(0,.349,-35.068,9.424,.079,.093,0xaa8c66,M.steel)
 for(const [x,d] of [[-1.569,36.479],[2.743,37.317],[1.386,36.806],[0,37.876]])K.shadow(x,d,.831,.574,1.515,.481)
 for(const j of [-1,1]){
  f.block(j*5.062,.009,-35.969,1.212,.193,1.697,black)
  f.block(j*5.038,.178,-36.162,1.088,.147,1.258,trunk)
  for(let i=0;i<4;i++)speaker(f,j*4.211,.459+i*.646,-35.716,.817,.625)
  for(let i=0;i<2;i++)f.block(j*(1.112+i*1.841),.447,-35.483,.773,.321,.419,black,M.felt)
  f.beam([5.156*j,0,-34.403],[5.156*j,3.451,-34.403],.068,black)
 }
 for(let j=0;j<79;j++){
  const x=(j-39)*.109,d=-39.273-.066*sin(j*1.817)
  f.block(x,height,d,.127,3.111,.143,[0x211e21,0x262023,0x302830][j%3],M.felt)
 }
 grid(K,-5.287,5.287,-34.667,3.109,3.411)
 const logo=art.plate('Backroom',688,260,(c,w,h)=>{
  rect(c,0,0,w,h,'#181519')
  const gold='#e2ce91'
  for(let j=0;j<6;j++){
   c.lineWidth=j===0?9:3;c.strokeStyle=gold
   c.beginPath();c.moveTo(28,66);c.lineTo(196,29);c.lineTo(122+j*5,211);c.lineTo(101,219);c.lineTo(28+j*6,66);c.stroke()
  }
  ink(c,'THE BURREN',442,58,59,436,'#fff5e1','bold 67px Georgia')
  ink(c,'BACKROOM',440,137,69,428,'#fff5e1','bold 74px Georgia')
  ink(c,'S     E     R     I     E     S',443,205,36,419,'#f7e7c0','bold 41px Georgia')
 })
 logo(f,0,1.951,-39.064,3.574,1.32)
 for(let i=0;i<9;i++){
  const x=(i-4)*1.099
  f.beam([x,3.234,-34.651],[x,2.982,-34.713],.017,black)
  f.beam([x,2.989,-34.674],[x,2.835,-34.872],.133,black)
  f.beam([x,2.958,-34.681],[x,2.954,-34.671],.099,[0x9fb5ff,0xff7542,0xffc899][i%3],10)
  f.lathe(x,-34.821,[[0,2.826],[.091,2.826],[.096,2.849]],i%2?0xffbe9e:0xaecfff,12,M.bulb)
 }
 stand(f,-1.508,height,-36.016,1.383)
 stand(f,1.352,height,-36.379,1.388)
 drumkit(B,f,0,height,-37.879)
 for(let j=-1;j<=1;j++)K.lamp(j*2.822,2.807,36.417,1.52)
}
export function burrenRoom(v){
 const K=fitout(v.group,outer,{sheet:1536,warm:0xffddbb,windows:[.699,0,0,0],exposure:.941,probe:[.451,1.514,-7.653]})
 const {f,B}=K
 const fans=hall(K,v)
 seating(K);backStage(K)
 const nora=patron(v,616,5.132,6.476,1.596,{standing:true,style:'tee',coat:0x20201b,uniform:'THE BURREN',
  hair:0x70321b,skin:0xe2ac87,bun:true,fringe:true,eyes:0x465d40,build:.904,size:1.031})
 const plays=band(v,frontSet),show=band(v,backSet)
 const front=[
  ['fiddle',341,-4.883,2.626,-1.337,{coat:0x304235,long:true,skin:0xeab08a,hair:0x65402e}],
  ['guitar',199,-3.94,1.146,-.179,{coat:0xa63721,beard:5,hair:0xb68c68,skin:0xe4ac84}],
  ['whistle',599,-2.628,1.877,1.216,{coat:0x304261,skin:0xebb08d,hair:0x958a79}],
  ['drum',110,-3.91,3.374,-2.988,{coat:0x935323,style:'tee',hair:0x2f291c,bun:true,fringe:true,skin:0xc48866}]
 ].map(row=>{
  const [,seed,x,d,yaw]=row
  const a=performer(v,...row)
  woodChair(B.frame(x,-d,cos(yaw),-sin(yaw)),0,0)
  K.shadow(x,d,.782,.814,.382,.138)
  return a
 })
 const back=[
  performer(v,'guitar',1246,-1.569,36.478,PI+.127,{standing:true,y:.436,coat:0x414652,skin:0xd5996d,beard:21,hair:0x211c1a}),
  performer(v,'bass',823,2.743,37.317,PI-.415,{standing:true,y:.436,coat:0xa76e32,skin:0x91583e,cap:0x432720,hue:0x2a7785}),
  performer(v,'electric',648,1.386,36.806,PI-.076,{standing:true,y:.437,coat:0x633740,long:true,hair:0x57331b,skin:0xeab298}),
  performer(v,'kit',411,0,37.871,PI,{y:.436,coat:0x2d453c,skin:0x995139,beard:6})
 ]
 K.finishUp('Davis Square · The Burren')
 function action(id){
  if(id==='drum')return join(v,plays,[frontViews[1],frontViews[0],frontViews[3]])
  if(id==='session')return listen(v,plays,frontViews,'Front room',[['Join the session',()=>v.walk('drum')]],'Irish jig')
  if(id==='back'){
   v.say('burr_show')
   return listen(v,show,rearViews,'Backroom Series',[['Pub quiz',()=>v.walk('trivia')]],'The Gasworks')
  }
  if(id==='trivia')return trivia(v)
  if(id==='order')return dinner(v)
  return actionBar(v,[['Irish session',()=>v.walk('session')],['Backroom',()=>{v.say('burr_stage');v.walk('back')}],['Stand up',v.done]],
   {pose:focus(v,[2.601,1.362,2.642],[2.581,1.361,-4.765],72)})
 }
 function step(dt,t,d){
  const p=v.g.onFoot,m=v.current&&p?v.plan.local(p.x,p.z).d:-1
  const blend=v.task==='back'?1:v.busy?0:min(1,max(0,(m-16.875)/6.672))
  const frontLive=d<29||v.current&&m<24,backLive=v.current&&(m>10||blend>0)
  fans(dt,t)
  nora.root.visible=frontLive
  if(frontLive)nora.step(dt,t,m<10,!!v.g.dialogue?.active?.startsWith('burr_'))
  plays.step(dt,.918*(1-blend));show.step(dt,.843*blend)
  for(const [actors,b,on] of [[front,plays,frontLive],[back,show,backLive]]){
   for(let i=0;i<actors.length;i++){
    const a=actors[i];a.root.visible=on
    if(!on)continue
    const u=b.playing
    a.step(dt,t,u,floor(u/b.song.perBar),1,actors===back&&i===0&&Math.cos(u*.715)>.564)
   }
  }
 }
 function leave(){plays.leave();show.leave()}
 return {step,action,capture:K.capture,enter(){plays.set(0);show.set(0);v.say('burr_hi')},leave,dispose(){leave();K.dispose()}}
}
