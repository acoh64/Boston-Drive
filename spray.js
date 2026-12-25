import * as T from 'three'
import {air} from './atmosphere.js'
import {nightMix} from './nightState.js'
import {random} from './roads.js'

// Each droplet completes a ballistic arc with a little wind drift. Uniforms
// share the same clock as the waves and freeze while a menu is open.
export function jets(group,list,seed=133){
 const r=random(seed),position=[],velocity=[],phase=[]
 for(const [x,y,z,h,spread,count,targetX=0,targetZ=0] of list){
  for(let j=0;j<count;j++){
   const a=2*Math.PI*r(),l=Math.sqrt(r())*spread
   const peak=h*(.65+.35*r()),seconds=2*Math.sqrt(2*peak/9.81)
   position.push(x,y,z)
   velocity.push((l*Math.cos(a)+targetX)/seconds,seconds*4.905,(l*Math.sin(a)+targetZ)/seconds)
   phase.push(r(),.55+r(),.049+r()*.048)
  }
 }
 const geo=new T.BufferGeometry()
 for(const [id,values] of Object.entries({position,velocity,phase}))geo.setAttribute(id,new T.Float32BufferAttribute(values,3))
 geo.computeBoundingSphere();geo.boundingSphere.radius+=26
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...air,nightMix},vertexShader:`
  uniform float bdTime,bdSnow;
  uniform vec2 bdWind;
  attribute vec3 velocity,phase;
  varying float alpha;
  void main(){
   float duration=velocity.y/4.905;
   float u=fract(phase.x+bdTime/duration);
   float t=u*duration;
   vec3 p=position+t*velocity;
   p.y-=4.905*t*t;
   p.xz+=.069*bdWind*t*t;
   vec4 v=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*v;
   gl_PointSize=clamp(phase.z*(672.+u*527.)/max(.26,-v.z),1.,24.);
   alpha=(1.-smoothstep(160.,381.,-v.z))*(1.-bdSnow)*phase.y*(.42-.19*u);
  }
 `,fragmentShader:`
  varying float alpha;
  uniform float nightMix;
  void main(){
   float d=length(gl_PointCoord-.5)*2.;
   gl_FragColor=vec4(mix(vec3(.86,.93,.97),vec3(.49,.735,.987),nightMix),alpha*(1.-smoothstep(.44,1.,d)));
   #include <colorspace_fragment>
  }
 `})
 const o=new T.Points(geo,mat)
 o.name='Water jets';o.renderOrder=3
 group.add(o)
 return o
}
