import {slush,powder} from './winter/surface.js'
import * as T from 'three'
import {nightMix} from './nightState.js'
import {air} from './atmosphere.js'
import {groundUniforms,turf} from './woods/ground.js'
import {streetMask} from './surface/field.js'
import {stoneUniforms,stoneColor,stoneNormal,coat} from './surface/film.js'
import {nearby} from './nearby.js'

const mirror={
 bdProjection:{value:new T.Matrix4()},bdMirror:{value:null},bdStrength:{value:0},
 bdSurface:{value:new T.Vector4(0,1,0,0)},bdWheelMask:{value:null},
 bdStreetOrigin:{value:new T.Vector3(0,0,1/220)}
}

// Draw a common wear mask from real road axes. The same wheel paths
// shine in the rain and stay dark when traffic packs down new snow.
function laneField(graph){
 const cv=document.createElement('canvas');cv.width=cv.height=1024
 const c=cv.getContext('2d',{alpha:false})
 const tex=new T.CanvasTexture(cv);tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 mirror.bdWheelMask.value=tex
 const pieces=[]
 for(const {a,dx,dz,len,w,road} of graph.segments){
  if(road.u)continue
  const n=Math.ceil(len/112)
  for(let i=0;i<n;i++){
   const l=len/n,t=(i+.5)*l
   pieces.push({x:a.x+dx*t,z:a.z+dz*t,l,angle:Math.atan2(dz,dx),w,one:road.o})
  }
 }
 const field=nearby(pieces,96),origin=mirror.bdStreetOrigin.value
 let oldX=1e6,oldZ=1e6
 return (x,z)=>{
  if(Math.hypot(x-oldX,z-oldZ)<32)return
  oldX=x;oldZ=z
  const scale=1024/220
  origin.set(Math.round((x-110)*scale)/scale,Math.round((z-110)*scale)/scale,1/220)
  c.resetTransform();c.fillStyle='#000';c.fillRect(0,0,1024,1024)
  c.lineCap='round';c.globalCompositeOperation='lighten'
  c.scale(scale,scale);c.translate(-origin.x,-origin.y)
  for(const s of field.within(x,z,218)){
   if(s.w<1.55)continue
   c.save();c.translate(s.x,s.z);c.rotate(s.angle)
   const stripe=(y,width,col)=>{
    c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(-s.l/2,y);c.lineTo(s.l/2,y);c.stroke()
   }
   const lanes=s.one?(s.w>3.45?2:1):s.w>6.25?4:s.w>2.45?2:1
   const lane=Math.min(3.69,s.w*2/lanes)
   for(let i=0;i<lanes;i++)for(const sign of [-1,1]){
    const y=(i+.5-lanes*.5)*lane+.79*sign
    stripe(y,1.48,'#350000');stripe(y,.87,'#910000');stripe(y,.45,'#fc0000')
   }
   for(const side of [-1,1]){
    stripe(side*s.w,1.95,'#004800')
    stripe(side*s.w,.63,'#00d700')
   }
   c.restore()
  }
  c.globalCompositeOperation='source-over'
  tex.needsUpdate=true
 }
}

// One oblique mirror is shared by all nearby wet surfaces. The camera
// clips the underside of the city and reprojects the last frame between
// updates. No scene geometry is copied, and no recursive mirror is drawn.
export function reflections(scene,renderer,graph,fx,aggregate){
 const lanes=aggregate?streetMask(graph,renderer,mirror,aggregate):laneField(graph)
 const capture=new T.PerspectiveCamera(),normal=new T.Vector3(),plane=new T.Plane()
 const center=new T.Vector3(),direction=new T.Vector3(),up=new T.Vector3(),clip=new T.Vector4(),q=new T.Vector4()
 const mirrorPlane=new T.Plane()
 let target=null,until=0,skipped=false,nearRiver=false,sea=0,lastX=Infinity,lastZ=Infinity
 capture.userData.reflection=true
 function update(cam,p,indoors,paced=false){
  const {x,z}=p,h=graph.height
  lanes(x,z)
  const wet=air.bdRain.value>.05||air.bdSnow.value>.05
  if(Math.hypot(x-lastX,z-lastZ)>16){
   lastX=x;lastZ=z;nearRiver=false
   for(let radius=0;radius<=144;radius+=24){
    for(let j=0;j<16;j++){
     const u=x+radius*Math.sin(j*.392699),v=z+radius*Math.cos(j*.392699)
     if(graph.water.contains(u,v)){nearRiver=true;sea=h(u,v)-.036;break}
     if(!radius)break
    }
    if(nearRiver)break
   }
  }
  if(!fx.active||indoors||!wet&&!nearRiver){
   mirror.bdStrength.value=0;until=0
   if(target&&!fx.active){target.dispose();target=null;mirror.bdMirror.value=null}
   return
  }
  const time=performance.now()
  if(until>time&&Math.hypot(cam.position.x-capture.position.x,cam.position.z-capture.position.z)<2&&
    cam.quaternion.angleTo(lastView)<.052&&(paced||!skipped)){skipped=true;return false}
  skipped=false;until=time+(paced?108:68);lastView.copy(cam.quaternion)
  if(!target)target=new T.WebGLRenderTarget(640,384,{type:T.HalfFloatType})
  const water=nearRiver&&(!wet||graph.water.contains(x,z))
  if(water){
   normal.set(0,1,0)
   center.set(x,sea,z)
  }else{
   const a=6
   normal.set(h(x-a,z)-h(x+a,z),2*a,h(x,z-a)-h(x,z+a)).normalize()
   center.set(x,h(x,z)-.032,z)
  }
  plane.setFromNormalAndCoplanarPoint(normal,center)
  mirror.bdSurface.value.set(normal.x,normal.y,normal.z,plane.constant)
  const eye=plane.distanceToPoint(cam.position)
  if(eye<.06){mirror.bdStrength.value=0;return}
  capture.position.copy(cam.position).addScaledVector(normal,-2*eye)
  cam.getWorldDirection(direction).reflect(normal)
  up.set(0,1,0).applyQuaternion(cam.quaternion).reflect(normal)
  capture.up.copy(up)
  capture.lookAt(direction.add(capture.position))
  capture.fov=Math.min(142,cam.fov*1.13);capture.aspect=cam.aspect;capture.near=.15;capture.far=water?cam.far:800
  capture.updateMatrixWorld();capture.updateProjectionMatrix()
  const vp=capture.projectionMatrix,e=vp.elements
  mirrorPlane.copy(plane)
  // The Charles surface follows a surveyed grid with centimetre steps.
  // Move just the clip (never the reflecting eye) above those ripples,
  // or the far half of the image can contain the underside of the river.
  if(water)mirrorPlane.constant-=.114
  mirrorPlane.applyMatrix4(capture.matrixWorldInverse)
  clip.set(mirrorPlane.normal.x,mirrorPlane.normal.y,mirrorPlane.normal.z,mirrorPlane.constant)
  q.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14])
  clip.multiplyScalar(2/clip.dot(q))
  e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w
  capture.projectionMatrixInverse.copy(vp).invert()
  mirror.bdProjection.value.multiplyMatrices(vp,capture.matrixWorldInverse)
  mirror.bdMirror.value=null;mirror.bdStrength.value=0
  const prev=renderer.getRenderTarget(),shadow=renderer.shadowMap.needsUpdate
  renderer.shadowMap.needsUpdate=false
  renderer.setRenderTarget(target)
  const river=scene.userData.water,wasVisible=river?.visible
  if(river)river.visible=false
  try{renderer.render(scene,capture)}finally{
   if(river)river.visible=wasVisible
   renderer.setRenderTarget(prev)
   renderer.shadowMap.needsUpdate=shadow
  }
  mirror.bdMirror.value=target.texture;mirror.bdStrength.value=1
  return true
 }
 const lastView=new T.Quaternion()
 return update
}

const shared=`
 float bdPack=0.;
 uniform mat4 bdProjection;
 uniform sampler2D bdMirror,bdNoise,bdWheelMask;
 uniform vec4 bdSurface;
 uniform vec3 bdHaze,bdSun,bdStreetOrigin;
 uniform float bdRain,bdSnow,bdSeason,bdTime,bdStrength,bdOvercast,bdTwilight;
 uniform vec2 bdDrift;
 vec3 bdReflection(vec3 p,vec3 eye,vec2 delta,float scatter,vec3 background){
  if(bdStrength<.001)return background;
  float level=dot(bdSurface,vec4(p,1.));
  vec4 ref=bdProjection*vec4(p-bdSurface.xyz*level,1.);
  if(ref.w<.001)return background;
  vec2 st=ref.xy*(.5/ref.w)+.5+delta;
  vec2 edge=min(st,1.-st);
  float fade=smoothstep(.01,.099,min(edge.x,edge.y))*(1.-smoothstep(.19,2.5,abs(level)));
  vec2 dv=vec2(0.,scatter);
  vec3 color=texture2D(bdMirror,st).rgb*.50;
  color+=(texture2D(bdMirror,st+dv).rgb+texture2D(bdMirror,st-dv).rgb)*.25;
  return mix(background,color,fade);
 }
 vec2 bdPaths(vec2 point){
  vec2 q=(point-bdStreetOrigin.xy)*bdStreetOrigin.z;
  vec2 edge=min(q,1.-q);
  return texture2D(bdWheelMask,vec2(q.x,1.-q.y)).rg*smoothstep(.02,.23,min(edge.x,edge.y));
 }
`
const wetCode=`
 vec3 eye=normalize(vViewPosition)*mat3(viewMatrix);
 vec3 point=cameraPosition-vViewPosition*mat3(viewMatrix);
 vec2 lane=bdPaths(point.xz);
 vec3 rocks=texture2D(bdNoise,point.xz*.053).xyz;
 float grit=rocks.r-.5;
 float stain=texture2D(bdNoise,point.xz*.00131).r;
 float patches=texture2D(bdNoise,point.xz*.0051).b;
 float oil=smoothstep(.3,.87,patches*.75+stain*.33+grit*.15);
 float paint=BD_MARK;
 float asphalt=BD_ROAD;
 float tyre=lane.r*asphalt;
 float dust=lane.g*(.64+grit*.55);
 outgoingLight*=1.+asphalt*((stain-.5)*.15+(patches-.5)*.075-tyre*.10)-dust*.27;
 outgoingLight*=1.-paint*smoothstep(.7,.99,rocks.r)*.33;
 float moisture=max(bdRain,bdSnow*(1.-bdPack)*(.413+.551*tyre+.12*paint));
 if(moisture>.01){
  float angle=clamp(1.-eye.y,.0,1.);
  float pool=smoothstep(.68,.83,oil+grit*.15+.17*dust);
  float wave=texture2D(bdNoise,point.xz*.014+bdTime*vec2(.013,.025)).g-.5;
  vec2 offset=((rocks.gb-.5)*vec2(.0043,.056)+vec2(0.,.008)*wave)*(1.-.84*pool);
  vec3 reflection=bdReflection(point,eye,offset,(1.-pool)*.016,bdHaze*.51);
  float fresnel=.036+.88*pow(angle,3.);
  float strength=(.39+.79*pool+.26*tyre+.22*oil)*(.41+.62*asphalt+.31*paint);
  outgoingLight*=1.-moisture*(.42-.22*paint);
  outgoingLight=mix(outgoingLight,reflection,min(.87,moisture*fresnel*strength));
  vec3 R=reflect(-eye,vec3(0.,1.,0.));
  float sparkle=pow(max(0.,dot(R,bdSun)),47.);
  outgoingLight+=bdRain*vec3(.44,.35,.24)*(sparkle*oil)*(1.-bdOvercast*.94);
 }
`
const riverCode=`
 vec3 eye=normalize(vViewPosition)*mat3(viewMatrix);
 vec3 point=cameraPosition-vViewPosition*mat3(viewMatrix);
 vec2 wave=point.xz+bdDrift*.107;
 vec2 crest=texture2D(bdNoise,wave*vec2(.018,.063)).rg-.5;
 crest+=texture2D(bdNoise,point.xz*vec2(.006,.031)-bdDrift*.00088).bg-.5;
 // Attenuate each wave before it becomes narrower than a pixel at
 // grazing angles. A plain sine aliases into rings across the far bank.
 vec2 pWave=vec2(dot(point.xz,vec2(2.3,9.)),dot(point.xz,vec2(-3.78,6.17)));
 vec2 strength=1.-smoothstep(vec2(.54),vec2(3.05),fwidth(pWave));
 vec2 distortion=texture2D(bdNoise,wave*vec2(.0013,.0027)).bg;
 vec2 swell=sin(pWave+bdTime*vec2(1.71,2.04)+distortion*13.+crest.xx*3.)*strength;
 crest.y+=dot(swell,vec2(.21,.138));
 crest.x+=swell.y*.123;
 float chop=1.+bdRain*.51;
 float fresnel=.16+.74*pow(1.-clamp(eye.y,.0,1.),3.);
 vec3 reflectSky=bdReflection(point,eye,crest*vec2(.006,.045)*chop,.0018,mix(outgoingLight,bdHaze,.52));
 vec3 N=normalize(vec3(crest.x*.104,1.,crest.y*.19)*vec3(chop,1.,chop));
 float spec=pow(clamp(dot(reflect(-eye,N),bdSun),.0,1.),245.)*(1.-bdOvercast)*smoothstep(-.023,.011,bdSun.y);
 vec3 green=vec3(.031,.147,.153)*(.81+.36*crest.x)*(1.-.86*bdNight);
 vec3 basin=mix(outgoingLight*vec3(.45,.72,.77),green,.44);
 outgoingLight=mix(basin,reflectSky,fresnel)+mix(vec3(3.,2.7,2.24),vec3(3.,1.69,.72),bdTwilight)*spec;
`
const grassCode=`
 vec2 lawn=(cameraPosition-vViewPosition*mat3(viewMatrix)).xz;
 vec3 grain=texture2D(bdNoise,lawn*vec2(.186,.081)).rgb;
 vec3 patchiness=texture2D(bdNoise,lawn*.0067).rgb;
 vec3 blades=texture2D(bdNoise,lawn*vec2(.317,.141)+patchiness.gb*.025).rgb;
 float turfPatch=texture2D(bdNoise,lawn*.0012).g;
 float stripes=smoothstep(-.72,.72,cos(dot(lawn,vec2(.916,.695))+.173*patchiness.r));
 vec3 fall=vec3(.127,.191,.046);
 vec3 spring=vec3(.138,.267,.058);
 vec3 turf=bdSeason<.5?spring:bdSeason<1.5?vec3(.093,.199,.047):bdSeason<2.5?fall:vec3(.216,.168,.084);
 float dry=smoothstep(.471,.935,patchiness.b*.71+.334*turfPatch+.273*grain.g-.09);
 vec3 straw=bdSeason<1.5?vec3(.286,.319,.101):vec3(.293,.207,.087);
 float fine=.35*(blades.r-.5)+.467*(grain.g-.5);
 float tuft=.773+.272*turfPatch+.251*(patchiness.g-.5)+.09*stripes+fine;
 diffuseColor.rgb=mix(turf,straw,dry*.614)*tuft;
`

const forestShade=`
 {
  vec2 world=(cameraPosition-vViewPosition*mat3(viewMatrix)).xz;
  vec3 shade=groveField(world);
  float soft=1.-.223*bdSnow;
  diffuseColor.rgb*=mix(1.,shade.g,soft);
  if(bdSeason>1.5&&bdSeason<2.5&&shade.b>.01&&bdSnow<.4){
   vec3 leaf=texture2D(bdNoise,world*vec2(.047,.103)).rgb;
   vec2 litter=texture2D(bdNoise,(world+.121*leaf.xz)*.0128).gb;
   float size=shade.b*.513+.081;
   float color=mix(.44,1.,leaf.b);
   vec3 detritus=mix(vec3(.408,.114,.019),vec3(.763,.449,.058),litter.x);
   float cover=smoothstep(1.06-size,1.246-size,leaf.r+.207*litter.y);
   diffuseColor.rgb=mix(diffuseColor.rgb,detritus*color,.393*cover*shade.b*shade.g);
  }
 }
`

// Called by the shared city-lighting hook for both streamed and static
// materials. Ground material IDs in the Cambridge survey use one atlas.
export function surfaceShader(shader,kind){
 const roads=['road','under','gold','paint','curb','edge','stone','sidewalk','brick','walk','city'].includes(kind)
 const define=code=>code.replaceAll('BD_ROAD',kind==='city'?'float(zone==1.)':kind==='road'||kind==='under'?'1.':'0.')
  .replaceAll('BD_WALK',['sidewalk','walk','curb','brick','stone','edge'].includes(kind)?'1.':'0.')
  .replaceAll('BD_MARK',kind==='city'?'float(zone>=6.)':kind==='gold'||kind==='paint'?'1.':'0.')
 Object.assign(shader.uniforms,air,mirror,{bdNight:nightMix})
 const planted=turf.arbMap.value&&kind!=='water'
 if(planted)Object.assign(shader.uniforms,turf)
 const pavement=mirror.bdChips&&['road','under','gold','paint','city'].includes(kind)
 let code=(planted?groundUniforms:'')+shared+(pavement?stoneUniforms:'')+shader.fragmentShader
 if(kind!=='water')code=code.replace('#include <alphamap_fragment>',define((kind==='grass'?grassCode:pavement?stoneColor:'')+(pavement?slush:powder)+(planted?forestShade:''))+'\n#include <alphamap_fragment>')
 if(pavement)code=code.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>'+stoneNormal)
 if(kind==='water'||roads)code=code.replace('#include <opaque_fragment>','{\n'+define(kind==='water'?riverCode:pavement?coat(wetCode):wetCode)+'\n}\n#include <opaque_fragment>')
 shader.fragmentShader=code
}
