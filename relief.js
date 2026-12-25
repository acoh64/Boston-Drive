// Boston Drive is in local metres east and south. Each sample is in cm.
// Use exactly the same diagonal for pavement, ground, collision and the tires.
// A bilinear lookup would disagree with rendered triangles between samples.
export function elevation(buffer){
 const grid=new Uint16Array(buffer)
 if(grid.length!==1200*1024)throw Error('Invalid elevation grid')
 const height=(x,z)=>{
  const X=Math.max(0,Math.min(1198.999999,x/12+656))
  const Z=Math.max(0,Math.min(1022.999999,z/12+660))
  const i=X|0,j=Z|0,k=i+j*1200,u=X-i,v=Z-j
  return .01*(u+v<=1
   ?grid[k]*(1-u-v)+u*grid[k+1]+v*grid[k+1200]
   :grid[k+1201]*(u+v-1)+(1-u)*grid[k+1200]+(1-v)*grid[k+1])
 }
 // Skip tessellation of level stretches inside water bodies. Confirm every
 // sample in the bounding rectangle, including the outer interpolation ring.
 height.level=(p,n)=>{
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
  for(let j=0;j<n;j+=2){
   x0=Math.min(x0,p[j]);x1=Math.max(x1,p[j])
   z0=Math.min(z0,p[j+1]);z1=Math.max(z1,p[j+1])
  }
  const l=Math.floor(x0/12)+656,r=Math.ceil(x1/12)+656
  const t=Math.floor(z0/12)+660,b=Math.ceil(z1/12)+660
  if(l<0||r>=1200||t<0||b>=1024)return false
  const value=grid[t*1200+l]
  for(let j=t;j<=b;j++)for(let i=j*1200+l;i<=j*1200+r;i++)if(grid[i]!==value)return false
  return true
 }
 return height
}

// Clip convex polygons along the three families of DEM triangle edges.
// Split on a middle edge to bound recursion for long, thin shoreline faces.
// Reuse scratch polygons by depth. Arrays passed to emit are ephemeral.
export function drape(emit,level){
 const pools=[],first=new Float64Array(6)
 const coord=(p,i,axis)=>axis===2?p[i]+p[i+1]:p[i+axis]
 function cut(p,n,axis,depth){
  for(;axis<3;axis++){
   let lo=Infinity,hi=-Infinity
   for(let i=0;i<n;i+=2){
    const s=coord(p,i,axis)
    if(s<lo)lo=s
    if(s>hi)hi=s
   }
   const left=Math.floor((lo+1e-6)/12),right=Math.floor((hi-1e-6)/12)
   if(left>=right)continue
   if(level&&axis<2&&level(p,n)){emit(p,n);return}
   const edge=Math.ceil((left+right)*.5)*12
   const [a,b]=pools[depth]??=[new Float64Array(24),new Float64Array(24)]
   let na=0,nb=0,j=n-2,d=coord(p,j,axis)-edge
   for(let i=0;i<n;i+=2){
    const s=coord(p,i,axis)-edge
    if(s*d<0){
     const f=d/(d-s),x=p[j]+(p[i]-p[j])*f,z=p[j+1]+(p[i+1]-p[j+1])*f
     a[na++]=b[nb++]=x;a[na++]=b[nb++]=z
    }
    if(s<=0){a[na++]=p[i];a[na++]=p[i+1]}
    if(s>=0){b[nb++]=p[i];b[nb++]=p[i+1]}
    j=i;d=s
   }
   if(na>=6)cut(a,na,axis,depth+1)
   if(nb>=6)cut(b,nb,axis,depth+1)
   return
  }
  emit(p,n)
 }
 return (x,z,u,v,a,b)=>{
  first[0]=x;first[1]=z;first[2]=u;first[3]=v;first[4]=a;first[5]=b
  cut(first,6,0,0)
 }
}

// Sample opposite ends of both axles. Positive pitch raises the nose (-Z),
// positive bank raises the passenger side (+X). The car stays rigid on crests.
export function stance(height,x,z,yaw,wheelbase=2.715,track=1.575){
 const s=Math.sin(yaw),c=Math.cos(yaw),X=s*wheelbase/2,Z=c*wheelbase/2
 const u=c*track/2,v=-s*track/2
 const fl=height(x-X-u,z-Z-v),fr=height(x-X+u,z-Z+v)
 const rl=height(x+X-u,z+Z-v),rr=height(x+X+u,z+Z+v)
 return {y:(fl+fr+rl+rr)/4,pitch:Math.atan((fl+fr-rl-rr)/(2*wheelbase)),
  bank:Math.atan((fr+rr-fl-rl)/(2*track))}
}

// Baked city details use absolute x/z. A separately positioned object (such
// as the four-decker, station, or a train car) keeps its own local axes.
export function liftMesh(mesh,height){
 const g=mesh.geometry,a=g.attributes.position.array
 for(let i=0;i<a.length;i+=3)a[i+1]+=height(a[i],a[i+2])
 g.boundingBox=g.boundingSphere=null
 g.attributes.position.needsUpdate=true
}
export function groundObjects(objects,height){
 function place(o){
  if(o.isInstancedMesh){
   const a=o.instanceMatrix.array
   for(let i=0;i<o.count*16;i+=16)a[i+13]+=height(a[i+12],a[i+14])
   o.instanceMatrix.needsUpdate=true
  }else if(o.position.x||o.position.z){
   o.position.y+=height(o.position.x,o.position.z)
  }else{
   if(o.isMesh)liftMesh(o,height)
   for(const child of o.children)place(child)
  }
 }
 for(const o of objects)place(o)
}
