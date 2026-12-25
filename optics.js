import * as T from 'three'
import {nightMix} from './nightState.js'

// Screen-space contact shadows complement the large sun map. Reconstruct
// positions in camera metres, so the filter also works on tall buildings,
// tilted bridges, car interiors and when switching to the walk camera.
const vertex=`
 varying vec2 uv0;
 void main(){
  uv0=uv;
  gl_Position=vec4(position.xy,0.,1.);
 }
`
const camera=`
 varying vec2 uv0;
 uniform highp sampler2D depth;
 uniform vec2 frustum,texel;
 uniform float farZ,nearZ;
 float eyeZ(vec2 at){
  float z=texture2D(depth,at).x;
  return nearZ/((1.-z)+z*(nearZ/farZ));
 }
 vec3 probe(vec2 at){
  // Half-resolution samples otherwise fall directly on depth texel edges.
  // Rounding one row the wrong way makes a slope look like a staircase.
  // Reconstruct every ray through the center of its actual depth sample.
  vec2 uv=(floor(clamp(at,texel*.5,1.-texel*.5)/texel)+.5)*texel;
  return vec3((uv*2.-1.)*frustum,-1.)*eyeZ(uv);
 }
`
const aoCode=camera+`
 void main(){
  vec2 origin=(2.*floor(gl_FragCoord.xy)+.5)*texel;
  vec3 p=probe(origin);
  float d=-p.z;
  if(d>130.){gl_FragColor=vec4(1.,min(300.,d),0.,1.);return;}
  vec2 dx=vec2(texel.x,0.),dy=vec2(0.,texel.y);
  vec3 L=p-probe(origin-dx),R=probe(origin+dx)-p;
  vec3 B=p-probe(origin-dy),U=probe(origin+dy)-p;
  vec3 horizontal=abs(L.z)<abs(R.z)&&L.x!=0.||R.x==0.?L:R;
  vec3 vertical=abs(B.z)<abs(U.z)&&B.y!=0.||U.y==0.?B:U;
  vec3 n=normalize(cross(horizontal,vertical));
  vec2 start=floor(gl_FragCoord.xy);
  float seed=fract(52.982*fract(dot(start,vec2(.06711,.0058388))));
  vec2 offset=vec2(cos(6.283*seed),sin(6.283*seed));
  float span=clamp(d*.17,.085,2.6);
  vec2 radius=min(vec2(.152),span/(frustum*2.*d));
  float acc=0.;
  for(int i=0;i<14;i++){
   float r=(float(i)+.56+.36*seed)/14.;
   vec2 uv=origin+offset*radius*(r*r+.018);
   vec3 ray=probe(uv)-p;
   float q=max(.0000001,dot(ray,ray));
   float slope=(dot(n,ray)-.002-.00062*d)*inversesqrt(q);
   float weight=max(0.,1.-q/(span*span));
   acc+=max(0.,slope-.058)*weight*weight;
   offset=mat2(-.73737,.67549,-.67549,-.73737)*offset;
  }
  float occ=clamp(acc*.208,0.,.69)*(1.-smoothstep(44.,130.,d));
  gl_FragColor=vec4(1.-occ,d,0.,1.);
 }`
const bloomCode=`
 varying vec2 uv0;
 uniform vec2 stepUV;
 uniform sampler2D source;
 uniform float night,first;
 vec3 sampleLight(vec2 uv){
  vec3 c=min(texture2D(source,uv).rgb,vec3(8.));
  float b=max(c.r,max(c.g,c.b));
  return c*mix(1.,smoothstep(mix(.72,.18,night),mix(1.65,.74,night),b),first);
 }
 void main(){
  vec2 p=stepUV;
  vec3 glow=sampleLight(uv0)*4.;
  glow+=sampleLight(uv0+p);
  glow+=sampleLight(uv0-p);
  glow+=sampleLight(uv0+vec2(p.x,-p.y));
  glow+=sampleLight(uv0+vec2(-p.x,p.y));
  gl_FragColor=vec4(glow*.125,1.);
 }`
const passCode=camera+`
 uniform sampler2D source,shade,glow,halo;
 uniform float night;
 float bilateral(vec2 uv,float z,inout float sum){
  vec2 oc=texture2D(shade,uv).xy;
  float w=1./(1.+abs(z-oc.g)*34./(.18+z));
  sum+=w;return w*oc.r;
 }
 void main(){
  float z=eyeZ(uv0);
  vec3 c=texture2D(source,uv0).rgb;
  // Bilateral upsampling retains narrow lamp posts and wheel spokes.
  float total=.055,light=.055;
  if(z<130.){
   vec2 tap=texel*2.;
   float center=bilateral(uv0,z,total);
   light+=2.*center; total+=total-.055;
   light+=bilateral(uv0+tap,z,total);
   light+=bilateral(uv0-tap,z,total);
   light+=bilateral(uv0+vec2(tap.x,-tap.y),z,total);
   light+=bilateral(uv0+vec2(-tap.x,tap.y),z,total);
   light+=bilateral(uv0+vec2(tap.x,0.),z,total);
   light+=bilateral(uv0-vec2(tap.x,0.),z,total);
   light+=bilateral(uv0+vec2(0.,tap.y),z,total);
   light+=bilateral(uv0-vec2(0.,tap.y),z,total);
  }
  float occ=clamp(light/total,.36,1.);
  c*=mix(occ*occ,occ,.65+.35*night);
  c+=texture2D(glow,uv0).rgb*mix(.088,.25,night)+texture2D(halo,uv0).rgb*mix(.072,.23,night);
  // Gentle shoulder keeps detail in headlights and sunlit white trim.
  float l=dot(c,vec3(.2126,.7152,.0722));
  c=mix(vec3(l),c,1.075);
  c=max(vec3(0.),c);
  vec3 high=max(c-.50,0.);
  c=min(c,vec3(.50))+high/(1.+high*1.86);
  vec3 shadowTint=vec3(.934,.985,1.056);
  c*=mix(shadowTint,vec3(1.04,1.008,.974),smoothstep(.01,.23,l));
  c=pow(c,vec3(1.027-.06*night));
  c*=1.10-.03*night;
  vec2 dist=(uv0-.5)*1.41;
  c*=1.-(.18+.045*night)*dot(dist,dist);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`

// Keep the city render to one pass. AO and highlights use only the depth
// and color already produced. Zero render targets allocated on mobile.
export function optics(renderer,compact){
 const supported=!compact&&renderer.extensions.has('EXT_color_buffer_float')
 let active=supported,stage
 const screen=new T.Vector2()
 function init(){
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
  const quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false
  const gl=renderer.getContext()
  const samples=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)
  const target=new T.WebGLRenderTarget(1,1,{
   type:T.HalfFloatType,samples:samples.includes(4)?4:samples.includes(2)?2:0,
   depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
  })
  const layer=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
  const shade=layer(),tiny=layer(),glow=layer(),halo=layer()
  const shared={night:nightMix,source:{value:target.texture},depth:{value:target.depthTexture},
   nearZ:{value:.2},farZ:{value:1400},frustum:{value:new T.Vector2()},texel:{value:new T.Vector2()}}
  const shader=(code,uniforms={})=>new T.ShaderMaterial({uniforms:{...shared,...uniforms},vertexShader:vertex,
   fragmentShader:code,depthWrite:false,depthTest:false,toneMapped:false})
  const ao=shader(aoCode),bloom=shader(bloomCode,{stepUV:{value:new T.Vector2()},first:{value:1},source:{value:null}})
  const grade=shader(passCode,{shade:{value:shade.texture},glow:{value:glow.texture},halo:{value:halo.texture}})
  function pass(mat,dest){
   quad.material=mat
   renderer.setRenderTarget(dest)
   renderer.render(quad,camera)
  }
  function blur(src,dst,level,s){
   bloom.uniforms.source.value=src.texture
   bloom.uniforms.first.value=level
   bloom.uniforms.stepUV.value.set(s/src.width,s/src.height)
   pass(bloom,dst)
  }
  function draw(scene,view,overlay){
   renderer.getDrawingBufferSize(screen)
   const w=screen.x,h=screen.y
   if(target.width!==w||target.height!==h){
    const size=(t,n)=>t.setSize(Math.max(1,Math.ceil(w/n)),Math.max(1,Math.ceil(h/n)))
    size(target,1);size(shade,2);size(tiny,4);size(glow,8);size(halo,20)
    shared.texel.value.set(1/w,1/h)
   }
   shared.nearZ.value=view.near;shared.farZ.value=view.far
   shared.frustum.value.set(1/view.projectionMatrix.elements[0],1/view.projectionMatrix.elements[5])
   renderer.setRenderTarget(target);renderer.render(scene,view)
   pass(ao,shade)
   blur(target,tiny,1,1.16);blur(tiny,glow,0,1.18);blur(glow,halo,0,1.5)
   pass(grade,null)
   overlay?.(renderer,view,grade)
  }
  function dispose(){
   for(const t of [target,shade,tiny,glow,halo])t.dispose()
   for(const m of [ao,bloom,grade])m.dispose()
   quad.geometry.dispose()
  }
  return {draw,dispose}
 }
 return {supported,get active(){return active},set active(on){
  active=supported&&on
  if(!active&&stage){stage.dispose();stage=null}
 },render(scene,view,overlay){
  if(active){stage??=init();stage.draw(scene,view,overlay)}
  else renderer.render(scene,view)
 }}
}
