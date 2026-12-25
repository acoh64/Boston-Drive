import {fabric} from '../../tailor.js'
import {ink,rect} from '../../panels.js'

// The J.B. Carr air hall is visible beyond the near six courts. Move the
// ribs with the crown as the membrane rounds down at the two ends.
const {sin,cos,abs,PI,max,min,sqrt}=Math
const steel=0x7c888d,cream=0xecefe8,iron=0x243035,crimson=0xa31c33
export function bubble(group,f,art){
 const F=fabric(),p=7
 function profile(a,u,j){
  const end=abs(2*u-1),cap=max(0,(end-.72)/.28)
  const seam=j%p,billow=(1-(2*seam/p-1)**4)*.317
  const r=1-.887*(1-sqrt(max(.0004,1-cap**3.24)))
  const w=(17.045+billow)*(1-.078*cap*cap-.238*cap**10)
  const h=12.607+billow*.97
  const y=h*max(0,sin(a))**.734*r-.199
  const z=w*Math.sign(cos(a))*abs(cos(a))**.819
  const x=-68.779+(2*u-1)*31.98-1.67*(1-r)*Math.sign(2*u-1)*abs(cos(a))**11
  const light=(seam?.987:.738)*(.731+.244*min(1,(.8+y)*.195))
  return [1000*x,1000*y,1000*(z-39.375),light]
 }
 F.patch(52,p*19,0xeceff3,(u,v,i,j)=>profile(u*PI,v,j))
 for(const k of [0,1]){
  F.patch(52,1,0xc4cfd4,(u,v)=>{
   const q=profile(u*PI,k,k*p*19)
   if(!v)q[1]=-383
   return q
  },false,k===1)
 }
 const roof=F.mesh('W53 · J.B. Carr · nineteen membrane bays')
 roof.castShadow=true
 group.add(roof)
 for(const x of [-80.442,-54.24]){
  f.block(x,-.18,-21.994,2.449,2.745,1.031,0xbfc7c8,6)
  f.panel(x,.011,-21.463,1.959,2.268,0x70797b,6)
  f.block(x,1.021,-21.463,.96,.059,.067,steel)
  f.block(x,2.545,-21.88,2.657,.175,1.463,cream)
 }
 const label=art.plate('Carr',389,99,(c,w,h)=>{
  rect(c,0,0,w,h,'#96192a')
  ink(c,'J.B. CARR',w/2,33,45,w-14)
  ink(c,'INDOOR TENNIS',w/2,76,21,w-31)
 })
 label(f,-54.24,2.192,-21.431,1.561)
}

export const field=[[-24.55,-21.91],[94.24,-21.91],[94.14,-89.4],[89.52,-93.91],[65.31,-93.91],[65.27,-90.95],[3.03,-90.95],[.109,-93.68],[-24.55,-93.68]]
export function barry(B,art){
 const x=34.4,z=-56.64,f=B.frame(x,z)
 function turf(x,z,w,d,y,col){
  B.poly([f.p(x-w/2,y,z+d/2),f.p(x+w/2,y,z+d/2),f.p(x+w/2,y,z-d/2),f.p(x-w/2,y,z-d/2)],col,4,[0,0,w*.24,0,w*.24,d*.24,0,d*.24])
 }
 function circle(x,z,r,a,b,y,color){
  const p=(q,w)=>f.p(x+cos(q)*(r+w),y,z+sin(q)*(r+w))
  for(let j=0;j<40;j++){
   const A=a+(b-a)*j/40,C=a+(b-a)*(j+1)/40
   B.poly([p(A,-.045),p(A,.045),p(C,.045),p(C,-.045)],color)
  }
 }
 for(let i=0;i<18;i++)turf(-55.59+6.54*i,0,6.54,69.347,-.01,i%2?0x457a57:0x447553)
 const gold=0xe2c34f
 turf(0,0,.104,62.312,.011,gold)
 circle(0,0,9.15,0,2*PI,.013,gold)
 for(const s of [-1,1]){
  const e=s*54.72
  turf(e,0,.093,62.352,.007,gold)
  turf(0,31.131*s,109.474,.103,.007,gold)
  for(const [l,w]of [[16.5,40.32],[5.5,18.32]]){
   turf(e-s*l,0,.098,w,.011,gold)
   for(const k of [-1,1])turf(e-s*l/2,k*w/2,l,.102,.011,gold)
  }
  const goal=(l,d,h,col)=>{
   for(const t of [-1,1]){
    const r=d*t/2
    f.beam([l,0,r],[l,h,r],.067,col,8)
    f.beam([l,h,r],[l+s*1.068,.033,r],.044,col,6)
    f.beam([l,.041,r],[l+s*1.068,.041,r],.044,col,6)
   }
   f.beam([l,h,d/2],[l,h,-d/2],.067,col,6)
   f.beam([l+s*1.068,.071,d/2],[l+s*1.068,.071,-d/2],.071,col,6)
   for(let j=0;j<32;j++){
    const a=(j/32-.5)*d
    f.beam([l,h,a],[l+1.045*s,.062,a],.005,cream,3)
   }
   for(let i=1;i<11;i++){
    const b=i/11
    f.beam([l+b*1.053*s,h*(1-b),d/2],[l+b*1.053*s,h*(1-b),-d/2],.006,cream,3)
   }
  }
  goal(e,7.32,2.44,cream)
  turf(0,27.512*s,91.488,.081,.018,cream)
  for(const r of [22.9,45.72])turf(r*s,0,.077,55.034,.022,cream)
  for(const k of [-1,1])circle(s*45.72,k*1.83,14.63,s>0?PI:0,(s>0?PI:0)-s*k*PI*.5,.023,cream)
  turf(s*(45.72-14.63),0,.07,3.739,.023,cream)
  turf(s*39.33,0,.176,.176,.021,cream)
  goal(s*45.72,3.66,2.14,cream)
  f.block(46.739*s,.016,0,.12,.475,3.66,iron)
 }
 const sign=art.plate('Field hockey',494,112,(c,w,h)=>{
  rect(c,0,0,w,h,'#952036')
  ink(c,'JACK BARRY FIELD',247,37,46,473)
  ink(c,'M I T    •    E N G I N E E R S',247,84,23,392)
 })
 const wall=B.frame(0,0)
 for(const x of [20.23,48.416])sign(wall,x,1.966,-21.838,4.382)
 for(let i=0;i<2;i++){
  const x=13+i*35
  for(let j=0;j<6;j++){
   const y=j*.331
   wall.block(x,y,-90.03-j*.622,21.789,.192,.59,steel)
   wall.block(x,y+.192,-89.951-j*.622,21.903,.066,.37,i?crimson:cream)
  }
 }
 for(const x of [1.8,68.59]){
  wall.lathe(x,-22.547,[[.263,-.11],[.14,22.8],[.062,23]],steel,10)
  for(let j=0;j<2;j++){
   wall.block(x,22+j*.803,-22.61,5.171,.13,.141,steel)
   for(let i=0;i<7;i++){
    wall.block(x+(.671*i-2.013),22+j*.803,-22.861,.591,.422,.337,iron)
    wall.block(x+(.671*i-2.013),21.979+j*.803,-23.049,.539,.374,.059,cream,16)
   }
  }
 }
}
