import {ring,vault,triangle,ashlar,cornice,dressed,raised,high,cap,water,pitch,quoins,black} from './ashlar.js'
import {cell,frame,great,rose} from './windows.js'
import {rotunda,axis} from './plan.js'
import {entry,portal} from './gates.js'
const {PI,cos,sin,min,max}=Math
function regular(x,level=0){
 const y=water+level*pitch*9
 return vault(x,y,2.193,level===2?2.29:6*pitch,level===2?1.0965:0)
}
function segment(x,w=3.21){
 return vault(x,1.108,w,2.187,.521,20)
}
function molding(q,detail=1,h=high){
 const {f,w}=q
 cornice(q,h,detail)
 if(h>21)return
 f.block(w/2,cap-.033,0,w,.178,.156,dressed,116)
}
function west(V){
 const q=V.along(-9.82,0,9.8,0),c=q.w/2
 const occ=[],slots=[]
 const door=vault(c,-.024,3.382,5.682,1.691,40)
 for(const k of [-1,1]){
  for(const u of [5.387,6.655])slots.push(vault(c+k*u,1.052,.667,1.877))
  slots.push(vault(c+k*3.614,1.787,.355,.726))
  for(let i=0;i<3;i++)occ.push(regular(c+k*6.164,i))
 }
 occ.push(regular(c,2),regular(c,1))
 ashlar(q,[door,...occ,...slots])
 for(const p of occ)cell(V,q,p)
 for(const p of slots)cell(V,q,p,false)
 molding(q)
 portal(V,q,c,door)
}
function keeper(V,s){
 const from=s<0?[-9.62,-29.08,-9.82,0]:[9.8,0,9.99,-29.12]
 const q=V.along(...from),occ=[],slots=[],blank=[]
 // Last top opening on the hotel side is a blind arch. The light
 // beside it is half height, as on the hotel drop-off elevation.
 for(let j=0;j<6;j++){
  const t=s<0?5-j:j
  const x=q.w*(.136+.151*j)
  for(let i=0;i<3;i++){
   const p=regular(x,i)
   if(t===5&&i===2){blank.push(p);continue}
   if(t===5&&i===1){p.top+=1.234;p.base+=1.234;p.y+=.886;p.h+=.348}
   occ.push(p)
  }
 }
 const slim=vault(s<0?q.w*.333:q.w*.667,water+pitch*10,.429,2.122)
 slots.push(slim)
 for(let j=0;j<4;j++){
  const x=q.w*(.13+j*.179)
  const a=j===0?.816:.947
  slots.push(vault(s>0?x:q.w-x,1.046,4.681*a,2.347))
 }
 const door=segment(s>0?24.444:q.w-24.444,3.49)
 door.y=-.125;door.h=3.522;door.base=door.y+door.h-door.r;door.top=door.y+door.h
 ashlar(q,[...occ,...slots,...blank,door])
 for(const p of blank){
  q.f.panel(p.x,p.y,-.039,p.w,p.h,0xb4b3ad,116)
  ring(q,p.x,p.base,p.w/2,p.r,.071,.182,quoins,24)
  triangle(q,p.x,p.top,.095,.223,.546,cap-p.top)
 }
 for(const p of occ)cell(V,q,p)
 for(const p of slots){
  cell(V,q,p,false)
  if(p.w>3)q.f.block(p.x,p.y,-.068,.077,p.h,.096,black)
 }
 portalReturn(V,q,door)
 for(const x of [.22,q.w-.22]){
  q.f.beam([x,-.066,.143],[x,high-.364,.143],.061,0x63646a,7)
  for(let j=0;j<9;j++)q.f.block(x,.518+j*1.915,.11,.154,.062,.228,0x505858)
 }
 molding(q)
}
function portalReturn(V,q,p){
 const {f}=q
 const {x,w}=p
 f.panel(x,p.y,-.351,w,p.h,0x302826)
 q.glass.panel(x,p.y,-.321,w,p.h,0x6f665f)
 frame(q,p,black,-.118)
 ring(q,x,p.base,w/2,p.r,.113,.198,raised,20)
 for(const k of [-1,0,1])f.block(x+k*1.032,p.y,-.086,.118,2.691,.182,black)
 for(const k of [-1,1]){
  f.block(x+k*.118,.691,-.026,.037,.649,.071,0xa59782)
  f.block(x+k*.545,1.936,-.163,.871,.043,.074,black)
 }
 f.block(x,2.472,-.134,w,.112,.271,black)
}
function jail(V,q,n,h){
 const upper=[],lower=[]
 const inside=q.w-.793,k=inside/n
 for(let j=0;j<n;j++){
  const x=.3965+k*(j+.5)
  const w=min(3.385,k*.662)
  upper.push(vault(x,water,w,10.484,w*.5,28))
  lower.push(segment(x,w))
 }
 ashlar(q,[...upper,...lower],-1.387,h)
 for(const p of upper)great(V,q,p)
 for(const p of lower){
  cell(V,q,p,false)
  ring(q,p.x,p.base,p.w*.5,p.r,.106,.173,raised,18)
  q.f.block(p.x,p.y,-.078,.113,p.h,.13,0xb8ac9a)
 }
 molding(q,1,h)
}
function drum(V,j){
 const [x,z]=rotunda[j],[a,b]=rotunda[(j+1)%8],q=V.along(x,z,a,b)
 const c=q.w/2,h=26.635
 if(j%2===0){
  ashlar(q,[],j===0||j===6?high-.45:16.408,h,0)
  const {f}=q
  for(const k of [-1,1])f.block(c+k*(c-.238),19.472,.027,.476,6.224,.19,0xbdbbb8,116)
  f.block(c,24.981,.024,q.w,.174,.126,dressed,116)
  f.block(c,18.893,.032,q.w,.146,.204,dressed,116)
 }else{
  const r=1.671
  const eye={...vault(c,21.864-r,2*r,2*r,r,40),circle:true}
  const p=vault(c,water,3.432,10.944,1.716,28)
  const below=j===1?vault(c,-.123,3.912,3.992):segment(c)
  ashlar(q,[eye,p,below],-1.55,h,0)
  rose(V,q,eye);great(V,q,p)
  q.f.block(c,18.785,.041,q.w,.128,.14,dressed,116)
  q.f.block(c,18.917,.046,q.w,.193,.172,raised,116)
  if(j===1)entry(V,q)
  else cell(V,q,below,false)
 }
 molding(q,.437,h)
}

export function jailhouse(V){
 west(V)
 for(const k of [-1,1])keeper(V,k)
 for(let j=0;j<8;j++)drum(V,j)
 // Short south wing and the two remaining connections.
 for(const [x,z,X,Z,n,h] of [
  [14.08,-32.77,27.97,-32.46,2,16.751],
  [27.97,-32.46,27.96,-50.71,3,16.751],
  [27.96,-50.71,13.93,-51.05,2,16.751],
  [-12.28,-51.87,-25.71,-51.73,2,high],
  [-25.71,-51.73,-25.95,-33.22,3,high],
  [-25.95,-33.22,-12.5,-33.36,2,high],
  [10.08,-55.07,10.31,-73.14,3,16.751],
  [-8.09,-78.24,-8.25,-55.1,4,16.751]
 ])jail(V,V.along(x,z,X,Z),n,h)
}
