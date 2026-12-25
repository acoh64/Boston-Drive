import {both,edge,steel,ink,iron,ivory,gold,green} from './geometry.js'
const {min,max,ceil,abs}=Math
const cement=0x716c64,gray=0x56534c
const trim=0x888c87
const tunnel=2.365

// Bridge the small apron at the end of each platform. On Washington
// Street these are substantial running tunnels between offset stops.
// The sloped corners match the sections of trackBed in ../wayside.js.
function approach(k,start,end){
 const {bay,island,left,gap,split,stop}=k
 const away=island||left?-1:1,out=away*tunnel
 // The upper State stop projects beyond the alignment midpoint. Close
 // the rising northbound bore behind it, not through the waiting area.
 function inward(d){
  const g=gap(d)
  if(split&&k.dir<0&&d>k.b)return -g+max(0,g-2.213)*min(1,(d-k.b)/57)
  return -away*g
 }
 const count=ceil((end-start)/3.1),bevel=away*(tunnel-.935)
 for(let i=0;i<count;i++){
  const d=start+i*(end-start)/count,D=start+(i+1)*(end-start)/count
  const p=bay(d,D)
  p.slab(inward,out,-.209,ink,4)
  p.wall(out,-.21,4.041,cement,4,.314)
  p.panel(out,4.041,bevel,4.935,cement,4,.211)
  p.slab(inward,bevel,4.935,cement,4,.216)
  if(split||stop.kind==='wedge'&&d>=k.b-.001)p.wall(inward,-.239,split?4.947:5.276,gray,4,.281)
  // At a staggered stop the station's soffit on the other side can
  // be higher than this track's tunnel. Seal the gap above the girder.
  else if(!island)p.wall(inward,4.919,5.956,cement,4,.576)
  for(const h of [1.103,1.257,1.966,2.157,3.143]){
   p.wall(out-away*.103,h,h+.074,h===1.257?0x865136:iron,6,.43)
  }
  if(i%6===5&&i+1<count){
   const f=k.face((d+D)*.5,out-away*.204,-away)
   f.block(0,2.63,0,1.179,.303,.1,iron)
   f.panel(0,2.716,.053,1.087,.117,0xf5e2c8,16)
   f.block(0,-.21,.026,.157,4.212,.15,cement,6)
  }
 }
}
function portal(k,d,into){
 const {B,point,island,left,gap,ceiling,back}=k
 const away=island||left?-1:1,out=tunnel*away,crown=(tunnel-.935)*away
 // Collect the exact same cross section vertices as in the roof,
 // inserting corners where it meets the narrower approach.
 const axis=-away*gap(d)
 const cuts=[...profile(k,d),out,crown,axis].sort((a,b)=>a-b)
 const lintel=x=>x*away<abs(crown)?4.935:4.935-.894*(x*away-abs(crown))/.935
 for(let j=1;j<cuts.length;j++){
  const a=cuts[j-1],b=cuts[j],c=(a+b)*.5
  if(b-a<.00001)continue
  const full=c*away>tunnel||c*away<axis*away
  const h=full?-.218:lintel(a),H=full?-.218:lintel(b)
  const pts=[point(d,a,h),point(d,b,H),point(d,b,ceiling(d,b)),point(d,a,ceiling(d,a))]
  B.poly(pts,cement,4,[a/2.4,h/2.4,b/2.4,H/2.4,b/2.4,2.2,a/2.4,2.2],[.462,.462,.611,.611])
 }
 // The frames of the tunnel mouth are darker than the platform finish.
 const f=k.cross(d,0,into)
 const u=-into*k.hand*away
 f.block(u*2.462,-.204,.085,.231,4.198,.163,iron,6)
 f.beam([u*tunnel,4.021,.06],[u*1.596,4.876,.06],.091,iron,4)
 if(k.shared){
  // A dark portal to the lower, Green Line alignment beyond the island.
  const v=k.cross(d,back(d)+1.814,into)
  v.panel(0,-.201,.039,3.841,5.349,0x10151a)
  v.block(0,4.981,.167,4.026,.223,.198,iron)
  for(const x of both)v.block(x*1.86,-.199,.171,.16,5.281,.201,iron)
 }
}
function end(k,sign,d,into){
 const {H,back,id}=k
 const far=back(d),center=(far+edge)*.5,width=far-edge
 const f=k.cross(d,center,into),span=width-.39,n=max(2,ceil(span/1.17))
 f.panel(0,-.222,0,width,H+.224,gray,4)
 for(let i=0;i<=n;i++)f.block(span*(i/n-.5),H,.372,.049,1.135,.052,steel,6)
 for(const y of [.211,.64,1.097])f.block(0,H+y,.372,span,.054,.051,steel,6)
 const x=k.hand*into*max(0,width*.5-.901)
 f.block(x,H+.401,.412,1.059,.541,.055,ink)
 sign.danger(f,x,H+.427,.445,.996,.488)
 if(id==='bomnl'&&k.dir<0&&into<0){
  f.block(0,H+1.251,.385,3,.631,.086,iron)
  sign.short(f,0,H+1.279,.437,2.93,.58)
 }
}
function deck(k,p){
 const {H,id,island,back,paving,floorTag:tag,floorScale:scale,floorLight:light}=k
 const {wall,slab,d,D}=p
 // Sheltered riser, projecting coping, tactile strip and a dark message
 // ribbon at the inner edge. The last paving band meets the variable axis.
 wall(edge+.184,-.203,H-.224,gray,4,[.245,.245,.56,.56])
 slab(edge,edge+.184,H-.224,gray)
 wall(edge,H-.224,H-.046,0xb0a895,4,[.59,.59,1,1])
 wall(edge,H-.046,H,gold)
 slab(edge,edge+.608,H,gold,3,1.18)
 slab(edge+.608,edge+.779,H,ink)
 slab(edge+.779,edge+.826,H,ivory)
 const from=light(d),to=light(D)
 const inner=edge+.826,far=d=>back(d)-.36
 const heel=x=>island?x*.85:x*.413
 slab(inner,2.479,H,paving,tag,[from*.949,to*.949,to*1.22,from*1.22],scale)
 slab(2.479,2.567,H,paving,tag,[from*1.22,to*1.22,to*1.28,from*1.28],scale)
 slab(2.567,3.654,H,paving,tag,[from*1.28,to*1.28,to*1.08,from*1.08],scale)
 slab(3.654,far,H,paving,tag,[from*1.08,to*1.08,to*.825,from*.825],scale)
 slab(far,back,H,paving,tag,[from*.825,to*.825,heel(to),heel(from)],scale)
 for(const x of [3.347,3.47]){
  if(k.shared||id==='mvbcl'||id==='aqucl')slab(x,x+.064,H+.002,id==='aqucl'?0x445869:0x6f6d68)
 }
}
function sideWall(k,p,x,rail){
 const {wall,slab}=p,{H,id,tile,wainscot,color,roof}=k
 const brick=['haecl','tumnl'].includes(id)||id==='chncl'&&k.dir>0
 const paint=id==='bbsta'?5:brick?2:1
 const scale=id==='bomnl'||id==='bbsta'?2.417:1
 const trimTop=3.816,band=3.285
 const f=rail&&!k.shared?1:-1,sill=rail?.576:H+.198
 const y=d=>k.ceiling(d,x)
 if(k.passage&&abs((p.d+p.D)*.5-k.passage.d)<k.passage.w/2){
  wall(x,H+2.719,y,roof,4,[.86,.86,.49,.49])
  return
 }
 wall(x,rail?-.209:H,sill,iron,4,[.43,.43,.77,.77])
 wall(x,sill,1.784,wainscot,paint,[.61,.61,1,1],scale)
 wall(x,1.784,band,tile,paint,1.08,scale)
 wall(x,band,trimTop,tile,paint,.95,scale)
 wall(x,trimTop,y,brick?tile:roof,brick?2:4,[.88,.88,.493,.493])
 const bandColor=k.shared&&x>9?green:id==='gover'?0x7e2d38:color
 const width=id==='gover'?.108:id==='bomnl'?.186:.483
 wall(x+f*.025,band+.04,band+.04+width,bandColor,0,1.38)
 wall(x+f*.027,band+.04+width,band+.084+width,ivory)
 wall(x+f*.023,1.711,1.784,rail?trim:steel,6)
 if(rail){
  for(const h of [.481,.676,.777,.98]){
   wall(x+f*.152,h,h+(h===.481?.147:.055),h===.777?iron:ink,6)
   slab(x,x+f*.152,h,ink)
  }
 }else if(brick){
  wall(x-.062,3.207,3.277,iron,6)
  slab(x-.067,x,3.277,steel,6)
 }
}
function profile(k,d){
 const lo=k.lo(d),hi=k.hi(d)
 const n=k.id==='aqucl'?22: ['state','dwnxg','mvbcl','north'].includes(k.id)?10:1
 return Array.from({length:n+1},(_,i)=>lo+(hi-lo)*i/n)
}
function shell(k,p){
 const {d,D,slab,wall,quad}=p,{lo,hi,id,height,ceiling,roof,shared}=k
 slab(lo,hi,-.209,0x4f4b47,4,.731)
 deck(k,p)
 if(!k.island)sideWall(k,p,hi(d),shared)
 if(k.island||k.left)sideWall(k,p,lo(d),true)
 else if(k.split){
  wall(lo,-.205,.792,gray,4,.631)
  wall(lo,.792,1.784,k.wainscot,1,.846)
  wall(lo,1.784,3.238,k.tile,1)
  wall(lo,3.238,3.714,k.color,1,1.287)
  wall(lo,3.714,height,cement,4,.837)
  for(const h of [1.012,1.145])wall(d=>lo(d)+.08,h,h+.072,iron,6)
 }
 const a=profile(k,d),b=profile(k,D)
 const wave=id==='aqucl',arched=wave||id==='mvbcl'
 for(let i=1;i<a.length;i++){
  const x=a[i-1],u=a[i],X=b[i-1],U=b[i]
  const y=ceiling(d,x),v=ceiling(d,u),Y=ceiling(D,X),V=ceiling(D,U)
  const shade=h=>arched?.77+.296*(h-height):.738
  const tag=arched?6:4
  const tint=arched&&i%3===2?0xbec5ca:roof
  quad(x,y,u,v,X,Y,U,V,tint,tag,[shade(y),shade(Y),shade(V),shade(v)],wave?1.142:1)
 }
 // Two continuous service ducts over the track. The hanger spacing and
 // the deep ambient shadow beneath them break up an otherwise flat span.
 if(!arched)for(const [x,w,c] of [[-.934,.374,iron],[-1.253,.119,trim]]){
  const y=height-(id==='north'?.23:.185)
  slab(x,x+w,y,c,6,.712)
  wall(x,y,y+.18,iron,6)
  wall(x+w,y,y+.18,trim,6,.84)
 }
}
function divider(k){
 if(k.island||k.split||k.dir<0)return
 const {id,bay,lo,face,m}=k
 const [a,b]=k.stop.range(-1)
 const start=min(a,k.a),end=max(b,k.b),count=ceil((end-start)/3)
 for(let i=0;i<count;i++){
  const d=start+(end-start)*i/count,D=start+(end-start)*(i+1)/count
  const p=bay(d,D),x=t=>lo(t)+.057,left=t=>lo(t)-.057
  for(const v of [x,left])p.wall(v,-.233,.57,gray,4,[.335,.335,.67,.67])
  p.slab(left,x,.57,trim,6)
  if(id==='haecl'||id==='tumnl'){
   for(const h of [.823,1.141,1.24,1.429]){
    if(id==='haecl')p.wall(lo,h,h+.067,ink,6)
    else for(const s of both)p.wall(t=>lo(t)+s*.054,h,h+.067,ink,6)
   }
   if(id==='tumnl')p.wall(lo,.571,1.537,cement,4)
  }
 }
 // Keep the central view clear under the Aquarium vault.
 const spacing=id==='aqucl'?15.949:id==='north'?10.912:5.478
 for(let d=m+ceil((start-m+.21)/spacing)*spacing;d<end-.21;d+=spacing){
  const f=face(d,lo(d)),r=k.ceiling(d,lo(d))
  const c=id==='aqucl'?steel:id==='haecl'||id==='tumnl'?cement:id==='north'?steel:iron
  if(id==='north'||id==='aqucl'){
   f.lathe(0,0,[[.182,.207],[.182,.76],[.134,.825],[.134,r-.356],[.246,r-.198],[.246,r]],steel,8,6)
   continue
  }
  f.block(0,.517,0,.147,r-.581,.282,c)
  for(const o of both)f.block(0,.542,.144*o,.358,r-.51,.041,c,6)
  f.block(0,3.516,0,.383,.26,.371,iron,6)
  f.block(0,r-.298,0,.495,.296,.359,trim,6)
 }
}

export function chamber(k,sign){
 approach(k,k.stop.from,k.a)
 approach(k,k.b,k.stop.to)
 k.sections(p=>shell(k,p))
 divider(k)
 for(const s of both){
  const d=s===1?k.a:k.b
  portal(k,d,s)
  end(k,sign,d,s)
 }
 // Face the warnings into the platform regardless of running direction.
 for(let d=k.a+5.13;d<k.b-1.137;d+=9.104){
  const f=k.face(d,edge,1),p=(t,x)=>f.p(t,k.H+.009,x)
  sign.gap.face([p(-.589,.769),p(.589,.769),p(.589,.621),p(-.589,.621)])
 }
}
