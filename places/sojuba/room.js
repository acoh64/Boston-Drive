import {ink} from '../../panels.js'
import {finish as M} from '../fitout.js'
import {windows} from './facade.js'
import {posts,height as H} from './plan.js'

const {PI,cos,sin}=Math
const black=0x28252d,walnut=0x4f2423,wood=0x763f29
function capitals(K){
 for(const [x,d] of posts){
  const {f}=K,z=-d
  // Square wire forms run up the speckled cast-iron mushroom columns.
  f.lathe(x,z,[[.31,0],[.31,.186],[.273,.256],[.258,H-1.512],[.274,H-1.257],
   [.326,H-1.035],[.428,H-.867],[.6,H-.717],[.875,H-.582],[1.08,H-.518],
   [1.148,H-.297],[1.148,H-.151],[1.291,H-.106],[1.292,H]],0x968476,24,M.granite)
  const k=(x+.683)*2.15
  for(const off of [0,.172]){
   const a=sin(k+off),b=cos(k+off)
   f.beam([x+a*.257,0,z+b*.257],[x+a*.257,H-1.149,z+b*.257],.012,0x514948,7)
  }
  f.block(x+sin(k)*.284,1.029,z+cos(k)*.284,.085,.16,.076,0x6a6051,M.steel)
  K.shadow(x,d,.702,.656,.786,.266)
 }
}
function booth(K){
 const {f,art}=K,{block}=f
 const x=6.976,z=-19.61
 block(x,0,z,5.482,H,.459,0x373039,M.felt)
 block(x,.049,z+.605,3.321,.256,.954,0x714451,M.oak)
 block(x,.256,z+.388,3.226,.808,.21,0xeb9a8f,M.leather)
 const candy=0xf7929b
 for(const s of [-1,1]){
  block(x+s*1.529,.166,z+.744,.221,.535,.89,candy,M.leather)
  block(x+s*1.524,.635,z+.713,.236,.088,.925,0xfbb0a6,M.leather)
  block(x+s*.706,.301,z+.751,1.392,.141,.814,candy,M.leather)
  for(let j=0;j<8;j++){
   const a=x+s*(.091+.177*j)
   block(a,.457,z+.528,.171,.632,.107,0xf7a9b2,M.leather)
   f.lathe(a,z+.968,[[.042,.049],[.039,.134]],0xa57b4f,6,M.chrome)
  }
  block(x+s*1.064,.122,z+1.217,.873,.036,.041,0xfb3453,M.bulb)
 }
 block(x,.125,z+1.211,1.137,.042,.034,0xff314e,M.bulb)
 const sign=art.plate('Photo booth',844,443,c=>{
  c.textAlign='center';c.textBaseline='middle';c.lineCap='round'
  const tube=(paint,col)=>{
   c.shadowColor=col
   for(const blur of [36,19,9,2]){
    c.shadowBlur=blur;c.fillStyle=blur>2?col:'#fffddc';c.strokeStyle=c.fillStyle
    paint()
   }
  }
  tube(()=>{
   c.lineWidth=6;c.beginPath()
   c.moveTo(327,51);c.bezierCurveTo(305,3,241,50,289,92);c.bezierCurveTo(356,133,289,190,263,132)
   c.moveTo(351,66);c.bezierCurveTo(351,14,412,14,412,66);c.lineTo(412,118)
   c.bezierCurveTo(412,177,351,173,351,118);c.lineTo(351,66)
   c.moveTo(493,30);c.lineTo(493,124);c.bezierCurveTo(493,168,433,165,433,125)
   c.moveTo(525,30);c.lineTo(525,120);c.bezierCurveTo(525,172,590,173,590,122);c.lineTo(590,30)
   c.stroke()
  },'#2affb9')
  c.save();c.translate(405,242);c.rotate(-.07);c.font='italic 106px "Brush Script MT", "Snell Roundhand", cursive'
  tube(()=>c.fillText('made me do it',0,0,695),'#ff5c22');c.restore()
  c.font='lighter 49px Arial'
  tube(()=>c.fillText('#SOJUba',606,374,277),'#ff6033')
 })
 sign(f,x,1.346,z+.244,3.089,1.622,0xffffff,1.377)
 block(x-2.41,.022,z+.289,.431,3.966,.271,0x3b2d28,M.oakZ)
 for(const s of [-1,1]){
  const a=x+s*1.893
  f.lathe(a,-18.237,[[.137,.009],[.13,.047],[.028,.089],[.027,.88],[.055,.9],[.055,.945],[.007,.962]],0x604633,12,M.chrome)
 }
 for(let j=0;j<16;j++){
  const p=i=>[x+(i-8)*.2366,.882-.224*sin(PI*i/16),-18.235]
  f.beam(p(j),p(j+1),.018,0x66212f)
 }
 K.shadow(x,-z-.631,3.353,1.253,.791,.24)
}
export function room(K){
 const {f,art,g}=K,{block}=f
 block(0,-.237,-10.11,22.057,.237,20.229,0x754e39,M.plank)
 for(let side of [-1,1]){
  const x=side*10.894
  block(x,.014,-10.14,.179,H,20.059,side<0?0x62382c:0x744141,side<0?M.brick:M.felt)
  for(const y of [.023,.88,1.225,3.516])block(x-side*.132,y,-10.07,.15,.139,19.89,wood,M.oakZ)
  block(x-side*.136,1.373,-10.14,.065,.023,19.907,0xff9465,M.lit)
 }
 block(0,0,-20.194,22.11,H,.21,0x724137,M.brick)
 block(-2.14,0,-18.732,14.249,H,1.132,black)
 block(-9.516,0,-9.916,2.331,H,19.686,black,M.felt)
 const transom=art.plate('Kitchen sign',212,54,c=>ink(c,'KITCHEN',106,28,43,205,'#ffe5ab'))
 transom(f,-3.68,2.566,-18.084,1.584)
 block(-3.68,.05,-18.09,2.287,2.383,.184,0x3b393b,M.steel)
 for(const x of [-4.231,-3.128]){
  block(x,.107,-17.974,1.086,2.282,.102,0x918d82,M.steel)
  block(x,1.198,-17.902,.434,.675,.066,black)
  block(x,1.262,-17.862,.317,.561,.024,0xe8a054,M.lit)
  block(x,.761,-17.86,.383,.132,.025,0xd6ceba,M.chrome)
 }
 for(let j=0;j<22;j++){
  const x=.058+j*.198
  block(x,.014,-18.071,.087,3.79,.193,j%3?0x924d32:0x713722,M.oak)
 }
 const specials=art.plate('Korean kitchen board',578,351,(c,w,h)=>{
  c.fillStyle='#18241d';c.fillRect(0,0,w,h)
  c.strokeStyle='#efe3c2';c.lineWidth=3;c.strokeRect(15,15,w-30,h-30)
  ink(c,'오늘의 메뉴',289,66,61,469,'#ffb468')
  for(const [j,s]of ['치킨     /     FRIED CHICKEN','떡볶이     /     TTEOKBOKKI','콘치즈     /     CORN CHEESE'].entries())
   ink(c,s,286,141+j*67,33,504)
 })
 block(2.061,1.287,-17.917,3.308,2.111,.188,wood,M.oak)
 specials(f,2.061,1.341,-17.816,3.162)
 // The glass is shared with the exterior. No extra wall behind it.
 block(0,4.308,-.169,21.733,H-4.211,.232,0x383236,M.steel)
 let left=-11.021
 for(const [l,r,sill] of windows){
  const x=(l+r)/2
  block((left+l)*.5,0,-.294,l-left,4.31,.172,0x864939,M.brick)
  if(sill>.04)block(x,0,-.206,r-l,sill,.299,wood,M.oak)
  g.panel(x,sill,-.086,r-l,4.287-sill,0x465977)
  left=r
 }
 block((left+11.07)/2,0,-.294,11.07-left,4.312,.172,0x864939,M.brick)
 for(const [x,z] of [[8.725,-.627],[10.05,-18.426]]){
  block(x,2.983,z,.684,.241,.139,0x38232c)
  block(x,3.224,z,.033,H-3.218,.063,black)
  const sign=art.plate('Exit light',130,49,c=>{
   c.fillStyle='#ac151d';c.fillRect(0,0,130,49);ink(c,'EXIT',65,27,38,116)
  })
  sign(f,x,2.993,z+.074,.594)
 }
 capitals(K);booth(K)
 // Host stand & reservations ledger at the foot of the first column.
 block(6.264,.046,-3.567,.767,.939,1.56,walnut,M.bead)
 block(6.264,.96,-3.567,.911,.119,1.743,wood,M.oak)
 block(6.327,1.093,-3.138,.433,.032,.353,0xdcd8cb,M.felt)
 block(6.267,1.102,-3.792,.065,.26,.069,black,M.steel)
 block(6.257,1.278,-3.781,.085,.256,.391,black)
 block(6.206,1.283,-3.779,.023,.232,.357,0x909eac,M.lit)
 K.shadow(6.264,3.567,.935,1.774,.737,.246)
}
