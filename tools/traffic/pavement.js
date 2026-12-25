// Transects across the actual Cambridge pavement triangles used by
// civic.js. Coordinates returned are signed right of the requested axis.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const {min,max,floor,abs}=Math
export function pavement(){
 const a=readFileSync(new URL('../../dist/asphalt.bin',import.meta.url))
 const b=a[0]===31?gunzipSync(a):a,view=new DataView(b.buffer,b.byteOffset)
 const n=view.getUint32(0,true),grid=new Map()
 const m=32,cell=(x,z)=>x*10000+z
 let off=4
 for(let i=0;i<n;i++){
  const x=view.getInt16(off,true),z=view.getInt16(off+2,true),N=view.getUint32(off+4,true)*3
  off+=8
  const v=new Int16Array(b.buffer,b.byteOffset+off,3*N)
  off+=6*N
  for(let j=0;j<3*N;j+=9){
   const type=v[j+2]
   if(type===0||type===4)continue
   const x1=x+v[j]/100,z1=z+v[j+1]/100,x2=x+v[j+3]/100,z2=z+v[j+4]/100,x3=x+v[j+6]/100,z3=z+v[j+7]/100
   const p=[type,x1,z1,x2,z2,x3,z3]
   const X=floor((max(x1,x2,x3)+17)/m),Z=floor((max(z1,z2,z3)+17)/m)
   for(let u=floor((min(x1,x2,x3)-17)/m);u<=X;u++)for(let r=floor((min(z1,z2,z3)-17)/m);r<=Z;r++){
    const k=cell(u,r)
    if(!grid.has(k))grid.set(k,[])
    grid.get(k).push(p)
   }
  }
 }
 function intervals(x,z,dx,dz,only=0){
  const set=grid.get(cell(floor(x/m),floor(z/m)))
  if(!set)return []
  const list=[]
  for(const t of set){
   if(only&&t[0]!==only)continue
   const a=(t[1]-x)*dx+(t[2]-z)*dz,c=(t[3]-x)*dx+(t[4]-z)*dz,d=(t[5]-x)*dx+(t[6]-z)*dz
   if(a<=0&&c<=0&&d<=0||a>0&&c>0&&d>0)continue
   const l=(t[2]-z)*dx-(t[1]-x)*dz,y=(t[4]-z)*dx-(t[3]-x)*dz,r=(t[6]-z)*dx-(t[5]-x)*dz
   const A=l+(y-l)*a/(a-c),B=y+(r-y)*c/(c-d),C=r+(l-r)*d/(d-a)
   const i=(a<=0)!==(c<=0)?A:C,j=(c<=0)!==(d<=0)?B:C
   if(min(i,j)>17||max(i,j)<-17)continue
   list.push([t[0],min(i,j),max(i,j)])
  }
  list.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  const out=[]
  for(const [k,y,x]of list){
   const item=out.at(-1)
   if(item&&k===item[0]&&y-item[2]<.228)item[2]=max(x,item[2])
   else out.push([k,y,x])
  }
  return out
 }
 function road(q){
  const sides=intervals(q.x,q.z,q.dx,q.dz,1)
  return sides.find(([k,l,r])=>l<.1&&r>-.1)
 }
 // Build a smaller lookup only for areas used by the offline curb fitter.
 const dots=new Map()
 function surface(x,z){
  const i=floor(x/4),j=floor(z/4),key=cell(i,j)
  let area=dots.get(key)
  if(!area){
   const set=grid.get(cell(floor(x/m),floor(z/m)))||[]
   const U=4*i,V=4*j
   area=set.filter(t=>t[0]<=5&&max(t[1],t[3],t[5])>=U&&max(t[2],t[4],t[6])>=V&&min(t[1],t[3],t[5])<=U+4&&min(t[2],t[4],t[6])<=V+4)
   dots.set(key,area)
  }
  let result=0
  for(const [k,a,b,c,d,e,f] of area){
   const u=(c-a)*(z-b)-(d-b)*(x-a),v=(e-c)*(z-d)-(f-d)*(x-c),w=(a-e)*(z-f)-(b-f)*(x-e)
   if(min(u,v,w)>-1e-9||max(u,v,w)<1e-9){
    if(k===1)return 1
    result=k
   }
  }
  return result
 }
 return {intervals,road,surface}
}
