import {air} from '../../atmosphere.js'
import {base,slab} from './plan.js'

const c=Math.cos(base.yaw),s=Math.sin(base.yaw)
// An analytic wash on the masonry and carved panels. Twelve lobes
// circulate the drum, with a tighter beam on the dating tablet.
// Use view space to recover the same datum on both sheets and stone.
const wash=`
 if(kAfterDark>0.001){
  vec3 pK=cameraPosition-vViewPosition*mat3(viewMatrix)-vec3(${base.x},${slab},${base.z});
  vec2 coK=mat2(${c},${s},-${s},${c})*pK.xz;
  vec3 normK=inverseTransformDirection(normal,viewMatrix);
  vec2 snK=mat2(${c},${s},-${s},${c})*normK.xz;
  float xK=coK.x, zK=coK.y, yK=pK.y;
  vec2 dK=coK-vec2(.294,-35.756);
  float rK=length(dK);
  vec3 spill=vec3(0.);
  if(yK>=24.1&&rK<20.){
   float crown=smoothstep(34.9,38.6,yK);
   float a=atan(dK.x,dK.y);
   float arc=.5+.5*cos(12.*a);
   float table=1.-smoothstep(2.2,5.9,length(vec2(dK.x,1.72*(yK-30.))));
   float belt=1.-smoothstep(1.2,5.2,abs(yK-29.5));
   float flute=.38+.62*max(0.,dot(snK,normalize(dK))*.94-.32*normK.y);
   float drum=(.242+.115*arc+.216*belt+.135*table)*flute;
   float top=(.781+.147*arc)*(.57+.43*smoothstep(4.6,18.3,rK));
   spill=mix(vec3(1.,.932,.795)*drum,vec3(1.,.994,.976)*top,crown);
  }else if(abs(xK)<25.7&&yK>1.515&&zK> -3.681&&zK<1.6){
   float front=.12+.88*max(0.,snK.y);
   float lit=.625-.375*cos(1.4978*xK);
   float fade=smoothstep(-3.42,-.652,zK)*(1.-smoothstep(22.02,25.6,abs(xK)));
   float portico=(.206+.177*lit)*(.57+.43*front)*fade;
   float edge=1.-smoothstep(.36,2.49,abs(yK-17.697));
   float inscription=(.121+.317*edge)*(.8+.2*cos(.713*xK))*front;
   spill=vec3(1.,.886,.698)*mix(portico,inscription,smoothstep(15.5,16.78,yK));
  }
  outgoingLight+=kAfterDark*spill*diffuseColor.rgb;
 }
 #include <opaque_fragment>
`
export function illuminated(m,clone=true){
 const lit=clone?m.clone():m
 const before=m.onBeforeCompile,key=m.customProgramCacheKey()
 lit.customProgramCacheKey=()=>key+' · Killian'
 lit.onBeforeCompile=function(shader,renderer){
  before.call(this,shader,renderer)
  shader.uniforms.kAfterDark=air.bdDark
  shader.fragmentShader='uniform float kAfterDark;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',wash)
 }
 return lit
}
