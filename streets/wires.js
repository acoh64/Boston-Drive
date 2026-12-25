import * as T from 'three'
import {air} from '../atmosphere.js'
import {nearby} from '../nearby.js'
import {sockets} from './iron.js'

// A single camera-facing strip repeated for each overhead cable. Anchor
// both ends on the actual ceramic seats even at a changing street grade.
// Keep subpixel wires quiet with coverage, including in the rear mirror.
const vertex=`
 attribute vec4 feed,drop;
 uniform vec2 viewportSize,lineWind;
 uniform float lineTime;
 varying vec2 edge;
 varying float opacity;
 void main(){
  float u=position.x;
  float sag=feed.w;
  vec3 chord=drop.xyz-feed.xyz;
  float wave=sin(.017*feed.x+.024*feed.z+lineTime*1.493);
  vec2 wind=.013*(.73+.12*wave)*lineWind;
  vec3 bow=vec3(wind.x,-1.,wind.y)*sag*4.;
  vec3 p=mix(feed.xyz,drop.xyz,u)+bow*(u*(1.-u));
  vec4 v=viewMatrix*vec4(p,1.);
  vec4 q=projectionMatrix*v;
  vec4 tangent=projectionMatrix*(viewMatrix*vec4(chord+bow*(1.-2.*u),0.));
  vec2 dir=viewportSize*(tangent.xy*q.w-q.xy*tangent.w);
  vec2 normal=vec2(-dir.y,dir.x)*inversesqrt(max(dot(dir,dir),.000001));
  float w=drop.w*viewportSize.y*projectionMatrix[1][1]*.5/max(.21,q.w);
  float extent=max(.55,w)+.5;
  q.xy+=normal*position.y*extent*2.*q.w/viewportSize;
  edge=vec2(position.y*extent,max(.55,w));
  opacity=clamp(.17+w*1.49,0.,.949)*(1.-smoothstep(79.,158.,length(p-cameraPosition)));
  gl_Position=q;
 }`
const fragment=`
 varying vec2 edge;
 varying float opacity;
 void main(){
  float feather=smoothstep(-.49,.49,edge.y-abs(edge.x));
  gl_FragColor=vec4(.014,.017,.02,feather*opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`

export function lug(p,i){
 const [u,h]=sockets[i]
 return [p.x+u*Math.sin(p.a),p.y+h,p.z+u*Math.cos(p.a)]
}

export function lines(scene,runs){
 const grid=nearby(runs,85)
 const capacity=1260,resolution=17
 const geo=new T.InstancedBufferGeometry()
 const pos=[],idx=[]
 for(let i=0;i<=resolution;i++){
  const t=i/resolution,k=2*i
  pos.push(t,-1,0,t,1,0)
  if(i)idx.push(k-2,k,k-1,k-1,k,k+1)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setIndex(idx)
 function attr(id){
  const a=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4)
  a.setUsage(T.DynamicDrawUsage)
  geo.setAttribute(id,a)
  return a
 }
 const feed=attr('feed'),drop=attr('drop')
 const view=new T.Vector4(),viewportSize=new T.Vector2(1920,1080)
 const mesh=new T.Mesh(geo,new T.ShaderMaterial({
  uniforms:{viewportSize:{value:viewportSize},lineWind:air.bdWind,lineTime:air.bdTime},
  vertexShader:vertex,fragmentShader:fragment,
  transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true
 }))
 mesh.onBeforeRender=renderer=>{
  renderer.getCurrentViewport(view)
  viewportSize.set(view.z,view.w)
 }
 mesh.name='Service drops and overhead cables'
 mesh.frustumCulled=false
 scene.add(mesh)
 function fill(x,z){
  let j=0
  for(const q of grid.within(x,z,193)){
   if(j+sockets.length>capacity)break
   for(let i=0;i<sockets.length;i++){
    const a=lug(q.a,i),b=lug(q.b,i)
    const sag=Math.min(1.633,q.len*[.018,.019,.018,.026,.029][i])
    feed.setXYZW(j,...a,sag)
    drop.setXYZW(j,...b,i<3?.012:i===3?.023:.018)
    j++
   }
  }
  geo.instanceCount=j
  mesh.visible=j>0
  if(j)for(const a of [feed,drop]){
   a.clearUpdateRanges()
   a.addUpdateRange(0,j*4)
   a.needsUpdate=true
  }
 }
 geo.instanceCount=0
 return {fill,mesh,capacity,grid}
}
