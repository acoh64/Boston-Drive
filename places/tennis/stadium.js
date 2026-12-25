import * as T from 'three'
import {batch} from '../../architectural.js'
import {panelAtlas,ink,rect} from '../../panels.js'
import {areaDetail,site} from '../../publicWorks.js'
import {bounds} from '../../roads.js'
import {footfall} from '../footfall.js'
import {host} from '../entry.js'
import {tennis} from './plan.js'
import {vassar} from './vassar.js'
import {chain} from './surface.js'
import {nightMix} from '../../nightState.js'
import {playingSurface} from './turf.js'

const {PI,sin,cos,hypot,min,max,abs,ceil}=Math
const red=0x9f1b36,iron=0x25323e,black=0x161c21,steel=0x829095,silver=0xababac,chalk=0xf5f6ed,cream=0xd5d3c9
const cx=-19.16,cz=-141.744,R=34.23268,L=45.72
const trackY=(x,z)=>-.042+.0026*(z+100)
const grid=(x,z)=>[x-cx,z-cz]
const athletic=[[71.43,-200.77],[71.76,-102.65],[56.98,-102.53],[57,-96.74],[-84.47,-96.74],[-93.94,-98.96],[-111.36,-117.58],[-116.88,-157.28],[-127.68,-187.59],[-52.25,-199.21],[-46.49,-200.12],[26.964,-208.81],[71.42,-215.23]]
const ballpark=[[-138.69,-163.62],[-132.31,-124.87],[-122.83,-69.27],[-164.77,-60.79],[-171.43,-59.88],[-178.64,-59.84],[-186.45,-60.73],[-195.9,-63.2],[-204.35,-67.57],[-214.04,-76.23],[-219.79,-83.34],[-223.11,-90.2],[-225.67,-97.7],[-227.22,-106.62],[-232.5,-148.74]]
const softball=[[-252.32,-159.98],[-245.68,-155.8],[-243.18,-140.31],[-239.36,-92.17],[-246.99,-90.19],[-254.89,-88.92],[-261.47,-88.74],[-268.32,-89.26],[-275.69,-90.57],[-282.24,-93.4],[-288.38,-96.58],[-294.46,-101.18],[-299.37,-105.4],[-303.96,-110.31],[-307.01,-115.33],[-309.63,-120.68],[-311.49,-125.79],[-312.9,-130.69],[-314.57,-139.24],[-314.74,-145.58],[-295.87,-150.55],[-268.96,-157.66]]
const bigFence=[[-119.78,-155.37],[-118.27,-152.99],[-116.87,-143.84],[-118.98,-83.36],[-118.72,-69.93],...ballpark.slice(2),[-233.02,-151.78],[-229.82,-152.98],[-206.29,-160.71],[-163.31,-174.85],[-163.76,-177.28],[-154.89,-178.92],[-150.5,-179.65],[-149.92,-177.34],[-141.17,-179.21],[-136.42,-178.93],[-131.95,-177.59],[-129.6,-176.36],[-126.74,-173.95],[-124.57,-171.93],[-122.75,-168.71],[-121.8,-165.54],[-120.67,-160.41]]
const smallFence=[[-241.08,-148.55],[-239.9,-141.88],...softball.slice(3),[-267.1,-158.06],[-265.89,-157.49],[-255.82,-162.225],[-250.114,-162],[-245.68,-159.145],[-243.5,-155.549]]
const poles=[[79.16,-98.45],[10.93,-98.16],[-62.35,-98.43],[-46.49,-197.07],[10.56,-194.21]]
const pen=[[-110.55,-108.52],[-110.63,-85.82],[-106.27,-85.8],[-106.19,-108.5]]
const strip=[[-24.55,-21.91],[94.24,-21.91],[94.14,-89.4],[89.52,-93.91],[-24.55,-93.68]]
const yard=(x,z)=>z> -57?-.013:.137+(z+60)*.0021
const sand=(x,z)=>z> -75?.076:.149+(z+90)*.00274
function obstacle(g,corners){
 const p=corners.map(([a,d])=>{const {x,z}=tennis.world(a,-d);return [x,z]})
 g.solids.add({...bounds(p),p},3.6)
}
function onGrounds(x,z){
 if(x<-2254||x> -1710||z< -558||z> -124)return false
 const {a,d}=tennis.local(x,z)
 const side=214.07+.163*(a+19.56)-d
 if(a> -123&&a<76.441&&side>8.795&&d>98.04)return true
 if(a< -108.134&&a> -444.5&&d<169+.162*(a+232)&&d> -6)return true
 if(a< -30&&a> -109.1&&d<105&&d>53.38)return true
 return a> -123&&a<72.09&&d>=93.75&&d<min(203,188+.153*(a+127))
}
export function athleticsLot(blocks,g){
 const r=host(blocks,74124)
 if(!r)return
 g.stadium=true;r.rebuilt=true
 for(const id of [77597,71885,84294,85939]){
  const b=host(blocks,id)
  if(b)b.rebuilt=true
 }
 const old=g.clearFixture,other=g.tennisFence
 g.tennisFence=(x,z)=>other?.(x,z)||onGrounds(x,z)
 g.clearFixture=(x,z)=>onGrounds(x,z)||old?.(x,z)
 const prev=g.walkY
 g.walkY=p=>{
  const y=prev?prev(p):g.height(p.x,p.z)
  if(p.deck||!onGrounds(p.x,p.z))return y
  const {a:x,d}=tennis.local(p.x,p.z),z=-d
  if(abs(x-cx)<90&&abs(z-cz)<44.5&&hypot(max(0,abs(x-cx)-L),z-cz)<44.48)
   return max(y,trackY(x,z)+tennis.y-.042)
  if(x<-110&&x>-322&&z>-61)return max(y,(x<-236?sand:yard)(x,z)+tennis.y-.055)
  return y
 }
 for(const p of [strip,pen,bigFence,smallFence])obstacle(g,p)
 for(const [a,z]of poles){const w=tennis.world(a,-z);g.addPost(w.x,w.z,.267)}
}

function frame(B,x,z,X,Z,y=0){
 const length=hypot(X-x,Z-z)
 return Object.assign(B.frame(x,z,(X-x)/length,(Z-z)/length,y),{length})
}
function oval(r,closed=true){
 const p=[]
 for(const i of [-1,1]){
  for(let j=0;j<=42;j++){
   const a=PI*(j/42+.5)
   p.push([cx+i*(L-r*cos(a)),cz-i*r*sin(a)])
  }
 }
 if(closed)p.push(p[0])
 return p.reverse()
}
function laps(group,g){
 const routes=[],color=[red,0xcc2031,red,0x292a32,red,0xe1dddd,0x1e1e27,0x768091]
 for(const [i,n,speed]of [[0,5,4.16],[1,3,4.942],[2,1,4.135],[4,3,3.217],[6,2,3.11]]){
  routes.push([oval(R+.61+i*1.22),n,speed,'runner',.174])
 }
 const v={group,g,plan:{...tennis,range:230}}
 const pack=footfall(v,routes,[],{height:trackY,name:'Morrison Track · distance practice',range:140})
 for(const [i,p]of pack.bodies.entries()){
  p.jacket=color[i%color.length];p.pants=i%4?0x252631:0x883044
  p.shoes=[0xfffdfa,0xf37944,0xf5f4ec,0xe2f54d][i%4]
  p.hat=.33+i*.031;p.phone=false;p.shades=i%3===0
 }
 const pos=tennis.world(cx,-cz)
 return (x,z,dt,t)=>{
  const d=hypot(pos.x-x,pos.z-z)
  if(d<=230)pack.step(dt,t,d)
 }
}
function trim(B,p,H,color=0xb2aba0){
 for(let j=0;j<p.length;j++){
  const [x,z]=p[j],[X,Z]=p[(j+1)%p.length],l=hypot(x-X,z-Z)
  const h=H(x,z),k=H(X,Z)
  B.poly([[x,h-.625,z],[X,k-.625,Z],[X,k,Z],[x,h,z]],color,4,[0,0,l/2,0,l/2,.31,0,.31])
 }
}
function backstop(B,G,p,h,y,closed=true,spacing=4.116){
 for(let j=0;j<p.length-(closed?0:1);j++){
  const [x,z]=p[j],[X,Z]=p[(j+1)%p.length],d=hypot(X-x,Z-z)
  const H=typeof h==='number'?h:h(j),base=y(x,z),top=y(X,Z),f=frame(B,x,z,X,Z)
  if(!H)continue
  for(let k=0;k<ceil(d/spacing);k++){
   const a=k/ceil(d/spacing),v=base+(top-base)*a
   f.beam([d*a,v-.226,0],[d*a,v+H+.04,0],H>4?.056:.037,iron,5)
  }
  for(const t of [.076,H])f.beam([0,base+t,0],[d,top+t,0],.031,iron,5)
  G.poly([f.p(0,base+.071,0),f.p(d,top+.071,0),f.p(d,top+H,0),f.p(0,base+H,0)],iron,0,[0,0,d,0,d,H,0,H])
 }
}
function stamp(plate,x,z,w,h,angle,Y=trackY,lift=.016){
 const u=cos(angle),v=sin(angle)
 const pt=(a,b)=>{
  const i=x+a*w*u-b*h*v,j=z+a*w*v+b*h*u
  return [i,Y(i,j)+lift,j]
 }
 plate.face([pt(-.5,.5),pt(.5,.5),pt(.5,-.5),pt(-.5,-.5)])
}


function letters(art){
 const maroon='#a11a33'
 const block=(c,x,y,w,h)=>{
  c.save();c.translate(x-w/2,y-h/2);c.scale(w/17,h/6)
  const paths=[
   [[0,6],[0,0],[1.6,0],[4.3,3.13],[7.03,0],[8.48,0],[8.48,6],[6.78,6],[6.78,2.65],[4.32,5.44],[1.69,2.65],[1.69,6]],
   [[9.18,0],[10.83,0],[10.83,6],[9.18,6]],
   [[11.41,0],[17,0],[17,1.45],[15.03,1.45],[15.03,6],[13.371,6],[13.371,1.45],[11.41,1.45]]]
  for(const p of paths){
   c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
   c.lineJoin='round';c.lineWidth=.56;c.strokeStyle='white';c.stroke()
   c.fillStyle=maroon;c.fill()
  }
  c.restore()
 }
 const team=art.plate('team',235,235,(c,w,h)=>{
  for(let j=0;j<5;j++){
   c.beginPath();c.arc(w/2,h/2,105-j*5,0,2*PI);c.lineWidth=6
   c.strokeStyle=['#fff','#1d243a','#86192d','#c6c2b9','#fff'][j];c.stroke()
  }
  c.beginPath();c.arc(w/2,h/2,85,0,2*PI);c.fillStyle='#212436';c.fill()
  block(c,w/2,h/2,153,53)
  ink(c,'E N G I N E E R S',w/2,167,11,101)
  ink(c,'1 8 6 1',w/2,69,11,63)
 })
 stamp(team,cx,cz,12.376,12.376,PI)
 const logo=art.plate('side',316,118,(c,w,h)=>block(c,w/2,h/2,294,99))
 for(const s of [-1,1]){
  stamp(logo,cx-36.14*s,cz+29.26*s,7.93,2.263,s>0?0:PI)
  for(let k=-4;k<=4;k++){
   const d=50-abs(k)*10
   const i=k*s>0
   const no=art.plate('n'+d+i,145,76,(c,w,h)=>{
    ink(c,d+'',w/2,h*.541,69,97,'#f3f6eb','bold 69px Georgia, serif')
    if(d===50)return
    c.fillStyle='#fafdfb';c.beginPath()
    c.moveTo(i?142:3,38);c.lineTo(i?119:26,27);c.lineTo(i?119:26,49);c.fill()
   })
   stamp(no,cx+k*9.144,cz+16.729*s,4.318,2.173,s===1?0:PI)
  }
  for(let i=0;i<8;i++){
   const pad=art.plate('lane'+i,63,84,(c,w,h)=>ink(c,''+(i+1),w*.5,h*.5,76,58))
   stamp(pad,cx+s*(L-1.57),cz+s*(R+.61+1.22*i),.956,1.241,PI*s/2)
  }
 }
 return logo
}
function goal(B,x,z,s,H,bars=false){
 const f=B.frame(x,z,0,s,H(x,z))
 for(const side of [-1,1]){
  const l=3.66*side
  f.beam([l,0,0],[l,2.44,0],.06,chalk,8)
  f.beam([l,2.44,0],[l,2.26,-1.124],.05,chalk,5)
  f.beam([l,2.26,-1.124],[l,.081,-2.142],.05,chalk,5)
  f.beam([l,.069,-2.142],[l,.069,0],.045,chalk)
  for(let j=1;j<=6;j++){
   const a=j/7
   f.beam([l,a*2.4,0],[l,a*2.28,-2.12+a],.007,chalk,3)
  }
 }
 for(const [y,d]of [[.068,-2.14],[2.26,-1.124],[2.44,0]])f.beam([-3.66,y,d],[3.66,y,d],.056,chalk)
 for(let i=1;i<27;i++){
  const l=-3.66+i*.2711
  f.beam([l,2.44,0],[l,2.26,-1.15],.007,chalk,3)
  f.beam([l,2.26,-1.15],[l,.049,-2.14],.007,chalk,3)
 }
 for(let i=1;i<8;i++){
  const k=i/8
  f.beam([-3.66,k*2.26,-2.14+k],[3.66,k*2.26,-2.14+k],.007,chalk,3)
 }
 if(!bars)return
 f.beam([0,0,-3.59],[0,2.301,-3.59],.141,chalk)
 f.beam([0,0,-3.59],[0,1.79,-3.59],.226,red,8)
 const p=a=>[0,2.15+.89*sin(a),-2.722-.866*cos(a)]
 for(let i=0;i<8;i++)f.beam(p(i*PI/16),p((i+1)*PI/16),.125,chalk)
 f.beam([0,3.046,-2.722],[0,3.046,-1.83],.121,chalk)
 f.beam([-2.924,3.047,-1.83],[2.924,3.047,-1.83],.097,chalk,8)
 for(const side of [-1,1]){
  f.beam([2.826*side,3.044,-1.83],[2.826*side,9.177,-1.83],.064,chalk)
  B.poly([f.p(2.826*side,9.183,-1.817),f.p(2.826*side,9.074,-1.817),f.p(2.826*side+.479,8.915,-1.991)],0xef632b)
 }
}
function stadiumLights(B,S,scene){
 for(const [x,z]of poles){
  const dx=cx-x,dz=cz-z,l=hypot(dx,dz)
  const f=B.frame(x,z,dz/l,-dx/l,trackY(x,z)),h=23.669
  f.lathe(0,0,[[.376,-.74],[.356,.697],[.218,.741],[.177,h+.231],[.029,h+.24]],steel,12)
  f.block(0,.957,-.275,.478,1.637,.314,steel,4)
  f.block(0,.961,-.436,.395,1.512,.077,silver)
  for(const t of [-1,1]){
   f.beam([0,h-2.643,0],[t*1.962,h,.148],.054,silver)
   f.block(t*1.695,h-1.014,0,.114,2.16,.164,silver)
  }
  for(let j=-1;j<=1;j++){
   f.block(0,h+j*.782,.022,4.83,.123,.173,steel)
   for(let k=-3;k<=3;k++){
    const u=.681*k,y=h+j*.782
    f.block(u,y-.21,.191,.585,.464,.372,iron,6)
    B.poly([f.p(u-.287,y-.21,.363),f.p(u+.287,y-.21,.363),f.p(u+.287,y+.246,.593),f.p(u-.287,y+.246,.593)],0xf5fbff,16)
    f.block(u,y+.211,.441,.652,.054,.345,steel)
   }
  }
  S.light(scene,x,z,h,0xf2fbff,2.1)
 }
}


function stands(B,G,art){
 const F=B.frame(cx,-190.831,1,.005,-.392)
 const press=art.plate('press',499,55,(c,w,h)=>{
  rect(c,0,0,w,h,'#932139')
  ink(c,'M A S S A C H U S E T T S   I N S T I T U T E   O F   T E C H N O L O G Y',w/2,h/2,23,w-8)
 })
 const W=48.777
 for(let k=0;k<=18;k++){
  const x=(k/18-.5)*W
  F.block(x,-.426,-6.064,.136,4.435,.196,steel)
  F.block(x,-.23,-.361,.163,.965,.153,steel)
  F.beam([x,.401,-.044],[x,3.486,-6.607],.107,silver,4)
  if(k===18)continue
  const l=x+W/18
  F.beam([x,3.441,-6.212],[l,.039,-6.203],.047,silver)
  F.beam([l,3.441,-6.263],[x,.038,-6.241],.047,silver)
 }
 for(let j=0;j<11;j++){
  const z=-j*.562-.303,h=.381+j*.266
  const l=-W/2
  F.block(0,h-.116,z,W,.113,.574,red,6)
  F.block(0,h-.148,z-.281,W,.408,.041,0xb1b3ae)
  for(const x of [-20.814,-10.407,0,10.407,20.814]){
   const w=abs(x)>18?6.194:8.922
   const a=abs(x)>18?Math.sign(x)*20.108:x
   F.block(a,h+.176,z,w,.073,.384,cream,6)
   F.block(a,h+.174,z+.19,w,.045,.021,silver)
   if(j<10)for(let k=0;k<5;k++)F.block(a+(k-2)*w/5,h,z,.041,.217,.197,steel)
  }
  for(const a of [-15.418,-5.203,5.203,15.418])F.block(a,h+.115,z-.135,1.329,.047,.283,cream,6)
 }
 for(const side of [-1,1]){
  for(const l of [5.2,15.39,23.99]){
   for(const j of [0,4,8])F.beam([side*l,.294+j*.266,-.37-.562*j],[side*l,1.314+j*.266,-.37-.562*j],.033,steel)
   F.beam([side*l,1.304,-.369],[side*l,3.574,-5.148],.036,silver)
  }
  for(const h of [.087,.524,1.051]){
   F.beam([side*24.312,h+.356,.06],[side*24.312,h+3.387,-6.251],.031,silver)
   F.beam([0,h+3.356,-6.25],[side*24.312,h+3.356,-6.25],.031,silver)
  }
  G.poly([F.p(24.31*side,.47,.045),F.p(24.31*side,3.465,-6.21),F.p(24.31*side,4.321,-6.21),F.p(24.31*side,1.323,.045)],iron,0,[0,0,6,0,6,1,0,1])
  const r=24.28*side
  for(let i=0;i<7;i++){
   const z=-i
   F.block(r,.334+i*.473,z,.051,1.087,.076,silver)
  }
 }
 F.block(-2.094,3.051,-8.023,9.643,3.737,3.085,0x8c939a,6)
 F.block(-2.094,3.322,-6.389,9.665,1.092,.228,red,6)
 F.block(-2.094,6.771,-8.138,9.98,.316,3.69,cream,5)
 for(let j=0;j<10;j++){
  const x=-6.25+j*.936
  F.block(x,4.445,-6.477,.92,1.956,.058,iron)
  F.panel(x,4.53,-6.431,.84,1.788,0x87abcf,8)
  F.block(x,5.051,-6.405,.873,.041,.047,steel)
  F.block(x,7.039,-6.533,.064,1.027,.062,silver)
 }
 for(const h of [7.546,8.029])F.block(-2.094,h,-6.534,8.546,.048,.061,silver)
 press(F,-2.09,3.464,-6.249,9.056,.838)
 const rear=B.frame(cx-2.072,-200.438,-1,-.004)
 rear.block(0,2.746,.019,9.654,3.712,.278,0xd6d8d6,6)
 for(let j=0;j<52;j++)rear.block(-4.767+.184*j,2.794,.152,.024,3.628,.033,silver)
 rear.block(-.861,2.974,.239,1.35,.622,.468,cream,6)
 for(let j=0;j<6;j++)rear.block(-.861,3.032+.075*j,.484,1.263,.042,.033,steel)
 F.block(5.53,-.328,-7.334,2.607,4.16,2.933,0xd3d4d1,6)
 F.block(5.566,-.329,-7.338,2.813,.835,3.139,0x919087,4)
 F.panel(5.61,.402,-5.841,1.56,2.372,steel,6)
 F.block(5.53,3.75,-7.322,2.798,.171,3.128,0x555d67)
}


function practice(B,G,field,art,logo){
 function diamond(p,H,home,a,b,minor){
  // Local +x runs to first base and local +z runs to third.
  const [x,z]=home,l=hypot(a,b),u=a/l,v=b/l
  const proj=(x1,z1)=>[(x1-x)*u+(z1-z)*v,(z1-z)*u-(x1-x)*v]
  const f=B.frame(x,z,u,v)
  field.pitch(p,minor?2:1,H,proj)
  trim(B,p,H,0x644636)
  const h=minor?18.288:27.432
  function at(k,j){const [X,_,Z]=f.p(k,0,j);return H(X,Z)}
  for(const i of [0,h])for(const j of [0,h]){
   f.block(i,at(i,j),j,.406,.074,.406,chalk)
  }
  const d=(minor?13.106:18.44)*.707107,y=at(d,d)
  if(!minor)f.lathe(d,d,[[2.862,y-.025],[1.17,y+.242],[.006,y+.252]],0xb46c4d,24)
  const pt=f.p(d,y,d)
  B.frame(pt[0],pt[2],.814,.581).block(0,y+(minor?.016:.255),0,.616,.034,.176,chalk)
  const fence=minor?softball.slice(3):ballpark.slice(2)
  backstop(B,G,p,j=>(j<(minor?2:5)||j>=(minor?2:5)+fence.length-1)?6.927:2.674,H,true,3.421)
  for(let j=0;j<fence.length-1;j++){
   const L=fence[j],P=fence[j+1]
   const h=H(...L),k=H(...P),w=hypot(P[0]-L[0],P[1]-L[1])
   const edge=frame(B,...L,...P)
   B.poly([edge.p(0,h+.073,0),edge.p(w,k+.073,0),edge.p(w,k+2.559,0),edge.p(0,h+2.559,0)],0x1d302c,4,[0,0,w/2,0,w/2,1,0,1])
   edge.beam([0,h+2.559,0],[w,k+2.559,0],.071,0xe5aa33)
   if(w>=7.319&&w<18.712&&(j%3===1)){
    const face=art.plate('wall',147,58,(c,w,h)=>ink(c,''+(minor?'215':'365'),w/2,h/2,47,w-7))
    face(edge,w/2,(h+k)*.5+.966,-.068,1.942)
   }
  }
  const shelters=minor?[[-244.10,-148.03,-242.93,-141.36],[-267.259,-155.551,-258.816,-157.94]]:[[-121.66,-152.47,-120.25,-143.33],[-163.31,-174.85,-154.44,-176.49]]
  for(const [x,z,X,Z]of shelters){
   const w=hypot(X-x,Z-z),dug=B.frame((x+X)/2,(z+Z)/2,(X-x)/w,(Z-z)/w,H(x,z))
   dug.block(0,-.371,-1.252,w,.452,2.941,0x958c81,4)
   dug.block(0,.074,-2.491,w,2.137,.159,0x383c37,4)
   dug.block(0,2.223,-1.118,w+.441,.219,3.096,red,6)
   dug.block(0,.554,-1.971,w-.451,.127,.438,silver)
   for(let j=-2;j<=2;j++)dug.block(j*w*.244,.07,.046,.061,2.181,.107,iron)
   logo(dug,0,.691,-2.394,3.471)
  }
  for(const v of [fence[0],fence.at(-1)]){
   const f=B.frame(...v,1,0,H(...v))
   f.lathe(0,0,[[.069,0],[.069,9.5],[.013,9.6]],0xffc31a,6)
  }
 }
 diamond(bigFence,yard,[-138.69,-163.62],.164,.986,false)
 diamond(smallFence,sand,[-248.68,-154.209],.146,.989,true)
 for(const [q,tag,w,d,H]of [[[ -282.556,-28.79],3,45.754,30.64,sand],[[-175.67,-28.21],4,54.909,24.431,yard]]){
  const [x,z]=q,p=[[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]
  field.pitch(p,tag,H,(a,b)=>[a-x,b-z])
  trim(B,p,H,0x858455)
  for(const t of [1,-1])goal(B,x+t*(tag===3?43.274:50.02),z,t,H)
 }
 backstop(B,G,pen,4.71,yard)
 const net=pen.map(([x,z])=>[x,yard(x,z)+4.71,z])
 G.poly(net,0x182023,0,[0,0,0,22.7,4.432,22.7,4.432,0])
}


function trackside(B,G,S,art,logo){
 const H=(x,z)=>S.Y(x,z)-tennis.y
 const fence=[[-86,-193.391],[-62,-196.855],[-45.3,-199.632],[-26.42,-202.429],[-6.21,-205.924],[11.39,-208.586],[22.243,-209.331]]
 backstop(B,G,fence,2.113,H,false,3.11)
 for(const p of [[[18.99,-207.106],[-8.125,-203.293]],[[8.72,-200.961],[-15.055,-200.244]],[[-25.934,-200.321],[-46.369,-198.772]]]){
  const f=frame(B,...p[0],...p[1],H(...p[0]))
  const W=f.length
  for(let a=0;a<=W;a+=3.395)f.block(a,-.11,0,.062,2.404,.061,iron)
  for(let j=0;j<2;j++){
   const c=W*(j+.5)*.5
   f.panel(c,.064,.026,W*.5,1.965,0x1e222b,4)
   logo(f,c,.651,.064,2.107)
  }
 }
 for(const p of [athletic.slice(0,8),[athletic[8],fence[0]],[[71.43,-215.23],[71.43,-200.77]]])backstop(B,G,p,1.995,H,false)
 for(const x of [-77.21,-17.643,36.18]){
  const f=B.frame(x,-188.779,1,0,trackY(x,-188.779))
  f.block(0,0,0,7.61,.657,2.366,0x202d37,6)
  f.block(0,.616,0,7.24,.074,2.584,0x273347,6)
  logo(f,0,.096,1.204,1.634)
 }
 const shed=frame(B,-58.51,-187.13,-50.38,-187,H(-54,-188))
 shed.block(shed.length*.5,-.141,-3.844,8.223,2.938,7.548,0x955041,2)
 shed.block(shed.length*.5,2.786,-3.844,8.67,.201,7.998,0x9c4740,4)
 shed.panel(3.832,0,-.044,4.136,2.402,0x433e3e,6)
 const tel=art.plate('board',493,257,(c,w,h)=>{
  rect(c,0,0,w,h,'#222731')
  rect(c,2,3,489,58,'#911831')
  ink(c,'MIT  •  ENGINEERS',w/2,33,34,w-31)
  for(const x of [82,408]){
   ink(c,x<100?'MIT':'GUEST',x,101,27,144)
   ink(c,'00',x,162,78,126,'#be742b','bold 72px monospace')
  }
  ink(c,'0:00',247,122,53,151,'#fdc738','bold 59px monospace')
  ink(c,'DOWN        TO GO        BALL ON        QTR',246,227,18,w-34)
 })
 const f=B.frame(-108.96,-141.02,0,-1,-.296)
 for(const x of [-3.39,3.39])f.block(x,-.166,0,.32,7.01,.316,iron)
 f.block(0,3.01,0,9.387,5.001,.536,black)
 tel(f,0,3.117,.299,9.131)
 for(let k=-2;k<=2;k++)f.block(k*1.881,3.023,-.29,.061,4.98,.113,steel)
 for(const z of [-31.09,31.09])for(const a of [-12.596,0,12.596]){
  const x=cx+a,r=cz+z
  const f=B.frame(x,r,1,0,trackY(x,r))
  for(const k of [-2,-1,0,1,2])f.block(k,.013,0,.08,.45,.358,steel)
  f.block(0,.461,0,4.879,.086,.41,silver)
 }
}

export function stadium(scene,g,mat){
 if(!g.stadium)return null
 vassar(scene,g,mat)
 const B=batch(T,mat),G=chain(),S=site(B,g,tennis.x,tennis.z,-tennis.yaw)
 const group=new T.Group(),art=panelAtlas(1024,{lit:true,pack:true})
 group.position.set(tennis.x,tennis.y,tennis.z);group.rotation.y=tennis.yaw
 const field=playingSurface(),p=oval(R+10.042,false)
 // Taper the apron out along the start and finish of each straight.
 for(let i=0;i<p.length;i++){
  const q=p[i],dx=q[0]-cx,dz=q[1]-cz
  if(abs(dx)<65.144)q[1]=cz+Math.sign(dz)*44.291
 }
 field.pitch(p,0,trackY,grid)
 trim(B,p,trackY)
 const logo=letters(art)
 for(const s of [-1,1])goal(B,cx+s*53.04,cz,s,trackY,true)
 stands(B,G,art)
 stadiumLights(B,S,scene)
 trackside(B,G,S,art,logo)
 practice(B,G,field,art,logo)
 const wire=G.mesh('Black chain link · track and diamonds')
 wire.receiveShadow=wire.castShadow=false;wire.renderOrder=2
 group.add(field.mesh(),B.mesh('Bleachers, diamonds, goals and cage'),wire)
 for(const {material}of art.finish(group,'MIT · field paint and signs')){
  material.customProgramCacheKey=()=> 'Field paint · stadium floodlights'
  material.onBeforeCompile=s=>{
   s.uniforms.towerLights=nightMix
   s.fragmentShader='uniform float towerLights;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
    'outgoingLight=max(outgoingLight,diffuseColor.rgb*.68*towerLights);\n#include <opaque_fragment>')
  }
 }
 areaDetail(scene,'Briggs Field and Steinbrenner Stadium',...S.world(-95,-118),404,group)
 return laps(group,g)
}
