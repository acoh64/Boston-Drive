import {balcony,end,H,sides,overlooks,steel,ink,graphite,cream,red} from './room.js'

const {min,max}=Math
// At both deep stations the upper deck stops short in the gallery
// bays. The two paths have opposite local normals at Porter and the
// same normal at Harvard. Convert only via signed distance to the axis.
export function galleries(a,b,sign){
 const top=a.lower?b:a,lower=a.lower?a:b
 const porter=top.kind==='porter'
 const rise=top.point(0,0,0)[1]-lower.point(0,0,0)[1]
 const outer=porter?lower.from:lower.to,inside=porter?lower.to:lower.from
 const far=(lower.line(outer)-top.line(0))*top.hand
 const y=top.vault(top.to),trim=porter?0xbeb9a8:0xeddfc5
 top.segments((t,T)=>{
  if(!overlooks((t+T)*.5))return
  lower.wall(t,T,outer,lower.vault(outer),rise+y,trim,porter?4:1,[1,1,.59,.59])
  lower.wall(t,T,inside,lower.vault(inside),rise-.209,graphite,4)
  // Keep the lower fittings supported through both open bays.
  for(const x of [2.254,4.037,...(porter?[lower.to-1.876]:[])]){
   lower.slab(t,T,x-.069,x+.069,5.602,graphite,6)
   for(const j of sides)lower.wall(t,T,x+.069*j,5.602,5.712,graphite,6)
  }
  // Soffit, deck beam and toe board. The handrail is open beneath it.
  top.slab(t,T,top.to,far,y,top.roof,4,.913)
  top.wall(t,T,balcony,-.209,H,trim,4,[.53,.53,1,1])
  top.wall(t,T,balcony+.041,.347,.584,red)
  top.wall(t,T,balcony+.042,.587,.65,cream)
  top.wall(t,T,balcony-.068,H,H+.157,graphite,6)
  const x=balcony-.138
  for(const h of [H+.181,H+.679,H+1.139]){
   top.wall(t,T,x-.029,h,h+.054,steel,6)
   top.wall(t,T,x+.029,h,h+.054,steel,6)
   top.slab(t,T,x-.029,x+.029,h+.054,steel,6)
  }
  top.slab(t,T,top.to+.207,top.to+.602,y-.156,porter?0xc9e1ff:0xffe4b3,16)
 })
 for(const s of sides){
  for(const t of [s*end*.25,s*end*.5]){
   // Cap both end sections through the exact facets of the lower roof.
   for(let j=1;j<lower.section.length;j++){
    const [x,y]=lower.section[j-1],[z,Y]=lower.section[j]
    const p=(a,h)=>lower.point(t,a,h)
    lower.B.poly([p(x,y),p(z,Y),p(z,rise-.209),p(x,rise-.209)],trim,4,null,[.631,.631,1,1])
   }
   const g=top.cross(t,(balcony+top.to)*.5,s)
   g.panel(0,-.209,0,top.to-balcony,H+.209,trim,4)
   top.cross(t,(top.to+far)*.5,s).panel(0,-.209,0,far-top.to,y+.209,trim,1)
  }
  for(let i=0;i<=60;i++){
   const t=s*end*(.25+i/240),g=top.face(t,balcony-.138)
   g.block(0,H,0,i%10?.032:.077,1.164,.049,graphite,6)
   if(i%10)continue
   const f=top.face(t,(far+top.to)*.5)
   f.block(0,y-.149,0,.182,.154,far-top.to,steel,6)
   const r=top.face(t,far-.078)
   r.block(0,-rise+lower.vault(outer),0,.189,rise+y-lower.vault(outer),.149,porter?graphite:red)
  }
  const t=s*end*.375,p=top.face(t,far-.173)
  p.block(0,.473,0,4.421,.802,.145,graphite,6)
  sign.stripe(p,0,.51,.083,4.317,.716)
  // A visitor on the lower train can see the concourse edge above.
  const f=top.face(t,balcony+.134,1)
  f.block(0,.158,0,3.892,.714,.099,ink)
  sign.direction[top.dir](f,0,.192,.061,3.765,.639)
 }
}

// The two middle vaults at Park Street give way to a low, flat cross-
// passage under the Green Line. Cap each facet at the change in profile.
export function parkCeiling(k){
 const {section,B,from,to}=k
 const y=5.337
 for(const s of sides){
  const a=s<0?-end:5*end/12,b=s<0?-7*end/12:end,t=s<0?b:a
  k.segments((d,D)=>{
   if(d>=a-.001&&D<=b+.001)k.slab(d,D,from,to,y,k.roof,4)
  })
  for(let j=1;j<section.length;j++){
   const [x,h]=section[j-1],[X,H]=section[j]
   if(max(h,H)<=y)continue
   const mid=min(h,H)<y?x+(X-x)*(y-h)/(H-h):0
   const p=(a,b)=>k.point(t,a,b)
   const verts=[p(h>y?x:mid,y),p(H>y?X:mid,y)]
   if(H>y)verts.push(p(X,H))
   if(h>y)verts.push(p(x,h))
   B.poly(verts,0xa79788,4)
  }
  for(let i=0;i<8;i++){
   const d=a+(i+.5)*(b-a)/8,f=k.face(d,(from+to)*.5)
   f.block(0,y-.133,0,.246,.134,to-from,0x8a8279)
  }
 }
}
