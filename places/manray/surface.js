import * as T from 'three'
import {air} from '../../atmosphere.js'

// The club is under a solid roof. Compute its lighting in room coordinates,
// independently of the sun and the city's night exposure. One draw pass for
// all the permanent finishes, a second variant for the articulated guests.
export const F={wall:1,oak:2,steel:3,velvet:4,glass:5,silver:6,source:7,grille:8,
 screen:9,blue:10,pink:11,mirror:12,disc:13,pad:14,linen:15,table:16,soda:17}
// The south half of Cambridge survey 16674 sits lower. Its roof is
// 4.82 m above this finished floor at the low corner after terrain lift.
export const ceiling=4.672,drop=5.373-ceiling
export const ballY=3.725-drop,lampY=4.37-drop
export const palettes=[
 ['Ultraviolet',0x9563ff,0xff2c91],
 ['Ice',0x41cfff,0x9751ff],
 ['Ember',0xff384b,0xff9447],
 ['Absinthe',0x51e9bb,0x3786ff]
]
export function lighting(){
 const uniforms={beat:{value:0},paper:air.bdNoise,aLight:{value:new T.Color(palettes[0][1])},
  bLight:{value:new T.Color(palettes[0][2])}}
 const a=new T.Color(),b=new T.Color()
 // Fade between cues, never switch an entire room on a single frame.
 function move(beat,index,dt){
  uniforms.beat.value=beat
  const f=1-Math.exp(-dt*2.2)
  uniforms.aLight.value.lerp(a.setHex(palettes[index][1]),f)
  uniforms.bLight.value.lerp(b.setHex(palettes[index][2]),f)
 }
 return {uniforms,move}
}

const vertex=`
 varying vec3 p,n,tint,toEye;
 varying vec2 st;
 varying float kind,bottle;
 #ifdef GUEST
  varying float coverage;
  attribute float crowdRow;
  attribute vec4 bindInfo;
  uniform highp sampler2D poses;
  vec4 joint(int x){return texelFetch(poses,ivec2(x,int(crowdRow)),0);}
 #else
  attribute float finishId;
 #endif
 void main(){
  tint=color;bottle=0.;
  vec4 q=vec4(position,1.);
  n=normal;
  #ifdef GUEST
   coverage=joint(63).y;
   int show=int(bindInfo.z);
   if(show!=0&&(((int(joint(63).x)&abs(show))!=0)!=(show>0))){
    gl_Position=vec4(2.,2.,2.,1.);
    return;
   }
   int id=3*int(bindInfo.x);
   mat4 m=transpose(mat4(joint(id),joint(id+1),joint(id+2),vec4(0.,0.,0.,1.)));
   q=m*q;
   n=mat3(m)*n;
   if(bindInfo.y>.5)tint*=joint(44+int(bindInfo.y)).rgb;
   kind=bindInfo.y==1.?1.:3.;
  #else
   kind=finishId;
  #endif
  #ifdef USE_INSTANCING
   #ifndef GUEST
    float seed=fract(dot(instanceMatrix[3].xyz,vec3(.677,11.219,27.347)));
    bottle=seed+1.;
    if(kind<5.5)tint*=mix(vec3(.136,.67,.31),vec3(.84,.31,.11),seed);
   #endif
   q=instanceMatrix*q;
   n=mat3(instanceMatrix)*n;
  #endif
  st=uv;p=q.xyz;
  toEye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix)-p;
  gl_Position=projectionMatrix*(modelViewMatrix*q);
 }
`

export const rig=`
 uniform float beat;
 uniform vec3 aLight,bLight;
 const float pi=3.14159265;
 const vec3 ball=vec3(0.,${ballY.toFixed(3)},-15.36);
 const vec3 wine=vec3(1.,.057,.091);
 // Two rows of moving heads on the roof trusses. Their footprints use
 // the exact same aim function as the cones and unlit lamp housings.
 vec3 lamp(float id){
  float s=mod(id,2.)*2.-1.;
  return vec3(s*(id<2.?3.77:4.28),${lampY.toFixed(3)},id<2.?-21.31:-9.16);
 }
 vec3 target(float id){
  float s=mod(id,2.)*2.-1.;
  float phase=beat*.19+id*.54;
  return vec3(s*(1.14+2.2*sin(phase)),0.,(id<2.?-13.82:-16.7)+2.16*cos(.74*phase));
 }
 vec3 gel(float i){return mod(i,2.)<.5?aLight:bLight;}
 float sq(float a){return a*a;}
 float pool(vec2 a){return 1./(1.+dot(a,a));}

`

const fragment=`
 varying vec3 p,n,tint,toEye;
 varying vec2 st;
 varying float kind,bottle;
 uniform sampler2D paper;
 #ifdef GUEST
  varying float coverage;
 #endif
 ${rig}
 float smoothLine(float d,float w){
  float aa=max(.0001,fwidth(d)*.65);
  return 1.-smoothstep(w-aa,w+aa,abs(d));
 }
 float grain(vec2 u){return texture2D(paper,(u+.5)/256.).r;}
 float jac(float v){return abs(fract(v)-.5);}
 vec3 scatter(vec3 v){
  // Broad flecks cast by the slowly revolving ball. Fade subpixel
  // highlights rather than aliasing as the camera or light moves.
  float radius=length(v);
  vec3 q=v/max(.001,radius);
  vec2 cell=vec2(atan(q.z,q.x)*9.55+beat*.108,asin(clamp(q.y,-1.,1.))*7.55);
  float fade=1.-smoothstep(.21,.71,fwidth(cell.y)+fwidth(cell.x));
  vec2 tile=floor(cell);
  float seed=grain(tile*7.);
  vec2 uv=fract(cell)-.5;
  float spot=dot(uv,uv);
  return mix(aLight,vec3(.75,.69,1.),.48)*fade*smoothstep(.68,.89,seed)*
    (.28*(1.-smoothstep(.002,.022,spot))+.034*pool(uv*5.))*(1.-smoothstep(7.,13.3,radius));
 }
 vec3 mirrorBall(vec3 N,vec3 V){
  vec3 normalBall=normalize(p-ball);
  float belt=asin(clamp(normalBall.y,-1.,1.));
  float around=max(4.,floor(cos((floor(belt*12.)+.5)/12.)*76.));
  vec2 cell=vec2((atan(normalBall.z,normalBall.x)/(2.*pi)+beat*.0032)*around,belt*12.);
  vec2 tile=floor(cell);
  float pitch=(tile.y+.5)/12.,angle=2.*pi*((tile.x+.5)/around-beat*.0032);
  vec3 facet=vec3(cos(angle)*cos(pitch),sin(pitch),sin(angle)*cos(pitch));
  vec3 ray=reflect(-V,facet);
  float seed=grain(tile*2.);
  float seam=(1.-smoothLine(jac(cell.x)-.5,.035))*(1.-smoothLine(jac(cell.y)-.5,.035));
  float edge=pow(max(0.,1.-abs(dot(V,N))),3.);
  vec3 flash=mix(aLight,bLight,.5+.45*ray.x);
  vec3 c=flash*(.23-.12*ray.y)+vec3(.107);
  c+=vec3(.83,.77,1.)*(.74*edge+pow(seed,4.)+
   1.41*pow(abs(dot(ray,normalize(vec3(.56,.33,.75)))),18.));
  return mix(.021*flash,c*(.56+.71*seed),.12+.88*seam);
 }
 // Analog video synthesizer. A slow iris over a field of orbits and
 // scan lines, keyed to the same color cues as the moving lights.
 vec3 projection(vec2 pixel){
  vec2 q=(pixel-.5)*vec2(1.832,1.);
  float t=beat*.103,r=length(q),a=atan(q.y,q.x);
  vec3 wash=mix(aLight,bLight,.5+.42*sin(a+t));
  float pupil=.149+.012*cos(t*3.);
  float eyelid=.236*pow(max(0.,1.-sq(q.x/.65)),1.7);
  float stripe=jac(a*13.369+sin(r*23.+t*2.)*.16);
  float filament=smoothLine(stripe,.102);
  float edge=smoothLine(abs(q.y)-eyelid,.007)*(1.-smoothstep(.61,.675,abs(q.x)));
  float iris=smoothstep(.075,.111,r)*(1.-smoothstep(pupil,.21,r))*(.78+.91*filament);
  float oval=smoothLine(r-pupil,.004)+smoothLine(r-.083,.004);
  float arc=jac(7.*r+.35*cos(a*3.+t)+.29*sin(a*2.-t*1.27)-t*.83);
  float wake=smoothLine(arc,.037)*smoothstep(eyelid,eyelid+.016,abs(q.y));
  vec3 c=wash*(.04+wake*.65+iris+.12*pool(q*1.63));
  c+=vec3(.85,.65,.95)*(edge+oval*.84);
  c+=.37*wash*pow(max(0.,1.-abs(abs(q.y)-eyelid)*3.),4.);
  float fade=1.-smoothstep(.472,.502,max(abs(pixel.y-.5),abs(pixel.x-.5)));
  return c*fade*(.79+.21*smoothLine(jac(pixel.y*144.),.21));
 }
 vec3 oak(vec2 u,float fleck,out float polish){
  // Narrow, interrupted maple boards. Carry the grain along each run.
  float row=floor(7.72*u.x);
  vec2 lane=vec2(u.x*7.72,u.y*.51+grain(vec2(row,2.))*4.);
  float seed=grain(floor(lane)*3.);
  vec2 v=vec2(u.x*37.+seed*8.,u.y*2.9);
  float wave=grain(v)+.54*grain(v*vec2(3.,.76));
  float line=max(smoothLine(jac(lane.x)-.5,.016),smoothLine(jac(lane.y)-.5,.001));
  float wash=.693+.198*wave+.19*seed+.1*fleck;
  polish=clamp(.75+.25*seed-.36*line+.13*fleck,0.,1.);
  return tint*wash*(1.-.49*line);
 }
 vec3 barLamps(float a,float h,float d){
  vec3 c=vec3(0.);
  float z=d-14.79;
  float left=pool(vec2(a+5.86,(z-clamp(z,-5.9,5.9))))*pool(vec2(h-1.5,0.));
  float right=pool(vec2(a-6.66,(d-clamp(d,16.,21.9))))*pool(vec2(h-1.68,0.));
  if(a>5.2&&d<13.6)right=pool(vec2(a-11.3,d-clamp(d,2.93,10.81)));
  if(d<5.7&&a<4.99)return vec3(.67,.26,.21)*pool(vec2(a+3.1,d-3.2));
  return (vec3(.51,.041,.059)+wine*.28)*(left+right);
 }
 void main(){
  vec3 N=normalize(n),V=normalize(toEye);
  if(dot(N,V)<0.)N=-N;
  vec3 R=reflect(-V,N);
  float rim=pow(max(0.,1.-abs(dot(N,V))),2.36);
  float d=-p.z,h=p.y;
  float stage=smoothstep(18.,25.,d);
  float lounge=(p.x>5.29&&d<13.35)?1.:0.;
  float mainHall=(1.-lounge)*smoothstep(4.8,7.9,d);
  vec2 u=abs(N.y)>.67?p.xz:vec2(abs(N.z)>.67?p.x:p.z,h);
  int k=int(floor(kind+.5));
  float fleck=grain(u*163.);
  vec3 local=mix(aLight,bLight,.5+.42*sin(p.x*.47+beat*.049));
  vec3 lamps=barLamps(p.x,h,d);
  vec3 colorAt=tint;
  vec3 specular=vec3(0.);
  float polish=0.;
  float intensity=.65+.42*max(0.,N.y)+.15*abs(N.x);
  vec3 fill=mix(vec3(.34,.137,.18),vec3(.14,.104,.23)+.29*local,mainHall);
  fill+=lamps+stage*.29*aLight;
  #ifndef GUEST
   if(k==6){gl_FragColor=vec4(mirrorBall(N,V),1.);}
   else if(k==9){gl_FragColor=vec4(projection(st),1.);}
   else if(k==7||k==10||k==11||k==14){
    vec3 source=k==10?aLight:k==11?bLight:tint;
    if(k==14)source*=.37+.68*smoothLine(jac(beat*.25-st.x),.131);
    gl_FragColor=vec4(source*1.32+.026*source.r,1.);
   }else{
    if(k==2){
     colorAt=oak(p.xz,fleck,polish);
     fill*=.455;
     float dark=min(1.,max(.23,min(d-.47,27.77-d)));
     colorAt*=dark;
     if(mainHall>.01){
      // Soft, elongated reflections of the projection, ball and bars.
      vec2 ghost=p.xz+R.xz*(ball.y/max(.11,R.y));
      specular+=polish*(.21*local+.077)*pool((ghost-ball.xz)*vec2(1.74,.76));
      vec2 back=p.xy+R.xy*((27.1-d)/max(.16,-R.z));
      specular+=polish*pool((back-vec2(0.,2.79))*vec2(.25,.302))*.163*local;
      for(int j=0;j<4;j++){
       vec3 q=target(float(j));
       vec3 ref=gel(float(j));
       fill+=.78*ref*pool((p.xz-q.xz)*.8);
       vec2 reflected=p.xz+R.xz*(lamp(float(j)).y/max(.03,R.y))-lamp(float(j)).xz;
       specular+=.36*ref*pool(reflected*vec2(1.,.45));
      }
     }
     specular+=polish*lamps*.074;
    }else if(k==1){colorAt*=.745+.299*fleck;}
    else if(k==4){colorAt*=.6+.23*fleck+.28*abs(N.x);rim*=1.61;}
    else if(k==8){
     float gate=smoothLine(jac(st.y*33.),.134)*smoothLine(jac(st.x*28.),.135);
     colorAt*=.47-.39*gate;
    }else if(k==13){
     float r=length(st-.5);
     float label=1.-smoothstep(.126,.135,r);
     float angle=atan(st.x-.5,st.y-.5)-beat*1.74;
     vec3 record=.08*(.65+.35*sin(r*451.))*local*(.58+.5*cos(atan(st.x-.5,st.y-.5)*2.));
     colorAt=vec3(.021);
     float stamp=smoothLine(r-.068,.014)+smoothLine(angle/pi-floor(angle/pi)-.5,.03);
     specular+=mix(record,tint*(1.-.67*min(stamp,1.)),label);
     specular+=vec3(1.)*smoothLine(r-.336,.0023);
    }else if(k==16){
     float curl=grain(p.xz*vec2(69.,4.1));
     colorAt*=.792+.18*fleck+.21*curl;
     specular+=lamps*.071;
    }else if(k==17){
     float liquid=clamp((h-1.143)/.193,0.,1.);
     float sparkle=pow(max(.0,abs(R.x)),22.);
     float bubble=grain(floor(vec2(p.z*215.,h*276.-beat*1.84)));
     vec3 bubbles=vec3(.21,.149,.16)*smoothstep(.957,.988,bubble);
     colorAt*=.74+.44*liquid;
     specular+=tint*(.38+.261*sin(liquid*2.17))+.23*rim+.22*sparkle+bubbles;
    }
    if(k==5||k==3||k==12||k==16){
     vec3 line=mix(aLight,bLight,smoothstep(-.42,.63,R.x));
     float sparkle=exp(-sq((R.y-.19)*12.))+.62*exp(-sq((R.y+.12)*14.));
     float glint=pow(abs(dot(R,normalize(vec3(.51,.59,-.62)))),11.);
     float power=k==3?.33:k==16?.12:k==12?.24:.56;
     specular+=mix(line,wine,.77*lounge)*(.096*rim+.22*sparkle+.43*glint)*power;
     if(k==5||k==12)specular+=lamps*(.029+.086*rim)+.036*line*(.36+.73*R.y);
     if(k==5){
      float roll=1.-smoothstep(.031,.11,abs(N.x+.42));
      specular+=vec3(.193,.118,.085)*roll;
     }
     if(k==16&&N.y>.68){
      // Amber reflections of the nearest practical lights along the bar.
      float center=d<13.22&&p.x>6.?7.08:(p.x<0.?14.787:18.89);
      float span=d<13.22&&p.x>6.?1.5566:(p.x<0.?1.402:1.6135);
      float nearX=d<13.22&&p.x>6.?11.047:(p.x<0.?-5.784:6.46);
      vec2 spot=p.xz+R.xz*1.21/max(.18,R.y);
      vec2 rel=vec2((spot.x-nearX)*2.31,jac((spot.y+center)/span+.5)*4.);
      specular+=vec3(.382,.093,.038)*pool(rel);
     }
    }
    if(bottle>0.&&k==15){
     float j=fract(st.x*.5),v=clamp((st.y*3.-.046)/.083,0.,1.);
     float rimLabel=smoothLine(abs(v-.5)-.39,.021);
     vec3 label=mix(vec3(.127,.181,.14),vec3(.619,.413,.24),fract(bottle*17.));
     if(bottle>1.78)label=vec3(.42,.33,.47);
     float mark=abs(j-.5)*3.44+abs(v-.5);
     label=mix(label,vec3(.844,.731,.47),max(rimLabel,1.-smoothstep(.279,.31,mark)));
     colorAt=label;
     specular+=label*.114;
    }
    if(mainHall>.01){
     fill+=mainHall*(.81*aLight*pool(vec2(p.x*.345,(d-23.2)*.54))+
      .61*bLight*pool(vec2(p.x*.31,(d-8.2)*.76)));
     if(k==1||k==2||k==4)specular+=mainHall*scatter(p-ball);
    }
    vec3 c=colorAt*fill*intensity+specular;
    c+=.038*rim*local;
    if(k==15)c*=1.45;
    gl_FragColor=vec4(max(c,vec3(.0003)),1.);
   }
  #else
   if(coverage<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>=coverage)discard;
   float key=max(0.,dot(N,normalize(ball-p)));
   vec3 face=tint*(fill+.41*key*vec3(1.,.732,.6)+.142)*intensity;
   face+=lamps.r*vec3(.27,.447,.366)*tint;
   vec3 edge=mix(wine,local,mainHall);
   float shine=k==1?.145:.299;
   vec3 silk=shine*edge*(rim+.51*pow(max(0.,R.y),7.));
   gl_FragColor=vec4(face+silk,1.);
  #endif
  float haze=(1.-exp(-length(toEye)*.012))*mainHall;
  gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.069,.026,.125),haze);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`

export function surface(uniforms,poses){
 return new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,defines:poses?{GUEST:1}:{},
  uniforms:poses?{...uniforms,poses:{value:poses}}:uniforms,vertexShader:vertex,fragmentShader:fragment})
}
