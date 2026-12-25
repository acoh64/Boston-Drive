import {AdditiveBlending,Mesh,PlaneGeometry,ShaderMaterial} from 'three'
import {finish as surface} from '../../coach/joint.js'

// The camera is looking straight into the low beams. Shape the light on the
// real reflector, behind its clear cover, before the game's HDR bloom pass.
const reflector=`
 if(tag==10.||tag==11.){
  vec2 p=panel.xy-vec2(.661,.846);
  float high=length((panel.xy-vec2(.539,.836))*vec2(18.,20.));
  vec2 q=p*vec2(10.2,12.8);
  float radius=length(q);
  float side=smoothstep(.753,.791,panel.x);
  float facing=abs(dot(normal,normalize(vViewPosition)));
  float rim=exp(-240.*pow(abs(radius-.936),2.));
  vec3 tungsten=vec3(1.,.75,.398);
  float hot=exp(-7.1*dot(q,q));
  float lateral=exp(-1.71*q.y*q.y-1.49*q.x*q.x);
  float flare=exp(-2.7*q.x*q.x-33.*q.y*q.y);
  vec2 lamp=(panel.xy-vec2(.806,.853))*vec2(31.,23.);
  float amber=exp(-dot(lamp,lamp));
  // Only the outer section blinks. The inner high beam stays off.
  if(tag==11.){
   float facets=.28+.72*facing;
   float cup=(.26+1.45*facets)*(1.-smoothstep(.68,1.05,radius));
   float beam=cup*.55+.34*rim+7.6*hot+4.62*flare;
   totalEmissiveRadiance=bcNight*tungsten*(.054+.192*facets*exp(-3.*high*high)+beam);
  }else{
   float grooves=.5+.5*sin(328.*p.x+7.*p.y);
   vec3 glass=vec3(.023,.032,.044)+tungsten*(.087+.085*grooves+.111*rim+(.59+.22*grooves)*lateral+5.6*hot);
   vec3 turnLamp=vec3(1.,.278,.016)*(.37+.173*grooves+turn*(1.57+2.74*amber));
   totalEmissiveRadiance=bcNight*mix(glass,turnLamp,side);
   diffuseColor.a=.288+.083*grooves+.176*side;
  }
 }else if(tag==15.){
  totalEmissiveRadiance=vec3(1.,.218,.008)*(turn*3.54+bcNight*.145);
 }
`

// Broad sources seen in the clear coat. Evaluate their angular extent at
// the moving panel, in metres in the Highlander's reference frame.
const rig=`
 uniform float streetRun;
 float strip(vec3 r, vec3 toLamp, vec3 axis, float w, float h, float blur){
  vec3 v=normalize(toLamp);
  vec3 u=normalize(cross(v,axis));
  vec3 gap=r-v;
  vec2 st=abs(vec2(dot(gap,cross(u,v)),dot(gap,u)));
  vec2 box=st/(vec2(w,h)+blur);
  return smoothstep(.32,.78,dot(v,r))*exp(-1.97*dot(box,box));
 }
`
const finish=`
 if(skin||bright||pane||tag==16.){
  vec3 n=normalize(normal*mat3(viewMatrix)*bdAxes);
  vec3 eye=normalize(vViewPosition*mat3(viewMatrix)*bdAxes);
  vec3 r=reflect(-eye,n);
  vec3 surfaceAt=bcPanel-vec3(0.,0.,streetRun);
  vec3 key=vec3(1.6,4.64,-.79)-surfaceAt;
  vec3 shop=vec3(4.63,2.8,-4.51)-surfaceAt;
  vec3 blue=vec3(-4.88,3.5,-2.14)-surfaceAt;
  vec3 horizon=vec3(0.,3.9,7.1)-surfaceAt;
  float blur=skin?.157:bright?.094:.043;
  float street=strip(r,key,vec3(0.,0.,1.),.204,.056,blur);
  float windows=strip(r,shop,vec3(0.,1.,0.),.142,.21,blur);
  float shops=strip(r,blue,vec3(0.,1.,0.),.135,.248,blur);
  float awning=strip(r,horizon,vec3(1.,0.,0.),.75,.076,blur);
  float gold=strip(r,vec3(-1.86,3.7,5.8)-surfaceAt,vec3(.88,.27,.0),.27,.036,blur*.81);
  float sky=smoothstep(-.17,.55,r.y);
  float grazing=pow(1.-clamp(dot(eye,n),0.,1.),3.);
  vec3 luminous=vec3(1.,.704,.382)*(street*.24+windows*.148+gold*.175)+
    vec3(.52,.736,1.)*(shops*.093+awning*.076);
  vec3 environmental=vec3(.003,.004,.006)+vec3(.009,.016,.031)*sky;
  float shade=smoothstep(.21,.82,panel.y);
  float overhead=max(dot(n,normalize(key)),0.);
  float shoulder=max(dot(n,normalize(blue)),0.);
  float corner=max(dot(n,normalize(shop)),0.);
  vec3 bounce=vec3(1.,.807,.643)*(.014*overhead+.011*corner)+
    vec3(.58,.767,1.)*.014*shoulder;
  if(skin){
   vec2 spill=(panel.xy-vec2(.666,.731))*vec2(6.4,38.);
   outgoingLight+=vec3(.073,.048,.018)*exp(-dot(spill,spill));
   outgoingLight=outgoingLight*.88+(.27+.73*shade)*
     (bounce+(luminous+environmental)*(.46+.57*grazing));
  }else if(pane){
   outgoingLight=outgoingLight*.8+environmental*.46+luminous*(.5+.79*grazing);
   if(tag==7.&&bcCoat.w<.5){
    float sunband=smoothstep(1.426,1.581,panel.y);
    vec2 tint=vec2(bcPanel.x*.86-.56,(panel.y-.14*bcPanel.x-1.314)*8.);
    float reflection=.052*exp(-dot(tint,tint));
    float ridge=36.*(panel.y-.117*bcPanel.x-1.403);
    reflection+=.028*exp(-ridge*ridge-tint.x*tint.x);
    outgoingLight+=vec3(.55,.712,1.)*(.012+reflection);
    diffuseColor.a+=.027+.208*sunband;
    outgoingLight*=1.-.39*sunband;
   }else if(tag==8.&&bcCoat.w==5.)diffuseColor.a=.952;
  }else if(tag==16.){
   vec2 fog=(panel.xy-vec2(.726,.601))*vec2(23.3,22.9);
   float ring=length(fog);
   outgoingLight=outgoingLight*(.65+.24*fog.y)+vec3(.048,.061,.076)*
    (exp(-265.*(ring-.34)*(ring-.34))+.54*exp(-93.*(ring-.87)*(ring-.87)));
   diffuseColor.a=.83;
  }else{
   outgoingLight+=(luminous*1.31+bounce*1.87+environmental*1.38)*(.4+.6*shade);
  }
 }
`
const driver=`
 vec3 n=normalize(normal*mat3(viewMatrix)*bdAxes);
 float openWindow=max(.0,dot(n,normalize(vec3(.82,.41,-.92))));
 outgoingLight+=diffuseColor.rgb*(vec3(.145,.115,.089)*openWindow+vec3(.022,.04,.048));
`

function lightPanel(material,travelling,actor){
 const base=material.onBeforeCompile,key=material.customProgramCacheKey()
 material.customProgramCacheKey=()=>key+'|signal-'+(actor?'driver':'highlander')
 material.onBeforeCompile=function(shader,renderer){
  base.call(this,shader,renderer)
  if(actor){
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
    driver+'\n#include <opaque_fragment>')
   return
  }
  if(!shader.fragmentShader.includes('vec4 env=bcCityLight(p,ray,blur);'))throw Error('Signal shot needs the full coach finish')
  shader.uniforms.streetRun=travelling
  shader.fragmentShader=rig+shader.fragmentShader
   .replace('#include <opaque_fragment>',finish+'\n#include <opaque_fragment>')
   .replace('#include <lights_physical_fragment>',reflector+'\n#include <lights_physical_fragment>')
   .replace('vec4 env=bcCityLight(p,ray,blur);','vec4 env=bcCityLight(p,ray,skin?max(blur,1.55):blur);')
 }
 material.needsUpdate=true
}

// Soft contact under the axles and a little penumbra from the street lamp.
// Follow the road's grade independently of acceleration and suspension.
function underbody(scene,g){
 const road=new PlaneGeometry(4.75,7.2,14,23)
 road.rotateX(-Math.PI/2)
 const material=new ShaderMaterial({
  depthWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  vertexShader:`
   varying vec2 offset;
   void main(){
    offset=position.xz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 offset;
   void main(){
    vec2 p=abs(offset);
    vec2 tire=(p-vec2(.79,1.36))/vec2(.168,.333);
    vec2 s=abs(offset+vec2(.08,.24))/vec2(1.14,2.59);
    s=s*s;
    float floorpan=exp(-dot(s,s));
    float wheels=exp(-dot(tire,tire));
    gl_FragColor=vec4(.0018,.0015,.0023,.624*floorpan+.279*wheels);
   }`
 })
 const shade=new Mesh(road,material)
 shade.renderOrder=-1
 scene.add(shade)
 const pos=road.attributes.position
 return ({x,z,yaw})=>{
  shade.position.set(x,0,z)
  shade.rotation.y=yaw
  const c=Math.cos(yaw),s=Math.sin(yaw)
  for(let i=0;i<pos.count;i++){
   const a=pos.getX(i),b=pos.getZ(i)
   pos.setY(i,g.driveHeight(x+a*c+b*s,z+b*c-a*s)+.023)
  }
  pos.needsUpdate=true
 }
}

// A short camera streak just outside the hot center of each halogen bulb.
// Lock its optical axis to the actual low beam. Neither the grille nor the
// license plate should cut a hard edge into an in-lens reflection.
function glints(car){
 const plane=new PlaneGeometry(1.18,.74)
 const material=new ShaderMaterial({
  transparent:true,blending:AdditiveBlending,depthWrite:false,depthTest:false,
  vertexShader:`
   varying vec2 p;
   void main(){
    p=position.xy;
    vec4 at=modelViewMatrix*vec4(0.,0.,0.,1.);
    at.xy+=p;
    gl_Position=projectionMatrix*at;
   }`,
  fragmentShader:`
   varying vec2 p;
   void main(){
    float r=dot(p,p);
    float veil=.127*exp(-118.*r)+.022*exp(-35.*r);
    float streak=.093*exp(-29.*r-19900.*p.y*p.y);
    vec2 d=vec2(p.y-p.x*.9,p.y+p.x*.9);
    vec2 iris=exp(vec2(-106.*r)-11200.*d*d);
    float aperture=.051*(iris.x+iris.y);
    gl_FragColor=vec4(1.,.755,.374,veil+streak+aperture);
   }`
 })
 for(const side of [-1,1]){
  const lens=new Mesh(plane,material)
  lens.position.set(.661*side,.846,-2.06)
  lens.renderOrder=9
  car.root.add(lens)
 }
}

// In a head-on shot the liftgate glass lies behind the windshield. The two
// share a transparent draw call. Keep the windshield last in the detailed
// index range so the rear pane can't carve a hole in the sky reflection.
function windshieldLast(geometry){
 const {parts,surface:finish}=geometry.attributes
 const {array}=geometry.index
 const count=geometry.drawRange.count
 const indices=new Uint32Array(count)
 let cursor=0
 for(const front of [false,true]){
  for(let i=0;i<count;i+=3){
   const k=array[i]
   const windshield=finish.getX(k)===surface.glass&&parts.getX(k)===0
   if(front!==windshield)continue
   indices[cursor++]=k
   indices[cursor++]=array[i+1]
   indices[cursor++]=array[i+2]
  }
 }
 array.set(indices)
 geometry.index.needsUpdate=true
}

export function setupHeadlights({car,p,scene,g,name}){
 glints(car)
 // The Longfellow is a separate road deck. It uses the car's own
 // contact shadow, leaving the extra close-up ground pass on Charles.
 const shadow=name==='signal'?underbody(scene,g):null
 const halos=scene.getObjectByName('Vehicle lamp glow')
 const travelling={value:0},start={x:p.x,z:p.z}
 car.custom.coach.traverse(mesh=>{
  if(mesh.geometry?.attributes?.surface){
   if(mesh.material.transparent)windshieldLast(mesh.geometry)
   lightPanel(mesh.material,travelling,false)
  }else if(mesh.isSkinnedMesh)lightPanel(mesh.material,travelling,true)
 })
 return {
  view(){
   shadow?.(p)
   travelling.value=Math.hypot(p.x-start.x,p.z-start.z)
   // Keep the street traffic and all the other practical light sources.
   if(halos?.userData.traffic!=null)halos.geometry.instanceCount=halos.userData.traffic
   // Keep the full-detail body and wheels for the entire move.
   car.custom.tour=true
  }
 }
}
