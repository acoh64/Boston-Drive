import {steel,seal,plastic,pane,signal,brake,beam,pilot,print,mix} from './press.js'
import {tools} from './apparatus.js'

const white=0xf5f6ef,mid=0x93a2aa,bay=0x142c53,red=0xc53933,alloy=[0xbac1c7,-2],black=0x11171b
const sides=[-1,1]
export function stepVan(B,G,S,close){
 const {block,sheet,pipe,oval,joint}=B,{W,z0,z1,r}=S
 const {arch,mirror,chassis,handle,cab,wall,face,light,lens,runner}=tools(B,G,S,close)
 chassis();cab(.554,1.181,-1.913)
 // Raised roof, open cargo bay, wood deck and a separate driver's cage.
 B.shelter(true)
 block(0,.783,.12,W*2-.105,.094,6.607,mid)
 block(0,.83,1.226,2.08,.067,4.317,0x745741)
 block(0,1.904,-.698,2.133,2.124,.087,0x474546)
 B.shelter(false)
 block(0,3.032,.514,W*2-.121,.124,5.826,white)
 block(0,2.824,-2.513,2.132,.344,.341,white,.154)
 block(0,2.852,-2.127,2.209,.3,.843,white)
 block(0,2.974,-2.571,2.101,.122,.48,white,.324)
 block(0,2.713,-2.69,2.162,.056,.051,seal)
 block(0,1.219,-2.892,2.206,.373,.841,white)
 block(0,.789,-3.348,2.154,.788,.294,white)
 block(0,.552,-3.578,2.323,.212,.176,plastic)
 block(0,.394,-3.571,2.131,.079,.164,black)
 block(0,1.417,-3.136,2.061,.089,.812,white,-.119)
 block(0,1.11,-3.482,2.22,.519,.179,white)
 block(0,1.031,-3.577,1.147,.647,.041,black)
 block(0,1.027,-3.607,1.069,.551,.031,0x333843)
 for(let j=0;j<9;j++)block(0,.786+j*.061,-3.622,1.074,.021,.022,steel)
 if(close)for(let j=0;j<13;j++)block((j-6)*.079,1.024,-3.634,.011,.478,.004,mid)
 oval(0,1.094,-3.648,.106,.064,.02,steel)
 oval(0,1.094,-3.665,.09,.048,.014,bay)
 face(-1,-3.67,-.186,.186,.461,.642,print(0))
 block(0,1.966,-2.781,.056,1.416,.047,black,.144)
 for(const s of sides){
  const x=s*W
  const glass=(i,j)=>[s*(.023+i*1.024),1.454+j*1.23,-2.91+.189*j+.037*i*i]
  G.sheet(5,2,(i,j)=>glass(s<0?i:1-i,j),close?pane:0x172433)
  runner(...glass(1,0),...glass(1,1),white,.059)
  runner(...glass(.95,.056),...glass(.16,.22),black,.018)
  if(close){
   runner(...glass(.252,.028),...glass(.48,.151),plastic,.026)
   for(let j=0;j<6;j++)block(s*(.316+j*.076),1.423,-3.11,.027,.038,.207,black,-.102)
  }
  const side=(a,b,y,Y,m,w=W)=>block(s*(w-.024),(y+Y)*.5,(a+b)*.5,.048,Y-y,b-a,m)
  const h=r*2+.141
  arch(s,z0,W-.043,h,alloy,plastic,.417,white)
  arch(s,z1,W-.033,h,alloy,plastic,.394,white)
  for(const [a,b] of [[-3.508,z0-r-.072],[z0+r+.072,-2.311],[-.834,z1-r-.072],[z1+r+.072,3.421]]){
   side(a,b,.41,h,white,W-.035)
   side(a,b,.42,.507,steel,W-.009)
   if(close)side(a,b,.563,.63,mid,W-.015)
  }
  side(-3.531,-2.874,h,1.36,white,W-.035)
  side(-2.893,-2.366,h,1.47,white,W-.037)
  side(-2.476,-.803,.846,1.441,white,W-.036)
  // The sliding door pocket and its two glazed panels.
  side(-.837,3.436,h,3.041,white)
  side(-2.459,-.787,2.657,2.999,white,W-.019)
  side(-2.368,-.817,.831,1.326,mid)
  side(-2.374,-.823,.869,1.309,white,W+.01)
  for(const z of [-2.406,-1.641,-.862])
   side(z-.044,z+.044,1.259,2.688,z===-1.641?seal:white,W-.014)
  for(const z of [-2.015,-1.242]){
   side(z-.354,z+.354,1.305,1.381,black,W-.03)
   side(z-.354,z+.354,2.589,2.679,black,W-.03)
   wall(s,W-.056,z-.351,z+.351,1.38,2.59,close?pane:0x162332,G)
   if(close)runner(s*1.095,2.218,z-.342,s*1.095,2.218,z+.342,mid,.013)
  }
  block(s*(W-.143),.425,-1.583,.38,.064,1.491,alloy)
  block(s*(W-.317),.636,-1.583,.059,.434,1.494,plastic)
  block(s*(W-.151),.721,-1.583,.322,.036,1.486,steel)
  if(close){
   for(let i=-11;i<=11;i++)block(s*(W-.143),.462,-1.583+i*.061,.303,.007,.026,mid)
   handle(s,W+.014,-2.151,1.19)
   wall(s,W+.022,-1.938,-1.108,.893,1.293,print(17))
  }
  side(-2.574,3.416,2.971,3.039,alloy,W+.011)
  side(-.842,3.424,1.12,1.303,bay,W+.006)
  side(-.842,3.424,1.339,1.394,red,W+.006)
  wall(s,W+.018,-.514,2.663,1.409,2.956,print(17))
  side(-.817,3.41,.977,1.074,steel,W+.022)
  for(const z of [-.812,3.374])side(z-.043,z+.043,.445,3.036,alloy,W+.019)
  if(close){
   for(let j=0;j<30;j++)for(const y of [1.036,3.01])block(s*(W+.026),y,-.774+.14*j,.011,.014,.012,mid)
   for(const z of [-.82,3.392]){
    for(let j=0;j<12;j++)block(s*(W+.022),.63+j*.195,z,.011,.017,.016,mid)
   }
   block(s*(W+.026),.761,.193,.026,.325,.961,mid)
   block(s*(W+.047),.761,.193,.019,.284,.924,steel)
   block(s*(W+.066),.862,.193,.031,.069,.124,plastic)
  }
  mirror(s,W+.016,-2.53,1.997,.598)
  light(-3.593,s*.826,1.019,.414,.237,beam)
  light(-3.589,s*.826,1.251,.416,.112,signal)
  lens(s,W-.044,1.232,-3.36,.187,signal,.077)
  lens(s,W-.041,2.878,-2.297,.118,signal,.081)
  lens(s,W+.01,2.866,3.162,.082,brake,.063)
  if(close)lens(s,W-.041,.633,3.208,.147,signal,.076)
  block(s*.969,1.925,3.413,.373,2.102,.092,white)
  block(s*.818,1.822,3.471,.058,2.213,.123,alloy)
  for(const [i,y] of [1.094,1.337,1.58].entries()){
   const col=i===0?brake:i===1?pilot:signal
   pipe([s*.966,y,3.45],[s*.966,y,3.488],.099,seal,14)
   pipe([s*.966,y,3.481],[s*.966,y,3.498],.079,col,14)
  }
  light(3.441,s*.966,2.794,.173,.154,brake)
  runner(1.011*s,1.817,3.464,1.011*s,1.931,3.558,steel,.021)
  runner(1.011*s,1.931,3.558,1.011*s,2.413,3.558,steel,.021)
  runner(1.011*s,2.413,3.558,1.011*s,2.497,3.464,steel,.021)
  block(s*.593,.69,3.555,.214,.269,.147,seal)
 }
 block(0,2.97,3.37,W*2-.023,.244,.14,white)
 block(0,.538,3.387,W*2,.197,.532,alloy)
 block(0,.765,3.38,2.306,.092,.136,seal)
 face(1,3.664,.401,.793,.442,.627,print(0))
 for(let j=-4;j<=4;j++){
  block(.237*j,.78,3.463,.216,.065,.037,j%2?red:white)
  if(Math.abs(j)<=1||Math.abs(j)===4){
   light(-2.801,.237*j,2.889,.116,.067,signal)
   light(3.469,.237*j,2.979,.118,.063,brake)
  }
 }
 // Roll-up door. Parked vans have real cargo at several depths.
 joint([0,0,0,-3])
 for(let j=0;j<14;j++){
  const y=.897+.142*j
  block(0,y,3.379,1.608,.141,.062,white)
  if(close)block(0,y-.069,3.409,1.601,.009,.009,mid)
 }
 face(1,3.418,-.605,.605,1.797,2.381,print(17))
 block(0,.934,3.435,.247,.114,.034,plastic)
 block(.087,.941,3.484,.193,.045,.089,steel)
 joint()
 block(0,1.925,1.844,2.095,2.042,.064,0x403328)
 for(const y of [1.36,1.891,2.427]){
  block(0,y,2.369,2.056,.046,1.02,0x665745)
  block(0,y,2.876,1.99,.057,.049,alloy)
 }
 for(let j=0;j<4;j++)for(let k=0;k<3;k++){
  const x=(k-1)*.621,z=2.612+.12*Math.sin(j+6.41*k),y=.871+.531*j
  const h=.284+.127*Math.cos(j*k+j+.45)
  const d=.465+.161*Math.sin(j-k)
  const w=.522+.061*Math.sin(j+k)
  const carton=[0xa47747,0xb08d63,0xc49966,0x8a6643][(j+3*k)%4]
  block(x,y+h/2,z,w,h,d,carton)
  if(close){
   block(x,y+h/2,z,.062,h+.004,d+.003,0x755834)
   block(x-.126,y+h*.48,z+d*.5+.003,.124,.54*h,.005,white)
   for(let i=0;i<6;i++)block(x-.139+i*.008,y+h*.4,z+d*.5+.006,.005,.127*h,.003,seal)
  }
 }
}
