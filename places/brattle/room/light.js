import * as T from 'three'
import {air} from '../../../atmosphere.js'
import {nightMix} from '../../../nightState.js'
import {batch} from '../../../architectural.js'
import {staticGeometry} from '../../../staticBuffers.js'
import {racks,displays} from './plan.js'

// The regularity of library shelving makes bright, unshaded floor tiles
// particularly distracting. Bake distances to the actual stack footprints
// into a small three-storey page. Keep the soft reflections view-dependent.
function shadow(){
 const {abs,min,max,floor,ceil,sqrt,round}=Math
 const W=192,H=352
 const field=new Uint8Array(3*W*H*2).fill(255)
 for(let i=0;i<3;i++){
  for(const {a,d,w,b} of [...racks[i],...displays[i]]){
   const l=max(0,floor((a-w/2+4.4)*W/11)),r=min(W,ceil((a+w/2+6.6)*W/11))
   const t=max(0,floor((d-b/2-.92)*H/19.4)),u=min(H,ceil((d+b/2+1.1)*H/19.4))
   for(let y=t;y<u;y++){
    const v=max(0,abs((y+.5)*19.4/H-d)-b/2)
    for(let x=l;x<r;x++){
     const k=2*((i*H+y)*W+x),h=max(0,abs((x+.5)*11/W-5.5-a)-w/2)
     field[k]=min(field[k],round(255*sqrt(h*h+v*v)))
    }
   }
  }
 }
 // The green channel uses each table's own UVs. The small footprint of
 // a bent page and the shadow of a building should not use the same scale.
 function contact(i,a,d,w,b,opacity=.55,soft=.063){
  const table=displays[i][0],A=table.w+(i===1?.04:i===2?-.08:0)
  const D=table.b+(i===1?.065:i===2?-.061:0),dir=i?-1:1
  const u=dir*(a-table.a)+A/2,v=dir*(d-table.d)+D/2
  const l=max(0,floor((u-w/2-soft)*W/A)),r=min(W,ceil((u+w/2+soft)*W/A))
  const t=max(0,floor((v-b/2-soft)*H/D)),s=min(H,ceil((v+b/2+soft)*H/D))
  for(let y=t;y<s;y++){
   const dy=max(0,abs((y+.5)*D/H-v)-b/2)
   for(let x=l;x<r;x++){
    const dx=max(0,abs((x+.5)*A/W-u)-w/2)
    const edge=min(1,sqrt(dx*dx+dy*dy)/soft)
    const k=2*((i*H+y)*W+x)+1
    field[k]=min(field[k],round(255*(1-opacity*(1-edge)**2)))
   }
  }
 }
 const map=new T.DataTexture(field,W,H*3,T.RGFormat)
 map.minFilter=map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return {map,contact}
}
export const M={tile:1,ceiling:2,bulb:3,oak:4,steel:5,marble:6,brass:7,lit:8,
 leather:9,paper:10,spine:11,cloth:12,screen:13,rubber:14,desk:15,channel:16}

const vertex=`
 attribute float finishId;
 varying vec3 p,n,eye,tint;
 varying vec2 st;
 varying float kind;
 void main(){
  vec4 q=vec4(position,1.);
  n=normal;
  tint=color;
  #ifdef USE_INSTANCING
   q=instanceMatrix*q;
   n=mat3(instanceMatrix)*n;
  #endif
  #ifdef USE_INSTANCING_COLOR
   tint*=instanceColor;
  #endif
  st=uv;
  kind=finishId;
  #ifdef USE_INSTANCING
   if(kind>10.5&&kind<12.5){
    int row=gl_InstanceID;
    st.x=fract(st.x+float((row*17)%40)/40.);
    if(kind>11.5) st.y=.375+mod(st.y-.375+float((row*3)%5)*.125,.625);
    else st.y=mod(st.y+float((row*2)%3)*.125,.375);
   }
  #endif
  p=q.xyz;
  eye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix)-p;
  gl_Position=projectionMatrix*modelViewMatrix*q;
 }
`
const shade=`
 varying vec3 p,n,eye,tint;
 varying vec2 st;
 varying float kind;
 uniform sampler2D stock;
 uniform sampler2D floorAo;
 uniform sampler2D paperNoise;
 uniform float night;
 uniform float clouds;
 float grain(vec2 a){return texture2D(paperNoise,a/256.).r-.5;}
 float line(float d,float w){
  float aa=max(.0001,fwidth(d)*.6);
  return 1.-smoothstep(w-aa,w+aa,abs(d));
 }
 vec2 nearest(vec2 xy,vec2 spacing){return (fract(xy/spacing+.5)-.5)*spacing;}
 float box(vec2 uv,vec2 size){
  vec2 m=abs(uv)-size;
  return max(m.x,m.y);
 }
 float square(float a){return a*a;}
 void main(){
  vec3 N=normalize(n),V=normalize(eye);
  if(dot(N,V)<0.)N=-N;
  vec3 R=reflect(-V,N);
  vec2 loc=vec2(p.x,-p.z);
  float d=loc.y;
  int k=int(kind+.5);
  float level=clamp(floor((p.y+.09)/3.7),0.,2.);
  float y=p.y-3.7*level;
  vec3 base=tint;
  float dist=texture2D(floorAo,vec2((loc.x+5.5)/11.,(d/19.4+level)/3.)).r;
  float wall=min(5.3-abs(loc.x),min(19.2-d,d-.06));
  float fleck=grain((loc+vec2(.29,1.)*p.y)*143.);
  float glow=0.,occlusion=1.,spec=.012;
  float daylight=(1.-night)*(1.-.44*clouds);
  vec3 warm=vec3(1.,.78,.57),cool=vec3(.68,.912,1.195);
  vec2 lamp=nearest(loc-vec2(1.22,1.525),vec2(2.44,1.83));
  float nearLamp=dot(lamp,lamp);
  float lightPool=exp(-nearLamp*.84);
  vec3 sun=normalize(vec3(.27,.876,1.));
  float opening=exp(-.37*max(0.,d-1.))*daylight;
  float ambient=.478+.19*N.y+.094*N.x+.092*N.z;
  // The Rare Book Room has warmer overhead tubes. Keep the window
  // contribution blue at all hours and darken it when the sky dims.
  vec3 lamps=mix(vec3(1.027,.992,.91),vec3(1.08,.917,.756),step(1.5,level));
  vec3 light=lamps*(ambient+.24*lightPool+.24*smoothstep(.16,1.99,y));
  light+=cool*(.33+.77*max(0.,dot(N,sun)))*opening;
  light+=warm*mix(.068,.122,night);
  float foot=1.-smoothstep(.0,.92,y);
  occlusion*=1.-.193*foot*(1.-smoothstep(.06,.99,dist));
  if(k!=3&&k!=8){
   vec2 delta=loc-(level<.5?vec2(3.15,2.087):level<1.5?vec2(1.536,1.457):vec2(-1.181,5.676));
   float pool=dot(delta,delta)+square(y-1.418);
   light+=vec3(1.,.601,.173)*(.17/(.061+pool))*(.5+.33*N.y);
  }
  float wallFoot=smoothstep(.005,.69,wall+.65*y);
  occlusion*=.58+.42*wallFoot;
  occlusion*=.68+.32*smoothstep(.015,.78,.963*y+dist);

  // Enameled floor tiles reflect a blurred image of the actual troffers
  // above. Shelf bases block both the bright band and reflected daylight.
  if(k==1){
   vec2 tiles=loc/.455;
   vec2 edge=.5-abs(fract(tiles)-.5);
   float check=mod(floor(tiles.x)+floor(tiles.y),2.);
   float variation=grain(floor(tiles)*23.);
   base=mix(vec3(.526,.487,.422),vec3(.31,.333,.318),check);
   base*=1.+.14*variation+fleck*.24+.06*grain(loc*34.);
   base*=1.-.42*line(min(edge.x,edge.y),.0045);
   float visible=smoothstep(.003,.546,dist);
   occlusion*=.32+.68*visible;
   vec2 ray=R.xz*vec2(1.,-1.)/max(.12,R.y);
   vec2 image=loc+ray*3.12;
   vec2 q=nearest(image-vec2(1.22,1.525),vec2(2.44,1.83));
   vec2 e=max(vec2(0.),abs(q)-vec2(.58,.34));
   float b=.38*exp(-dot(e,e)*6.5)*smoothstep(.16,.86,R.y);
   glow+=visible*(.032+b*.621);
   glow+=opening*visible*.15*max(0.,R.z);
   float stripe=abs(nearest(vec2(loc.x+d*.31,0.),vec2(2.67,1.)).x);
   light+=warm*.49*opening*(1.-smoothstep(.51,.82,stripe))*visible;
  }else if(k==2){
   vec2 q=abs(nearest(loc,vec2(1.22,.61)));
   base*=.88+fleck*.117+.07*grain(floor(loc/vec2(1.22,.61))*4.2);
   float joint=line(min(q.x,q.y),.009);
   base*=1.-.32*joint;
   glow=.153*lightPool;
  }else if(k==3){
   base*=1.21+.106*sin(loc.x*77.);
   light=vec3(1.,.971,.878);
   occlusion=1.;
   spec=0.;
  }else if(k==4||k==15){
   vec2 uv=vec2(p.x-p.z,p.y);
   if(abs(N.y)>.5)uv=loc;
   base*=1.+.21*grain(uv*vec2(3.,219.))+.11*grain(uv*vec2(.69,24.))+.11*fleck;
   spec=.147;
   if(k==15&&N.y>.9){
    occlusion*=texture2D(floorAo,vec2(st.x,(clamp(st.y,.001,.999)+level)/3.)).g;
    if(level>1.5)spec=.029;
   }
  }else if(k==5||k==7||k==16){
   spec=k==7?.42:.166;
   base*=.97+.083*fleck;
   if(k==16){
    float hole=length(vec2(st.x-.5,(fract((y-.11)*6./.309)-.5)*1.075));
    base*=1.-.75*(1.-smoothstep(.078,.179,hole))*(1.-smoothstep(.17,.42,fwidth(st.x)));
   }
  }else if(k==6){
   vec2 uv=vec2(p.x+.48*d,p.y+.99*d);
   float veins=.22*grain(uv*7.)+.67*grain(uv*2.8);
   base*=1.+.06*fleck+.18*veins-.132*line(veins+.1,.012);
   spec=.096;
   occlusion*=.69+.29*lightPool+.135*N.y;
  }else if(k==8){
   base*=vec3(1.39,1.14,.802);
   light=vec3(1.);
   occlusion=1.;
  }else if(k==9||k==10){
   base*=1.+.132*fleck;
   spec=k==9?.128:.029;
  }else if(k==11||k==12){
   vec3 uv=texture2D(stock,st).rgb;
   base*=uv;
   spec=k==11?.154:.061;
   // Cloth is brightest near eye height. Attenuate the top of each
   // binding under its steel lip and the spine near the foot of the book.
   float dy=mod(y-.109,.309);
   float bevel=smoothstep(.0,.019,dy)*(1.-.43*smoothstep(.177,.31,dy));
   occlusion*=.61+.39*bevel;
   base*=mix(.8,1.08,smoothstep(.07,1.63,y));
  }else if(k==13){
   light=vec3(1.15);
   spec=.231;
  }else if(k==14){
   base*=.86+.28*fleck+.11*grain(loc*57.);
   spec=.01;
  }else base*=1.+.087*fleck;
  float grazing=pow(1.-clamp(dot(V,N),0.,1.),3.);
  float edge=pow(max(0.,R.y),8.)*.47;
  float flash=pow(max(0.,dot(R,sun)),25.);
  vec3 sheen=vec3(.72,.814,.964)*(.04+.55*grazing+edge)+flash*(.34+opening*1.2);
  if(k==7)sheen*=vec3(1.4,.82,.29);
  vec3 rgb=base*light*occlusion+vec3(1.,.913,.764)*glow+spec*sheen;
  gl_FragColor=vec4(rgb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`
export function materials(stock){
 const {map:ao,contact}=shadow()
 const m=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:shade,vertexColors:true,
  side:T.DoubleSide,uniforms:{night:nightMix,clouds:air.bdOvercast,paperNoise:air.bdNoise,
   floorAo:{value:ao},stock:{value:stock}}})
 m.addEventListener('dispose',()=>{ao.dispose();stock?.dispose()})
 return {material:m,contact}
}
export function buildBatch(group,material,name,draw){
 const b=batch(T,material,true)
 draw(b,b.frame(0,0))
 const mesh=b.mesh('Brattle · '+name)
 mesh.receiveShadow=mesh.castShadow=false
 staticGeometry(mesh.geometry)
 group.add(mesh)
 return mesh
}
