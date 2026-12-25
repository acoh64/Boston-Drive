import {drum} from '../../landmarks.js'
import {ionic,stoneText} from '../rogers.js'
import {slab,crest,start,run} from './plan.js'
import {stone,pale,lintel,granite,edge,shadow,window,pier,stairs,inscription,cornice,brackets} from './limestone.js'

const {abs,cos,sin,PI,sqrt}=Math

// Lobby 10 is open on the first and third floors. Bring the old dome
// back onto a single plane 24.2 m above the lawn. Leave sightlines for
// both galleries inside and for the axes through Buildings 3 and 4.
export function portico(V){
 const {B,S,f,details}=V
 const fine=details.f
 const {block}=f
 block(.225,-3.679,-36.837,38.13,26.713,36.008,stone,5)
 block(.25,14.983,-17.65,38.132,8.092,2.429,stone,5)
 block(.27,14.986,-10.671,51.076,8.086,14.326,stone,5)
 block(.27,10.035,-8.018,51.076,5.05,8.944,stone,5)
 block(.27,-3.637,-8.018,51.076,3.663,8.944,stone,5)
 for(const s of [-1,1])block(.27+s*19.94,0,-8.023,11.16,10.256,9.03,stone,5)
 for(let i=-4;i<=4;i++){
  const x=i*4.195
  if(abs(i)<=2){
   block(x,9.743,-3.622,3.681,.603,.143,granite,4)
   for(const side of [-1,1])block(x+side*1.839,0,-3.814,.518,10.18,.68,stone,5)
   window(V,f,x,10.26,-3.401,3.157,3.652,5,1)
  }else{
   block(x,0,-3.713,4.216,11.113,.537,stone,5)
   window(V,f,x,.344,-3.237,2.96,13.67,19,3)
  }
  for(let k=0;k<2;k++){
   const z=-1.975+.96*k
   fine.block(x,13.983,z,3.82,.162,.842,lintel)
   fine.block(x,13.962,z,3.46,.132,.642,granite)
  }
 }
 block(0,-2.614,-1.478,45.785,2.61,4.207,granite,4)
 stairs(V,f,0,start,45.74,slab-crest,10,run,false)
 for(const s of [-1,1]){
  block(20.952*s,-2.718,-1.719,3.166,17.068,3.529,stone,5)
  block(s*22.452,-1.547,2.417,.861,1.726,3.761,lintel,4)
  pier(f,s*21.581,0,.047,1.957,14.094)
  for(let k=0;k<12;k++)fine.panel(s*21.559,.921+k*1.034,.395,1.947,.014,edge)
 }
 for(let j=0;j<10;j++){
  const a=(j-4.5)*4.195
  ionic(B,f,a,-.788,1.034)
  S.post(a,-.788,.849)
 }
 for(const [y,h,d,col,w]of [
  [14.053,.333,.153,lintel,44.536],[14.373,.229,.26,pale,44.729],
  [14.59,.232,.198,edge,44.422],[14.817,.231,.393,pale,44.957],
  [15.027,1.789,.253,stone,44.536],[16.793,.218,.429,pale,44.951],
  [17.002,.228,.501,lintel,45.082],[17.213,1.55,.249,0xa69c8c,44.493],
  [18.761,.087,.367,edge,44.692],[18.847,.411,.648,pale,45.172],
  [19.243,.128,.835,stone,45.386]
 ])block(.034,y,d-1.924,w,h,3.848,col)
 inscription(V,f,.041,15.214,.274,40.044,'MASSACHVSETTS INSTITVTE OF TECHNOLOGY',1.361)
 for(let i=-5;i<=5;i++){
  const x=i*4.086
  block(x,17.226,.252,.512,1.55,.573,stone)
  block(x,18.145,.574,.659,.648,.482,lintel)
  block(x,18.659,.649,.741,.196,.677,pale)
  fine.block(x,18.024,.491,.358,.406,.425,granite)
 }
 for(let j=0;j<139;j++){
  const x=(j-69)*.318
  fine.block(x,18.372,.293,.114,.438,.166,lintel)
  fine.block(x,17.453,.288,.122,.517,.203,granite)
 }
 for(let i=0;i<112;i++)fine.block(i*.392-21.716,17.23,.348,.173,.239,.529,pale)
 block(.24,18.81,-2.624,50.966,4.237,1.868,stone,5)
 block(.241,22.712,-2.597,51.121,.276,2.164,lintel)
 block(.241,22.978,-2.588,51.417,.293,2.293,pale)
 block(.237,23.03,-10.248,51.135,.174,13.913,0x837f75)
 block(.291,22.873,-35.688,38.369,.727,38.817,lintel,5)
 for(let i=0;i<3;i++)fine.panel(.239,19.328+1.372*i,-1.662,50.593,.023,0xb5aa95)
 for(let s of [-1,1]){
  const x=s*24.063
  block(x,.01,-2.811,3.636,19.081,2.459,stone,5)
  pier(f,x,0,-1.669,2.386,14.521)
  cornice(f,x,17.526,-1.547,3.878)
  brackets(fine,x,17.526,-1.547,3.808)
 }
 drum(B,S.F(0,0,1,0,slab))
 // Fine stone coursing and radial tuckpointing above the stepped drum.
 const X=.294,Z=-35.756,baseY=slab-crest
 // MCMXVI on its flat projecting stone frame above the parapet.
 const faceZ=Z+19.142,Y=baseY+29.823
 block(X,Y-.926,faceZ-.212,6.207,1.93,.419,stone,4)
 for(const s of [-1,1]){
  block(X+s*3.051,Y-.959,faceZ,.189,1.964,.138,lintel)
  block(X,Y+s*.903-.051,faceZ,6.207,.121,.165,lintel)
  block(X+s*2.941,Y-.887,faceZ+.031,.044,1.779,.021,pale)
 }
 block(X,Y+.913,faceZ,6.352,.108,.366,pale)
 block(X,Y-1.02,faceZ-.002,6.217,.095,.239,edge)
 stoneText(V.art,'MCMXVI',496,'#968975')(f,X,Y-.795,faceZ+.013,5.841,1.621)
 for(let j=0;j<12;j++){
  const R=16.801-j*.938,Y=baseY+22.79+sqrt(22.88**2-R*R)
  fine.lathe(X,Z,[[R+.021,Y-.011],[R-.016,Y+.021]],0xb2ab9a,112)
 }
 for(let j=1;j<=9;j++){
  const Y=baseY+25.706+j*.684
  fine.lathe(X,Z,[[18.948,Y],[18.948,Y+.022]],0xbdb29d,96)
 }
 for(let i=0;i<64;i++){
  const a=PI*i/32
  for(let j=0;j<7;j++){
   const point=k=>{
    const r=16.865-k*1.647
    return [X+r*sin(a),baseY+22.816+sqrt(22.88**2-r*r),Z+r*cos(a)]
   }
   fine.beam(point(j),point(j+1),.016,0xb7aa95,3)
  }
 }
 for(const s of [-1,1])for(let n=0;n<3;n++)S.light(V.scene,s*(3.862+6.885*n),.775,1.883,0xffdcc1,.673)
}
