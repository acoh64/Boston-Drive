import * as T from 'three'
import {batch} from '../architectural.js'
import {passenger} from '../passengers.js'

// A pair of motorized spots with six-aperture wheels. The cones are
// evaluated on the real walls and crowd, without extra shadow passes.
export function wash(K,a,b,range=9.5){
 const {opaque:m,uniforms:u}=K
 u.stops={value:[new T.Vector3(...a),new T.Vector3(...b)]}
 u.cues={value:new T.Vector3(0,0,range)}
 m.fragmentShader='uniform vec3 stops[2],cues;\n'+m.fragmentShader.replace('if(glow>0.)',`
  for(int i=0;i<2;i++){
   float s=i==0?1.:-1.;
   float t=cues.x+s*2.15;
   vec3 z=normalize(vec3(.47*sin(t*.418),-.43-.14*sin(t*.69),.67));
   vec3 x=normalize(cross(z,vec3(0.,1.,0.))),y=cross(x,z);
   vec3 delta=p-stops[i];
   float d=dot(delta,z);
   vec2 q=vec2(dot(x,delta),dot(y,delta))/max(1.,d);
   float a=length(q);
   float theta=atan(q.y,q.x)+t*.815*s;
   vec2 polar=vec2(a-.166,sin(theta*3.)*.167);
   float spot=1.-smoothstep(.038,.094,length(polar));
   float shaft=1.-smoothstep(.239,.412,a);
   vec3 purple=vec3(.68,.135,.66),blue=vec3(.039,.392,1.),red=vec3(1.,.157,.053);
   vec3 rgbSpot=i==0?mix(purple,blue,.5+.5*cos(t*.31)):mix(red,purple,.5+.5*sin(t*.431));
   float extent=smoothstep(0.,.146,d)*(1.-smoothstep(cues.z*.71,cues.z,d));
   rgb+=(base+.047)*extent*rgbSpot*(shaft+spot*(1.01+cues.y*.97))*1.59;
  }
  if(glow>0.)`)
 return (time,power)=>{u.cues.value.x=time;u.cues.value.y=power}
}
export function audience(v,K,locations,seed=8){
 const material=K.opaque.clone()
 material.uniforms=K.uniforms
 material.uniforms.downbeat={value:0}
 material.uniforms.floorEye={value:new T.Vector2(-100,-100)}
 const B=batch(T,material,true),f=B.frame(0,0)
 const count=[]
 for(const [x,z,yaw,id]of locations){
  const i=count.length
  let n=0
  const body={poly(...args){n+=args[0].length;B.poly(...args)}}
  passenger(body,f,x,.863,z,(id??i*107)+seed,{standing:true,turn:yaw,shorts:false,gaze:i%2?-.212:.176,pose:['cheer','wave','cup','dance','dance','phone','wave'][i%7],indoor:true})
  K.shadow(x,-z,.465,.36,.56,.159)
  count.push([n,x,z])
 }
 const mesh=B.mesh('Friends at the show')
 const pivots=[],g=mesh.geometry
 for(const [n,x,z]of count)for(let j=0;j<n;j++)pivots.push(x,z)
 if(pivots.length!==g.attributes.position.count*2)throw Error('Dance rig length mismatch')
 g.setAttribute('anchor',new T.Float32BufferAttribute(pivots,2))
 material.vertexShader='attribute vec2 anchor; uniform float downbeat; uniform vec2 floorEye;\n'+material.vertexShader
  .replace('p=position;',`
   p=position;
   if(distance(anchor,floorEye)<.536)p.y-=4.;
   float v=dot(anchor,vec2(93.71,28.37)),i=downbeat+.25*sin(v);
   float k=sin(i*6.283+v*.097),bounce=sin(i*6.283)*.5+.5;
   float h=smoothstep(0.,.817,p.y);
   float r=.23*sin(v+i*1.571)*h;
   vec2 a=p.xz-anchor;
   p.xz+=mat2(cos(r),sin(r),-sin(r),cos(r))*a-a;
   p.y-=.077*bounce*h;
   p.xz+=vec2(.091*cos(i*3.142+v),.047*k)*h;
   p.z+=sin(i*6.28+v)*.092*max(0.,p.y-.931);
   p.x+=.035*cos(i*3.1416+v)*max(0.,p.y-.88);
  `).replace('vec4(position,1.)','vec4(p,1.)')
 mesh.castShadow=false
 v.group.add(mesh)
 return (beat,a,d)=>{
  material.uniforms.downbeat.value=beat
  // Let the walking camera pass between groups without filling the lens.
  material.uniforms.floorEye.value.set(a??-100,d==null?-100:-d)
 }
}
