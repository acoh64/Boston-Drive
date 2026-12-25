import * as T from 'three'
import {wardrobe} from './body.js'
import {footShadow} from './detail/contact.js'
import {animator,width} from './pose.js'
const {cos,sin,PI}=Math
const bind=`
 attribute float crowdRow;
 attribute vec4 bindInfo;
 uniform highp sampler2D poses;
 varying float opacityOfPerson;
 vec4 poseData(int x){
  return texelFetch(poses,ivec2(x,int(crowdRow)),0);
 }
`
const frame=`
 vec4 wardrobeState=poseData(63);
 opacityOfPerson=wardrobeState.y;
 int garment=int(bindInfo.z);
 bool worn=(int(wardrobeState.x)&abs(garment))!=0;
 bool hide=garment!=0 && (garment>0)!=worn;
 int joint=int(bindInfo.x)*3;
 mat4 jointMotion=transpose(mat4(poseData(joint),poseData(joint+1),poseData(joint+2),vec4(0.,0.,0.,1.)));
`
const fit=`
 if(joint==3){
  vec4 face=poseData(61);
  float crown=max(0.,position.y-.15);
  transformed.x+=face.y*position.x*(1.-smoothstep(.012,.105,position.y))+face.w*crown;
  transformed.y+=face.x*bindInfo.w+face.z*crown;
 }
 transformed=(jointMotion*vec4(transformed,1.)).xyz;
`
// A swinging thigh can come through the front of an untucked shirt.
// Fit the top of the trousers inside the moving waist. Only the first
// 20 cm of the upper leg overlap the hem, so knees and feet stay put.
const drape=`
 if(wardrobeState.w>=100.&&(joint==6||joint==15)&&position.y>-.21){
  vec4 a=poseData(0),b=poseData(1),c=poseData(2);
  mat3 inverseWaist=mat3(a.xyz,b.xyz,c.xyz);
  vec3 offset=inverseWaist*(transformed-vec3(a.w,b.w,c.w));
  vec3 right=vec3(a.x,b.x,c.x),front=vec3(a.z,b.z,c.z);
  offset.x/=dot(right,right);
  float radius=length(offset.xz/vec2(.173,.111));
  float pull=(1./max(1.,radius)-1.)*smoothstep(-.157,-.054,offset.y);
  transformed+=pull*(right*offset.x+front*offset.z);
 }
`
const fade=`
 if(opacityOfPerson<.999 && fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>=opacityOfPerson) discard;
`
function skin(mat,tex,depth=false,hem=false){
 mat.onBeforeCompile=shader=>{
  shader.uniforms.poses={value:tex}
  shader.vertexShader=bind+shader.vertexShader
   .replace('#include <uv_vertex>','#include <uv_vertex>\n'+frame)
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n objectNormal=mat3(jointMotion)*objectNormal;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\n'+fit+(hem?drape:''))
   .replace('#include <project_vertex>','#include <project_vertex>\n if(hide)gl_Position=vec4(2.,2.,2.,1.);')
  if(!depth)shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',
   '#include <color_vertex>\n if(bindInfo.y>.5)vColor.rgb*=poseData(44+int(bindInfo.y)).rgb;')
  shader.fragmentShader='varying float opacityOfPerson;\n'+shader.fragmentShader
   .replace('#include <alphatest_fragment>',fade)
   .replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*.088;\n#include <opaque_fragment>')
 }
 mat.customProgramCacheKey=()=>(depth?'pedestrian caster':'pedestrian skin')+(hem?' · jersey':'')
 return mat
}
export function crowd(scene,limit,{name='Pedestrians',local=false,contrast=.62,kit}={}){
 const obj=new T.Object3D(),pools=[]
 const values=new Float32Array(limit*width*4)
 const tex=new T.DataTexture(values,width,limit,T.RGBAFormat,T.FloatType)
 const draw=animator(values,kit)
 function pool(geo,material,title,attr){
  geo.setAttribute(attr,new T.InstancedBufferAttribute(new Float32Array(limit),1).setUsage(T.DynamicDrawUsage))
  const mesh=new T.InstancedMesh(geo,material,limit)
  mesh.name=title;mesh.count=0;mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(mesh);pools.push(mesh)
  return mesh
 }
 const mat=skin(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),tex,false,kit?.shirts)
 const caster=skin(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide}),tex,true,kit?.shirts)
 mat.addEventListener('dispose',()=>{caster.dispose();tex.dispose()})
 kit?.print?.(mat)
 for(let i=0;i<3;i++){
  const mesh=pool(kit?.model?.(i)??wardrobe(i,kit),mat,name+' · '+['close','mid','far'][i],'crowdRow')
  mesh.customDepthMaterial=caster
  mesh.receiveShadow=i!==2;mesh.castShadow=i!==2&&!kit?.planar
  if(mesh.castShadow)mesh.userData.sunCaster=4
 }
 const contacts=!!contrast&&!kit?.model&&!kit?.rig&&!kit?.pose
 const {disk,shade}=footShadow(tex,contrast,contacts)
 const feet=pool(disk,shade,name==='Pedestrians'?'Pedestrian shadows':name+' · feet','pedAlpha')
 return (people,g,time)=>{
  for(const mesh of pools)mesh.count=0
  for(const p of people){
   if(p.alpha<.001)continue
   if(feet.count>=limit)break
   const {x,z,scale,yaw,range}=p
   const id=feet.count++
   const h=g.height,y=p.base??(h(x,z)+(p.cross?.012:p.cam?.052:.023))
   const u=cos(yaw),v=sin(yaw)
   const a=local?0:h(x+u*.5,z-v*.5)-h(x-u*.5,z+v*.5)
   const b=local?0:h(x-v*.5,z-u*.5)-h(x+v*.5,z+u*.5)
   draw(p,g,time,id,-b,a)
   const mesh=pools[range<17?0:range<42?1:2]
   const i=mesh.count++
   obj.position.set(x,y,z);obj.rotation.set(p.grade||0,yaw+PI,p.bank||0,'YXZ')
   obj.scale.setScalar(scale);obj.updateMatrix()
   mesh.setMatrixAt(i,obj.matrix)
   if(p.attach)p.attach(obj.matrix,values,id*width*4)
   mesh.geometry.attributes.crowdRow.setX(i,id)
   obj.position.y+=.013
   obj.rotation.set(p.grade?-p.grade:b,yaw,a,'YXZ')
   if(contacts)obj.scale.set(scale,1,scale)
   else obj.scale.set(.476*scale,1,.554*scale)
   obj.updateMatrix()
   feet.setMatrixAt(id,obj.matrix);feet.geometry.attributes.pedAlpha.setX(id,p.alpha)
  }
  if(feet.count)tex.needsUpdate=true
  for(const m of pools)if(m.count){
   for(const attr of [m.instanceMatrix,m.geometry.attributes[m===feet?'pedAlpha':'crowdRow']]){
    attr.clearUpdateRanges();attr.addUpdateRange(0,m.count*attr.itemSize);attr.needsUpdate=true
   }
  }
 }
}
