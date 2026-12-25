import * as T from 'three'

// Measure the roofscape into the last rectangle of the same sun target.
// A red texel is the highest visible surface in metres above the datum.
// Roof shapes also give the glazing a coarse view of the next block.
export function ceiling(n){
 const scale=n/4096,step=.5625
 const r=1536*step/2,b=1024*step/2
 const rect=new T.Vector4(2560*scale,1536*scale,1536*scale,1024*scale)
 const cam=new T.OrthographicCamera(-r,r,b,-b,.1,275)
 const origin=new T.Vector3(Infinity,0,Infinity),map=new T.Vector4()
 cam.rotation.x=-Math.PI*.5
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,
  vertexShader:`
   varying float h;
   void main(){
    vec4 pos=modelMatrix*vec4(position,1.);
    h=(pos.y+5.)/255.;
    gl_Position=projectionMatrix*viewMatrix*pos;
   }`,
  fragmentShader:`
   varying float h;
   void main(){gl_FragColor=vec4(h,0.,0.,1.);}`
 })
 function focus(center){
  const fix=v=>Math.round(v*scale/step)*step/scale
  origin.set(fix(center.x),0,fix(center.z))
  cam.position.set(origin.x,265,origin.z)
  cam.updateMatrixWorld()
  map.set(origin.x,origin.z,1/r,-1/b)
 }
 function needed(center){
  return Math.abs(origin.x-center.x)>104||Math.abs(origin.z-center.z)>91
 }
 return {rect,cam,origin,material,map,focus,needed}
}

export const roofField=`
uniform sampler2D bsRoof;
uniform vec4 bsPlan;
vec2 bsRoofUV(vec3 p){return (p.xz-bsPlan.xy)*bsPlan.zw;}
float bsRoofY(vec2 uv){
 return texture2D(bsRoof,uv*vec2(.1875,.125)+vec2(.8125,.5)).r*255.-5.;
}
float bsBlock(vec2 uv,float h,float d){
 float delta=max(0.,bsRoofY(uv)-h);
 return delta*delta/(delta*delta+d*d);
}
float bsAccess(vec3 eye,vec3 N){
 vec3 n=N*mat3(viewMatrix);
 vec3 p=cameraPosition-eye*mat3(viewMatrix);
 vec2 q=bsRoofUV(p);
 float edge=max(abs(q.x),abs(q.y));
 if(edge>.916)return 1.;
 // Integrate a few arcs of the sky hemisphere. On vertical faces
 // the back of the hemisphere is the receiver's own building.
 float facing=1.-smoothstep(.193,.729,abs(n.y));
 vec2 aim=normalize(n.xz+vec2(1.e-5));
 vec2 a=vec2(.869,.496);
 float visible=0.,weight=0.;
 float h=p.y+1.1;
 for(int i=0;i<7;i++){
  float factor=mix(1.,max(.047,dot(a,aim)),facing);
  vec2 delta=a*bsPlan.zw;
  float A=bsBlock(q+delta*4.48,h,5.73);
  float B=bsBlock(q+delta*18.79,h,21.89);
  visible+=max(A,B*.852)*factor;
  weight+=factor;
  a=mat2(.62349,.781831,-.781831,.62349)*a;
 }
 float cutoff=(1.-smoothstep(.621,.916,edge));
 float block=clamp(visible/weight,0.,1.);
 return 1.-(.627-.15*facing)*cutoff*block;
}
`

export const shadeAmbient=`
 #include <aomap_fragment>
 if(receiveShadow&&bsOn>.001){
  float bsFree=bsAccess(vViewPosition,normal);
  reflectedLight.indirectDiffuse*=mix(vec3(.078,.014,.0),vec3(1.),bsFree);
  reflectedLight.indirectSpecular*=.42+.58*bsFree;
 }
`
