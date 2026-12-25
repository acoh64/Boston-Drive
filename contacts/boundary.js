const {sin,cos,PI,hypot,abs}=Math
const step=PI/4,radius=.26
const ring=Array.from({length:8},(_,i)=>[radius*cos(i*step),radius*sin(i*step)])
const patches=new WeakMap()

// During a sustained slide the probe is still next to the last plane.
// Re-check both sides of that plane in two places. A post, a corner or a
// change of deck breaks the match. The final body clearance is independent.
function continuation(p,g,ax,az,x,z,r,deck){
 const q=patches.get(p)
 if(!q||q.g!==g||q.deck!==deck||q.r!==r||q.state!==p.dynamics)return
 if(abs((p.dist||0)-q.distance)>.52)return
 const {nx,nz}=q,dx=ax-q.x,dz=az-q.z
 if(dx*dx+dz*dz>.49**2||abs(dx*nx+dz*nz)>.007)return
 const depth=(q.x-x)*nx+(q.z-z)*nz
 if(abs(depth)>.008)return
 const X=x+depth*nx,Z=z+depth*nz
 for(let t=-.08;t<=.08;t+=.16){
  const u=X+t*nz,v=Z-t*nx
  if(g.collides(u+.001*nx,v+.001*nz,r,deck)||!g.collides(u-.001*nx,v-.001*nz,r,deck))return
 }
 q.x=X;q.z=Z;q.sliding=true;q.distance=p.dist||0
 return q
}

// Roads expose a binary query for posts, buildings, water and deck edges.
// Bracket the hit, then bisect the two ends of the open arc around it.
// A fixed ring by itself snaps shallow slides to the nearest sample angle.
export function boundary(p,g,ax,az,x,z,r,deck){
 const cached=continuation(p,g,ax,az,x,z,r,deck)
 if(cached)return cached
 const dx=ax-x,dz=az-z
 if(dx*dx+dz*dz>.0025){
  for(let i=0;i<3;i++){
   const X=(ax+x)*.5,Z=(az+z)*.5
   if(g.collides(X,Z,r,deck)){x=X;z=Z}
   else{ax=X;az=Z}
  }
 }
 let mask=0
 for(let i=0;i<8;i++){
  if(!g.collides(x+ring[i][0],z+ring[i][1],r,deck))mask|=1<<i
 }
 if(mask===255||mask===0){
  // The four-argument wall API may be given a probe at its current
  // location. Its point velocity still supplies a fallback direction.
  const n=hypot(dx,dz)
  if(n>1e-8)return {x,z,nx:dx/n,nz:dz/n}
  const s=sin(p.yaw),c=cos(p.yaw),w=p.yawSpeed??p.spin??0
  const vx=(p.vx??-s*p.v+c*(p.slip||0))+w*(az-p.z)
  const vz=(p.vz??-c*p.v-s*(p.slip||0))-w*(ax-p.x)
  const speed=hypot(vx,vz)
  return speed?{x,z,nx:-vx/speed,nz:-vz/speed}:{x,z,nx:s,nz:c}
 }
 // At an inside corner prefer the widest opening back toward the car.
 let start,end,score=-Infinity
 for(let i=0;i<8;i++){
  if(!(mask>>i&1)||(mask>>((i+7)%8)&1))continue
  let j=i
  while(mask>>((j+1)%8)&1)j++
  const angle=(i+j)*step*.5,k=j-i+dx*cos(angle)+dz*sin(angle)
  if(k>score){score=k;start=i;end=j}
 }
 function edge(i,d){
  let a=step*i,b=a+d*step
  for(let k=0;k<7;k++){
   const t=(a+b)*.5
   if(g.collides(x+radius*cos(t),z+radius*sin(t),r,deck))b=t
   else a=t
  }
  return (a+b)*.5
 }
 const left=edge(start,-1),right=edge(end,1)
 const angle=(left+right)*.5,nx=cos(angle),nz=sin(angle)
 // Project onto the chord joining the two transitions. On a flat wall
 // this reaches the surface even if a large step ended well inside it.
 const gap=radius*cos((right-left)*.5)
 const q={x:x+nx*gap,z:z+nz*gap,nx,nz,g,r,deck,state:p.dynamics,sliding:false,distance:p.dist||0}
 patches.set(p,q)
 return q
}
