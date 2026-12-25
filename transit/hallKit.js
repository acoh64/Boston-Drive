import {hallHalf,hallTrack} from './central.js'
import {chamber,sideKit,sides} from './subwayTrack.js'

// Warm and cool stations in travel order. The two tile courses and the
// material of the posts are drawn separately, including on curves.
const palette={
 north:[0xb1aaa2,0xd6d0bf,0xbfc7c3,0x838180,0xb1a99e],
 haecl:[0xede5d7,0x8f4f36,0x8c4d36,0x887066,0xd0cabb],
 gover:[0xeeeae1,0xe4e3dc,0xe6e1d7,0x888478,0xb8baba],
 pktrm:[0xd7d3c9,0x797d79,0xacaca6,0x6e716f,0x575456],
 boyls:[0xdfd4b8,0x47635e,0x365e55,0x88745f,0x6a6861],
 armnl:[0xd7e2d2,0x157572,0x2c736e,0x85776d,0x7a8383],
 coecl:[0xf2e9d5,0x69847a,0x327866,0x8e7b73,0x676661],
 hymnl:[0xa76853,0x864e3c,0x2e685f,0x947669,0x5a5550],
 kencl:[0xeee9d7,0x819185,0x21716a,0x64605c,0x9d9989],
 prmnl:[0xdedad0,0xaf774c,0x91432a,0xa98771,0x675e51],
 symcl:[0xdfd8c6,0x6b8d75,0x52745c,0x837162,0x706c66]
}
export const sole=.329
export const green=0x008652,iron=0x353b3c,silver=0x9c9c94,white=0xf2efdf,bulb=0xfff8e0
export function kit(B,path,stop,s){
 const [id,name,m,shape]=stop
 const [tile,dado,post,floor,roof]=palette[id]
 const span=hallHalf(id),width=chamber[shape]
 const island=shape==='island',four=shape==='four',split=shape==='split'
 const museum=shape==='heritage',orange=split&&s>0
 const track=hallTrack(shape,false)
 const edge=island?3.33:3.56,back=island?0:four||museum?8.621:orange?9.222:width
 const a=id==='coecl'?m-27*s:m
 const half=id==='coecl'?45:span
 const k=sideKit(B,path,s)
 function cross(d,l,side){
  const p=path.sample(d,s*l,3.1)
  return B.frame(p.x,p.z,side*p.dz,-side*p.dx,path.level(d,s))
 }
 const face=(d,l,dir=-s)=>k.frame(d,l*s,dir)
 const centre=island?.772:four||museum?6.121:split&&!orange?8.85:6.672
 return {...k,id,name,m,a,s,shape,tile,dado,post,floor,roof,span,width,island,four,
  split,museum,orange,track,edge,back,half,cross,face,centre}
}

function platform(k,d,D){
 const {s,top,wall,edge,back,floor,island,orange,four}=k
 if(d<k.a-k.half-.01||D>k.a+k.half+.01)return
 const deck=(l,r,y,c,t=0,b=1)=>top(d,D,s*l,s*r,s*l,s*r,y,c,t,b)
 deck(edge,back,sole,floor,5)
 // The platform curb, the white safety stripe and the yellow row of
 // blister tiles wrap all the way around four-track island platforms.
 function lip(x,sgn){
  wall(d,D,s*x,s*x,-.236,sole,0x9e9685,4,[.112,.112,.91,.91])
  deck(x,x+.433*sgn,sole+.007,0xffc629,3)
  deck(x+.433*sgn,x+.56*sgn,sole+.007,0x36393a)
  deck(x+.56*sgn,x+.609*sgn,sole+.007,white)
 }
 lip(edge,island?-1:1)
 if(four||orange)lip(back,-1)
 else if(!island)deck(back-.48,back,sole+.004,floor,5,.515)
}

export function shell(k){
 const {wall,top,beam,pair,s,span,width,track,edge,back,id,roof,tile,dado}=k
 const blockout=k.island||k.museum||k.four||k.orange
 const topTile=id==='hymnl'?2:k.split?4:1
 const lowTile=id==='hymnl'||id==='haecl'?2:1
 const masonry=id==='boyls'||id==='coecl'||id==='armnl'
 const parts=Math.ceil(span*2/2.86)
 const marks=[k.a-k.half,k.a+k.half]
 for(let i=0;i<=parts;i++)marks.push(k.m-span+2*span*i/parts)
 marks.sort((a,b)=>a-b)
 for(let i=1;i<marks.length;i++){
  const d=marks[i-1],D=marks[i]
  if(D-d<.001)continue
  function flat(l,r,y,c,t){top(d,D,s*l,s*r,s*l,s*r,y,c,t)}
  function side(l,y,Y,c,t,b){wall(d,D,s*l,s*l,y,Y,c,t,b)}
  function pipe(l,y,h,w,c,t){beam(d,D,s*l,s*l,y,h,w,c,t)}
  flat(0,width,-.214,0x55524d,4)
  flat(0,width,6.006,roof,4)
  pair(d,D,s*track,s*track)
  if(k.museum||k.four||k.orange){
   const out=s*(k.orange?10.83:10.118)
   pair(d,D,out,out,!k.four)
  }
  platform(k,d,D)
  if(k.split){
   side(.018,-.29,6.018,0xbeb5a9,4)
   side(.028,1.722,2.159,green,1)
  }
  side(width,-.272,1.331,dado,lowTile,[.43,.43,.965,.965])
  side(width,1.331,4.718,tile,topTile)
  side(width,4.718,6.036,roof,4,[1,1,.52,.52])
  pipe(width-.043,.285,.231,.093,iron,6)
  pipe(width-.027,1.313,.054,.073,masonry?green:silver)
  if(masonry)pipe(width-.037,1.408,.039,.069,dado)
  pipe(width-.071,3.077,.683,.144,k.orange?0xe17026:green)
  pipe(width-.059,3.728,.068,.168,white)
  if(id==='haecl'){
   side(.113,.296,1.225,dado,2)
   side(.113,1.225,4.754,tile,1)
   side(.139,2.882,3.584,green,1)
   side(.113,4.754,6.019,0x666358,4)
  }
  // Poles and overhead contact wires are independent of ceiling depth.
  for(const [l,y,h,w,c] of [[edge,5.279,.586,.242,roof],[k.centre,5.054,.782,.467,k.post],
   [width-.461,4.683,.253,.262,silver],[width-.779,4.724,.251,.292,iron],[width-1.223,4.808,.106,.156,k.post],
   [width-1.57,5.267,.601,.154,iron],[width-1.796,5.259,.141,.154,iron]]){
   pipe(l,y,h,w,c)
  }
  if(!blockout){
   pipe(width-1.319,4.109,.207,.627,0x95948b)
   flat(width-1.544,width-1.163,4.096,bulb,16)
  }
  if(id==='gover'){
   flat(0,.434,5.947,0xa2cbd6,16)
   for(const l of [1.424,2.079])pipe(l,4.771,.121,.162,0xf5ffff,16)
  }
  if(blockout){
   pipe(width-.328,.067,.33,.599,0x726657)
   for(const h of [.73,.91,1.07])pipe(width-.147,h,.102,.139,iron)
  }
  if(k.four)pipe(back,5.284,.583,.233,silver)
 }
 for(const j of sides){
  const f=k.cross(k.a+j*k.half,0,-j)
  // End caps follow the platform edge even where the Copley platforms
  // are staggered. No slab across the running tracks.
  f.panel(s*j*(edge+back)*.5,-.212,0,Math.abs(back-edge),.54,0x766c60,4)
  if(k.orange||k.museum){
   const l=k.orange?10.83:10.118
   f.block(s*j*l,-.227,0,4.88,5.631,.459,0x282929)
   f.block(s*j*l,.531,.216,2.109,.24,.56,0xb05538)
  }
 }
}
