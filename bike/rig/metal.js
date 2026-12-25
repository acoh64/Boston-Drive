// Shapes are authored in bike space, in metres. Everything moving as a
// unit shares one indexed buffer, including the small painted details.
import * as T from 'three'

export const V=(...p)=>new T.Vector3(...p)
export const {PI,sin,cos}=Math,turn=2*PI
export const blue=0x066ecc,deep=0x064e98,sky=0x31b5ea,ink=0x141e2b
export const iron=0x343e48,graphite=0x535e68,steel=0xa1b0ba,bright=0xdde6e7,amber=0xff922a
export const axle=.555,radius=.343,hub=[0,radius,-axle],pivot=[0,.291,.097],arm=.165
export const post=[0,.874,.273],hand=[.282,1.14,-.311]

const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,14,10)
const pipes=new Map(),palette=new Map()
const unit=V(0,1,0),p=V(),d=V(),q=new T.Quaternion(),angle=new T.Euler()
function color(c){
 if(!palette.has(c))palette.set(c,new T.Color(c))
 return palette.get(c)
}
export function group(parent,name,at=[0,0,0]){
 const g=new T.Group()
 g.name=name
 g.position.fromArray(at)
 parent.add(g)
 return g
}
export class Metal {
 constructor(){
  this.pos=[]
  this.index=[]
  this.uv=[]
  this.rgb=[]
 }
 v(c,x,y,z,u=988,v=990){
  const {r,g,b}=color(c)
  this.rgb.push(r,g,b)
  this.uv.push(u/1024,1-v/1024)
  this.pos.push(x,y,z)
  return this.pos.length/3-1
 }
 stamp(geo,c,x,y,z,w=1,h=1,l=1,rot=null){
  const start=this.pos.length/3,a=geo.attributes.position
  for(let i=0;i<a.count;i++){
   p.fromBufferAttribute(a,i)
   p.set(p.x*w,p.y*h,p.z*l)
   if(rot)p.applyQuaternion(rot)
   this.v(c,p.x+x,p.y+y,p.z+z)
  }
  for(const i of geo.index.array)this.index.push(i+start)
 }
 box(c,x,y,z,w,h,l,rx=0,ry=0,rz=0){
  this.stamp(cube,c,x,y,z,w,h,l,q.setFromEuler(angle.set(rx,ry,rz)))
 }
 ball(c,x,y,z,w,h=w,l=w,rx=0,ry=0,rz=0){
  this.stamp(sphere,c,x,y,z,w,h,l,q.setFromEuler(angle.set(rx,ry,rz)))
 }
 rod(c,a,b,r,n=10){
  let pipe=pipes.get(n)
  if(!pipe){pipe=new T.CylinderGeometry(1,1,1,n);pipes.set(n,pipe)}
  d.fromArray(b).sub(p.fromArray(a))
  const len=d.length()
  if(len<1e-7)return
  q.setFromUnitVectors(unit,d.normalize())
  this.stamp(pipe,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,r,q)
 }
 x(c,x,y,z,r,len,n=16){
  this.rod(c,[x-len/2,y,z],[x+len/2,y,z],r,n)
 }
 tube(c,r,points,segments=points.length*3,n=8,loop=false){
  const path=new T.CatmullRomCurve3(points.map(a=>V(...a)),loop)
  const geo=new T.TubeGeometry(path,segments,r,n,loop)
  this.stamp(geo,c,0,0,0)
  geo.dispose()
 }
 // Spin an axial section around X. The zero angle points straight up.
 sweep(c,y,z,profile,from=0,to=turn,N=64){
  const m=profile.length,circle=to-from===turn
  for(let i=0;i<=(circle?N-1:N);i++){
   const t=from+(to-from)*i/N
   for(let j=0;j<m;j++){
    const [x,r]=profile[j],k=this.v(c,x,y+r*cos(t),z+r*sin(t))
    if(j===m-1)continue
    const next=circle&&i===N-1?k-(N-1)*m:k+m
    this.index.push(k,next,k+1,k+1,next,next+1)
   }
  }
 }
 face(c,points){
  const first=this.pos.length/3
  for(const pt of points){
   const i=this.v(c,...pt)
   if(i>first+1)this.index.push(first,i-1,i)
  }
 }
 print([u,v,w,h],pos,right,up,c=0xffffff){
  const start=this.pos.length/3
  for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
   const pt=k=>pos[k]+right[k]*(a-.5)+up[k]*(b-.5)
   this.v(c,pt(0),pt(1),pt(2),u+a*w,v+(1-b)*h)
  }
  this.index.push(start,start+1,start+2,start,start+2,start+3)
 }
 attach(parent,name,material,shadow=true){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
  g.setIndex(this.index)
  g.computeVertexNormals()
  g.computeBoundingSphere()
  const mesh=new T.Mesh(g,material)
  mesh.name=name
  mesh.receiveShadow=true
  if(shadow){
   mesh.castShadow=true
   mesh.userData.sunCaster=4
  }
  parent.add(mesh)
  return mesh
 }
}
