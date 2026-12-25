import {coach} from '../jfk/coach.js'
import {paint as p} from './kit.js'
import {ink,rect} from '../../panels.js'
import {bench} from './platform.js'
import {curtain} from './structures.js'

// Reuse the existing low-floor two-door body, with a change of basis
// from the Route 8 layover to each station's curb. The same transform
// is used by coach() to place its parked-vehicle collision rectangle.
export function layover(k,a,b,dir,title,airport=false){
 const t=Math.atan2(k.v*dir,k.u*dir)-Math.atan2(.99462,.1036)
 const c=Math.cos(t),s=Math.sin(t)
 const basis={
  poly:k.B.poly,
  frame(x,z,u,v,y){
   const f=k.B.frame(x,z,c*u-s*v,s*u+c*v,y)
   if(!airport)return f
   // Blue fleet at Logan. Retain the original white waist and window strip.
   const shade=color=>color===0xfdb932?0x1161a8:color
   return {...f,
    panel:(a,h,b,w,H,tint,t)=>f.panel(a,h,b,w,H,shade(tint),t),
    block:(a,h,b,w,H,d,tint,t)=>f.block(a,h,b,w,H,d,shade(tint),t)
   }
  }
 }
 const display=k.art.label(title,'','#161917','#ffb643',337)
 const badge=airport?k.art.label('BOS','','#125288','#fafcf5',112):k.art.subway
 coach(basis,k.g,{t:badge,display},...k.at(a,b))
}

export function busStand(k,f,route,place,accent=p.ochre){
 const {art}=k
 curtain(f.move(0,.281,-.977),6.726,2.491,{rail:p.rail,bottom:0})
 for(const t of [-1,1]){
  curtain(f.move(3.347*t,.244,-.267,t,0),1.375,2.542,{rail:p.rail,bottom:0})
  f.block(3.374*t,-.319,-.973,.144,3.127,.143,p.steel)
  f.beam([t*3.367,2.233,-.863],[t*3.367,2.726,1.026],.071,p.steel)
 }
 f.block(0,2.727,0,7.147,.184,2.643,p.alum,6)
 f.block(0,2.871,0,7.353,.112,2.757,p.rail)
 k.strip(f,0,2.615,-.374,6.42,.108,.131,.526)
 f.block(0,2.702,1.334,7.192,.113,.06,accent)
 bench(f.move(-.917,.017,-.311),3.963,p.steel)
 f.block(2.389,.291,-.784,1.322,2.283,.17,p.iron)
 art.directory(f,2.387,.382,-.689,1.083,2.069)
 f.block(-2.341,2.251,1.331,2.244,.626,.103,p.coal)
 const panel=art.label(route,place,'#ffbc29','#181a1e',193)
 for(const side of [-1,1]){
  panel(f.move(-2.338,0,1.331,0,side),0,2.273,.064,2.181,.573)
 }
}

const sides=[-1,1],gold='#f7c132',black='#1d2222'
const chalk=0xdeddd2,kerb=0xa9a69b

export function berth(k,[number,a,b,line,to,covered]){
 const f=k.frame(a,b,k.ground(a,b)+.124,-1)
 if(covered){
  busStand(k,f,number+'    '+line,to)
  for(const t of sides)k.g.addPost(...k.at(a+t*3.374,b+.973),.106)
 }else{
  f.block(0,-.139,0,.092,3.753,.112,p.iron)
  f.block(0,2.12,0,1.74,.913,.126,p.iron)
  f.detail.block(0,1.194,0,.632,.794,.13,p.iron)
  k.art.directory(f,0,1.217,.076,.48,.744)
  const plate=k.art.plate('berth'+number,142,67,(c,w,h)=>{
   rect(c,0,0,w,h,black)
   rect(c,0,0,46,h,gold)
   ink(c,number,23,35,31,38,black,'900')
   ink(c,line||'BUS',94,19,26,82,gold,'900')
   const [a,b]=to.split('|')
   ink(c,a,94,b?41:48,b?14:17,84,'#fffbec')
   if(b)ink(c,b,94,56,14,84,'#fffbec')
  })
  for(const t of sides)plate(f.move(0,0,0,0,t),0,2.146,.081,1.691,.847)
  k.g.addPost(...k.at(a,b),.125)
 }
}

// Model the raised curbs and paint on the actual sloping street surface.
// Street elevations here come from the same survey as the pedestrian routes.
export function roadBands(k){
 const f=k.frame()
 const point=(a,b,h)=>f.p(a,k.ground(a,b)+h,b)
 function band(a,z,lo,hi,height,color,stone=false){
  const count=Math.ceil((z-a)/4.511)
  for(let i=0;i<count;i++){
   const x=a+(z-a)*i/count,X=a+(z-a)*(i+1)/count
   const r=hi(x),R=hi(X),l=lo(x),L=lo(X)
   const uv=stone?[0,0,(X-x)/2.41,0,(X-x)/2.41,(R-L)/2.41,0,(r-l)/2.41]:null
   k.B.poly([point(x,r,height),point(X,R,height),point(X,L,height),point(x,l,height)],color,stone?4:0,uv)
   if(stone&&height>.08){
    for(const [m,M] of [[l,L],[r,R]]){
     k.B.poly([point(x,m,.014),point(X,M,.014),point(X,M,height),point(x,m,height)],kerb,4)
    }
   }
  }
 }
 function island(a,x,side,width){
  band(a,x,side,q=>side(q)+width,.123,0xc5c2b3,true)
  band(a,x,q=>side(q)+.068,q=>side(q)+.239,.137,0xe7b542)
  band(a,x,q=>side(q)+width-.213,q=>side(q)+width-.048,.139,chalk)
 }
 function crossing(center,a,b){
  for(let x=a;x+.327<b;x+=.891)band(center-1.99,center+1.99,()=>x,()=>x+.314,.077,chalk)
  for(const x of [center-2.335,center+2.155])band(x,x+.153,()=>a,()=>b,.074,chalk)
 }
 return {band,island,crossing}
}
