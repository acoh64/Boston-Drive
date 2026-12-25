import {print} from './prints.js'
import {extras,shades} from './body.js'

const {cos,sin,PI}=Math
const {accent,brim,lining,drink}=shades
const ink=0x1b1c20,stitch=0xbdbcb5

// The shaft and handle both use the wrist transform. Alternate panels
// share their rib vertices but have a shallow catenary along the edge.
function clothing({select,patch,strand,oval,pocket,sharp,mid,n,m}){
 select(13,extras.umbrella)
 const R=604,U=917
 const rib=(i,t)=>{
  const a=2*PI*i/8,j=i-Math.floor(i)
  const r=R*t*(1-.064*sin(PI*j))
  return [18+r*sin(a)-57*t*t,U-284*t*t+31*t*t*sin(PI*j),-11-r*cos(a)]
 }
 for(let i=0;i<8;i++){
  patch(sharp?6:mid?4:2,mid?5:3,accent,(u,v)=>[...rib(i+u,v),.76+((i&1)?.182:.01)+.108*sin(u*PI)-v*.19])
  if(mid){
   strand([0,.32,.56,.77,.9,1].map(j=>[...rib(i,j),3.1]),lining,4)
   strand([[18,342,-11,3.7],[...rib(i,.47),3.7]],ink,4)
   if(sharp){
    strand([0,.2,.4,.6,.8,1].map(j=>[...rib(i+j,1),5.31]),brim,5)
    oval(...rib(i,1),6,11,6,stitch,7,4)
   }
  }
 }
 strand([[18,-161,-11,8],[18,U,-11,7],[18,U+36,-11,9]],ink,6)
 if(mid){
  strand([[18,-24,-11,11],[18,-156,-11,13],[18,-176,-3,14],[18,-186,24,14],[18,-166,48,14],[18,-134,52,12]],lining,m)
  oval(18,U,-11,34,16,34,lining,m,5)
 }

 // Gusseted paper bag with twine loop handles and contrasting tissue.
 select(13,extras.bag)
 for(const x of [2,97])strand([[x,-243,-86,5],[24,-89,-43,5],[20,-65,-19,5],[20,-63,12,5],
  [21,-82,34,5],[x,-239,94,5]],0xb79470,4)
 pocket(53,-373,0,71,148,149,0xd0a477)
 pocket(53,-225,0,68,1,147,0x563829)
 if(mid){
  pocket(125,-369,0,1,118,128,0xcca073)
  pocket(127,-367,0,1,39,76,lining)
  for(let i=0;i<3;i++)pocket(129,-352-i*11,0,1,3,[51,28,44][i],0xeee3b3)
  for(const s of [-1,1]){
   pocket(54,-378,150*s,6,145,1,0xb9875c)
   strand([[41,-237,61*s,26],[62,-207,s*73,52,21],[90,-161,s*116,38,3]],drink,m)
  }
 }

 select(10,extras.leash)
 if(mid){
  strand([[27,-53,4,9],[-33,-88,-37,9],[-31,-41,-72,9],[-47,-8,-21,9],[6,-29,3,10],[27,-53,4,9]],accent,m)
  oval(-21,-74,-31,31,37,54,lining,m,6)
 }
 if(!mid)return
 // Mirrorless camera. Joint 14 sits at the body of the camera. It
 // follows the straps until the arms lift it into shooting position.
 select(14,extras.camera)
 pocket(0,0,-2,74,47,32,ink)
 pocket(-13,43,-7,36,12,19,ink)
 pocket(-13,55,-7,29,5,11,stitch)
 pocket(-12,0,30,44,31,4,0x59707f)
 pocket(58,0,-34,21,42,22,ink)
 strand([[0,0,-16,46],[0,0,-58,48],[0,0,-98,37]],ink,n)
 strand([[0,0,-74,42],[0,0,-79,41]],stitch,n)
 oval(0,0,-99,29,29,6,0x38596b,n,6)
 if(sharp){
  for(const x of [-62,52])oval(x,46,0,11,8,11,stitch,n,6)
  oval(-9,12,-104,9,11,2,0x91abb9,n,6)
 }
}

export const sidewalkKit={print,shirts:true,clothing,camera:true}
