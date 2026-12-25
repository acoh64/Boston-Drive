// Architectural details that identify the State Street landmark.
// All figures, tracery, relief and dial artwork are original primitives.
import {house} from './layout.js'
import {install as clockHands} from '../entrances/dials.js'
import {quad,sides} from '../entrances/kit.js'
import {ink} from '../../panels.js'

const {cos,sin,PI,abs}=Math
const gold=0xe2ac39,lightGold=0xffcf55,amber=0xab6c28,silver=0xdfded0
const paint=0xf1e5c9,buff=0xd7c3a3,shadow=0xb19575,glass=0x37424a,black=0x252226
function curve(f,p,n,r,c){
 let a=p(0)
 for(let j=1;j<=n;j++){
  const b=p(j/n)
  f.beam(a,b,r,c,4);a=b
 }
}
function disk(K,f,x,y,z,r,tone,open=0,n=18){
 const p=(i,h)=>[x+h*cos(2*PI*i/n),y+h*sin(2*PI*i/n),z]
 for(let i=0;i<n;i++){
  const q=[p(i,r),p(i+1,r),p(i+1,open)]
  if(open)q.push(p(i,open))
  quad(K.T,f,q,tone)
 }
}
function eye(K,F,x,y,z,r){
 const {t}=F
 disk(K,t,x,y,z,r,glass)
 disk(K,t,x,y,z+.017,r,buff,r*.74)
 disk(K,t,x,y,z+.043,r*.812,paint,r*.738)
 for(const s of sides){
  const o=r*s
  t.panel(x+.227*o,y-.648*r,z+.02,.042,1.296*r,buff)
  t.panel(x,y+.227*o,z+.02,1.296*r,.042,buff)
  for(const [a,h]of [[x+o*.977,y],[x,y+o*.977]]){
   t.block(a,h-.221*r,z+.019,.327*r,.448*r,.13,buff,4)
   t.block(a,h-.116*r,z+.087,.284*r,.249*r,.087,paint)
  }
 }
}
function arch(K,F,x,y,w,h,z,ribs=12){
 const {b,t}=F,r=w/2
 b.panel(x,y,z,w,h,glass,8)
 const pt=i=>[x+r*cos(i*PI/ribs),y+h+r*sin(i*PI/ribs),z]
 for(let j=0;j<ribs;j++)quad(K.T,t,[[x,y+h,z],pt(j),pt(j+1)],glass)
 curve(t,a=>[x+r*cos(a*PI),y+h+r*sin(a*PI),z+.068],ribs,.064,buff)
 for(const s of sides)t.block(x+s*r,y,z+.024,.144,h+.03,.141,buff)
 for(let i=1;i<6;i++){
  const a=i*PI/6
  t.beam([x,y+h,z+.046],[x+.983*r*cos(a),y+h+.983*r*sin(a),z+.046],.023,silver,4)
 }
 for(const i of [-1,0,1])t.panel(x+r*i*.467,y,z+.051,.031,h,silver)
 for(const a of [0,.33,.67,1])t.block(x,y+a*h,z+.024,w+.046,.047,.079,silver)
 t.block(x,y-.17,z+.023,w+.341,.139,.236,buff)
}
function finial(f,x,y,z,r=.131){
 f.lathe(x,z,[[r,y],[r*.536,y+.124],[r*1.196,y+.222],[r*1.253,y+.39],[r*.577,y+.49],[r*.438,y+.581],[.016,y+.659]],buff,6)
}
function balusters(F,x,y,z,w,n,h=.832){
 const {b,t}=F
 b.block(x,y,z,w,.13,.172,buff)
 b.block(x,y+h-.11,z,w,.117,.227,paint)
 for(let i=0;i<n;i++){
  const a=x+w*((i+.5)/n-.5)
  t.block(a,y+.109,z,.068,h-.162,.08,paint)
  t.block(a,y+.163,z,.117,h*.308,.116,buff)
  t.block(a,y+h-.193,z,.111,.083,.116,buff)
 }
}
function tier(K,x,z,y,size,h,i){
 const F=K.pair(house,x,z,0,0),{b,t}=F
 const a=size/2
 b.block(0,y,0,size,h,size,paint,4)
 b.block(0,y+h-.511,0,size+.171,.187,size+.171,buff)
 b.block(0,y+h-.33,0,size+.346,.176,size+.346,paint)
 b.block(0,y+h-.168,0,size+.502,.187,size+.502,shadow)
 b.block(0,y+h-.126,0,size+.526,.118,size+.526,paint)
 for(const s of sides)for(const k of sides){
  if(i<2){
   b.block(s*(a+.017),y+h,k*(a+.017),.281,1.026,.281,paint)
   b.block(s*(a+.017),y+h+.887,k*(a+.017),.367,.164,.367,buff)
   finial(t,s*(a+.017),y+h+1.034,k*(a+.017))
  }
 }
 for(let j=0;j<4;j++){
  const a0=j*PI/2,q=K.pair(house,x-a*sin(a0),z+a*cos(a0),a0,0)
  if(i<2)balusters(q,0,y+h,.01,size,13-i*2,.942)
  if(i===0){
   if(!(j%2))eye(K,q,0,25.469,.068,.852)
   for(const s of sides)for(let k=0;k<10;k++)q.t.block(s*(a-.217),22.047+.548*k,.043,k%2?.579:.389,.497,.117,buff,4)
  }else{
   const small=i===2,w=small?.872:1.788
   arch(K,q,0,y+(small?.889:1.083),w,small?.667:1.932,.051,small?9:15)
   for(const s of sides){
    const x=s*(a-.287)
    q.b.block(x,y+.358,.096,small?.273:.422,h-.823,.27,buff)
    q.b.block(x,y+.488,.198,small?.226:.341,h-.911,.121,paint)
    q.t.block(x,y+h-.753,.142,small?.342:.516,.118,.353,buff)
    q.t.block(x,y+h-.654,.188,small?.398:.548,.166,.378,paint)
   }
   for(let k=-4;k<=4;k++)q.t.block(size*.11*k,y+h-.464,.117,.112,.266,.129,paint)
  }
 }
}
export function lantern(K){
 const x=.078,z=-.188
 tier(K,x,z,21.881,5.052,6.417,0)
 tier(K,x,z-.117,28.298,3.966,5.042,1)
 tier(K,x,z-.146,33.34,2.389,2.937,2)
 const f=K.plane(house,x,z-.146,0,0,K.B)
 f.lathe(0,0,[[1.191,36.228],[1.207,36.411],[1.295,36.594],[1.238,36.862],[1.097,37.053],[.743,37.239],[.332,37.378],[.118,37.581]],gold,18)
 f.lathe(0,0,[[.096,37.541],[.14,37.827],[.242,37.951],[.213,38.143],[.068,38.258],[.049,39.661],[.013,39.849]],lightGold,8)
 f.block(0,38.826,0,2.246,.054,.056,gold)
 quad(K.B,f,[[1.377,38.868],[.933,38.662],[.933,39.042]].map(([a,b])=>[a,b,0]),lightGold)
 for(const s of sides)quad(K.B,f,[[-.162,38.857,0],[-1.113,38.857,0],[-1.684,38.857+s*.518,0],[-.397,38.857+s*.367,0]],lightGold)
}
function balcony(K,F){
 const {b,t}=F
 b.block(0,14.339,.827,4.113,.356,1.717,shadow)
 b.block(0,14.63,.828,4.182,.167,1.875,paint)
 balusters(F,0,14.784,1.623,3.899,13,1.036)
 for(const s of sides){
  const x=s*1.824
  for(let i=0;i<5;i++)t.block(x,14.732,.189+i*.291,.086,.997,.082,buff)
  for(const y of [14.8,15.729])b.block(x,y,.827,.184,.115,1.691,paint)
  b.block(x,14.718,1.601,.266,1.288,.266,paint)
  finial(t,x,15.945,1.601)
  const c=s*1.381
  b.block(c,14.772,.206,.427,3.318,.413,buff)
  b.block(c,14.862,.374,.372,3.114,.132,paint)
  for(let i=-2;i<=2;i++)t.panel(c+i*.061,15.087,.447,.022,2.872,shadow)
  for(const [y,w]of [[17.967,.496],[18.102,.633],[18.249,.706]])b.block(c,y,.241,w,.163,.584,paint)
  for(const r of [-.183,.183])disk(K,t,c+r,18.13,.547,.124,buff,.064,10)
  for(const o of [.592,1.423]){
   const u=s*o
   b.block(u,13.448,.169,.237,1.176,.371,buff)
   curve(t,a=>[u,13.347+.938*sin(a*PI/2),1.492-1.344*cos(a*PI/2)],8,.097,paint)
   disk(K,t,u,13.742,.413,.152,paint,.095,12)
  }
 }
 t.block(0,14.773,.261,.094,3.355,.09,paint)
 t.block(0,17.213,.291,2.371,.099,.127,paint)
 b.block(0,18.334,.251,3.568,.242,.619,paint)
 for(let j=0;j<22;j++){
  const p=(i,z=.474)=>[1.821*cos(PI*i/22),18.51+.837*sin(PI*i/22),z]
  quad(K.B,b,[[0,18.447,.473],p(j),p(j+1)],buff)
  b.beam(p(j,.523),p(j+1,.523),.101,paint,5)
  t.block(...p(j+.5,.536),.077,.113,.086,buff)
 }
}
function dial(K,F){
 const {t}=F,y=23.271
 disk(K,t,0,y,.326,1.105,black)
 disk(K,t,0,y,.344,1.082,gold,.992,32)
 const face=K.art.plate('State House | Willard',241,241,(c,w,h)=>{
  c.translate(w/2,h/2)
  c.fillStyle='#161b21';c.beginPath();c.arc(0,0,120,0,2*PI);c.fill()
  c.strokeStyle='#e4b950';c.lineWidth=2
  for(const r of [71,118]){c.beginPath();c.arc(0,0,r,0,2*PI);c.stroke()}
  const numerals=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
  for(let i=0;i<60;i++){
   c.fillStyle='#e3b653';c.fillRect(-1.4,-117,2.8,i%5?5:9)
   if(i%5===0)ink(c,numerals[i/5],0,-92,27,44,'#ffca5b','bold 27px Georgia')
   c.rotate(PI/30)
  }
 })
 face(t,0,y-.998,.363,1.996,1.996)
 const [x,,z]=t.p(0,y,.363),[X,,Z]=t.p(1,y,.363)
 clockHands(K,[{x,y,z,u:X-x,v:Z-z,r:.876}],lightGold)
 disk(K,t,0,y,.443,.072,lightGold,0,10)
 for(const s of sides){
  curve(t,a=>[s*1.268*cos(1.545*a),y-1.24*sin(1.545*a),.371],9,.047,gold)
  for(let j=1;j<8;j++){
   const a=j*.189,x=s*1.271*cos(a),h=y-1.244*sin(a)
   t.beam([x,h,.364],[x+s*.136,h-.056,.378],.048,lightGold,4)
  }
  curve(t,a=>[s*(.248+a*1.035),y+1.102+.217*cos(a*PI*1.717),.311],9,.053,gold)
  disk(K,t,s*1.239,y+1.074,.329,.198,lightGold,.124,11)
 }
}
// Small faceted repoussé figures. Keep the two metals visually distinct
// even when the parapet is seen across Congress Street.
function herald(K,F,s){
 const {b,t}=F,body=s<0?gold:silver,high=s<0?lightGold:paint
 const x=s*4.731,Y=20.824
 const p=(a,h,z=0)=>[x-s*a,Y+h,z]
 function form(a,h,rx,ry,rz,c=body){
  const at=(i,k)=>{
   const u=i*PI/4,r=.97*cos(k*.674)
   return p(a+rx*sin(u)*r,h+ry*sin(k*.674),rz*r*cos(u))
  }
  for(let i=0;i<8;i++)for(let j=-2;j<2;j++)quad(K.B,b,[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],c)
 }
 b.block(x,Y-.239,-.036,1.669,.223,.703,shadow,4)
 b.block(x,Y-.043,.015,1.739,.105,.782,body)
 form(-.252,.653,.471,.462,.319)
 form(-.101,1.094,.349,.567,.299)
 form(.051,1.489,.374,.434,.337)
 form(.169,1.842,.257,.472,.243)
 form(.329,2.111,.309,.292,.223)
 form(.596,1.997,.208,.142,.153,high)
 for(const k of sides){
  const a=.167*k
  b.beam(p(-.211,.661,a),p(k*.351,.439,a),.126,body,6)
  b.beam(p(k*.351,.439,a),p(k*.382-.205,.133,a),.089,body,5)
  b.beam(p(k*.382-.205,.133,a),p(k*.382+.059,.112,a),.114,high,5)
  b.beam(p(.142,1.396,a),p(.546,1.415+.167*k,a),.101,body,5)
  b.beam(p(.546,1.415+.167*k,a),p(.837,1.638+.173*k,a),.068,high,5)
  b.beam(p(.837,1.638+.173*k,a),p(.995,1.664+.174*k,a),.092,body,5)
  t.beam(p(.111,2.17,a),p(.048,2.49,a),.062,body,5)
  t.beam(p(.39,2.177,a),p(.421,2.161,a*1.262),.034,black,5)
 }
 if(s<0){
  for(let j=0;j<4;j++)form(-.031-.082*j,2.092-.166*j,.268,.266,.269,j%2?gold:amber)
  for(let i=-1;i<=1;i++)t.beam(p(.231+i*.143,2.312),p(.228+i*.214,2.544),.048,lightGold)
  curve(t,u=>p(-.523-.362*sin(4.289*u),.683+1.261*u),11,.061,gold)
 }else{
  b.beam(p(.496,2.286),p(.987,2.966),.052,lightGold,6)
  for(let i=0;i<4;i++)curve(t,a=>p(-.488-.446*a+.047*i,.789-.706*a+.196*sin(a*5.89),i*.072),6,.057,silver)
  t.beam(p(.047,1.761,.211),p(.377,1.784,.196),.043,lightGold)
 }
}
function shield(K,t){
 // The small west relief is an interpretation at street-view scale.
 const field=0x244272
 disk(K,t,0,23.316,.317,1.072,buff)
 disk(K,t,0,23.316,.348,1.063,gold,.917)
 const outline=[[-.541,23.881],[.541,23.881],[.491,23.249],[.406,23.002],[0,22.658],[-.406,23.002],[-.491,23.249]]
 for(let i=0;i<outline.length;i++){
  const a=[...outline[i],.367],b=[...outline[(i+1)%outline.length],.367]
  quad(K.T,t,[[0,23.336,.369],a,b],field)
  t.beam(a,b,.021,gold,4)
 }
 const point=j=>{
  const a=j*PI/5,r=j%2?.043:.099
  return [-.359+sin(a)*r,23.712+cos(a)*r,.385]
 }
 for(let j=0;j<10;j++)quad(K.T,t,[[-.359,23.712,.385],point(j),point(j+1)],paint)
 disk(K,t,0,23.666,.403,.084,lightGold,0,9)
 quad(K.T,t,[[-.086,23.581,.405],[.089,23.581,.405],[.127,23.132,.405],[-.126,23.132,.405]],lightGold)
 for(const s of sides){
  t.beam([.076*s,23.533,.395],[.206*s,23.327,.398],.037,gold,5)
  t.beam([.201*s,23.337,.407],[.291*s,23.389,.409],.029,lightGold,5)
  t.beam([.067*s,23.163,.404],[.116*s,22.949,.408],.044,gold,5)
 }
 curve(t,a=>[-.287-.093*sin(PI*a),23.599-.551*a,.394],7,.015,gold)
 t.beam([-.287,23.599,.397],[-.287,23.048,.397],.009,silver)
 t.beam([.298,23.671,.407],[.298,23.034,.407],.014,gold)
 quad(K.T,t,[[.252,23.108,.408],[.344,23.108,.408],[.298,23.002,.408]],lightGold)
}
function eagle(K,F){
 // Restoration in 2024 returned the 8 ft copper eagle to the apex.
 // Splay the primary feathers between the shoulders and curved tips.
 const {b,t}=F
 b.lathe(0,.041,[[.184,24.493],[.163,24.562],[.209,24.658],[.161,24.781],[.045,24.813]],gold,9)
 b.lathe(0,.093,[[.087,24.882],[.173,25.097],[.205,25.304],[.139,25.442],[.096,25.493]],gold,10)
 b.lathe(-.091,.179,[[.091,25.376],[.151,25.466],[.138,25.578],[.089,25.631],[.027,25.651]],lightGold,9)
 quad(K.B,b,[[-.196,25.574,.248],[-.345,25.529,.238],[-.351,25.439,.227],[-.209,25.497,.243]],gold)
 disk(K,t,-.157,25.554,.313,.022,amber,0,8)
 for(const s of sides){
  b.beam([s*.072,24.745,.082],[s*.126,25.066,.123],.039,gold,6)
  b.beam([s*.047,24.789,.091],[s*.176,24.808,.217],.028,lightGold,5)
  const root=[s*.091,25.161,-.026]
  const elbow=[s*.52,25.623,-.035]
  const tip=i=>[s*(1.218-.047*i-.0062*i*i),25.705-.083*i,.026-.008*i]
  quad(K.B,b,[root,[s*.09,25.417,-.022],elbow,tip(0)],gold)
  b.beam([s*.119,25.362,.017],elbow,.076,gold,7)
  b.beam(elbow,tip(0),.041,gold,6)
  for(let i=0;i<8;i++){
   const a=tip(i),c=tip(i+1),p=[a[0]*.943,a[1]-.071,a[2]]
   quad(K.B,b,[root,a,p,c],i%2?gold:lightGold)
   t.beam([s*.211,25.276,.017],p,.014,gold,5)
  }
  curve(t,a=>[s*(3.768+1.304*a),20.691+.924*sin(PI*a*.876),.129],9,.087,gold)
  disk(K,t,4.829*s,20.968,.187,.289,gold,.161,12)
 }
 shield(K,t)
}
export function ornament(K,F,east){
 for(const s of sides)eye(K,F,2.372*s,21.021,.231,.636)
 if(east){
  balcony(K,F);dial(K,F)
  for(const s of sides)herald(K,F,s)
 }else eagle(K,F)
}
