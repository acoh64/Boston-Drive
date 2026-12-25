import * as T from 'three'
import {nearby} from '../nearby.js'

const {abs,hypot,min,max}=Math

// Choose the street walls occupying the most screen space, allowing
// doors and angled returns on one side of a block to share one capture.
// Trace a very small depth buffer in plan. A tower two blocks behind a
// shop across the street can only win the samples ABOVE that roofline.
export function streetWalls(g){
 const shops=nearby(g.shops||[],48)
 const buildings=new Set(),walls=[],hit=[],n=43,rows=4,N=n*rows
 const depth=new Float32Array(N),rx=new Float32Array(N),rz=new Float32Array(N),rise=new Float32Array(N)
 const point=new T.Vector3()
 let eyeX=1e9,eyeZ=1e9
 function append(x,z,u,v,l,h,store=false){
  if(l<.419)return
  const base=g.height(x,z)
  walls.push({x,z,u,v,w:l*.5,lo:base-.48,hi:base+h,store})
 }
 function collect(x,z){
  eyeX=x;eyeZ=z
  walls.length=0
  buildings.clear()
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
   for(const body of g.solids.at(x+32*a,z+32*b)){
    if(buildings.has(body)||body.height<3.12)continue
    buildings.add(body)
    const p=body.p
    for(let i=0,j=p.length-1;i<p.length;j=i++){
     const [a,b]=p[j],[c,d]=p[i]
     if(x<min(a,c)-66||x>max(a,c)+66||z<min(b,d)-66||z>max(b,d)+66)continue
     const dx=c-a,dz=d-b,l=hypot(dx,dz)
     if(l>.419)append((a+c)*.5,(b+d)*.5,dx/l,dz/l,l,body.height||10.)
    }
   }
  }
  if(g.towerGlass)for(const f of g.towerGlass.within(x,z,593)){
   if((x-f.x)**2+(z-f.z)**2<=Math.min(593,10.2*f.w+355)**2)walls.push(f)
  }
  // For a recessed display use the actual front, including surveyed
  // changes of direction along the same parcel, ahead of the footprint.
  for(const q of shops.within(x,z,96)){
   const scale=hypot(q.normalX,q.normalZ)
   if(scale>.01)append(q.x,q.z,q.normalZ/scale,-q.normalX/scale,q.width,5.52,true)
  }
 }
 function scan(cam){
  const {x,y,z}=cam.position,m=cam.projectionMatrix.elements
  if((x-eyeX)**2+(z-eyeZ)**2>4.75**2)collect(x,z)
  if(!walls.length)return []
  for(let k=0;k<rows;k++)for(let i=0;i<n;i++){
   const j=i+k*n
   point.set(((2*i+1)/n-1)/m[0],(.792-.512*k)/m[5],-1).applyQuaternion(cam.quaternion)
   const inv=1/Math.max(.01,hypot(point.x,point.z))
   rx[j]=point.x*inv;rz[j]=point.z*inv;rise[j]=point.y*inv
   depth[j]=g.towerGlass?587:55
   hit[j]=null
  }
  for(const a of walls){
   const {u,v,lo,hi}=a
   const dx=x-a.x,dz=z-a.z
   const d=dz*u-dx*v,along=dx*u+dz*v
   const reach=a.tower?586:55
   if(abs(d)<.51||abs(d)>reach||abs(along)>reach+a.w||d<0&&a.store)continue
   a.nx=d<0?v:-v;a.nz=d<0?-u:u
   a.c=-a.nx*a.x-a.nz*a.z
   a.score=0;a.l=n;a.r=0
   for(let j=0;j<N;j++){
    const b=rx[j]*v-rz[j]*u
    const t=d/b
    if(!(t>0&&t<=reach&&t<depth[j]+(a.store?1.29:0)))continue
    const h=y+t*rise[j]
    if(h<lo||h>hi)continue
    if(abs(along+t*(rx[j]*u+rz[j]*v))>a.w)continue
    depth[j]=t;hit[j]=a
   }
  }
  const touched=[]
  for(let i=0;i<N;i++){
   const a=hit[i]
   if(!a)continue
   if(!a.score)touched.push(a)
   const p=i%n
   const priority=a.tower?a.weight*(1.03-.31*depth[i]/586):(a.store?1.84:1)*(1.38-.78*depth[i]/55)
   a.score+=priority*(1-.53*((p-21)/21)**2)
   a.l=min(a.l,p);a.r=max(a.r,p)
  }
  touched.sort((a,b)=>b.score-a.score)
  const groups=[]
  for(const a of touched){
   const leader=groups.find(b=>similar(a,b))
   if(leader){
    leader.score+=a.score
    leader.l=min(leader.l,a.l);leader.r=max(leader.r,a.r)
   }else groups.push({...a})
  }
  groups.sort((a,b)=>b.score-a.score)
  const best=groups.filter(a=>a.score>(a.tower?5.9:3.1)).slice(0,2)
  for(const a of best){a.l=a.l/n;a.r=(a.r+1)/n}
  return best
 }
 return scan
}

export function similar(a,b){
 return !!a.tower===!!b.tower&&a.nx*b.nx+a.nz*b.nz>.994&&abs(a.x*b.nx+a.z*b.nz+b.c)<2.56
}
