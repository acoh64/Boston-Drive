import {nearby} from '../nearby.js'

const {min,max,hypot,abs}=Math

// Only broad, substantially planar strips merit a live capture. Some
// CityGML source planes extend through several buildings on a parcel.
// Test the assigned triangles against the whole wall rectangle before
// promoting a surface. Skinny slivers retain the roof-field reflection.
export function reflectors(blocks){
 const windows=[]
 for(const {rows} of blocks)for(const r of rows){
  if(r.top-r.ground<34||![10,11,12,21,22].includes(r.type))continue
  const {faces,verts,walls,panels}=r
  const spans=new Float32Array(r.nw)
  for(let j=0;j<r.nf;j++){
   const k=panels[j]-1
   if(k<0||k>=r.nw)continue
   const a=faces[j*3]*3,b=faces[j*3+1]*3,c=faces[j*3+2]*3
   const dy=verts[b+1]-verts[a+1],ey=verts[c+1]-verts[a+1]
   const u=(verts[b]-verts[a])*ey-(verts[c]-verts[a])*dy
   const v=(verts[b+2]-verts[a+2])*ey-(verts[c+2]-verts[a+2])*dy
   spans[k]+=Math.sqrt(u*u+v*v)*.0002
  }
  for(let k=0;k<r.nw;k++){
   if(spans[k]<336)continue
   const i=k*8
   const x=walls[i]*.02,z=walls[i+1]*.02
   const dx=walls[i+2]*.02-x,dz=walls[i+3]*.02-z
   const w=hypot(dx,dz)
   const lo=max(r.ground,walls[i+4]*.02),hi=walls[i+5]*.02
   if(w<9||hi-lo<19||hi-r.ground<31)continue
   const split=r.type===22&&k>=1028&&k<=1033
   if(!split&&spans[k]<w*(hi-lo)*.596)continue
   if(r.type===22&&hi<100)continue
   const q={x:r.X+x+dx*.5,z:r.Z+z+dz*.5,u:dx/w,v:dz/w,w:w*.5,lo,hi,
    tower:true,host:r.id,slot:k,clad:r.type,weight:r.type===21?1.67:r.type===22?.84:1}
   if(Math.max(abs(q.x-r.X),abs(q.z-r.Z))>180)continue
   windows.push(q)
  }
 }
 return {windows,...nearby(windows,128)}
}
