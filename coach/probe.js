import * as T from 'three'
import {air} from '../atmosphere.js'
import {renderNearby} from '../daylight/skyline.js'

// Overlapping 102 degree views in one target with independent depth,
// timestamps and parallax. Mipped glass stays legible as painted stripes
// and branches move over the sheet metal.
const side=256,angle=102
const axes=[
 [1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]
].map(v=>new T.Vector3(...v))
const {hypot,min,max,abs}=Math
const start=.32,end=132
const mul=.5/Math.tan(angle*Math.PI/360)
export const panorama={
 bcCity:{value:null},bcDepth:{value:null},
 bcCapture:{value:axes.map(()=>new T.Vector4(0,0,0,0))},
 bcCenter:{value:new T.Vector4(0,0,0,0)}
}
export function aimFace(cam,i,pos){
 cam.position.copy(pos)
 cam.up.set(0,i===2||i===3?0:1,i===2?1:i===3?-1:0)
 cam.lookAt(pos.x+axes[i].x,pos.y+axes[i].y,pos.z+axes[i].z)
 cam.updateMatrixWorld()
}

// Distant trees start outside a circle around the last forest update.
// Their billboards extend perpendicular to the eye-to-root direction,
// so no part of one can be closer in XZ than its root. Allow a metre for
// rounding and check the actual far corners, including both vertical faces.
const corner=new T.Vector3()
function beyondProbe(camera,banks){
 const {x,z}=camera.position,{center,mesh}=banks
 const u=mesh.material.uniforms,m=camera.projectionMatrix.elements
 if(m[2]||m[6]||u?.closeRange?.value!==center||!u.maxNear)return false
 const margin=Math.sqrt(u.maxNear.value)-hypot(x-center.x,z-center.y)-1
 if(!(margin>0))return false
 for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){
  corner.set(i,j,1).unproject(camera)
  if(!((corner.x-x)**2+(corner.z-z)**2<margin*margin))return false
 }
 return true
}

export function viewProbe(scene,renderer,car,fx,banks){
 const eye=new T.Vector3(),axis=new T.Vector3(),camera=new T.PerspectiveCamera(angle,1,start,end)
 camera.userData.reflection=true
 const halo=scene.getObjectByName('Vehicle lamp glow')
 const hold=[]
 scene.traverse(o=>{if(o.isLOD&&o.autoUpdate)hold.push(o)})
 const {bcCity,bcDepth,bcCapture,bcCenter}=panorama
 const faces=axes.map((dir,i)=>({i,dir,origin:bcCapture.value[i],last:-1e6,night:0,air:0}))
 let target,last=-1e6
 function unbind(){bcCity.value=null;bcDepth.value=null;bcCenter.value.w=0}
 function capture(face,now){
  if(!target){
   const w=side*3,h=side*2
   const depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
   target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,minFilter:T.LinearMipmapLinearFilter,
    generateMipmaps:true,depthTexture})
   target.scissorTest=true
  }
  const {i}=face
  aimFace(camera,i,eye)
  target.viewport.set((i%3)*side,i<3?0:side,side,side)
  target.scissor.copy(target.viewport)
  const saved=renderer.getRenderTarget(),shadow=renderer.shadowMap.needsUpdate
  const size=halo?.geometry.instanceCount
  const visible=car.root.visible
  const skip=banks?.mesh.visible&&!scene.overrideMaterial&&beyondProbe(camera,banks)
  for(const lod of hold)lod.autoUpdate=false
  try{
   if(skip)banks.mesh.visible=false
   car.root.visible=false
   if(halo&&halo.userData.traffic!=null)halo.geometry.instanceCount=halo.userData.traffic
   renderer.shadowMap.needsUpdate=false
   renderer.setRenderTarget(target)
   renderNearby(renderer,scene,camera)
  }finally{
   if(skip)banks.mesh.visible=true
   renderer.setRenderTarget(saved)
   renderer.shadowMap.needsUpdate=shadow
   car.root.visible=visible
   if(halo)halo.geometry.instanceCount=size
   for(const lod of hold)lod.autoUpdate=true
  }
  face.origin.set(eye.x,eye.y,eye.z,1)
  face.night=air.bdDark.value;face.air=air.bdOvercast.value
  last=now;face.last=now
 }
 function begin(cam,now,eligible,paced=false,surfaceBusy=false){
  unbind()
  if(!fx.active){target?.dispose();target=null;faces.forEach(f=>f.origin.w=0);return false}
  if(!eligible)return false
  eye.set(0,1.244,.109).applyQuaternion(car.root.quaternion).add(car.root.position)
  axis.subVectors(cam.position,eye)
  if(axis.lengthSq()>29*29)return false
  axis.normalize()
  let best,priority=.91
  for(const f of faces){
   const {origin:i,dir}=f,dt=now-f.last
   const moved=hypot(eye.x-i.x,eye.y-i.y,eye.z-i.z)
   const light=max(abs(f.night-air.bdDark.value),.7*abs(f.air-air.bdOvercast.value))
   if(dt>1650||moved>16||light>.162)i.w=0
   const urgency=i.w?max(dt/255,moved/2.38,light*8):23
   const visibility=f.i===3?.166:f.i===2?.817:.822+.47*abs(axis.dot(dir))
   const score=(urgency+min(dt*.00072,3.1))*visibility
   if(score>priority){best=f;priority=score}
  }
  // Reuse a fresh face while the street mirror is being updated. Invalid
  // faces (including after a teleport or lighting change) still go first.
  const interval=paced?(surfaceBusy?90:52):23
  const draw=!!best&&now-last>=(priority>13||paced&&!best.origin.w?10:interval)
  if(draw)capture(best,now)
  if(target){
   bcCenter.value.set(eye.x,eye.y,eye.z,1)
   bcDepth.value=target.depthTexture;bcCity.value=target.texture
  }
  return draw
 }
 return {begin,end:unbind,camera,faces}
}

export const sampleProbe=`
uniform highp sampler2D bcDepth;
uniform sampler2D bcCity;
uniform vec4 bcCapture[6],bcCenter;
vec2 bcLookup(vec3 R,int face){
 if(face<2)return vec2(face==0?R.z:-R.z,R.y);
 if(face<4)return vec2(R.x,face==2?R.z:-R.z);
 return vec2(face==4?-R.x:R.x,R.y);
}
vec4 bcImage(int face,float focal,vec3 p,vec3 r,float blur){
 vec4 eye=bcCapture[face];
 if(eye.w<.01)return vec4(0.);
 vec2 at=vec2(mod(float(face),3.),step(3.,float(face)));
 vec2 tile=vec2(.333333333,.5);
 vec2 xy=bcLookup(r,face)*(${mul}/focal)+.5;
 float border=max(abs(xy.x-.5),abs(xy.y-.5));
 float confidence=1.-smoothstep(.411,.492,border);
 if(confidence<.001)return vec4(0.);
 float z=textureLod(bcDepth,tile*(at+xy),.0).r;
 float depth=${start}/((1.-z)+z*${start/end});
 vec3 offset=p-eye.xyz;
 float side=face<2?offset.x:face<4?offset.y:offset.z;
 float front=mod(float(face),2.)<.5?side:-side;
 vec3 hit=offset+r*(max(.38,depth-front)/focal);
 vec2 u=bcLookup(hit,face)*(${mul}/depth)+.5;
 float shift=length(u-xy);
 xy+=clamp(u-xy,vec2(-.067),vec2(.067))*(1.-smoothstep(.065,.545,shift))*.87;
 float pad=.0055*exp2(blur);
 xy=clamp(xy,vec2(pad),vec2(1.-pad));
 vec3 image=textureLod(bcCity,tile*(at+xy),blur).rgb;
 return vec4(min(image,vec3(6.1)),1.)*confidence;
}
vec4 bcCityLight(vec3 p,vec3 ray,float blur){
 if(bcCenter.w<.5)return vec4(0.);
 float distance2=dot(p-bcCenter.xyz,p-bcCenter.xyz);
 if(distance2>27.*27.)return vec4(0.);
 vec3 a=abs(ray);
 float f=max(max(a.x,a.y),a.z);
 vec4 L=vec4(0.);
 if(a.x>f*.846)L+=bcImage(ray.x>0.?0:1,a.x,p,ray,blur);
 if(a.y>f*.846)L+=bcImage(ray.y>0.?2:3,a.y,p,ray,blur);
 if(a.z>f*.846)L+=bcImage(ray.z>0.?4:5,a.z,p,ray,blur);
 return L*(1.-smoothstep(38.,729.,distance2))/max(1.,L.a);
}
`
