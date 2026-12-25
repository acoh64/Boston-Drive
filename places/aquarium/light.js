import * as T from 'three'
import {batch} from '../../architectural.js'

// Static architecture, the reef and the animal rigs all use the tank's
// coordinate system so the same wave pattern crosses them as they move.
export const M={tile:1,steel:2,lit:3,lamp:4,stone:5,pool:6,dome:7,screen:8,
 coral:10,brain:11,sand:12,water:13,deep:14,glass:15,eye:16,skin:17,
 fish:20,shark:21,wing:22,paddle:23,beak:24,feather:25,cap:26,thread:27,fin:28}
const vertex=`
 attribute float finishId;
 uniform mat4 worldToTank;
 uniform float tick;
 varying float surface,bird;
 varying vec3 tint,p,n,toEye,q;
 void main(){
  surface=finishId;
  tint=color;
  vec3 a=position;
  mat4 m=modelMatrix;
  #ifdef USE_INSTANCING
   m=modelMatrix*instanceMatrix;
  #endif
  mat4 local=worldToTank*m;
  float k=finishId;
  float phase=dot(local[3].xyz,vec3(.38,.55,-.25));
  bird=dot(local[3].xz,vec2(5.3,11.6));
  if(k==20.)a.z+=.095*sin(tick*9.+3.*a.x+phase)*smoothstep(-.06,.63,-a.x);
  if(k==21.)a.z+=.19*sin(tick*3.+4.*a.x)*smoothstep(-.08,1.08,-a.x);
  if(k==22.){
   float wing=max(0.,abs(a.z)-.135);
   a.y+=wing*sin(tick*3.2+phase+wing*2.8+a.x)*.62;
   a.z*=1.-.09*wing;
  }
  if(k==23.){
   float wing=max(0.,abs(a.z)-.229);
   a.y+=wing*.443*sin(tick*2.3+a.z*.045+wing*1.1+a.x*1.4);
   a.x+=.186*wing*cos(tick*2.3+wing*1.1);
  }
  if(k==24.){
   float turn=.42*sin(tick*1.36+phase*7.);
   a.xz=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*a.xz;
  }
  if(k==28.)a.y+=abs(a.z)*.39*sin(tick*7.4+phase*7.);
  if(k==26.||k==27.){
   float pulse=tick*2.3+7.*phase;
   a.xz*=1.+.128*sin(pulse-3.*a.y);
   a.y+=.041*cos(pulse);
   if(k==27.)a.x+=.102*max(0.,-a.y)*sin(pulse+6.*a.y);
  }
  p=(local*vec4(a,1.)).xyz;
  n=mat3(local)*normal;
  q=position;
  toEye=(worldToTank*vec4(cameraPosition,1.)).xyz-p;
  gl_Position=projectionMatrix*(viewMatrix*(m*vec4(a,1.)));
 }`
const fragment=`
 varying float surface,bird;
 varying vec3 tint,p,n,toEye,q;
 uniform float tick;
 uniform vec3 turtlePosition,sharkPosition,rayPosition;
 float silhouette(vec3 center,vec2 size){
  vec2 d=p.xz-center.xz+center.y*vec2(-.063,.065);
  vec2 axis=center.xz/max(.01,length(center.xz));
  vec2 uv=vec2(dot(d,axis.yx*vec2(1.,-1.)),dot(d,axis))/(size+.09*center.y);
  return exp(-dot(uv,uv));
 }
 float noise(vec2 v){
  vec3 a=fract(v.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
 }
 float waves(vec2 v){
  vec2 a=v*vec2(4.,5.);
  a+=.81*vec2(sin(a.y*1.08+.72*tick),sin(.64*a.x-tick));
  float w=sin(a.x+.35*tick)+sin(a.y-.54*tick)+.66*sin(dot(a,vec2(.75,-.69))+tick*.25);
  float s=sin(dot(a,vec2(.69,.73))+.36*tick)+cos(a.x*.81-a.y*.64+.44*tick);
  return .15+.67/(1.+w*w*12.)+.36/(1.+s*s*28.);
 }
 vec3 blue(float h,float a){
  vec3 low=vec3(.001,.014,.058),top=vec3(.009,.31,.535);
  float beam=pow(.5+.5*sin(a*19.+sin(a*32.)*.89+.41*tick),4.);
  return mix(low,top,smoothstep(-.9,8.8,h))*(.81+.43*beam);
 }
 void main(){
  float k=floor(surface+.5);
  vec3 N=normalize(n+vec3(.00001)),V=normalize(toEye);
  if(dot(N,V)<0.)N=-N;
  float rim=pow(1.-max(0.,dot(N,V)),3.);
  float r=length(p.xz),alpha=1.;
  float caustic=waves(p.xz+.19*p.y);
  vec3 R=reflect(-V,N);
  vec3 rgb=tint;
  if(k==14.){
   // The inner lining is visible only through the far side of the water.
   if(dot(V.xz,p.xz)>0.)discard;
   rgb=blue(p.y+.41,atan(p.z,p.x));
  }else if(k==13.){
   vec2 pt=p.xz;
   float ripple=waves(pt*vec2(.75,2.8));
   float glitter=smoothstep(.79,1.,ripple+.1*sin(pt.x*56.-tick));
   rgb=mix(vec3(.006,.17,.24),vec3(.45,.99,1.),.33*caustic+glitter*.65);
   alpha=.13+.18*rim+.32*glitter;
  }else if(k==15.){
   rgb=vec3(.143,.61,.81)+vec3(.56,.63,.65)*smoothstep(.818,.994,R.y);
   alpha=.038+.20*rim;
  }else if(k==26.||k==27.){
   rgb=tint*(.81+.87*rim)+vec3(.085,.24,.43)*rim;
   alpha=k==27.?.63:.29+.68*rim;
  }else if(k==24.||k==25.||k==28.){
   float spot=max(0.,dot(N,vec3(.23,.81,.53)));
   rgb=tint*(.59+.67*spot)*vec3(.86,.956,1.)+vec3(.097,.19,.28)*rim;
   if(k==25.&&tint.r>.83&&q.x>.05){
    // Each standing bird bears its own set of breast spots.
    vec2 grid=q.zy*vec2(19.,18.);
    vec2 cell=floor(grid)+vec2(bird);
    vec2 mark=fract(grid)-.24-.52*vec2(noise(cell),noise(cell+.5));
    float stamp=step(.56,noise(cell+2.))*step(.136,q.y)*step(q.y,.312)*step(length(mark),.18);
    float band=1.-smoothstep(.013,.019,abs(q.y-.379+7.9*q.z*q.z));
    rgb=mix(rgb,vec3(.01,.014,.023),max(stamp,band));
   }
  }else if(k>=10.){
   float key=max(0.,dot(N,vec3(-.4,.824,.397)));
   float rough=noise(floor(vec2(1.59*p.x+p.z,p.y-.73*p.z)*260.));
   float shade=.42+.55*key+.22*N.y;
   if(k==10.||k==11.){
    shade*=.86+.28*rough;
    if(k==11.){
     float ridge=sin(96.*(p.y+.7*p.x)+2.14*sin(34.*p.z+sin(44.*p.y)+cos(41.*p.x)));
     shade*=.78+.34*smoothstep(-.21,.52,ridge);
    }
   }
   if(k==12.){
    shade*=.65+.27*rough+.11*sin(28.*p.x+cos(3.*p.z));
    shade*=.39+.61*smoothstep(1.5,3.58,r)*smoothstep(.01,.91,6.1-r);
    float shadow=.56*silhouette(sharkPosition,vec2(.77,.186));
    shadow+=.37*silhouette(turtlePosition,vec2(.61,.51));
    shadow+=.28*silhouette(rayPosition,vec2(.31,.73));
    shade*=1.-min(.65,shadow);
   }
   if(k==22.&&tint.r>.83&&q.x>-.06){
    // The cownose ray is usually seen from below in the photo activity.
    // Follow its deforming ventral surface with paired gill slits.
    float z=abs(q.z),g=(q.x+.035+.31*z)/.044;
    float gills=(1.-smoothstep(.045,.15,abs(fract(g)-.5)))*step(0.,g)*step(g,5.);
    float marks=gills*smoothstep(.055,.073,z)*(1.-smoothstep(.13,.17,z));
    float mouth=1.-smoothstep(.011,.016,abs(q.x-.253+3.*z*z));
    shade*=1.-.61*max(marks,mouth*(1.-smoothstep(.06,.081,z)));
   }
   vec3 light=vec3(.86,1.05,1.17)*(.70+.3*smoothstep(.0,6.4,p.y));
   if(k>=16.)light*=1.34;
   rgb=tint*shade*light*(1.06+.69*caustic)+vec3(.023,.147,.19)*rim;
   if(k==16.)rgb=tint+.58*vec3(1.)*pow(max(0.,R.y),40.);
   if(k>=17.)rgb+=vec3(.39,.76,.91)*pow(max(0.,R.y),19.)*.14;
   // Intersect a sight line with both the glass cylinder and waterline.
   // Only metres actually spent under water contribute to extinction.
   float b=dot(p.xz,V.xz),aa=max(.0001,dot(V.xz,V.xz));
   float path=(sqrt(max(0.,b*b+aa*(37.16-r*r)))-b)/aa;
   if(V.y>0.)path=min(path,(7.21-p.y)/V.y);
   path=clamp(path,0.,length(toEye));
   float fog=1.-exp(-.021*path*path);
   rgb=mix(rgb,blue(p.y+.44,atan(p.z,p.x)),fog*.91);
  }else if(k==6.){
   float sparkle=waves(p.xz*vec2(.58,1.83));
   float glare=pow(max(0.,sin(p.z*25.+caustic*3.+tick)),6.);
   rgb=mix(vec3(.004,.073,.122),vec3(.009,.405,.54),caustic*.48+sparkle*.29);
   rgb+=vec3(.16,.41,.51)*glare*sparkle*sparkle;
   rgb*=.55+.45*smoothstep(8.2,11.4,r);
  }else if(k==7.){
   rgb=mix(vec3(.013,.083,.23),vec3(.034,.475,.74),.57*caustic+.4*smoothstep(0.,6.,r));
  }else if(k==8.){
   rgb=tint*(.67+.36*caustic+.24*sin(p.y*2.));
  }else if(k==3.)rgb=tint;
  else if(k==4.)rgb=tint*2.;
  else{
   float l=clamp(1.-abs(r-6.1)*.24,0.,1.);
   float freckle=noise(gl_FragCoord.xy);
   vec3 light=vec3(.186,.207,.29)*(.82+.37*N.y)+vec3(.14,.66,.76)*l;
   light+=.156*max(0.,N.y)*vec3(.79,.88,1.);
   rgb=tint*light*(.93+.15*freckle);
   if(k==1.){
    vec2 uv=p.xz*1.86;
    vec2 line=abs(fract(uv-.5)-.5)/max(vec2(.001),fwidth(uv));
    rgb*=.64+.36*smoothstep(.13,1.25,min(line.x,line.y));
    float steam=exp(-abs(p.x)*.31)*(1.-smoothstep(11.,18.,p.z));
    rgb+=vec3(.008,.104,.152)*(.55+.45*caustic)*max(steam,l);
   }
   if(k==2.)rgb+=vec3(.205,.48,.57)*pow(abs(R.y),10.)+.054*rim;
   if(k==5.)rgb*=.79+.46*freckle+.12*sin(p.x*16.+14.*p.z+p.y*12.);
  }
  gl_FragColor=vec4(rgb,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`

export function lighting(group){
 group.updateWorldMatrix(true,false)
 const uniforms={tick:{value:0},worldToTank:{value:group.matrixWorld.clone().invert()}}
 for(const name of ['turtlePosition','sharkPosition','rayPosition'])uniforms[name]={value:new T.Vector3()}
 const options={vertexShader:vertex,fragmentShader:fragment,uniforms,vertexColors:true,side:T.DoubleSide}
 const solid=new T.ShaderMaterial(options)
 const clear=new T.ShaderMaterial({...options,transparent:true,depthWrite:false,forceSinglePass:true})
 const B=batch(T,solid,true),G=batch(T,clear,true)
 function add(mesh){
  mesh.castShadow=mesh.receiveShadow=false
  group.add(mesh)
  return mesh
 }
 function finish(){
  add(B.mesh('Giant Ocean Tank · Concrete, ramps and galleries'))
  add(G.mesh('Giant Ocean Tank · Acrylic, glass and water')).renderOrder=2
 }
 return {group,B,G,f:B.frame(0,0),solid,clear,add,finish,uniforms}
}
