import {both,steel,ink,red,green,gold,iron} from './geometry.js'
const {sin,cos}=Math
const gray=0x6e777a,brass=0xbba16c

function wallDisplays(k,sign){
 const {id,m,blue,H,a,b,island,lo}=k
 const outer=island||k.split
 const side=outer?1:-1
 const wall=d=>outer?lo(d):k.hi(d)
 function panel(d,w=4.8){
  if(d<=a+w*.5+.138||d>=b-w*.5-.138)return null
  // The wall flares on the Bowdoin loop. Follow its chord rather than
  // letting the leading end of each long sign disappear into the tile.
  const f=d-w*.5,t=d+w*.5
  const L=k.point(f,wall(f),0),R=k.point(t,wall(t),0),x=R[0]-L[0],z=R[2]-L[2]
  const u=k.hand*side/Math.hypot(x,z)
  return k.B.frame((L[0]+R[0])*.5,(L[2]+R[2])*.5,x*u,z*u,k.level(d))
 }
 const onWall=(f,paint,w,h,y)=>{
  f.block(0,y-.049,.069,w+.104,h+.098,.13,ink)
  paint(f,0,y,.146,w,h)
 }
 const spacing=blue?14.544:18.732
 for(let i=-3;i<=3;i++){
  const d=m+spacing*i,f=panel(d)
  if(!f)continue
  onWall(f,k.shared?sign.short:sign.name,4.586,.832,3.172)
 }
 for(const s of both){
  const q=m+s*(blue?9.35:11.11),n=m+s*(blue?19.568:27.411)
  const f=panel(q),g=panel(n)
  if(f&&id!=='aqucl'&&id!=='chncl'){
   if(id==='gover'||id==='dwnxg'||id==='milk'&&k.dir===1)onWall(f,sign.mosaic,4.158,.825,2.071)
   else if(id==='state'||id==='milk'||id==='bomnl'||id==='mvbcl')onWall(f,sign.art,3.14,1.521,1.576)
   else{
    onWall(f,sign.ads[s>0?0:1],1.182,1.672,H+.361)
    const v=panel(q+s*1.694)
    if(v)onWall(v,sign.map,1.151,1.531,H+.439)
   }
  }
  if(g&&id!=='aqucl'&&id!=='chncl'){
   if(id==='state'||id==='north')onWall(g,sign.art,3.27,1.631,1.491)
   else if(id==='gover'||id==='milk'||id==='dwnxg')onWall(g,sign.direction[k.dir],3.943,.914,2.017)
   else onWall(g,sign.emblem,3.216,.901,1.993)
  }
  const v=panel(m+s*(blue?42.968:56.396),4.031)
  if(v&&id==='gover')onWall(v,sign.mosaic,4.071,.83,2.154)
  else if(v&&id!=='tumnl'&&id!=='aqucl')onWall(v,sign.direction[k.dir],3.822,.875,1.969)
 }
}
function greenRoad(k,sign){
 const {a,b,H,back,face,sections,m}=k
 // The low boarding edge faces the inbound trolley track at North.
 // Match the offset to the companion platform in transit/hallKit.
 const rail=back(m)+1.644,top=H-.347
 sections(({d,slab,wall})=>{
  const x=back(d)
  slab(x-.667,x,H+.011,gold,3)
  wall(x,top-.231,H,0xc0b699,4)
  slab(rail-1.567,rail+1.567,top-.163,0x655d56,10)
  for(const s of both){
   const y=rail+s*.718
   slab(y-.059,y+.059,top,steel,7)
   wall(y-.041,top-.157,top,iron)
   wall(y+.041,top-.157,top,iron)
   slab(y-.094,y+.094,top-.129,iron)
  }
  slab(rail-.028,rail+.028,5.561,brass,6)
  wall(rail+.028,5.561,5.601,brass,6)
 })
 for(let i=-4;i<=4;i++){
  const d=m+i*13.83,f=face(d,rail)
  f.block(0,5.571,0,.058,.062,3.431,iron)
  f.block(0,5.553,0,.218,.104,.276,brass)
  if(i%2===0){
   f.block(0,3.276,1.533,4.231,.832,.15,ink)
   sign.short(f,0,3.302,1.619,4.181,.777)
   for(const s of both)f.block(s*1.551,4.063,1.531,.043,1.722,.057,iron)
  }
 }
 // Route equipment on the terminal wall faces the low-floor lane.
 for(const d of [a+5,b-5]){
  const f=face(d,rail+1.71)
  f.block(0,.77,.128,1.126,2.279,.241,iron)
  f.panel(0,.88,.253,.921,1.984,gray,6)
  f.panel(0,2.014,.258,.484,.516,green)
  for(let j=0;j<4;j++)f.panel(0,1.158+.083*j,.26,.731,.047,ink)
 }
}
function market(k){
 const {face,back,sections,m,height}=k
 // Large silver steam lines and smaller red fire piping paired with the
 // brickwork of the Washington Street subway.
 sections(({wall,slab})=>{
  const x=back(m)
  for(const [a,w,c] of [[x-.823,.217,steel],[x-1.068,.112,red],[x-1.354,.085,iron]]){
   slab(a-w,a+w,height-.473,c,6)
   wall(a+w,height-.473,height-.316,c,6)
   wall(a-w,height-.473,height-.316,c,6)
  }
 })
 for(let i=-10;i<=10;i++){
  const d=m+i*6.084,f=face(d,back(d)-1.051)
  f.block(0,height-.514,0,.089,.077,1.044,gray,6)
  f.block(0,height-.474,.498,.084,.486,.09,gray,6)
 }
}
function lightwell(k,sign,clock){
 const {H,face,back,passage:{d,w}}=k
 const f=face(d,back(d)),height=H+2.756,half=w*.5
 const colors=[0xc93837,0xe67b2a,0xf1bb37,0xb7ce54,0x409675,0x4274be,0x695695,0x9b5074]
 // A real opening through the upper platform wall. The passage runs
 // over the lower northbound track, then turns out of view to the left.
 // Return the jambs to absorb the bend in the adjacent platform wall.
 f.block(0,H-.135,-4.25,w+.138,.161,8.64,0xb9835f,4)
 f.block(0,height,-4.26,w+.139,.141,8.69,0xaeafb0)
 for(const s of both){
  f.block(s*half,H,0,.199,2.903,.381,steel,6)
  f.block(s*half,H,-3.164,.166,2.837,6.398,k.tile,1)
  f.block(s*(half-.11),H+.323,-3.221,.077,.109,6.382,iron)
  f.beam([s*(half-.189),H+1.071,.036],[s*(half-.189),H+1.071,-6.426],.049,steel,7)
 }
 for(let i=0;i<8;i++){
  const z=-i*.795,c=colors[i]
  for(const s of both)f.block(s*(half-.077),H,z,.156,2.761,.573,c)
  f.block(0,height-.126,z,w,.139,.587,c)
  const y=height-.169
  f.block(0,y,z,2.123,.064,.162,iron)
  clock.wash([f.p(-.992,y-.003,z-.067),f.p(.992,y-.003,z-.067),f.p(.992,y-.003,z+.067),f.p(-.992,y-.003,z+.067)],i)
 }
 f.block(0,H,-8.422,w+.19,2.822,.164,k.tile,1)
 f.block(half-.005,H,-7.366,.216,2.844,2.089,k.tile,1)
 f.panel(0,H+.47,-8.336,w,.244,k.color)
 f.block(0,H+1.282,-8.327,2.836,.772,.118,ink)
 sign.alternative(f,0,H+1.307,-8.256,2.779,.722)
 f.block(0,height+.128,.183,3.334,.652,.322,ink)
 sign.change(f,0,height+.15,.356,3.237,.593)
}
function chinatown(k,sign){
 const {m,dir,face,H,width}=k
 // Each enamel bay forms a two-colour fold. Vary the reflection across
 // the leaves instead of using one pasted-on strip of colour.
 if(dir<0){
  const colors=[0xc53e37,0xe9652b,0xedae35,0xb3c742,0x67b245,0x2e9476,0x328eba,0x2d5e9e,0x704993,0xa33271]
  for(let j=0;j<44;j++){
   // The survey of the artwork specifies a 360 ft run and a denser
   // group near the stairs. Set the fins on the rail divider so
   // both people on the platform and people in the train see them.
   const t=(j-21.5)/21.5,d=m+54.86*(t*.707+t*t*t*.293)
   const f=face(d,k.lo(d),1)
   const center=.383+.031*cos(j*1.15),index=Math.floor((sin(j*.278)+1)*3.609)
   const half=.349+.12*cos(j*.81)
   for(const s of both){
    const x=s*half
    k.B.poly([f.p(x,.762,.207),f.p(0,.762,center),f.p(0,3.507,center),f.p(x,3.507,.207)],
     colors[index+s+1],0,null,[.83,1.17,1.31,1.099])
   }
   f.block(0,.446,.218,half*.219,.347,.086,iron,6)
  }
 }else{
  for(const s of both){
   const f=face(m+16.2*s,width)
   f.block(0,H+.937,.09,4.544,.939,.137,iron)
   sign.mosaic(f,0,H+.983,.164,4.426,.842)
  }
 }
}
function downtown(k,sign){
 const {a,b,dir,face}=k
 // From each boarding edge at Downtown Crossing, most of the opposite
 // side is running track. Separate the cable rack, old steel frames and
 // station-name strip here from the plain approach tunnel further on.
 const d=dir<0?b:a,s=dir<0?1:-1
 for(let j=0;j<6;j++){
  const D=d+s*(7.404+j*15.427),f=face(D,2.133)
  f.block(0,2.346,0,4.902,.994,.118,iron)
  const ad=j%3===1?sign.emblem:j%2===0?sign.name:sign.mosaic
  ad(f,0,2.401,.072,4.732,.883)
  f.block(0,3.38,.105,5.143,.096,.27,steel,6)
  f.block(0,3.358,.15,4.946,.041,.063,k.lamp,16)
  for(const x of both)f.block(x*2.386,2.102,-.098,.119,1.631,.276,gray,6)
 }
}
function tufts(k){
 const {m,width,H,face,B}=k
 // A pair of original pleated metal reliefs at the ends of the platform.
 // Triangular shadow planes give each coloured plate its own depth.
 for(const side of both){
  const f=face(m+side*55.196,width)
  for(let i=0;i<9;i++){
   const x=(i-4)*.856,y=H+1.093+.342*sin(i*1.372)
   const a=f.p(x-.732,y-.331,.122),b=f.p(x+.095,y+.621,.342),c=f.p(x+.698,y+.197,.159),d=f.p(x+.053,y-.491,.287)
   B.poly([a,b,d],[0xc55032,0xd49846,0x61999c][i%3],6)
   B.poly([b,c,d],[0x742f2b,0x83582c,0x23475a][i%3],6)
   f.block(x,y-.492,.117,.088,.782,.204,iron,6)
  }
 }
}
function aquarium(k,sign){
 const {m,H,face,width,sections}=k
 // Full-height glazed ceramic fields are broken by frames, stair
 // openings and bright, recessed door pairs at the ends.
 for(const i of [-8,-7,-5,-4,-3,-2,-1,1,2,3,4,5,7,8]){
  const f=face(m+i*5.394,width)
  sign.art(f,0,H+.116,.051,5.361,2.013)
  f.block(0,3.142,.047,5.391,.059,.069,steel,6)
 }
 sections(({wall,slab})=>{
  const x=width-.108
  wall(x,4.09,4.826,steel,9)
  slab(x,width,4.09,steel,6)
  wall(x-.012,4.092,4.152,0xcbe1f2,16)
 })
 for(const s of both){
  const f=face(m+s*45.375,width)
  f.block(0,H,.184,2.862,2.337,.276,steel,6)
  for(const j of both){
   f.block(j*.654,H,.366,1.271,2.228,.124,0x1b467f)
   f.panel(j*.654,H+1.145,.434,.712,.729,0x294758,6)
   f.block(j*.654,H+1.013,.481,1.204,.069,.063,steel,6)
  }
 }
}
function grating(k){
 const {lo,m,face,sections}=k
 sections(({wall,slab})=>{
  const x=lo(m)+.103
  wall(x,4.113,5.426,0x272426,9)
  wall(x+.015,5.386,5.572,steel,6)
  slab(lo(m),x+.024,4.113,iron)
 })
 for(let j=-12;j<=12;j++){
  const f=face(m+j*4.987,lo(m),1)
  f.block(0,4.024,.134,.077,1.559,.081,gray,6)
 }
}
export function details(k,sign,clock){
 wallDisplays(k,sign)
 if(k.shared)greenRoad(k,sign)
 if(k.id==='haecl')market(k)
 if(k.id==='milk'&&k.dir>0)lightwell(k,sign,clock)
 if(k.id==='chncl')chinatown(k,sign)
 if(k.id==='dwnxg')downtown(k,sign)
 if(k.id==='tumnl')tufts(k)
 if(k.id==='aqucl')aquarium(k,sign)
 if(k.id==='bbsta')grating(k)
}
