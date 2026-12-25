import {rect,ink} from '../../panels.js'
import {paint as p} from './kit.js'
import {bench,furniture} from './platform.js'
import {curtain,entrance,faregates,flag,handrail,lift,stairs,vault} from './structures.js'
import {layover} from './transfers.js'

const {sin,cos,PI,hypot}=Math
const navy=0x184e78,ocean=0x245d89,pale=0xa3bac8,inkBlue=0x183e61
const brick=0xac5941,brown=0xa87a5f,blue='#124b88',white='#f6f5e9'
const sides=[-1,1]
const landing=5.693

// Illustrated timelines for the long brick wall. All of the images are
// hand-drawn shapes on the station atlas, including the high window print.
function posters(art){
 const history=[
  ['1904','East Boston Tunnel','#17577a'],
  ['1923','East Boston Airport','#25517c'],
  ['1952','Airport Station','#8e4635'],
  ['2004','A new station','#2d766e']
 ]
 return history.map(([year,text,sky],i)=>art.plate('history'+i,193,212,(c,w,h)=>{
  rect(c,0,0,w,h,'#efe1c5')
  rect(c,8,8,w-16,122,sky)
  if(i%2){
   c.fillStyle='#deba64';c.beginPath();c.arc(57,53,26,0,2*PI);c.fill()
   c.save();c.translate(91,69);c.rotate(-.32)
   c.beginPath()
   for(const [x,y] of [[-63,-17],[-56,-17],[-32,-4],[-7,-4],[-20,-47],[-10,-47],[14,-5],[46,-5],[63,0],[48,5],[12,6],
    [-12,41],[-21,41],[-7,5],[-33,5],[-59,16],[-63,16],[-54,2]])c.lineTo(x,y)
   c.closePath();c.fillStyle=white;c.fill();c.restore()
  }else{
   for(const [r,col] of [[63,'#b2b7a4'],[55,'#28383c']]){
    c.beginPath();c.arc(96,94,r,PI,2*PI);c.fillStyle=col;c.fill()
    rect(c,96-r,94,2*r,29,col)
   }
   rect(c,63,58,66,53,'#e2bd59',9)
   for(const x of [69,99]){
    rect(c,x,66,23,26,'#2c444f')
    rect(c,x+8,97,8,8,white,3)
   }
   rect(c,60,108,72,8,'#754b39')
   for(const x of [71,115])rect(c,x,116,7,13,'#b7aa93')
  }
  ink(c,year,14,154,30,w-27,sky,'900','left')
  ink(c,text,14,179,16,w-23,'#24272a','bold','left')
  ink(c,'EAST BOSTON   /   HARBOR',14,198,10,w-27,sky,'bold','left')
 }))
}

function higlass(art){
 return art.plate('routes',528,109,(c,w,h)=>{
  for(let i=0;i<11;i++){
   const x=w*i/11
   c.beginPath();c.moveTo(x-107,h+15)
   c.bezierCurveTo(x-51,h-73,x-36,52,x+91,-5)
   c.strokeStyle=['#abdce0','#668dc2','#efc067','#488bb2'][i%4]
   c.lineWidth=i%3?3:7;c.stroke()
   c.beginPath();c.arc(x,58+22*sin(4.217*i),11,0,2*PI);c.stroke()
  }
 })
}

function lower(k){
 const {art}=k
 const labels=posters(art)
 for(const dir of sides){
  const f=k.frame(0,8.291*dir,0,-dir)
  f.block(0,-.262,0,98.039,3.379,.172,brick,2)
  f.block(0,-.172,.011,98.105,.535,.246,p.granite,4)
  f.block(0,3.021,0,98.111,.25,.246,p.putty)
  for(let j=-7;j<=7;j++){
   const a=j*6.761
   const g=f.move(a,0,.177)
   g.block(0,-.012,0,.206,3.381,.251,brown,2)
   for(const t of sides)g.detail.block(.136*t,0,0,.028,3.197,.273,p.putty)
   if(j%2===0)continue
   const plate=labels[(j+7)%8/2]
   for(const t of sides){
    g.block(t*1.619,.586,.037,1.78,2.039,.086,p.iron)
    plate(g,t*1.619,.65,.084,1.701,1.897)
   }
  }
  // The last 20 metres tuck below the highway. End canopies stay to
  // the platform side of both the moving car and the conductor bar.
  for(const t of sides){
   const c=k.frame(t*39,dir*6.047)
   c.block(0,3.522,0,20.262,.187,4.928,0xcdd4d4,6)
   c.block(0,3.686,0,20.316,.058,4.988,navy)
   for(const q of sides)c.block(0,3.456,q*2.461,20.287,.226,.134,ocean)
   k.strip(c,0,3.237,-1.106*dir,19.992,.124,.179,.784,0xf4faff)
   for(let j=-2;j<=2;j++){
    c.block(j*4.741,0,1.916*dir,.213,3.444,.219,ocean,6)
    c.block(j*4.741,3.287,0,.173,.206,4.716,navy)
    c.beam([j*4.741,2.461,dir*1.916],[j*4.741,3.372,dir*.296],.082,navy,5)
   }
  }
  const signals=k.cross(dir*42.904,dir*3.881,0,-dir)
  signals.block(0,2.751,0,.716,.573,.083,p.coal)
  art.label('PANS',dir>0?'DOWN':'UP','#e7b93e','#14181e',113)(signals,0,2.779,.049,.676,.516)
  signals.detail.block(0,3.302,0,.066,.319,.06,p.alum)
 }
 furniture(k,{height:3.335,names:[-42.379,-30.91,-3.825,3.167,31.107,42.183],
  sets:[-37.215,-25.759,25.629,36.78],board:[-43.742,-32.311,-18.118,-3.071,17.831,31.981,43.876],finish:0x7c8383})
}

function upper(k){
 const f=k.frame()
 const art=higlass(k.art)
 vault(k.frame(0,0,9.934),58.682,18.345,4.443,
  {sky:.347,rib:navy,color:0xbec8c8,step:5.542,n:16})
 for(const t of sides){
  const g=k.frame(0,8.399*t,0,t)
  curtain(g.move(0,3.167,0),58.272,6.704,{rail:ocean,tint:0x98b6be,bottom:0,step:2.633})
  g.block(0,4.985,-.077,58.368,.737,.274,navy,6)
  // Printed clerestory lights above the tracks.
  for(let j=-1;j<=1;j++)art(g,j*18.342,6.104,.148,16.237,3.336)
  const end=k.cross(29.075*t,0,4.032,t)
  curtain(end,17.307,5.991,{rail:ocean,step:1.942,bottom:0})
  art(end,0,5.042,.092,15.063,3.158)
  end.block(0,-.117,0,17.777,.29,.363,navy)
  end.block(0,.374,0,7.548,.942,.241,inkBlue)
  k.art.face(end,0,.429,.138,7.323,.814)
  // Flange lines read as continuous blue rails from a moving cab.
  f.block(0,3.317,t*4.424,58.354,.169,.177,navy)
  f.block(0,3.358,t*7.696,58.327,.182,.222,navy)
  for(let j=-5;j<=5;j++){
   const a=5.575*j
   const post=k.frame(a,0,0,t)
   // Keep the posts off the stairs and the elevator doorways.
   if(Math.abs(a)>21.527){
    post.block(0,0,7.738,.281,9.796,.318,navy,6)
    post.block(0,0,7.731,.416,.386,.466,p.rail,6)
   }else post.block(0,5.587,7.762,.277,4.298,.279,navy,6)
   post.block(0,9.692,4.439,.266,.205,9.423,ocean)
   post.beam([0,7.828,7.731],[0,9.718,5.341],.129,ocean,5)
   post.beam([0,3.476,4.412],[0,9.738,4.412],.036,p.rail)
   k.strip(post,0,3.247,4.433,4.456,.106,.138,.484,0xf4faff)
   post.detail.beam([0,8.191,2.526],[0,13.748,2.526],.029,p.rail)
   post.detail.lathe(0,2.526,[[.063,8.488],[.383,8.183],[.395,8.084,p.rail],[.308,8.047,p.glow,16],
    [0,8.026,p.glow,16]],ocean,9)
  }
 }
}

function crossings(k){
 // The north passage is outside fare control. A second path with blue
 // screened balustrades connects both paid boarding areas.
 for(const [a,paid] of [[-7.364,false],[7.371,true]]){
  const f=k.cross(a,0,landing)
  const width=paid?5.89:4.087
  f.block(0,-.437,0,19.581,.443,width,p.steel,6)
  f.block(0,-.29,0,19.628,.268,width+.141,p.putty,5)
  for(const t of sides){
   const wall=f.move(0,0,width*.5*t,0,t)
   wall.block(0,-.417,.056,19.706,.178,.15,navy)
   wall.block(0,.031,.069,19.745,.153,.141,ocean)
   wall.glass.panel(0,.145,.033,18.933,1.157,p.sky)
   for(let j=0;j<=12;j++)wall.detail.block((j-6)*1.557,.099,.058,.066,1.247,.093,navy)
   wall.block(0,1.326,.077,19.598,.113,.128,p.alum)
   const span=paid?4.612:5.596
   wall.block(0,.204,.071,span+.12,.911,.172,p.coal)
   const face=paid?k.art.label('Airport Station','BLUE LINE',blue,white,324):
    k.art.label('To Bremen Street','PUBLIC WALKWAY',blue,white,332)
   face(wall,0,.259,.167,span,.793)
  }
 }
 for(const t of sides){
  lift(k,k.cross(.656,t*7.173,0,-1),1.813,landing,{metal:ocean,outer:p.sky})
  stairs(k.frame(21.689,t*7.267,0,-1),1.657,landing,11.371,{rail:p.alum,trim:p.rail})
  stairs(k.frame(-20.911,t*7.241),1.69,landing,11.504,{moving:true})
  const g=k.frame(-.227,t*7.296,landing)
  g.block(0,-.356,0,20.303,.347,2.245,p.putty,4)
  handrail(k,g.move(0,0,-1.083*t,0,-t),20.313,p.rail)
  for(const q of sides){
   const sign=k.cross(q*21.893,t*7.219,0,q)
   sign.block(0,2.638,0,1.935,.499,.106,p.iron)
   k.art.label(t>0?'Bremen Street':'Airport shuttles','',blue,white,235)(sign,0,2.663,.059,1.874,.426)
   for(const r of sides)sign.detail.block(r*.818,3.111,0,.048,.295,.062,p.rail)
  }
 }
}

function bremen(k){
 const y=k.ground(-17.89,17.76)
 const f=k.gate('bremen')
 const width=20.036
 f.block(-.811,-1.218,-4.561,width,1.221,9.312,p.granite,4)
 f.block(-.814,5.876,-4.52,width+.579,.247,9.97,p.alum,6)
 f.block(-.823,6.054,-4.538,width+.688,.181,10.129,navy)
 entrance(k,'bremen',{width:7.618,height:5.867,doors:2,board:k.art.face,address:'BREMEN STREET',
  metal:ocean,top:3.664,gates:false})
 faregates(f.move(0,.061,-3.757),2)
 for(const t of sides){
  const x0=3.769*t,x1=t<0?-10.815:9.174
  const out=t<0?2.627:3.683,L=hypot(x1-x0,out)
  const wing=f.move((x1+x0)*.5,0,out*.5,-out*t/L,Math.abs(x1-x0)/L)
  curtain(wing,L,5.839,{rail:navy,tint:p.sky,bottom:.604})
  curtain(f.move(x1,0,(out-9.346)*.5,t,0),out+9.346,5.849,{rail:ocean,bottom:.747})
  wing.block(0,5.716,0,L+.119,.32,.443,navy)
  for(const [X,Y,clr] of [[-.294,.171,p.granite],[5.871,6.047,p.alum]]){
   const v=(x,z,h)=>f.p(x,h,z)
   k.B.poly([v(x0,.001,Y),v(x1,0,Y),v(x1,out,Y)],clr)
   k.B.poly([v(x0,.001,X),v(x1,0,X),v(x1,out,X)],clr)
  }
  wing.detail.block(0,4.294,.073,L,.141,.135,p.glow,16)
  for(let j=0;j<5;j++)wing.detail.block(0,4.493+j*.234,.156,L,.109,.237,p.rail)
 }
 flag(k,f.move(-3.083,0,2.193))
 const walk=k.frame(1.377,10.918,landing)
 walk.block(0,-.889,0,27.286,.892,5.395,p.granite,4)
 curtain(walk.move(0,0,2.695),27.312,4.453,{rail:ocean,bottom:.633,tint:p.sky})
 walk.block(0,4.387,0,27.523,.304,5.795,navy,6)
 stairs(k.frame(-15.068,11.829,y),3.169,landing-y,1.164)
}


function directions(k){
 return k.art.plate('shuttles',295,166,(c,w,h)=>{
  rect(c,0,0,w,h,'#16283a')
  rect(c,0,0,w,34,blue)
  ink(c,'FREE AIRPORT SHUTTLES',10,18,19,w-21,white,'800','left')
  for(const [i,[route,label]] of [['22','Terminals A + B'],['33','Terminals C + E']].entries()){
   const y=39+i*46
   rect(c,7,y,47,39,'#f6d16b',4)
   ink(c,route,30,y+21,23,41,'#163754','900')
   ink(c,label,66,y+22,22,217,white,'700','left')
  }
  ink(c,'Rental Car Center   •   Blue Line',11,147,16,268,'#b9d7e8','600','left')
 })
}

function terminalHall(k){
 const gate=k.gate('buses')
 const h=k.ground(16.77,-40.42),L=22.293
 const f=k.frame(16.821,-29.291,h)
 f.block(0,-1.044,0,19.794,1.057,L,p.putty,5)
 for(const t of sides){
  const g=f.move(9.883*t,0,0,t,0)
  curtain(g,L,6.182,{rail:navy,tint:p.sky,bottom:.803,step:2.159})
  g.block(0,5.915,.073,L+.367,.41,.329,ocean)
  for(let j=0;j<=5;j++){
   const x=L*(j/5-.5)
   g.block(x,-.482,.121,.472,6.713,.396,ocean,6)
   g.block(x,-.56,.172,.912,2.458,.706,brick,2)
   g.detail.block(x,1.842,.171,.974,.121,.791,p.putty)
   g.beam([x,4.084,0],[x,6.021,-3.147],.146,navy,5)
   if(j!==5)k.strip(g,x+2.219,5.821,-3.072,3.582,.207,.348,.257,0xf4fbff)
  }
  gate.block(7.927*t,-.83,-.114,3.835,3.16,.41,brick,2)
  curtain(gate.move(7.963*t,2.291,0),3.804,3.902,{rail:navy,bottom:0})
 }
 vault(gate.move(0,6.199,-11.147,1,0),23.163,20.106,3.781,{rib:ocean,color:p.rail,sky:.413,n:16,step:4.182})
 entrance(k,'buses',{width:12.233,height:6.201,doors:6,metal:navy,top:4.176,
  address:'1 TRANSPORTATION WAY',board:k.art.face,shade:1.793,gates:false})
 const guide=directions(k)
 for(const t of sides){
  const kiosk=gate.move(t*5.449,0,.276)
  kiosk.block(0,.067,0,1.355,2.388,.24,p.steel,6)
  guide(kiosk,0,1.172,.125,1.24,.737)
  kiosk.detail.block(0,.659,.121,.912,.274,.082,p.alum)
 }
 const info=gate.move(0,.027,-8.441)
 faregates(info,8)
 info.block(0,3.754,0,6.471,1.187,.159,p.iron)
 k.art.label('Blue Line','Bowdoin   •   Wonderland',blue,white,315)(info,0,3.821,.086,6.301,1.061)
 for(const t of sides){
  const phone=gate.move(7.514*t,0,-6.386,-t,0)
  for(let i=0;i<3;i++){
   const x=i*1.411
   phone.block(x,.073,0,.699,.945,.537,p.rail,6)
   phone.detail.lathe(x,0,[[.191,.831],[.479,1.054],[.533,1.672],[.43,1.901],[.116,2.221],[.008,2.229]],0x2f6981,9)
   phone.detail.panel(x,.997,.511,.586,.829,inkBlue)
   phone.detail.block(x-.127,1.074,.541,.119,.483,.107,p.alum)
   phone.detail.block(x+.124,1.229,.542,.213,.288,.063,p.rail,6)
  }
 }
 const g=k.frame(6.813,-13.445,landing)
 g.block(0,-.871,0,30.133,.873,9.954,p.granite,4)
 g.block(0,4.73,0,30.401,.362,10.317,navy,6)
 for(const t of sides){
  curtain(g.move(15.042*t,0,0,t,0),9.89,4.769,{rail:ocean,bottom:.737})
  g.detail.block(0,4.372,t*2.72,28.736,.159,.233,p.glow,16)
  info.detail.beam([2.342*t,4.89,0],[2.342*t,9.9,0],.041,navy)
 }
 curtain(g.move(-7.431,0,-4.949,0,-1),15.258,4.731,{rail:ocean,bottom:.647})
 stairs(k.cross(14.668,-17.591,landing),6.462,h-landing,.827)
}

function shuttleBay(k){
 const f=k.gate('buses')
 const steel=0x949b9c
 const length=23.04
 const g=f.move(0,.181,4.188)
 g.block(0,4.364,.039,length,.186,4.433,steel,6)
 g.block(0,4.483,.021,length+.28,.165,4.587,ocean)
 g.block(0,4.048,2.225,length,.377,.176,navy)
 for(let j=-2;j<=2;j++){
  const x=5.357*j
  if(j!==0){
   g.block(x,-.621,.474,.173,5.064,.183,navy,6)
   g.block(x,-.212,.474,.242,.317,.253,p.rail,6)
   k.g.addPost(...k.at(16.77-x,-45.082),.177)
  }
  k.strip(g,x,4.262,1.431,4.351,.125,.23,.491,0xe8f4ff)
 }
 for(const t of sides){
  const group=g.move(7.656*t,0,0)
  bench(group.move(0,.033,-.643),3.754,p.rail)
  const sign=k.art.label(t>0?'22   A  B':'33   C  E','AIRPORT SHUTTLE',blue,white,257)
  group.block(0,3.162,2.159,3.868,.989,.206,p.alum)
  sign(group,0,3.194,2.277,3.782,.904)
  group.detail.block(0,3.138,2.281,3.86,.066,.056,p.glow,16)
  for(const u of sides){
   group.detail.beam([2.684*u,3.432,.455],[2.684*u,4.386,2.101],.062,steel,5)
   group.detail.beam([2.684*u,3.432,.455],[2.684*u,4.386,-1.746],.062,steel,5)
  }
 }
 g.block(0,-.421,.631,length,.454,3.737,p.putty,5)
 g.block(0,.024,2.385,length,.023,.221,p.safety)
 flag(k,f.move(8.347,0,1.215),4.392)
 layover(k,17.111,-51.563,1,'33   TERMS C + E',true)
}
export function airport(k){
 lower(k)
 upper(k)
 crossings(k)
 bremen(k)
 terminalHall(k)
 shuttleBay(k)
}
