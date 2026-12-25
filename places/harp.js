import {passenger} from '../passengers.js'
import {fitout,finish as M} from './fitout.js'
import {slab,staircase,upperStory} from './duplex.js'
import {actionBar,focus,selection} from './actions.js'
import {stageCamera} from './shortSet.js'
import {patron} from './patrons.js'
import {woodChair,telly,backbar,longBar,liquor} from './saloon.js'
import {flatDoor,terminal,pint,shakers,redExit} from './diner.js'
import {type} from './redSign.js'
import {harpMark,portland,corner} from './causeway.js'
import {screens} from './sports.js'
import {shootout} from './shootout.js'
import {trivia} from './sessionFood.js'
import {wash,audience} from './lighting.js'
import {cuts,musician} from './stereo.js'

const {sin,cos,PI,hypot,abs,max,min,round}=Math
const black=0x222127,coal=0x353133,steel=0xb5b0ac,copper=0xad6242,walnut=0x4e2918,honey=0x874e2d
const white=0xc6bbb3,ice=0xebebe7,brass=0xba9757
const H=3.916,left=-9.968,right=5.772,back=26.016,barX=-3.474,barD=9.229
function tube(f,x,z,r,h,col,finish=M.steel){
 f.lathe(x,z,[[r,0],[r,h],[0,h]],col,16,finish)
}
function post(K,x,z){
 const {f}=K
 f.lathe(x,z,[[.196,0],[.196,.093],[.163,.134],[.148,.157],[.148,H-.312],[.154,H-.292],
  [.163,H-.291],[.167,H-.179],[.222,H-.091],[.237,H]],copper,22,M.chrome)
 for(const y of [.276,.929,2.985,H-.32])f.lathe(x,z,[[.147,y],[.155,y+.012],[.151,y+.031],[.148,y+.045]],brass,16,M.chrome)
 K.shadow(x,-z,.446,.421,.64,.197)
}
function can(f,x,z,y,hue=0xffe0ad){
 f.lathe(x,z,[[0,y-.024],[.053,y-.024],[.058,y-.026,0xb3a99b,M.chrome],[.066,y-.021,black,M.paint],[.067,y+.001,black,M.paint]],hue,12,M.bulb)
}
function ceiling(K,L,R,F,B,h,up=false){
 const {f}=K
 const w=R-L,dep=B-F
 f.block((L+R)/2,h,-(F+B)/2,w,.108,dep,up?0x50504f:0x7f7974,M.felt)
 const nx=round(w/.612),ny=round(dep/1.221)
 for(let i=1;i<nx;i++)f.block(L+i*w/nx,h-.018,-(F+B)/2,.026,.021,dep,0x424041,M.enamel)
 for(let j=1;j<ny;j++)f.block((L+R)/2,h-.022,-F-j*dep/ny,w,.026,.024,0x474544,M.enamel)
 for(let i=1;i<nx;i+=4)for(let j=1;j<ny;j+=2){
  const x=L+(i+.5)*w/nx,z=-F-(j+.5)*dep/ny
  if((i+j*3)%7===1){
   f.block(x,h-.066,z,.568,.067,.543,0x585658,M.steel)
   for(let n=0;n<8;n++)f.block(x,h-.078,z+(n-3.5)*.06,.494,.017,.036,black)
  }else can(f,x,z,h)
 }
}
function shell(K,v){
 const {f,g,B,G,art}=K
 f.block((left+7.462)/2,-.113,-(back-.093)/2,7.462-left,.113,back+.093,0xbe844d,M.plank)
 slab(f,[-15.731,left,8.054,15.992],-.113,.113,0xbe844d,M.plank,v.plan.flight)
 f.block(-13.096,-.113,-20.834,6.256,.113,9.684,0xbe844d,M.plank)
 ceiling(K,left,right,0,back,H)
 ceiling(K,-16.413,left,8.074,back,H)
 f.block(6.551,H,-1.924,1.595,.11,4.051,0x4c4a4a)
 // The existing corner bank and separate service bay wrap the main room.
 for(const [x,z,w,d,col,tex] of [
  [left,-4.004,.146,8.211,white,M.brick],[-12.786,-8.015,5.786,.191,white,M.brick],
  [6.553,-3.23,1.849,.237,white,M.brick],[7.372,-1.625,.154,3.381,black],
  [right,-14.444,.187,23.618,white,M.brick],[1.97,-16.933,.143,10.219,white,M.brick],[3.818,-12.616,3.712,.209,white,M.brick],
  [3.764,-21.96,3.631,.234,white,M.brick],[-10.1,-20.978,.174,10.072,0x505358,M.brick],
  [-13.178,-16.436,6.193,.214,0x424348,M.bead],[-5.285,-back,21.617,.214,0x252328,M.bead]
 ])f.block(x,-.025,z,w,H+.05,d,col,tex??0)
 for(const [x,z,w,d]of [[right-.047,-6.122,.177,12.305],[1.914,-16.958,.18,9.952],[left+.018,-4.164,.157,8.127],[-10.047,-21.172,.18,9.551]]){
  f.block(x,0,z,w+.081,1.148,d,walnut,M.bead)
  for(const y of [.09,.861,1.115])f.block(x,y,z,w+.112,.095,d,coal,M.oakZ)
 }
 for(const [l,r]of [[-9.679,-7.024],[-4.785,-1.425],[-.81,5.241],[5.761,7.317]])g.panel((l+r)/2,.766,.039,r-l,3.195,0xc4d2d5)
 // The glazed doors are on the outer side of the carpeted windbreak.
 for(const s of [-1,1]){
  const x=-5.914+s*.466
  for(const k of [-1,1])f.block(x+k*.43,0,-.712,.077,2.432,.117,black,M.steel)
  for(const h of [0,1.047,2.228])f.block(x,h,-.715,.891,.154,.11,black,M.steel)
  g.panel(x,.117,-.706,.781,2.161,0xb7c7cc)
  f.block(x-.315*s,.816,-.788,.037,.59,.053,steel,M.chrome)
 }
 const sideWall=B.frame(left+.082,0,0,-1)
 for(let i=0;i<3;i++){
  const shirt=art.plate('Fan sweater '+i,182,216,(c,w,h)=>{
   const tone=['#19442d','#21222d','#672822'][i]
   c.fillStyle='#1b1b21';c.fillRect(0,0,w,h)
   c.fillStyle=tone;c.beginPath()
   for(const a of [[59,14],[37,30],[9,78],[42,92],[48,75],[40,194],[139,194],[132,75],[139,91],[172,78],[149,29],[121,14]])c.lineTo(...a)
   c.fill()
   c.fillStyle=i===1?'#dda53b':'#fff4e6';c.textAlign='center'
   c.fillRect(41,166,96,8)
   c.font='bold 19px Arial';c.fillText('BOSTON',91,52,96)
   c.font='900 89px Impact, Arial';c.fillText(['6','4','9'][i],91,139,93)
  })
  const a=2.376+1.837*i
  sideWall.block(a,1.52,.049,1.151,1.391,.077,coal,M.oak)
  shirt(sideWall,a,1.551,.092,1.078,1.325)
 }
 f.block(-5.914,.001,-1.434,2.071,.013,1.49,0x342f30,M.felt)
 redExit(B.frame(-5.934,-.847,-1,0),art,0,2.382,0)
 const span=hypot(portland[0]-corner[0],portland[1]-corner[1])
 const glass=G.frame(...portland,(corner[0]-portland[0])/span,(corner[1]-portland[1])/span)
 for(const [l,r] of [[14.006,17.945],[19.28,22.832],[24.102,27.483]])glass.panel((l+r)/2,.711,.023,r-l,H-.683,0xb2c1c3)
 for(let i=0;i<4;i++){
  const z=-10.48-4.655*i
  f.block(-15.51+i*-.227,0,z,.414,H,1.177,0xb3a59a,M.brick)
 }
 f.block(-15.442,0,-8.996,.198,H,2.186,white,M.brick)
 for(const y of [1.048,1.159])B.frame(-16.099,-16.917,.0517,.99866).block(0,y,0,14.412,.105,.317,walnut,M.oakZ)
 const side=B.frame(1.86,0,0,1)
 for(const [x,w]of [[-21,.97],[-13.563,1.073]])flatDoor(side,x,.051,w,coal)
 for(const [x,z]of [[-9.736,-8.187],[-9.837,-13.464],[-9.827,-19.482],[1.259,-2.892],[.17,-14.845],[.159,-20.787]])post(K,x,z)
 // Perimeter rails guard the floor opening in addition to the stair rail.
 const stair=v.plan.flight
 const sign=type(art,'D J    /    DOWNSTAIRS','#fff6d7','800',309,58,'#292520')
 for(const s of [-1,1]){
  const x=stair.x+s*(stair.span+.153)
  for(let i=0;i<=43;i++)f.block(x,.006,-stair.d-stair.run*i/43,.029,1.019,.029,black,M.steel)
  f.block(x,1.009,-stair.d-stair.run*.5,.081,.059,stair.run+.098,walnut,M.oakZ)
 }
 const end=stair.d+stair.run
 for(let j=-5;j<=5;j++)f.block(stair.x+.148*j,0,-end,.032,1.039,.035,black)
 f.block(stair.x,.99,-end,1.645,.079,.143,walnut,M.oak)
 f.block(stair.x,2.474,-stair.d,1.721,.273,.093,black)
 for(let i=-1;i<2;i+=2)f.block(stair.x+i*.693,2.701,-stair.d,.016,H-2.671,.034,black)
 sign(f,stair.x,2.479,-stair.d+.051,1.675,.26)
 K.shadow(-3.598,9.153,7.522,7.51,.65,.395)
 K.shadow(-11.373,12.067,2.48,7.371,.67,.61)
 for(const x of [-6.816,-2.857,.692,4.842]){
  for(const d of [2.157,7.693,12.331])K.lamp(x,3.248,d,.94)
 }
 K.lamp(-12.018,2.844,9.446,1.148)
 K.lamp(-14.421,3.119,14.423,.887)
}
function pintRow(f,x,z,start,n=16){
 f.lathe(x-.893,z,[[.058,1.069],[.052,1.43],[.047,1.499]],steel,12,M.chrome)
 f.lathe(x+.893,z,[[.058,1.069],[.052,1.43],[.047,1.499]],steel,12,M.chrome)
 f.beam([x-.891,1.461,z],[x+.891,1.461,z],.059,steel,12)
 for(let i=0;i<n;i++){
  const a=x+(i-(n-1)*.5)*1.693/n
  const col=[0xd4be7d,0x403733,0xcc5b26,0x337c63,0x66372a,0x22262b,0xd8c7b7,0x498ac0][(start+i)%8]
  const y=1.465+i%4*.017
  f.block(a,1.337,z+.057,.034,.134,.067,steel,M.chrome)
  f.beam([a,1.446,z+.059],[a,y+.126,z+.088],.013,black)
  f.block(a,y+.076,z+.081,.041,.101,.047,col,M.enamel)
  f.block(a,y+.119,z+.106,.037,.04,.009,ice)
 }
}

function highTop(K,x,d,w=.841,chairs=2,id=0,customers=0){
 const {f,B}=K,z=-d
 f.block(x,1.008,z,w,.064,.739,walnut,M.oak)
 f.block(x,.985,z,w-.079,.031,.694,coal)
 for(const u of w>1.62?[-w*.306,w*.306]:[0]){
  tube(f,x+u,z,.062,1.014,black)
  tube(f,x+u,z,.271,.037,black)
  f.lathe(x+u,z,[[.209,.036],[.071,.092]],black,16)
 }
 if(id%3===2)shakers(f,x,z,1.072)
 for(let i=0;i<chairs;i++){
  const s=(i%2)*2-1,u=x+w*((Math.floor(i/2)+.5)/Math.ceil(chairs*.5)-.5)
  const q=B.frame(u,z+s*.582,s,0)
  woodChair(q,0,0,true,walnut)
  if(customers>>i&1){
   pint(q,.123,1.073,-.352,id%2?0xd88828:0x401c12)
   const seed=id*7+i+233
   passenger(B,q,0,.835,0,seed,{size:.916+.068*(i%2),gaze:.307,pose:i%3===1?'phone':'',shorts:false,indoor:true,
    coat:seed%4===0?0x233b32:seed%2?0xe1ac2a:0x242125})
  }
 }
 K.shadow(x,d,w+.129,1.381,.626,.286)
}
function island(v,K,frames){
 const {f,B,art}=K
 const badge=harpMark(art,'#fafafa','#151517')
 for(let j=0;j<4;j++){
  const theta=PI*.5*j,w=j%2?4.881:5.957
  const base=B.frame(barX,-barD,cos(theta),sin(theta))
  const z=j%2?3.268:2.095
  longBar(base,0,z,w,{c:0x40231b,top:0xe5dfd8,stone:true,n:j===1?4:j===3?0:7,turned:true})
  if(j===3)for(let i=0;i<5;i++)woodChair(i===1?B.frame(.52,-8.254,-.763,.646):B.frame(.52,-barD-(i-2)*w/5,0,-1),0,0,true,0x40231b)
  for(const s of [-1,1])pint(base,s*w*.282,1.071,z+.251,s===1?0x462614:0xcb7923)
  if(j===1)terminal(base,-1.754,1.072,z-.027)
  if(j%2===0){
   pintRow(base,-1.081,z-.209,j*3)
   terminal(base,1.424,1.072,z-.11)
   for(const a of [-2.615,-.723,.723,2.615]){
    base.block(a,1.057,z,.074,H-1.047,.074,brass,M.steel)
    base.block(a,2.276,z,.108,.075,.109,coal)
   }
   base.block(0,2.411,z,5.438,1.125,.218,black,M.enamel)
   const t=telly(base,0,2.972,z+.113,1.713)
   badge.face(t)
   for(const x of [-1.811,1.811])frames.push(telly(base,x,2.972,z+.113,1.769))
   for(const a of [-1.784,1.784]){
    base.block(a,2.333,z,1.797,.081,.271,walnut,M.oak)
    for(const x of [-.611,0,.611])can(base,a+x,z,2.324)
   }
  }
  if(j%2){
   post(K,barX-sin(theta)*z,-barD-2.276)
   post(K,barX-sin(theta)*z,-barD+2.276)
  }
 }
 f.block(barX,0,-barD,3.91,1.131,1.078,black,M.steel)
 for(const s of [-1,1]){
  const q=B.frame(barX,-barD,s,0)
  for(let j=0;j<3;j++){
   const z=.542-j*.173,y=1.117+j*.181
   q.block(0,y-.149,z,3.971,.16,.201,walnut,M.oak)
   q.block(0,y-.022,z+.111,3.86,.029,.018,0xffcf79,M.lit)
   for(let i=0;i<26;i++){
    if(i%7===1&&j===2)continue
    liquor(q,(i-12.5)*.143,y+.011,z,i*(1+j)+j)
   }
  }
 }
 for(const x of [barX-1.101,barX+1.101])tube(f,x,-barD,.051,H,black)
 f.block(barX,2.056,-barD,4.463,.115,1.193,honey,M.oak)
 for(let i=0;i<10;i++)can(f,barX+(i%5-2)*.891,-barD+(i<5?.431:-.431),2.053)
 // Side TVs above the returns. A single four-way broadcast atlas also
 // feeds the doorway and wall sets without an extra render per screen.
 for(const s of [-1,1]){
  const side=B.frame(barX,-barD,0,s)
  for(const a of [-.891,.891])frames.push(telly(side,a,2.962,3.212,1.711))
  for(const a of [-1.672,1.672])side.block(a,2.381,3.207,.048,1.571,.048,black)
 }
 const entry=B.frame(-5.888,-1.165,-1,0)
 for(const s of [-1,0,1]){
  const q=telly(entry,s*1.687,3.126,0,1.62)
  if(s)frames.push(q)
  else badge.face(q)
 }
 // The fan has a place on the end stool and turns toward you.
 const Danny=patron(v,624,.512,8.254,3.945,{name:'Danny',y:.839,build:1.182,
  hair:0x39251d,skin:0xd48b66,beard:14,cap:0x25232a,scarf:0xeab323,style:'denim',tee:0xdead2b,coat:0x222630,pants:0x233853})
 const barkeep=patron(v,714,-4.237,7.927,PI,{standing:true,name:'Server',skin:0x8e4f32,hair:0x211815,
  long:true,bun:true,uniform:'THE HARP',coat:0x221e23,style:'tee',pants:0x31313a})
 for(const [j,x,z,yaw]of [[0,-4.338,6.414,0],[1,-1.787,6.414,0],[2,-6.027,6.414,0],
  [3,-7.486,10.436,-1.57],[4,-7.486,8.024,-1.57],[6,-2.61,12.049,PI],[7,-3.474,12.049,PI],[8,.518,10.207,1.569]]){
  passenger(B,f,x,.831,-z,45547+j,{turn:yaw,shorts:false,indoor:true,pose:j===0?'phone':'',gaze:j%2?.675:-.414,
   coat:[black,0xc29d3c,0x912519,0x2e414f][j%4]})
 }
 return (dt,t)=>{
  Danny.step(dt,t,v.current&&v.task!=='shoot',v.g.dialogue?.active?.startsWith('harp_'))
  barkeep.step(dt,t,v.current&&v.task==='tv',sin(1.6*t)>.4)
  barkeep.root.position.x=-3.438+1.078*sin(t*.502)
 }
}
function star(K,x,d,y){
 const {f}=K
 const z=-d
 f.block(x,y,z,.021,H-y,.021,black)
 for(let i=0;i<23;i++){
  const a=i*2.4,h=2*(i+.5)/23-1,b=Math.sqrt(1-h*h)
  const axis=(len)=>[x+b*cos(a)*len,y+h*len,z+b*sin(a)*len]
  f.beam([x,y,z],axis(.367),.012,brass,6)
  f.beam(axis(.361),axis(.418),.023,copper,6)
  const [u,w,r]=axis(.451)
  f.lathe(u,r,[[0,w-.049],[.042,w-.031],[.048,w],[.04,w+.028],[0,w+.046]],0xffcf92,7,M.bulb)
 }
 K.lamp(x,y,d,1.467)
}
function hall(v,K,frames){
 const {f,B,G,art}=K
 const port=B.frame(-12.287,0,0,1),glass=G.frame(-12.287,0,0,1)
 backbar(K,port,glass,-12.226,0,6.762,1.041,2.467,honey,3)
 longBar(port,-12.325,1.312,6.733,{top:0xe8e0dc,stone:true,c:walnut,n:6,turned:true,handles:9})
 const rightWall=B.frame(right-.157,0,0,1)
 rightWall.block(-6.218,.983,.193,11.536,.064,.435,honey,M.oak)
 for(let i=0;i<4;i++){
  const a=-2.441-2.73*i
  frames.push(telly(rightWall,a,2.467,.126,1.857))
  highTop(K,3.67,2.373+i*2.571,2.077,6,15+i,[37,10,31,16][i])
 }
 for(const x of [-8.443,-3.124,-1.352,.477,2.279,4.251,6.474])highTop(K,x,1.713,1.051,2,round(x*2),x>.7?3:0)
 for(const [x,d,index]of [[-6.211,16.435,1],[-2.285,16.435,2],[-6.211,20.755,3],[-2.285,20.755,4]]){
  const k=index*17+1
  highTop(K,x,d,3.617,8,k,[0,153,30,58,198][index])
  for(const a of [-1.264,1.264])star(K,x+a,d,3.078)
 }
 for(const d of [14.099,18.633,22.747]){
  for(const y of [3.63,3.833])f.beam([-9.983,y,-d],[1.986,y,-d],.026,black)
  for(let i=0;i<37;i++){
   const x=-9.987+i*.324
   f.beam([x,i%2?3.63:3.833,-d],[x+.324,i%2?3.833:3.63,-d],.016,black)
  }
  for(let x=-9.08;x<1;x+=1.865){
   f.block(x,3.407,-d,.164,.22,.182,coal)
   can(f,x,-d,3.402)
  }
 }
 const side=B.frame(-10,0,0,-1)
 for(let j=0;j<3;j++)frames.push(telly(side,17.407+2.536*j,2.531,.057,1.838))
 const gang=B.frame(-4.003,-24.382)
 gang.block(0,.01,0,10.478,.402,1.68,black,M.bead)
 for(let j=0;j<3;j++)gang.block(0,.194+j*.126,.373-.284*j,3.172,.104,1.21,coal,M.oak)
 for(const a of [-4.107,4.112]){
  gang.block(a,.403,-.026,1.094,3.507,.811,coal,M.bead)
  for(const y of [1.054,1.93,3.061]){
   gang.block(a,y-.398,.4,.809,.818,.073,black,M.steel)
   for(const s of [-1,1])gang.beam([a+s*.183,y,.433],[a+s*.183,y,.471],.171,0x141419,14)
  }
 }
 const frame=telly(f,-3.999,2.194,-25.146,5.668)
 frames.push(frame)
 for(const x of [-7.434,-.609]){
  const stripe=type(art,'BOSTON','#fff2dc','900',192,71,'#2a2b2e')
  stripe(f,x,2.097,-24.481,1.024,.389)
 }
 return shootout(v,frame)
}

export function clubRig(f,x,y,z,r=1){
 for(const side of [-1,1]){
  const a=x+side*r*.309
  f.block(a,y,z,.419*r,.086*r,.428*r,black,M.enamel)
  f.lathe(a,z,[[.134*r,y+.083*r],[.129*r,y+.109*r],[.101*r,y+.114*r],
   [.017*r,y+.115*r],[0,y+.116*r]],steel,24,M.chrome)
  f.lathe(a,z,[[.116*r,y+.114*r],[.115*r,y+.125*r],[.047*r,y+.126*r],[0,y+.127*r,side>0?0xc34c23:0x8253d1,M.lit]],black,24,M.enamel)
  f.block(a+.154*r,y+.078*r,z-.014*r,.023*r,.016*r,.156*r,coal)
  for(let i=0;i<8;i++)f.block(a+(i%4-1.5)*.069*r,y+.086*r,z+(.148+.033*Math.floor(i/4))*r,
   .061*r,.011*r,.027*r,[0xf97732,0x389be0,0x44b791,0xbc65da][i%4],M.bulb)
 }
 f.block(x,y,z,.205*r,.094*r,.427*r,0x202126,M.steel)
 for(let j=0;j<4;j++){
  const X=x+(j-1.5)*.045*r
  for(let i=0;i<5;i++)f.block(X,y+.097*r,z+(.037*i-.157)*r,.019*r,.024*r,.016*r,steel,M.steel)
  f.block(X,y+.095*r,z+.093*r,.018*r,.006*r,.126*r,0x101116)
  f.block(X,y+.108*r,z+(.083+sin(j)*.042)*r,.037*r,.021*r,.015*r,ice)
 }
}
function club(v){
 const q=upperStory(v),L=-12.148,R=4.766,F=5.423,D=25.728,Y=3.24
 const K=fitout(q.group,[L,R,F,D,Y],{probe:[-4.762,1.921,-16.078],windows:[0,0,0,0],warm:0xffbe97,exposure:.731})
 const {B,f,G,art}=K
 const flight=v.plan.flight
 slab(f,[L,R,F,D],Y,.137,0x171521,M.felt,flight)
 f.block((L+R)/2,-.119,-(F+D)/2,R-L,.12,D-F,0x875539,M.plank)
 for(const [x,z,w,d]of [[L,-15.559,.207,20.592],[R,-15.559,.194,20.476],[-3.663,-F,17.033,.224],[-3.663,-D,17.035,.207]]){
  f.block(x,0,z,w,Y,d,0x503337,M.brick)
  f.block(x,.013,z,w+.086,1.091,d,0x38232d,M.bead)
  f.block(x,1.07,z,w+.114,.027,d+.113,0xe83759,M.lit)
 }
 staircase(K,{...flight,d:flight.d+flight.run,run:-flight.run,rise:-flight.rise},{color:0x45332d,cap:black})
 const right=B.frame(R-.082,0,0,1),glass=G.frame(R-.082,0,0,1)
 backbar(K,right,glass,-14.431,0,9.248,.994,2.818,0x342833,3,183)
 longBar(right,-14.428,1.304,9.087,{handles:10,c:0x44272a,top:0x614330,n:9,turned:true})
 const rear=B.frame(-.38,-5.613,-1,0)
 for(let i=0;i<4;i++)flatDoor(rear,(i-1.5)*1.192,0,1.131,coal)
 type(art,'C O A T    C H E C K','#ff6d85','bold',314,46)(rear,0,2.374,.036,3.714,.319)
 rear.block(0,.034,1.732,7.644,1.056,.44,0x2b1823,M.oak)
 rear.block(0,1.089,1.732,7.856,.073,.568,coal,M.marble)
 for(const d of [8.432,10.614,12.842])highTop(K,-7.624,d,2.481,6,258,22)
 for(const d of [17.149,19.454,21.923,23.651])highTop(K,-10.523,d,1.872,4,132,3)
 for(const x of [-7.995,-2.155])for(const d of [9.586,18.816])K.lamp(x,2.738,d,1.213)
 for(const z of [-9.196,-15.17,-21.47]){
  for(let y of [2.967,3.158])f.beam([-11.954,y,z],[4.619,y,z],.041,black)
  for(let i=0;i<37;i++){
   const a=i*.416-11.696
   f.beam([a,i%2?2.961:3.147,z],[a+.416,i%2?3.147:2.961,z],.021,black)
   if(i%3===0){
    f.block(a,2.781,z,.168,.24,.217,black)
    f.lathe(a,z,[[0,2.768],[.065,2.768],[.066,2.796]],i%6?0xe85bd0:0x7266f9,10,M.bulb)
   }
  }
 }
 const stage=B.frame(-3.285,-22.972)
 stage.block(0,0,0,6.894,.377,3.876,coal,M.bead)
 stage.block(0,.339,1.924,6.887,.047,.066,0xd42788,M.lit)
 stage.block(0,.377,1.089,3.81,.932,.688,black,M.steel)
 stage.block(0,1.314,1.089,3.852,.037,.771,coal,M.enamel)
 clubRig(stage,0,1.354,1.019,1.238)
 const mark=harpMark(art,'#fff1ed','#292332')
 mark(stage,0,.452,1.452,2.141,.761)
 mark(stage,0,1.144,-2.013,3.907,1.468)
 for(let i=-13;i<=13;i++){
  const x=i*.371
  const h=2.105+.531*sin(i*3.073+.2)+.38*sin(i*7.896-2)
  stage.block(x,.054,-2.292,.196,h,.117,0x191429)
  stage.block(x,.113,-2.22,.027,h-.081,.051,abs(i)%2?0x2925dc:0xff4677,M.bulb)
 }
 for(let i of [-1,1])for(let j=0;j<3;j++){
  const a=i*2.676,y=.38+j*.784
  stage.block(a,y,1.255,.809,.777,.781,0x13131a,M.enamel)
  for(const s of [-1,1])stage.beam([a+s*.169,y+.417,1.644],[a+s*.169,y+.417,1.68],.145,0x352c3e,17)
  stage.block(a,y+.109,1.66,.321,.093,.032,black)
 }
 const spin=wash(K,[-5.117,2.793,-21.427],[-.776,2.793,-21.427],13)
 const dance=audience(q,K,[[-6.11,-17.3,-.03],[-4.125,-18.347,-1.257],[-3.114,-18.169,1.084],[-6.115,-16.091,PI],
  [-1.358,-16.62,.179],[-1.707,-17.527,2.641],[-2.814,-16.489,.451],[-3.838,-15.562,-.466],[-5.314,-15.473,1.969],
  [-1.065,-13.708,-1.24],[-.317,-13.073,2.367],[-1.843,-11.464,1.21],[-3.164,-12.117,0],[-.535,-19.77,1.297]])
 const dj=patron(q,383,-3.266,22.412,PI,{standing:true,name:'DJ',y:1.227,skin:0x99573a,hair:0x211824,
  coat:0xa95396,tee:0xfff7dd,long:true,pose:'wave',fill:.522})
 K.lamp(-3.571,2.625,21.446,1.786)
 K.finishUp('Causeway · lower level')
 const music=musician(v)
 music.play(3)
 let beat=0
 function step(dt,t){
  const p=v.g.onFoot,on=p?.level===1
  if(!v.current||!on&&!v.busy)return
  if(on||v.task==='dj'||v.task==='party')music.step()
  beat+=dt*cuts[music.track].bpm/60
  const rhythm=.5+.5*sin(beat*PI*2)
  const eye=on&&!v.busy&&p?q.plan.local(p.x,p.z):null
  spin(t,rhythm);dance(beat,eye?.a,eye?.d)
  dj.step(dt,t)
  dj.root.position.y+=.05*rhythm
  dj.root.rotation.z=.091*cos(beat*PI)
 }
 const views=[
  [[-3.264,1.824,19.394],[-3.184,1.648,22.242],49],
  [[.173,1.725,10.426],[-3.42,1.424,20.591],57],
  [[-2.386,2.554,22.415],[-3.496,1.03,15.708],63]
 ]
 function open(booth){
  const camera=stageCamera(q,booth?views:views.slice(1).concat(views.slice(0,1)))
  const sound=v.sound
  function cue(){
   sound.tone(197,.185,.441,0,94,'triangle')
   sound.rush(3090,.967,.216,.219)
  }
  function cut(){
   sound.rush(1779,1.527,.186,.275)
   for(let i=0;i<3;i++)sound.tone(i===1?168:758,.097,.149,i*.133,i===1?786:165,'triangle')
  }
  const ui=actionBar(v,[],{pose:camera.pose,step(){
   if(music.track!==last||enabled!==sound.enabled)menu()
  },hotkey(code,repeat){
   if(code==='Space'){if(!repeat)cue();return true}
   if(code==='KeyX'){if(!repeat)cut();return true}
  }})
  let last,enabled
  function menu(){
   last=music.track;enabled=sound.enabled
   const song=cuts[music.track]
   ui.setTitle(song.name,song.band+'   ·   '+song.bpm+' bpm','The Harp   /   Lower level')
   ui.setButtons([['Next track',()=>{music.play((last+1)%cuts.length);beat=0;menu()}],['Kick  [Space]',cue],
    ['Scratch  [X]',cut],['Camera '+(camera.seat+1)+'/3',()=>{camera.cycle();menu()}],
    [enabled?'Mute':'Sound on',()=>{v.listen();menu()}],['Step away',v.done]])
  }
  menu()
  return ui
 }
 return {open,step,K}
}

const sportsQuiz=[
 ['Who scored the flying goal in the 1970 Stanley Cup Final?','Bobby Orr','Ray Bourque','Gerry Cheevers','Orr left the ice after he beat St. Louis in overtime.'],
 ['Which college plays in the men’s Beanpot?','Northeastern','UMass Amherst','Tufts','The four schools are Boston College, BU, Harvard and Northeastern.'],
 ['Which train station sits beneath the Garden?','North Station','South Station','Back Bay','The commuter platforms are on the other side of Causeway Street.'],
 ['How many NBA championships did Bill Russell win as a player?','11','8','5','All eleven came with Boston.'],
 ['What shape is the Garden’s basketball court pattern?','Parquet squares','Long stripes','Chevron','The Celtics play on a patchwork of wood squares.'],
 ['In what year did the current arena open?','1995','1975','2005','Its doors opened on September 30, 1995.'],
 ['What color is the high left-field wall at Fenway?','Green','Red','Blue','Wally shares a name with the Green Monster.'],
 ['Who plays home hockey on the other side of the street?','Bruins','Patriots','Revolution','This part of Causeway Street fills up with black and gold.'],
 ['Which team lost to Boston on that overtime goal in 1970?','St. Louis','Montréal','Toronto','The Bruins beat the Blues in four straight games.'],
 ['Which sport is the Beanpot best known for?','Ice hockey','Basketball','Lacrosse','A four-school college hockey tournament takes over the Garden.'],
 ['When did Fenway Park open?','1912','1901','1946','The first home opener took place in April 1912.']
]
export function harpRoom(v){
 const K=fitout(v.group,[-16.272,5.797,0,back,H],{sheet:1024,probe:[-5.696,1.653,-4.771],windows:[.968,0,.05,.519],exposure:1.174})
 const frames=[]
 shell(K,v)
 const fans=island(v,K,frames)
 const open=hall(v,K,frames)
 const television=screens(v,frames)
 const lower=club(v)
 K.finishUp('The Harp · copper pillars and marble island')
 function fan(){
  v.say('harp_screen',true)
  function go(id){v.walk(id)}
  const ui=selection(v,'Ask Danny',[
   ['Take a shot',()=>go('shoot'),'Face Montréal’s goalie on the big screen'],
   ['A little advice?',()=>v.say('harp_tip',true)],
   ['Pub quiz',()=>go('quiz')],
   ['How’s the game?',()=>v.say('harp_basket',true)],
   ['What’s downstairs?',()=>{v.say('harp_club',true);go('party')}],
   ['Leave the bar',v.done]],{pose:focus(v,[1.691,1.529,7.687],[.465,1.345,8.001],54),tag:'North Station   /   Pre-game'})
  return ui
 }
 function action(id){
  if(id==='fan')return fan()
  if(id==='tv')return television.watch()
  if(id==='quiz')return trivia(v,sportsQuiz,{hello:'harp_trivia',won:'harp_good',eye:[-8.81,1.666,16.053],target:[-6.376,1.393,15.759]})
  if(id==='shoot')return open()
  if(id==='window'){
   v.say('harp_street')
   const pose=focus(v,[.681,1.434,1.028],[3.044,2.593,-16.353],67)
   return actionBar(v,[['Step back',v.done]],{pose})
  }
  if(id==='dj'||id==='party')return lower.open(id==='dj')
 }
 function step(dt,t,d){
  television.step(dt,t,d)
  if(d>32&&!v.current)return
  fans(dt,t);lower.step(dt,t)
 }
 return {step,action,enter:()=>v.say('harp_hi'),capture(renderer){
  K.capture(renderer)
  if(v.current)lower.K.capture(renderer)
 },dispose(){K.dispose();lower.K.dispose()}}
}
