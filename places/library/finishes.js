import * as T from 'three'
import {batch} from '../../architectural.js'
import {air} from '../../atmosphere.js'
import {nightMix} from '../../nightState.js'
import {staticGeometry} from '../../staticBuffers.js'
import {axis,apse,floorY} from './plan.js'

export const M={
 marble:1,oak:2,oakZ:3,brass:4,lit:5,shade:6,window:7,floor:8,rose:9,coffer:10,
 fret:11,trellis:12,desk:13,globe:14,step:15,lobby:16
}
export const gold=0xb88943,bronze=0x604427,iron=0x322f29,oak=0x824822,honey=0xad713b,ebony=0x40251b
export const stone=0xbfa789,cream=0xe8d2a8,ivory=0xffedcb,siena=0xd59b61

// A single material in McKim coordinates for the instanced furniture and
// the shell. The two ranks of desk lamps would require 128 point lights.
// Each fragment only needs the nearest pair and the nearest clerestory bay.
const vertex=`
 attribute float finishId;
 varying float kind;
 varying vec3 p,n,toEye,tint;
 varying vec2 st;
 void main(){
  vec4 q=vec4(position,1.);
  n=normal;
  #ifdef USE_INSTANCING
   q=instanceMatrix*q;
   n=mat3(instanceMatrix)*n;
  #endif
  p=q.xyz;
  toEye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix)-p;
  kind=finishId;
  tint=color;
  st=uv;
  gl_Position=projectionMatrix*modelViewMatrix*q;
 }
`
const fragment=`
 varying float kind;
 varying vec3 p,n,toEye,tint;
 varying vec2 st;
 uniform float night,overcast;
 uniform sampler2D paper;
 const float deck=${floorY},center=${axis},endBay=${apse};
 float noiseAt(vec2 a){return texture2D(paper,a/256.).r;}
 float stroke(float d,float w){
  float aa=max(.00025,fwidth(d)*.65);
  return 1.-smoothstep(w-aa,w+aa,abs(d));
 }
 float lineGrid(float a,float w){return stroke(fract(a+.5)-.5,w);}
 float hardEdge(float x){return fract(x+.5)-.5;}
 float square(float x){return x*x;}
 float form(vec2 u){return max(abs(u.x),abs(u.y));}
 // Two mouldings, one in shadow and one catching light. The rosettes are
 // alternately left off, as in the cream and blue soffit over the tables.
 vec3 coffer(vec2 uv,bool flower){
  vec2 a=uv-.5;
  float r=length(a),d=form(a);
  float col=1.-.3*stroke(d-.451,.023)+.15*stroke(d-.413,.012)
   -.32*stroke(d-.372,.017)+.2*stroke(d-.34,.016);
  float t=atan(a.y,a.x);
  float ring=.32*stroke(r-.107-.033*cos(t*8.),.022);
  float leaf=.44*stroke(r-.18-.087*cos(8.*t),.024);
  float pattern=flower?(ring+leaf+.37*stroke(r-.046,.026)):.3*stroke(d-.249,.008);
  return tint*col*mix(vec3(.71,.794,.83)+pattern*vec3(1.14,.84,.56),vec3(1.),smoothstep(.29,.335,d));
 }
 vec3 pane(vec2 a,float noise){
  vec2 t=a*vec2(10.,14.);
  float textureValue=noiseAt(floor(t)*2.);
  float lattice=max(lineGrid(t.x+t.y,.037),lineGrid(t.x-t.y,.037));
  float lead=max(lineGrid(t.x*.5,.032),lineGrid(t.y*.5,.027));
  float shadow=max(lattice*.53,lead);
  float pass=1.-smoothstep(.035,.24,fwidth(a.x));
  vec3 day=mix(vec3(1.53,1.29,.92),vec3(1.18,1.466,1.76),a.y);
  day*=.82+.16*noise+.22*textureValue;
  vec3 dusk=mix(vec3(.135,.116,.085),vec3(.019,.041,.097),a.y);
  return mix(day,dusk,night)*mix(.98,1.-.83*shadow,pass)*tint;
 }
 vec3 marble(vec2 u,float grain){
  float broad=noiseAt(u*1.8),fine=noiseAt(u*10.);
  float cloud=.52*broad+.32*fine+.16*noiseAt(u*26.);
  float wave=sin(u.x*3.8+u.y*5.6+broad*5.1+cloud*11.);
  float vein=pow(1.-abs(wave),7.);
  return tint*(.66+cloud*.502+grain*.071-.287*vein);
 }
 vec3 wood(vec2 u,float grain){
  float curl=noiseAt(u*vec2(3.,8.));
  float wash=noiseAt(u*vec2(8.,66.));
  float v=u.y+.011*curl+.006*wash+.007*sin(u.x*6.);
  float rings=.5+.5*sin(344.*v+3.1*sin(v*92.));
  return tint*(.65+.161*grain+.215*wash+.153*curl+.243*rings);
 }
 void main(){
  vec3 N=normalize(n),V=normalize(toEye);
  if(dot(N,V)<0.)N=-N;
  vec3 R=reflect(-V,N);
  float f=pow(1.-clamp(dot(N,V),0.,1.),4.);
  vec2 u=abs(N.y)>.65?p.xz:vec2(abs(N.z)>.58?p.x:p.z,p.y);
  float grain=noiseAt(u*281.);
  int k=int(floor(kind+.5));
  float h=p.y-deck,d=-p.z,offset=d-center,x=abs(p.x);
  vec3 base=tint*(.947+.106*grain);
  float shine=.016;
  if(k==1||k==15||k==16){
   base=marble(u,grain);
   shine=k==1?.14:.061;
   if(k==16){
    float seams=max(lineGrid(u.x/1.28,.002),lineGrid(u.y/1.28,.002));
    base*=1.-.26*seams;
   }
  }else if(k==2||k==3||k==13){
   base=wood(k==3||k==13?u.yx:u,grain);
   shine=k==13?.22:.082;
  }else if(k==4){
   float stripe=max(0.,R.y+.28*sin(8.*R.x));
   base*=.58+.59*grain+.96*stripe;
   shine=.6;
  }else if(k==8){
   float fleck=noiseAt(u*126.);
   base*=.61+.53*fleck+.238*grain;
   shine=.056;
   float lane=abs(offset);
   float boundary=max(x-endBay,0.);
   float edge=length(vec2(boundary,lane));
   float band=max(stroke(lane-1.031,.072)*step(x,25.96),stroke(edge-5.32,.097));
   base=mix(base,vec3(.391,.214,.104),band);
   base*=1.-.33*stroke(lane-1.154,.018);
  }else if(k==9||k==10)base=coffer(st,k==9);
  else if(k==11){
   vec2 a=fract(st)-.5;
   float key=max(stroke(a.x+.37,.055)*step(-.39,a.y),stroke(a.y-.36,.052)*step(a.x,.29));
   key=max(key,max(stroke(a.x-.29,.055)*step(-.145,a.y)*step(a.y,.36),
    stroke(a.y+.15,.049)*step(-.083,a.x)*step(a.x,.292)));
   key=max(key,stroke(a.x+.085,.052)*step(a.y,.096)*step(-.148,a.y));
   base*=.744+.428*key;
  }else if(k==12){
   vec2 a=st*7.;
   float ribs=max(lineGrid(a.x+a.y,.046),lineGrid(a.x-a.y,.046));
   vec2 q=fract(a)-.5;
   float vine=stroke(q.x-.218*sin(q.y*6.283),.037);
   base*=.72+grain*.26;
   base=mix(base,vec3(.57,.379,.121),ribs*.79);
   base=mix(base,vec3(.067,.142,.097),vine*.74);
  }

  vec3 warm=vec3(1.,.716,.412),cool=vec3(.91,1.057,1.233);
  float daylight=(1.-night)*(1.-overcast*.32);
  vec3 light=vec3(.36,.309,.267)+N.y*.077;
  float spec=0.,occlusion=1.;
  if(d<14.54&&h>-.29){
   float bay=p.x-4.86*floor(p.x/4.86+.5);
   vec3 sun=normalize(vec3(-bay*.17,.62,1.));
   float penetration=exp(-.167*(d-1.25));
   float opening=(.59+.41*cos(bay*1.298))*penetration;
   float ambient=.21+.28*max(0.,dot(N,sun))+.17*opening;
   light+=cool*daylight*(ambient+.62*opening);
   float wash=.23+.17*max(0.,-N.y);
   light+=warm*(.143+wash*smoothstep(2.,7.,h));
   float wallDist=6.48-length(vec2(max(0.,x-endBay),offset));
   float corner=smoothstep(.01,1.4,max(h*.94,wallDist));
   occlusion*=.58+.42*corner;

   // Illuminate the nearest work surface and leave paired pools on the oak.
   float desk=clamp(floor((x-2.52)/2.955+.5),0.,7.)*2.955+2.52;
   vec2 local=vec2(x-desk,abs(offset)-2.99);
   vec2 delta=vec2(local.x,abs(local.y)-.815);
   float rr=dot(delta,delta);
   float glow=1./(.182+rr+square(h-1.22));
   float reach=1.-smoothstep(2.,3.9,h);
   float scatter=glow*(.134+.102*min(1.,max(0.,N.y)))*reach;
   light+=warm*scatter+vec3(.032,.075,.037)*glow*reach;
   float trace=length(vec2(abs(R.x)-abs(delta.x),abs(R.z)-abs(delta.y)));
   spec+=glow*.26*max(N.y,0.)/(1.+57.*trace*trace);
   float shadow=max(abs(local.x)-.83,abs(local.y)-1.58);
   if(h<.245){
    occlusion*=.5+.5*smoothstep(-.17,.52,shadow);
    occlusion*=.67+.33*smoothstep(-.05,.56,abs(x-26.42)+max(0.,1.17-abs(offset)));
    occlusion*=.73+.27*smoothstep(.21,1.,wallDist);
   }
   float shaft=1.-smoothstep(1.34,1.72,abs(hardEdge((p.x+d*.43)/4.86)*4.86));
   float sunspot=shaft*smoothstep(3.25,4.,d)*(1.-smoothstep(8.18,8.98,d));
   light+=daylight*daylight*sunspot*vec3(.43,.325,.184)*max(N.y,0.)*(1.-smoothstep(.9,2.,h));
   spec+=daylight*max(0.,R.z)*pow(max(0.,dot(R,sun)),17.)*2.;
  }else{
   vec3 sun=normalize(vec3(.01,.67,-1.));
   float entrance=1.-smoothstep(3.,13.,d);
   float window=smoothstep(9.,25.,d);
   float lamp=exp(-.16*length(vec3(p.x,p.y-4.,d-7.)));
   light+=warm*(.179+.78*lamp+.25*window+.143*smoothstep(4.,9.,p.y));
   light+=cool*daylight*(entrance*(.23+.18*N.z)+window*(.33+.412*max(0.,dot(sun,N))));
   spec+=window*daylight*pow(max(0.,dot(R,sun)),16.)*3.;
   float nearWall=min(7.7-x,25.47-d);
   if(p.y<.1){
    float pier=length(vec2(abs(x-2.563),min(abs(d-5.71),abs(d-9.94))));
    occlusion*=.54+.46*smoothstep(.3,1.59,pier);
    occlusion*=.55+.45*smoothstep(.08,1.1,min(nearWall,d-1.26));
   }
   if(k==15)occlusion*=.58+.42*smoothstep(0.,.59,st.y);
  }
  vec3 rgb=light*base*occlusion;
  rgb+=(vec3(.41,.279,.182)*spec+vec3(.76,.682,.572)*(.035+.32*f))*shine;
  if(k==5)rgb=tint;
  else if(k==6){
   float rim=pow(max(0.,dot(R,normalize(vec3(.279,.75,.5)))),21.);
   rgb=tint*(.75+.57*st.y+.78*f)+vec3(.41,.58,.32)*rim;
   rgb+=vec3(.094,.13,.056)*stroke(st.y-.75,.045);
  }
  else if(k==7)rgb=pane(st,grain);
  else if(k==14)rgb=tint*1.59;
  gl_FragColor=vec4(rgb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`

export function workshop(group){
 const material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,vertexColors:true,
  side:T.DoubleSide,uniforms:{night:nightMix,overcast:air.bdOvercast,paper:air.bdNoise}})
 function add(geometry,name,positions){
  let mesh
  if(positions){
   mesh=new T.InstancedMesh(geometry,material,positions.length)
   const matrix=new T.Matrix4()
   positions.forEach(([x,y,z,yaw=0],i)=>{
    matrix.makeRotationY(yaw).setPosition(x,y,z)
    mesh.setMatrixAt(i,matrix)
   })
   mesh.computeBoundingSphere()
  }else mesh=new T.Mesh(geometry,material)
  mesh.name=name
  staticGeometry(geometry)
  group.add(mesh)
  return mesh
 }
 function section(name,build,positions){
  const B=batch(T,material,true)
  build(B,B.frame(0,0))
  return add(B.mesh(name).geometry,name,positions)
 }
 return {section}
}
