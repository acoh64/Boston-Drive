// The routing line stays fixed, including every junction and guide point.
// Store the position of each curb relative to it at both ends, in cm.
// Negative offsets are left looking from a to b.
import {signature} from '../traffic/sections.js'

const {min,max,abs}=Math
export function setPaving(g,plans){
 if(!plans?.size)return
 const joins=new Set()
 for(const s of g.segments){
  const q=plans.get(signature(s))
  if(!q)continue
  const [l,r,L,R]=q
  const a=(r+l)*.005,b=(R+L)*.005,w=(r-l)*.005,W=(R-L)*.005
  s.pave={a,b,w,W,k:(b-a)/s.len,m:(W-w)/s.len}
  // Also describe the two slices in the decimetre format used by
  // lane keeping, emergency crews and pedestrian routes.
  s.profile=new Float32Array([l,l,(r+l)/2,(r+l)/2,r,r,L,L,(R+L)/2,(R+L)/2,R,R].map(x=>x*.1))
  joins.add(s.a);joins.add(s.b)
 }
 for(const n of joins){
  // At bends put the circular join between the two end sections.
  // At multi-arm junctions the quadrilaterals themselves define the
  // corners, so keep the cap inside the narrow side.
  let x=0,z=0,r=0
  for(const s of n.edges){
   const q=s.pave,start=n===s.a
   const offset=q?(start?q.a:q.b):0,w=q?(start?q.w:q.W):s.w
   x-=offset*s.dz;z+=offset*s.dx
   r=max(r,w-(n.junction?abs(offset):0))
  }
  const k=n.junction?0:1/n.edges.length
  n.asphalt={x:n.x+x*k,z:n.z+z*k,w:min(r,n.w+1.87)}
 }
}

// Left, right and axis for a cross-section, in the direction a -> b.
export function paving(s,t=s.len*.5,out={}){
 const q=s.pave
 const off=q?q.a+q.k*t:0,w=q?q.w+q.m*t:s.w
 out.x=s.a.x+s.dx*t-s.dz*off;out.z=s.a.z+s.dz*t+s.dx*off
 out.off=off;out.w=w;out.l=off-w;out.r=off+w
 return out
}
