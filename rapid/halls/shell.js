import {edge,H,end,balcony,overlooks,sides,steel,ink,graphite,hazard,cream,red} from './room.js'

const {min,max,abs,cos,PI}=Math
const sill=3.15,lintel=3.786
// Both directions have an independent opening. The sloping lintels
// overlap the bevel of the bore. This also masks the vertical partition
// where the two decks emerge at different heights at Porter and Harvard.
function portal(k,s,sign){
 const {B,point,cross,from,to,section}=k,t=s*end
 const r=min(1.984,-from-.054)
 const pt=(x,y)=>point(t,x,y)
 const hood=(l,y,u,Y,c,power=1)=>B.poly([pt(l,y),pt(u,y),pt(u,Y),pt(l,Y)],c,4,
  [l/2.4,y/2.4,u/2.4,y/2.4,u/2.4,Y/2.4,l/2.4,Y/2.4],power)
 for(const [l,u] of [[from,-r],[r,to]])hood(l,-.27,u,4.176,0x766d62,[.32,.32,.91,.91])
 for(const j of sides){
  const a=pt(j*r,4.176),b=pt(j*1.439,4.699),c=pt(j*r,4.699)
  B.poly([a,b,c],0x80786c,4)
 }
 // Fill the whole roof profile, right down to its springing at the wall.
 for(let i=1;i<section.length;i++){
  const [l,y]=section[i-1],[u,Y]=section[i]
  const points=[l,...[-r,r].filter(x=>l<x&&x<u),u]
  const ceiling=x=>y+(Y-y)*(x-l)/(u-l)
  for(let n=1;n<points.length;n++){
   const a=points[n-1],b=points[n],h=abs((a+b)*.5)<r?4.699:4.176
   B.poly([pt(a,h),pt(b,h),pt(b,ceiling(b)),pt(a,ceiling(a))],0x887f73,4,
    [a/2.4,h/2.4,b/2.4,h/2.4,b/2.4,ceiling(b)/2.4,a/2.4,ceiling(a)/2.4],[.83,.83,.38,.38])
  }
 }
 const head=cross(t-.023*s,0,-s)
 head.block(0,4.666,.071,3.169,.167,.146,graphite,6)
 for(const x of [-1.27,1.27])head.panel(x,4.693,.151,.445,.059,0xffc887,16)
 // The yellow-and-black stripes sit beside the hole, outside the train.
 for(const j of sides){
  if((j<0?-from:to)-r<.256)continue
  const x=(r+.15)*j*k.hand*s
  head.block(x,1.232,.044,.217,2.626,.101,ink)
  for(let i=0;i<7;i++){
   const y=1.29+i*.356
   B.poly([head.p(x-.106,y,.101),head.p(x+.106,y+.117,.101),
    head.p(x+.106,y+.271,.101),head.p(x-.106,y+.154,.101)],hazard)
  }
 }
 const x=(r+to)*.5
 const f=cross(t-.023*s,x,-s)
 f.block(0,H,.026,1.171,2.296,.086,ink)
 f.panel(0,H+.056,.076,1.038,2.115,0x636e71,6)
 f.block(.394,H+.957,.101,.062,.281,.076,steel)
 sign.danger(f,0,H+1.361,.093,.877)
 f.block(0,H+2.394,.185,.984,.121,.344,graphite)
 f.panel(0,H+2.409,.363,.781,.067,cream,16)
}

export function platform(k,sign){
 const {wall,slab,segments,island,face,cross,id,hand}=k
 const brick=id==='davis'||id==='andrw',warm=id==='alfcl'||id==='portr'||id==='sstat'
 segments((t,T)=>{
  const to=k.split&&!k.lower&&overlooks((t+T)/2)?balcony:k.to
  // Shadowed undercut with a cantilevered coping. Tactile paving,
  // charcoal border and floor meet edge to edge, including on curves.
  wall(t,T,edge+.212,-.27,H-.264,0x56534b,4,[.27,.27,.73,.73])
  slab(t,T,edge,edge+.212,H-.264,0x5c5148)
  wall(t,T,edge,H-.264,H-.049,0xb9ad98,4,[.67,.67,1,1])
  wall(t,T,edge,H-.049,H,0xf5d169)
  slab(t,T,edge,edge+.611,H,hazard,3)
  slab(t,T,edge+.611,edge+.79,H,0x303232)
  slab(t,T,edge+.79,edge+.838,H,cream)
  const a=edge+.838,b=min(to-.549,edge+1.543)
  const tag=brick?2:5,scale=brick?.724:warm?1.49:1.09
  const glow=t=>.94+.133*cos((t-3)*PI/5.95)
  const p=glow(t),q=glow(T)
  slab(t,T,a,b,H,k.floor,tag,[p,q,q*1.18,p*1.18],scale)
  slab(t,T,b,to-.48,H,k.floor,tag,[p*1.18,q*1.18,q*.892,p*.892],scale)
  slab(t,T,to-.48,to,H,k.floor,tag,[p*.892,q*.892,island?.89:.406,island?.89:.406],scale)
 })
 for(let i=-6;i<=6;i++){
  const f=face(i*10.5875,edge),p=(x,z)=>f.p(x,H+.009,-z)
  sign.gap.face([p(-.593,.617),p(.593,.617),p(.593,.78),p(-.593,.78)])
 }
 for(const s of sides){
  const x=(edge+k.to)*.5,f=cross(s*end,x,-s),w=k.to-edge
  f.panel(0,-.27,0,w,H+.27,graphite)
  // Continuous rail across the platform end, with a hinged access gate.
  const fence=cross(s*(end-.69),x,-s),span=w-.539
  for(let i=0;i<=4;i++){
   const a=span*(i/4-.5)
   fence.block(a,H,0,.061,1.177,.064,steel,6)
  }
  for(const h of [.116,.59,1.15])fence.block(0,H+h,0,span,.054,.061,steel)
  fence.block(-hand*s*(w*.5-.841),H+.424,.048,.977,.52,.064,ink)
  sign.danger(fence,-hand*s*(w*.5-.841),H+.447,.088,.936)
 }
}

function sidewall(k,t,T,x,normal,rail){
 const {wall,id,base,tile,roof,vault}=k
 const brown=id==='alfcl'||id==='davis',cement=id==='portr'||id==='davis',mosaic=id==='andrw'||id==='brdwy'
 const tag=brown?2:cement?4:mosaic?5:1
 const top=vault(x),scale=mosaic?3.76:1
 const foot=rail?-.27:H
 const heel=rail?.623:H+.18
 const stripe=normal*.031
 wall(t,T,x,foot,heel,rail?0x534b44:graphite,4,[.37,.37,.92,.92])
 wall(t,T,x,heel,1.764,base,brown?2:tag,[.82,.82,1,1],scale)
 wall(t,T,x,1.764,sill,tile,tag,1.08,scale)
 wall(t,T,x,sill,lintel,tile,tag,.81,scale)
 wall(t,T,x,lintel,top,cement||brown?tile:roof,cement||brown?tag:4,[.94,.94,.474,.474])
 if(!cement){
  wall(t,T,x+stripe,1.733,1.791,id==='cntsq'?0x3c6c62:steel,6)
  wall(t,T,x+stripe,sill,lintel,red,0,1.26)
  wall(t,T,x+stripe,lintel,lintel+.133,cream)
 }
 if(rail){
  for(const [y,h,c] of [[.687,.164,ink],[.921,.066,graphite],[1.059,.062,0x624a34]]){
   wall(t,T,x+normal*.122,y,y+h,c,6)
  }
 }
}

export function chamber(k,sign){
 const {segments,section,slab,from,to,wall,otherWall,island,id,strip,kind}=k
 segments((t,T)=>{
  const well=k.split&&overlooks((t+T)*.5)
  slab(t,T,from,well&&!k.lower?balcony:to,-.209,0x393636,4,.736)
  if(!island&&(!well||k.lower))sidewall(k,t,T,to,-1,false)
  if(otherWall)sidewall(k,t,T,from,1,true)
  // The newer extensions of these stations are open between the tracks.
  const middle=(t+T)*.5
  if(id==='sstat'&&middle> -53&&middle<46){
   wall(t,T,from+.079,-.26,k.height,0x212324,4,.77)
   for(const y of [1.005,1.23,3.766])wall(t,T,from+.12,y,y+.124,0x444342,6)
  }else if(id==='dwnxg'||id==='cntsq'&&middle> -33||id==='andrw'&&abs(middle)<52){
   wall(t,T,from+.074,-.26,.714,0x474747,4)
   slab(t,T,from,from+.077,.714,steel,6)
  }
  if(!well||!k.lower)for(let i=1;i<section.length;i++){
   const [x,y]=section[i-1],[X,Y]=section[i]
   const gradient=(h)=>.76+.49*(h-k.spring)/Math.max(.1,k.height-k.spring)
   strip(t,T,x,y,X,Y,k.roof,4,[gradient(y),gradient(y),gradient(Y),gradient(Y)])
  }
  if(id==='alfcl'){
   // Ribbed red runners mark both platform edges.
   slab(t,T,edge-.286,edge+1.098,5.834,0xdb3029,9,1.45)
   wall(t,T,edge-.286,5.834,6.06,red)
   wall(t,T,edge+1.098,5.834,6.06,red)
  }
  if(kind!=='porter'){
   const x=island?from+.45:to-.421
   const y=k.vault(x)-.489
   for(const [dx,h,w,c] of [[0,0,.23,graphite],[.182,.049,.09,steel],[-.147,.079,.115,0x99623b]]){
    slab(t,T,x+dx-w*.5,x+dx+w*.5,y+h,c,6)
    wall(t,T,x+dx-w*.5,y+h,y+h+w,c,6)
    wall(t,T,x+dx+w*.5,y+h,y+h+w,c,6)
   }
  }
 })
 for(const s of sides)portal(k,s,sign)
}
