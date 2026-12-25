// Light, closed surfaces for the film unit. A sweep may change shape at
// every sample while its indices, UVs, material and vertex buffers persist.
import * as T from 'three'
export {T}
export const {PI,cos,sin,max,min}=Math
export const tau=PI*2
export const v=(...p)=>new T.Vector3(...p)
export const navy=0x101e35,scarlet=0xb81e32,bone=0xe9e4d9,leather=0x25202a
export const up=v(0,1,0)
export function group(parent,name){
 const g=new T.Group()
 g.name=name
 parent.add(g)
 return g
}
export const material=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.76,envMapIntensity:.32,...extra})
export function add(parent,geo,mat,name){
 const m=new T.Mesh(geo,mat.isMaterial?mat:material(mat))
 m.name=name
 m.castShadow=m.receiveShadow=true
 parent.add(m)
 return m
}
export function oval(parent,mat,at,scale,name='Detail'){
 const mesh=add(parent,new T.SphereGeometry(1,28,16),mat,name)
 mesh.position.set(...at)
 mesh.scale.set(...scale)
 return mesh
}
export function cord(parent,mat,pts,radius,loop=false){
 const curve=new T.CatmullRomCurve3(pts.map(p=>v(...p)),loop)
 return add(parent,new T.TubeGeometry(curve,Math.max(8,pts.length*3),radius,8,loop),mat,'Trim')
}
export function paint(width,height,draw){
 const c=document.createElement('canvas')
 c.width=width;c.height=height
 draw(c.getContext('2d'),width,height)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=12
 return map
}
export function sweep(parent,name,mat,n,m){
 const geometry=new T.BufferGeometry(),uv=[],index=[]
 const pos=new T.BufferAttribute(new Float32Array((n+1)*(m+1)*3),3)
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  uv.push(i/n,j/m)
  const k=j*(n+1)+i
  if(i<n&&j<m)index.push(k,k+1,k+n+1,k+n+1,k+1,k+n+2)
 }
 geometry.setAttribute('position',pos)
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setIndex(index)
 const part=add(parent,geometry,mat,name)
 return (fn,seam=true)=>{
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const p=fn(i/n,j/m,j)
   pos.setXYZ(j*(n+1)+i,p.x,p.y,p.z)
  }
  pos.needsUpdate=true
  geometry.computeVertexNormals()
  if(seam){
   const buf=geometry.attributes.normal
   for(let j=0;j<=m;j++){
    const k=j*(n+1)
    const u=v().fromBufferAttribute(buf,k).add(v().fromBufferAttribute(buf,k+n)).normalize()
    buf.setXYZ(k,u.x,u.y,u.z);buf.setXYZ(k+n,u.x,u.y,u.z)
   }
  }
  geometry.computeBoundingSphere()
  return part
 }
}
export function lathe(parent,name,mat,sections,n=32){
 const geo=new T.LatheGeometry(sections.map(([y,r])=>new T.Vector2(r,y)),n)
 return add(parent,geo,mat,name)
}
export function profile(rows,t){
 let i=0
 while(i<rows.length-2&&rows[i+1][0]<t)i++
 const a=rows[i],b=rows[i+1]
 const s=min(1,max(0,(t-a[0])/(b[0]-a[0])))
 return a.slice(1).map((v,j)=>v+s*(b[j+1]-v))
}
// A spindle's local Y is along the limb from the proximal end.
export function link(mesh,start,end){
 mesh.position.copy(start)
 mesh.quaternion.setFromUnitVectors(up,end.clone().sub(start).normalize())
}
