// Closed cross-sections with independently coloured dorsal and ventral
// surfaces. Local x points to the nose and z to the paired fins.
const {sin,cos,PI,sqrt}=Math
export function loft(B,rows,top,bottom=top,k=0,N=12){
 let prev
 for(const [x,w,h,y=0,c]of rows){
  const ring=Array.from({length:N},(_,i)=>[x,y+h*sin(i*2*PI/N),w*cos(i*2*PI/N)])
  if(prev)for(let i=0;i<N;i++){
   const j=(i+1)%N
   B.poly([prev[i],ring[i],ring[j],prev[j]],i<N/2?c??top:bottom,k)
  }
  prev=ring
 }
}
export function ball(B,x,y,z,w,h,d,c,k=0,n=10,m=6){
 let last
 for(let i=0;i<=m;i++){
  const t=PI*(i/m-.5),r=cos(t)
  const row=Array.from({length:n},(_,j)=>[x+w*r*sin(j*2*PI/n),y+h*sin(t),z+d*r*cos(j*2*PI/n)])
  if(last)for(let j=0;j<n;j++){
   const l=(j+1)%n
   B.poly([last[j],last[l],row[l],row[j]],c,k)
  }
  last=row
 }
}
export function wing(B,rows,s,top,bottom,k){
 let last
 for(const [z,back,front,y,h=0,c]of rows){
  const row=[[back,y,z*s],[back*.42+front*.58,y+h,z*s],[front,y,z*s],[back*.42+front*.58,y-h,z*s]]
  if(last)for(let j=0;j<4;j++){
   const l=(j+1)%4
   B.poly([last[j],last[l],row[l],row[j]],j<2?c??top:bottom,k)
  }
  last=row
 }
}
// Use a small amount of shared-normal smoothing on the organic meshes
// while preserving colour boundaries and the sharp profile of thin fins.
export function soften(geometry){
 const {position:P,normal:N}=geometry.attributes
 const bins=new Map(),refs=[]
 for(let i=0;i<P.count;i++){
  const key=Math.round(P.getX(i)*5000)+','+Math.round(P.getY(i)*5000)+','+Math.round(P.getZ(i)*5000)
  let val=bins.get(key)
  if(!val){val=[0,0,0];bins.set(key,val)}
  val[0]+=N.getX(i);val[1]+=N.getY(i);val[2]+=N.getZ(i)
  refs.push(val)
 }
 for(let i=0;i<P.count;i++){
  const [a,b,c]=refs[i],x=N.getX(i),y=N.getY(i),z=N.getZ(i),size=sqrt(a*a+b*b+c*c)
  if(size>.01&&a*x+b*y+c*z>size*.25)N.setXYZ(i,a/size,b/size,c/size)
 }
 geometry.normalizeNormals()
 return geometry
}
