// Project a local street-number range to the nearest drivable block.
// Address searches stay on this device and are never stored in a trip link.
export function findBlock(g,number,name,area='Cambridge'){
 const ranges=g.addressRanges?.[area]??(area==='Cambridge'?g.ranges:null)
 const blocks=ranges?.[name]
 if(!blocks)return
 let best,spanSize=Infinity
 for(const [l,L,r,R,...path] of blocks){
  for(const [a,b] of [[l,L],[r,R]]){
   if(a<1||b<1||number<Math.min(a,b)||number>Math.max(a,b)||(number-a)%2)continue
   // A broad range can overlap several precise blocks on the same street.
   // Prefer the narrowest range that actually maps to a drivable segment.
   const size=Math.abs(b-a)
   if(size>=spanSize)continue
   let length=0
   const span=k=>Math.hypot(path[k]-path[k-2],path[k+1]-path[k-1])
   for(let k=2;k<path.length;k+=2)length+=span(k)
   // Keep the destination a little back from the intersection.
   let dist=length*(a===b?.5:.5+(number-(a+b)*.5)*Math.sign(b-a)/(Math.abs(b-a)+2))
   for(let k=2;k<path.length;k+=2){
    const len=span(k)
    if(dist>len||!len){dist-=len;continue}
    const x=path[k-2]+(path[k]-path[k-2])*dist/len
    const z=path[k-1]+(path[k+1]-path[k-1])*dist/len
    const h=g.nearest(x,z,s=>s.road.n===name)
    if(h&&h.d<18){best=h;spanSize=size}
    break
   }
  }
 }
 return best
}
