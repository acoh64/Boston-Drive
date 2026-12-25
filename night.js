import * as T from 'three'
import {daylightShader} from './daylight/film.js'
import {surfaceShader} from './reflections.js'
import {nightMix} from './nightState.js'
import {nightSky} from './nightSky.js'
import {streetField,lightDepth} from './nightField.js'

// All positions are in metres. Recover a fragment's position from Three's
// view-space varying, including instancing, animated people and sloped streets.
const lighting=`
uniform float bdNight;
uniform sampler2D bdField,bdShine;
uniform vec3 bdOrigin;
uniform sampler2D bdDepth;
uniform vec2 bdScale;
uniform vec3 bdCar;
uniform mat3 bdAxes;
uniform float bdHeadlights;
uniform vec4 bdBeacon;
uniform vec3 bdTone;
vec3 bdResponse(vec3 color,vec3 normal,vec3 eye,float finish){
 vec3 view=eye*mat3(viewMatrix);
 vec3 path=bdBeacon.xyz-cameraPosition+view;
 float rr=dot(path,path);
 if(rr>460.||rr<.01)return vec3(0.);
 vec3 ray=path*inversesqrt(rr),n=normal*mat3(viewMatrix);
 float strength=(1.-smoothstep(156.,460.,rr))/(1.+.048*rr);
 float facing=max(0.,dot(n,ray));
 float gloss=pow(max(0.,dot(reflect(-ray,n),normalize(view))),21.);
 return bdTone*bdBeacon.w*strength*((.065+.88*facing)*color+finish*.45*gloss);
}
vec3 bdBeams(vec3 offset,vec3 n){
 vec3 p=offset*bdAxes;
 float d=-p.z-2.09;
 if(d<0.||d>59.)return vec3(0.);
 float u=p.x/(d+1.39);
 float side=abs(u);
 if(side>bdScale.x)return vec3(0.);
 // Aimed slightly below horizontal. The right shoulder gets a higher
 // cutoff than oncoming drivers, like a halogen low beam in the US.
 float reach=p.y-.85+d*.012-.28*smoothstep(.0,.34,u);
 float cutoff=1.-smoothstep(-.035-.006*d,.14+.009*d,reach);
 float f=1./(.39+.34*d);
 vec2 r=(p.x-vec2(-.66,.66)-.017*d)*f;
 vec2 cones=1./(1.+r*r*(1.25+1.7*r*r));
 float fan=1.-smoothstep(.24,1.16,side);
 float ink=(cones.x+cones.y)*.81+.35*fan;
 float contact=smoothstep(.0,.27,d)*(.26+.74*smoothstep(.6,4.,d));
 float strength=contact*ink*cutoff*(1.-smoothstep(34.,59.,d))/(1.+.00185*d*d);
 // Filter the depth comparisons, rather than interpolating unbounded
 // distances across a silhouette. Leave a little bounce in the penumbra.
 float t=.5+.5*u/bdScale.x;
 float blur=.0024+.022/(1.+d);
 vec3 depths=vec3(texture2D(bdDepth,vec2(t,.5)).r,
                  texture2D(bdDepth,vec2(t+blur,.5)).r,
                  texture2D(bdDepth,vec2(t-blur,.5)).r)*bdScale.y;
 float pass=dot(smoothstep(vec3(d+.15),vec3(d+1.27),depths),vec3(.54,.23,.23));
 vec3 norm=n*bdAxes;
 float surface=.27+.45*max(norm.y,0.)+.65*max(0.,norm.z-.55*norm.x*u);
 return vec3(1.,.855,.636)*strength*(.055+1.51*pass)*surface;
}
vec3 bdLocal(vec3 albedo,vec3 N,vec3 toEye,float finish){
 vec3 offset=toEye*mat3(viewMatrix);
 vec3 p=cameraPosition-offset;
 vec3 n=N*mat3(viewMatrix);
 vec2 q=(p.xz-bdOrigin.xy)*bdOrigin.z;
 float linearFade=1.-smoothstep(98.,136.,length(offset.xz));
 if(linearFade==0.)return vec3(0.);
 vec4 pool=texture2D(bdField,q);
 float h=p.y-127.5*pool.a;
 float upper=1.-smoothstep(3.,12.,h);
 // The bounce on a facade is weighted towards the side facing a fixture.
 vec3 bounced=texture2D(bdField,q+2.1*bdOrigin.z*n.xz).rgb;
 vec3 fill=mix(pool.rgb,bounced,.54);
 float level=max(fill.r,max(fill.g,fill.b));
 vec3 lamp=step(-10.,p.y)*fill*upper*(1.49+.43*n.y)/(1.+level*.89);
 vec3 diffuse=lamp;
 vec3 carOffset=p-bdCar;
 if(bdHeadlights>.5&&dot(carOffset,carOffset)<4050.){
  diffuse+=bdBeams(carOffset,n);
 }
 // Preserve white paint, lane dashes and bus lettering in the beam.
 vec3 raw=diffuse*albedo;
 float peak=max(raw.r,max(raw.g,raw.b));
 vec3 light=raw/(1.+1.19*max(0.,peak-.19));
 // Broad specular response follows the view direction on paint, glass,
 // hardware and the small patches of polished aggregate in the asphalt.
 if(finish>0.&&h<9.){
  vec3 incident=reflect(-normalize(offset),n);
  vec2 stepUV=bdOrigin.z*incident.xz/max(.145,incident.y);
  vec2 mirror=q+stepUV*clamp(5.14-h,1.,7.);
  vec3 glint=texture2D(bdShine,mirror).rgb;
  float fres=1.-clamp(dot(n,normalize(offset)),0.,1.);
  float sheen=(.050+.61*fres*fres);
  #ifdef LAMBERT
   // Soften the reflected image along the road, with broken highlights
   // where tyres have polished the asphalt and patched sections meet.
   glint=.50*glint+.25*(texture2D(bdShine,mirror-stepUV*1.4).rgb+
                         texture2D(bdShine,mirror+stepUV*1.4).rgb);
   float grain=smoothstep(.042,.23,albedo.g);
   float grit=fract(52.982*fract(dot(floor(p.xz*8.0),vec2(.06711,.0058388))));
   sheen*=.07+.18*grain+.32*grit*grain;
   glint=mix(glint,pool.rgb*.34,.39);
  #endif
  light+=glint*sheen*finish*upper*smoothstep(-.25,.15,incident.y);
 }
 return light*linearFade;
}
`

// Keep each custom facade, vehicle and street shader in place. Every related
// material points to the same uniforms, even on meshes streamed in later.
export function installLighting(scene,uniforms){
 const visited=new WeakSet()
 function attach(material){
  if(!material||visited.has(material))return
  if(!material.isMeshLambertMaterial&&!material.isMeshPhongMaterial&&!material.isMeshStandardMaterial)return
  visited.add(material)
  const base=material.onBeforeCompile,id=material.customProgramCacheKey()
  const glossy=material.isMeshStandardMaterial?'(1.24 - roughnessFactor)':
   material.isMeshPhongMaterial?'1.05':material.userData.pavement?'.52':'0.'
  const surface=material.userData.ground
  material.customProgramCacheKey=()=>id+'|after-dark:'+glossy+'|'+surface+(uniforms.bsDepth?'|daylight':'')
  material.onBeforeCompile=function(shader,renderer){
   base.call(this,shader,renderer)
   Object.assign(shader.uniforms,uniforms)
   shader.fragmentShader=lighting+shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(bdBeacon.w>0.)outgoingLight+=bdResponse(diffuseColor.rgb,normal,vViewPosition,${glossy});
    if(bdNight>.001)outgoingLight+=bdLocal(diffuseColor.rgb,normal,vViewPosition,${glossy})*bdNight;
    #include <opaque_fragment>
   `)
   if(surface)surfaceShader(shader,surface)
   if(uniforms.bsDepth)daylightShader(shader)
  }
 }
 function prepare(o){
  if(o.isLOD)o.addEventListener('childadded',onAdd)
  if(Array.isArray(o.material))o.material.forEach(attach)
  else attach(o.material)
 }
 function onAdd(e){e.child.traverse(prepare)}
 scene.traverse(prepare)
 scene.addEventListener('childadded',onAdd)
 return prepare
}

export function cityNight(scene,g,key,hemi,car,traffic){
 const data=scene.userData
 const light=streetField(data.streetLights||[],data.shopLights||[],g.height)
 const depth=lightDepth(g.solids,traffic)
 const origin=new T.Vector3(0,0,1/light.span),axes=new T.Matrix3()
 const low={value:0},matrix=new T.Matrix4()
 const beacon=new T.Vector4(0,0,0,0),tone=new T.Vector3()
 const uniforms={
  ...g.solar?.uniforms,
  bdBeacon:{value:beacon},bdTone:{value:tone},
  bdNight:nightMix,bdField:{value:light.texture},bdShine:{value:light.shine},bdOrigin:{value:origin},
  bdDepth:{value:depth.texture},bdScale:{value:new T.Vector2(depth.limit,depth.cutoff)},
  bdCar:{value:new T.Vector3()},bdAxes:{value:axes},bdHeadlights:low
 }
 const prepare=installLighting(scene,uniforms)
 const day={background:scene.background,environment:scene.environment}
 const sky=hemi.color.clone(),base=hemi.groundColor.clone(),sun=key.color.clone()
 const density=scene.fog.density,fog=scene.fog.color.clone()
 const ambient=hemi.intensity,direct=key.intensity,env=scene.environmentIntensity
 let night
 function set(on){
  nightMix.value=on?1:0
  if(on)night??=nightSky()
  const dome=on?night:day
  scene.background=dome.background
  scene.environment=dome.environment
  scene.environmentIntensity=on?1.19:env
  if(data.water)data.water.envMap=dome.environment
  if(on){
   scene.fog.color.set(0x25324b);scene.fog.density=.00177
   hemi.color.set(0x9dbbff);hemi.groundColor.set(0x897d9a);hemi.intensity=.175
   key.color.set(0x96bfff);key.intensity=.20
  }else{
   scene.fog.color.copy(fog);scene.fog.density=density
   hemi.color.copy(sky);hemi.groundColor.copy(base);hemi.intensity=ambient
   key.color.copy(sun);key.intensity=direct
  }
 }
 function update(cam,driving){
  const unit=g.dispatch?.unit
  if(unit?.alpha>.01&&(unit.blue||unit.red)){
   const {x,z,kind,fx,fz,blue,red}=unit
   const offset=kind===8?3.237:kind===7?.634:.153
   const y=g.height(x,z)+(kind===7?2.96:kind===8?3.16:2.035)
   beacon.set(x+fx*offset,y,z+fz*offset,unit.alpha*(.034+.293*nightMix.value))
   if(kind===6)tone.set(.037*red,.238*blue+.229*red,blue+red)
   else tone.set(blue+red,.031*blue+.102*red,.031*red)
  }else beacon.w=0
  if(!nightMix.value)return
  const p=cam.position
  light.update(p.x,p.z,g.holiday?.lights)
  origin.set(light.origin.x,light.origin.y,1/light.span)
  const truck=g.aboard?.land&&g.aboard.root
  low.value=driving||truck?1:0
  if(driving||truck){
   const root=truck||car.root
   const origin=uniforms.bdCar.value
   if(truck){
    const lamps=g.player.truck?.lights
    origin.set(0,(lamps?.[1]??.865)-.85,2.09-(lamps?.[2]??5.29)).applyQuaternion(root.quaternion).add(root.position)
   }else origin.copy(root.position)
   axes.setFromMatrix4(matrix.makeRotationFromQuaternion(root.quaternion))
   depth.update(origin.x,origin.z,root.rotation.y)
  }
 }
 const {bdField,bdOrigin,bdTone,bdBeacon}=uniforms
 return {set,update,prepare,cabin:{bdField,bdOrigin,bdTone,bdBeacon}}
}
