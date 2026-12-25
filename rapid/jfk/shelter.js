import {jade,patina,iron,red,steel,light,brick,sides,flight} from './islands.js'
import {bounds} from '../../roads.js'

const {ceil,hypot}=Math

export function solid(g,f,w,d,height=3){
 const p=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>{
  const [x,,z]=f.p(u*w*.5,0,v*d*.5)
  return [x,z]
 })
 g.solids.add({p,...bounds(p),height},3.6)
}

// A flight, ramp or footbridge between surveyed landings. Y belongs to
// the walking surface at each end. Roof panels and guards follow its slope.
export function walk(B,G,art,a,b,width,style='rail',stairs=false){
 const [x,y,z]=a,[X,Y,Z]=b,L=hypot(X-x,Z-z),rise=Y-y
 const f=B.frame(x,z,(X-x)/L,(Z-z)/L,y),p=(t,h,l)=>f.p(t,h+rise*t/L,l)
 const half=width*.5,roof=style!=='rail',glass=style==='glass',compact=style==='low'
 const count=ceil(L/(glass?2.67:3.221)),eave=compact?2.481:2.982
 const quad=(h,H,l,r,col,t=0,d=0,D=L)=>B.poly([p(d,h,l),p(d,H,r),p(D,H,r),p(D,h,l)],col,t,
  [0,0,hypot(r-l,H-h)*.47,0,hypot(r-l,H-h)*.47,(D-d)*.47,0,(D-d)*.47])
 if(stairs){
  flight(B,f,L,rise,width,ceil(rise/.173))
 }else{
  quad(0,0,-half,half,0xb7b0a0,4)
  quad(-.277,-.277,-half,half,0x7f796c,4)
  for(const s of sides){
   const l=half*s,u=l-s*.166
   quad(-.287,.191,l,l,patina,6)
   quad(-.493,-.279,u,u,iron)
   quad(-.494,-.494,u-s*.169,l,jade)
   for(const h of [.924,1.292])quad(h,h+.068,l,l,steel)
   quad(.171,.225,l,l,iron)
   for(let i=0;i<count;i++){
    const d=i*L/count,D=(i+1)*L/count
    if(glass)quad(.152,.892,l,l,0x9ba8a3,6,d,D)
    else art.bars.face([p(d,.225,l),p(D,.225,l),p(D,1.289,l),p(d,1.289,l)])
    if(!roof)f.block(d,d*rise/L,l,.077,1.328,.085,jade)
   }
  }
 }
 if(!roof)return
 const apex=eave+(compact?.153:.452)
 for(const s of sides){
  const l=half*s,v=l+s*.153
  quad(apex+.126,eave+.129,0,v,0x80988f,6)
  quad(apex,eave,0,v,light,4)
  quad(eave-.215,eave+.133,v,v,jade,6)
  quad(eave-.214,eave-.155,v+s*.006,v+s*.006,red)
  quad(eave-.23,eave-.23,v,l-s*.141,iron)
  for(let i=0;i<=count;i++){
   const d=i*L/count,D=(i+1)*L/count
   f.block(d,.14+rise*d/L,l,.091,eave-.147,.119,jade)
   if(i===count)continue
   if(glass||stairs)G.poly([p(d,.885,l),p(D,.885,l),p(D,eave-.182,l),p(d,eave-.182,l)],0x8fb3bd)
   if(!glass&&i%3===0)f.beam([d,rise*d/L+2.014,l],[d,rise*d/L+eave,-s*.18],.065,patina,4)
   quad(eave-.17,eave-.17,.311*s,.49*s,0xfff2cd,16,d+.212,D-.212)
  }
 }
 for(const d of [0,L]){
  B.poly([p(d,eave,-half-.15),p(d,eave,half+.15),p(d,apex+.142,0)],patina)
  f.block(d,d*rise/L+eave-.231,0,.129,.25,width+.292,patina)
 }
}

// Brick piers have a flared concrete shoe and a bearing below the girder.
export function pier(B,g,x,z,y,w=.581,collision=true){
 const h=g.height(x,z)-.244,f=B.frame(x,z,.9949,-.1009,h)
 const n=y-h
 if(n<.61)return
 f.block(0,0,0,w+.234,.674,w+.212,0x897e70,4)
 f.block(0,.61,0,w,n-.94,w,brick,2)
 f.block(0,n-.452,0,w+.161,.291,w+.164,patina)
 f.block(0,n-.166,0,w+.234,.171,w+.205,iron)
 if(collision)g.addPost(x,z,w*.63)
}
export function roundel(B,art,x,y,z,dx,dz,r){
 for(const s of sides)art.t(B.frame(x,z,dx*s,dz*s,y),0,0,.063,2*r,2*r)
}
export function threshold(B,art,f,w){
 f.block(0,2.737,.028,w+.057,.762,.198,iron)
 f.block(0,2.622,.182,w+.247,.126,.573,patina)
 f.block(0,2.611,.238,w-.352,.052,.162,0xfffacf,16)
 art.door(f,0,2.772,.135,w-.076,.686)
 for(const s of sides)f.block(s*(w*.5-.129),-.186,0,.261,3.166,.245,jade,6)
}
