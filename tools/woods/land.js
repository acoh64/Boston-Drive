import {bounds} from '../../roads.js'

// Small offline rasterizer for hard surface and canopy boundaries.
export function masks(data){
 const {floor}=Math,grid=new Map()
 const key=(x,z)=>x*1e4+z
 for(const [kind,poly]of data){
  const block={kind,poly,...bounds(poly)}
  const {l,t,r,b}=block
  for(let i=floor(l/18);i<=floor(r/18);i++){
   for(let j=floor(t/18);j<=floor(b/18);j++){
    const k=key(i,j)
    if(!grid.has(k))grid.set(k,[])
    grid.get(k).push(block)
   }
  }
 }
 return function cover(x,z){
  const bin=grid.get(key(floor(x/18),floor(z/18)))
  if(!bin)return
  let kind
  for(const q of bin){
   if(x<q.l||z<q.t||x>q.r||z>q.b)continue
   const p=q.poly
   let odd=false
   for(let i=0,j=p.length-1;i<p.length;j=i++){
    const a=p[i],b=p[j]
    if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])odd=!odd
   }
   if(odd){
    if(q.kind!=='wood')return q.kind
    kind=q.kind
   }
  }
  return kind
 }
}
