import {site,bench} from '../../publicWorks.js'
import {point} from './ground.js'
import {lobby,jade,patina,iron,red,steel,light,black,stone,brick,sides,shore} from './islands.js'
import {walk,pier,roundel,solid,threshold} from './shelter.js'
import {coach} from './coach.js'

const {hypot}=Math
const cream=0xe3dcc8,paving=0xbab3a4,paint=0xf3edd9,gold=0xf3b132
const bus=[1930.11,3.586,3725.08],top=[1913.147,lobby,3697.77]
const curb=[-.41428,-.91015]
function entry(scene,g,B,G,art,S){
 // Orient the ramp landing toward the bus pull-in. Add a perforated
 // screen, recessed front doors and a square brick tower with a T disc.
 const [x,y,z]=bus,[u,v]=curb,f=B.frame(x,z,u,v,y)
 const glass=(a,b,h,H,d)=>G.poly([f.p(a,h,d),f.p(b,h,d),f.p(b,H,d),f.p(a,H,d)],0x8fb5b9)
 f.block(0,-.153,-2.166,5.934,.173,4.481,0x94857a,4)
 f.block(0,3.438,-1.129,6.263,.391,5.289,patina,6)
 f.block(0,3.69,-1.194,6.521,.258,5.535,jade)
 f.block(0,3.945,-1.208,6.479,.11,5.597,light)
 f.block(0,3.641,1.547,6.44,.094,.074,red)
 threshold(B,art,f,5.298)
 for(const i of sides){
  for(let j=0;j<6;j++)f.block(i*1.467,3.429,.24+j*.192,2.767,.058,.066,iron)
  f.block(i*1.37,3.391,.881,1.785,.058,.201,0xffedcb,16)
  f.block(i*2.572,-.113,.747,.121,3.602,.132,jade)
  f.beam([i*2.57,2.919,.765],[i*2.57,3.46,1.462],.056,jade)
  f.beam([i*2.57,2.919,.765],[i*2.57,3.46,-.087],.056,jade)
  const [a,,b]=f.p(i*2.569,0,.74)
  g.addPost(a,b,.144)
  for(const d of [-1.841,-3.591])f.block(i*2.607,0,d,.188,3.52,.193,jade)
  G.poly([f.p(i*2.601,.242,-3.591),f.p(i*2.601,.242,0),f.p(i*2.601,3.492,0),f.p(i*2.601,3.492,-3.591)],0x99b9bd)
 }
 // A clear center opening is flanked by glazed sidelights.
 for(const i of sides){
  glass(.973*i,2.503*i,.183,2.541,-.321)
  for(const x of [.963,1.716,2.45])f.block(x*i,.062,-.322,.062,2.637,.099,steel)
  for(const h of [.102,1.123,2.452])f.block(1.728*i,h,-.326,1.508,.083,.092,steel)
  f.block(i*1.073,.892,-.207,.044,.563,.041,black)
 }
 const [a,,b]=f.p(-3.668,0,-.816),tower=B.frame(a,b,u,v,y)
 solid(g,tower,2.223,3.537,6.927)
 tower.block(0,-.323,0,2.232,7.132,3.554,brick,2)
 for(const side of sides){
  tower.block(side*1.029,0,1.788,.197,6.77,.202,0xab5c45,2)
  const wall=B.frame(a,b,v*side,-u*side,y)
  wall.panel(0,.108,1.124,3.54,6.594,brick,2)
  wall.panel(0,3.753,1.135,2.669,1.653,iron,7)
 }
 for(const h of [.22,3.66,6.532])tower.block(0,h,0,2.441,.193,3.822,0xcdbaa2)
 tower.block(0,6.777,0,2.529,.237,3.877,jade,6)
 art.t(tower,0,3.951,1.809,1.478)
 tower.block(0,.474,1.849,1.521,2.042,.144,iron)
 art.map(tower,-.3,.599,1.938,.811,1.788)
 art.past(tower,.45,1.007,1.938,.578,.797)
 // Bus pole, transfer map and curb bollards.
 const [p,,q]=f.p(3.837,.11,.679)
 const pole=B.frame(p,q,u,v,S.Y(p,q))
 pole.lathe(0,0,[[.12,-.15],[.116,.118],[.068,.201],[.068,3.851]],iron,8)
 pole.block(0,2.495,0,1.128,.61,.123,black)
 for(const dir of sides)art.bus(B.frame(p,q,u*dir,v*dir,S.Y(p,q)),0,2.519,.074,1.084,.568)
 roundel(B,art,p,S.Y(p,q)+3.193,q,u,v,.342)
 g.addPost(p,q,.163)
 for(const side of sides){
  const [X,,Z]=f.p(2.097*side,0,2.331),bollard=S.ground(X,Z)
  bollard.lathe(0,0,[[.142,-.102],[.119,.053],[.119,.761],[.119,.841,cream],[.119,.939],[.014,.974]],gold,8)
  g.addPost(X,Z,.128)
 }
 S.light(scene,x,z,3.33,0xffedcd,1.091)
}

function passages(g,B,G,art){
 // The long east span runs out over the Braintree platform and the
 // commuter lead. The stair and the ramp arrive on different sides.
 walk(B,G,art,point(14306.908,shore-3.416,lobby),top,4.218,'glass')
 for(const l of [-45.116,-60.424]){
  for(const s of sides){
   const [x,,z]=point(14307.746+1.887*s,l,lobby)
   pier(B,g,x,z,lobby-.413,.827)
  }
 }
 const stairs=[1923.69,3.882,3686.96]
 walk(B,G,art,stairs,top,3.592,'glass',true)
 const a=B.frame(stairs[0],stairs[2],-.716,-.698,stairs[1])
 threshold(B,art,a,4.099)
 for(const s of sides){
  const [x,,z]=a.p(s*1.823,0,0)
  g.addPost(x,z,.175)
 }
 const [x,,z]=a.p(0,0,-3.419)
 solid(g,B.frame(x,z,-.716,-.698),3.506,5.317)
 // Gently sloping switchbacks follow the east and south boundaries
 // of the circulation space. Keep both landings at pavement height.
 const ramps=[top,[1931.193,8.671,3714.353],[1910.824,7.018,3716.424],
  [1913.22,5.069,3740.686],[1926.85,bus[1],3727.034]]
 for(let j=1;j<ramps.length;j++){
  const a=ramps[j-1],b=ramps[j],dx=b[0]-a[0],dz=b[2]-a[2],d=hypot(dx,dz)
  const from=(p,s)=>[p[0]+s*dx/d,p[1],p[2]+s*dz/d]
  const t=from(a,1.32),w=from(b,-1.32)
  walk(B,G,art,t,w,2.214,'open')
  const [x,y,z]=b,f=B.frame(x,z,.9949,-.1009,y)
  f.block(0,-.349,0,3.807,.351,3.797,stone,4)
  if(j<ramps.length-1){
   f.block(0,3.229,0,4.21,.216,4.21,patina,6)
   pier(B,g,x,z,y-.294,.839)
   for(const s of sides)f.block(1.757*s,0,1.758,.101,3.292,.101,jade)
  }
  if(j<=3)pier(B,g,x-dx/2,z-dz/2,.5*(y+a[1])-.326,.545)
  if(j>=3)solid(g,B.frame(x-dx/2,z-dz/2,dx/d,dz/d),d-1.309,2.252,3.334)
 }
 const f=B.frame(top[0],top[2],.9949,-.1009,lobby)
 f.block(0,-.361,0,5.49,.361,5.49,stone,4)
 f.block(0,3.33,0,5.681,.231,5.681,jade,6)
}

function shelter(scene,B,G,art,S,x,z,shuttle){
 const f=S.ground(x,z,-.1036,-.99462)
 const w=5.68
 f.block(0,2.677,0,w*2,.184,2.558,jade)
 f.block(0,2.827,0,w*2+.174,.106,2.718,patina)
 for(let j=-2;j<=2;j++){
  const a=j*w*.479
  f.block(a,-.144,-.813,.104,2.899,.114,jade)
  const [u,,v]=f.p(a,0,-.813)
  S.post(u,v,.17)
  if(j<2){
   G.poly([f.p(a,.13,-.813),f.p(a+w*.479,.13,-.813),f.p(a+w*.479,2.62,-.813),f.p(a,2.62,-.813)],0x89aab4)
   f.block(a+w*.24,2.627,0,1.839,.073,.226,light,16)
   f.block(a+w*.24,1.171,-.79,w*.483,.042,.072,0xd8caa8)
  }
 }
 for(const i of sides){
  bench(f,i*2.116,-.179,2.562)
  const [a,,b]=f.p(i*2.116,0,-.179)
  S.post(a,b,.647)
 }
 f.block(0,2.389,1.201,2.878,.626,.122,iron)
 ;(shuttle?art.shuttle:art.bus)(f,0,2.414,1.283,shuttle?2.733:1.112,.565)
 S.light(scene,x,z,2.611)
}
function forecourt(S){
 const outer=[[1884.376,3658.931],[1897.536,3657.9],[1928.029,3675.561],[1945.146,3691.673],
 [1958.573,3711.677],[1967.689,3736.133],[1961.743,3758.787],[1944.083,3777.234],[1896.1,3788.794]]
 S.surface(outer,0x6e7072,4,.033)
 const walk=[[1902.604,3679.71],[1920.413,3674.827],[1934.612,3694.38],[1940.354,3749.93],
  [1934.88,3757.46],[1906.64,3760.46]]
 S.surface(walk,paving,4,.061)
 S.path(1934.612,3694.38,1940.354,3749.93,.191,gold,0,.081)
 S.path(1934.787,3694.38,1940.529,3749.93,.192,0x726657,0,.072)
 S.path(1946.5,3718.3,1962.08,3710.455,3.361,paving,4,.056)
 for(let i=0;i<10;i++){
  const x=1937.78+i*.933,z=3722.394-i*.433
  S.path(x-.777,z-1.61,x+.777,z+1.61,.511,paint,0,.086)
 }
 for(let i=0;i<11;i++){
  const x=1943.26+i*.601,z=3692.392+i*5.766
  if(z<3714||z>3724)S.path(x,z,x+.31,z+2.97,.122,paint,0,.054)
 }
 for(let i=0;i<18;i++){
  const x=1893.722+i*.492,z=3678.837+i*4.842
  S.path(x,z,x+5.517,z-.556,.111,paint,0,.059)
  if(i%5&&i!==6)S.park(x+2.734,z+2.126,1.464,i%7===0?2:i%2)
 }
 for(const [x,z] of [[1891.4,3660.23],[1897.3,3662.3],[1912.2,3670],[1921.73,3676.13],[1939.91,3690.22],
  [1954.18,3701.37],[1955.38,3758.61],[1946.678,3762.64],[1931.6,3764.319],[1920.831,3765.313],
  [1908.23,3766.721],[1894.632,3768.13]]){
  S.tree(x,z,4.229+Math.sin(z*13),0x91a953)
  S.post(x,z,.139)
 }
}
export function busway(scene,g,B,G,art){
 const S=site(B,g,0,0)
 forecourt(S)
 entry(scene,g,B,G,art,S)
 passages(g,B,G,art)
 shelter(scene,B,G,art,S,1936.466,3741.213,false)
 shelter(scene,B,G,art,S,1932.956,3706.419,true)
 coach(B,g,art,1940.891,3741.317)
}
