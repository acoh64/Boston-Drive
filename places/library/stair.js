import {mainRun,upperRun,turn,floorY as Y,stairY,turnY} from './plan.js'
import {M,cream,ivory,siena,stone,gold,bronze,ebony,honey} from './finishes.js'
import {archivolt,post,spandrel,windowBay,doors,legend} from './details.js'
import {staircaseCeiling} from './vault.js'
import {fresco} from './paintings.js'
import {lions} from './lions.js'
const {cos,sin,PI}=Math
const ochre=0xb97738,clay=0xa25536,rose=0xe4b779

// stonework, projected on the same ramps as the two-level walking graph
function steps(f,x,[start,end],from,to,width){
 const n=Math.round((to-from)/.17),rise=(to-from)/n,run=(end-start)/n
 for(let j=0;j<n;j++){
  const y=from+j*rise,z=-start-(j+.5)*run
  f.block(x,0,z,width,y+rise,Math.abs(run)+.006,0xd8c3a7,M.step)
  f.block(x,y+rise-.047,z+run*.029,width,.048,Math.abs(run)+.027,ivory,M.marble)
  f.block(x,y+rise-.033,z+run*.533,width,.022,.012,stone,M.marble)
 }
}
function rail(f,x,[start,end],from,to){
 const pt=(t,h)=>[x,from+(to-from)*t+h,-start+(start-end)*t]
 const count=Math.round(Math.abs(end-start)/1.42)
 for(let i=0;i<=count;i++){
  const a=i/count
  f.beam(pt(a,.009),pt(a,.942),.029,bronze,8)
  const [u,y,z]=pt(a,.16)
  f.lathe(u,z,[[.087,y-.17],[.093,y-.082],[.046,y+.017],[.028,y+.052]],gold,10,M.brass)
  f.lathe(u,z,[[.029,y+.588],[.047,y+.649],[.031,y+.683]],gold,10,M.brass)
 }
 f.beam(pt(0,.932),pt(1,.932),.04,gold,9)
 f.beam(pt(0,.782),pt(1,.782),.018,bronze,6)
}
function staircase(B,f,art){
 steps(f,0,mainRun,0,stairY,4.571)
 f.block(0,0,-23.785,4.312,stairY,3.689,ivory,M.lobby)
 for(const side of [-1,1]){
  steps(B.frame(0,-23.785,0,-side),0,turn,stairY,turnY,3.693)
  steps(f,5.986*side,upperRun,turnY,Y,3.572)
  f.block(side*6.001,0,-23.785,3.382,turnY,3.697,ivory,M.lobby)
  f.block(side*3.325,0,-17.83,2.273,3.87,8.235,siena,M.marble)
  f.block(side*3.325,3.801,-17.83,2.356,.198,8.246,cream,M.marble)
  f.block(side*3.28,3.866,-18.23,2.174,.307,7.316,rose,M.marble)
  for(const x of [4.34,7.501])rail(f,x*side,upperRun,turnY,Y)
  rail(f,side*2.186,mainRun,0,stairY)
  const g=B.frame(side*3.22,-20.137,0,-side)
  g.block(0,0,.944,3.16,4.901,.089,siena,M.marble)
  for(const z of [-23.715]){
   const a=side*5.988
   f.block(a,turnY+.001,z,2.883,.009,2.372,clay,M.marble)
   f.block(a,turnY+.01,z,2.762,.002,2.248,ivory,M.marble)
  }
 }
 for(const a of [-1.24,0,1.24]){
  for(const d of [22.97,24.58]){
   f.lathe(a,-d,[[0,stairY+.004],[.518,stairY+.004],[.571,stairY+.004,clay,M.marble]],cream,6)
  }
 }
 lions(B,art)
}
function archway(B,f,art){
 // Barrel passage under the gallery, with a separate reveal at each end.
 for(const side of [-1,1]){
  f.block(side*5.023,0,-13.806,5.398,Y,.426,siena,M.marble)
  f.block(side*2.536,0,-15.619,.404,6.922,3.746,siena,M.marble)
  f.block(side*2.564,0,-13.598,.702,3.74,.532,ochre,M.marble)
  for(const [y,h,w]of [[0,.165,.84],[.177,.138,.773],[3.39,.154,.792],[3.542,.212,.853]])
   f.block(side*2.564,y,-13.593,w,h,.683,cream,M.marble)
  const g=B.frame(side*5.156,-13.526)
  g.block(0,.119,.016,2.756,3.198,.151,rose,M.marble)
  doors(g,0,.181,2.274,2.906)
  archivolt(B,g,0,3.221,1.344,.26,.178,.252,cream)
 }
 for(const z of [-13.598,-17.296]){
  const side=z>-15?1:-1
  spandrel(B,f,0,3.718,2.363,z,6.982,siena)
  for(const [r,w,dep,c]of [[2.24,.253,.235,rose],[2.512,.105,.296,cream],[2.638,.299,.184,siena],[2.971,.09,.243,ivory]])
   archivolt(B,f,0,3.719,r,w,z+dep*side,dep*side,c)
 }
 const r=2.328
 for(let j=0;j<14;j++)for(let k=0;k<6;k++){
  const at=(a,d)=>f.p(r*cos(a*PI/14),3.718+r*sin(a*PI/14),-13.58-d*.623)
  B.poly([at(j,k),at(j+1,k),at(j+1,k+1),at(j,k+1)],0xe6b67e,M.coffer)
 }
 for(const side of [-1,1]){
  const a=side*2.563
  f.block(a,1.503,-13.269,.668,.486,.097,bronze,M.brass)
  legend(art,'BATES HALL ↑','#302c1e','#ffe4b3')(f,a,1.61,-13.213,.63,.176)
 }
}
function landing(B,f,art){
 f.block(0,6.853,-15.683,15.716,Y-6.853,3.334,ivory,M.lobby)
 for(const side of [-1,1]){
  f.block(4.443*side,Y,-14.403,6.554,6.907,.405,rose,M.marble)
  for(const h of [.087,.304,1.125,3.636])f.block(4.487*side,Y+h,-14.659,6.583,.111,.201,siena,M.marble)
  f.block(1.164*side,Y,-14.53,.28,3.454,.482,cream,M.marble)
  const wall=B.frame(0,-14.683,-1,0,Y)
  post(wall,1.46*side,.194,3.203,.176,cream)
  const g=B.frame(side*7.721,-15.698,0,side,Y)
  doors(g,0,.12,2.261,3.045,ebony)
  archivolt(B,g,0,3.113,1.235,.186,.119,.106,siena)
 }
 const face=B.frame(0,-14.671,-1,0,Y)
 face.block(0,3.206,-.223,2.382,3.745,.561,siena,M.marble)
 face.block(0,3.247,.091,3.898,.417,.38,cream,M.marble)
 legend(art,'B A T E S   H A L L','#452f24','#ffe1a1')(face,0,3.258,.291,2.352,.379)
 // The gallery mural spans the wall above and to either side of the entry.
 for(const i of [-1,1])fresco(art,i>0?3:5)(face,i*4.597,.334,.133,5.331,3.217)
 fresco(art,0)(face,0,3.717,.128,14.971,2.209)
 for(const h of [.25,3.583,5.899])face.block(0,h,.112,15.483,.08,.16,gold,M.brass)
 for(const side of [-1,1])for(const a of [2.691,3.748])post(f,a*side,-17.229,10.663,.291,rose)
 f.block(0,6.78,-17.328,8.506,.348,.712,siena,M.marble)
 for(let j=-7;j<=7;j++){
  f.lathe(j*.304,-17.176,[[.116,Y],[.119,Y+.116],[.06,Y+.303],[.093,Y+.377],[.069,Y+.588],
   [.081,Y+.761],[.109,Y+.883]],cream,9,M.marble)
 }
 f.block(0,Y+.879,-17.176,4.787,.118,.34,cream,M.marble)
 f.block(0,Y+.989,-17.176,4.839,.038,.377,siena,M.marble)
 for(const side of [-1,1]){
  // Uprights at the two stairheads receive the gallery arches.
  f.block(side*3.223,Y,-17.248,.972,3.61,.445,siena,M.marble)
  f.block(7.481*side,Y,-17.231,.394,3.61,.393,rose,M.marble)
  f.block(3.224*side,10.548,-17.346,1.433,5.419,.407,siena,M.marble)
  f.block(7.598*side,10.548,-17.346,.421,5.419,.407,siena,M.marble)
 }
 for(const x of [-5.682,0,5.682]){
  const r=x?1.804:2.596
  for(const side of [-1,1]){
   const z=-17.261+.204*side
   spandrel(B,f,x,10.583,r,z,15.948,rose)
   archivolt(B,f,x,10.583,r-.006,.208,z+.137*side,.41*side,cream)
   archivolt(B,f,x,10.583,r+.215,.077,z+.18*side,.187*side,siena)
  }
 }
}
function lampStandard(f,x,z){
 f.lathe(x,z,[[.226,0],[.231,.157],[.122,.189],[.118,.316],[.091,.348],[.05,.554],[.054,1.764],
  [.079,1.836],[.114,1.994],[.086,2.201],[.116,2.291],[.071,2.357],[.237,2.436],
  [.321,2.651,0xffdeb1,M.globe],[.253,2.912,0xffebb4,M.globe],[.078,3.047,0xfff2c7,M.globe],
  [.003,3.061,0xfff2c7,M.globe]],bronze,12,M.brass)
 for(let i=0;i<4;i++){
  const a=i*PI/2,u=x+.369*cos(a),v=z+.369*sin(a)
  f.beam([x,1.81,z],[u,2.028,v],.029,gold,7)
  f.lathe(u,v,[[.02,1.93],[.122,2.113],[.207,2.246,0xffe9bd,M.globe],[.147,2.38,0xffebba,M.globe],
   [.01,2.462,0xfff2c0,M.globe]],bronze,10,M.brass)
 }
}
function well(B,f,art){
 const rear=B.frame(0,-25.597)
 rear.block(0,0,-.146,15.911,16.232,.294,rose,M.marble)
 for(const side of [-1,1]){
  const g=B.frame(7.758*side,-20.023,0,side)
  g.block(0,0,-.112,12.692,16.166,.226,siena,M.marble)
  for(let j=0;j<3;j++){
   const a=-side*(j*2.537-1.102)
   g.block(a,8.856,.017,2.48,6.361,.095,cream,M.marble)
   fresco(art,1+j+(side===1?3:0))(g,a,9.069,.073,2.131,5.334)
   for(const k of [-1,1])g.block(a+k*1.124,8.921,.097,.079,5.574,.106,gold,M.brass)
   archivolt(B,g,a,14.159,1.088,.12,.167,.132,ivory)
  }
  for(const d of [-3.526,-.344,2.805,5.523])g.block(d*side,1.702,.037,.046,7.18,.074,rose,M.marble)
  for(const [y,h,w,col] of [[4.304,.154,.101,cream],[6.976,.22,.168,rose],[8.632,.187,.174,cream],
   [8.801,.064,.213,gold],[14.913,.178,.239,ivory],[15.377,.219,.299,cream]]){
   g.block(0,y,.042,12.297,h,w,col,M.marble)
   if(side>0&&y>8.2)rear.block(0,y,.038,15.623,h,w,col,M.marble)
  }
  lampStandard(B.frame(0,0,1,0,4.16),side*3.216,-17.967)
 }
 const door=B.frame(0,-25.634,1,0,stairY)
 doors(door,0,.107,3.018,3.993,ebony)
 for(const side of [-1,1])door.block(1.627*side,0,.153,.261,4.147,.307,cream,M.marble)
 door.block(0,4.074,.167,3.674,.183,.452,cream,M.marble)
 for(const x of [-4.826,0,4.826]){
  if(x){
   windowBay(B,rear,x,5.121,6.94,1.577,.164)
   archivolt(B,rear,x,6.94,1.617,.184,.353,.32,ivory)
  }
  rear.block(x,8.568,.167,4.608,.172,.451,rose,M.marble)
  windowBay(B,rear,x,9.166,12.841,1.871,.103)
  archivolt(B,rear,x,12.841,1.903,.258,.297,.223,cream)
  archivolt(B,rear,x,12.841,2.193,.071,.333,.216,ivory)
  for(const i of [-1,1])rear.block(x+i*2.013,9.117,.189,.237,3.752,.265,cream,M.marble)
  rear.block(x,8.938,.132,4.327,.205,.396,cream,M.marble)
 }
 // A suspended bronze ring with twelve globes, clear of both flights.
 const ring=B.frame(0,-21.369)
 for(let j=0;j<12;j++){
  const a=j*PI/6,b=a+PI/6,x=1.241*cos(a),z=1.241*sin(a)
  ring.beam([x,10.133,z],[1.241*cos(b),10.133,1.241*sin(b)],.058,bronze,8)
  if(j%3===0)ring.beam([x,10.164,z],[0,13.631,0],.023,bronze,6)
  ring.lathe(x,z,[[.058,10.092],[.13,10.222],[.169,10.364,0xffe8a5,M.globe],
   [.108,10.508,0xffefbe,M.globe],[.007,10.54,0xffefbe,M.globe]],gold,9,M.brass)
 }
 ring.beam([0,13.615,0],[0,16.217,0],.049,bronze,8)
 staircaseCeiling(B,f)
}
export function grandStair(B,art){
 const f=B.frame(0,0)
 archway(B,f,art)
 staircase(B,f,art)
 landing(B,f,art)
 well(B,f,art)
}
