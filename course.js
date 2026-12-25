import {atan2,clamp,hypot} from './roads.js'

// Polyline stationing, used for street courses and long curved structures.
// Positive lateral distance goes to the driver's right in the forward direction.
export function course(points){
 const path=[]
 let n=0
 for(const p of points){
  const x=p.x??p[0],z=p.z??p[1],a=path.at(-1)
  if(a){
   const l=hypot(x-a.x,z-a.z)
   if(l<.02)continue
   a.dx=(x-a.x)/l;a.dz=(z-a.z)/l;a.len=l;n+=l
  }
  path.push({x,z,d:n})
 }
 if(path.length<2)throw Error('A course needs at least two points')
 function sample(d,side=0,smooth=0){
  let i=0,j=path.length-1
  while(i+1<j){
   const k=(i+j)>>1
   if(path[k].d<=d)i=k
   else j=k
  }
  const a=path[i]
  let {dx,dz}=a
  let x=a.x+(d-a.d)*dx,z=a.z+(d-a.d)*dz
  // Use a short chord for join normals to keep pavement edges watertight.
  if(smooth>0){
   const l=sample(d-smooth),r=sample(d+smooth)
   const m=hypot(r.x-l.x,r.z-l.z)
   if(m>.001){dx=(r.x-l.x)/m;dz=(r.z-l.z)/m}
  }
  return {x:x-side*dz,z:z+side*dx,dx,dz,yaw:atan2(-dx,-dz),d,i}
 }
 function project(x,z,from=0,to=n){
  let d2=Infinity,best
  for(let i=0;i<path.length-1;i++){
   const p=path[i]
   if(p.d>to)break
   if(p.d+p.len<from)continue
   const X=x-p.x,Z=z-p.z
   const t=clamp(X*p.dx+Z*p.dz,Math.max(0,from-p.d),Math.min(p.len,to-p.d))
   const r=(X-t*p.dx)**2+(Z-t*p.dz)**2
   if(r>=d2)continue
   d2=r
   best={d:p.d+t,side:p.dx*Z-p.dz*X,i}
  }
  return best&&{...sample(best.d),side:best.side,distance:Math.sqrt(d2)}
 }
 return {points:path,length:n,sample,project}
}
