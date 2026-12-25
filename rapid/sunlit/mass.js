import {paint as p} from './kit.js'
import {bench,furniture} from './platform.js'
import {stairs,entrance,flag,curtain,lift,vault,handrail} from './structures.js'
import {wings,viaductWalls} from './southwest.js'
import {botolph,sandwiches} from './botolph.js'

const {PI,sin,cos}=Math
const sides=[-1,1],brick=0x994331,metal=0x4c6765,silver=0xc7ccca
const mezz=5.273

function drum(f,r,height){
 f.lathe(0,0,[[r,-1.311],[r,height-.366],[r+.151,height-.322,p.putty,4],
  [r+.151,height,metal,6],[0,height,p.rail,6]],brick,20,2)
 for(const h of [.436,3.682,height-.632]){
  f.lathe(0,0,[[r,h],[r+.077,h+.049],[r+.077,h+.209],[r,h+.263]],0xb48162,20)
 }
}

// Suspended groups of nested, cut-away rings, an original interpretation
// of the three cylinders over the staircase. The openings reveal a
// colored inner lining, with narrow warm downlights under each rim.
function pendants(k){
 for(let i=0;i<3;i++){
  const f=k.frame(-31.866+i*2.871,(i-1)*1.918,6.497+Math.cos(i*3)*.468)
  const coat=[0x768c98,0xc49859,0xb25e3c][i]
  const core=[0xd9b361,0xbc5e47,0x4e756f][i]
  for(const t of sides)f.detail.beam([.473*t,3.234,0],[.473*t,6.144,0],.018,p.steel)
  f.lathe(0,0,[[.534,.128],[.534,3.294],[.133,3.375]],core,14,6)
  for(let j=0;j<14;j++){
   const a=(j+i*5)*PI/7
   const P=(q,y)=>f.p(.861*cos(a+q),y,.861*sin(a+q))
   const base=.452+.403*sin(a)
   k.D.poly([P(0,base),P(.352,base),P(.352,3.216),P(0,3.216)],coat,6)
   k.D.poly([P(0,base),P(.352,base),P(.352,base+.069),P(0,base+.069)],p.glow,16)
  }
  f.lathe(0,0,[[.906,3.112],[.906,3.365],[.564,3.369],[.564,3.144]],silver,14,6)
 }
}

function concourse(k){
 const f=k.frame()
 const width=18.262,depth=39.368,x=-42.177,b=-.106
 const top=mezz+4.72
 const hall=k.frame(x,b,mezz)
 // A clear well through the concourse for the stair and up escalator.
 f.block(-49.325,mezz-.731,1.062,30.818,.731,15.922,p.concrete,4)
 for(const [a,A] of [[-64.734,-50.932],[-40.917,-33.914]])
  f.block((a+A)*.5,mezz-.731,-8.065,A-a,.731,2.338,p.concrete,4)
 for(const t of sides){
  f.block(-28.133,mezz-.737,b+t*5.814,11.596,.736,6.616,p.granite,4)
  f.block(-28.122,mezz-.119,b+t*5.814,11.644,.121,6.589,0x976f56,5)
  const pane=k.frame(x,b+t*9.158,mezz,t)
  const spans=t>0?[[-62.01,-22.147]]:[[-62.01,-50.964],[-40.91,-22.147]]
  for(const [a,A] of spans){
   f.block((a+A)*.5,mezz-2.432,b+t*9.157,A-a,2.43,.369,brick,2)
   f.block((a+A)*.5,mezz-.279,b+t*9.126,A-a,.384,.658,silver)
  }
  // Glazed clerestory behind the brick piers.
  if(t>0)curtain(pane,depth,4.71,{bottom:1.224,rail:metal})
  else {
   curtain(k.frame(-56.249,-9.265,mezz,t),11.382,4.71,{bottom:1.166,rail:metal})
   curtain(k.frame(-31.862,-9.265,mezz,t),18.952,4.71,{bottom:.959,rail:metal})
  }
  for(let j=0;j<7;j++){
   const a=-59.467+5.91*j
   if(t<0&&a> -51.88&&a< -40.056)continue
   f.block(a,mezz-.317,b+9.204*t,.693,4.927,.428,brick,2)
   f.block(a,top-.642,b+9.204*t,.766,.276,.648,p.putty,4)
  }
  hall.detail.block(0,4.209,t*6.583,depth,.151,.3,p.glow,16)
 }
 const back=k.cross(-22.464,b,0,1)
 for(const t of sides)curtain(back.move(t*5.803,mezz,0),6.641,4.702,{rail:metal,bottom:.412})
 curtain(back.move(0,3.576,0),4.967,top-3.576,{rail:metal,bottom:0})
 back.block(0,3.429,0,5.193,.214,.271,silver,6)
 // The high elliptical skylight runs over the ticket hall, seen end-on
 // from Massachusetts Avenue. Its metal collar returns over the plaza.
 vault(k.frame(x,b,top),depth+.216,width+.135,4.366,{sky:.55,color:p.pewter,rib:metal,step:5.19})
 // A narrow illuminated rim around the open center of the skylight.
 for(const t of sides)hall.block(0,4.352,8.324*t,39.72,.371,1.832,p.steel,6)
 for(const t of sides)hall.detail.block(0,4.318,t*4,depth,.128,.213,p.glow,16)
 stairs(k.frame(-23.167,b,0,-1),4.347,mezz,10.77,{moving:true,rail:p.steel,trim:p.alum})
 lift(k,k.cross(-41.618,b,0,1),2.28,mezz,{metal:metal,outer:p.sky})
 for(const t of sides){
  const wall=k.frame(-52.921,t*1.831,0,t)
  wall.block(0,0,0,16.823,3.789,.319,brick,2)
  wall.block(0,3.68,0,16.844,.168,.39,metal)
  k.art.sign(wall,1.13,1.329,.176,4.725,.858)
  k.art.directory(wall,-2.986,.476,.178,.972,1.876)
  for(let j=-1;j<=1;j++){
   const a=j*5.674
   k.strip(wall,a,2.647,.173,3.431,.157,.183,.493,0xffeac3)
  }
  k.strip(f,-38.33,3.641,5.087*t,29.491,.123,.138,.741)
  f.detail.block(-38.33,4.947,5.087*t,29.491,.123,.138,p.alum)
 }
 pendants(k)
 const sign=k.cross(-22.18,0)
 sign.block(0,2.564,0,4.807,.671,.121,p.coal)
 k.art.label('Exit   •   Massachusetts Ave','Bus connections   •   1')(sign,0,2.597,.072,4.699,.592)
 for(const t of sides)sign.detail.block(t*1.98,3.219,0,.064,.324,.067,p.rail)
}

function street(k){
 const front=k.gate('main')
 entrance(k,'main',{height:4.718,width:7.295,doors:4,top:3.732,board:k.art.face,metal,disc:false,
  address:'393 MASSACHUSETTS AVENUE',shade:1.153})
 curtain(front.move(-7.131,0,0),7.123,4.718,{rail:metal,tint:0x80a2a7,bottom:.508})
 const tower=k.cross(-61.775,8.917,mezz,-1)
 drum(tower,2.185,6.236)
 k.art.subway(tower,0,4.064,2.239,1.413)
 flag(k,front.move(-5.782,0,2.159))
 bench(front.move(-7.701,.102,.641),2.796,p.iron)
 front.block(-11.897,-.928,0,2.213,5.65,.327,brick,2)
 const sid=k.gate('side')
 sid.block(0,-.347,-1.112,9.964,.366,2.332,p.putty,4)
 stairs(sid.move(0,.03,-.715,1,0),6.261,mezz-k.ground(-45.9,-9.33)-.03,1.718)
 entrance(k,'side',{width:9.878,height:5.519,top:3.673,doors:4,metal,
  gates:false,board:k.art.label('Massachusetts Ave','TO TRAINS','#f18b25','#26211d',395)})
 vault(k.cross(-45.9,-10.213,mezz+3.968,1),2.51,9.821,1.698,{color:metal,rib:p.pewter,sky:1,step:1.15,n:10})
 drum(k.frame(-52.816,-9.483,mezz),2.113,5.83)
 // Brick apron, covered bicycle parking, and the curved steel racks.
 const floor=(a,b)=>k.frame().p(a,k.ground(a,b)+.052,b)
 for(let i=0;i<7;i++){
  const x=-60.573+i*4.304
  k.B.poly([floor(x,-18.367),floor(x+4.304,-18.367),floor(x+4.304,-9.24),floor(x,-9.24)],0xac6650,2,[0,0,2,0,2,4,0,4])
 }
 for(let j=0;j<6;j++){
  const x=-40.211+j*1.183,b=-12.863
  const rack=k.frame(x,b,k.ground(x,b))
  for(const t of sides)rack.detail.beam([0,-.088,t*.555],[0,.854,t*.555],.042,p.iron)
  rack.detail.beam([0,.845,-.552],[0,.845,.553],.044,p.iron)
 }
 const other=k.gate('corridor')
 other.block(0,-.829,-6.306,8.786,.839,12.584,p.granite,4)
 other.block(0,4.282,-6.183,8.927,.262,12.744,metal,6)
 entrance(k,'corridor',{width:8.681,height:4.285,doors:4,metal,gates:false,shade:1.252})
 for(const t of sides)curtain(other.move(4.339*t,0,-6.174,t,0),12.417,4.326,{rail:metal,bottom:.481})
 other.block(0,-.283,-12.233,8.689,4.578,.323,brick,2)
 drum(other.move(-3.076,0,-10.167),2.364,5.983)
 vault(other.move(0,4.415,-6.229,1,0),12.781,8.698,2.191,{color:metal,rib:p.rail,sky:.72,step:3.041})
 stairs(other.move(1.168,-3.331,-10.015,-1,0),2.902,3.332,6.011)
}

function camden(k){
 const x=63.986,h=4.756
 const f=k.frame(x,0,h)
 f.block(0,-.472,0,4.257,.473,21.113,p.concrete,4)
 f.block(0,-.158,0,4.321,.159,21.158,p.putty,5)
 for(const t of sides){
  for(const a of [-1.803,1.803])f.block(a,-3.392,9.871*t,.461,3.031,.443,p.granite,4)
  stairs(k.cross(x,t*15.112,k.ground(x,t*15.112),t),3.432,h-k.ground(x,t*15.112),4.666)
  if(t<0){
   for(const q of sides)handrail(k,k.cross(x-2.069,q*5.974,h,t),8.666,p.rail)
  }else handrail(k,k.cross(x+2.069,0,h,t),20.913,p.rail)
 }
 const g=k.frame(52.173,-.394)
 stairs(g,3.329,h,9.786)
 const sign=k.cross(50.091,-.367,0,-1)
 sign.block(0,2.381,0,3.994,.623,.154,p.coal)
 k.art.label('Exit only','CAMDEN ST   •   GAINSBOROUGH ST','#80232b','#fff',396)(sign,0,2.422,.097,3.852,.548)
 for(const t of sides){
  sign.block(1.606*t,0,0,.108,2.421,.112,p.iron)
  const spin=sign.move(t*.735,0,0)
  spin.block(0,0,0,.112,2.526,.112,p.rail)
  for(let i=0;i<11;i++){
   const h=.213+i*.176
   for(let j=0;j<3;j++){
    const a=2*PI*j/3
    spin.detail.beam([0,h,0],[.653*cos(a),h,.653*sin(a)],.028,p.alum,4)
   }
  }
 }
}

export function mass(k){
 botolph(k)
 sandwiches(k)
 viaductWalls(k)
 concourse(k)
 street(k)
 camden(k)
 wings(k,-22.327,49.272)
 furniture(k,{height:3.532,names:[-17.421,-4.334,9.847,25.527,40.124],
  board:[-14.847,4.819,18.461,31.224,43.166],sets:[-10.409,5.103,20.141,36.021],finish:p.rail})
}
