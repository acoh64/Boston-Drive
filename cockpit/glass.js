import * as T from 'three'
import {air} from '../atmosphere.js'

// Render only the original front and door glass over the already resolved
// HDR buffers. No second city pass. A depth check excludes the phone,
// mirrors, roof and dash. Curvature and UVs live in the vehicle frame.
const vertex=`
 varying vec3 windPoint;
 varying float windDepth;
 void main(){
  windPoint=position;
  vec4 mv=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mv;
  windDepth=-mv.z;
 }`
const layers=`
 varying vec3 windPoint;
 varying float windDepth;
 uniform vec3 windEye,windLight;
 uniform mat4 windProjection;
 uniform vec4 windBlade,windAir;
 uniform vec2 windDown;
 uniform sampler2D bdNoise;
 uniform float bdOvercast,bdSnow,bdSquall,bdTime;
 // Intermittent mode holds time at the return stop, but the beads
 // begin to land immediately. Both passes of each blade remove them.
 float cleared(vec2 p,float pivot,float span,float endRadius){
  vec2 arm=p-vec2(pivot,0.);
  float r=length(arm),angle=atan(arm.y,arm.x);
  float reach=smoothstep(.179,.189,r)*(1.-smoothstep(endRadius-.002,endRadius+.004,r));
  reach*=1.-smoothstep(span-.003,span+.005,angle);
  float crossing=acos(clamp(1.-2.*angle/span,-1.,1.))/6.283185;
  float dt=min(fract(windBlade.x-crossing),fract(windBlade.x+crossing));
  float age=windBlade.z+dt*windBlade.y;
  float streak=texture2D(bdNoise,vec2(r*2.83,.782)).r;
  return reach*(1.-smoothstep(.02,.456+(.61-streak)*.207,age))*(.959+.04*streak);
 }
 // Small pinned beads with a specular crescent, and a second family
 // coalescing into longer drops. Use the same seed until a drop drains.
 vec3 beads(vec2 uv,float cells,float id,float flow,float side){
  vec2 p=uv*cells;
  vec2 q=floor(p);
  vec4 k=texture2D(bdNoise,(q+id+.5)/256.);
  float age=fract(k.x+windBlade.w*(.18+.45*k.w));
  float slip=flow*smoothstep(.37,1.,age);
  vec2 rel=fract(p)-.5-(k.yz-.5)*(.67-flow*.261);
  rel.y+=slip-flow*.231;
  rel.x-=side*slip*windAir.z;
  rel.y*=.869-.516*slip;
  float size=(.029+.149*k.y*k.y)*(.73+.51*age);
  vec2 n=rel/size;
  float rr=dot(n,n);
  float body=1.-smoothstep(.46,1.22,rr);
  float a=body*min(1.,age*7.)*(1.-smoothstep(.84,1.,age));
  return vec3(n*a,a);
 }
 vec3 rainGlass(vec2 uv,vec3 c){
  bool door=abs(windPoint.x)>.639 && windPoint.z>-.664+(1.15-windPoint.y)*.56;
  float lower=windPoint.x<0.?windDown.x:windDown.y;
  if(door&&lower>0.&&windPoint.y>1.59-.5*lower)return c;
  vec2 p=vec2(door?windPoint.z:windPoint.x,(windPoint.y-1.15)*(door?1.:1.784));
  vec3 d=normalize(windPoint-windEye);
  vec3 n=normalize(door?vec3(-sign(windPoint.x),-.29,-.067):
   vec3(-windPoint.x*.39,-1.37-.57*(windPoint.y-1.16),1.));
  float edge=1.-smoothstep(1.12,1.232,windPoint.y);
  float upper=smoothstep(1.475,1.556,windPoint.y);
  float border=max(edge,upper);
  float sun=max(0.,dot(d,windLight));
  float flash=pow(sun,19.)*(1.-bdOvercast)*(1.-night);
  vec3 haze=mix(vec3(.656,.718,.816),vec3(.057,.09,.141),night);
  float dropWet=windAir.x;
  vec2 tc=p*vec2(.512,.746);
  float grime=texture2D(bdNoise,tc).b;
  if(!door){
   // Reproject a specular ray onto the crash pad. Limit reflected
   // features to the actual dash depth to avoid ghosting road traffic.
   vec3 bounce=reflect(d,n);
   float t=(1.078-windPoint.y)/min(-.01,bounce.y);
   vec3 hit=windPoint+bounce*t;
   vec4 clip=windProjection*vec4(hit,1.);
   vec2 knock=.5+clip.xy/max(.008,clip.w)*.5;
   if(t>0.&&clip.w>.04&&knock.y>.005&&knock.y<.995&&abs(knock.x-.5)<.491&&
    hit.z<-.42&&hit.z> -1.075&&abs(hit.x)<.76&&eyeZ(knock)<1.456){
    float mask=smoothstep(.003,.125,knock.y)*(1.-smoothstep(.32,.483,abs(knock.x-.5)));
    mask*=smoothstep(-1.075,-.91,hit.z)*(1.-smoothstep(-.59,-.42,hit.z));
    vec3 padColor=min(texture2D(source,knock).rgb,vec3(.43));
    c+=padColor*mask*(.081+.079*pow(1.-abs(dot(n,d)),2.));
   }
   c*=mix(vec3(.972,.997,1.),vec3(.441,.721,.839),upper*.61);
  }else c*=vec3(.951,.983,.992);
  float fog=(door?.87:.34)*windAir.y*(.55+grime*.62)*(border+.18);
  float gloss=.007+.004*grime+.023*border;
  if(dropWet>.004){
   float wipe=door?0.:max(cleared(p,-.657,1.26,.694),cleared(p,.0,1.46,.68));
   float rain=dropWet*(1.-wipe);
   float speed=door?sign(windPoint.x):0.;
   vec3 a=beads(p,46.,.0,.48,speed),b=beads(p,92.,73.,.09,speed);
   a=a.z>b.z?a:b;
   float snow=bdSnow;
   vec2 off=vec2(a.x*(door?-sign(windPoint.x):1.),a.y);
   // Refraction in a convex drop, including surrounding store lights.
   vec2 bent=clamp(uv+off*vec2(.015,.024),texel,1.-texel);
   vec3 next=texture2D(source,bent).rgb;
   vec3 glare=texture2D(glow,uv-off*.017).rgb;
   float rim=smoothstep(.11,.51,length(off));
   float light=smoothstep(-.59,.58,a.y-a.x*.36);
   vec3 facet=mix(vec3(.006,.013,.025),haze,light)*(.659+1.76*rim);
   facet+=glare*(.577+.96*rim)*(night+.32);
   facet=mix(facet,vec3(.69,.742,.81)*(.93-.64*night),snow*.598);
   float wet=smoothstep(0.,.81,rain);
   c=mix(c,.36*next+.49*facet,wet*a.z*.86);
   gloss+=rain*(.012+.027*grime+.021*snow);
   float film=wet*(.034+.10*night)*(.546+grime);
   c+=glare*(film+.14*rain*a.z);
   if(snow>.01){
    float drift=border+(grime-.42)*.421+bdSquall*.179;
    c=mix(c,haze,smoothstep(.64,1.31,drift)*.786*rain);
   }
  }
  c=mix(c,haze,min(.64,gloss+fog));
  c+=vec3(1.,.837,.572)*flash*(.029+.049*grime+.016*dropWet);
  return c;
 }`


export function wetOptics(root,glass,panel){
 const windProjection=new T.Matrix4(),windLight=new T.Vector3(),windEye=new T.Vector3()
 const windDown=new T.Vector2(),windAir=new T.Vector4(),windBlade=new T.Vector4(),inverse=new T.Matrix4(),inv=new T.Quaternion()
 const own={windDown:{value:windDown},windBlade:{value:windBlade},windAir:{value:windAir},windProjection:{value:windProjection},
  windEye:{value:windEye},windLight:{value:windLight}}
 let mesh
 return (renderer,view,grade)=>{
  if(!mesh){
   const fragment=grade.fragmentShader
    .replace('varying vec2 uv0;','')
    .replace('void main(){',layers+'\nvoid main(){\n vec2 uv0=gl_FragCoord.xy*texel;')
    .replace('float z=eyeZ(uv0);','float z=eyeZ(uv0); if(z<windDepth-.006)discard;')
    .replace('// Gentle shoulder','c=rainGlass(uv0,c);\n  // Gentle shoulder')
   const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
    side:T.DoubleSide,depthWrite:false,depthTest:false,toneMapped:false})
   mesh=new T.Mesh(glass,mat)
   mesh.matrixAutoUpdate=false
  }
  if(mesh.material.uniforms.source!==grade.uniforms.source){
   Object.assign(mesh.material.uniforms,grade.uniforms,own,air)
   mesh.material.uniformsNeedUpdate=true
  }
  mesh.matrix.copy(root.matrixWorld);mesh.matrixWorldNeedsUpdate=true
  inverse.copy(root.matrixWorld).invert()
  windEye.copy(view.position).applyMatrix4(inverse)
  windLight.copy(air.bdSun.value).applyQuaternion(inv.copy(root.quaternion).invert())
  windProjection.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse).multiply(root.matrixWorld)
  windDown.set(panel.open?.[0]||0,panel.open?.[1]||0)
  windBlade.set(panel.phase,panel.period,panel.idle,panel.beads)
  windAir.set(panel.film,panel.mist,panel.flow,0)
  const clear=renderer.autoClear
  renderer.autoClear=false
  try{renderer.render(mesh,view)}finally{renderer.autoClear=clear}
 }
}
