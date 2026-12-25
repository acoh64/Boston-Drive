import * as T from 'three'
import {air} from '../atmosphere.js'
import {nightMix} from '../nightState.js'

export const candle=0xffd790,cream=0xffecbf,ice=0xd3eaff
export const jewels=[0xff3924,0x1489ff,0xffb614,0x18ff7a,0xff519e,0xae5aff,0xff3522,0x1386ff,0x40ff67,0xffbd0e]
export const whites=[candle,cream,cream,0xffde9c,0xffe2a7,cream,0xfff0c3,0xffdeb2,0xffc581]
export function bulbs(){
 const list=[]
 const add=(x,y,z,color=cream,size=1,phase=0)=>{
  list.push(x,y,z,(color>>16&255)/255,(color>>8&255)/255,(color&255)/255,size,phase)
 }
 return {list,add}
}
// A small emissive capsule and its glow share one depth test. Preserve a
// pinprick at the far end of the walk, then dissolve before the LOD edge.
const vertex=`
 uniform float power,clock,motion;
 attribute vec3 hue;
 attribute vec2 lamp;
 varying vec4 radiance;
 varying float extent;
 void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  float d=length(p.xyz);
  float a=fract(lamp.y+clock*motion*(.28+.114*fract(lamp.y*5.271)));
  float twinkle=pow(.5+.5*cos(a*6.283185),32.);
  float intensity=power*(.774+twinkle*.827*motion+.13*fract(lamp.y*3.735));
  float mm=clamp(1.61*projectionMatrix[1][1]*lamp.x*96./max(-p.z,.12),0.,96.);
  float size=clamp(mm,3.36,92.);
  extent=size;
  radiance=vec4(hue,intensity*clamp(mm*.213,.218,1.)*(1.-smoothstep(77.,132.,d)));
  gl_Position=projectionMatrix*p;
  // Lift the core slightly off its support, including on the far side
  // of a spray of needles. The trunk and masonry can still hide it.
  gl_Position.z-=min(.00037,.0044/max(.5,d*d));
  gl_PointSize=size;
 }
`
const fragment=`
 varying vec4 radiance;
 varying float extent;
 void main(){
  vec2 uv=gl_PointCoord*2.-1.;
  float r=dot(uv,uv);
  float dotSize=min(83.,12.+extent*3.9);
  float core=exp2(-dotSize*r);
  float glow=dot(vec2(.362,.074),exp2(-r*vec2(21.,6.17)));
  float cross=exp2(-r*9.-187.*min(uv.x*uv.x,uv.y*uv.y));
  float value=core*1.28+glow+cross*.104;
  vec3 light=mix(radiance.rgb,vec3(1.),.367*core);
  gl_FragColor=vec4(light,value*radiance.a);
 }
`
export function holidayGlow(quiet){
 return new T.ShaderMaterial({
  vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,
  blending:T.AdditiveBlending,toneMapped:false,
  uniforms:{power:nightMix,clock:air.bdTime,motion:{value:quiet?0:1}}
 })
}
export function strand(data,mat,capacity=0){
 const geo=new T.BufferGeometry()
 const raw=capacity?new Float32Array(capacity*8):new Float32Array(data)
 const stream=new T.InterleavedBuffer(raw,8)
 if(capacity)stream.setUsage(T.DynamicDrawUsage)
 for(const [name,k,n]of [['position',0,3],['hue',3,3],['lamp',6,2]]){
  geo.setAttribute(name,new T.InterleavedBufferAttribute(stream,n,k))
 }
 if(capacity)geo.setDrawRange(0,0)
 const points=new T.Points(geo,mat)
 points.name='Winter · individual bulbs'
 points.frustumCulled=!capacity
 points.renderOrder=3
 return {points,stream}
}
