import {M,stone,ivory,cream,gold,bronze,iron} from './finishes.js'
import {archivolt,doors,legend,wallLight,windowBay} from './details.js'
import {zodiac} from './paintings.js'
const {min,PI,sin,cos}=Math
const slate=0x8c8470,limestone=0xad9d80
function stonePier(f,x,z){
 f.block(x,0,z,.794,3.54,.801,slate,M.marble)
 for(const [y,w,h,col]of [[0,1.037,.156,slate],[.156,.946,.169,stone],[.326,.864,.07,cream],
  [2.832,.839,.063,limestone],[2.969,.924,.17,stone],[3.137,1.012,.167,cream],[3.304,1.057,.092,stone]])
  f.block(x,y,z,w,h,w,col,M.marble)
}
function ceiling(B,f){
 // A groin vault over each bay. Both diagonals share their corner
 // coordinates and the inlaid trellis continues up to the arris.
 for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
  const x=i*5.126,z=-3.595-j*4.23
  const point=(u,v)=>{
   const y=3.352+2.627*cos(PI/2*min(Math.abs(u),Math.abs(v)))
   return f.p(x+u*2.563,y,z+v*2.115)
  }
  for(let a=-6;a<6;a++)for(let b=-6;b<6;b++){
   const u=a/6,v=b/6,U=(a+1)/6,V=(b+1)/6
   const pts=[[u,v],[U,v],[U,V],[u,V]]
   const uv=pts.flatMap(([x,y])=>[.5+.5*x,.5+.5*y])
   B.poly(pts.map(([x,y])=>point(x,y)),0xe3c58b,M.trellis,uv)
  }
  for(const dir of [-1,1]){
   for(let k=-6;k<6;k++){
    const a=k/6,b=(k+1)/6
    const p=t=>[x+t*2.563,3.318+2.624*cos(PI/2*t),z+t*2.115*dir]
    f.beam(p(a),p(b),.076,cream,7)
   }
  }
 }
}
function entry(f,B,art,x,id){
 const g=B.frame(x,-1.436,-1,0)
 windowBay(B,g,0,.09,3.369,1.773)
 doors(g,0,.056,3.458,3.33,bronze)
 for(const s of [-1,1]){
  g.block(s*1.782,0,.219,.188,3.392,.498,iron)
  g.block(s*1.635,0,.287,.079,3.398,.26,gold,M.brass)
 }
 g.block(0,3.156,.268,3.568,.292,.313,iron)
 legend(art,['M U S I C    ·    P O E T R Y','D A R T M O U T H    S T','T R U T H    ·    R O M A N C E'][id],
  '#292320','#ecd6a5')(g,0,3.184,.435,2.357,.249)
 archivolt(B,g,0,3.378,1.773,.257,.372,.386,cream)
 archivolt(B,g,0,3.378,2.064,.057,.422,.367,stone)
}
function pendant(f,x,z){
 f.beam([x,5.989,z],[x,4.3,z],.016,bronze,6)
 f.lathe(x,z,[[.021,3.597],[.126,3.722],[.209,3.826],[.27,4.007,0xffe195,M.globe],
  [.242,4.343,0xffdfa3,M.globe],[.287,4.376],[.072,4.512],[.018,4.653]],bronze,12,M.brass)
 for(let j=0;j<6;j++){
  const a=j*PI/3
  f.beam([x+.218*cos(a),3.784,z+.218*sin(a)],[x+.257*cos(a),4.367,z+.257*sin(a)],.012,gold)
 }
}
export function foyer(B,art){
 const f=B.frame(0,0)
 // The close-up of the zodiac points nearly straight down. Keep floor
 // triangles small so clipping and the marble joints stay stable there.
 f.block(0,-.13,-7.78,15.545,.121,12.995,0xe5d8c4,M.lobby)
 for(let i=-6;i<=6;i++)for(let j=-5;j<=5;j++){
  const p=(x,z)=>f.p(1.28*(i+x),0,-7.68+1.28*(j+z))
  B.poly([p(-.5,.5),p(.5,.5),p(.5,-.5),p(-.5,-.5)],0xe5d8c4,M.lobby)
 }
 f.block(0,0,-1.351,15.593,6.792,.163,slate,M.marble)
 for(const side of [-1,1]){
  const g=B.frame(side*7.704,0,0,side)
  g.block(-7.69*side,0,-.084,12.655,6.85,.167,limestone,M.marble)
  for(const [i,d]of [3.594,7.824,12.054].entries()){
   const a=-d*side
   const labels=side>0?['FRANKLIN','EMERSON','HAWTHORNE']:['PIERCE','ADAMS','LONGFELLOW']
   doors(g,a,.045,1.777,2.746)
   archivolt(B,g,a,3.034,1.641,.209,.156,.166,cream)
   legend(art,labels[i],'#665038','#f1d69e')(g,a,3.154,.171,1.824,.248)
   for(const sign of [-1,1])g.block(a+sign*1.014,0,.072,.189,2.798,.215,stone,M.marble)
  }
  for(const d of [5.71,9.94]){
   stonePier(f,2.563*side,-d)
   wallLight(f,side*2.563,2.026,.404-d)
   stonePier(f,7.62*side,-d)
  }
 }
 for(const i of [-1,0,1])entry(f,B,art,i*5.126,i+1)
 for(const x of [-5.126,0,5.126])pendant(f,x,-7.825)
 for(const d of [3.595,12.055])pendant(f,0,-d)
 for(const x of [-6.817,6.817,-2.002,2.002])f.block(x,.001,-7.783,.041,.006,12.151,gold,M.brass)
 for(const z of [-5.514,-9.247])f.block(0,.001,z,13.664,.006,.046,gold,M.brass)
 ceiling(B,f)
 zodiac(art,f)
}
