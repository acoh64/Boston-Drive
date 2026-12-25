import * as T from 'three'
import {nightMix} from '../nightState.js'
import {air} from '../atmosphere.js'
import {batch} from '../architectural.js'
import {panelAtlas} from '../panels.js'
import {staticTexture} from '../staticBuffers.js'

// Indoor finishes share the same geometry batcher as the street. Texture
// positions follow the construction axes instead of stretching to each quad.
export const finish={
 paint:0,oak:1,oakZ:2,chrome:3,tile:4,bead:5,brick:6,tin:7,lit:8,
 bulb:9,felt:10,leather:11,marble:12,plank:13,granite:14,steel:15,enamel:16,clay:17,griddle:18
}
const vertex=`
 attribute float finishId;
 varying float surface;
 varying vec3 tint;
 varying vec3 p,n,toEye;
 void main(){
  surface=finishId;
  tint=color;
  n=normal;
  p=position;
  toEye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix)-p;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`
const head=`
 varying float surface;
 varying vec3 tint,p,n,toEye;
 uniform float night,exposure;
 uniform vec3 bMin,bMax,probe;
 uniform bool captured;
 uniform samplerCube roomMap;
 uniform sampler2D noiseTex,shade;
 uniform vec4 lum[24];
 uniform int lights;
 uniform vec3 warm;
 uniform vec4 windows;
 uniform float grid;
 float fleck(vec2 p){return texture2D(noiseTex,p/256.).x;}
 vec3 bounce(vec3 dir,float blur){
  // Intersect with the walls first so the bar, pendants and booth backs
  // reflected in a pane stay at countertop height when the viewer moves.
  vec3 h=max((bMax-p)/dir,(bMin-p)/dir);
  vec3 v=p+dir*max(0.,min(min(h.x,h.y),h.z))-probe;
  return textureCube(roomMap,v,blur).rgb;
 }
 vec2 grain(vec3 dir){
  vec3 a=abs(dir);
  if(a.y>max(a.x,a.z))return p.xz;
  return vec2(a.z>a.x?p.x:p.z,p.y);
 }
 float edge(vec2 uv){
  vec2 d=abs(fract(uv-.5)-.5);
  return min(d.x,d.y);
 }
 vec3 daylight(vec3 N){
  vec4 q=max(vec4(0.),vec4(bMax.z-p.z,bMax.x-p.x,p.z-bMin.z,p.x-bMin.x));
  vec4 a=vec4(N.z,N.x,-N.z,-N.x);
  float light=dot(windows,(.51+.49*a)/(1.+.079*q*q));
  return light*mix(vec3(1.09,1.238,1.424),vec3(.058,.061,.129),night);
 }
 float mortar(vec2 uv,float width){
  float d=edge(uv);
  float w=max(.0005,fwidth(d));
  return smoothstep(width-w,width+w,d);
 }
`
const fragment=head+`
 void main(){
  vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
  vec3 V=normalize(toEye);
  if(dot(N,V)<0.)N=-N;
  vec3 reflection=reflect(-V,N);
  vec2 uv=grain(N);
  float rough=.78;
  vec3 base=tint;
  float k=floor(surface+.5),metal=0.,shine=.034,glow=0.;
  float noise=fleck(uv*357.);
  if(k==1.||k==2.||k==13.){
   vec2 t=(k==2.||k==13.)&&abs(N.y)>.3?uv.yx:uv;
   float plank=floor(7.*t.y);
   float w=sin(t.x*3.+plank*.73)*.014;
   float v=sin(t.x*1.71+plank*3.)*.149+fleck(t*vec2(2.,7.));
   float line=sin(t.y*414.+3.*v+sin(t.y*117.+v)*1.68+w*30.);
   float rings=sin(t.y*157.+line*.858+v*3.1);
   float pores=fleck(vec2(t.x*11.,t.y*486.+v*6.));
   base*=.856+.177*rings+.12*line+.309*(pores-.33)+.094*fleck(t*vec2(2.,43.));
   if(k==13.)base*=mix(.55,1.,mortar(vec2((t.x+mod(plank,2.))*.59,t.y*7.),.009));
   rough=.341+.174*pores;shine=.105;
  }else if(k==3.||k==15.){
   float brush=fleck(uv*vec2(6.,702.));
   rough=k==15.?.39+.16*brush:.139;
   shine=k==15.?.34:.745;metal=.89;
   base*=.762+.207*brush;
  }else if(k==4.||k==12.||k==14.||k==17.){
   vec2 t=uv/grid;
   vec2 cell=floor(t);
   float mottled=fleck(t*4.)*.44+fleck(t*13.)*.39+fleck(t*41.)*.17;
   float vein=abs(sin(t.y*7.+t.x*4.+mottled*12.+2.*fleck(t*3.)));
   base*=.831+.143*fleck(cell+.5)+.494*(mottled-.368)+.051*noise;
   base*=1.-.18*pow(1.-vein,7.);
   if(k==4.||k==17.)base*=mix(.44,1.,mortar(t,.0051));
   if(k==14.)base*=.6+.65*noise;
   rough=k==17.?.79:k==4.?.492:.242;
   shine=k==17.?.018:k==4.?.049:.164;
  }else if(k==5.){
   float groove=abs(fract(uv.x*14.)-.5);
   base*=.79+.24*smoothstep(.003,.08,groove);
   rough=.5;
  }else if(k==6.){
   vec2 t=uv*vec2(4.73,14.14);
   t.x+=.5*mod(floor(t.y),2.);
   base*=.648+.387*fleck(floor(t)+.5)+.274*noise;
   vec2 g=abs(fract(t-.5)-.5);
   base=mix(vec3(.29,.23,.18),base,smoothstep(.032,.054,min(g.x*2.7,g.y)));
  }else if(k==7.){
   vec2 t=uv/.61,u=fract(t)-.5;
   float ring=length(u);
   float rosette=cos(atan(u.y,u.x)*8.);
   float frame=max(abs(u.x),abs(u.y));
   float stem=1.-smoothstep(.0035,.026,abs(ring-.153-rosette*.063));
   float petal=1.-smoothstep(.004,.026,abs(ring-.256-rosette*.074));
   float depth=1.02+.063*cos(82.*ring+rosette*3.)+.116*stem-.148*petal;
   depth+=.247*cos(frame*226.)*smoothstep(.39,.416,frame)+.106*cos(ring*236.)*step(ring,.109);
   base*=mix(.73,depth,mortar(t,.009));
   rough=.46;shine=.131;
  }else if(k==8.)glow=1.127;
  else if(k==9.)glow=3.483;
  else if(k==10.){base*=.71+.5*noise;rough=.894;shine=.014;}
  else if(k==11.){base*=.77+.332*noise;rough=.483;shine=.101;}
  else if(k==16.){rough=.256;shine=.217;}
  else if(k==18.){
   float bristle=fleck(vec2(uv.x*611.,uv.y*7.2));
   base*=.651+.442*bristle+.315*noise+.138*fleck(uv*21.);
   rough=.52;shine=.039;
  }else base*=.953+.077*noise;
  float floorAO=texture2D(shade,(p.xz-bMin.xz)/(bMax.xz-bMin.xz)).x;
  vec3 q=clamp((p-bMin)/(bMax-bMin),0.,1.);
  vec3 e=min(q,1.-q)*(bMax-bMin);
  float corners=min(max(e.x,e.z),min(max(e.y,e.z),max(e.x,e.y)));
  float ao=mix(.5,1.,smoothstep(.0,.583,corners))*mix(floorAO,1.,smoothstep(.015,.763,p.y-bMin.y));
  vec3 light=vec3(.342,.328,.319)+N.y*.048+daylight(N);
  light*=.79+.176*smoothstep(bMin.y,bMin.y+.65,p.y);
  float diffuse=0.,specular=0.;
  for(int i=0;i<24;i++){
   if(i>=lights)break;
   vec3 delta=lum[i].xyz-p;
   float dist2=dot(delta,delta);
   vec3 ray=delta*inversesqrt(max(dist2,.002));
   float incidence=max(dot(N,ray),0.);
   float radiance=lum[i].w*(1.-smoothstep(9.,37.,dist2))/(dist2+.83);
   diffuse+=radiance*(.1+.9*incidence)*(.53+.47*smoothstep(-.24,.642,ray.y));
   float a=max(dot(ray,reflection),0.);
   float spec=1./(1.+(1.-a)*95./(rough*rough+.16));
   specular+=radiance*spec*spec*incidence;
  }
  float fresnel=pow(1.-max(dot(N,V),.0),4.);
  vec3 rgb=base*ao*(light+warm*diffuse)*exposure;
  if(captured&&shine>.04){
   vec3 reflected=bounce(reflection,1.64+rough*3.);
   float factor=shine*(.68+.79*fresnel);
   rgb=mix(rgb*(1.-.16*metal),reflected*mix(vec3(1.),tint,metal*.57),clamp(factor,0.,.98));
  }
  rgb+=warm*specular*shine*4.83+fresnel*shine*.11;
  if(glow>0.)rgb=base*glow;
  gl_FragColor=vec4(rgb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`
const glass=head+`
 void main(){
  vec3 N=normalize(n);
  vec3 V=normalize(toEye);
  float f=abs(dot(N,V));
  vec3 ray=reflect(-V,N);
  vec3 eye=p+toEye;
  bool inside=all(greaterThan(eye,bMin-.08))&&all(lessThan(eye,bMax+.08));
  vec3 sky=mix(vec3(.061,.077,.085),vec3(.754,.814,.891),smoothstep(-.2,.45,ray.y));
  vec3 R=inside&&captured?bounce(ray,1.):sky*mix(.85,.096,night);
  float alpha=.095+.265*pow(1.-f,3.)+(inside?.135*night:.216*(1.-night));
  gl_FragColor=vec4(.873*R+.04*tint,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`
export function fitout(group,bounds,options={}){
 const [l,r,t,b,h]=bounds,lum=[]
 for(let i=0;i<24;i++)lum.push(new T.Vector4())
 let n=0
 const layer=document.createElement('canvas')
 layer.width=layer.height=768
 const ctx=layer.getContext('2d')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,768,768)
 const scale=768/(r-l),stretch=768/(b-t)
 ctx.scale(scale,stretch);ctx.translate(-l,-t)
 const shade=staticTexture(new T.CanvasTexture(layer))
 const probe=options.probe||[(l+r)*.5,h*.387,-(t+b)*.5]
 const uniforms={night:nightMix,exposure:{value:options.exposure??1},grid:{value:options.grid||.61},
  bMin:{value:new T.Vector3(l,0,-b)},bMax:{value:new T.Vector3(r,h,-t)},probe:{value:new T.Vector3(...probe)},
  windows:{value:new T.Vector4(...(options.windows||[.93,0,0,0]))},warm:{value:new T.Color(options.warm||0xffe9d6)},
  noiseTex:air.bdNoise,shade:{value:shade},roomMap:{value:null},captured:{value:false},lum:{value:lum},lights:{value:0}}
 function material(shader){
  return new T.ShaderMaterial({vertexShader:vertex,fragmentShader:shader,uniforms,vertexColors:true,side:T.DoubleSide})
 }
 const opaque=material(fragment),glazing=material(glass)
 glazing.transparent=true;glazing.depthWrite=false;glazing.forceSinglePass=true
 const B=batch(T,opaque,true),G=batch(T,glazing),f=B.frame(0,0),g=G.frame(0,0),art=panelAtlas(options.sheet||1024,{pack:options.pack})
 function lamp(x,y,d,power=1){
  if(n>=lum.length)return
  lum[n++].set(x,y,-d,power);uniforms.lights.value=n
 }
 function shadow(x,d,w,depth,strength=.49,blur=.135){
  ctx.save()
  const n=11
  for(let i=n;i>0;i--){
   const s=i/n,delta=(s-.365)*blur*1.57
   ctx.fillStyle='rgba(0,0,0,'+(strength*(1.94-1.47*s)/n)+')'
   const W=Math.max(.013,w+delta*2),H=Math.max(.013,depth+delta*2)
   ctx.beginPath()
   ctx.roundRect(x-W/2,d-H/2,W,H,Math.max(.009,blur*.674*s))
   ctx.fill()
  }
  ctx.restore()
 }
 let panes,cube,map,last=-1
 function finishUp(name){
  const set=B.mesh(name)
  set.castShadow=false;group.add(set)
  panes=G.mesh(name+' · glass')
  panes.castShadow=false;panes.receiveShadow=false
  if(panes.geometry.index.count)group.add(panes)
  else{panes.geometry.dispose();panes.material.dispose();panes=null}
  art.finish(group,name+' · lettering')
 }
 function capture(renderer){
  if(!renderer||Math.abs(last-nightMix.value)<.326)return
  last=nightMix.value
  const size=options.res||256
  if(!map){
   map=new T.WebGLCubeRenderTarget(size,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
   cube=new T.CubeCamera(.061,62,map)
   cube.position.fromArray(probe)
   cube.position.applyMatrix4(group.matrixWorld)
   group.getWorldQuaternion(cube.quaternion)
   cube.updateMatrixWorld()
  }
  if(panes)panes.visible=false
  uniforms.captured.value=false;uniforms.roomMap.value=null
  const old=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
  renderer.setClearColor(new T.Color(0x94abc1).multiplyScalar(.96-.938*last),1)
  cube.update(renderer,group)
  renderer.setClearColor(old,alpha)
  uniforms.roomMap.value=map.texture
  uniforms.captured.value=true
  if(panes)panes.visible=true
 }
 function dispose(){shade.dispose();map?.dispose()}
 return {B,G,f,g,art,opaque,glazing,lamp,shadow,finishUp,capture,dispose,uniforms}
}
