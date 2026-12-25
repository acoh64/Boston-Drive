import {panelAtlas,ink,rect} from '../../panels.js'
import {dice} from '../../architectural.js'
import {passenger} from '../../passengers.js'
import {height,around,first,last,bay,turns,tankRadius,waterLine,landing,windowAngle} from './plan.js'
import {M} from './light.js'

const {PI,sin,cos,max,min,abs}=Math
const deep=0x102037,trim=0x34445d,silver=0xa1bec7,aqua=0x5ceaff,birch=0xf1bc74
const blue='#0b2342',white='#edffff',yellow='#fada84',teal='#57e5e8'
function label(art,name,title,sub,color=teal){
 return art.plate(name,564,112,(c,w,h)=>{
  rect(c,0,0,w,h,blue);rect(c,0,0,9,h,color)
  ink(c,sub.toUpperCase(),32,28,21,w-55,color,'bold','left')
  ink(c,title,30,73,44,w-55,white,'bold','left')
 })
}

function tower({B,G,f},art){
 const r=tankRadius,R=9.22
 function strip(a,b,r,s,y,Y,h,H,color,k,g=B){
  g.poly([around(r,a,y),around(r,b,Y),around(s,b,H),around(s,a,h)],color,k)
 }
 function wall(a,b,r,y,Y,c,k,g=B){if(Y>y)strip(a,b,r,r,y,y,Y,Y,c,k,g)}
 // Two rows of 26 lights, transoms staggered with the rise of the ramp.
 const briefs=[
  ['Giant Ocean Tank','Caribbean reef'],
  ['Reef photo safari','Frame three animals'],
  ['Caribbean reef','200,000 gallons'],
  ['Green sea turtle','Myrtle  •  Since 1970'],
  ['Cownose ray','Look for wide wings'],
  ['Nurse shark','Look for two dorsal fins'],
  ['Yawkey Coral Reef Center','Top of the tank']
 ]
 function tag(t,j){
  const y=height(t),s=sin(t),c=cos(t),u=B.frame(s*6.2,c*6.2,c,-s,y)
  const [title,sub]=briefs[j],w=j===0||j===6?2.44:1.41
  const base=j===0?2.53:j===6?.72:.333
  u.block(0,base,-.012,w+.056,w*.199+.049,.078,deep)
  label(art,'tank'+j,title,sub,j===1?yellow:teal)(u,0,base+.024,.036,w)
 }
 for(let i=-1;i<=24;i++){
  const mid=i*bay,a=mid-bay/2,b=mid+bay/2
  let floor=0
  for(const t of [mid,mid+2*PI]){
   const h=height(t),y=h+.238,z=min(h+2.473,waterLine-.08)
   if(z<=y+.12)break
   wall(a,b,r+.03,floor,y,trim,0)
   wall(a,b,r+.037,y-.035,y+.021,silver,M.steel)
   wall(a,b,r+.015,y,z,aqua,M.glass,G)
   for(const j of [a,b-.014]){
    wall(j,j+.014,r+.06,y,z,deep,0)
    wall(j+.005,j+.007,r+.067,y,z,silver,M.steel)
   }
   wall(a,b,r+.038,z-.014,z+.034,0x577d8e,M.steel)
   floor=z+.031
  }
  wall(a,b,r+.043,floor,waterLine+.071,trim,0)
  for(let j=0;j<6;j++){
   const y=.01+(waterLine-.01)*j/6,Y=.01+(waterLine-.01)*(j+1)/6
   wall(a,b,r-.057,y,Y,deep,M.deep)
  }
  strip(a,b,r-.071,r+.125,waterLine+.081,waterLine+.081,waterLine+.081,waterLine+.081,silver,M.steel)
  wall(a,b,r+.12,waterLine+.049,waterLine+.08,aqua,M.lit)
  wall(a,b,r+.077,waterLine+.08,waterLine+.585,aqua,M.glass,G)
  f.beam(around(r+.1,a,waterLine+.59),around(r+.1,b,waterLine+.59),.029,silver,6)
  // Short radial spans keep the bottom and surface well behaved when the
  // underwater camera pitches toward the near rim of the cylinder.
  for(let j=0;j<6;j++){
   const lo=r*j/6,hi=r*(j+1)/6
   strip(a,b,lo,hi,.179,.179,.179,.179,0xf6dab0,M.sand)
   strip(a,b,lo,hi,waterLine,waterLine,waterLine,waterLine,aqua,M.water,G)
  }
 }
 for(const [j,t]of [0,windowAngle,17*bay,24*bay,31*bay,38*bay,turns+.39].entries())tag(t,j)
 // The surfaces, fascia, laminated guard and both rails are continuous
 // through the angle wrap. Leave a gap for the ground-floor bridge.
 const count=roundSteps(first,last,bay*.5)
 for(let i=0;i<count;i++){
  const a=first+i*bay*.5,b=a+bay*.5,y=height(a),Y=height(b)
  const deck=(r,s,l,h,c,k=0,g=B)=>strip(a,b,r,s,y+l,Y+l,y+h,Y+h,c,k,g)
  deck(r-.013,R,0,0,0x6c7881,M.tile)
  deck(r,R,-.247,-.247,0x263651)
  deck(R,R,-.247,.006,0x4a637d)
  deck(R+.004,R+.004,-.066,-.042,0x68e1e7,M.lit)
  deck(R-.33,R-.305,.006,.006,birch,M.lit)
  deck(r+.27,r+.281,.003,.003,silver,M.steel)
  if(abs((a+b)*.5)<bay*.96)continue
  deck(R-.046,R-.046,.077,.96,aqua,M.glass,G)
  deck(R-.095,R-.095,.006,.087,trim,M.steel)
  const post=(t,z)=>f.beam(around(R-.046,t,z),around(R-.046,t,z+1.004),.03,silver)
  if(i%2===0)post(a,y)
  for(const [h,rad,col]of [[1.02,.052,birch],[.933,.016,silver],[.131,.019,silver]]){
   f.beam(around(R-.046,a,y+h),around(R-.046,b,Y+h),rad,col,7)
  }
 }
 for(const t of [first,last]){
  const y=height(t)
  for(const r of [6.27,7.66,9.18])f.beam(around(r,t,y),around(r,t,y+1),.034,silver)
  for(const h of [.165,1.01])f.beam(around(6.19,t,y+h),around(R-.02,t,y+h),h>.2?.051:.026,birch)
  G.poly([around(6.26,t,y+.06),around(R,t,y+.06),around(R,t,y+1),around(6.26,t,y+1)],aqua,M.glass)
 }
 // Supporting piers under the first flight.
 for(let i=2;i<25;i+=2){
  const t=bay*i,u=B.frame(7.92*sin(t),7.92*cos(t),cos(t),-sin(t))
  u.block(0,-.29,0,.224,height(t)+.064,2.52,trim)
  u.block(0,-.28,.94,.41,height(t)+.05,.33,0x788596)
 }
}
function roundSteps(a,b,d){return Math.round((b-a)/d)}

// The farther galleries are seen across the penguin moat. Silhouettes of
// kelp and fish break the light along the lower edge of each viewing bay.
function waters(B,f,x,y,rand){
 for(const side of [-1,1]){
  const w=f.p
  for(let i=0;i<9;i++){
   const X=x+side*(1.04+rand()*1.68),Y=y+.341
   const h=.14+rand()*1.383,dx=.13*sin(i*1.86)
   const p=(t,l)=>w(X+t*dx+l+.046*sin(t*6.28),Y+h*t,.398)
   const c=i%2?0x153448:0x19405a
   B.poly([p(0,-.068),p(0,.052),p(.5,.028),p(.5,-.027)],c,M.screen)
   B.poly([p(.5,-.027),p(.5,.028),p(1,0)],c,M.screen)
  }
  for(let i=0;i<7;i++){
   const X=x+side*(.275+2.1*rand()),Y=y+.762+1.298*rand()
   const u=(a,h)=>w(X+side*a,Y+h,.414)
   const c=i%3?0xa7e6dc:0x072842
   B.poly([u(-.114,0),u(-.021,-.054),u(.144,0),u(.016,.053)],c,M.screen)
   B.poly([u(-.09,0),u(-.17,.046),u(-.17,-.046)],c,M.screen)
  }
 }
}
function hall({B,f,G},art){
 const rand=dice(325)
 // Transparent low rails at the front gallery and both sides of the bridge.
 function rail(x,z,X,Z){
  const s=roundSteps(0,Math.hypot(X-x,Z-z),1.84)
  const p=(i,y)=>[x+(X-x)*i/s,y,z+(Z-z)*i/s]
  for(let i=0;i<=s;i++)f.beam(p(i,0),p(i,.986),.022,silver,7)
  f.beam(p(0,1),p(s,1),.038,silver,8)
  f.beam(p(0,.066),p(s,.066),.027,trim)
  G.poly([p(0,.085),p(s,.085),p(s,.956),p(0,.956)],aqua,M.glass)
 }
 for(let i=-3;i<=3;i++)f.block(3.89*i,-.32,17.01,3.89,.32,5.48,0x667687,M.tile)
 f.block(0,-.305,11.21,3.81,.308,6.39,0x657885,M.tile)
 for(const s of [-1,1]){
  rail(s*1.88,9.004,s*1.88,landing)
  rail(s*1.88,landing,s*13.56,landing)
  rail(s*13.56,landing,s*13.56,19.23)
  f.block(1.708*s,.008,11.87,.038,.006,5.51,birch,M.lit)
  f.block(s*7.69,.008,14.511,11.854,.006,.04,birch,M.lit)
 }
 // Front observation area immediately above the penguin colony.
 const left=label(art,'peng','African penguins','Southern Africa',yellow)
 f.block(-8.13,.591,14.29,2.77,.547,.081,deep)
 left(f,-8.13,.595,14.339,2.72)
 const right=label(art,'up','Giant Ocean Tank  →','Spiral ramp  /  4 levels')
 f.block(5.894,.591,14.29,2.81,.547,.079,deep)
 right(f,5.894,.595,14.339,2.73)
 const door=B.frame(0,19.32,-1,0)
 door.block(0,-.36,0,36,12.9,.32,0x1d2c43)
 for(const s of [-1,1]){
  door.block(s*1.08,0,.19,2.15,2.8,.12,0x365471,M.steel)
  for(let i=0;i<2;i++){
   door.block(s*(.553+i*1.052),.16,.247,.98,2.51,.024,0x163652,M.screen)
   door.block(s*(.4+i*.96),.76,.32,.045,.79,.05,silver,M.steel)
  }
 }
 label(art,'exit','Exit to Central Wharf','New England Aquarium')(door,0,2.97,.238,3.98)
 label(art,'species','Moon jellies','Temperate waters')(door,-8.08,2.95,.269,3.93)
 label(art,'map','Caribbean coral reef','Giant Ocean Tank')(door,7.96,2.95,.269,4.42)
 for(const x of [-8.08,7.96]){
  door.block(x,.119,.181,6.14,2.601,.167,0x4a5d77,M.steel)
  door.block(x,.204,.287,5.923,2.42,.067,0x0e5d8a,M.screen)
  for(const j of [-1,1])door.block(x+2.952*j,.221,.379,.021,2.392,.018,aqua,M.lit)
 }
 for(let i=0;i<2;i++)waters(B,door,7.96,.06,rand)
 // Nearest walls of the atrium are concrete galleries, with blue viewing
 // windows breaking up the darker recessed bands.
 const galleries=['Tropical waters','Temperate waters','Northern waters','Coral Reef Center']
 for(const s of [-1,1,0]){
  const wall=s?B.frame(17.88*s,0,0,s):B.frame(0,-17.94)
  wall.block(0,-.76,0,38,13,.47,0x233357)
  for(let i=0;i<4;i++){
   const y=i*2.74
   wall.block(0,y-.232,1.684,36,.32,3.274,0x546279)
   wall.block(0,y-.19,3.32,36,.052,.037,i===1?birch:0x518594,M.lit)
   for(const l of [0,.15,.9])wall.block(0,y+l,3.28,36,.042,.059,silver,M.steel)
   for(let j=-11;j<=11;j++)wall.block(j*1.55,y,3.276,.043,.92,.044,silver,M.steel)
   for(let j=-2;j<=2;j++){
    const a=j*6.51
    wall.block(a,y+.27,.28,5.75,2.05,.115,deep)
    wall.block(a,y+.344,.35,5.54,1.92,.076,[0x1687a9,0x2863b7,0x1e7597,0x267e97][i],M.screen)
    waters(B,wall,a,y,rand)
    wall.block(a,y+.42,.404,.048,1.763,.023,deep)
    wall.block(a,y+2.451,1.419,.543,.059,.232,0xffe1ac,M.lamp)
    if(i===0&&j%2===0)wall.block(a+3.09,0,2.87,.36,11.54,.426,0x444e60)
   }
   if(!s)label(art,'hall'+i,galleries[i],'Level 0'+(i+1))(wall,0,y+.19,3.368,3.13)
  }
  if(s)for(const [a,i,size,pose]of [[4.51,1,.94,'photo'],[5.277,1,.72,''],[-2.313,2,1,''],[-2.944,2,.86,'phone'],[9.076,3,.94,'']]){
   const y=i*2.74+.088
   passenger(B,wall,s*(a+s*1.48),y+size*.863,2.713,Math.floor(rand()*320),{
    size,standing:true,indoor:true,turn:PI+s*.29,pose,shorts:false,lean:.064})
  }
 }
 // A shallow blue-lit dome, inlaid with individual spots and cable drops.
 f.block(0,11.61,0,37,.4,39.24,0x131925)
 for(let i=-8;i<=8;i++){
  f.block(i*2.06,11.28,0,.125,.354,38.21,0x37445c)
  f.block(0,11.39,i*2.06,36,.255,.1,0x2d3950)
 }
 f.lathe(0,0,[[0,11.2],[1.67,11.117],[3.26,10.959],[5.05,10.653],[6.55,10.12],[6.72,9.987],[6.72,9.823,trim,M.steel],[6.18,9.823,deep,0]],0x184d8d,64,M.dome)
 for(let j=0;j<40;j++){
  const a=j*PI/20,x=6.428*sin(a),z=6.428*cos(a)
  f.lathe(x,z,[[.122,9.85],[.131,9.696],[.098,9.667],[0,9.664,j%5===0?birch:0xa3faff,M.lamp]],deep,8)
  if(j%2===0){
   const x=10.94*sin(a),z=10.94*cos(a)
   f.beam([x,11.45,z],[x,8.961,z],.016,silver)
   f.lathe(x,z,[[.048,9.026],[.229,8.88],[.311,8.763],[.304,8.685],[.27,8.664],[0,8.663,0xffdda2,M.lamp]],0x3b4e64,10)
  }
 }
}
export function gallery(K){
 const art=panelAtlas(1024,{pack:true,brightness:.86})
 tower(K,art)
 hall(K,art)
 art.finish(K.group,'New England Aquarium · Wayfinding')
}
