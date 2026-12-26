import {finish as M} from '../fitout.js'
import {ceiling as H,frontage,columns} from './plan.js'
import {rect} from '../../panels.js'
import {charcoal,lime,condensed} from './lettering.js'

export const iron=0x262826,black=0x151817,ash=0x555957,chrome=0xc7c5bc,steel=0x929b9d,
 white=0xf3f0e8,oak=0xc08c56,walnut=0x835634,coal=0x393938,apple=0xb3cb43,gold=0xffebbc
const {hypot,cos,sin,PI}=Math
export function wall(batch,x,d,X,D){
 const w=hypot(X-x,D-d)
 return [batch.frame(x,-d,(X-x)/w,(d-D)/w),w]
}
const shell=[[-25.27,frontage(-25.27)],[0,0],[19.75,0],[19.61,3.72],[22.2,3.72],
 [22.2,28.87],[-2.15,28.87],[-20.21,32.73]]
function floor(K){
 const {B,f}=K
 for(let i=0;i<shell.length;i++){
  const [x,d]=shell[i],[X,D]=shell[(i+1)%shell.length]
  B.poly([[x,0,-d],[X,0,-D],[0,0,-15]],0xb7afa3,M.marble)
  B.poly([[X,H,-D],[x,H,-d],[0,H,-15]],0x232623)
  if(i<2)continue
  const [q,w]=wall(B,X,D,x,d)
  q.block(w/2,-.08,-.108,w+.054,H+.19,.2,i===2?white:0xe6e2d6,i===2?M.tile:M.paint)
  q.block(w/2,0,.017,w,.156,.061,iron)
  q.block(w/2,3.93,.016,w,.711,.07,iron)
  if(i===4)continue
  q.block(w/2,3.848,.041,w,.081,.16,steel,M.steel)
 }
 for(let i=0;i<2;i++){
  const [x,d]=shell[i],[X,D]=shell[i+1],[q,w]=wall(B,x,d,X,D)
  q.block(w/2,3.649,-.265,w,.93,.29,iron)
  q.block(w/2,3.542,-.345,w,.133,.491,steel,M.steel)
  q.block(w/2,3.499,-.432,w,.051,.135,gold,M.lit)
  q.block(w/2,-.08,.064,w,.092,.184,steel,M.steel)
 }
 // Flush entry mat. Keep the graphic facing the person entering.
 f.block(3.02,.001,-1.67,4.27,.007,2.786,0x292c2a,M.felt)
 const mark=K.art.plate('welcome',376,99,(c,w,h)=>{
  condensed(c,'B R O T H E R S',w*.5,h*.34,w*.961,56,'#c5c5b1')
  condensed(c,'M A R K E T P L A C E',w*.5,h*.84,w*.67,22,'#a7b161')
 })
 mark.face([[1.59,.011,-1.32],[4.45,.011,-1.32],[4.45,.011,-2.12],[1.59,.011,-2.12]])
 for(const p of [1.01,5.03]){
  f.block(p,.012,-.66,.288,.084,.239,black)
  f.block(p,.086,-.66,.124,1.146,.106,white,M.enamel)
  f.block(p,1.221,-.66,.158,.026,.136,0x8db45b,M.lit)
 }
}
function piers({f,shadow,B,art}){
 for(const [x,d] of columns){
  shadow(x,d,.93,.96,.68,.278)
  f.block(x,.012,-d,.671,H,.671,0x9c9b97,M.granite)
  f.block(x,.16,-d,.794,2.621,.794,0xf9f7ef,M.enamel)
  f.block(x,0,-d,.827,.162,.827,ash,M.steel)
  for(const y of [2.778,2.822])f.block(x,y,-d,.809,.042,.809,white,M.enamel)
  for(let i=0;i<4;i++){
   const q=B.frame(x,-d,cos(i*PI/2),sin(i*PI/2))
   for(let k=0;k<13;k++)q.panel(0,.157+k*.201,.4,.792,.006,0x999893)
   for(let k=-1;k<=1;k++)q.panel(.198*k,.16,.399,.005,2.611,0xbdbdb7)
  }
  if(x>14&&d>11){
   const checkout=art.plate('checkout',465,78,(c,w,h)=>{
    rect(c,0,0,w,h,'#bace4f')
    condensed(c,'C H E C K O U T',w/2,h/2,w-33,h-29,charcoal)
   })
   const p=(a,y)=>f.p(x+a,y,-d+.404)
   checkout.face([p(-.21,2.71),p(-.21,.62),p(.21,.62),p(.21,2.71)])
  }
 }
}
export function globe(f,x,z,y,r=.142,start=H){
 f.beam([x,start,z],[x,y+r,z],.009,black)
 f.lathe(x,z,[[.021,y+r*1.42],[.052,y+r*1.21],[.045,y+r*.91]],ash,7,M.steel)
 f.lathe(x,z,[[.021,y-r],[r*.71,y-r*.701],[r,y],[r*.71,y+r*.701],[.024,y+r]],0xfff6db,9,M.bulb)
}
function ceiling({f,lamp}){
 for(let i=0;i<9;i++){
  const d=1.11+i*3.269,l=Math.max(-d/.414,-25.12+(d-10.43)*.229)
  const r=d<4?19.4:22.1,w=r-l
  f.block(l+w/2,4.269,-d,w,.27,.124,black)
  f.block(l+w/2,4.232,-d,w,.053,.261,coal)
  for(const offset of [.377,.643])f.beam([l,4.328,-d-offset],[r,4.328,-d-offset],.049,0x454443,7)
 }
 for(const x of [-17.14,-8.04,1.87,11.04,18.81]){
  const t=frontage(x)+.62,b=x< -8?29.66:28.71
  const p=d=>[x,3.97,-d]
  f.beam(p(t),p(b),.292,iron,14)
  for(let i=t+.31;i<b-.084;i+=1.27){
   f.beam(p(i),p(i+.042),.308,ash,12)
   f.block(x,4.203,-i,.026,.37,.066,steel)
  }
  for(let i=t+1.78;i<b-.54;i+=5.17){
   f.block(x,3.607,-i,.494,.237,.836,black)
   for(let j=-4;j<=4;j++)f.block(x,3.585,-i+j*.081,.449,.032,.021,ash)
  }
 }
 // Two lighting scales. The lamps in view share 24 broader pools of
 // warm light for the moving highlights on concrete, glass and steel.
 for(const x of [-18.27,-12.25,-6.24,-.13,5.78,11.98,17.81]){
  for(let d=2.41;d<28;d+=3.22){
   if(d<frontage(x)+.64||x>4&&x<14&&d<10||x> -6&&d>22.7)continue
   const y=3.09
   f.beam([x,4.44,-d],[x,y+.26,-d],.012,black)
   f.lathe(x,-d,[[.013,y],[.249,y,0xfff8eb,M.bulb],[.26,y+.029,white],[.247,y+.069,chrome],
    [.128,y+.247,0xf5f0e7],[.115,y+.259,chrome],[.082,y+.363,ash],[0,y+.364]],steel,9,M.steel)
  }
 }
 for(const [d,xs] of [[3.72,[-2.5,5,13,18]],[8.77,[-10,-4,2.83,10.11,17]],
   [14.13,[-17,-7,.5,9,18]],[20.33,[-17,-9,-1,7.99,17.78]],[24.95,[-14.5,-5,1.91,10.5,18]]]){
  for(const x of xs)lamp(x,3.125,d,d>22?12.79:13.68)
 }
}
export function lettering(art,text,w=366,h=68,color=lime){
 return art.plate('type '+text+color,w,h,(c,W,H)=>condensed(c,text,W/2,H*.55,W-8,H*.79,color))
}
export function sign(K,f,x,z,y,label,width,mesh=false){
 const h=mesh?.737:.52
 f.block(x,y,z,width,h,.082,mesh?black:white)
 for(const i of [-1,1]){
  const X=x+i*width*.38
  f.beam([X,y+h,z],[X,H,z],.011,ash,5)
  f.block(x,y+(i<0?0:h-.028),z,width+.055,.028,.127,black)
  f.block(x+width*.5*i,y,z,.032,h,.127,black)
 }
 if(mesh){
  for(let a=x-width*.47;a<x+width*.49;a+=.11)f.block(a,y,z+.046,.009,h,.011,ash)
  for(let j=0;j<6;j++)f.block(x,y+.097+j*.104,z+.046,width,.009,.011,ash)
 }
 const text=lettering(K.art,label,360,61,mesh?lime:charcoal)
 text(f,x,y+.073,z+.079,width-.262,h-.146)
 const p=(u,v)=>f.p(x+u*(width*.5-.131),y+.073+v*(h-.146),z-.048)
 text.face([p(1,0),p(-1,0),p(-1,1),p(1,1)])
}
export function roomShell(K){
 floor(K)
 piers(K)
 ceiling(K)
}
