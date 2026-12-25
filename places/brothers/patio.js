import {patio} from './plan.js'

const {sin,cos,PI}=Math
const coal=0x282b27,black=0x161918,slate=0x475151

function parasol({B,f,sign},x,z){
 f.lathe(x,z,[[.3,0],[.3,.073],[.039,.105],[.032,2.83],[.049,2.848],[0,2.893]],coal,10)
 const center=f.p(x,2.83,z)
 function corner(i,h,r=1.67){
  const a=i*PI/4+PI/8
  return f.p(x+sin(a)*r,h,z+cos(a)*r)
 }
 for(let i=0;i<8;i++){
  const p=(h,j=0)=>corner(i+j,h)
  B.poly([p(2.368),p(2.368,1),center],i%2?0x282929:0x212526)
  B.poly([p(2.202),p(2.202,1),p(2.368,1),p(2.368)],black)
  B.poly([p(2.198),p(2.198,1),p(2.226,1),p(2.226)].map(([a,y,d])=>[a+(a-x)*.002,y,d+(d-z)*.002]),0xd4de68)
  const angle=i*PI/4+PI/8,dx=sin(angle),dz=cos(angle)
  f.beam([x,2.795,z],[x+dx*1.651,2.346,z+dz*1.651],.012,black,4)
  if(i%2===1){
   const band=(t,y)=>corner(i+t,2.364+y,1.56)
   sign.face([band(.325,0),band(.675,0),corner(i+.695,2.486,1.204),corner(i+.305,2.486,1.204)])
  }
 }
}

function chairs(B,x,z){
 const f=B.frame(x,z)
 f.lathe(0,0,[[.26,0],[.26,.046],[.054,.06],[.047,.714],[.57,.72],[.57,.762],[0,.762]],coal,16)
 for(const s of [-1,1]){
  const q=B.frame(x+s*.926,z,0,s)
  for(const side of [-1,1]){
   q.beam([side*.23,.008,.232],[side*.177,.415,.162],.016,coal,5)
   q.beam([side*.23,.008,-.264],[side*.19,.914,-.275],.018,coal,5)
   q.beam([side*.19,.641,-.217],[side*.19,.638,.225],.014,coal)
   q.beam([side*.19,.64,.201],[side*.2,.383,.204],.013,coal)
  }
  for(let i=0;i<5;i++)q.block(0,.42,i*.08-.166,.43,.036,.069,slate)
  for(let i=0;i<4;i++)q.block(0,.629+i*.072,-.266,.401,.062,.026,slate)
 }
}
function flowers({f,B},x,z){
 f.block(x,0,z,2.93,.51,.476,coal)
 f.block(x,.482,z,3,.064,.514,slate)
 f.block(x,.546,z,2.93,.014,.471,black)
 for(let i=0;i<54;i++){
  const X=x-1.36+(i%18)*.16+.044*cos(i*4),Z=z-.193+.178*Math.floor(i/18)+sin(i*5)*.035
  const y=.572+.069*sin(i*1.26)+.042*(i%3)
  for(let j=0;j<4;j++){
   const a=i*2.4+j*1.57,l=.133+.057*sin(7*i+j),u=cos(a),v=sin(a)
   B.poly([f.p(X,.54,Z),f.p(X+u*l*.6-v*.076,y,Z+v*l*.6+u*.076),
    f.p(X+u*l,y+.078*cos(i+j),Z+v*l),f.p(X+u*l*.6+v*.076,y,Z+v*l*.6-u*.076)],
    [0x557647,0x7c924b,0x466336,0x314e2b][(i+j)%4])
  }
  if(i%3===0)continue
  const col=[0xc92652,0xff719e,0xf0e7d0,0xff5249,0x9b134c][i%5]
  for(let j=0;j<4;j++){
   const X1=X+.056*cos(j*1.6),Z1=Z+.053*sin(j*1.6),Y=y+.04+.049*cos(i+j)
   f.lathe(X1,Z1,[[.013,Y],[.049,Y+.044],[.009,Y+.06]],col,4,79)
  }
 }
}

export function terrace(V){
 for(const a of patio){
  chairs(V.B,a,1.75)
  parasol(V,a,1.75)
  flowers(V,a,3.035)
 }
}
