import * as T from 'three'
import {renderNearby} from '../daylight/skyline.js'

const V=()=>new T.Vector3()

// Each span names the original glass insert in the cleaned, compact mesh.
// Use the door mirror's own position. A single bumper camera can't see
// the front half of a vehicle that is passing right next to the driver.
export const inserts=[
 {lo:14380,hi:14445,side:0,fov:18.1,azimuth:0,dip:.029,width:576,height:227},
 {lo:11461,hi:11677,side:-1,fov:36.8,azimuth:-.343,dip:.111,width:357,height:264},
 {lo:11800,hi:12015,side:1,fov:40.8,azimuth:.391,dip:.118,width:357,height:264}
]
export function mirrorProjection({side,fov,azimuth,dip,width,height}){
 const camera=new T.PerspectiveCamera(fov,width/height,.082,420)
 const eye=new T.Vector3(side*.966,side?1.219:1.398,side?-.589:.425)
 const rotation=new T.Quaternion().setFromEuler(new T.Euler(-dip,Math.PI+azimuth,0,'YXZ'))
 function aim(root){
  camera.position.copy(eye).applyQuaternion(root.quaternion).add(root.position)
  camera.quaternion.copy(root.quaternion).multiply(rotation)
  camera.updateMatrixWorld()
  return camera
 }
 return {camera,aim,eye}
}

export function insert(geometry,{lo,hi,side}){
 const p=geometry.attributes.position
 const zone=new T.Box3(),dot=new T.Vector3(),face=new T.BufferGeometry()
 const xyz=[],uv=[],idx=geometry.index.array
 for(let i=lo;i<=hi;i++)zone.expandByPoint(dot.fromBufferAttribute(p,i))
 const mid=zone.getCenter(V()),size=zone.getSize(V())
 for(let j=0;j<idx.length;j+=3){
  if(idx[j]<lo||idx[j]>hi)continue
  for(let k=j;k<j+3;k++){
   dot.fromBufferAttribute(p,idx[k])
   xyz.push(dot.x,dot.y,dot.z+.0019)
   // Mirrored horizontally. Slightly curved passenger glass covers a
   // wider angle at the outer edge. Allow for the rake of each door.
   const v=(dot.y-mid.y)/size.y
   const u=(dot.x-mid.x)/size.x+side*.013*v
   const r=side===1?.823+.267*(u*u+v*v):.964
   uv.push(.5-r*u,.5+r*v)
  }
 }
 face.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 face.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 return {face,mid}
}

// Only update the mirrors the current view can use. Give the oldest
// visible one the render slot, one at a time. A parked car in front
// of a busy crossing still sees other drivers behind it in real time.
export function liveMirrors(car,source){
 const root=car.root,local=new T.Group()
 const panels=inserts.map(def=>{
  const {face,mid}=insert(source,def)
  const {camera,aim}=mirrorProjection(def)
  const target=new T.WebGLRenderTarget(def.width,def.height)
  const tint=def.side?0xd6e8ef:0xdae5e1
  const mat=new T.MeshBasicMaterial({map:target.texture,color:tint,side:T.DoubleSide,fog:false})
  mat.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec2 p=(vMapUv-.5)*2.;
    diffuseColor.rgb*=1.-.178*dot(p,p);
    diffuseColor.rgb+=vec3(.008,.013,.018)*(.29+vMapUv.y);
   `)
  }
  mat.customProgramCacheKey=()=>'polished-mirror'
  const mesh=new T.Mesh(face,mat)
  local.add(mesh)
  return {def,mid,mesh,camera,aim,target,last:-1e7}
 })
 local.name='Three live mirrors'
 root.add(local)
 const p=V(),dir=new T.Quaternion()
 const rear=root.getObjectByName('rear'),trim=root.getObjectByName('trim')
 let active=false,last=-1e7
 function draw(scene,renderer,seat,now,cam){
  local.visible=seat
  if(!seat){active=false;return}
  if(now-last<12&&active)return
  let next,priority=0
  const scale=Math.tan(cam.fov*Math.PI/360)
  dir.copy(cam.quaternion).invert()
  for(const q of panels){
   p.copy(q.mid).applyQuaternion(root.quaternion).add(root.position).sub(cam.position).applyQuaternion(dir)
   const visible=p.z<-.02&&Math.abs(p.x)<-p.z*scale*cam.aspect+.14&&Math.abs(p.y)<-p.z*scale+.116
   if(!visible||!active)q.last=-1e7
   q.mesh.visible=visible
   const rank=(now-q.last)/(q.def.side?53:41)
   if(visible&&rank>=1&&rank>priority){priority=rank;next=q}
  }
  active=true
  if(!next)return
  last=next.last=now
  const previous=renderer.getRenderTarget(),shadow=renderer.shadowMap.needsUpdate
  const cabin=car.custom.group,rearOn=rear.visible,trimOn=trim.visible,show=cabin.visible
  local.visible=false;cabin.visible=false
  rear.visible=!next.def.side;trim.visible=false
  try{
   next.aim(root)
   renderer.shadowMap.needsUpdate=false
   renderer.setRenderTarget(next.target)
   renderNearby(renderer,scene,next.camera)
  }finally{
   renderer.setRenderTarget(previous)
   renderer.shadowMap.needsUpdate=shadow
   local.visible=true;cabin.visible=show
   rear.visible=rearOn;trim.visible=trimOn
  }
 }
 local.visible=false
 return draw
}
