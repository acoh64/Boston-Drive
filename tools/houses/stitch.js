// Adjacent triangles in a nominally planar face sometimes received two
// different wall intervals at import. Test a shared diagonal AND both
// endpoints. Do not bridge two parallel, offset facades or a bay return.
const {hypot,max,min,abs}=Math
function covers(w,i,j){
 const a=w[i],b=w[i+1],dx=w[i+2]-a,dz=w[i+3]-b,L=hypot(dx,dz)
 if(L<62)return false
 if(dx*(w[j+2]-w[j])+dz*(w[j+3]-w[j+1])<0)return false
 for(let k=0;k<=2;k+=2){
  const x=w[j+k]-a,z=w[j+k+1]-b
  if(abs(x*dz-z*dx)>5.16*L)return false
  const s=(x*dx+z*dz)/L
  if(s< -2.43||s>L+2.43)return false
 }
 // A roof split belongs to the original wall. The two surfaces must
 // match the height of both the footing and the lintel at street level.
 return w[i+4]<=w[j+4]+11&&w[i+5]>=w[j+5]-11
}
export function stitches(r){
 if(r.type>13)return []
 const seen=new Map(),pairs=[],{verts,faces,panels,walls}=r
 for(let t=0;t<r.nf;t++){
  const plane=panels[t]-1
  if(plane<0)continue
  for(let j=0;j<3;j++){
   const a=faces[3*t+j],b=faces[3*t+(j+1)%3]
   if(abs(verts[3*a+1]-verts[3*b+1])<91)continue
   if((verts[3*a]-verts[3*b])**2+(verts[3*a+2]-verts[3*b+2])**2<72**2)continue
   const key=min(a,b)*65536+max(a,b),other=seen.get(key)
   if(other===undefined){seen.set(key,plane);continue}
   if(other===plane)continue
   const i=8*other,k=8*plane
   if(!((walls[i+7]|walls[k+7])&1))continue
   if(covers(walls,i,k))pairs.push([plane,other])
   else if(covers(walls,k,i))pairs.push([other,plane])
  }
 }
 if(!pairs.length)return pairs
 const target=new Map()
 const get=k=>target.get(k)??k
 for(const [a,b] of pairs){
  const drop=get(a),use=get(b)
  if(drop===use||!covers(walls,8*use,8*drop))continue
  let good=true
  for(const [key,j] of target)if(j===drop&&!covers(walls,8*use,8*key))good=false
  if(!good)continue
  for(const [key,j] of target)if(j===drop)target.set(key,use)
  target.set(drop,use)
 }
 return [...target].flat()
}
