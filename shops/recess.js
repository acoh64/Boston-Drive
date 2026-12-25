// Cut real, metre-deep window displays out of the street mesh. Each triangle
// is split only where it crosses a side of a display box. The panorama mesh,
// navigation footprints, normals and material IDs keep their original data.
// Use local, quantized coordinates in the same order as the city file.
const {min,max}=Math
function split(poly,a,b,c,d,next,faces,mat,positions,k){
 let prev=poly[poly.length-1],l=a*prev[0]+b*prev[1]+c*prev[2]+d
 const inside=[],outside=[]
 for(const p of poly){
  const u=p[0]*a+p[1]*b+p[2]*c+d
  if((l<0)!==(u<0)){
   const m=l/(l-u)
   const hit=[prev[0]+(p[0]-prev[0])*m,prev[1]+(p[1]-prev[1])*m,prev[2]+(p[2]-prev[2])*m]
   outside.push(hit);inside.push(hit)
  }
  ;(u<0?outside:inside).push(p)
  prev=p;l=u
 }
 if(outside.length>2)triangulate(outside,faces,mat,positions,k)
 if(inside.length>2)next(inside)
}
function triangulate(vertices,faces,mat,positions,k){
 const a=vertices[0]
 for(let j=2;j<vertices.length;j++){
  const b=vertices[j-1],c=vertices[j]
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
  const X=c[0]-a[0],Y=c[1]-a[1],Z=c[2]-a[2]
  if((y*Z-z*Y)**2+(z*X-x*Z)**2+(x*Y-y*X)**2<.008)continue
  for(const p of [a,b,c]){
   if(p.idx===undefined){
    p.idx=positions.length/3
    positions.push(p[0],p[1],p[2])
   }
   faces.push(p.idx)
  }
  mat.push(k)
 }
}
function slice(r,s,geometry){
 const {x,z,u,v,datum,width:w,cut:h,depth}=s
 const {verts,faces,panels}=geometry
 const a=(x-r.X)*50,b=(z-r.Z)*50,l=(w*.5-(s.opt.joint??.116))*50
 const high=(datum+(s.opt.replaceHeight||h)-.064)*50,low=(datum-.354)*50,back=depth*50,front=(s.opt.clearance||1.08)*50
 const left=a*u+b*v,f=-a*v+b*u
 const radius=l+max(back,front)
 const dst=[],materials=[],positions=Array.from(verts)
 let removed=0
 const vertex=i=>{const p=[verts[i*3],verts[i*3+1],verts[i*3+2]];p.idx=i;return p}
 const planes=[[u,0,v,l-left],[-u,0,-v,l+left],[0,-1,0,high],[0,1,0,-low],[-v,0,u,back-f],[v,0,-u,front+f]]
 for(let i=0,j=0;j<panels.length;j++,i+=3){
  const A=3*faces[i],B=3*faces[i+1],C=3*faces[i+2]
  if((s.opt.panel&&s.opt.panel!==panels[j])||min(verts[A+1],verts[B+1],verts[C+1])>=high||max(verts[A+1],verts[B+1],verts[C+1])<=low||
     min(verts[A],verts[B],verts[C])>a+radius||max(verts[A],verts[B],verts[C])<a-radius||
     min(verts[A+2],verts[B+2],verts[C+2])>b+radius||max(verts[A+2],verts[B+2],verts[C+2])<b-radius){
   dst.push(faces[i],faces[i+1],faces[i+2]);materials.push(panels[j])
   continue
  }
  const verts3=[vertex(faces[i]),vertex(faces[i+1]),vertex(faces[i+2])]
  let keep=false
  for(const [x,y,z,c] of planes){
   if(verts3.every(v=>x*v[0]+y*v[1]+z*v[2]+c<=0)){keep=true;break}
  }
  if(keep){dst.push(faces[i],faces[i+1],faces[i+2]);materials.push(panels[j]);continue}
  function cut(poly,level=0){
   if(level===6){removed++;return}
   const [x,y,z,c]=planes[level]
   split(poly,x,y,z,c,next=>cut(next,level+1),dst,materials,positions,panels[j])
  }
  cut(verts3)
 }
 if(s.opt.panel&&removed){
  // Keep a sealed recess in the medium-distance shell even when its
  // door, brasswork and steps have streamed out. Panel 65535 is unlit.
  const point=(t,y,q)=>[a+u*t-v*q,y,b+v*t+u*q]
  const top=high+.68,bottom=low-.89,L=-l-.63,R=l+.63,inner=-back-1.82
  const corners=q=>[point(L,bottom,q),point(R,bottom,q),point(R,top,q),point(L,top,q)]
  const rear=corners(inner),rim=corners(.011)
  triangulate(rear,dst,materials,positions,65535)
  for(let j=0;j<4;j++){
   const n=(j+1)&3
   triangulate([rim[j],rim[n],rear[n],rear[j]],dst,materials,positions,65535)
  }
 }
 s.pierced=removed
 return {verts:positions,faces:dst,panels:materials,nf:materials.length}
}
export function cutShops(block){
 if(block.cutSize!=null)return
 let size=block.facets
 for(const r of block.rows)if(r.outlets?.length||r.doors){
  let geo=r
  for(const s of r.outlets||r.doors)if(s.cut>0)geo=slice(r,s,geo)
  if(geo===r)continue
  r.cutGeo={verts:new Float32Array(geo.verts),faces:new Uint32Array(geo.faces),panels:new Uint16Array(geo.panels),nf:geo.nf}
  size+=geo.nf-r.nf
 }
 block.cutSize=size
}
