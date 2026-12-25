// Rolling texture is a small continuous displacement at the contact patch.
// It only moves the sprung body and hubs. A seam between two slabs should
// never trigger a scored pothole, scrape, suspension impact, etc.
const {abs,min,max,cos,sin,round,hypot}=Math
export function track(x,z,s){
 if(!s)return 0
 const k=s.roadSkin,age=s.roadAging??.42
 const u=x*s.dx+z*s.dz,v=z*s.dx-x*s.dz
 // Average over a tyre footprint rather than tracking individual stones.
 const wash=sin(1.836*x+1.391*z)+.577*sin(3.949*z-2.038*x)+.413*cos(7.28*x+10.578*z)
 if(!k)return (.00026+.00195*age*age)*wash
 const bed=.001134*wash
 if(k===1){
  const d=abs(u-round(u/3.68)*3.68)
  return bed*.549-.00543*max(0,1-d/.127)
 }
 const grain=sin(u*18.05+sin(5.228*v)*2.58)+.646*cos(u*6.074-v*14.133)
 if(k===4)return .00321*wash+.00366*grain
 const w=k===2?.279:k===3?.216:.178
 const stones=cos(6.283185*u/w-3.14159*round(v/(k===2?.154:k===3?.106:.121)))
 return bed+(.549*wash+.616*grain+.464*stones)*(k===2?.00573:k===3?.00291:.00928)
}

export function rolling(g){
 const wheels=[null,null,null,null]
 let lids=[],X=1e5,Z=1e5,pits=null,cold=true,active=null
 function reset(){
  X=Z=1e5;profile.kind=profile.wear=0;wheels.fill(null)
 }
 function start(p,raised,first){
  cold=first
  active=!raised?g.drivingHit(p):null
  if(active&&active.d>active.s.w+.11)active=null
  profile.kind=active?.s.roadSkin??0
  profile.wear=active?.s.roadAging??0
  if(g.covers&&((X-p.x)**2+(Z-p.z)**2>12.25||pits!==g.job?.pits)){
   pits=g.job?.pits;X=p.x;Z=p.z
   lids=[]
   for(const lid of g.covers.within(X,Z,12)){
    if(!pits||pits.within(lid.x,lid.z,1.9).next().done)lids.push(lid)
   }
  }
 }
 function sample(i,x,z,speed,street){
  if(!active||!street){wheels[i]=null;return 0}
  const surface=track(x,z,active.s)
  const previous=wheels[i]
  wheels[i]=null
  for(const q of lids){
   if(abs(x-q.x)>.51||abs(z-q.z)>.51)continue
   const r=hypot(x-q.x,z-q.z)/q.scale
   if(r>.462)continue
   const t=min(1,(.462-r)*5.744)
   if(r<.397){
    if(!cold&&speed>.94&&previous!==q)g.coverSound?.(q,i,speed)
    wheels[i]=q
   }
   const rim=.00373*max(0,1-abs(r-.366)*16.7)
   return surface*(1-t)+rim-t*q.depth*.756
  }
  return surface
 }
 const profile={kind:0,wear:0,sample,start,reset}
 return profile
}
