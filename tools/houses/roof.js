// Surveyed roofs include skylights, parapets, gables and overhangs.
// Sample the upper triangle at each plan coordinate, in game metres.
const {abs,min,max,hypot}=Math
export function roofSurface(r){
 const faces=[],{verts:v,faces:t}=r
 for(let i=0;i<t.length;i+=3){
  const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3
  const x=v[a],z=v[a+2],y=v[a+1]
  const h=v[b]-x,l=v[b+2]-z,k=v[c]-x,m=v[c+2]-z
  const den=h*m-l*k
  if(abs(den)<28)continue
  const dt=v[b+1]-y,ds=v[c+1]-y,u=(dt*m-l*ds)/den,w=(h*ds-k*dt)/den
  if(u*u+w*w>2.84)continue
  const X=x*.02+r.X,Z=z*.02+r.Z
  faces.push({x:X,z:Z,y:y*.02,u,w,l:X+.02*min(0,h,k),r:X+.02*max(0,h,k),
   t:Z+.02*min(0,l,m),b:Z+.02*max(0,l,m),
   dx:50*m/den,dz:-50*k/den,dx2:-50*l/den,dz2:50*h/den,area:abs(den)*.0002,
   mx:X+.02*(h+k)/3,mz:Z+.02*(l+m)/3})
 }
 faces.sort((p,q)=>q.area-p.area)
 function hit(x,z){
  let height=-Infinity,point=null
  for(const f of faces){
   if(x<f.l-.0001||x>f.r+.0001||z<f.t-.0001||z>f.b+.0001)continue
   const dx=x-f.x,dz=z-f.z,a=dx*f.dx+dz*f.dz,b=dx*f.dx2+dz*f.dz2
   if(a<-.00005||b<-.00005||a+b>1.00005)continue
   const y=f.y+dx*f.u+dz*f.w
   if(y<height)continue
   height=y;point=f
  }
  return point&&height>r.ground+1.657?{y:height,u:point.u,w:point.w}:null
 }
 function seat(x,z,u,v,L,D){
  const center=hit(x,z)
  if(!center)return
  let hi=center.y,lo=hi,err=0
  const dx=u*center.u+v*center.w,dz=-v*center.u+u*center.w
  // Also sample the roof between corners on long ducts and arrays.
  const nx=Math.ceil(L/3.2),nz=Math.ceil(D/3.2)
  for(let a=-nx;a<=nx;a++)for(let b=-nz;b<=nz;b++){
   if(!a&&!b)continue
   const l=a*.5*L/nx,d=b*.5*D/nz,h=hit(x+l*u-d*v,z+l*v+d*u)
   if(!h)return
   hi=max(hi,h.y);lo=min(lo,h.y)
   err=max(err,abs(h.y-center.y-dx*l-dz*d))
  }
  return {x,z,u,v,L,D,hi,lo,mid:center.y,dx,dz,pitch:hypot(dx,dz),err}
 }
 return {faces,hit,seat}
}
