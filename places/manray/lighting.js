import * as T from 'three'
import {batch} from '../../architectural.js'
import {rig,F} from './surface.js'
import {staticGeometry} from '../../staticBuffers.js'
const {sin,cos,PI}=Math

// Each shaft is a soft sheet through the light's optical axis. Take
// the cross product with the viewer so it has depth as you walk past,
// without counting front and back faces twice when the camera enters.
const glowVertex=`
 ${rig}
 attribute float finishId;
 varying vec3 tint,local,fromEye,axis,anchor;
 varying vec2 st;
 varying float id;
 void main(){
  st=uv;id=finishId;
  anchor=position;
  vec3 eye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
  vec3 dir=normalize(eye-position);
  vec3 x=normalize(cross(vec3(0.,1.,0.),dir)),y=cross(dir,x);
  tint=color;
  if(id<4.5){
   tint=gel(id);
   vec3 a=target(id)-anchor;
   axis=normalize(a);
   vec3 wide=cross(dir,axis);
   wide/=max(.001,length(wide));
   local=position+a*(.023+.977*uv.y)+wide*uv.x*mix(.094,1.329,uv.y);
  }else{
   float size=id>6.5?.315:id>5.5?1.:.57;
   axis=dir;
   local=position+size*(x*st.x+y*st.y);
  }
  fromEye=local-eye;
  gl_Position=projectionMatrix*(modelViewMatrix*vec4(local,1.));
 }
`
const glowFragment=`
 varying vec3 tint,local,fromEye,axis,anchor;
 varying vec2 st;
 varying float id;
 void main(){
  float level;
  vec3 c=tint;
  if(id<4.5){
   vec3 v=normalize(fromEye);
   vec3 normalToRay=cross(axis,v);
   float sep=length(normalToRay);
   float r=abs(st.x);
   float soften=1.-smoothstep(.11,1.,r);
   float end=1.-smoothstep(.628,1.,st.y);
   level=(.02+.083*soften+.226*exp(-st.y*7.))*end*soften;
   level*=smoothstep(.013,.27,sep)*smoothstep(.073,.71,length(fromEye));
   c+=.21*exp(-r*3.);
  }else{
   float r=length(st);
   float glow=exp(-r*5.)*(1.-smoothstep(.61,1.,r));
   level=glow*(id>6.5?.44:id>5.5?.681:.892);
   if(id<6.5){
    float streak=exp(-abs(st.y)*68.)*exp(-abs(st.x)*5.4);
    level+=.497*streak;
   }
  }
  gl_FragColor=vec4(c,level);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`
export function halos(group,uniforms){
 const mat=new T.ShaderMaterial({uniforms,vertexColors:true,transparent:true,depthWrite:false,
  side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:glowVertex,fragmentShader:glowFragment})
 mat.forceSinglePass=true
 const B=batch(T,mat)
 function flare(p,col,size=7){
  B.poly([p,p,p,p],col,size,[-1,-1,1,-1,1,1,-1,1])
 }
 function shaft(i,p){
  B.poly([p,p,p,p],0xffffff,i,[-1,0,1,0,1,1,-1,1])
 }
 function finish(){
  const m=B.mesh('ManRay · beam haze and lamp halos')
  m.frustumCulled=m.castShadow=m.receiveShadow=false
  m.renderOrder=4
  staticGeometry(m.geometry);group.add(m)
 }
 return {flare,shaft,finish}
}

function truss(f,z,w,y){
 const iron=0x63636e
 for(const x of [-w/2,w/2]){
  f.beam([x,y,z],[x,5.363,z],.042,iron,7)
  f.block(x,5.33,z,.25,.045,.28,iron)
 }
 for(const q of [-1,1]){
  f.beam([-w/2,y,z+q*.134],[w/2,y,z+q*.134],.036,iron,7)
  f.beam([-w/2,y+.259,z+q*.134],[w/2,y+.259,z+q*.134],.036,iron,7)
  const n=Math.ceil(w/.42)
  for(let j=0;j<n;j++){
   const ax=w*(j/n-.5),bx=w*((j+1)/n-.5)
   f.beam([ax,y+.26*(j%2),z+q*.134],[bx,y+.26*(1-j%2),z+q*.134],.016,iron,5)
   if(j%3===0)f.beam([ax,y,z-.134],[ax,y,z+.134],.014,iron,5)
  }
 }
}
export function lightRig(f,G){
 const iron=0x4d4d5b,caseBlack=0x30303e
 for(const z of [-21.31,-9.16,-15.36])truss(f,z,12.797,4.885)
 for(let j=0;j<4;j++){
  const s=j%2?1:-1,x=(j<2?3.77:4.28)*s,z=j<2?-21.31:-9.16
  f.block(x,4.717,z,.58,.17,.391,iron,F.steel)
  for(const t of [-1,1])f.block(x+t*.207,4.449,z,.067,.293,.133,iron)
  f.lathe(x,z,[[0,4.338],[.116,4.338,0xffffff,j%2?F.pink:F.blue],
   [.164,4.354],[.173,4.547],[.141,4.657],[0,4.657]],caseBlack,12)
  for(let k=0;k<3;k++)f.lathe(x,z,[[.175,4.447+k*.042],[.175,4.459+k*.042]],iron,12)
  G.shaft(j,f.p(x,4.37,z))
  G.flare(f.p(x,4.309,z),j%2?0xff73c0:0xa6afff,5)
 }
 // The service brackets and safety chains carry the weight above
 // the spindle, leaving a clear sweep around the mirror ball.
 f.beam([0,4.025,-15.36],[0,5.31,-15.36],.014,iron,7)
 f.lathe(0,-15.36,[[.133,4.676],[.133,4.823],[.193,4.835],[.192,4.958]],iron,12)
 for(const s of [-1,1])f.beam([0,4.27,-15.36],[s*.267,4.934,-15.36],.007,iron,5)
 const bands=[]
 for(let j=-18;j<=18;j++){
  const a=j*PI/36
  bands.push([.573*cos(a),3.725+.573*sin(a)])
 }
 f.lathe(0,-15.36,bands,0xffffff,52,F.silver)
 G.flare(f.p(-.46,3.927,-15.071),0x9a96ff,6)
 G.flare(f.p(.379,3.367,-15.108),0xff99c4,5)
 for(const s of [-1,1])for(const z of [-21.31,-9.16]){
  for(let k=0;k<3;k++){
   const x=s*(.98+k*.318)
   f.block(x,4.656,z,.079,.231,.099,iron)
   f.lathe(x,z,[[0,4.5],[.087,4.5,0xffffff,k===1?F.blue:F.pink],
    [.118,4.52],[.117,4.751],[.064,4.759]],caseBlack,10)
   G.flare(f.p(x,4.489,z),k===1?0xc4d5ff:0xff769b)
  }
 }
}
