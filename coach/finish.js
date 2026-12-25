import * as T from 'three'
import {air} from '../atmosphere.js'
import {nightMix} from '../nightState.js'
import {panorama,sampleProbe} from './probe.js'

const unit=`
 varying vec4 bcCoat,bcPigment;
 varying vec3 bcPanel;
 uniform float bcSweep;
`
const moving=`
 attribute vec4 parts;
 attribute vec3 surface;
 uniform mat4 bcRig[24];
`
const driver=`
 int part=int(parts.x+.5);
 mat4 pivot=bcRig[part];
 bcPanel=position;
 float line=1.;
 if(part>=18&&part<22){
  float level=part>=20?1.165:1.121;
  line=position.y+pivot[3].y-level;
 }
 if(part>=22){
  float hinge=part==22?-.657:0.;
  float a=bcSweep*(part==22?1.26:1.46);
  float dx=position.x-hinge;
  float x=hinge+dx*cos(a),h=min(.363,dx*sin(a)*.558);
  bcPanel+=vec3(x-position.x,h,h*1.42+.25*(x*x-position.x*position.x)-.008*bcSweep);
 }
 vec3 paint=parts.yzw/255.;
 bcPigment=vec4(paint*paint,line);
 bcCoat=vec4(surface.x,surface.yz/255.,part);
 objectNormal=mat3(pivot)*objectNormal;
`
const coating=`
 float tag=floor(bcCoat.x+.5);
 if(bcPigment.w<0.)discard;
 vec3 tint=bcPigment.rgb;
 vec3 panel=vec3(abs(bcPanel.x),bcPanel.yz);
 bool skin=tag==1.||tag==2.;
 bool pane=tag>=7.&&tag<=9.;
 bool bright=tag==3.||tag==4.||tag==6.;
 float dist=length(vViewPosition);
 if(tag==2.||tag==18.)tint*=texture2D(map,vMapUv).rgb;
 diffuseColor.rgb*=tint;
 if(pane){
  diffuseColor.a=tag==7.?.321:tag==8.?.639:.761;
  diffuseColor.rgb*=.54;
 }else if(tag==10.)diffuseColor.a=.594;
 else if(tag==12.)diffuseColor.a=.837;
 else if(tag==14.)diffuseColor.a=.579;
 else if(tag==16.)diffuseColor.a=.495;

 // Ice collects on the upward-facing metal. The hood warms up first.
 // The rear defroster clears the center of the glass. Keep the plate,
 // all lamp lenses, and the view out of the driver's seat unobstructed.
 float frosting=0.;
 if(bcPowder>.001&&(skin||tag==9.||tag==8.&&bcCoat.w==5.)){
  vec2 q=bcPanel.xz+vec2(-.173,.389)*panel.y;
  vec3 melt=texture2D(bcNoise,q*.019).rgb-.5;
  vec3 ice=texture2D(bcNoise,q*.106).rgb-.5;
  float ridges=melt.r*.402+ice.g*.287+texture2D(bcNoise,q*.372).b*.137;
  float up=smoothstep(.5,.892,(normalize(vNormal)*mat3(viewMatrix)).y);
  float roof=smoothstep(1.51,1.65,panel.y);
  float rim=smoothstep(.416,.772,panel.x);
  float ledge=bcCoat.w==5.?1.-smoothstep(1.193,1.247,panel.y):0.;
  float catchment=up*(.351+.331*roof+.197*rim+.117*max(0.,panel.z));
  if(tag==8.)catchment=max(ledge,rim*.63);
  float cap=smoothstep(.477,.789,catchment+bcPowder*.671-.482+ridges);
  frosting=cap*smoothstep(.0,.225,bcPowder)*(.86+.13*ice.b);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.736,.818,.881)*(.91+.23*melt.g+.193*ice.g),frosting);
  if(pane)diffuseColor.a=mix(diffuseColor.a,.976,frosting);
 }
 float caught=max(bcWet,bcSnow*.252);
 float bead=0.,edge=0.;
 if(caught>.01&&dist<12.&&(skin||pane||bright)){
  // Project the beads in panel space so they follow an opening door.
  vec2 st=abs(bcPanel.x)>.755?bcPanel.zy:panel.y>1.591?bcPanel.xz:
   panel.z<-.356&&panel.y>1.1?vec2(bcPanel.x,panel.y*1.755):
   panel.z<-.7&&tag==2.?bcPanel.xz:bcPanel.xy;
  vec2 p=st*69.;
  vec4 g=texture2D(bcNoise,(floor(p)+.5)/256.);
  float age=fract(g.r+.314*bcClock);
  vec2 center=fract(p)-.5-(g.ba-.5)*.64;
  if(pane)center.y=.83*center.y+age*g.b*.27-.12;
  float drop=length(center)/(.046+.15*g.g);
  float clearing=0.;
  if(tag==7.&&bcPanel.z<-.359&&bcCoat.w<.5){
   vec2 a=vec2(bcPanel.x,(bcPanel.y-1.15)*1.73);
   clearing=max(bcBlade(a,0.,1.46),bcBlade(a,-.657,1.26));
  }
  float strength=(1.-clearing)*caught*(1.-smoothstep(5.,12.,dist));
  strength*=smoothstep(.0,.13,age)*(1.-smoothstep(.821,1.,age));
  bead=(1.-smoothstep(.52,1.2,drop))*strength;
  edge=bead*smoothstep(-.052,.024,center.y-.63*center.x);
 }
`
const lights=`
 float turn=bcPanel.x<0.?bcSignals.x:bcSignals.y;
 float stop=bcSignals.z,back=bcSignals.w;
 if(tag==10.||tag==11.){
  vec2 outer=(panel.xy-vec2(.665,.845))*vec2(9.6,11.5);
  vec2 inner=(panel.xy-vec2(.537,.833))*vec2(14.,13.2);
  float lamp=exp2(-2.3*dot(outer,outer))+.137*exp2(-2.*dot(inner,inner));
  float side=smoothstep(.745,.809,panel.x);
  vec3 reflector=vec3(1.,.817,.558)*(.23+6.3*lamp);
  totalEmissiveRadiance+=bcNight*mix(reflector,vec3(1.32,.286,.026),side);
  vec2 bulb=(panel.xy-vec2(.819,.861))*vec2(17.,10.);
  totalEmissiveRadiance+=vec3(1.,.314,.014)*turn*side*(2.71+5.24*exp2(-dot(bulb,bulb)));
 }else if(tag==12.||tag==13.){
  vec2 bulb=(vec2(panel.x,abs(panel.y-.963))-vec2(.729,.092))*vec2(11.,19.);
  float hot=exp2(-1.9*dot(bulb,bulb));
  float bright=(.45+1.91*hot)*bcNight+stop*(.72+3.55*hot);
  vec3 filament=vec3(.86,.12,.021)*hot*hot*(bcNight+stop);
  totalEmissiveRadiance+=vec3(1.,.026,.004)*bright+filament+vec3(.084,.001,.001);
 }else if(tag==17.)totalEmissiveRadiance+=vec3(1.,.024,.008)*(.017+stop*4.48);
 else if(tag==15.)totalEmissiveRadiance+=vec3(1.,.294,.012)*(turn*4.8+bcNight*.426);
 else if(tag==14.){
  float outer=smoothstep(.753,.781,panel.x);
  float dx=(panel.x-.702)*17.,sx=(panel.x-.81)*22.;
  totalEmissiveRadiance+=vec3(1.,.918,.74)*back*(1.-outer)*(.39+3.5*exp2(-dx*dx));
  totalEmissiveRadiance+=vec3(1.,.334,.012)*turn*outer*(1.44+4.2*exp2(-sx*sx));
 }
`


const mist=`
 uniform vec4 bcSignals;
 uniform float bcNight,bcSnow,bcWet,bcClock,bcPowder;
 uniform sampler2D bcWear,bcNoise;
 float bcBlade(vec2 p,float x,float span){
  if(bcSweep<=0.)return 0.;
  p.x-=x;
  float theta=atan(p.y,p.x)/span;
  float r=length(p);
  return r>.188&&r<.703&&theta>0.&&theta<bcSweep?1.:0.;
 }
`
const reflectance=`
 if(skin||pane||bright||tag==12.){
  vec3 n=normal*mat3(viewMatrix),view=vViewPosition*mat3(viewMatrix);
  vec3 p=cameraPosition-view,v=normalize(view);
  float grazing=1.-clamp(dot(n,v),0.,1.);
  float fresnel=pow(grazing,4.);
  vec3 ray=reflect(-v,n);
  float blur=clamp(roughnessFactor*7.21-.76,.0,3.56);
  vec4 env=bcCityLight(p,ray,blur);
  if(pane)diffuseColor.a=mix(diffuseColor.a,.97,grazing*grazing*.61);
  float f0=tag==6.?.87:bright?.54:pane?.265:skin?.079:.041;
  float shine=f0+(1.-f0)*fresnel*(pane?.92:.684);
  if(tag==7.)shine*=.92;
  if(tag==4.)shine*=.63;
  if(tag==12.)shine*=.44;
  outgoingLight-=reflectedLight.indirectSpecular*(env.a*.87);
  outgoingLight+=env.rgb*shine*(1.-frosting*.94)*(1.-bead*.71)*(1.+.28*bcWet);
  outgoingLight+=edge*vec3(.693,.815,.887)*(1.-bcNight*.78);
 }
`

export function coachMaterial(glass,maps,signals,rig){
 const mat=new T.MeshStandardMaterial({map:maps[0],side:T.DoubleSide,
  roughness:1,metalness:0,envMapIntensity:.977,transparent:!!glass,depthWrite:!glass})
 mat.forceSinglePass=true
 mat.customProgramCacheKey=()=>'boston-highlander'+glass
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,panorama,signals,{bcRig:{value:rig.M},bcWear:{value:maps[1]},
   bcSnow:air.bdSnow,bcNight:nightMix,bcWet:air.bdRain,bcNoise:air.bdNoise,bcClock:air.bdTime})
  s.vertexShader=unit+moving+s.vertexShader
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+driver)
   .replace('#include <begin_vertex>','vec3 transformed=(pivot*vec4(bcPanel,1.)).xyz;')
  s.fragmentShader=unit+mist+sampleProbe+s.fragmentShader
   .replace('#include <map_fragment>',coating)
   .replace('#include <metalnessmap_fragment>',`
    float metalnessFactor=bcCoat.z;
    roughnessFactor=bcCoat.y;
    if(tag==2.)roughnessFactor=clamp(texture2D(bcWear,vMapUv).g,.167,.628);
    if(skin||pane)roughnessFactor=mix(roughnessFactor,.109,caught*.77);
    if(tag==5.)roughnessFactor*=1.-.387*caught;
    roughnessFactor=mix(roughnessFactor,.879,frosting);
    metalnessFactor*=1.-frosting;
   `)
   .replace('#include <emissivemap_fragment>',lights)
   .replace('#include <opaque_fragment>',reflectance+'\n#include <opaque_fragment>')
 }
 return mat
}
