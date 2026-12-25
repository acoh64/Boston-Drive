import * as T from 'three'
import {drape} from '../relief.js'

const lateral=[-1.7,-.7875,0,.7875,1.7]
const longitudinal=[-3.1,-2.23,-1.3575,0,1.3575,2.23,3.1]

// Keep the contact shadow in the car's visibility group (including the
// rear-view mirror), but follow the pavement independently of the springs.
export function roadShadow(root,map){
 const geometry=new T.BufferGeometry()
 // The 3.4 × 6.2 m footprint spans less than 12 m along each of the
 // terrain grid's three cutting axes. Each triangle can split at most
 // three times, giving at most 16 convex polygons of up to six corners.
 const buffer=(n,size)=>new T.BufferAttribute(new Float32Array(n*size),size).setUsage(T.DynamicDrawUsage)
 const pos=buffer(96,3),uv=buffer(96,2)
 const index=new T.BufferAttribute(new Uint16Array(192),1).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',pos);geometry.setAttribute('uv',uv);geometry.setIndex(index)
 geometry.setDrawRange(0,0)
 geometry.boundingSphere=new T.Sphere(new T.Vector3(),4.2)
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map,transparent:true,alphaTest:1/255,depthWrite:false,
  polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-1}))
 mesh.name='Tire contact';mesh.renderOrder=-1
 root.add(mesh)
 const center=root.position
 let c,s,height,n,k
 function triangle(a,b,d){
  index.array[k++]=a;index.array[k++]=b;index.array[k++]=d
 }
 function vertex(u,v,x,z){
  pos.setXYZ(n,u,height(x,z)-center.y+.0025,v)
  uv.setXY(n++,.5+u/3.4,.5-v/6.2)
 }
 const cut=drape((poly,count)=>{
  const first=n
  for(let i=0;i<count;i+=2){
   const x=poly[i],z=poly[i+1],dx=x-center.x,dz=z-center.z
   if(i>=4)triangle(first,n-1,n)
   vertex(c*dx-s*dz,s*dx+c*dz,x,z)
  }
 })
 // Reuse the actual bridge faces. Interpolating a new surface between
 // wheel samples can cut across the opposite side of a sharp crest.
 // The decal clamps to transparent texels outside its footprint.
 const panels=new Set()
 function deck(){
  // While straddling a ramp edge, use the mixed height grid below so
  // the tires beyond the last deck face retain their shadow too.
  for(let i=0;i<4;i++){
   const u=i%2?.94:-.94,v=i<2?-1.55:1.55
   if(!height.contains(center.x+c*u+s*v,center.z-s*u+c*v))return false
  }
  height.faces(center.x,center.z,3.54,panels)
  for(const q of panels){
   // A single interchange can have multiple arms over the same spot.
   if(Math.min(q[1],q[4],q[7],q[10])>center.y+1.5||
      Math.max(q[1],q[4],q[7],q[10])<center.y-1.5)continue
   let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
   if(n+4>pos.count){n=k=0;return false}
   for(let j=0;j<4;j++){
    const x=q[j*3]-center.x,z=q[j*3+2]-center.z
    const u=c*x-s*z,v=s*x+c*z
    x0=Math.min(x0,u);x1=Math.max(x1,u);z0=Math.min(z0,v);z1=Math.max(z1,v)
    pos.setXYZ(n+j,u,q[j*3+1]-center.y+.0025,v)
    uv.setXY(n+j,.5+u/3.4,.5-v/6.2)
   }
   if(x0>1.7||x1< -1.7||z0>3.1||z1< -3.1)continue
   const up=(q[3]-q[0])*(q[8]-q[2])<(q[5]-q[2])*(q[6]-q[0])
   triangle(n,up?n+1:n+3,n+2)
   triangle(n,n+2,up?n+3:n+1)
   n+=4
  }
  return k>0
 }
 return driveHeight=>{
  // The parent uses YXZ. Undo only its pitch and roll in reverse order.
  const {x,y,z}=root.rotation
  mesh.rotation.set(-x,0,-z,'ZXY')
  c=Math.cos(y);s=Math.sin(y);height=driveHeight;n=k=0
  if(height.level){
   // Share the road's exact triangles across crests and diagonal grade
   // changes. A rigid quad clips into the asphalt even without body pitch.
   const X=center.x,Z=center.z,a=1.7*c,b=-1.7*s,u=3.1*s,v=3.1*c
   cut(X-a-u,Z-b-v,X-a+u,Z-b+v,X+a-u,Z+b-v)
   cut(X+a-u,Z+b-v,X-a+u,Z-b+v,X+a+u,Z+b+v)
  }else if(!height.faces||!deck()){
   // Tunnels and any unmeshed approaches expose a continuous profile.
   // Put samples directly under the four tires as well as the tail
   // and nose, where the grade can change sharply at a landing.
   for(let j=0;j<=6;j++)for(let i=0;i<=4;i++){
    const u=lateral[i],v=longitudinal[j]
    if(i&&j){
     triangle(n-6,n-1,n-5)
     triangle(n-5,n-1,n)
    }
    vertex(u,v,center.x+c*u+s*v,center.z-s*u+c*v)
   }
  }
  geometry.setDrawRange(0,k)
  index.needsUpdate=pos.needsUpdate=uv.needsUpdate=true
 }
}
