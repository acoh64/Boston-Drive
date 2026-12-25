import * as T from 'three'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {batch} from './architectural.js'

// Share normals across adjacent rings of cast metal. Channel details and
// rubbed highlights share a rough bronze finish under the city's sky.
export function bronze(name,group){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.337,metalness:.742,side:T.DoubleSide,envMapIntensity:1.36})
 const B=batch(T,mat)
 function finish(){
  const m=B.mesh(name),geo=m.geometry
  geo.deleteAttribute('normal');geo.deleteAttribute('uv');geo.deleteAttribute('finishId')
  m.geometry=mergeVertices(geo,.0005)
  m.geometry.computeVertexNormals()
  geo.dispose()
  group.add(m)
  return m
 }
 return {B,finish}
}
// Elliptical cross-sections along a local axis. Each station specifies its
// centre and both radii so a cast figure can taper and bend as it goes.
const {sin,cos,PI}=Math
export function sculpture(B,f){
 function loft(axis,rings,color,n=12){
  let back
  for(const [x,y,z,a,b=a,tone=color,value=1]of rings){
   const row=[]
   for(let j=0;j<n;j++){
    const t=j*2*PI/n,u=cos(t)*a,v=sin(t)*b
    row.push(axis==='y'?f.p(x+u,y,z+v):axis==='z'?f.p(x+u,y+v,z):f.p(x,y+u,z+v))
   }
   if(back)for(let j=0;j<n;j++){
    const k=(j+1)%n
    if(axis==='y')B.poly([back[j],row[j],row[k],back[k]],tone,0,null,value)
    else B.poly([back[j],back[k],row[k],row[j]],tone,0,null,value)
   }
   back=row
  }
 }
 function oval(x,y,z,w,h,d,color,n=10,l=6){
  const ring=[]
  for(let i=0;i<=l;i++){
   const a=PI*i/l,r=sin(a)
   ring.push([x,y-cos(a)*h,z,w*r,d*r])
  }
  loft('y',ring,color,n)
 }
 return {loft,oval}
}
