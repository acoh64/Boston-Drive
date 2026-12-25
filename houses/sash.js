import {aperture} from './proportions.js'
import {dice} from '../architectural.js'
import {fireEscape} from '../ironwork.js'

const {sin,cos,min,max,abs,PI,hypot}=Math
const black=0x24262a,patina=0x45524d,stone=0xb8aa96
const ends=[-1,1],panes=[0x944638,0x2d3e36,0x202a2c,0x34434c,0x283734,0x282925,0x24342e]
const petals=[0xefb7aa,0xfcf7e1,0xff9f99,0xd74337,0xe0789c,0xb3bbff,0xf1e5ba,0xf1ae64]

// A corniced bay with a raked soffit, vertical sash and returns. The
// anchor courses line up with the surrounding sills, even on a hill.
function oriel(B,f,x,Y,gap,d,paint,rows,step){
 const out=min(.773,d*.721),W=min(1.53,d*1.18)
 const corners=depth=>[[-d,0],[-W*.5,depth],[W*.5,depth],[d,0]]
 const line=(a,Y,offset,dx=0)=>{
  const [u,v]=a
  return f.p(x+u+Math.sign(u)*dx,Y,v+offset)
 }
 const patch=corners(out),T=Y+gap+(rows-1)*step
 const cap=0x4f4e47
 function course(height,w,offset,c,dx=0){
  for(let i=0;i<3;i++){
   const a=patch[i],b=patch[i+1]
   const pt=(p,t,q)=>line(p,height+t,q,dx)
   B.poly([pt(a,0,offset),pt(b,0,offset),pt(b,w,offset),pt(a,w,offset)],c)
   B.poly([pt(a,w,offset),pt(b,w,offset),pt(b,w,-.078),pt(a,w,-.078)],c)
   B.poly([pt(a,0,-.078),pt(b,0,-.078),pt(b,0,offset),pt(a,0,offset)],c,0,null,.68)
  }
 }
 const inner=corners(.105)
 for(let i=0;i<3;i++){
  B.poly([line(inner[i],Y-.459,0),line(inner[i+1],Y-.459,0),line(patch[i+1],Y-.23,0),line(patch[i],Y-.23,0)],paint)
 }
 B.poly(inner.map(c=>line(c,Y-.459,0)),paint)
 B.poly(patch.map(c=>line(c,T+.401,0,.096)),0x4f504b)
 course(Y-.263,.097,.043,cap,.015)
 course(Y-.173,.059,.076,paint,.021)
 course(Y-.113,.11,.113,paint,.054)
 course(T+.022,.146,.092,paint,.062)
 course(T+.167,.046,.121,cap,.074)
 course(T+.215,.081,.13,paint,.096)
 course(T+.299,.074,.178,cap,.114)
 course(T+.376,.043,.184,0x86857a,.119)
 for(let i=0;i<3;i++){
  const [a,z]=patch[i],[b,Z]=patch[i+1],width=hypot(b-a,Z-z)
  const o=f.p(x+a,0,z),q=f.p(x+b,0,Z)
  const h=B.frame(o[0],o[2],(q[0]-o[0])/width,(q[2]-o[2])/width,o[1])
  const cx=width*.5
  h.panel(cx,Y-.124,.005,width,T-Y+.211,paint)
  for(const k of ends){
   h.block(cx+k*(cx-.04),Y-.083,.044,.076,T-Y+.169,.094,paint)
   h.panel(cx+k*(cx-.04),Y-.078,.097,.024,T-Y+.135,cap)
  }
  for(let j=0;j<rows;j++){
   const y=Y+j*step
   h.block(cx,y-.052,.051,width,.159,.125,paint)
   h.block(cx,y+gap-.104,.039,width,.144,.141,paint)
   h.panel(cx,y+.119,.021,width-.173,gap-.238,0xc2bfb2,8)
   for(let k=1;k<(i===1?4:2);k++)h.panel(.085+(width-.17)*k/(i===1?4:2),y+.107,.049,.026,gap-.215,paint)
   for(let k=1;k<4;k++)h.panel(cx,y+gap*k/4,.054,width-.136,k===2?.052:.026,paint)
   if(j){
    for(let k=0;k<2;k++){
     h.panel((k+.5)*cx,y+gap-step+.153,.026,cx-.152,step-gap-.307,black)
     h.panel((k+.5)*cx,y+gap-step+.189,.054,cx-.218,step-gap-.394,paint)
    }
   }
  }
 }
}

function box(B,f,x,y,W,seed,paint){
 const rand=dice(seed),petal=petals[seed%petals.length]
 const {block,panel,beam,p}=f
 const z=.229
 block(x,y-.183,z,W,.177,.269,paint)
 block(x,y-.041,z,W+.05,.041,.318,paint)
 block(x,y-.003,z,W-.043,.009,.234,0x513728)
 for(const k of ends){
  block(x+k*.32*W,y-.205,z,.046,.051,.324,black)
  beam([x+k*.32*W,y-.435,.027],[x+k*.32*W,y-.201,z+.11],.017,black)
 }
 for(let i=0;i<8;i++){
  const X=x+W*(i-3.5)/8,A=.088+.046*rand(),D=.32+rand()*.098
  const color=i%2?0x4c691c:0x769348
  panel(X,y-.112,D,.24+rand()*.205,A+.254,color,15,1.04)
  panel(X,y-.058,D-.128,.344,A+.268,0x477430,15,1.28)
  const H=y+A+.014+.126*rand()
  const stem=i%3?petal:0xfff4e6
  const shape=.057+rand()*.13
  panel(X-.049,H-.056,D+.021,shape,shape*.81,stem,79,1.26)
  panel(X+.07,H-.049,D-.019,.086,.088,petal,79,1.16)
  if(rand()<.34){
   const L=.2+rand()*.378
   for(let j=0;j<6;j++){
    const v=L*j/6
    const a=X+.025*cos(v*15)
    B.poly([p(a-.058,y+.072-v,D),p(a+.066,y+.046-v,D+.036),
     p(a+.087,y-.137-v,D+.051),p(a-.066,y-.116-v,D+.033)],0x4a733b,15)
   }
  }
 }
}
function shutters(f,x,y,w,h,sw,col){
 const {panel,block}=f
 for(const side of ends){
  const a=x+side*(w*.5+.182+sw*.5)
  block(a,y-.041,.069,sw,h+.074,.054,col)
  for(const k of [0,.5])panel(a,y+h*k+.046,.102,sw-.069,h*.5-.086,col,7,1.044)
  for(const k of [0,.5,1])panel(a,y+h*k-.035,.108,sw,.062,col,0,1.14)
  for(const k of [.146,.844]){
   panel(a-side*.279*sw,y+h*k,.117,sw*.379,.036,black)
   block(a-side*(sw*.5-.021),y+h*k-.022,.101,.039,.079,.036,black)
  }
  block(a,y-.108,.089,.027,.137,.096,black)
  panel(a,y-.145,.139,.074,.066,black)
 }
}

function cooling(f,x,y,w,c){
 const {block,panel}=f
 block(x,y,.212,w,.386,.426,c,4)
 block(x,y-.026,.212,w+.061,.048,.419,0x726f67)
 panel(x,y+.048,.429,w-.074,.307,0x535252,7)
 for(let i=-2;i<=2;i++)panel(x+w*.166*i,y+.027,.433,.013,.338,0x958f86)
 for(const side of ends)f.beam([x+side*w*.35,y-.28,.012],[x+side*w*.35,y-.044,.36],.017,black)
}

function ironGrate(f,x,y,w,h){
 const u=0x23292d
 for(let i=0;i<10;i++){
  const a=x+(i/9-.5)*w
  f.panel(a,y,.126,.019,h,u)
 }
 for(const Y of [y+.109,y+h-.091]){
  f.block(x,Y,.125,w+.092,.035,.051,u)
 }
}

export function facadeDetail(B,s){
 const a=s.wall
 if(!a||s.kind===6||a.levels<1||a.type>=9)return
 const {entry,tile,bays,rise}=a
 const {id,k,seed,along}=s
 const wood=a.type===6||a.type===7,row=a.type<2||a.type===2||a.type===5
 const f=B.frame(s.x,s.z,s.u,s.v,a.base)
 const hill=s.x>329&&s.x<949&&s.z< -418&&s.z> -728
 const historic=hill||row&&s.style===2
 const count=min(5,a.levels)
 const west=id===61371,orchard=west&&k===7,cross=id===60753&&k===31
 const plan=entry.doors,pick=seed%100
 const hasBay=orchard||cross&&along>15||!cross&&!s.stack&&row&&pick<(hill?27:8)&&a.w>=4.6&&rise>2.873
 const escape=!hasBay&&!s.porchW&&(a.type===4||s.style===6||row&&pick>94)&&
  pick>=(hill?92:a.type===4?55:75)&&a.levels>=3&&a.levels<=8&&a.w>=5.714&&plan[0]===s
 const screened=west||cross&&along>8||!cross&&pick<(historic?51:wood?26:8)
 const shuttersPaint=panes[(seed>>>6)%panes.length]
 const flowers=west||cross&&along>8||!cross&&pick%17<(historic?10:wood?5:3)
 const bay=cross?bays-2:(s.along>a.w*.46?1:bays-2)
 const skipLeft=plan[plan.indexOf(s)-1]?.along??-Infinity
 const skipRight=plan[plan.indexOf(s)+1]?.along??Infinity
 const range=min(bays,14)
 let railAxis=-1
 if(escape){
  const span=min(5.192,tile+1.691,a.w-.362)
  const r=span*.5
  railAxis=max(r+.127,min(a.w-r-.127,along>a.w*.5?tile:a.w-tile))
  const feet=Array.from({length:min(6,count)-1},(_,i)=>aperture(a,i+1).y-.172)
  fireEscape(B,f,railAxis-along,.035,feet,span,{metal:seed%2?black:0x3f3631,
   depth:1.236,down:false,fine:false})
 }
 for(let j=0;j<count;j++){
  const {w,h,y,top}=aperture(a,j),gutter=tile-w
  if(top>a.h-.132)continue
  const col=(seed>>>4)%3===0?patina:black
  for(let i=0;i<range;i++){
   const q=tile*(i+.5),x=q-along
   if(q<=(skipLeft+along)*.5||q>(skipRight+along)*.5||!j&&entry.skip[i])continue
   if(hasBay&&i===bay&&bays>=2&&tile>1.895&&j>0){
    const stories=orchard?1:min(count-1,seed%3===0?2:3)
    if(j===1)oriel(B,f,x,y-.214,h+.419,min(tile*.508,1.273),col,stories,rise)
    if(j<=stories)continue
   }
   if(escape&&abs(q-railAxis)<3)continue
   const hide=s.porchW&&j<max(1,s.stack)&&abs(x-s.porchX)<s.porchW*.5
   if(hide)continue
   if(screened&&j<4&&gutter>.946&&!orchard&&!([79964,79966,80236].includes(id))){
    const sw=min(.481,gutter*.472-.18)
    if(sw>.264)shutters(f,x,y,w,h,sw,shuttersPaint)
   }
   if(flowers&&j<2&&w<1.51&&(j===0||(!hill&&seed%4===1))&&y+a.base-s.datum>.19&&(!orchard||i===1))
    box(B,f,x,y-.02,w+.154,seed+i,seed%5?black:0x93593d)
   else if(!j&&historic&&pick%7===2)ironGrate(f,x,y,w,h)
   else if(j>0&&!s.porchW&&!orchard&&!cross&&(seed+41*i+13*j)%19===2&&w>.764)
    cooling(f,x,y+.033,min(.769,w-.099),seed%2?0xbdb8a6:0x908d89)
  }
 }
}
