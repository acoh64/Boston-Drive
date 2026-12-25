import * as T from 'three'
import {batch} from '../architectural.js'
import {areaDetail} from '../publicWorks.js'
import {panelAtlas,rect,ink} from '../panels.js'
import {pathKit} from '../footbridges.js'
import {random} from '../roads.js'
import {platforms} from './platforms.js'

const {min,max,abs,ceil}=Math
const stone=0xb7b4a9,green=0x355e52,iron=0x3a4242,tin=0x939995,bronze=0x76573c
const pairs=[-1,1]

// Keep the ties and wire fences in two repeated strips. Actual rail heads
// remain raised geometry in both the reservations and the paved crossings.
function strips(art){
 const ties=art.plate('timbers',232,91,(c,w,h)=>{
  const rand=random(663)
  for(let j=0;j<8;j++){
   const x=j*29+3
   rect(c,x+1,0,13,h,'#352f28')
   rect(c,x,0,11,h,j%3?'#786757':'#70605a')
   for(let i=0;i<23;i++)rect(c,x+11*rand(),h*rand(),1,25*rand(),i%3?'#321f1044':'#bbab8e49')
   for(const y of [19,72]){
    rect(c,x-2,y-8,15,16,'#43382e')
    for(const u of [-6,6])rect(c,x+3,y+u-1,5,3,'#a09882')
   }
  }
 })
 const fence=art.plate('railings',240,68,(c,w,h)=>{
  for(let j=0;j<w;j+=6)rect(c,j,0,1.9,h,'#293737')
  for(let j=0;j<w;j+=48)rect(c,j,0,3.8,h,'#233735')
  for(const y of [0,6,59])rect(c,0,y,w,3,'#45534e')
 })
 return {ties,fence}
}
function reservation(scene,g,mat,r,start,end){
 const B=batch(T,mat),{pos,frame,quad,beam}=pathKit(B,r)
 const group=new T.Group(),art=panelAtlas(256,{lit:true})
 const {ties,fence}=strips(art)
 const unit=B.frame(0,0)
 const line=(d,D,l,L,h,H,c=iron,z=.017)=>unit.beam(pos(d,l,h),pos(D,L,H),z,c,3)
 function rail(d,D,l,L,cross){
  for(const s of pairs){
   const u=l+s*.718,v=L+s*.718
   quad(d,D,u-.075,u+.075,v-.075,v+.075,0,0,0,0,0xb1aaa0,0,1.06)
   for(const f of pairs){
    const a=u+f*.064,b=v+f*.064
    quad(d,D,a,a,b,b,0,cross?-.038:-.158,0,cross?-.038:-.158,0x5a463b)
   }
  }
 }
 function segment(d,D){
  const mid=(d+D)*.5
  const w=r.width(d),W=r.width(D),q=r.spacing(d),Q=r.spacing(D)
  const grade=r.y(mid)-r.ground(mid)
  const cross=r.crossing(mid)
  const lifted=grade>1.61
  if(!cross){
   quad(d,D,-w,w,-W,W,-.159,-.159,-.159,-.159,0x756e65,4)
   if(lifted)beam(d,D,0,0,-1.119,.942,w+W,stone,-1.119,4)
  }else{
   // Put the flangeway and concrete infill flush with the roadway.
   quad(d,D,-w,w,-W,W,-.115,-.115,-.115,-.115,0x908d86,4)
  }
  for(const s of pairs){
   const l=s*q,L=s*Q,z=s*w,Z=s*W
   const a=r.ground(d,z)-r.y(d),b=r.ground(D,Z)-r.y(D)
   const u=lifted?.793:max(a+.224,-.012),v=lifted?.793:max(b+.224,-.012)
   if(!cross){
    if(!lifted){
     quad(d,D,z,z,Z,Z,min(-.51,a-.42),u,min(-.51,b-.42),v,stone,4)
     quad(d,D,z-.14,z+.14,Z-.14,Z+.14,u,u,v,v,stone,4)
    }else{
     beam(d,D,z,Z,-1.157,1.371,.223,green,-1.157,4)
     line(d,D,z,Z,.928,.928,iron,.058)
    }
    const station=r.stops.some(([, ,a,b])=>abs(mid-(s>0?a:b))<36)
    if((!r.median||!station)&&!r.bridge(mid,2)){
     fence.face([pos(d,z,u-.08),pos(D,Z,v-.08),pos(D,Z,v+1.016),pos(d,z,u+1.016)])
     if(!r.median)line(d,D,z,Z,u+1.034,v+1.034,iron,.041)
    }
    ties.face([pos(d,l-1.29,-.116),pos(D,L-1.29,-.116),pos(D,L+1.29,-.116),pos(d,l+1.29,-.116)])
   }else{
    for(const a of pairs)quad(d,D,l+a*.718-.123,l+a*.718+.123,L+a*.718-.123,L+a*.718+.123,-.064,-.064,-.064,-.064,iron)
   }
   rail(d,D,l,L,cross)
   line(d,D,l,L,5.206,5.206,0x41352f,.018)
  }
  if(mid>r.terminal-176&&mid<r.terminal-114){
   rail(d,D,r.offset(d,-1),r.offset(D,-1),false)
   line(d,D,r.offset(d,-1),r.offset(D,-1),5.214,5.214)
  }
 }
 const knots=[start,end]
 for(const [d,w] of r.crossings)knots.push(d-w-1.7,d+w+1.7)
 if(r.north)knots.push(r.terminal-176,r.terminal-114)
 for(const p of r.points)knots.push(p.d)
 const marks=knots.filter(d=>d>=start&&d<=end).sort((a,b)=>a-b)
 for(let k=1;k<marks.length;k++){
  const a=marks[k-1],b=marks[k],n=ceil((b-a)/5.31)
  if(b-a<.002)continue
  for(let i=0;i<n;i++)segment(a+i*(b-a)/n,a+(i+1)*(b-a)/n)
 }
 // Catenary brackets and insulators. Skip the crossing itself, including
 // the offset inbound platforms on Harvard Avenue and Beacon Street.
 for(let j=ceil(start/27.3);j*27.3<end;j++){
  const d=j*27.3
  if(r.crossing(d,1)||r.bridge(d,1)||d<24&&!r.north)continue
  const f=frame(d),w=r.width(d)-.16,q=r.spacing(d)
  const centre=r.median&&r.y(d)>r.ground(d)-.8
  const high=r.y(d)-r.ground(d)
  if(high>1.31&&!g.onRoad(...[r.sample(d).x,r.sample(d).z],3.5)){
   f.block(0,-high-.7,0,2.3,high-.255,3.2,stone,4)
   f.block(0,-1.78,0,2.417,.682,w*1.916,stone,4)
  }
  if(centre){
   f.block(0,-.243,0,.243,6.55,.233,green)
   f.block(0,-.14,0,.381,.734,.394,iron)
  }
  f.block(0,5.793,0,.145,.17,centre?4.785:2*w+.18,green)
  for(const i of pairs){
   const m=w*i
   if(!centre){
    f.block(0,-.318,m,.177,6.65,.163,iron)
    f.beam([0,4.612,m],[0,5.811,m-i*1.227],.062,tin,4)
   }
   f.beam([0,5.79,q*i],[0,5.207,q*i],.025,iron,4)
   f.block(0,5.468,q*i,.126,.204,.097,bronze)
   const b=min(d+27.3,r.length),h=(d+b)*.5
   if(b-d>2&&!r.bridge(h,12)){
    line(d,h,q*i,r.spacing(h)*i,5.923,5.484,iron,.012)
    line(h,b,r.spacing(h)*i,r.spacing(b)*i,5.484,5.923,iron,.012)
    line(h,h,r.spacing(h)*i,r.spacing(h)*i,5.484,5.206,iron,.013)
   }
  }
 }
 for(const [d,b] of r.overpasses){
  if(d<start||d>=end)continue
  const h=r.ground(d)-r.y(d),f=frame(d),w=r.width(d)+.6
  // A transverse street crosses above the rails. Leave its road surface
  // in the city's mesh, with a weathered steel and concrete soffit below.
  f.block(0,h-.481,0,2*b,.392,2*w,stone,4)
  for(const s of pairs){
   f.block(s*b,h-.827,0,.295,.817,2*w+.42,green)
   f.block(s*b,h-.81,0,.38,.1,2*w+.44,tin)
   f.block(s*b,h+.021,0,.204,.384,2*w+.41,stone,4)
   for(let i=-w;i<w+.01;i+=2.354)f.block(s*b,h+.35,i,.122,.893,.124,green)
   f.block(s*b,h+1.191,0,.127,.106,2*w+.439,green)
  }
 }
 if(start===0&&!r.north){
  const f=frame(6),w=r.width(6),top=r.ground(6)-r.y(6)
  const back=batch(T,mat)
  const p=r.sample(0)
  back.frame(p.x,p.z,p.dx,p.dz,r.y(0)).block(0,-.26,0,.372,top+.54,2*w+.148,0x191d1e)
  r.cap=back.mesh('Green Line · '+r.key+' portal shadow')
  group.add(r.cap)
  f.block(0,5.424,0,12,top-4.785,2*w+1.2,stone,4)
  f.block(6,5.293,0,1.6,.564,2*w+.929,iron)
  for(const s of pairs){
   f.block(5,-1,s*w,2.4,top+1.61,.718,stone,4)
   f.block(5.8,4.398,s*w,.691,.172,.401,0xffdda1,16)
  }
  const label=art.plate('live',170,44,(c,w,h)=>{
   rect(c,0,0,w,h,'#eee9dc');rect(c,1,2,168,19,'#b92525')
   ink(c,'DANGER',85,12,18,102);ink(c,'OVERHEAD WIRES',85,33,14,156,'#241f1e')
  })
  label(B.frame(...front(f)),0,5.337,.032,1.746,.452)
 }
 if(r.north&&end===r.length){
  const f=frame(r.terminal+39)
  for(const s of pairs){
   const l=s*r.spacing(r.terminal+39)
   f.block(0,0,l,.771,1.084,2.087,0x71493b,4)
   f.block(0,.743,l,1.01,.249,2.377,0xdba031)
   f.block(0,1.14,l,.152,.657,.166,iron)
   f.block(.015,1.704,l,.162,.312,.294,0xf32216,16)
  }
 }
 group.add(B.mesh('Green Line · '+r.key+' · rail and wire'))
 art.finish(group,'Green Line · sleepers and safety railings')
 const {x,z}=r.sample((start+end)/2)
 areaDetail(scene,'Green Line · '+r.label,x,z,922,group)
}
// Turn a longitudinal frame to face the approaching operator.
function front(f){
 const [x,y,z]=f.p(6.83,0,0),[X,,Z]=f.p(6.83,0,-1)
 return [x,z,X-x,Z-z,y]
}
export function* infrastructure(scene,g,mat){
 let built=0
 for(const route of g.rail.routes){
  const n=ceil(route.length/310)
  for(let j=0;j<n;j++){
   reservation(scene,g,mat,route,route.length*j/n,j===n-1?route.length:route.length*(j+1)/n)
   if(j%6===5)yield .21+.38*(built+(j+1)/n)/g.rail.routes.length
  }
  built++
 }
 yield .6
 return platforms(scene,g,mat)
}
