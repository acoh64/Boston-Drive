import * as T from 'three'
import {course} from '../../course.js'
import {shelters,site} from '../sunlit/layout.js'

const {abs,min,max,ceil,floor}=Math
const pixels=5
const scaleY=8

// One byte per horizontal 20 cm cell. Heights are measured above the
// local platform in eighths of a metre. Zero means open to the sky.
function raster(data,width,height,a,b,h,A,B,H,x,z,y){
 const sx=A-a,sz=B-b,tx=x-a,tz=z-b
 const det=sx*tz-sz*tx
 // Skip vertical panes, very thin pipes and fasteners.
 if(abs(det)<.235)return
 const lo=max(0,ceil(min(a,A,x)-.5)),hi=min(width-1,floor(max(a,A,x)-.5))
 const top=max(0,ceil(min(b,B,z)-.5)),end=min(height-1,floor(max(b,B,z)-.5))
 const u=tz/det,v=-tx/det,p=-sz/det,q=sx/det
 const dy=H-h,DY=y-h
 for(let j=top;j<=end;j++){
  const t=j+.5-b
  let lambda=(lo+.5-a)*u+t*v,mu=(lo+.5-a)*p+t*q
  for(let i=lo,k=lo+j*width;i<=hi;i++,k++,lambda+=u,mu+=p){
   if(lambda<-.00001||mu<-.00001||lambda+mu>1.00001)continue
   const code=ceil(h+dy*lambda+DY*mu)
   if(code>data[k])data[k]=min(255,code)
  }
 }
}

// Motorways span the west end of Airport and parts of Sullivan Square
// and Community College. Resolve the same grades as their road decks,
// keeping the other side of the street exposed. No deck searches occur
// in the particle loop or after this brief construction pass.
function overhangs(g,s,draw){
 const {stop}=s
 function deck(arm,w,level){
  function section(d){
   const p=arm.sample(d,0,.998),x=p.dz*w,z=-p.dx*w
   const y=level(p.x,p.z,d)
   return [[p.x+x,y,p.z+z],[p.x-x,y,p.z-z]]
  }
  for(const {x,z,len,d} of arm.points){
   if(!len||abs(x-s.x)>145+len||abs(z-s.z)>145+len)continue
   const count=ceil(len/3.858)
   let a=section(d)
   for(let i=1;i<=count;i++){
    const b=section(d+len*i/count)
    draw(a[0],a[1],b[1],b[0])
    a=b
   }
  }
 }
 if(stop.id==='sull'||stop.id==='ccmnl'){
  for(const group of g.north?.express||[])for(const arm of group.all){
   deck(arm,arm.w+.137,arm.grade)
  }
 }
 if(stop.id==='aport'&&g.nearest&&g.height){
  const roads=new Set()
  for(let d=stop.d-stop.half;d<stop.d+stop.half;d+=2.13){
   const p=s.path.sample(d),h=g.nearest(p.x,p.z,t=>!t.tube&&!t.bridge)
   if(h&&h.d<h.s.w&&h.s.road.t==='motorway')roads.add(h.s.road)
  }
  for(const r of roads)deck(course(r.p),r.w*.5+.48,g.height)
 }
}

export function stationTile(g,path,stop,root){
 const s=site(path,stop)
 const {u,v,x,z,y}=s
 const spans=shelters[stop.id]
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
 function include(a,c){
  l=min(l,a);r=max(r,a);t=min(t,c);b=max(b,c)
 }
 for(const [a,A,c,C] of spans){include(a,c);include(A,C)}
 const meshes=[]
 // The structural batch and glass survive the far LOD. Excluding the
 // detail child also keeps platform signs and lamps out of the mask.
 for(const obj of root?.children[0]?.children||[]){
  if(!obj.isMesh)continue
  const pos=obj.geometry.attributes.position?.array,idx=obj.geometry.index?.array
  if(!pos?.length||!idx?.length)continue
  const points=new Float32Array(pos.length)
  for(let i=0;i<pos.length;i+=3){
   const dx=pos[i]-x,dz=pos[i+2]-z
   const a=dx*u+dz*v,c=dz*u-dx*v
   points[i]=a;points[i+1]=c;points[i+2]=(pos[i+1]-y)*scaleY
   include(a,c)
  }
  meshes.push({points,idx})
 }
 const a=floor(l)-1,c=floor(t)-1
 const width=(ceil(r)-a+1)*pixels,height=(ceil(b)-c+1)*pixels
 const data=new Uint8Array(width*height)
 // A rectangular fallback also closes hairline seams between the
 // canopy segments. The higher vaults and glazed bridges win below.
 for(const [from,to,left,right,h] of spans){
  const x0=ceil((from-a)*pixels-.5),x1=ceil((to-a)*pixels-.5)
  const z0=ceil((left-c)*pixels-.5),z1=ceil((right-c)*pixels-.5)
  const code=ceil(h*scaleY)
  for(let j=z0;j<z1;j++)data.fill(code,j*width+x0,j*width+x1)
 }
 for(const {points:p,idx} of meshes){
  for(let i=0;i<p.length;i+=3){
   p[i]=(p[i]-a)*pixels;p[i+1]=(p[i+1]-c)*pixels
  }
  for(let i=0;i<idx.length;i+=3){
   const j=3*idx[i],k=3*idx[i+1],m=3*idx[i+2]
   if(max(p[j+2],p[k+2],p[m+2])<1.87*scaleY)continue
   raster(data,width,height,p[j],p[j+1],p[j+2],p[k],p[k+1],p[k+2],p[m],p[m+1],p[m+2])
  }
 }
 function local([X,Y,Z]){
  const dx=X-x,dz=Z-z
  return [(dx*u+dz*v-a)*pixels,(dz*u-dx*v-c)*pixels,(Y-y)*scaleY]
 }
 overhangs(g,s,(a,b,c,d)=>{
  const p=local(a),q=local(b),r=local(c),t=local(d)
  raster(data,width,height,...p,...q,...r)
  raster(data,width,height,...p,...r,...t)
 })
 const texture=new T.DataTexture(data,width,height,T.RedFormat)
 texture.name=stop.name+' · precipitation cover'
 texture.magFilter=texture.minFilter=T.NearestFilter
 texture.generateMipmaps=false;texture.needsUpdate=true
 const [x0,z0]=s.at(a,c)
 const origin=new T.Vector4(x0,z0,pixels/width,pixels/height)
 const axis=new T.Vector4(u,v,y,255/scaleY)
 function near(X,Z){
  const dx=X-x0,dz=Z-z0
  const A=dx*u+dz*v
  if(A< -26||A>width/pixels+26)return false
  const B=dz*u-dx*v
  return B>=-26&&B<=height/pixels+26
 }
 function level(X,Z){
  const dx=X-x0,dz=Z-z0
  const i=floor((dx*u+dz*v)*pixels),j=floor((dz*u-dx*v)*pixels)
  if(i<0||j<0||i>=width||j>=height)return -Infinity
  const code=data[j*width+i]
  return code?y+code/scaleY:-Infinity
 }
 return {texture,origin,axis,near,level}
}
