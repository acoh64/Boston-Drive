// Carpentry shared between the pizzerias and neighborhood bars. The local
// normal points out of a wall, so a fitting can sit on any side of a room.
import * as T from 'three'
import {finish as M} from './fitout.js'
import {taps} from './diner.js'
import {dice,batch} from '../architectural.js'
import {ink,rect} from '../panels.js'
import {roomLight} from './patrons.js'

const {sin,cos,PI,floor}=Math
const brass=0xd79a45,mahogany=0x64331d,oak=0x7e4425,nearBlack=0x231a18,silver=0xc9c0b2,ivory=0xffeed9
export function molding(f,x,z,w,h,c=mahogany){
 f.block(x,.014,z,w,h-.014,.047,c,M.bead)
 f.block(x,.005,z+.022,w,.144,.068,nearBlack,M.oak)
 f.block(x,h-.084,z+.021,w,.096,.066,c,M.oak)
 f.block(x,h-.052,z+.046,w,.023,.058,oak,M.oak)
 f.block(x,h+.011,z+.045,w,.028,.109,c,M.oak)
}
export function woodChair(f,x,z,high=false,stain=0x4d2e20){
 const h=high?.744:.451
 for(const s of [-1,1]){
  for(const k of [-1,1]){
   const a=x+s*.179,b=z+k*.177
   f.beam([a+s*.026,.012,b+k*.037],[a,h-.023,b],.029,stain,5)
   f.block(a+s*.025,0,b+k*.036,.043,.041,.045,nearBlack)
  }
  f.block(x+s*.179,h,z+.194,.044,.455,.039,stain,M.bead)
  f.block(x+s*.189,h-.266,z,.025,.034,.386,stain,M.oakZ)
 }
 f.block(x,h-.063,z,.427,.065,.424,stain,M.oak)
 f.block(x,h-.041,z-.012,.431,.046,.412,0x2b1b15,M.leather)
 for(let j=0;j<3;j++)f.block(x,h+.117+j*.123,z+.202,.336,.064,.028,stain,M.oak)
 f.block(x,h+.438,z+.196,.408,.047,.051,stain,M.oak)
 f.block(x,h-.282,z-.197,.385,.031,.036,high?brass:stain,high?M.chrome:M.oak)
}
export function vinylStool(f,x,z,c=0xb3201b){
 f.lathe(x,z,[[.196,.003],[.2,.038],[.158,.047],[.082,.073],[.062,.102],[.058,.602],[.099,.627],[.171,.651],[.178,.682]],silver,12,M.chrome)
 f.lathe(x,z,[[.178,.679],[.181,.703],[.178,.766],[.152,.788],[.081,.792],[0,.791]],c,16,M.leather)
 f.lathe(x,z,[[.178,.728],[.181,.736]],0x6b1614,16)
}
export function liquor(f,x,y,z,seed=0,col=null){
 const k=seed%10,m=(seed*17)%7
 const tint=col??[0x4a2913,0x6e3716,0xa05811,0x304b2d,0x21341e,0x612811,0x215340,0x12718a,0x87988d,0xcda571][k]
 const r=.034+.005*(k%3),h=.271+m*.0136
 const label=k>3&&k<7?0x1c1b1d:m%3?0xe8ca89:0xc74324
 f.lathe(x,z,[[r*.77,y],[r,y+.011],[r,y+h*.578],[r*.86,y+h*.634],[r*.38,y+h*.741],[r*.347,y+h*.937],[r*.46,y+h*.945,label],[r*.46,y+h,label],[0,y+h,label]],tint,k===2?4:7,M.enamel)
 f.lathe(x,z,[[r+.001,y+h*.158],[r+.001,y+h*.51]],label,7)
 f.panel(x,y+h*.253,z+r+.003,r*.957,.028,label===0xe8ca89?0x421a0f:0xffd79d)
}
export function backbar(K,f,g,x,z,w,y=1.008,h=2.387,c=mahogany,N=3,seed=7){
 const rand=dice(seed)
 f.block(x,.014,z+.213,w,y-.041,.41,c,M.bead)
 f.block(x,.037,z+.44,w,.136,.075,nearBlack,M.oak)
 f.block(x,y-.058,z+.266,w,.067,.531,silver,M.steel)
 for(let i=0;i<9;i++){
  const a=x+w*((i+.5)/9-.5)
  f.block(a,.384,z+.421,w/9-.021,.583,.051,oak,M.bead)
  f.block(a,.866,z+.465,.077,.016,.035,brass,M.chrome)
 }
 f.block(x,y+.015,z+.04,w,h-y,.098,c,M.oak)
 g.panel(x,y+.045,z+.115,w-.069,h-y-.074,0x99938c)
 for(let i=0;i<=N;i++){
  const a=x+w*(i/N-.5)
  f.block(a,y-.011,z+.171,.084,h-y+.068,.202,c,M.oakZ)
  f.block(a,y+.01,z+.293,.056,h-y-.015,.045,oak,M.bead)
  f.block(a,y,z+.237,.12,.161,.165,c,M.oak)
  f.block(a,h-.098,z+.207,.136,.108,.207,c,M.oak)
  if(i===N)break
  const width=w/N-.154
  for(let j=0;j<3;j++){
   const base=y+.012+(h-y-.028)/3*j
   if(j>0){
    f.block(a+.5*w/N,base-.038,z+.171,width+.093,.039,.218,c,M.oak)
    f.block(a+.5*w/N,base-.043,z+.281,width+.086,.025,.011,brass,M.chrome)
    f.block(a+.5*w/N,base-.058,z+.257,width,.017,.02,0xffdb97,M.bulb)
   }
   for(let k=.134;k<width+.021;k+=.117+.03*rand()){
    if(rand()>.91)continue
    const q=a+k,b=z+.18+.051*rand()
    if(i===1&&j===1&&width>1.2){
     f.lathe(q,b,[[.032,base],[.048,base+.137],[.046,base+.14],[.03,base+.129],[0,base+.128]],0xbbbbb8,7,M.chrome)
    }else liquor(f,q,base,b,floor(rand()*156))
   }
  }
 }
 for(const [Y,t,a]of [[h,.051,.332],[h+.049,.076,.381],[h+.114,.051,.433]])f.block(x,Y,z+.5*a,w+.14,t,a,c,M.oak)
}
// The public side is +z. Place the server on the other side and leave
// 91 cm clear behind the stools.
export function longBar(f,x,z,w,{c=mahogany,top=0x512916,stone=false,h=1.068,n=0,turned=false,rail=true,handles=0}={}){
 f.block(x,.012,z,w,h-.078,.547,c,M.bead)
 f.block(x,.038,z+.266,w,.117,.091,nearBlack,M.oak)
 f.block(x,h-.152,z+.296,w,.114,.087,0x371e14,M.oak)
 f.block(x,h-.112,z+.045,w+.093,.046,.764,oak,M.oak)
 f.block(x,h-.076,z+.052,w+.135,.076,.821,top,stone?M.marble:M.oak)
 f.block(x,h-.041,z+.477,w+.149,.046,.059,top,M.enamel)
 f.block(x,h-.067,z+.477,w+.146,.023,.058,brass,M.chrome)
 if(rail)f.beam([x-w/2,.184,z+.497],[x+w/2,.184,z+.497],.027,brass,10)
 const m=Math.round(w/1.6)
 for(let i=0;i<=m;i++){
  const a=x+(i/m-.5)*(w-.119)
  f.block(a,.113,z+.286,.102,h-.209,.084,c,M.bead)
  if(rail)f.beam([a,.112,z+.286],[a,.182,z+.486],.023,brass,8)
 }
 for(let i=0;i<n;i++){
  const a=x+w*((i+.5)/n-.5)
  if(turned)woodChair(f,a,z+.727,true,c)
  else vinylStool(f,a,z+.754)
 }
 if(handles)taps(f,x,z-.198,h,handles)
}
export function telly(f,x,y,z,w=1.298){
 const h=w*9/16
 f.block(x,y-h/2-.032,z,w+.055,h+.068,.089,0x171819,M.enamel)
 f.panel(x+w*.436,y-h/2-.019,z+.045,.011,.007,0x7ae866,M.bulb)
 return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,k])=>f.p(x+u*w*.5,y+k*h*.5,z+.046))
}

// Five varnished paddles on a short downrod. Vertex colors get the same
// indirect light as people so they still read above a table after dark.
export function ceilingFan(v,K,x,d,h){
 const {f}=K
 f.lathe(x,-d,[[.077,h],[.082,h-.051],[.041,h-.1],[.021,h-.113],[.022,h-.294],[.135,h-.33],[.143,h-.409],[.062,h-.448],[.025,h-.46],[0,h-.46]],0x76512e,16,M.chrome)
 f.beam([x+.072,h-.433,-d],[x+.079,h-.682,-d],.003,nearBlack,4)
 const B=batch(T,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.6}))
 for(let j=0;j<5;j++){
  const q=B.frame(0,0,cos(j*2*PI/5),sin(j*2*PI/5))
  q.block(.164,0,0,.143,.016,.052,brass)
  q.block(.413,-.007,0,.45,.014,.127,0x5c301c)
  q.block(.414,-.01,.03,.415,.005,.022,0x75351c)
 }
 const m=B.mesh('Five-blade ceiling fan')
 m.castShadow=false;m.position.set(x,h-.404,-d)
 roomLight(m,.556)
 v.group.add(m)
 return (dt,t)=>{m.rotation.y=-t*6.254+x}
}
export function framed(f,x,y,z,w,h,painting,trim=0x321f14,mat=0xe0c495){
 f.block(x,y,z+.021,w,h,.042,trim,M.oak)
 f.panel(x,y+.018,z+.043,w-.036,h-.036,mat)
 painting(f,x,y+.038,z+.045,w-.079,h-.081,0xe1d4b7)
}
// Original small prints. Figures are anonymous. No player photos on the walls.
export function snapshots(art,n=9){
 const black='#201b18',gray='#69635a',sepia='#ac9d89',paper='#e1d6bf'
 const round=(c,x,y,w,h,t,a=0)=>{
  c.save();c.translate(x,y);c.rotate(a);c.beginPath()
  c.ellipse(0,0,w,h,0,0,PI*2);c.fillStyle=t;c.fill();c.restore()
 }
 function photo(c,w,h,i,boxing){
  const rand=dice(2823+i*157)
  const lights=i%3?sepia:gray
  rect(c,0,0,w,h,lights)
  if(!boxing&&i%3===0){
   rect(c,0,0,w,119,paper)
   for(let j=0;j<6;j++){
    const x=35*j,y=8+rand()*57
    rect(c,x,y,35,120,rand()<.4?gray:sepia)
    rect(c,x,y,35,4,black);rect(c,x,y+5,35,1,paper)
    for(let k=0;k<3;k++)for(let l=y+9;l<102;l+=16){
     rect(c,x+11*k+1,l,8,12,paper);rect(c,x+11*k+1,l+1,7,10,k===2?gray:black)
    }
    rect(c,x,104,35,18,black)
    rect(c,x+2,105,31,8,sepia)
   }
   rect(c,0,125,w,18,gray)
   for(let j=0;j<3;j++){
    const a=j*71+7*rand()
    rect(c,a,119,49,11,black,3);rect(c,a+9,111,31,13,black,3)
    rect(c,a+11,113,27,6,gray);rect(c,a+21,111,2,8,black)
    for(const k of [10,38])round(c,a+k,130,6,6,black)
   }
  }else{
   rect(c,0,39,w,91,i%2?black:gray)
   if(boxing&&i%3===0){c.translate(-52,-15);c.scale(1.58,1.25)}
   for(let k=0;k<48;k++){
    const x=rand()*w,y=37+rand()*88
    round(c,x,y,6,8,rand()<.4?gray:black)
    round(c,x,y-8,4,5,rand()<.5?sepia:paper)
   }
   if(boxing){
    for(const j of [22,29,82,103,122])rect(c,0,j,w,3,paper)
    for(const j of [-1,1]){
     const a=101+j*(32+rand()*26),b=46+rand()*27
     c.save();c.translate(a,b);c.scale(-j,1);c.rotate(.213+rand()*.33)
     round(c,-6,34,26,43,gray)
     round(c,4,-6,15,21,sepia);round(c,1,-14,16,12,black)
     round(c,3,32,19,26,sepia)
     rect(c,-37,56,57,39,i%2&&j===1?paper:black)
     round(c,12,27,34,11,gray,-.163)
     round(c,13,21,33,8,sepia,-.236)
     round(c,44,14,15,13,i%3?'#913527':black)
     round(c,4,12,14,16,i%3?'#933126':black)
     c.restore()
    }
   }else{
    const m=2+i%4
    for(let j=0;j<m;j++){
     const x=194*(j+.5)/m,b=35+rand()*37
     round(c,x,b+73,40,69,j%2?gray:black)
     round(c,x,b,22,31,paper)
     round(c,x-6,b-6,21,26,sepia)
     round(c,x-3,b-19,24,13,black)
     for(const k of [-1,1]){
      round(c,x+k*8,b,4,2,black)
      rect(c,x+k*8-4,b-4,8,1,gray)
     }
     round(c,x-1,b+12,8,2,black);round(c,x-1,b+10,6,2,paper)
     rect(c,x-9,b+30,23,41,paper);rect(c,x-2,b+30,6,46,black)
    }
   }
  }
  for(let j=0;j<863;j++)rect(c,w*rand(),h*rand(),2.4,1.4,j%2?'#00000028':'#fff5da30')
 }
 const bank={}
 return function(kind='street',i=0){
  const id=i%n,k=kind+' photo '+id
  return bank[k]??=art.plate(k,203,143,(c,w,h)=>photo(c,w,h,id,kind==='ring'))
 }
}
export function airCon(f,x,y,z){
 f.block(x,y,z+.157,1.133,.329,.306,0xd9d2c8,M.enamel)
 f.block(x,y+.037,z+.298,1.059,.113,.049,0x645c52)
 for(let j=0;j<3;j++)f.block(x,y+.054+.033*j,z+.325,1.077,.009,.032,ivory)
 f.panel(x+.426,y+.188,z+.316,.031,.011,0x76ad76,M.bulb)
 f.block(x,y+.016,z+.303,1.074,.033,.12,0xcac7c3)
}

// Irregular fractured fuel with orange split faces and powder-gray ash.
// Use world-scaled radii so grill and oven never look like a pile of tiles.
export function emberBed(B,f,x,y,z,w,d,seed=813){
 const rand=dice(seed)
 const hues=[0x281e1a,0x3b2419,0x602c1b,0x1c1615,0x4d362d,0x8d6555,0x351b14]
 const coals=[0xf7550c,0xff8123,0xe53006,0x97300d]
 const pick=a=>a[floor(rand()*a.length)]
 f.block(x,y+.001,z,w,.012,d,0xc3390e,M.lit)
 const n=Math.ceil(w*d*688)
 for(let i=0;i<n;i++){
  const X=x+(rand()-.5)*w,Z=z+(rand()-.5)*d
  const r=.011+rand()*.028,h=r*(.74+.91*rand()),a=rand()*6.28
  const center=f.p(X+r*(rand()-.5),y+h+.005,Z+r*(rand()-.5))
  const lower=f.p(X,y-.015,Z)
  const count=i%3+4,v=[]
  for(let j=0;j<count;j++){
   const b=a+j*2*PI/count
   v.push(f.p(X+r*cos(b),y+.003+h*(.209+rand()*.618),Z+r*sin(b)))
  }
  const hot=rand()<.131,rock=hot?pick(coals):pick(hues)
  for(let j=0;j<count;j++){
   const k=v[(j+1)%count],crack=rand()<.049
   B.poly([v[j],center,k],crack?pick(coals):rock,hot||crack?M.lit:0,null,.691+.421*rand())
   B.poly([v[j],k,lower],j%3?pick(coals):rock,j%3?M.bulb:0)
  }
 }
}
