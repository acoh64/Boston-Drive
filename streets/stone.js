import * as T from 'three'
import {weather} from '../streetscape.js'

// Local distances run along each face. Use fwidth in both directions so
// that fine cuts and repeating iron patterns disappear cleanly at distance.
const paint=`
 varying vec4 curbFace;
 float edgeHash(vec2 u){return fract(sin(dot(u,vec2(73.7,56.61)))*21219.76);}
 float incision(float u,float w,float r){
  float t=min(fract(u),1.-fract(u));
  return (1.-smoothstep(w-r,w+r,t))*(1.-smoothstep(.17,.63,r));
 }
 vec3 cutStone(vec2 xy,float k){
  vec2 fw=fwidth(xy);
  float grain=edgeHash(floor(xy*197.))-.5;
  float coarse=edgeHash(floor(xy*29.))-.5;
  float grit=grain*.439*(1.-smoothstep(.008,.043,fw.y))+coarse*.119*(1.-smoothstep(.025,.126,fw.y));
  if(k==0.){
   float m=edgeHash(vec2(floor(xy.x),3.));
   float cut=incision(xy.x,.006,fw.x*.47+.001);
   return (vec3(.626,.571,.479)+vec3(.119*m-.076)+grit)*(.996-.553*cut);
  }
  if(k==6.){
   float damp=.48*pow(clamp(xy.y,0.,1.),2.);
   float dirt=.244*edgeHash(floor(xy*vec2(6.,1.)));
   return vec3(.233,.219,.221)*(.936-damp-dirt+.924*grit);
  }
  if(k==7.){
   // Detectable warning plates with closely spaced raised domes.
   vec2 u=xy*vec2(24.,11.);
   vec2 t=fract(u)-.5;
   float d=length(t);
   float outEdge=max(abs(xy.x-.5),abs(xy.y-.5));
   float nearField=1.-smoothstep(.021,.079,fw.x+fw.y);
   float bevel=(1.-smoothstep(.194,.286,d))*(-t.x*2.-t.y*2.2);
   float relief=bevel-.416*(1.-smoothstep(.075,.155,abs(d-.213)));
   return vec3(.892,.481,.057)*(.914+grit-.616*smoothstep(.47,.49,outEdge)+nearField*relief);
  }
  if(k==8.){
   // Cambridge type 2 cascade casting. Cross bars step half a cell
   // on alternate rows, folded toward the granite at the outer edge.
   vec2 u=2.*abs(xy-.5);
   float wall=max(u.x,u.y);
   vec2 df=fw*vec2(5.87,7.33);
   vec2 p=(xy-.5)*vec2(5.87,7.33)+vec2(2.5,3.);
   float row=floor(p.y);
   p.x+=mod(row,2.)*.5;
   vec2 h=fract(p)-.5;
   vec2 cut=abs(h)-vec2(.321,.294);
   float d=min(max(cut.x,cut.y),0.)+length(max(cut,0.))-.046;
   float aa=.5*max(df.x,df.y)+.001;
   float closeup=1.-smoothstep(.132,.65,aa);
   float inner=1.-smoothstep(.813,.85,wall);
   float voids=1.-smoothstep(-.019-aa,aa+.011,d);
   float up=(1.-smoothstep(.002,.093+aa,abs(d-.045)))*smoothstep(-.47,.417,-h.x+h.y);
   float lip=1.-smoothstep(.006,.039+fw.x,abs(wall-.891));
   float coat=1.-.316*smoothstep(.932,.972,wall);
   float dark=1.-smoothstep(.191,.61,xy.y);
   float metal=coat-.758*lip+.844*grit;
   vec3 base=vec3(.109,.091,.072)+vec3(.022,.027,.036)*dark;
   float channel=mix(.465,up*1.389+1.-.924*voids,closeup);
   return base*metal*mix(1.,channel,inner);
  }
  bool brick=k==2. || (k==3. && xy.y<.502);
  if(k==4.)return vec3(.213,.191,.168)*(.932+grit*1.3);
  vec2 dims=brick?vec2(.213,.103):k==5.?vec2(.62,.468):vec2(1.714,1.264);
  vec2 a=xy/dims;
  if(brick||k==5.)a.x+=.5*mod(floor(a.y),2.);
  vec2 r=fw/dims*.513+.001;
  float mort=max(incision(a.x,brick?.018:.004,r.x),incision(a.y,brick?.032:.005,r.y));
  float b=edgeHash(floor(a));
  vec3 tone=brick?vec3(.446,.155,.091):k==5.?vec3(.393,.372,.323):vec3(.607,.55,.482);
  float tint=brick?.38:.133;
  float unit=1.+(b-.5)*tint*(1.-smoothstep(.25,.87,max(r.x,r.y)));
  return tone*(unit+grit*.7-mort*.417);
 }
`
export function stonework(){
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
 mat.userData={pavement:true,ground:'sidewalk'}
 mat.onBeforeCompile=s=>{
  s.vertexShader='attribute float rim;attribute float exposure;varying vec4 curbFace;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   curbFace=vec4(uv,rim,exposure);
  `)
  s.fragmentShader=paint+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   diffuseColor.rgb*=max(vec3(.011),cutStone(curbFace.xy,floor(curbFace.z+.5)))*curbFace.w;
  `)
  weather(s,'.82')
 }
 return mat
}
