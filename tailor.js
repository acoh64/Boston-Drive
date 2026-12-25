import * as T from 'three'

// Millimetres in a local frame. The side of each patch that faces the
// camera is the front. Shared vertices keep the surface smooth at seams.
const {PI,cos,sin,max,min}=Math
const turn=PI*2
export function fabric(onVertex=null){
 const pos=[],index=[],colors=[],cache=new Map(),motion=[]
 function point(p,color,weight=1,bend=[0,0]){
  const i=pos.length/3
  pos.push(p[0]/1000,p[1]/1000,p[2]/1000)
  if(!cache.has(color))cache.set(color,new T.Color(color))
  const c=cache.get(color)
  colors.push(c.r*weight,c.g*weight,c.b*weight)
  motion.push(bend)
  onVertex?.(p,color,weight)
  return i
 }
 // Row order bottom up, columns from front to right by default.
 function patch(n,l,color,fn,closed=false,reverse=false){
  const N=closed?n:n+1
  let last
  for(let j=0;j<=l;j++){
   const row=[]
   for(let i=0;i<N;i++){
    const [x,y,z,v=1,k=color,bend]=fn(i/n,j/l,i,j)
    row.push(point([x,y,z],k,v,bend))
   }
   if(last)for(let i=0;i<n;i++){
    const k=(i+1)%N
    const a=last[i],b=row[i],c=row[k],d=last[k]
    if(reverse)index.push(a,d,c,a,c,b)
    else index.push(a,b,c,a,c,d)
   }
   last=row
  }
 }
 function oval(x,y,z,a,b,d,col,n=12,l=8,spin=0,tone=1,bend){
  patch(n,l,col,(u,v)=>{
   const r=sin(v*PI),s=r*sin(turn*u)*a,t=-cos(v*PI)*b
   return [x+cos(spin)*s-sin(spin)*t,y+sin(spin)*s+cos(spin)*t,z-r*cos(turn*u)*d,tone*(.84+.21*v),col,bend]
  },true)
 }
 function section(rings,color,n=24,detail){
  patch(n,rings.length-1,color,(u,v,i,j)=>{
   const [x,y,z,a,b=a,val=1,col=color]=rings[j],s=sin(u*turn),c=cos(u*turn)
   const p=[x+s*a,y,z-c*b,val,col]
   if(detail)detail(p,u,v,s,c)
   return p
  },true)
 }
 // Parallel transport avoids the corkscrew a fixed up vector produces
 // where the sleeve or lock passes the vertical.
 function strand(rows,col,n=8,normal=[0,0,1]){
  const axes=[]
  let N=new T.Vector3(...normal)
  const pts=rows.map(p=>new T.Vector3(...p.slice(0,3)))
  for(let j=0;j<rows.length;j++){
   const u=pts[min(rows.length-1,j+1)].clone().sub(pts[max(0,j-1)]).normalize()
   if(Math.abs(N.dot(u))>.998)N.set(Math.abs(u.x)>.95?0:1,Math.abs(u.x)>.95?1:0,0)
   const right=N.clone().cross(u).normalize()
   N=u.clone().cross(right).normalize()
   axes.push([right,N])
  }
  patch(n,rows.length-1,col,(u,v,i,j)=>{
   const [X,Y]=axes[j],a=rows[j][3],b=rows[j][4]??a,s=a*cos(turn*u),t=b*sin(turn*u)
   const p=pts[j].clone().addScaledVector(X,s).addScaledVector(Y,t)
   return [p.x,p.y,p.z,rows[j][5]??1,col,rows[j][6]]
  },true,true)
 }
 function mesh(name,animated=false){
  const geo=new T.BufferGeometry()
  geo.setIndex(index)
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  if(animated){
   const mouth=[],blink=[]
   for(const [m=0,b=0] of motion){
    mouth.push(0,-m*.012,-m*.0016)
    blink.push(0,-b*.006,b*.001)
   }
   geo.morphTargetsRelative=true
   geo.morphAttributes.position=[mouth,blink].map(v=>new T.Float32BufferAttribute(v,3))
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.744,side:T.DoubleSide,envMapIntensity:.87})
  mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
    'outgoingLight+=diffuseColor.rgb*.115;\n#include <opaque_fragment>')
  }
  const m=new T.Mesh(geo,mat)
  m.receiveShadow=true;m.name=name
  return m
 }
 return {patch,oval,strand,section,mesh}
}

export function sample(rings,v){
 const i=min(rings.length-2,Math.floor(v*(rings.length-1)))
 const t=v*(rings.length-1)-i
 return rings[i].map((b,j)=>{
  const a=rings[max(i-1,0)][j],c=rings[i+1][j],d=rings[min(i+2,rings.length-1)][j]
  return .5*((2*b)+t*((c-a)+t*((2*a-5*b+4*c-d)+t*(-a+3*b-3*c+d))))
 })
}
export function curve(rings,n=20){
 return Array.from({length:n+1},(_,i)=>sample(rings,i/n))
}
export const gradient=(r,g,t)=>new T.Color(r).lerp(new T.Color(g),t).getHex()
