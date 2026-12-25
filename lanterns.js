import * as T from 'three'
import {nightMix} from './nightState.js'
import {nearby} from './nearby.js'

// Keep the emitter and the actual sculpted lens together. Architectural
// frames supply their local height before the buildings are draped.
export function opal(scene,[x,y,z],color=0xffca89,power=.68){
 const lights=scene.userData.streetLights??=[]
 lights.push({x,z,y:y+(scene.userData.height?.(x,z)??0),color,power})
}

// Lamp models reserve full red in their vertex tint for the glass only.
// The ironwork, mounting arm and cap still receive light from the street.
export function luminousGlass(color){
 const mat=new T.MeshLambertMaterial({vertexColors:true,emissive:color,emissiveIntensity:1.65})
 mat.onBeforeCompile=s=>{
  s.uniforms.lampPower=nightMix
  s.fragmentShader='uniform float lampPower;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance *= lampPower * step(.99, diffuseColor.r);
  `)
 }
 mat.customProgramCacheKey=()=> 'lamppost-glass'
 return mat
}

// Two batches for the whole visible street. Depth-tested quads keep the
// halo behind intervening geometry, including when viewed in the mirror.
// Lift only to the front surface of the globe, not through the next wall.
export function glowBatch(scene,capacity,signal=false){
 const g=new T.InstancedBufferGeometry(),plane=new T.PlaneGeometry(2,2)
 g.setIndex(plane.index);g.setAttribute('position',plane.attributes.position)
 const attr=(key,width)=>{
  const a=new T.InstancedBufferAttribute(new Float32Array(capacity*width),width)
  a.setUsage(T.DynamicDrawUsage)
  g.setAttribute(key,a)
  return a
 }
 const points=attr('bulb',4),tones=attr('tint',4)
 const mat=new T.ShaderMaterial({
  uniforms:{lampPower:nightMix},defines:signal?{SIGNAL_HEAD:1}:{},
  blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,
  vertexShader:`
   attribute vec4 bulb;
   attribute vec4 tint;
   uniform float lampPower;
   varying vec2 delta;
   varying vec4 hue;
   void main(){
    vec3 toEye=cameraPosition-bulb.xyz;
    float d=max(length(toEye),.01);
    float falloff=lampPower*tint.a;
    #ifdef SIGNAL_HEAD
     // The signal visor cuts off side views. bulb.w is the head yaw.
     falloff*=smoothstep(.11,.67,dot(toEye.xz/d,vec2(sin(bulb.w),cos(bulb.w))));
     float radius=.86+.006*d;
     float depth=.014;
     float endAt=188.;
    #else
     // bulb.w is the instance pool's draw distance minus its refresh step.
     float radius=1.97+.015*d;
     float depth=bulb.w>220. ? .412 : .288;
     float endAt=bulb.w;
    #endif
    falloff*=smoothstep(.65,2.,d)*(1.-smoothstep(.55*endAt,endAt,d));
    vec3 center=bulb.xyz+toEye*(depth/d);
    vec4 view=viewMatrix*vec4(center,1.);
    view.xy+=position.xy*radius;
    delta=position.xy;
    hue=vec4(tint.rgb,falloff);
    gl_Position=falloff>0.?projectionMatrix*view:vec4(2.,2.,2.,1.);
   }`,
  fragmentShader:`
   varying vec2 delta;
   varying vec4 hue;
   void main(){
    // Tight optical bloom, then a faint scattering skirt. This pass adds
    // directly in display space, after the glass has been lit and shaded.
    float r=dot(delta,delta);
    #ifdef SIGNAL_HEAD
     float glow=dot(vec3(.35,.18,.076),exp2(-r*vec3(176.,39.,8.)));
    #else
     float glow=dot(vec3(.56,.38,.167),exp2(-r*vec3(185.,38.,7.8)));
     glow+=.055*exp2(-7.*r-382.*delta.y*delta.y);
    #endif
    gl_FragColor=vec4(hue.rgb,min(1.,hue.a*glow));
   }`
 })
 const mesh=new T.Mesh(g,mat)
 mesh.name=signal?'Traffic signal glow':'Street lantern glow'
 mesh.frustumCulled=false;mesh.renderOrder=2
 g.instanceCount=0
 scene.add(mesh)
 return {
  set(i,x,y,z,color,power,parameter){
   points.setXYZW(i,x,y,z,parameter)
   tones.setXYZW(i,(color>>16)/255,((color>>8)&255)/255,(color&255)/255,power)
  },
  finish(n){
   g.instanceCount=n
   if(!n)return
   for(const a of [points,tones]){
    a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true
   }
  }
 }
}

export function postGlows(scene){
 const all=scene.userData.streetLights,grid=nearby(all)
 const capacity=Math.min(768,all.length),batch=glowBatch(scene,capacity)
 return (x,z)=>{
  let n=0
  for(const p of grid.within(x,z,243)){
   const mast=p.power>1.15
   batch.set(n++,p.x,p.y,p.z,p.color,Math.sqrt(p.power),mast?222:p.power<.78?166:216)
   if(n===capacity)break
  }
  batch.finish(n)
 }
}
