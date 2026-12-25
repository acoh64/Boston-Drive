// Follow focus for the reverse angle only. The scene pass already has the
// linear color, exact near/far planes and resolved depth at full resolution.
// Blur in scene-linear light before film response, leaving faces tack sharp.
const iris=`
 uniform float subjectDistance;
 uniform float aperture;
 vec3 lensSample(float z,vec3 center){
  // Signed defocus from a thin lens with a small circle of acceptable confusion.
  // Aperture is relative to the longer film edge, for both delivery formats.
  float d=1.-subjectDistance/z;
  float radius=clamp(abs(d)-.054,0.,1.)*aperture;
  if(radius<.44)return center;
  vec2 axis=vec2(.252,.968);
  vec3 color=center;
  float mass=1.;
  for(int i=0;i<64;i++){
   float q=(float(i)+.5)/64.;
   axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
   vec2 uv=uv0+axis*sqrt(q)*radius*texel;
   // Reject foreground occluders rather than bleeding jersey or fingers
   // into the softer windows and headlights of the surrounding traffic.
   float off=1.-subjectDistance/eyeZ(uv);
   float allowed=smoothstep(.017+.39*abs(d),.042+.63*abs(d),sign(d)*off);
   float weight=allowed*(1.+.18*q);
   color+=texture2D(source,uv).rgb*weight;
   mass+=weight;
  }
  return mix(center,color/mass,smoothstep(.44,1.35,radius));
 }
`
export function portraitLens(renderer){
 const old=renderer.render
 const subjectDistance={value:3},aperture={value:0}
 let active
 function mount(m){
  const key='vec3 c=texture2D(source,uv0).rgb;'
  if(!m.fragmentShader.includes(key))throw Error('Unable to position the iris in the color pass')
  active=m
  Object.assign(m.uniforms,{subjectDistance,aperture})
  m.fragmentShader=m.fragmentShader.replace('float bilateral',iris+'\n float bilateral')
    .replace(key,'vec3 c=lensSample(z,texture2D(source,uv0).rgb);')
    .replace('mix(.088,.25,night)','mix(.076,.161,night)')
    .replace('mix(.072,.23,night)','mix(.06,.12,night)')
  m.needsUpdate=true
 }
 renderer.render=function(scene,view){
  const m=scene.material,u=m?.uniforms
  if(m!==active&&u?.halo&&u?.shade&&u?.depth&&!this.getRenderTarget())mount(m)
  return old.call(this,scene,view)
 }
 const length=Math.max(renderer.domElement.width,renderer.domElement.height)
 return {
  aim(eye,at,close){
   const distance=Math.hypot(...at.map((v,i)=>v-eye[i]))
   subjectDistance.value=distance-(close?.103:.0)
   aperture.value=length*(close?.0125:.0045)
  },
  finish(){
   renderer.render=old
   if(!active)throw Error('No cinema focus pass')
  }
 }
}
