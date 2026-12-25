import * as T from 'three'
import {air} from '../atmosphere.js'
import {nightMix} from '../nightState.js'
import {random} from '../roads.js'
import {ground} from './looseBody.js'

const {cos,sin,PI,sqrt}=Math
const common=`
 uniform float pressure,age,night;
 varying float alpha,gloss;
`
// Each drop samples pressure at its own launch time. Shutting the main
// off stops new spray first, then lets the last water hit the ground.
const surge=`
 uniform vec2 bdWind;
 uniform float bdFlash;
 attribute vec4 phase;
 void main(){
  float cycle=position.y/4.905;
  float t=cycle*fract(age/cycle+phase.x);
  float start=age-t;
  float strength=smoothstep(-.02,.136,start)*(1.-smoothstep(7.7,11.4,start));
  float v=position.y*strength*sqrt(pressure);
  vec2 jitter=vec2(sin(18.*start),cos(13.*start))*.21;
  vec2 p=position.xz+phase.yz*.033+(jitter+phase.yz)*t;
  p+=bdWind*t*t*.048;
  float y=t*(v-4.905*t);
  vec4 view=modelViewMatrix*vec4(p.x,y,p.y,1.);
  float d=max(.3,-view.z);
  gl_Position=projectionMatrix*view;
  gl_PointSize=clamp(phase.w*(768.+140.*t)/d,1.,84.);
  float wet=step(.00001,strength)*step(-.023,y);
  float mist=step(.144,phase.w);
  alpha=wet*mix(.357-.061*t,.028,mist)*(1.-smoothstep(72.,116.,d));
  gloss=.573+.39*phase.x+bdFlash*.58+.115*cos(phase.y*46.+t*19.);
 }
`
const drops=`
 void main(){
  vec2 p=gl_PointCoord-.5;
  float d=dot(p,p);
  vec3 c=mix(vec3(.834,.914,.952),vec3(.198,.297,.413),night);
  gl_FragColor=vec4(c*(gloss+p.x*.218-p.y*.493),alpha*(1.-smoothstep(.004,.25,d)));
  #include <colorspace_fragment>
 }
`
function column(seed){
 const vel=[],phase=[],r=random(seed)
 for(let j=0;j<9947;j++){
  const a=r()*PI*2,w=.116*sqrt(r())
  const broad=j%8===0,mist=j%5===0
  const u=PI*2*r(),h=mist?6.53:6.938
  const v=sqrt(19.62*h)*(.87+.14*r())
  const speed=broad?4.3+4.2*r():v
  const spread=(broad?2.193:mist?1.419:.696)*r()**1.88
  vel.push(w*cos(a),speed,w*sin(a))
  phase.push(r(),spread*cos(u),spread*sin(u),mist?.17+r()*.214:.021+r()**1.94*.049)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vel,3))
 geometry.setAttribute('phase',new T.Float32BufferAttribute(phase,4))
 geometry.boundingSphere=new T.Sphere(new T.Vector3(0,3.1,0),8.3)
 return geometry
}
// Mesh stream gives the water a connected, turbulent center. The
// tessellation follows launch time so the first surge really rises.
const spout=`
 uniform vec2 bdWind;
 varying vec3 viewDir,band;
 varying float height;
 void main(){
  float u=position.y;
  float a=position.x;
  float t=u*1.12*sqrt(pressure);
  float start=age-t;
  float power=smoothstep(.0,.143,start)*(1.-smoothstep(7.7,11.4,start));
  float speed=11.31*sqrt(pressure)*power;
  float h=max(0.,t*(speed-4.905*t));
  float ripple=sin(39.*start+5.*a)*.118+cos(12.*a+54.*start)*.064+sin(4.*a+61.*start)*.066;
  float radius=.112+.18*u+.276*u*u;
  vec2 core=vec2(sin(a),cos(a))*radius*(1.+ripple);
  vec2 drift=(.048*bdWind*t+vec2(sin(18.*start),cos(13.*start))*.176)*t;
  vec3 p=vec3(core.x+drift.x,h,core.y+drift.y);
  vec4 view=modelViewMatrix*vec4(p,1.);
  height=h;
  gl_Position=projectionMatrix*view;
  viewDir=cameraPosition-(modelMatrix*vec4(p,1.)).xyz;
  band=vec3(sin(a),cos(a),start);
  gloss=ripple;
  alpha=power*(1.-smoothstep(.327,1.,u))*step(.0,speed-4.905*t);
 }
`
const foam=`
 varying vec3 viewDir,band;
 varying float height;
 float bubbles(vec2 p){
  vec2 f=fract(p);f=f*f*(3.-2.*f);
  vec2 u=floor(p);
  vec4 a=sin(vec4(0.,53.16,69.21,122.37)+dot(u,vec2(53.16,69.21)));
  vec4 v=fract(a*4332.855);
  return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);
 }
 void main(){
  vec2 p=vec2(atan(band.x,band.y),band.z);
  float q=bubbles(p*vec2(7.,48.));
  float raw=bubbles(p*vec2(18.,153.));
  float noise=q*.457+raw*.315+.228*bubbles(p*vec2(42.,382.));
  vec3 n=normalize(vec3(band.x+.429*gloss,noise*.642-.247,band.y-.313*gloss));
  float border=abs(dot(normalize(viewDir),n));
  float strength=alpha*(.396+.812*noise)*smoothstep(-.14,.593,border);
  float light=clamp(.796*noise+.246*border+gloss,0.,1.);
  vec3 c=mix(vec3(.278,.436,.495),vec3(.978,.994,1.),light);
  c+=.34*smoothstep(.772,.9,raw);
  gl_FragColor=vec4(c*mix(vec3(1.),vec3(.254,.328,.466),night),strength);
  #include <colorspace_fragment>
 }
`
function riser(){
 const plane=new T.PlaneGeometry(PI*2,1,28,92)
 plane.translate(0,.5,0)
 plane.boundingSphere=new T.Sphere(new T.Vector3(0,3.25,0),4.1)
 return plane
}
const pool=`
 varying vec2 where;
 void main(){
  where=position.xz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`
const reflections=`
 varying vec2 where;
 void main(){
  vec2 p=where;
  float r=length(p);
  float t=atan(p.y,p.x+.0001);
  float edge=.169*cos(t*7.)+.092*cos(t*16.)+.048*sin(t*31.+r);
  float radius=mix(.15,2.87,smoothstep(.01,6.58,age))*pressure;
  float border=(1.-smoothstep(radius-.136,radius,r*(1.+edge)));
  float flow=age*8.96;
  float wave=cos(r*31.-flow+cos(p.y*13.76+.87*flow)+sin(p.x*16.5+flow*.22));
  float ripple=sin(19.1*p.y+12.3*p.x+wave*.2-flow)*wave;
  vec3 shine=mix(vec3(.154,.248,.296),vec3(.016,.034,.061),night);
  shine+=vec3(.594,.761,.814)*smoothstep(.54,1.,ripple)*(.085+.56*(1.-night));
  gl_FragColor=vec4(shine,border*(.431+.19*wave)*(1.-smoothstep(15.,28.,age)));
  #include <colorspace_fragment>
 }
`
function runoff(g,x,z,y,r){
 const m=new T.PlaneGeometry(r*2,r*2,42,42).rotateX(-PI/2)
 const a=m.attributes.position
 for(let i=0;i<a.count;i++){
  const h=ground(g,x+a.getX(i),z+a.getZ(i))-y
  a.setY(i,h+.024)
 }
 m.computeBoundingSphere()
 return m
}

export function sprayAt(scene,g,k,quiet){
 const y=ground(g,k.x,k.z)
 const uniforms={bdWind:air.bdWind,bdFlash:air.bdFlash,night:nightMix,age:{value:0},pressure:{value:k.def.name==='tap'?.371:quiet?.571:1}}
 const root=new T.Group()
 root.position.set(k.x,y+.004,k.z)
 root.name='Water main'
 const finish=(vertex,fragment)=>new T.ShaderMaterial({
  uniforms,vertexShader:common+vertex,fragmentShader:common+fragment,
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 const puddle=new T.Mesh(runoff(g,k.x,k.z,y,4.154),finish(pool,reflections))
 const core=new T.Mesh(riser(),finish(spout,foam))
 core.renderOrder=4
 const scatter=new T.Points(column(7148+(k.key||59)),finish(surge,drops))
 scatter.renderOrder=5
 puddle.renderOrder=3
 root.add(scatter,puddle,core)
 scene.add(root)
 function dispose(){
  if(!root.parent)return
  scene.remove(root)
  for(const m of root.children){m.geometry.dispose();m.material.dispose()}
 }
 return {dispose,root,step(age,dist){
  if(age>28){dispose();return false}
  root.visible=dist<134
  core.visible=age<12.53
  scatter.visible=age<13.9
  uniforms.age.value=age
  return true
 }}
}
