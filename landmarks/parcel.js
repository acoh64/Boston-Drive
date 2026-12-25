import * as T from 'three'
import {batch} from '../architectural.js'
import {staticGeometry} from '../staticBuffers.js'

// Choose a local datum with X to the right and Z toward the viewer.
// Coordinates in the municipal triangles are relative in plan and absolute
// in height. The original polygon rings still provide collision and routing.
export function parcel(x,z,y,yaw){
 const c=Math.cos(yaw),s=Math.sin(yaw)
 const world=(a,d)=>({x:x+a*c+d*s,z:z-a*s+d*c})
 const local=(u,v)=>[(u-x)*c-(v-z)*s,(u-x)*s+(v-z)*c]
 return {x,z,y,yaw,local,world}
}
export function replaceShell(blocks,id,plan,inside){
 for(const b of blocks){
  const r=b.rows.find(r=>r.id===id)
  if(!r)continue
  if(!inside){
   b.rows=b.rows.filter(q=>q!==r)
   b.nv-=r.nv;b.facets-=r.nf
   return r.nf
  }
  const {faces,panels,verts:v}=r
  const V=Array.from({length:r.nv},(_,k)=>[...plan.local(r.X+v[k*3]*.02,r.Z+v[k*3+2]*.02),v[k*3+1]*.02])
  const out=[],keep=[],silhouette=[]
  for(let j=0;j<r.nf;j++){
   const a=faces[j*3],d=faces[j*3+1],e=faces[j*3+2]
   const x=V[a],y=V[d],z=V[e]
   if(inside(x,y,z,panels[j]-1)){
    silhouette.push([x,y,z])
    continue
   }
   out.push(a,d,e);keep.push(panels[j])
  }
  const n=r.nf-keep.length
  plan.backup=silhouette
  b.facets-=n
  r.nf=keep.length
  r.panels=new Uint16Array(keep)
  r.faces=new Uint32Array(out)
  const prior=r.trimmed
  r.trimmed=(x,z)=>{
   const u=plan.local(x,z)
   return prior?.(x,z)||inside(u,u,u)
  }
  return n
 }
 return 0
}

// A long-distance model needs the parts removed for real openings.
// Bring back only the lost facets beyond the detail range, leaving the
// shared survey mesh responsible for the other buildings on the block.
export function skylineCut(V,plan,mat,lod,paint){
 const B=batch(T,mat),f=V.S.F(0,0)
 if(!plan.backup?.length)return
 for(const tri of plan.backup){
  const [a,b,c]=tri
  const center=a.map((x,j)=>(x+b[j]+c[j])/3)
  const tone=paint(...center)
  B.poly(tri.map(([x,z,y])=>f.p(x,y,z)),tone)
 }
 const patch=B.mesh(lod.name+' · skyline infill')
 staticGeometry(patch.geometry)
 patch.visible=false;patch.castShadow=false;patch.receiveShadow=false
 const update=lod.update
 lod.add(patch)
 lod.update=camera=>{
  update(camera)
  patch.visible=!V.group.visible
 }
 V.infill=patch
}
