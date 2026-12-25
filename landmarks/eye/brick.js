import {fenestration} from '../curtain.js'
import {ring} from '../liberty/ashlar.js'
import {parkFence} from '../../parks.js'
import {arrows} from './signs.js'

const {PI,cos,sin}=Math
const belt=0xcfc6b6,sill=0xe3ded1,iron=0x272a2a,cap=0x757368,red=0x8f4e3b
function cornice(q){
 const {w,f}=q
 let y=22.474
 for(const [d,h,c]of [[.054,.214,belt],[.121,.092,cap],[.153,.253,iron],[.311,.059,belt],
  [.232,.241,cap],[.454,.109,iron],[.479,.123,cap],[.6,.179,iron],[.64,.119,cap],
  [.572,.296,iron],[.665,.126,cap],[.683,.071,iron],[.712,.071,0xa6a59c]]){
  f.block(w*.5,y,d*.5-.035,w+d*1.574,h,d+.082,c,4)
  y+=h
 }
 for(let i=.159;i<w;i+=.418){
  f.block(i,22.822,.227,.128,.278,.196,0x69695c)
  f.block(i,23.368,.471,.167,.338,.334,0x646255)
  f.beam([i,23.14,.214],[i,23.451,.583],.083,cap,6)
 }
 f.block(w*.5,y,-.071,w,24.885-y,.472,0x818075,4)
}
function sash(V,q,e,x,y,w,h,bar=false){
 const {f}=q
 e.aperture(x,y,w,h,.191,{splay:0,stone:sill})
 V.windows.open(f,x,y,-.184,w,h,2,1)
 f.block(x,y-.113,.035,w+.3,.129,.23,belt,4)
 const white=bar?0x716052:0xd6d2c8
 for(const t of [-1,1]){
  f.block(x+t*(w/2-.052),y,-.115,.094,h,.081,white)
  f.block(x,y+h*.5+t*(h/2-.045),-.118,w,.085,.132,white)
 }
 f.block(x,y+h*.543,-.086,w,.095,.106,white)
 if(bar){
  for(let t=-.419*w;t<w*.43;t+=.101)f.block(x+t,y,-.017,.019,h,.019,iron)
  for(const j of [.138,.88])f.block(x,y+h*j,-.004,w,.029,.031,iron)
 }
}
function key(q,x,y,w=.92){
 const {f,B}=q
 f.block(x,y+.055,.025,w+.213,.262,.11,0xbfb099,4)
 B.poly([f.p(x-.125,y+.017,.107),f.p(x+.125,y+.017,.107),
  f.p(x+.204,y+.479,.107),f.p(x-.204,y+.479,.107)],sill,4)
 f.block(x,y+.467,.053,.429,.082,.173,belt,4)
}
function masonry(V,q,centers,side=false){
 const {f,w,B}=q
 const e=fenestration(q,4.71,22.475,{tint:red,tile:2,scale:1.812})
 const stone=fenestration(q,.468,4.71,{tint:0xa79987,tile:5,scale:3.34})
 for(const y of [4.568,9.615,19.702]){
  f.block(w/2,y,-.008,w+.104,.35,.242,belt,4)
  f.block(w/2,y+.343,.043,w+.148,.066,.217,sill)
 }
 for(const x of centers){
  const special=side&&x===centers[1]
  for(const s of [-1,1]){
   const a=x+s*.843
   if(!side)sash(V,q,stone,a,2.986,1.152,1.287,true)
   if(!side){
    sash(V,q,e,a,5.732,1.126,2.955)
    key(q,a,8.667,1.18)
   }
   if(!special){
    for(const y of [10.512,15.424]){
     sash(V,q,e,a,y,1.151,2.845)
     if(y>14)key(q,a,y+2.877,1.225)
    }
    f.block(x,10.298,.055,3.432,.133,.25,sill,4)
    f.block(x,15.247,.038,3.432,.119,.263,sill,4)
   }
   sash(V,q,e,a,20.329,1.13,1.834)
  }
  if(side){
   for(const i of [-1,1])key(q,x+i*.836,8.672,1.307)
   if(special){
    const y=16.052
    f.panel(x,10.53,.016,2.48,1.812,0xb7ae9d,4)
    sash(V,q,e,x,13.11,1.97,2.976)
    f.block(x,13.109,-.051,.128,3.077,.208,sill)
    for(let j=0;j<24;j++){
     const p=t=>f.p(x+.999*cos(t),y+1.019*sin(t),.031)
     B.poly([f.p(x,y,.031),p(j*PI/24),p((j+1)*PI/24)],0x252c30)
    }
    for(const i of [1,2,3,4,5,6,7]){
     const a=i*PI/8
     f.beam([x,y,.052],[x+cos(a),y+sin(a),.052],.025,sill)
    }
    ring(q,x,y,1,1.004,.133,.129,sill,24,0,PI,.072,-.08,4)
    ring(q,x,y,1.492,1.38,.198,.366,belt,26,0,PI,.212,-.04,4)
    key(q,x,y+1.662,.257)
    f.block(x,4.572,.067,2.34,2.913,.182,iron)
    f.panel(x,4.58,.161,2.163,2.733,0x595851,7)
    f.block(x,7.41,.477,3.39,.347,1.211,cap,4)
    for(let i=-7;i<=7;i++)f.lathe(x+i*.194,.981,[[.063,7.749],[.042,7.961],[.069,8.226],[.062,8.545]],belt,8,4)
    f.block(x,8.517,.992,3.078,.116,.232,belt)
   }
  }
 }
 for(let i=0;i<9;i++)e.seam(true,4.99+.493*i,0x582c1c,.071)
 stone.finish();e.finish();cornice(q)
}
export function brick(V){
 const {S,f}=V
 const rhythm=[-48.973,-43.406,-39.201,-33.882,-28.113,-23.453,-19.235]
 masonry(V,V.along(-52.32,-2.14,-17.326,-2.14),rhythm.map(x=>x+52.32))
 masonry(V,V.along(-52.32,-17.599,-52.32,-2.14),[2.711,7.661,12.501],true)
 // Sawtooth transition at the penthouse. Keep the surveyed cap intact.
 for(const [x,z,a,b]of [[-51.176,-17.59,-51.176,-8.496],[-51.176,-8.496,-48.77,-8.496],
  [-48.77,-8.496,-48.77,-4.851],[-48.77,-4.851,-38.5,-4.886]]){
  const q=V.along(x,z,a,b),{w,f}=q
  f.panel(w/2,24.868,0,w,3.22,0xcccabf,4)
  f.block(w/2,27.944,-.05,w+.134,.158,.297,cap)
  for(let j=1.397;j<w-.589;j+=2.976){
   f.block(j,25.47,.049,.971,1.52,.144,sill)
   V.windows.open(f,j,25.54,.132,.834,1.38,2,1)
  }
 }
 // Concrete spine returns over the original roof.
 f.panel(-28.62,24.88,-2.136,19.81,3.405,0x6a6c67,4)
 f.block(-28.61,23.645,-1.176,19.81,.152,2.108,0x777675,4)
 arrows(V,f,-30.01,4.186,.122,1.464)
 parkFence(S,[[-52.22,-1.261],[-38.72,-1.261]],2.05,.21)
}
