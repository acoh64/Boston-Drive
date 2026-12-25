import * as T from 'three'
import {staticGeometry} from './staticBuffers.js'
import {drape} from './relief.js'

// Building-local X right, Z toward the street. Keep the absolute elevation
// of survey vertices, and use relative heights on paths, curbs and furniture.
export function site(B,g,X,Z,angle=0){
 const c=Math.cos(angle),s=Math.sin(angle)
 const world=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
 function local(x,z){return [c*(x-X)+s*(z-Z),-s*(x-X)+c*(z-Z)]}
 const Y=(x,z)=>g.height(...world(x,z))
 const F=(x,z,u=1,v=0,y=0)=>B.frame(...world(x,z),u*c-v*s,v*c+u*s,y)
 const ground=(x,z,u=1,v=0)=>F(x,z,u,v,Y(x,z))
 function surface(points,tint,texture=4,lift=.016,repeat=2.83){
  const pts=points.map(([x,z])=>world(x,z))
  const tri=T.ShapeUtils.triangulateShape(pts.map(([x,z])=>new T.Vector2(x,z)),[])
  // Clip to each elevation triangle so the walk stays under a wheel even
  // at an abrupt change of grade.
  const emit=drape((p,n)=>{
   const v=[],uv=[]
   for(let i=0;i<n;i+=2){
    const x=p[i],z=p[i+1]
    v.push([x,g.height(x,z)+lift,z])
    const [a,b]=local(x,z);uv.push([a/repeat,b/repeat])
   }
   for(let j=1;j+1<v.length;j++)B.poly([v[0],v[j],v[j+1]],tint,texture,[...uv[0],...uv[j],...uv[j+1]])
  },g.height.level)
  for(const [a,b,c]of tri)emit(...pts[a],...pts[b],...pts[c])
 }
 function path(x,z,X,Z,w,tone,t=4,level=.027){
  const s=.5*w/(Math.hypot(X-x,Z-z)||1),a=(Z-z)*s,b=(x-X)*s
  surface([[x+a,z+b],[X+a,Z+b],[X-a,Z-b],[x-a,z-b]],tone,t,level)
 }
 function line(x,z,X,Z,w,h,y,color,texture=0){
  const d=Math.hypot(X-x,Z-z)
  if(d<.02)return
  ground((x+X)/2,(z+Z)/2,(X-x)/d,(Z-z)/d).block(0,y,0,d,h,w,color,texture)
 }
 function tree(x,z,size,shade=0xa6b557,raise=0){
  const [a,b]=world(x,z)
  const r=g.planted??=[]
  r.push({x:a,z:b,s:size,y:raise,c:shade,a:Math.sin(x+z)*3})
 }
 function clear(test){
  const previous=g.clearFixture
  g.clearFixture=(x,z)=>previous?.(x,z)||test(...local(x,z))
 }
 function light(scene,x,z,y,color=0xffdbaa,power=.64){
  const [X,Z]=world(x,z),a=scene.userData.streetLights??=[]
  a.push({x:X,z:Z,y:g.height(X,Z)+y,color,power})
 }
 function post(x,z,r=.26){
  const [a,b]=world(x,z);g.addPost(a,b,r)
 }
 // Park nose-in toward local -Z. The traffic pool renders and simulates
 // each one, so these can actually be bumped and moved.
 function park(x,z,offset=0,kind=0,paint){
  const [X,Z]=world(x,z)
  const lot=g.offStreet??=[]
  lot.push({x:X,z:Z,yaw:offset-angle,kind,paint})
 }
 return {world,local,Y,F,ground,surface,path,line,tree,clear,post,light,park}
}
export function bench(f,x=0,z=0,w=2.012,shade=0xa87043,iron=0x33403f){
 for(const s of [-1,1]){
  const q=x+s*w*.395
  f.block(q,-.11,z,.066,.563,.404,iron)
  f.block(q,.37,z,.091,.082,.596,iron)
  f.beam([q,.427,z-.24],[q,.928,z-.332],.035,iron)
  f.beam([q,.451,z+.135],[q,.658,z+.124],.021,iron)
  f.beam([q,.658,z+.124],[q,.658,z-.23],.031,iron)
 }
 for(let i=0;i<5;i++)f.block(x,.443,z-.211+i*.106,w,.053,.09,shade)
 for(let i=0;i<3;i++)f.block(x,.548+i*.118,z-.245-i*.021,w,.096,.054,shade)
}
export function areaDetail(scene,name,x,z,r,group){
 const root=new T.LOD()
 root.name=name
 const meshes=group.children.slice()
 for(const m of meshes)m.traverse(o=>{if(o.geometry&&!o.isSprite&&!o.isInstancedMesh&&!o.userData.animated)staticGeometry(o.geometry)})
 root.update=cam=>{
  const e=cam.matrixWorld.elements
  group.visible=(x-e[12])**2+(z-e[14])**2<r*r
 }
 root.add(group);scene.add(root)
 return root
}

// Layered, inclined sprays cut out of the foliage tile. The solid core
// stays in shadow and prevents gaps when looking down from a chase camera.
export function shrub(B,f,x,y,z,w,h,color,seed=0,layers=7){
 const {cos,sin,PI}=Math
 const r=.5*w
 f.lathe(x,z,[[.46*r,y-.05],[.81*r,y+h*.41],[.735*r,y+h*.69],[.111*r,y+h*.89],[.013,y+h*.884]],color,6,4)
 for(let i=0;i<layers;i++){
  const a=i*2*PI/layers+seed,b=sin(4.512*i+seed)
  const cx=x+cos(a)*r*.564,cz=z+sin(a)*r*.564
  const point=(u,v)=>{
   const side=u*r*(.653+.094*b),dep=r*(.13+v*.181)
   return f.p(cx+cos(a)*dep+sin(a)*side,y+h*(v*.575+.494+b*.048),cz+sin(a)*dep-cos(a)*side)
  }
  B.poly([point(-1,-1),point(1,-1),point(1,1),point(-1,1)],color,15,null,[.64,.61,1.52+b*.17,1.4])
 }
 for(let j=0;j<2;j++){
  const point=(u,v)=>f.p(x+u*r*.848,y+h*(.79+j*.074+u*.096),z+v*r*.839)
  B.poly([point(-1,-1),point(1,-1),point(1,1),point(-1,1)],color,15,null,1.422)
 }
}
