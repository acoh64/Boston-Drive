import {site} from '../publicWorks.js'
import {rect,ink} from '../panels.js'
import {clamp} from '../roads.js'
import {circle,stage} from './plan.js'
import {footways} from './survey.js'
import {limestone,granite,iron,brass,bronze,turn,pavement,offsetLoop} from './masonry.js'

const {sin,cos,abs,atan2,hypot,PI}=Math
const dome=0x657568,rose=0xb8a999,trim=0xe5dfd1
const angle=.078,rise=2.04,inner=5.201,outer=7.287,end=.791,join=.161
const steps=12

// The paired curved stairs meet at a common landing on the north side.
// Use exactly their arc and slope for the walk camera and the avatar.
function accessible(g,C){
 const floor=g.walkY,wall=g.deckWall,datum=C.Y(0,0)
 const near=(x,z)=>abs(x-stage[0])<10&&abs(z-stage[1])<10
 g.walkY=p=>{
  const y=floor(p)
  if(p.deck||!near(p.x,p.z))return y
  const [x,z]=C.local(p.x,p.z),r=hypot(x,z),a=abs(atan2(x,-z))
  if(r<=4.548||abs(x)<=1.017&&z<0&&r<inner)return datum+rise-.035
  if(r>=inner&&r<=outer&&a<=end){
   // Follow the middle of a tread to avoid abrupt camera jumps.
   const lift=clamp((end-a)/(end-join)+.5/steps,0,1)
   return datum+rise*lift-.024
  }
  return y
 }
 g.deckWall=(X,Z,r,d)=>{
  if(d||!near(X,Z))return wall?.(X,Z,r,d)
  const [x,z]=C.local(X,Z),R=hypot(x,z),a=abs(atan2(x,-z))
  const link=z<0&&abs(x)<1.001-r&&R<=outer-r-.107
  const stair=a<=end+.082
  if(r>=.46){
   if(R<4.698+r||R<=outer+r&&a<=end+.16)return true
  }else if(R<3.58-r||link)return false
  else if(R<=inner+r+.113)return true
  else if(stair&&R<=outer-r-.097)return false
  else if(a<=end+.056&&R<outer+r+.115)return true
  return wall?.(X,Z,r,d)
 }
}

function stairs(B,f){
 // Traverse both fans from the two footpaths to the landing.
 for(const s of [-1,1]){
  const xyz=(a,r,y)=>[s*sin(a)*r,y,-r*cos(a)]
  const pt=(a,r,y)=>f.p(...xyz(a,r,y))
  let previous=0
  for(let j=0;j<steps;j++){
   const y=rise*(j+1)/steps
   const a=end-(end-join)*j/steps,b=end-(end-join)*(j+1)/steps
   B.poly([pt(a,inner,previous),pt(a,outer,previous),pt(a,outer,y),pt(a,inner,y)],granite,4)
   B.poly([pt(a,inner,y),pt(a,outer,y),pt(b,outer,y),pt(b,inner,y)],limestone,4)
   for(const r of [inner,outer]){
    B.poly([pt(a,r,-.12),pt(b,r,-.12),pt(b,r,y),pt(a,r,y)],rose,5)
    f.beam(xyz(a,r,previous+.856),xyz(b,r,y+.856),.044,bronze)
    f.beam(xyz(a,r,previous+.197),xyz(b,r,y+.197),.021,bronze)
    if(j%2===0)f.beam(xyz(a,r,previous),xyz(a,r,previous+.862),.024,iron)
   }
   previous=y
  }
  const base=xyz(end,outer,.01)
  f.block(base[0],-.088,base[2],.398,.452,.399,granite)
  f.block(base[0],.341,base[2],.29,.62,.29,rose,5)
  f.block(base[0],.941,base[2],.364,.097,.364,limestone)
 }
 f.block(0,-.179,-5.653,2.028,2.161,3.138,rose,5)
 f.block(0,1.943,-5.656,2.098,.097,3.189,limestone,4)
 for(const s of [-1,1]){
  for(const y of [2.267,2.901]){
   f.block(s,y,-4.718,.061,.053,.903,iron)
  }
  for(let i=0;i<=2;i++)f.block(s,2,-4.33-.39*i,.034,.919,.037,iron)
 }
 for(let i=-3;i<=3;i++)f.block(i*.324,2,-7.151,.037,.932,.037,iron)
 for(const y of [2.27,2.895])f.block(0,y,-7.151,2.053,.069,.069,iron)
}

function pillars(B,f,scene,S){
 const tone=0xe3daca
 for(let i=0;i<8;i++){
  const a=PI*(i+.5)/4,u=sin(a),v=cos(a),x=3.691*u,z=3.691*v
  const c=turn(B,f,x,z,-a)
  c.block(0,rise,0,.772,.158,.772,rose)
  c.lathe(0,0,[[.364,2.176],[.361,2.264],[.291,2.302],[.316,2.361],[.265,2.443],
   [.227,6.583],[.249,6.606],[.241,6.744],[.299,6.806],[.338,6.964]],tone,16)
  c.block(0,6.943,0,.729,.117,.702,limestone)
  for(const s of [-1,1]){
   c.block(s*.257,6.776,.193,.203,.201,.207,trim)
   c.beam([s*.237,6.873,.316],[s*.237,6.873,.349],.088,rose,10)
  }
  if(i!==3){
   const bay=turn(B,f,4.039*sin(a+PI/8),4.039*cos(a+PI/8),-a-PI/8)
   for(const y of [2.208,2.92,3.024])bay.block(0,y,.034,3.364,.047,.074,bronze)
   for(let k=-1;k<=1;k++){
    const X=k*1.038
    for(const s of [-1,1]){
     bay.beam([X-.507,2.563+.342*s,.038],[X+.507,2.563-.342*s,.038],.024,bronze)
    }
    bay.block(X+.499,2.075,.038,.044,.967,.082,iron)
    bay.block(X,2.481,.06,.164,.171,.052,brass)
   }
  }
  if(i%2===0)continue
  const [X,,Z]=c.p(0,2,.861)
  c.lathe(0,.844,[[.162,2.021],[.13,2.352],[.067,2.669],[.059,3.878],[.137,3.981],[.138,4.123]],bronze,9)
  c.lathe(0,.844,[[.119,4.071],[.266,4.205],[.297,4.344],[.214,4.501],[.064,4.61],[0,4.644]],0xfff2cd,12,16)
  c.lathe(0,.844,[[.13,4.576],[.08,4.656],[0,4.723]],bronze,10)
  S.light(scene,X,Z,4.342,0xffdea6,.453)
 }
}

function brickPaths(S){
 // The inner brick circle, eight spokes, and the outer curved walk
 // form one continuous wheel at the centre of the Parkman lawn.
 for(const [id,w,points,kind] of footways){
  if(kind!=='stone'||points[0][0]>836||points[0][1]< -122||id===448434103)continue
  if(id===23786736)continue
  const width=w-.106
  if(id===97830858){
   const loop=points.slice(0,-1)
   const a=offsetLoop(loop,-width/2),b=offsetLoop(loop,width/2)
   for(let j=0;j<a.length;j++){
    const k=(j+1)%a.length
    S.surface([a[j],a[k],b[k],b[j]],0xb4735c,2,.011,1.716)
   }
   continue
  }
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[a,b]=points[i]
   const d=hypot(a-x,b-z),dx=(a-x)/d,dz=(b-z)/d
   const q=(t,l)=>[x+t*dx-l*dz,z+t*dz+l*dx]
   S.surface([q(-.133,-width/2),q(d+.133,-width/2),q(d+.133,width/2),q(-.133,width/2)],
    0xb4765f,2,.003,1.716)
  }
 }
}

export function bandstand({S,B,g,scene,art}){
 const C=site(B,g,...stage,angle),f=C.ground(0,0)
 brickPaths(S)
 const square=circle(...stage,10.59,52)
 S.surface(square,0xb47761,2,.009,1.716);pavement(g,square)
 // A rounded granite plinth and inscribed south panel.
 f.lathe(0,0,[[4.928,-.196],[4.928,.136],[4.718,.191],[4.717,.331],[4.501,.372],
  [4.501,1.633],[4.656,1.709],[4.671,1.902],[4.752,1.913],[4.752,rise],[.001,rise]],0xc0b4a6,52,5)
 f.block(0,.213,4.416,2.863,1.527,.546,granite,4)
 f.block(0,1.678,4.427,3.019,.276,.707,limestone,5)
 art.plate('Parkman',424,174,(c,w,h)=>{
  rect(c,0,0,w,h,'#bcae9e')
  for(const [i,s] of ['TO GEORGE F. PARKMAN','A BENEFACTOR TO THE CITY','OF BOSTON'].entries())
   ink(c,s,w*.5,47+i*41,0,w-46,'#574e43','bold 24px Georgia')
 })(f,0,.481,4.698,2.459,.988)
 stairs(B,f)
 pillars(B,f,scene,S)
 // Deep soffit, dentil course, roundels and standing seams on the dome.
 f.lathe(0,0,[[.001,7.046],[4.163,7.051],[4.25,7.115,rose],[4.421,7.226,limestone],
  [4.498,7.321],[4.5,7.462],[4.285,7.539],[4.287,7.943],[4.52,7.987],
  [4.531,8.114],[4.789,8.167],[4.79,8.363]],trim,56)
 f.lathe(0,0,[[4.815,8.324],[4.827,8.457],[4.624,8.484],[4.217,8.843],
  [3.533,9.267],[2.621,9.658],[1.583,9.928],[.751,10.054],[0,10.092]],dome,56)
 for(let i=0;i<24;i++){
  const a=i*PI/12
  const u=sin(a),v=cos(a),q=turn(B,f,0,0,-a)
  for(let j=0;j<6;j++){
   const b=PI*(i+j/6)/12
   turn(B,f,4.552*sin(b),4.552*cos(b),-b).block(0,7.991,0,.114,.113,.192,limestone)
  }
  q.beam([0,7.744,4.251],[0,7.744,4.369],.176,rose,12)
  q.block(0,7.665,4.381,.131,.143,.021,granite)
  let p=[4.528*u,8.61,4.528*v]
  for(const [r,y] of [[4.217,8.843],[3.533,9.267],[2.621,9.658],[1.583,9.928],[.751,10.054],[0,10.092]]){
   const b=[r*u,y,r*v]
   f.beam(p,b,.026,0x465349,4);p=b
  }
 }
 f.lathe(0,0,[[.284,10.067],[.281,10.171],[.118,10.226],[.086,10.365],[0,10.463]],bronze,10)
 f.lathe(0,0,[[.38,7.031],[.38,6.909],[.266,6.819],[.001,6.757]],0xffdf98,12,16)
 S.light(scene,...stage,5.509,0xffe8bf,.477)
 accessible(g,C)
}
