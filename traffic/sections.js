// Cambridge's driving graph follows a routing centerline. The GIS
// paving may run off center or split around a raised median. Store its
// transverse profile in decimeters, independent of tile ordering.
import {clamp} from '../roads.js'

export const entries=6
export function signature(s){
 let code=2397431
 for(const x of [s.a.x,s.a.z,s.b.x,s.b.z,s.w,s.road.o||0])
  code=Math.imul(code^Math.round(10*x),16777619)
 return code>>>0
}
export function installSections(g,buffer){
 const data=new Int8Array(buffer),view=new DataView(buffer),place=new Map()
 let count=0
 for(let at=0;at<data.length;){
  const n=view.getUint16(at+4,true)
  place.set(view.getUint32(at,true),[at+6,n])
  at+=6+entries*n
 }
 for(const s of g.segments){
  const hit=place.get(signature(s))
  if(!hit)continue
  const [i,n]=hit
  s.profile=data.subarray(i,i+n*entries)
  count++
 }
 return count
}

// Corners in the driving direction. t is measured from the entry end
// of this segment. The shoulder may also carry a cycle lane.
export function section(s,dir,t,out={}){
 const a=s.profile,w=s.w
 if(!a){
  out.left=out.curbL=-w;out.right=out.curbR=w
  out.center=0;out.median=0;out.measured=false
  return out
 }
 const n=a.length/entries
 const u=clamp((dir===1?t:s.len-t)*(n-1)/s.len,0,n-1)
 const i=Math.floor(u),p=i*entries,q=Math.min(n-1,i+1)*entries
 const at=k=>.1*dir*(a[p+k]+(a[q+k]-a[p+k])*(u-i))
 const left=dir===1?0:5,right=5-left
 out.curbL=at(left);out.curbR=at(right)
 out.left=at(left+dir);out.right=at(right-dir)
 out.center=at(right-2*dir);out.median=at(left+2*dir);out.measured=true
 return out
}
