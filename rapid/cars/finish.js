import * as T from 'three'
import {air} from '../../atmosphere.js'
import {nightMix} from '../../nightState.js'
import {staticTexture} from '../../staticBuffers.js'
import {dice} from '../../architectural.js'

// Reflect the car's own light troughs in the stainless rails. An outside
// shadow atlas may not exist when starting at a subway stop. The fittings
// are lit and shaded in the same moving frame both above and below ground.
const vertexShader=`
 #include <fog_pars_vertex>
 attribute float finishId;
 uniform vec3 sun;
 flat varying float kind;
 varying vec3 p,V,normalCar,tint,localSun;
 varying vec2 st;
 #ifdef FLEET
  attribute vec4 service;
  varying vec4 flags;
 #endif
 void main(){
  mat4 body=modelMatrix;
  #ifdef USE_INSTANCING
   body=body*instanceMatrix;
  #endif
  mat3 inverseTurn=transpose(mat3(body));
  p=position;
  V=inverseTurn*(cameraPosition-body[3].xyz)-p;
  localSun=inverseTurn*sun;
  kind=finishId;normalCar=normal;tint=color;st=uv;
  #ifdef FLEET
   flags=service;
   if(kind==13.)st.y-=service.x*.125;
   if(kind==14.)st.y-=service.y*.0625;
  #endif
  vec4 mvPosition=viewMatrix*body*vec4(position,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }
`

const common=`
 #include <fog_pars_fragment>
 uniform float night,room,cloud;
 flat varying float kind;
 varying vec3 p,V,normalCar,tint,localSun;
 varying vec2 st;
 void main(){
  vec3 N=normalize(normalCar)*(gl_FrontFacing?1.:-1.);
  vec3 eye=normalize(V);
  vec3 R=reflect(-eye,N);
  float day=(1.-room)*(1.-night);
  float grazing=1.-clamp(dot(N,eye),0.,1.);
  float a=1.;
  vec3 light;
`
const end=`
  gl_FragColor=vec4(max(light,vec3(0.)),a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }
`
// The painted shell and door leaves share a small decal texture. Each
// instance carries its route, fleet number, head/tail role and door side.
const body=`
 uniform sampler2D graphic;
 varying vec4 flags;
`+common+`
  float sun=max(0.,dot(N,localSun));
  float sky=.66+.19*N.y+.48*sun*(1.-.67*cloud);
  float dim=.174+.16*max(0.,N.y)+room*(.43+.23*N.y);
  float side=mix(dim,sky,day);
  vec3 shade=mix(vec3(.783,.87,1.),vec3(1.,1.,.99),max(day,room));
  light=tint*side*shade;
  if(kind==2.){
   // Brushed sheets, the row of dark reflected platform edge, and
   // broken reflections of platform lighting at grazing angles.
   float horizon=smoothstep(-.23,.34,R.y);
   float flute=.5+.5*sin(R.y*19.+p.y*.82);
   float rail=1.-smoothstep(.007,.092,abs(R.y+.15));
   float stripe=1.-smoothstep(.014,.078,abs(R.y-.355));
   float spec=pow(max(0.,dot(R,localSun)),29.);
   float specular=side*(.43+.78*horizon+.187*flute-.24*rail);
   float brushing=.037*sin(p.y*116.4)+.016*cos(p.y*281.6);
   specular*=1.+brushing*(1.-smoothstep(6.,19.,length(V)));
   light=tint*specular*shade+vec3(.038,.051,.063)*grazing*side;
   light+=vec3(.9,.86,.719)*(.37*stripe*(.15+room)+.471*spec*day);
  }else if(kind==3.)light=tint*1.57;
  else if(kind==6.)light=tint*(.746+.104*N.y);
  else if(kind==8.)light*=.653+.225*N.y;
  else if(kind==9.)light=flags.z>.5?tint*2.86:vec3(.076,.074,.064);
  else if(kind==10.)light=tint*(flags.z<-.5?2.79:.195);
  else if(kind==11.){
   float open=abs(flags.w)>1.5||flags.w*p.z>.5?1.:0.;
   light=tint*(.164+1.84*open);
  }else if(kind>=12.&&kind<=14.){
   vec4 t=texture2D(graphic,st);
   if(t.a<.42)discard;
   light=t.rgb*(kind==13.?1.326:kind==14.&&abs(p.z)<1.3?.824:.236+.82*side);
  }
`+end
const glass=common+`
  // The windshield remains clearer than the saloon's tinted side glass.
  float front=step(.91,abs(N.x));
  float outside=step(0.,dot(p.xz,N.xz));
  #ifdef LEAF
   outside=step(0.,N.z);
  #endif
  float top=smoothstep(-.138,.427,R.y);
  float edge=grazing*grazing;
  vec3 sky=mix(vec3(.021,.037,.052),vec3(.156,.277,.389),top);
  light=mix(vec3(.014,.031,.047)+room*vec3(.036,.041,.044),sky,day);
  float band=1.-smoothstep(.013,.1,abs(R.y-.32));
  light+=vec3(.27,.261,.216)*band*room;
  a=(.148+.474*outside+.224*edge)*(1.-.114*front);
  if(outside<.5){
   // Reflected twin fluorescent runs disappear with daylight.
   float dist=(3.365-p.y)/max(.04,R.y);
   float z=p.z+R.z*dist;
   float line=1.-smoothstep(.069,.226,abs(abs(z)-.82));
   float ghost=(1.-day)*line*smoothstep(.12,.39,R.y)*(1.-front);
   light=vec3(.132,.184,.208)+vec3(.68,.652,.573)*ghost;
   a=.038+.109*edge+.107*ghost;
  }
`+end
const interior=`
 uniform sampler2D moquette;
`+common+`
  vec3 L=normalize(vec3(.153,3.614-p.y,-.47*p.z));
  float crest=.5+.5*cos(p.x*3.661);
  float wall=1.-.255*smoothstep(1.099,1.41,abs(p.z));
  float floorShade=.546+.454*smoothstep(1.151,1.917,p.y);
  float cap=1.-.183*smoothstep(3.27,3.52,p.y);
  float fill=.696+.143*abs(N.y)+.25*max(0.,dot(N,L));
  float glow=fill*wall*floorShade*cap*(.958+.069*crest);
  float spot=pow(max(0.,dot(N,normalize(eye+L))),27.);
  float top=(3.33-p.y)/max(R.y,.017);
  vec2 q=p.xz+R.xz*top;
  float line=(1.-smoothstep(.088,.28,abs(abs(q.y)-.829)))*smoothstep(.025,.26,R.y);
  line*=.76+.24*smoothstep(.0,.13,abs(fract(q.x*.583+.5)-.5));
  light=tint*glow;
  if(kind==3.)light=tint*1.73;
  else if(kind==4.){
   // Black flaked sheet rubber. Read the repeat at a much smaller scale.
   vec2 tile=p.xz*.72;
   float flake=texture2D(moquette,tile).a;
   float shade=1.-.66*smoothstep(.27,.845,abs(p.z));
   light=tint*(.51+2.54*flake)*shade+.044*line+.016*spot;
   light+=vec3(.011,.013,.015)*smoothstep(.2,.95,grazing);
  }else if(kind==5.){
   float hi=smoothstep(.149,.621,R.y);
   float band=sin(R.y*12.9+R.z*7.23)*.101+.094*cos(R.z*17.5+R.x*5.);
   float strip=1.-smoothstep(.017,.107,abs(abs(R.z)-.324));
   vec3 reflected=vec3(.163,.174,.181)+hi*.32+band+.33*strip;
   light=(.125*tint+reflected)*glow+.516*spot+.733*line;
  }else if(kind==7.){
   vec2 tex=vec2(p.x,.77*p.y-.86*abs(p.z))*1.973;
   vec3 printColor=texture2D(moquette,tex).rgb;
   light=(.936*printColor+.122*tint)*glow+.02*spot+.039*grazing*grazing;
  }else if(kind==15.){
   vec2 uv=st*vec2(68.,18.);
   float dotMask=1.-smoothstep(.25,.43,length(fract(uv)-.5));
   float lod=1.-smoothstep(.32,.89,length(fwidth(uv)));
   light*=.768+(.213-.763*dotMask)*lod;
  }else light+=.019*spot+.024*line;
  light*=vec3(1.023,1.,.96);
`+end

// One mipmapped textile repeat. Alpha stores an independent monochrome
// floor flake pattern. The graphics are generated here, never fetched.
function fabric(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const c=canvas.getContext('2d'),r=dice(1849)
 c.fillStyle='#353842';c.fillRect(0,0,256,256)
 const shades=['#732f43','#d4453b','#ddb24e','#7cab94','#249997','#3e719b','#a37aab','#465285','#d67d44','#83889a','#242a37']
 for(let i=0;i<640;i++){
  const x=r()*256,y=r()*256,a=2.19*r()-.72,size=3+11*r()
  c.fillStyle=shades[Math.floor(r()*shades.length)]
  for(const j of [0,x<22?256:-256])for(const k of [0,y<22?256:-256]){
   if(Math.abs(x+j-128)>152||Math.abs(y+k-128)>152)continue
   c.save();c.translate(x+j,y+k);c.rotate(a)
   c.fillRect(-size/2,-1.46,size,2+4*r())
   c.restore()
  }
 }
 const bits=c.getImageData(0,0,256,256)
 if(bits?.data){
  const data=bits.data
  for(let j=0;j<data.length;j+=4){
   const fiber=(r()-.5)*43
   for(let i=0;i<3;i++)data[j+i]+=fiber
   data[j+3]=12+42*r()+195*r()**11
  }
  c.putImageData(bits,0,0)
 }
 const tex=new T.CanvasTexture(canvas)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 tex.colorSpace=T.SRGBColorSpace
 return staticTexture(tex)
}
export function finishes(graphic){
 const room={value:0}
 let moquette
 function make(shader,defines={},transparent=false){
  const uniforms={...T.UniformsUtils.clone(T.UniformsLib.fog),night:nightMix,cloud:air.bdOvercast,sun:air.bdSun,room}
  if(shader===body)uniforms.graphic={value:graphic}
  if(shader===interior)uniforms.moquette={value:moquette??=fabric()}
  const mat=new T.ShaderMaterial({uniforms,defines,fog:true,side:T.DoubleSide,vertexColors:true,
   transparent,depthWrite:!transparent,vertexShader,fragmentShader:shader})
  mat.forceSinglePass=true
  return mat
 }
 return {room,shell:make(body,{FLEET:1}),pane:make(glass,{},true),doorGlass:make(glass,{LEAF:1},true),
  cabin:()=>make(interior)}
}
