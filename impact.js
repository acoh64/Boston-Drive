import {resolve,width,length} from './contacts/impulse.js'
import {boundary} from './contacts/boundary.js'
export {limitPlayerSpeed} from './contacts/impulse.js'
export {brakeLoose} from './contacts/loose.js'

const {sin,cos,abs,min,max,hypot}=Math

// Keep the same four separating axes for placement, missions and traffic.
// Cut both footprints with the contact plane. Projecting their full widths
// onto the tangent puts many angled impacts outside the actual bumpers.
export function contact(p,o){
 const x=p.x-o.x,z=p.z-o.z,w=width(p),l=length(p),W=width(o),L=length(o)
 // Twice the sum of the squared corner radii bounds their squared sum.
 // Keep distant traffic out of the trigonometry and clipping path.
 if(x*x+z*z>2*(l*l+w*w+L*L+W*W))return null
 return overlap(p,o,x,z,w,l,W,L)
}
function overlap(p,o,x,z,w,l,W,L){
 const a=cos(p.yaw),b=-sin(p.yaw),c=cos(o.yaw),d=-sin(o.yaw)
 const dot=abs(a*c+b*d),cross=abs(a*d-b*c)
 let nx,nz,depth=Infinity,offset,half,first
 function axis(X,Z,r,R,extent,primary){
  const h=x*X+z*Z,k=r+R-abs(h)
  if(k<=0)return false
  if(k<depth){
   const s=h<0?-1:1
   nx=X*s;nz=Z*s;depth=k;half=extent;first=primary
   offset=(max(-R,abs(h)-r)+min(R,abs(h)+r))*.5
  }
  return true
 }
 if(!axis(a,b,w,W*dot+L*cross,l,true)||!axis(b,-a,l,W*cross+L*dot,w,true)||
    !axis(c,d,w*dot+l*cross,W,L,false)||!axis(d,-c,w*cross+l*dot,L,W,false))return null
 // One rectangle is already face-on. Clip its tangent interval by
 // the other rectangle's two pairs of side planes.
 const along=x*nz-z*nx,base=first?along:0
 const u=first?0:along,v=first?offset:offset-x*nx-z*nz
 const X=first?c:a,Z=first?d:b,q=X*nx+Z*nz,k=X*nz-Z*nx
 let lo=base-half,hi=base+half
 if(abs(k)>1e-10){
  const t=u-v*q/k,r=(first?W:w)/abs(k)
  lo=max(lo,t-r);hi=min(hi,t+r)
 }
 if(abs(q)>1e-10){
  const t=u+v*k/q,r=(first?L:l)/abs(q)
  lo=max(lo,t-r);hi=min(hi,t+r)
 }
 const t=(lo+hi)*.5
 return {nx,nz,depth,x:o.x+offset*nx+t*nz,z:o.z+offset*nz-t*nx,span:max(0,(hi-lo)*.5)}
}

const probes=[0,1.36,-1.36]
function canMove(p,x,z,g,yaw=p.yaw){
 if(g?.inBounds&&!g.inBounds(x,z))return false
 if(g?.walkerOccupied?.(x,z,yaw,length(p),width(p)))return false
 if(!g?.collides)return true
 const s=sin(yaw),c=cos(yaw)
 if(!p.halfWidth||p.truck?.probes){
  for(const d of p.truck?.probes||probes){
   const X=x-d*s,Z=z-d*c
   if(!p.truck?.pass?.(X,Z)&&g.collides(X,Z,p.halfWidth))return false
  }
  return true
 }
 const d=length(p)-width(p),dx=d*s,dz=d*c,deck=p.deck||null
 return !(g.collides(x,z,width(p),deck)||g.collides(x+dx,z+dz,width(p),deck)||g.collides(x-dx,z-dz,width(p),deck))
}
function separate(p,o,g,h,share){
 const dx=h.nx*(h.depth+.001),dz=h.nz*(h.depth+.001)
 const first=t=>canMove(p,p.x+dx*t,p.z+dz*t,g)
 const second=t=>canMove(o,o.x-dx*(1-t),o.z-dz*(1-t),g)
 if(share===1){
  if(!first(1))return
 }else{
  const a=first(share),b=second(share)
  if(!a&&!b)return
  if(!a||!b){
   // A car pinned against a wall can still have a few centimetres left.
   // Give the other car the balance, provided both poses are safe.
   let lo=a?share:0,hi=a?1:share
   share=a?1:0
   if(!(a?first(1):second(0))){
    for(let i=0;i<7;i++){
     const t=(lo+hi)*.5
     if(first(t))lo=t
     else hi=t
    }
    if(!lo||!second(lo))return
    share=lo
   }
  }
 }
 p.x+=dx*share;p.z+=dz*share
 if(share<1){o.x-=dx*(1-share);o.z-=dz*(1-share)}
}

function notify(g,h,kind){
 if(h.speed>.2)g?.onImpact?.({x:h.x,z:h.z,speed:h.speed,kind,nx:h.nx,nz:h.nz,vx:h.vx,vz:h.vz})
}
export function hitVehicle(p,o,g,kind='car',fixed=false,chain=false){
 const h=contact(p,o)
 if(!h)return null
 resolve(p,fixed?null:o,h,chain)
 separate(p,o,g,h,fixed?1:o.mass/((p.mass||2.65)+o.mass))
 if(!chain)notify(g,h,kind)
 return h
}
export const hitStatic=(p,o,g,kind='prop')=>hitVehicle(p,o,g,kind,true)

// X,Z are the predicted centre. Preserve the clear part of the slide
// instead of dropping all tangent travel when a probe hits a wall.
function wall(p,g,x,z,X,Z,yaw,d,loose){
 const r=p.halfWidth??.91
 const ax=p.x-d*sin(p.yaw),az=p.z-d*cos(p.yaw)
 const {nx,nz,x:bx,z:bz,sliding}=boundary(p,g,ax,az,x,z,p.halfWidth,loose?p.deck||null:g.over)
 const h={x:ax-r*nx,z:az-r*nz,nx,nz}
 resolve(p,null,h,loose,true)
 if(!loose&&(!sliding||h.speed>.65)){
  h.x=bx-r*nx;h.z=bz-r*nz
  notify(g,h,'wall')
 }
 const dx=X-p.x,dz=Z-p.z
 // Project the probe, including rotation about the body centre. During a
 // scrape the tires can still steer the car parallel to the wall.
 let clear=.001+max(0,(bx-x)*nx+(bz-z)*nz)
 if(!canMove(p,X+nx*clear,Z+nz*clear,g,yaw)){
  // A chord may lie just inside a rounded post. Try sliding from the
  // last safe point. Never commit a pose that straddles an obstruction.
  clear=.001+max(0,(ax-x)*nx+(az-z)*nz)
  if(!canMove(p,X+nx*clear,Z+nz*clear,g,yaw))return false
 }
 const sx=dx+nx*clear,sz=dz+nz*clear
 p.x=X+nx*clear;p.z=Z+nz*clear;p.yaw=yaw
 const travel=-sx*sin(yaw)-sz*cos(yaw)
 if(loose){
  p.fx=-sin(yaw);p.fz=-cos(yaw)
  p.rollAt=(p.rollAt||0)+travel
 }else{
  p.dist=(p.dist||0)+hypot(sx,sz)
  p.wheel=(p.wheel||0)+travel/(p.truck?.radius||.36)
 }
 return h.speed<.65&&abs(dx*nz-dz*nx)>.001
}

export function wallResponse(p,g,x,z,X,Z,yaw=p.yaw,d){
 if(d===undefined){
  const t=(p.x-x)*sin(yaw)+(p.z-z)*cos(yaw)
  d=(p.truck?.probes||probes).reduce((a,b)=>abs(a-t)<abs(b-t)?a:b)
  X=x+d*sin(yaw);Z=z+d*cos(yaw)
 }
 return wall(p,g,x,z,X,Z,yaw,d,false)
}

// A detached car checks the same three probes and its own deck. Only
// contacts with scenery use the wall solver. Walker limits stay upstream.
export function looseWall(c,g,x,z,yaw,fx=-sin(yaw),fz=-cos(yaw)){
 const d=c.halfLength-c.halfWidth,r=c.halfWidth,deck=c.deck||null
 let t=0
 if(!g.collides(x,z,r,deck)){
  if(g.collides(x+d*fx,z+d*fz,r,deck))t=d
  else if(g.collides(x-d*fx,z-d*fz,r,deck))t=-d
  else return false
 }
 wall(c,g,x+t*fx,z+t*fz,x,z,yaw,t,true)
 return true
}
