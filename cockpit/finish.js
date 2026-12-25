import * as T from 'three'
import {air} from '../atmosphere.js'

// The street shadow map covers 130 m. A 5 cm texel can't shade the spokes
// or cowl. A small, lazy second pass stays fixed in the local car frame.
// Driving in a straight line under trees reuses this projection.
export function sunMask(rendered,root){
 const target=new T.WebGLRenderTarget(1280,1280,{depthTexture:new T.DepthTexture(1280,1280,T.UnsignedIntType)})
 const flat=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})
 const shade=new T.Scene(),copies=[]
 const sun=new T.OrthographicCamera(-1.39,1.39,1.39,-1.39,.04,6.4)
 const direction=new T.Vector3(),lastDirection=new T.Vector3(),local=new T.Matrix4(),projection=new T.Matrix4()
 const inv=new T.Matrix4(),q=new T.Quaternion(),center=new T.Vector3(0,1.02,-.27)
 const controls={bdCarDepth:{value:target.depthTexture},bdCabMatrix:{value:projection},bdCabInv:{value:inv},bdCabLight:{value:0}}
 let steer=9,last=-1e6,latestStamp
 function copy(o){
  if(!o.isMesh||o.material.transparent)return
  const twin=new T.Mesh(o.geometry,flat)
  twin.matrixAutoUpdate=false
  shade.add(twin);copies.push([o,twin])
 }
 for(const mesh of root.children)if(['enamel','trim','chrome'].includes(mesh.name))copy(mesh)
 const fixed=copies.map(pair=>pair[1])
 const pose=new Float32Array(5)
 rendered.traverse(copy)
 function draw(renderer,now,rotation,overhead,state,body,stamp){
  root.updateWorldMatrix(true,true)
  inv.copy(root.matrixWorld).invert()
  controls.bdCabLight.value=overhead?0:(1-air.bdDark.value)*(1-air.bdOvercast.value*.87)
  if(controls.bdCabLight.value<.025)return
  q.copy(root.quaternion).invert()
  direction.copy(air.bdSun.value).applyQuaternion(q).normalize()
  let moving=stamp!==latestStamp
  if(body&&!body.parent){
   shade.add(body)
   for(const o of fixed)o.visible=false
   last=-1e6;steer=9
  }
  if(state)for(let i=0;i<5;i++)if(Math.abs(pose[i]-state[i])>.012||pose[i]!==state[i]&&!(state[i]%1))moving=true
  // More frequent ticks when crossing the sun, less when parked.
  if(now-last>=38&&(moving||direction.distanceToSquared(lastDirection)>.000026||Math.abs(rotation-steer)>.14)){
   if(state)pose.set(state)
   latestStamp=stamp;last=now;lastDirection.copy(direction);steer=rotation
   sun.position.copy(center).addScaledVector(direction,3)
   sun.lookAt(center);sun.updateMatrixWorld()
   for(const [o,twin]of copies){
    twin.matrix.multiplyMatrices(inv,o.matrixWorld)
    twin.matrixWorldNeedsUpdate=true
   }
   local.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)
   const previous=renderer.getRenderTarget(),refresh=renderer.shadowMap.needsUpdate
   renderer.shadowMap.needsUpdate=false
   renderer.setRenderTarget(target)
   renderer.render(shade,sun)
   renderer.setRenderTarget(previous)
   renderer.shadowMap.needsUpdate=refresh
  }
  projection.multiplyMatrices(local,inv)
 }
 return {controls,draw}
}

const vertex=`
 attribute vec4 cabin;
 varying vec4 bdFinish;
 varying vec3 bdLightUV;
 uniform mat4 bdCabMatrix;
`
const response=`
 varying vec4 bdFinish;
 varying vec3 bdLightUV;
 uniform vec4 bdDash,bdWarn,bdOptions;
 uniform float bdCabLight,bdCourtesy;
 uniform sampler2D bdCarDepth,bdField;
 uniform vec3 bdOrigin,bdTone;
 uniform vec4 bdBeacon;
 uniform mat4 bdCabInv;
 float throughGlass(){
  if(bdCabLight<.025||max(abs(bdLightUV.x-.5),abs(bdLightUV.y-.5))>.494)return 0.;
  float direct=0.;
  float z=bdLightUV.z-.00038;
  for(int i=0;i<12;i++){
   float a=float(i)*2.39996;
   vec2 o=vec2(cos(a),sin(a))*sqrt(float(i)+.24)*.00037;
   float h=texture2D(bdCarDepth,bdLightUV.xy+o).x;
   direct+=smoothstep(-.00032,.00011,h-z);
  }
  return direct/12.;
 }
`

// Interior lighting is partitioned from the pavement beam. Light enters
// through the side glass, plus the cluster and the center stack at night.
const indirect=`
 vec3 pos=cameraPosition-vViewPosition*mat3(viewMatrix);
 vec3 n=normal*mat3(viewMatrix);
 vec3 cabinPos=(bdCabInv*vec4(pos,1.)).xyz;
 float skylight=.47+.53*smoothstep(.38,1.188,cabinPos.y);
 float ao=bdFinish.x*(.55+bdFinish.x*.45);
 vec3 p=cabinPos-vec3(-.433,1.036,-.428);
 vec3 st=cabinPos-vec3(0.,.943,-.479);
 float night=bdDash.a;
 float clearSun=throughGlass();
 float shade=mix(1.,.034+.966*clearSun,smoothstep(.025,.226,bdCabLight));
 float soft=skylight*(.76+.24*smoothstep(.67,1.09,cabinPos.y));
 vec3 bounced=vec3(1.08,1.,.934)*soft*(.95-.17*bdCabLight);
 reflectedLight.directDiffuse*=shade*mix(.61,1.,ao);
 reflectedLight.directSpecular*=shade*ao;
 reflectedLight.indirectDiffuse*=ao*bounced;
 reflectedLight.indirectSpecular*=ao*soft*.32;
 if(night>.001){
  vec3 lamp=texture2D(bdField,(pos.xz-bdOrigin.xy+n.xz*1.61)*bdOrigin.z).rgb;
  lamp*=max(.18,1.-abs(cabinPos.x)*.26);
  vec3 dial=vec3(.047,.085,.061)*exp2(-dot(p,p)*9.96);
  vec3 glow=vec3(.047,.072,.039)*exp2(-dot(st,st)*6.);
  vec3 flasher=vec3(.013,.09,.023)*(bdDash.x+bdDash.y)*exp2(-dot(p,p)*29.);
  vec3 indirect=lamp*(.42+.23*n.y)*skylight+dial+glow+flasher;
  totalEmissiveRadiance+=diffuseColor.rgb*indirect*ao*night;
 }
 if(bdCourtesy>.001){
  vec3 toFront=vec3(0.,1.533,-.174)-cabinPos,toBack=vec3(0.,1.582,.797)-cabinPos;
  vec3 fixedN=mat3(bdCabInv)*n;
  float c=.35+.69*max(dot(fixedN,normalize(toFront)),0.);
  float r=.31+.78*max(dot(fixedN,normalize(toBack)),0.);
  float gain=.097+.44*c/(1.+2.814*dot(toFront,toFront))+.572*r/(1.+2.08*dot(toBack,toBack));
  float dome=float(abs(toBack.y)<.017&&abs(toBack.x)<.065&&abs(toBack.z)<.04);
  float bulb=float(abs(toFront.y)<.016&&abs(abs(toFront.x)-.067)<.041&&abs(toFront.z)<.026);
  vec3 warm=vec3(1.,.674,.388)*bdCourtesy;
  totalEmissiveRadiance+=warm*(vec3(3.24*(bulb+dome))+diffuseColor.rgb*gain*ao);
 }
 if(bdBeacon.w>0.){
  vec3 dif=bdBeacon.xyz-pos;
  float contact=max(.04,dot(n,normalize(dif)))/(1.+.05*dot(dif,dif));
  totalEmissiveRadiance+=diffuseColor.rgb*ao*bdTone*contact*bdBeacon.w;
 }
`
const tags=`
 float id=floor(bdFinish.y+.5);
 if(id==1.)totalEmissiveRadiance+=diffuseColor.rgb*bdDash.a*vec3(.43,.75,.51);
 if(id>=2. && id<=12.){
  vec3 light=vec3(.072,1.57,.276);
  float on=0.;
  if(id==2.)on=bdDash.x*2.4;
  if(id==3.)on=bdDash.y*2.4;
  if(id==4.)on=bdOptions.x;
  if(id==5.)on=bdOptions.y;
  if(id==6.)on=bdOptions.z;
  if(id==7.)on=bdOptions.w;
  if(id==8.)on=bdOptions.z;
  if(id==9.){on=.25*bdDash.a+bdDash.z;light=vec3(1.7,.098,.025);}
  if(id==10.)on=1.-step(.1,bdWarn.x);
  if(id==11.){on=1.-step(.1,abs(bdWarn.x-1.));light=vec3(1.49,.433,.058);}
  if(id==12.)on=1.-step(.1,abs(bdWarn.x-3.));
  totalEmissiveRadiance+=light*on;
 }
 if(id==13.)totalEmissiveRadiance+=vec3(1.53,.062,.017);
`
function addCabin(s,u){
 Object.assign(s.uniforms,u)
 s.vertexShader=vertex+s.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
  vColor.rgb*=color.rgb;
  bdFinish=vec4(cabin.x/255.,cabin.y,cabin.zw/255.);
  bdLightUV=(bdCabMatrix*(modelMatrix*vec4(position,1.))).xyz*.5+.5;
 `)
 s.fragmentShader=response+s.fragmentShader
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+tags)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor*=bdFinish.z;')
  .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=bdFinish.w;')
  .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+indirect)
}

export function leather(row,tex,uniforms){
 const m=new T.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:1,side:T.DoubleSide,
  map:tex[row.map]||null,normalMap:tex[row.norm]||null,normalScale:new T.Vector2(row.strength,-row.strength),
  roughnessMap:tex[row.sheen]||null,envMapIntensity:.81})
 m.forceSinglePass=true
 m.onBeforeCompile=s=>addCabin(s,uniforms)
 m.customProgramCacheKey=()=>'tailored-cabin'
 return m
}
