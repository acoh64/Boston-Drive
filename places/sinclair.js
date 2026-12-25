import * as T from 'three'
import {batch,dice} from '../architectural.js'
import {ink,rect} from '../panels.js'
import {passenger} from '../passengers.js'
import {finish as M,fitout} from './fitout.js'
import {staircase,slab} from './duplex.js'
import {type} from './redSign.js'
import {backbar,longBar,ceilingFan,framed} from './saloon.js'
import {pedestal,pendant,pint,redExit,flatDoor,taps,terminal,benchSeat} from './diner.js'
import {band} from './session.js'
import {listen} from './shortSet.js'
import {audience,wash} from './lighting.js'
import {performer,drumkit,stand} from './players.js'
import {speaker,grid} from './burren.js'
import {patron} from './patrons.js'
import {gigs} from './posters.js'
import {actionBar,focus} from './actions.js'
import {setList,mixShow} from './riverStatic.js'

const {sin,cos,floor,PI,min,max,ceil}=Math
const plaster=0xd8cab5,board=0x977559,timber=0x73432a,iron=0x3c3939,steel=0xc3bebe,black=0x1d1c20,coal=0x29292b
const lamp=0xffeabd,cream='#fff7dc',linen=0xf3e4ca,red=0x862d26,midnight='#211e24'
const h=3.576,lip=1.234,riser=.292
function framedDoor(K,f,x,z,w=.911,col=iron){
 for(const j of [-1,1]){
  f.block(x+j*w*.5,.003,z,w-.038,2.206,.071,col,M.steel)
  f.block(x+j*w*.804,1.41,z+.048,.182,.52,.024,0x504d48,M.steel)
  f.block(x+j*w*.804,1.449,z+.062,.141,.432,.014,0x131213)
  f.block(x+j*w*.497,.955,z+.061,w*.824,.066,.069,steel,M.chrome)
  f.block(x+j*(w+.023),0,z,.065,2.239,.105,coal,M.steel)
  f.block(x+j*.1,2.123,z+.099,.153,.061,.126,steel)
 }
 f.block(x,2.197,z,w*2+.125,.063,.106,coal)
 redExit(f,K.art,x,2.378,z+.04)
}
function tube(f,x,z,x2,z2,y=0,Y=y,c=iron,rail=steel){
 const n=ceil(Math.hypot(x-x2,z-z2)/1.581)
 for(let i=0;i<=n;i++){
  const a=x+(x2-x)*i/n,b=z+(z2-z)*i/n,l=y+(Y-y)*i/n
  f.block(a,l,b,.058,1.044,.058,c,M.steel)
  f.block(a,l,b,.094,.091,.081,black,M.steel)
 }
 for(let i=0;i<7;i++){
  const l=.136+i*.15
  f.beam([x,y+l,z],[x2,Y+l,z2],i===6?.039:i===5?.017:.007,i===6?rail:c,6)
 }
}
function venue(v,K,photo){
 const {f,B,art}=K
 // The opened double door leads down a narrow, poster-lined passage.
 f.block(15.912,-.204,-24.265,3.818,.204,19.176,0x857464,M.granite)
 f.block(17.824,.005,-25.902,.257,7.193,15.549,0x78513f,M.brick)
 f.block(15.851,0,-33.901,4.131,7.194,.241,iron,M.steel)
 f.block(15.848,7.153,-24.269,4.163,.163,19.066,black,M.steel)
 f.block(15.847,h-.16,-24.234,3.877,.16,19.103,coal,M.steel)
 f.block(13.938,0,-20.09,.417,h,10.074,plaster,M.brick)
 f.block(14.183,.007,-20.089,.037,.982,10.057,0x513829,M.bead)
 f.block(14.205,.966,-20.081,.05,.101,10.04,iron)
 const hall=B.frame(14.224,-15.735,0,-1)
 for(let i=0;i<7;i++)framed(hall,.641+i*1.165,1.306,0,.88,.662,photo('rock',i),black)
 const flank=B.frame(15.887,-14.955,-1)
 redExit(flank,art,.537,2.42,0)
 type(art,'MUSIC   HALL    →',cream,'bold',260,48,midnight)(hall,3.982,2.364,.027,2.312,.472)
 for(let i=0;i<5;i++){
  const z=-16.548-3.607*i
  f.block(15.512,3.234,z,.153,.072,1.054,iron)
  f.block(15.512,3.211,z,.113,.032,1.021,lamp,M.lit)
  if(i%2===0)K.lamp(15.391,2.849,-z,.721)
 }
 const around=B.frame(15.93,-33.696)
 framedDoor(K,around,0,0)
 type(art,'←   SHOW    /    MEZZANINE',cream,'bold',373,56,midnight)(around,0,2.854,.093,3.071,.391)
 // Short sloping accessible viewing rail and the two changes in wall finish.
 f.block(6.996,-.713,-31.054,21.455,.521,24.706,iron)
 f.block(5.461,-.202,-31.176,17.558,.202,24.48,0xad6740,M.clay)
 f.block(5.467,-.004,-39.974,17.596,.005,6.584,0x968979,M.granite)
 f.block(-3.428,0,-31.152,.212,7.271,24.632,plaster,M.brick)
 f.block(14.237,0,-38.526,.186,7.277,9.675,timber,M.brick)
 f.block(14.237,h,-27.91,.186,3.708,12.824,0x884b34,M.brick)
 f.block(5.348,0,-43.304,17.881,7.245,.218,plaster)
 f.block(5.252,0,-18.975,17.632,7.107,.277,iron)
 f.block(5.401,7.179,-31.073,17.743,.176,24.656,black,M.steel)
 // The old steel joists, sprinkler pipes, cable trays and round ducts.
 for(let i=0;i<7;i++){
  const d=19.74+3.864*i
  f.block(5.484,6.73,-d,17.579,.452,.088,coal,M.steel)
  for(const y of [6.69,7.12])f.block(5.49,y,-d,17.573,.059,.392,iron,M.steel)
  for(let j=0;j<6;j++)f.beam([-2.579+j*2.96,6.586,-d],[-2.579+j*2.96,6.586,-d-3.82],.043,j===2?red:iron)
 }
 for(const x of [-1.62,12.994]){
  f.beam([x,6.286,-19.01],[x,6.286,-43.172],.341,0x746e68,16)
  for(let i=0;i<18;i++){
   const z=-19.348-1.336*i
   f.beam([x,6.286,z],[x,6.286,z-.034],.356,steel,16)
   if(i%3===0)f.block(x,5.892,z,1.117,.195,.352,0x525253,M.steel)
  }
 }
 for(let j=0;j<3;j++){
  const y=.366*j/3
  f.block(13.359,y,-28.183-j*.304,1.677,.122,.31,coal,M.steel)
  f.block(13.36,y+.103,-28.019-j*.304,1.672,.019,.025,steel)
 }
 f.block(13.381,.004,-31.204,1.713,.362,4.532,coal,M.oakZ)
 tube(f,12.524,-28.016,12.524,-28.952,0,.366)
 tube(f,12.524,-28.952,12.524,-33.537,.366)
 tube(f,12.524,-33.537,14.081,-33.537,.366)
 for(const x of [1.406,11.6])for(const d of [25.32,31.639,35.997]){
  const z=-d
  f.lathe(x,z,[[.187,0],[.183,.271],[.137,.319],[.112,.376],[.104,h-.411],[.151,h-.354],[.18,h-.313]],iron,10,M.steel)
  f.block(x,h-.383,z,.523,.166,.476,coal)
  K.shadow(x,d,.514,.569,.53,.296)
 }
 // Stair and U-shaped balcony.
 const flight=v.plan.flight
 slab(f,[-3.33,1.61,23.423,43.221],h-.182,.182,0x524536,M.plank,flight,.139)
 staircase(K,flight,{color:0x555156,cap:iron,iron,edge:steel})
 f.block(6.558,h-.18,-39.514,9.88,.18,7.418,0x644733,M.plank)
 f.block(12.844,h-.18,-33.318,2.682,.18,19.817,0x614532,M.plank)
 for(const [i,a,d,yaw]of [[0,-.86,26.346,-.978],[1,-.612,28.471,-1.161],[2,12.822,29.853,1.765],
  [3,13.146,28.518,1.823],[4,8.923,39.488,2.718],[5,7.598,39.487,2.909],[6,4.583,39.512,2.985]]){
  passenger(B,f,a,h+(i>3?.811:.874),-d,i*116+141,{turn:yaw,pose:i%4?'cup':'phone',standing:i<=3,indoor:true})
 }
 for(const x of [1.59,11.492]){
  f.block(x,h-.423,-29.576,.17,.621,12.632,iron,M.steel)
  f.block(x,h+.169,-29.576,.223,.059,12.667,black)
  tube(f,x,-23.518,x,-35.893,h+.021,h+.021,black,timber)
 }
 f.block(6.57,h-.433,-35.861,10.174,.607,.179,iron,M.steel)
 f.block(6.57,h+.154,-35.846,10.185,.034,.214,black)
 tube(f,1.597,-35.812,11.525,-35.812,h,h,black,timber)
 tube(f,-3.218,-23.455,1.59,-23.455,h,h,black,timber)
 for(const z of [-25.78,-29.269,-33.932])for(const x of [-.129,13.491]){
  if(x>0&&z!==-29.269||x<0&&z===-33.932)continue
  f.lathe(x,z,[[.295,h],[.278,h+.027],[.05,h+.122],[.048,h+.961],[.346,h+1.04],[.348,h+1.078],[0,h+1.078]],timber,16,M.oak)
  pint(f,x+.088,h+1.078,z)
 }
 type(art,'M E Z Z A N I N E   ↗',cream,'bold',368,64,'#27252a')(f,-1.727,h-.784,-30.347,2.365,.368)
 f.block(-1.727,h-.834,-30.396,2.707,.449,.085,black)
 f.block(-1.725,h-.327,-30.396,3.071,.24,.119,iron)
 for(const [x,w]of [[1.482,2.443],[10.431,7.792]]){
  f.block(x,0,-36.771,w,h-.17,.235,plaster)
  f.block(x,.05,-36.618,w,1.077,.11,0x68513b,M.bead)
  f.block(x,1.091,-36.554,w,.112,.131,iron)
 }
 framedDoor(K,f,1.473,-36.536,.86,0x555552)
 framedDoor(K,f,9.368,-36.501,.924,0x48484a)
 for(const [i,a]of [[1,7.551],[2,11.496],[3,12.755]])framed(f,a,1.41,-36.594,.936,.729,photo('gig',i+7),iron)
 type(art,'BAR    /    LOBBY',cream,'bold',277,53,midnight)(f,4.651,2.766,-36.399,2.519,.39)
 f.block(4.687,2.655,-36.476,4.132,.744,.12,coal)
 return ceilingFan(v,K,-.941,27.77,h-.184)
}

function stage(v,K){
 const {B,f,art}=K
 const plane=B.frame(6.417,0,-1)
 f.block(6.418,-.084,-22.064,11.216,lip+.07,6.003,black,M.felt)
 f.block(6.434,lip-.049,-22.168,11.372,.049,5.921,0x393437,M.plank)
 f.block(6.444,lip-.068,-25.121,11.426,.039,.042,steel,M.steel)
 f.block(6.431,lip-.021,-21.661,3.117,riser+.021,2.407,black,M.felt)
 for(const s of [-1,1]){
  const x=s*5.482
  for(let i=0;i<4;i++)speaker(plane,x,lip+i*.471,21.08,.814,.47)
  for(let j=0;j<2;j++)speaker(plane,x-.308*s+j*.783*s,.024,25.268,.712,.927)
  plane.block(x,5.601,25.075,1.322,.213,.974,black)
  for(let j=0;j<6;j++)speaker(plane,x-s*.063*j,5.294-j*.282,25.042+.081*j-.0061*j*j,1.039,.277)
  for(let i=0;i<4;i++)plane.beam([x+(i%2-.5)*.627,5.715,25.044+(i>>1)*.34],[x,6.839,25.173],.017,steel)
  for(let j=0;j<28;j++){
   const d=21.634+j*.091,u=s*(5.819+.079*sin(j*1.912))
   plane.block(u,.037,d,.175,6.801,.114,j%3===1?0x201e28:0x342d33,M.felt)
  }
 }
 for(let i=0;i<88;i++){
  const d=19.637+.114*sin(i*1.165)+.053*sin(i*.277)
  plane.block(-5.814+i*.134,lip,d,.149,5.677,.187,[0x151519,0x24212b,0x2d2a35,0x37343a][(i+floor(i/7))%4],M.felt)
 }
 // Programmable stage banner for the visiting band.
 const graphic=art.plate('Static',778,279,(c,w,h)=>{
  rect(c,0,0,w,h,'#16131b')
  const colors=['#23243b','#39273d','#703143','#bd6550','#ffd598']
  for(let j=0;j<16;j++){
   c.lineWidth=3
   c.strokeStyle=colors[floor(j*.31)]
   c.beginPath()
   for(let x=0;x<=w;x+=2)c.lineTo(x,(246-11*j)+sin(x*.0191+j*.161)*63+sin(x*.03122)*28+sin(x*.149*j)*11)
   c.stroke()
  }
  rect(c,82,69,613,143,'#17131ae3')
  ink(c,'RIVER   STATIC',389,145,116,557,'#ffe7c7','bold 109px Race, Impact, Arial')
 })
 graphic(plane,0,3.224,19.912,5.708,2.05)
 for(const [d,y,n]of [[20.989,5.901,12],[24.918,5.994,10],[28.276,6.018,7]]){
  grid(K,1.154,11.643,-d,y,7.151,0x72665d)
  for(let i=0;i<n;i++){
   const x=1.593+9.541*i/(n-1),c=[0xb660bd,0xffb467,0x7762d8,0xb9b8fc][(i+n)%4]
   f.beam([x,y-.011,-d],[x,y-.23,-d],.034,black)
   f.beam([x,y-.21,-d],[x,y-.42,-d+(d>23?.21:-.166)],.167,black,10)
   f.lathe(x,-d+(d>23?.204:-.177),[[0,y-.538],[.13,y-.538,c,M.bulb],[.182,y-.49,c,M.lit],[.17,y-.349]],coal,10)
  }
 }
 for(const x of [2.97,6.67,9.714]){
  K.lamp(x,4.428,23.561,2.067)
  speaker(plane,6.416-x,lip,24.855,.78,.305)
  plane.block(6.416-x,lip,24.064,.504,.042,.183,black,M.steel)
  for(let k=0;k<4;k++){
   plane.block(6.416-x-.157+.113*k,lip+.037,24.088,.077,.053,.126,[0xe5a129,0xa35854,0x466f9c,steel][k])
  }
 }
 for(const x of [2.184,4.227,8.722,10.568]){
  speaker(plane,x-6.419,lip,21.643,.816,.938)
  plane.block(x-6.419,lip+.947,21.626,.796,.233,.447,0x242226,M.felt)
  for(let j=0;j<9;j++)plane.block(x-6.741+.077*j,lip+1.078,21.852,.024,.025,.021,steel)
 }
 for(const i of [-1,1]){
  const x=6.439+i*5.161
  f.block(x,lip,-23.49,.04,3.38,.043,black)
  for(let j=0;j<4;j++)f.block(x,lip+2.344+j*.284,-23.543,.231,.162,.164,j%2?0x8750bd:0xbc5750,M.lit)
 }
 const kit=B.frame(6.417,-21.732,-1)
 drumkit(B,kit,0,lip+riser,0)
 stand(plane,.241,lip,24.022,1.64)
 const anim=[
  performer(v,'kit',157,6.417,21.732,0,{y:lip+riser,coat:0x242128,skin:0xbf7958,hair:0x4a321e,beard:7}),
  performer(v,'bass',226,3.223,23.014,-.392,{standing:true,y:lip,coat:0xab6441,skin:0x9d6548,hair:0x201819,style:'tee',hue:0x752421}),
  performer(v,'guitar',536,9.496,23.381,.337,{standing:true,y:lip,coat:0x3a4937,hair:0x592c1f,skin:0xe8b591,cap:0xdca347,beard:15}),
  performer(v,'electric',1153,6.651,23.684,.032,{standing:true,y:lip,coat:0x712c43,skin:0xd29a78,long:true,hair:0x331f1b,style:'denim',hue:0xb84a26})
 ]
 const key=wash(K,[3.46,5.793,-28.205],[9.632,5.809,-28.211],12.266)
 return function(dt,t,music){
  key(t,.5+.5*cos(music.beat*PI*2))
  const u=music.playing
  for(let i=0;i<4;i++)anim[i].step(dt,t,u,floor(u/8),1,i===3&&sin(u*.358)>.424)
 }
}
function floorCrowd(v,K){
 const r=dice(16711),seats=[]
 for(let j=0;j<10;j++)for(let k=0;k<14;k++){
  const x=.816+k*.845+.351*r(),z=-26.019-j*.919-.516*r()
  if(j>5&&x<4.733||j>=8&&r()<.366||r()>.723||(x>5.25&&x<6.83&&j>2&&j<6))continue
  seats.push([x,z,PI+(r()-.5)*.974+(6.133-x)*.079])
 }
 return audience(v,K,seats,1741)
}
function desk(v,K,mix){
 const {f,B,art}=K
 f.block(2.369,.009,-33.458,3.099,.156,2.452,0x322c28,M.oak)
 f.block(2.369,.145,-32.505,3.136,.831,.38,0x392e27,M.bead)
 f.block(2.369,.958,-32.787,3.204,.061,1.092,0x393838,M.steel)
 for(const x of [.856,3.861]){
  f.block(x,.146,-33.698,.13,.911,2.328,iron,M.steel)
  f.block(x,.827,-33.79,.203,.263,2.309,black,M.felt)
 }
 type(art,'F O H    /    R I V E R    S T A T I C',cream,'bold',328,43,midnight)(B.frame(2.4,-32.271,-1),0,.501,.024,1.852,.251)
 for(let i=0;i<2;i++){
  const x=1.202+i*2.267
  f.block(x,1.009,-32.374,.436,.327,.135,black)
  f.panel(x,1.053,-32.305,.382,.243,0x356479,M.lit)
  for(let j=0;j<8;j++)f.block(x-.157+j*.043,1.072,-32.299,.019,.058+.144*(.5+.5*cos(j*i+j)),.009,0xb1f48b,M.lit)
  speaker(f,x,1.021,-32.775,.318,.326)
 }
 const caps=[],colors=[0xe39d7a,0x6fc3d7,0xdc90b3,0xa6cf83]
 for(let i=0;i<4;i++){
  const x=1.779+.362*i
  const C=batch(T,K.opaque,true),a=C.frame(x,0)
  for(let j=0;j<4;j++){
   const u=x+(j-1.5)*.072
   f.block(u,1.021,-33.036,.015,.013,.396,black)
   f.block(u,1.029,-33.281,.063,.009,.038,colors[i],M.lit)
   for(let k=0;k<5;k++)f.block(u,1.023,-32.415-k*.073,.044,.038,.033,k===2?colors[i]:black,M.steel)
   a.block((j-1.5)*.072,1.042,.024*cos(i+j),.054,.026,.093,steel,M.steel)
  }
  const mesh=C.mesh('Subgroup '+(i+1))
  mesh.castShadow=false
  v.group.add(mesh);caps.push(mesh)
 }
 const engineer=patron(v,571,1.659,33.958,PI-.331,{standing:true,y:1.031,coat:0x28242a,uniform:'FOH',skin:0xd8a37e,hair:0x35211a,bun:true})
 return (dt,t)=>{
  for(let i=0;i<4;i++)caps[i].position.z=-33.194+.0276*mix.levels[i]
  engineer.step(dt,t,v.task==='mix',v.task==='mix'&&v.g.dialogue?.remaining>0)
 }
}

function stool(f,x,z,high=true,paint=steel){
 const H=high?.737:.461
 for(let s of [-1,1]){
  for(let u of [-1,1])f.beam([x+.211*s,.018,z+.209*u],[x+.146*s,H,z+.143*u],.024,paint,5)
  f.beam([x+.193*s,.241,z-.191],[x+.193*s,.241,z+.191],.014,paint)
  f.beam([x-.191,.253,z+.186*s],[x+.191,.253,z+.186*s],.014,paint)
 }
 f.block(x,H-.061,z,.36,.064,.361,paint,M.steel)
 if(!high)for(let j=-4;j<=4;j++){
  const u=j*.042,b=sin(j*.37)
  f.beam([x+u*.914,H,z+.141],[x+.196*b,H+.431,z+.16*cos(j*.329)+.087],.008,paint,4)
  if(j!==4)f.beam([x+.196*b,H+.431,z+.16*cos(j*.329)+.087],[x+.196*sin((j+1)*.37),H+.431,z+.16*cos((j+1)*.329)+.087],.017,paint,5)
 }
}
function bars(K){
 const {f,g,B,G,art}=K
 const surface={c:0x5a3e2c,top:0x9a6242,handles:6}
 const front=B.frame(-3.277,-27.047,0,-1)
 backbar(K,front,G.frame(-3.277,-27.047,0,-1),0,0,4.26,1.04,2.713,timber,4,615)
 longBar(front,0,1.947,4.226,surface)
 type(art,'DRAFT    /    BOTTLES',cream,'bold',265,39,midnight)(front,0,2.895,.233,2.116,.333)
 K.lamp(-2.177,2.442,26.731,1.247)
 const upper=B.frame(0,0,1,0,h)
 for(let j=0;j<2;j++){
  const y=h*j,a=j?upper:f
  backbar(K,a,j?G.frame(0,0,1,0,h):g,7.533,-43.129,10.405,.991,2.677,0x523522,7,649+j)
  longBar(a,7.524,j?-40.331:-41.002,10.835,{...surface,n:j?9:0,turned:true,handles:8})
  for(let k=0;k<5;k++){
   const x=3.301+2.086*k
   pendant(a,x,j?-40.35:-41,2.415,j?3.58:3.39)
   if(k%2===1)K.lamp(x,y+2.319,41.462,1.794)
  }
  terminal(a,10.651,1.068,j?-40.303:-40.911)
  framedDoor(K,a,.042,-43.129)
 }
}
function sideRoom(K,photo){
 const {f,B,G,art}=K
 f.block(7.357,-.341,-13.856,11.981,.341,9.926,0x795437,M.plank)
 f.block(7.324,.003,-9.023,11.766,h,.204,0x6c4739,M.brick)
 f.block(1.192,-.016,-14.177,.299,h,10.121,timber,M.brick)
 f.block(12.978,0,-17.448,.302,h,2.551,iron,M.bead)
 f.block(7.185,3.357,-13.927,11.735,.191,9.989,black,M.steel)
 const bar=B.frame(1.414,-14.027,0,-1),glass=G.frame(1.414,-14.027,0,-1)
 backbar(K,bar,glass,0,0,7.115,1.024,2.538,0x523b27,5,157)
 longBar(bar,0,1.881,7.613,{top:0xab6c45,n:0})
 taps(bar,-1.438,1.688,1.068,6)
 for(let i=0;i<6;i++){
  const d=10.912+i*1.234
  pendant(f,3.482,-d,2.592,3.41)
  if(i!==3){
   stool(f,4.007,-d)
   if(i%2===0)passenger(B,f,4.007, .807,-d,152+i,{turn:1.55,pose:'cup',indoor:true})
  }
 }
 for(const x of [3.161,8.689]){
  K.lamp(x,2.251,13.247,1.51)
  f.block(x,3.093,-14.003,.192,.331,9.929,iron)
 }
 for(let j=0;j<5;j++){
  const x=5.226+j*1.602
  benchSeat(f,x,-9.443,1.613,0x784325,0x644635)
  pedestal(f,x,-10.216,1.247,.693)
  stool(f,x,-10.889,false,black)
  framed(B.frame(x,-9.23,-1),0,1.462,.02,1.056,.827,photo('album',12+j),iron)
 }
 for(const x of [6.85,11.312]){
  f.block(x,1.027,-17.371,2.116,.075,.834,board,M.oak)
  for(const i of [-1,1]){
   f.block(x+.94*i,0,-17.351,.076,1.052,.632,iron,M.steel)
   for(const j of [-1,1])stool(f,x+i*.547,-17.371+j*.683)
  }
  pendant(f,x,-17.351,2.643,3.382,true)
 }
 const a=B.frame(8.939,-18.721)
 type(art,'52  CHURCH',cream,'bold',352,75,'#353839')(a,0,1.521,.024,3.669,.873)
 for(const x of [5.729,11.979])flatDoor(f,x,-18.722,.995)
}
function roof(K){
 const {B,G,art}=K
 const f=B.frame(0,0,1,0,h),g=G.frame(0,0,1,0,h)
 f.block(7.109,-.101,-13.994,12.012,.101,9.967,0xcfc3af,M.tile)
 f.block(13.974,-.129,-20.417,3.692,.129,7.202,0x77624d,M.granite)
 // Leaving the mezzanine opens onto a patio above the Church Street stair.
 f.block(15.768,0,-19.127,.19,3.598,8.175,coal,M.brick)
 f.block(14.839,2.854,-18.417,1.868,.122,6.639,iron)
 f.block(14.319,0,-15.026,3.223,2.865,.103,0x634638,M.brick)
 f.block(13.957,2.282,-23.413,3.737,1.33,.169,plaster,M.brick)
 f.block(14.079,0,-19.33,.057,2.51,5.196,iron)
 f.block(13.609,0,-22.192,.925,2.54,.103,iron)
 f.block(13.571,.091,-19.341,1.071,1.093,5.224,0x816957,M.brick)
 f.block(12.529,0,-19.523,1.021,3.482,.722,plaster,M.brick)
 f.block(13.109,.02,-18.003,.084,2.353,2.631,iron)
 f.block(13.109,2.263,-15.997,.107,.101,1.534,iron)
 f.block(13.109,0,-15.193,.127,2.36,.093,iron)
 redExit(B.frame(13.014,-15.958,0,1,h),art,0,2.504,.037)
 type(art,'P A T I O   →',cream,'bold',246,44,midnight)(B.frame(13.476,-23.561,-1,0,h),0,2.678,.013,2.131,.439)
 const fence=(a,w)=>{
  a.block(w/2,.012,0,w,.72,.379,0x403d3e,M.steel)
  for(let j=0;j<14;j++)a.block(w/2,.592+.102*j,-.072,w,.087,.054,j%3===0?0x915432:0xa76e49,M.oak)
  for(let i=0;i<=ceil(w/2);i++)a.block(w*i/ceil(w/2),.042,.021,.059,2.181,.066,iron,M.steel)
 }
 fence(B.frame(1.386,-9.173,0,-1,h),9.452)
 fence(B.frame(1.407,-18.507,1,0,h),11.346)
 for(let i=0;i<8;i++){
  const u=1.579+i*1.381
  f.block(u,.02,-9.335,.051,1.151,.073,iron)
  g.panel(u+.687,.106,-9.335,1.387,1.079,0xadaeac)
 }
 f.block(7.336,1.027,-9.692,10.823,.066,.481,board,M.oak)
 for(let j=0;j<8;j++)stool(f,4.397+j*1.061,-10.265)
 for(let i=0;i<3;i++){
  const z=-11.721-2.536*i
  pedestal(f,2.783,z,.805,.824,.742,0x392f2b)
  stool(f,2.787,z+.71,false,black)
  stool(B.frame(2.787,z-.71,-1,0,h),0,0,false,black)
 }
 for(const x of [6.388,10.813]){
  f.block(x,1.003,-13.585,2.344,.093,.907,0xa87048,M.oak)
  for(let i=0;i<3;i++){
   for(const j of [-1,1]){
    stool(f,x+.753*(i-1),-13.582+.732*j)
    if(i!==0)continue
    const a=x+j*1.053
    f.block(a,.011,-13.58,.069,1.049,.79,iron,M.steel)
   }
  }
  for(const s of [-1,1])pint(f,x+s*.253,1.096,-13.379+s*.079)
 }
 for(const [n,x,z,yaw]of [[0,10.813,-14.321,PI],[1,10.059,-12.85,.28],[2,6.386,-12.85,-.15],[3,5.632,-14.317,PI-.14],[4,2.786,-12.429,PI],[5,8.591,-10.264,.1],[6,7.53,-10.264,-.1]]){
  passenger(B,f,x,n===4?.512:.798,z,n*291+148,{turn:yaw,pose:n%3?'cup':'phone',indoor:true})
 }
 for(let j=0;j<4;j++){
  const x=2.133+j*3.422
  let last
  for(let i=0;i<=24;i++){
   const a=i/24,u=x+.883*a,z=-9.472-a*9.132,y=3.242-.692*sin(PI*a)
   const p=[u,y,z]
   if(i===0||i===24)f.block(u,0,z,.056,y,.06,iron)
   if(last)f.beam(last,p,.012,black,5)
   if(i%2===1)f.lathe(u,z,[[0,y-.159],[.054,y-.126,lamp,M.bulb],[.061,y-.084,lamp,M.bulb],[.024,y-.047,black],[.022,y]],iron,8)
   last=p
  }
  if(j%2)K.lamp(x,h+2.567,14.11,1.383)
 }
}

function merch(K){
 const {B,art}=K,f=B.frame(17.585,-20.226,0,1)
 f.block(0,.011,.758,4.324,.899,.605,0x28242c,M.felt)
 f.block(0,.866,.759,4.356,.049,.631,iron,M.enamel)
 f.block(0,1.043,-.019,4.416,2.189,.076,iron,M.bead)
 const tee=(a,col,ink,n)=>{
  f.block(a,1.527,.062,.548,.771,.069,col,M.felt)
  for(const side of [-1,1]){
   const p=(x,y)=>f.p(a+side*x,y,.081)
   B.poly([p(.238,2.287),p(.444,2.133),p(.353,1.966),p(.191,2.053)],col,M.felt)
   f.beam([a+side*.211,2.31,.072],[a,2.389,.07],.012,board)
  }
  f.block(a,2.267,.092,.163,.029,.017,0x2c2423,M.felt)
  type(art,'RIVER STATIC',ink,'bold',237,56)(f,a,2.081,.105,.459,.107)
  for(let k=0;k<12;k++){
   const u=.072+.037*sin(k*.63+n)+cos(k*n)*.011
   f.block(a-.191+k*.0351,1.913-u,.104,.019,u*2,.003,0xfc925e)
  }
  type(art,'C A M B R I D G E',ink,'bold',177,23)(f,a,1.749,.106,.327,.041)
  for(let j=0;j<5;j++)f.block(a+.019*sin(j),.916+j*.058,.753,.394,.055,.361,col,M.felt)
 }
 tee(-1.373,0x32222a,cream,2);tee(-.344,0xead7ac,'#341b26',1)
 tee(.71,0x334344,cream,4)
 type(art,'R I V E R     S T A T I C    /    O N    T O U R',cream,'bold',632,70,midnight)(f,0,2.6,.074,3.897,.527)
 const label=art.plate('Record face',258,258,(c,w,h)=>{
  c.save();c.translate(w/2,h/2)
  c.beginPath();c.arc(0,0,128,0,2*PI)
  c.clip()
  const sweep=c.createLinearGradient(-62,-100,71,103)
  for(const [j,col]of [[0,'#222328'],[.413,'#111115'],[.46,'#474448'],[.54,'#36363b'],[.579,'#14131a'],[1,'#191a1d']])sweep.addColorStop(j,col)
  c.fillStyle=sweep;c.fillRect(-130,-130,260,260)
  for(let i=0;i<28;i++){
   c.beginPath();c.arc(0,0,45+i*3,0,2*PI)
   c.lineWidth=i%11===0?2:.67;c.strokeStyle=i%11===0?'#0e1018':'#b2a38444';c.stroke()
  }
  c.beginPath();c.arc(0,0,40,0,2*PI);c.fillStyle='#ffbc78';c.fill()
  ink(c,'RIVER STATIC',0,-15,11,63,'#32202a','bold')
  ink(c,'LOWELL LINE',0,19,8,49,'#271925','bold')
  c.beginPath();c.arc(0,0,5,0,2*PI);c.fillStyle='#2f2420';c.fill()
  c.restore()
 })
 for(let i=0;i<6;i++){
  const x=1.837-i*.221
  for(let j=0;j<4;j++)f.block(x,.918+j*.017,.963,.201,.015,.197,j%2?red:black)
  f.block(x,.924,.488,.202,.2,.033,i%2?red:0x308da2)
  f.beam([x,1.02,.487],[x,1.02,.514],.083,black,15)
  label(f,x,.936,.515,.168,.168)
 }
 type(art,'7″    LOWELL LINE    /    BLUE HOUR',cream,'bold',405,61,midnight)(f,1.439,.541,1.078,1.158,.179)
 type(art,'R I V E R    S T A T I C',cream,'bold',352,65)(f,-.677,.376,1.078,2.315,.42)
}
const seats=[
 [[6.613,2.143,29.997],[6.273,2.801,22.437],57],
 [[4.776,2.311,26.227],[6.226,2.692,22.733],51],
 [[9.417,2.958,25.368],[5.936,2.494,22.992],58],
 [[5.146,3.244,23.612],[6.416,2.467,21.683],54],
 [[6.209,2.978,20.896],[6.656,2.048,31.542],79]
]
const gallery=[
 [[1.528,5.319,28.826],[6.63,2.633,23.654],63],
 [[6.764,5.283,36.186],[6.275,2.44,24.639],55],
 [[11.713,5.436,31.582],[6.761,1.887,25.444],58]
]
export function sinclairRoom(v){
 const K=fitout(v.group,[-3.44,17.896,8.841,43.41,7.22],{sheet:2048,probe:[6.553,2.191,-28.676],
  grid:.312,warm:0xffddb1,windows:[.951,.262,0,.028],exposure:.921})
 const music=band(v,setList),mix={levels:[7,7,7,7],active:false}
 const photo=gigs(K.art)
 const fan=venue(v,K,photo)
 const play=stage(v,K),crowd=floorCrowd(v,K),consoleStep=desk(v,K,mix)
 bars(K);merch(K);sideRoom(K,photo);roof(K)
 const barkeep=patron(v,95,5.436,41.943,PI,{standing:true,skin:0xbe7951,hair:0x251b1b,beard:4,uniform:'SINCLAIR',style:'tee',coat:0x242926})
 const club=patron(v,315,2.547,14.295,-1.52,{standing:true,skin:0xeeab83,hair:0x572a19,bun:true,coat:0x71232a})
 K.finishUp('The Sinclair · Church Street')
 let ready=false
 function drinks(lobby){
  const view=lobby?[[5.021,1.536,39.325],[5.35,1.353,41.794]]:[[5.27,1.495,14.094],[2.171,1.323,14.079]]
  const s=lobby?'Lobby bar':'52 Church'
  const ui=actionBar(v,[],{pose:focus(v,...view,53)})
  function choose(){
   v.say('tsq_bar',true)
   ui.setTitle(s,'Take a break between sets')
   ui.setButtons([['Ginger beer',()=>get(0)],['Seltzer',()=>get(1)],['Step away',v.done]])
  }
  function get(j){
   v.g.dialogue?.stop()
   cup.visible=true
   cup.position.set(...(lobby?[5.212,1.07,-40.71]:[3.584,1.07,-14.394]))
   cup.children[j].visible=true;cup.children[1-j].visible=false
   v.sound.click?.()
   ui.setTitle(j?'Sparkling water':'Ginger beer & lime','On the house',s)
   ui.setButtons([['Finish drink',()=>{cup.visible=false;v.done()}],['Back to the show',()=>v.walk('show')]])
  }
  choose()
  ui.close=()=>{cup.visible=false}
  return ui
 }
 const cup=new T.Group()
 for(const color of [0xd49645,0xc8dad9]){
  const b=batch(T,K.opaque,true),f=b.frame(0,0)
  pint(f,0,0,0,color)
  f.beam([.036,.112,0],[.048,.117,0],.029,0x8aaa32,10)
  cup.add(b.mesh('Highball and lime'))
 }
 cup.visible=false;v.group.add(cup)
 function action(id){
  if(id==='mix')return mixShow(v,music,mix)
  if(id==='show'||id==='balcony'){
   v.say('tsq_start',true)
   return listen(v,music,id==='show'?seats:gallery,id==='show'?'The Sinclair · Main floor':'The Sinclair · Mezzanine',
    [['Run sound',()=>v.walk('mix')]],'River Static')
  }
  if(id==='lobby'||id==='club')return drinks(id==='lobby')
  if(id==='roof'){
   v.say('tsq_roof',true)
   return listen(v,music,[
    [[10.789,5.132,17.339],[6.394,4.915,12.333],65],
    [[3.816,5.021,15.391],[12.283,4.959,11.699],74],
    [[4.344,5.494,10.518],[10.925,4.765,17.282],72]
   ],'Rooftop · 52 Church',[['Mezzanine',()=>v.walk('balcony')]],'River Static')
  }
  v.say('tsq_merch',true)
  const ui=actionBar(v,[],{pose:focus(v,[14.754,1.518,20.442],[17.524,1.708,20.184],57)})
  function offer(){
   ui.setTitle('River Static','Cambridge show edition','Merch table')
   ui.setButtons([['Tour shirt',()=>see(0)],['Seven-inch',()=>see(1)],['See the show',()=>v.walk('show')],['Step away',v.done]])
  }
  function see(record){
   ui.setTitle(record?'Lowell Line':'Tour shirt',record?'B-side  ·  Blue Hour at Weeks':'Natural, cranberry or forest','River Static')
   ui.pose=record?focus(v,[15.959,1.224,19.024],[17.145,1.043,18.985],34):focus(v,[16.122,1.923,20.747],[17.435,1.889,20.639],46)
   ui.setButtons(record?[['Play side A',()=>music.set(0)],['Play side B',()=>music.set(2)],['Back',back]]:[['Back',back]])
  }
  function back(){
   ui.pose=focus(v,[14.754,1.518,20.442],[17.524,1.708,20.184],57);offer()
  }
  offer()
  return ui
 }
 function step(dt,t,d){
  const on=v.current,p=v.g.onFoot
  const q=on&&p?v.plan.local(p.x,p.z):{d:0}
  const playAll=on&&(!v.busy||['show','balcony','mix','merch'].includes(v.task))
  const sound=playAll?max(.391,min(.851,(q.d-13)*.097)):.344
  music.step(dt,sound,mix.active?mix.gains:undefined)
  if(!on&&ready&&d>23)return
  fan(dt,t);consoleStep(dt,t)
  barkeep.step(dt,t,v.task==='lobby',v.task==='lobby'&&v.g.dialogue?.remaining>0)
  club.step(dt,t,v.task==='club',v.task==='club'&&v.g.dialogue?.remaining>0)
  play(dt,t,music)
  crowd(music.beat,q.a,q.d)
  ready=true
 }
 const leave=()=>music.leave()
 return {step,action,enter(){music.set(0);v.say('tsq_door')},capture:K.capture,leave,dispose(){leave();K.dispose()}}
}
