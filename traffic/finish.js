import * as T from 'three'
import {nightMix} from '../nightState.js'
import {fleetArt} from './atlas.js'
import {finishWeather,fleetWeather} from './deposits.js'
import {panorama,sampleProbe} from '../coach/probe.js'
import {windows} from '../glazing/film.js'

const shared=`
 varying vec4 carFinish;
 varying vec3 printXY;
 varying vec3 panelPosition;
 varying vec3 bruise;
`
const rig=`
 attribute vec4 joint,trafficTint,trafficControl,trafficScar,trafficUse;
 uniform float vehicleNight;
 mat2 axleTurn(float a) {
  float b=cos(a),s=sin(a);
  return mat2(b,s,-s,b);
 }
 float dent(vec2 p,vec3 hit) {
  return hit.z*(1.-smoothstep(.145,1.476,length(p-hit.xy)));
 }
`
const prepare=`
 #include <color_vertex>
 float coat=color.a;
 vec3 col=coat==1.?trafficTint.rgb:color.rgb;
 float running=vehicleNight*(1.-step(4.,trafficImpact.w));
 float braking=mod(trafficImpact.w,2.);
 float flash=step(2.,mod(trafficImpact.w,4.));
 float dodge=max(0.,sign(trafficUse.x*position.x));
 float turn=max(step(1.5,abs(trafficUse.x)),dodge);
 float power=0.;
 float rough=.461;
 float metal=.104;
 float cover=trafficTint.a;
 printXY=vec3(0.,0.,-1.);
 vec2 p=position.xz;
 float a=dent(p,trafficImpact.xyz),b=dent(p,trafficScar.xyz);
 vec3 hit=a>b?trafficImpact.xyz:trafficScar.xyz;
 float crush=max(a,b)*smoothstep(.056,.383,position.y)*(1.-smoothstep(1.,1.936,position.y));
 vec2 crease=p-hit.xy;
 float fold=sin(dot(position,vec3(11.34,13.65,8.4)));
 float lit=1.-smoothstep(.176,.41,crush);
 if(coat==1.){
  rough=.25;
  metal=.297;
  col*=mix(.481,1.023,smoothstep(.177,1.019,position.y));
 }else if(coat>=10.){
  float code=coat-10.;
  float tile=code==0.?trafficControl.w:code==1.?trafficUse.y:62.+code;
  if((code>=2.&&code<=14.&&mod(code-2.,3.)==0.)||code==25.||code==28.)tile+=clamp(trafficUse.y,0.,2.);
  printXY=vec3(uv,tile);
  col=vec3(.95);
  if(code==1.)power=.89+vehicleNight*1.82;
  if(code==0.)power=running*.68;
  else if(code>1.)power=vehicleNight*.31;
 }else if(coat==-1.){
  rough=.147;
  metal=.42;
  #ifdef AUTO_PANE
   col=vec3(.021,.039,.061);
   cover*=color.r<.014?.684:.331;
   metal=.25;
  #else
   col*=mix(.33,.822,smoothstep(.944,1.862,position.y));
  #endif
 }else if(coat==-2.){
  rough=.204;
  metal=.789;
 }else if(coat==-3.){
  float tail=step(0.,position.z);
  power=.186+mix(running*4.85+flash*4.38,running*1.12+braking*4.21,tail);
  rough=.153;
 }else if(coat==-4.){
  power=mix(running*1.89+flash*2.181,running*1.53+braking*3.714,step(0.,position.z));
  rough=.206;
 }else if(coat==-5.){
  power=.27+1.344*running;
 }else if(coat==-6.){
  power=.053+running*.34+4.68*min(turn,1.);
 }else if(coat==-7.){
  power=5.42*braking;
 }else if(coat==-8.){
  power=trafficUse.z;
 }else if(coat==-9.){
  rough=.878;
  metal=.022;
 }else if(coat==-10.){
  power=trafficUse.w;
 }else if(coat==-11.){
  power=running*1.13;
 }else if(coat==-12.){
  col=trafficUse.y<.5?color.rgb:trafficTint.rgb;
  rough=.241;metal=.27;
 }else if(coat==-13.){
  col=trafficUse.y<.5?color.rgb:vec3(.76,.775,.78);
 }
 carFinish=vec4(rough,metal,power*lit,coat);
 panelPosition=position;
 bruise=vec3(crease,crush);
 vColor=vec4(col,cover);
`
const axes=`
 vec3 fender=position;
 vec3 bumper=objectNormal;
 if(joint.w>0.){
  float wheel=trafficControl.x/joint.y;
  float yaw=step(joint.z,0.)*trafficControl.y;
  vec3 w=position-joint.xyz;
  if(joint.w>1.5&&trafficScar.w*joint.x>0.&&(abs(trafficScar.w)>1.5)==(joint.z>0.)){
   w*=.08;
  }
  w.yz=axleTurn(wheel)*w.yz;
  w.xz=axleTurn(-yaw)*w.xz;
  bumper.yz=axleTurn(wheel)*bumper.yz;
  bumper.xz=axleTurn(-yaw)*bumper.xz;
  fender=w+joint.xyz;
  crush*=.131;
 }else if(joint.w==-1.){
  // The top rail drops into the existing door, leaving its pillars up.
  float windowTravel=trafficControl.z;
  fender.y=mix(fender.y,joint.y-.033,windowTravel);
 }else if(joint.w==-2.){
  // Paired MBTA entrance and exit leaves pivot about their vertical pins.
  mat2 swing=axleTurn(joint.w*trafficControl.z*joint.y);
  fender.xz=joint.xz+swing*(fender.xz-joint.xz);
  bumper.xz=swing*bumper.xz;
 }else if(joint.w==-3.){
  // Each slat runs up its guide and rolls into the top housing.
  fender.y=min(2.943,fender.y+trafficControl.z*2.121);
 }
 if(crush>0.){
  vec2 v=clamp(vec2(.517,.294)*hit.xy,vec2(-.646),vec2(.646));
  fender.xz-=crush*v;
  fender.y+=crush*(.161+.129*fold);
  bumper.xz+=crush*(.663*crease+.377*fold*v);
  bumper.y+=crush*(.5-.49*fold);
 }
 objectNormal=normalize(bumper);
`
// The six low-resolution views are shared among the closest vehicles.
// On approach, the passing environment coheres across chrome, paint
// and windows. The ordinary sky lobe takes over beyond 27 metres.
const city=`
 if(bcCenter.w>.5&&(finishTag==1.||finishTag== -12.||finishTag== -1.||finishTag== -2.)){
  vec3 n=normal*mat3(viewMatrix);
  vec3 delta=vViewPosition*mat3(viewMatrix);
  vec3 eye=normalize(delta);
  vec3 p=cameraPosition-delta;
  float f=pow(1.-clamp(dot(eye,n),.0,1.),4.);
  float amount=finishTag== -1.?.202:finishTag== -2.?.489:.084;
  float k=amount+(.673-amount)*f;
  #ifdef FLEET_CLIMATE
   k*=(1.-snowLayer*.977)*(1.+.131*drizzle);
  #endif
  vec4 nearby=bcCityLight(p,reflect(-eye,n),min(3.41,roughnessFactor*6.+.59));
  outgoingLight-=reflectedLight.indirectSpecular*(.796*nearby.a);
  outgoingLight+=nearby.rgb*k;
 }
 #include <opaque_fragment>
`
// Keep one instanced draw for each body style. Roll, steering and the
// two largest impact sites ride along with the same object matrix.
export function roadFinish(sheet,glass=false,weather=false){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.389,metalness:.19,
  envMapIntensity:glass?1.69:1.287,side:T.DoubleSide,alphaHash:!glass,
  transparent:glass,depthWrite:!glass})
 m.forceSinglePass=true
 m.customProgramCacheKey=()=>(glass?'bd-glazing':'bd-coach')+(weather?'|surface':'')
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{vehicleNight:nightMix,fleetSheet:{value:sheet}})
  const define=glass?'#define AUTO_PANE\n':''
  const attr=glass?'attribute vec4 windowHit;\n#define trafficImpact windowHit\n':'attribute vec4 trafficImpact;\n'
  shader.vertexShader=define+shared+attr+rig+shader.vertexShader
   .replace('#include <color_vertex>',prepare)
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+axes)
   .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=fender;')
  shader.fragmentShader=define+shared+'uniform sampler2D fleetSheet;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    // Perspective interpolation can round a constant panel id a ULP
    // above or below its value. Recover it before any material tests.
    float finishTag=floor(carFinish.w+.5);
    if(printXY.z>-.5){
     vec2 p=clamp(printXY.xy,.013,.987);
     float row=floor(printXY.z/8.);
     p.x=(p.x+mod(printXY.z,8.))*.125;
     p.y=printXY.z>=96.?(8.5-.5*(row-12.)+.5*p.y)/21.:(20.-row+p.y)/21.;
     diffuseColor.rgb*=texture2D(fleetSheet,p).rgb;
    }
    #ifdef AUTO_PANE
     float f=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));
     diffuseColor.a=mix(diffuseColor.a,.956,.41*f*f);
    #endif
    float hit=bruise.z;
    if(hit>.054){
     vec2 h=bruise.xy;
     float k=dot(panelPosition,vec3(113.7,515.,173.));
     float split=sin(k*.077)+.427*sin(k*.217);
     float edge=smoothstep(.271,.752,hit);
     vec3 scratch=mix(vec3(.048),vec3(.508),smoothstep(.829,.94,sin(k)));
     if(finishTag==1.){
      diffuseColor.rgb=mix(diffuseColor.rgb*(1.-hit*.56),scratch,edge*step(.723,split));
     }else if(finishTag== -1.||finishTag<=-3.&&finishTag>=-7.){
      float r=length(h);
      float dir=atan(h.y+.001,h.x+.005);
      float radial=abs(sin(12.*dir+.049*split));
      float arc=abs(sin(34.*r+cos(5.*dir)*.944+.126*split));
      float lines=1.-smoothstep(0.,.133,min(radial,arc));
      float haze=edge*mix(.141,1.,lines);
      diffuseColor=mix(diffuseColor,vec4(.761,.896,.915,.91),haze);
     }
    }
   `)
   .replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    roughnessFactor=mix(carFinish.x,.819,bruise.z);
    metalnessFactor=carFinish.y;
    totalEmissiveRadiance+=diffuseColor.rgb*carFinish.z;
   `)
  if(windows.bwInstalled.value){
   Object.assign(shader.uniforms,panorama)
   shader.fragmentShader=sampleProbe+shader.fragmentShader.replace('#include <opaque_fragment>',city)
  }
  if(weather)finishWeather(shader)
 }
 return m
}
export function roadMaterials(lines,graph){
 const sheet=fleetArt(lines),weather=!!graph?.desktop
 const layers=[roadFinish(sheet,false,weather),roadFinish(sheet,true,weather)]
 if(weather)layers.exposure=fleetWeather(graph)
 return layers
}
