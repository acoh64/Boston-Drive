import * as T from 'three'
import {shelters} from '../sunlit/layout.js'
import {stationTile} from './roof.js'

const {abs,cos,sin,tan}=Math
const capacity=12
const padding=.17

// Both the row of rain streaks and the train poses use world coordinates.
// Suppress individual flakes in covered space. An observer beneath the
// roof should still see the snowfall outside and through open train doors.
const glsl=`
uniform sampler2D bdRailRoof;
uniform vec4 bdRailBounds,bdRailAxis;
uniform int bdRailCars;
uniform vec4 bdRailPose[${capacity}],bdRailShape[${capacity}];
bool railSheltered(vec3 p){
 bool masked=false;
 if(bdRailBounds.z>0.){
  vec2 off=p.xz-bdRailBounds.xy;
  vec2 t=vec2(dot(off,bdRailAxis.xy),dot(off,vec2(-bdRailAxis.y,bdRailAxis.x)))*bdRailBounds.zw;
  if(all(greaterThanEqual(t,vec2(0.)))&&all(lessThan(t,vec2(1.)))){
   float roof=texture2D(bdRailRoof,t).r;
   if(roof>0.&&p.y<=bdRailAxis.z+roof*bdRailAxis.w+${padding})masked=true;
  }
 }
 for(int i=0;i<${capacity};i++){
  if(i>=bdRailCars)break;
  vec4 car=bdRailPose[i],box=bdRailShape[i];
  vec2 delta=p.xz-car.xy;
  float along=dot(delta,box.xy),side=dot(delta,vec2(-box.y,box.x));
  if(abs(along)>box.z||abs(side)>box.w)continue;
  float h=p.y-car.z-along*car.w;
  if(h>.35&&h<3.78)masked=true;
 }
 return masked;
}`

// Call after buildStations and before immutable geometry is uploaded.
// All textures and uniform arrays are reused throughout the session.
export function stationWeather(g,roots=[]){
 const network=g.rapid
 if(!network?.other?.length)return null
 const tiles=[]
 for(const {path} of network.other)for(const stop of path.stops){
  if(!stop.outdoor||!shelters[stop.id])continue
  const root=roots.find(r=>r.name.startsWith(stop.name+' ·'))
  tiles.push(stationTile(g,path,stop,root))
 }
 if(!tiles.length)return null
 const lines=network.all||network.other
 const pose=new Float32Array(4*capacity),shape=new Float32Array(4*capacity)
 const uniforms={
  bdRailRoof:{value:tiles[0].texture},bdRailAxis:{value:new T.Vector4()},
  bdRailBounds:{value:new T.Vector4(0,0,0,0)},bdRailCars:{value:0},
  bdRailPose:{value:pose},bdRailShape:{value:shape}
 }
 let active=null
 function update({x,y,z}){
  if(!active?.near(x,z)){
   if(active){active=null;uniforms.bdRailBounds.value.z=0}
   for(const tile of tiles){
    if(!tile.near(x,z))continue
    active=tile
    uniforms.bdRailRoof.value=tile.texture
    uniforms.bdRailAxis.value.copy(tile.axis)
    uniforms.bdRailBounds.value.copy(tile.origin)
    break
   }
  }
  let count=0
  // A particle can be visible only within 25 m of the camera. A six-car
  // train usually contributes two or three cars to that volume. Use
  // each car's own axis and grade in curves and at tunnel approaches.
  for(const line of lines){
   if(!line.trains)continue
   const L=line.path.layout
   const half=(L?.half??10.375)+.046,side=(L?.halfWidth??1.51)+.054
   const reach=(half+25.5)**2
   for(const t of line.trains){
    if(!t.cars)continue
    for(const p of t.cars){
     if(!p||abs(x-p.x)>36||abs(y-p.y)>15.4||(p.x-x)**2+(p.z-z)**2>reach)continue
     const k=4*count
     pose[k]=p.x;pose[k+1]=p.z;pose[k+2]=p.y;pose[k+3]=tan(p.pitch||0)
     shape[k]=cos(p.heading);shape[k+1]=sin(p.heading);shape[k+2]=half;shape[k+3]=side
     if(++count===capacity){uniforms.bdRailCars.value=count;return}
    }
   }
  }
  uniforms.bdRailCars.value=count
 }
 function covered(x,y,z){
  if(active&&y<=active.level(x,z)+padding)return true
  for(let i=0;i<4*uniforms.bdRailCars.value;i+=4){
   const dx=x-pose[i],dz=z-pose[i+1]
   const a=dx*shape[i]+dz*shape[i+1],b=dz*shape[i]-dx*shape[i+1]
   if(abs(a)>shape[i+2]||abs(b)>shape[i+3])continue
   const h=y-pose[i+2]-a*pose[i+3]
   if(h>.35&&h<3.78)return true
  }
  return false
 }
 function dispose(){for(const tile of tiles)tile.texture.dispose()}
 return {uniforms,glsl,update,covered,dispose}
}
