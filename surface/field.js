import * as T from 'three'
import {nearby} from '../nearby.js'
import {section,signature} from '../traffic/sections.js'
import {streamOffset} from '../traffic/rush.js'
import {aggregate} from './gravel.js'

const {ceil,max,min,abs,round,atan2,PI}=Math
const size=1792,span=224,half=span/2,density=size/span
const empty={allocation:new Map()}
const shared={}

// A single local orthographic pass replaces canvas strokes over intersections.
// Every section knows the actual driven lanes and the measured curb offsets.
// Only evaluate the profile every few metres. It is interpolated on the GPU.
export function strips(g){
 const lines=nearby([],96)
 for(const s of g.segments){
  if(s.road.u||s.tube||s.road.subway||s.w<1.183||s.len<.18)continue
  const n=ceil(s.len/59),seed=(signature(s)%16381)/16381
  for(let j=0;j<n;j++){
   const a=j*s.len/n,b=(j+1)*s.len/n,m=(a+b)*.5
   lines.add({x:s.a.x+s.dx*m,z:s.a.z+s.dz*m,s,a,b,seed})
  }
 }
 return lines
}
const stride=20,capacity=7168
export function imprint(g){
 const lines=strips(g),parking=g.traffic?.parking||empty
 const data=new Float32Array(stride*capacity)
 const index=new Uint16Array(3*capacity)
 // Each cross-section contributes a pair of shared vertices.
 let vertices=0
 const sample=(s,t,seed)=>{
  const q=section(s,1,t,shared)
  const left=q.curbL,right=q.curbR,one=s.road.o
  let w0=streamOffset(s,1,t,parking,0),w1=streamOffset(s,1,t,parking,1)
  let w2=one?w0:-streamOffset(s,-1,s.len-t,parking,0)
  let w3=one?w1:-streamOffset(s,-1,s.len-t,parking,1)
  if(!Number.isFinite(w0+w1+w2+w3)){w0=w1=s.w*.45;w2=w3=-w0}
  const axis=atan2(s.dz,s.dx)/(2*PI)+.5
  const nearA=s.a.junction?(s.a.cut||s.w):0,nearB=s.b.junction?(s.b.cut||s.w):0
  const arrive=min(nearA?t-nearA:70,nearB?s.len-t-nearB:70)
  const edge=min(t,s.len-t)
  const rise=s.bridge?.232:0
  for(const o of [left-2.912,right+2.912]){
   let k=stride*vertices++
   data[k++]=s.a.x+s.dx*t-s.dz*o
   data[k++]=s.a.z+s.dz*t+s.dx*o
   data[k++]=rise
   data[k++]=axis
   data[k++]=t
   data[k++]=o
   data[k++]=left
   data[k++]=right
   data[k++]=w0
   data[k++]=w1
   data[k++]=w2
   data[k++]=w3
   data[k++]=seed
   data[k++]=s.roadAging??(s.road.parkway?.43:s.bridge?.375:.442)
   data[k++]=s.roadSkin||0
   data[k++]=s.len
   data[k++]=arrive
   data[k++]=edge
   data[k++]=(s.offset||0)%16.794
   data[k++]=s.road.parkway||s.road.t==='motorway'?1:0
  }
 }
 function fill(x,z){
  vertices=0
  let m=0
  for(const q of lines.within(x,z,211)){
   const {s,a,b,seed}=q
   if(abs(q.x-x)>half+abs(s.dx)*(b-a)*.5+22||abs(q.z-z)>half+abs(s.dz)*(b-a)*.5+22)continue
   const n=max(2,ceil((b-a)/(s.profile||s.main?6.85:13.8)))
   if(vertices+2*(n+1)>capacity)throw Error('Road field capacity')
   for(let i=0;i<=n;i++){
    if(i){
     const v=vertices-2
     index[m++]=v;index[m++]=v+1;index[m++]=v+2
     index[m++]=v+2;index[m++]=v+1;index[m++]=v+3
    }
    sample(s,a+i*(b-a)/n,seed)
   }
  }
  return {vertices,count:m}
 }
 return {data,index,fill}
}

const vertexShader=`
uniform vec3 origin;
in vec4 place,profile,wheels,bed,approach;
out vec4 mark,travel,street,road;
out vec2 line;
void main(){
 vec2 coord=(place.xy-origin.xy)*origin.z;
 gl_Position=vec4(2.*coord.x-1.,1.-2.*coord.y,0.,1.);
 mark=profile;
 travel=wheels;
 street=bed;
 road=approach;
 line=place.zw;
}
`


const fragmentShader=`
in vec4 mark,travel,street,road;
in vec2 line;
layout(location=0) out vec4 stains;
layout(location=1) out vec4 repair;
float rand1(vec2 v){
 vec3 p=fract(v.xyx*.1031);
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float frame(vec2 p,vec2 w){
 vec2 q=abs(p)-w;
 return length(max(q,vec2(0.)))+min(max(q.x,q.y),0.);
}
void main(){
 float t=mark.x,side=mark.y;
 float left=mark.z,right=mark.w;
 float shoulder=min(right-side,side-left);
 float width=right-left;
 float seed=street.x;
 float age=street.y;
 float rail=street.w;
 float stop=smoothstep(-1.81,1.27,road.x);
 float mid=(right+left)*.5;
 float across=side-mid;
 float spacing=min(width*.16,.783);
 vec4 lane=abs(side-travel);
 vec4 track=abs(lane-spacing);
 float tyre=min(min(track.x,track.y),min(track.z,track.w));
 float tireIn=.36*(1.-smoothstep(.03,.763,tyre))+.64*(1.-smoothstep(.065,.384,tyre));
 tireIn*=mix(.61,1.,stop)*smoothstep(-.04,.47,shoulder);
 float edge=1.-smoothstep(-.078,1.227,abs(shoulder));
 float dust=(.38+.62*stop)*edge;
 float route=street.z;
 float seam=across+(.5-seed)*min(1.,width*.097);
 if(width>7.264&&seed<.65){
  float offset=across+(seed>.257?-1.:1.)*(.132+seed*.156)*width;
  if(abs(offset)<abs(seam))seam=-offset;
 }
 // Long narrow cuts, squares of replacement pavement and a cross
 // trench can coexist. Encode signed offset from the perimeter so the
 // road shader can resolve narrow pitch joints between grid samples.
 float rep=2.;
 float strength=age*(1.-road.w*.71)*float(route<.5);
 float chip=rand1(vec2(seed,59.2));
 if(strength>.088&&rail>6.){
  float shape=rand1(vec2(seed,87.66));
  if(chip<.16+.383*strength){
   float length=mix(.79,.294,shape)*rail;
   float off=(.73*rand1(vec2(seed,1.056))-.365)*width;
   float w=.238+.683*seed;
   rep=min(rep,frame(vec2(t-.5*rail,across-off),vec2(.5*length,w)));
  }
  float part=floor((t+road.z)/16.794);
  vec2 key=vec2(part+seed*24.,2.74+seed*89.);
  float chance=rand1(key);
  if(chance<.066+.634*strength){
   float at=16.794*(part+.32+.36*rand1(key+2.138))-road.z;
   float off=width*(rand1(key+4.226)-.5)*.69;
   float h=.465+1.858*rand1(key+1.161);
   float w=.34+min(.221*width,1.25)*rand1(key+15.371);
   rep=min(rep,frame(vec2(t-at,across-off),vec2(h,w)));
  }
  if(chip>.98-.11*strength){
   float skew=(shape-.5)*.396;
   rep=min(rep,frame(vec2(t-(.143+.71*seed)*rail+across*skew,across),vec2(.243+.717*shape,.5*width)));
  }
  rep=max(rep,.35-shoulder);
  rep=max(rep,.517-road.y);
 }
 float quiet=1.-smoothstep(.04,1.758,max(.0,-shoulder));
 float crown=max(abs(across)/max(1.,width*.5),0.);
 gl_FragDepth=clamp(.261+.188*crown+.125*(1.-stop)-line.x+seed*.0036,.004,.996);
 // R/G remain compatible with the rain tracks and snow shader.
 stains=vec4(tireIn,dust,mix(.424,age,.642+.358*stop),.5+rep*.566);
 float oil=1.-smoothstep(.092,.66,min(min(lane.x,lane.y),min(lane.z,lane.w)));
 float lamp=smoothstep(-1.61,.148,road.x)*(1.-smoothstep(.85,12.1,road.x));
 float slick=oil*(lamp*.442+.168)*quiet;
 repair=vec4(.5+seam*.578,line.y,(1.+route)/8.,slick);
}
`

export function streetMask(g,renderer,uniforms,bytes){
 const a=imprint(g)
 const geo=new T.BufferGeometry()
 const buf=new T.InterleavedBuffer(a.data,stride).setUsage(T.DynamicDrawUsage)
 const keys=['place','profile','wheels','bed','approach']
 geo.setIndex(new T.BufferAttribute(a.index,1).setUsage(T.DynamicDrawUsage))
 for(let i=0;i<keys.length;i++)geo.setAttribute(keys[i],new T.InterleavedBufferAttribute(buf,4,4*i))
 const origin=uniforms.bdStreetOrigin
 const mat=new T.ShaderMaterial({name:'Lane and pavement raster',uniforms:{origin},glslVersion:T.GLSL3,
  vertexShader,fragmentShader,side:T.DoubleSide})
 const mesh=new T.Mesh(geo,mat)
 mesh.frustumCulled=false
 const camera=new T.OrthographicCamera()
 const render=new T.Scene()
 render.add(mesh)
 const buffer=new T.WebGLRenderTarget(size,size,{count:2,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true})
 uniforms.bdWheelMask.value=buffer.textures[0]
 uniforms.bdRoadRepair={value:buffer.textures[1]}
 const [chips,cracks]=aggregate(bytes)
 uniforms.bdChips={value:chips}
 uniforms.bdCracks={value:cracks}
 const color=new T.Color()
 let oldX=1e6,oldZ=1e6
 return (x,z)=>{
  if((oldX-x)**2+(oldZ-z)**2<27**2)return
  oldX=x;oldZ=z
  const {vertices,count}=a.fill(x,z)
  origin.value.set(round((x-half)*density)/density,round((z-half)*density)/density,1/span)
  geo.setDrawRange(0,count)
  buf.clearUpdateRanges();buf.addUpdateRange(0,max(1,stride*vertices));buf.needsUpdate=true
  geo.index.clearUpdateRanges();geo.index.addUpdateRange(0,max(1,count));geo.index.needsUpdate=true
  const prev=renderer.getRenderTarget(),shadow=renderer.shadowMap.needsUpdate
  const alpha=renderer.getClearAlpha()
  renderer.getClearColor(color)
  try{
   renderer.shadowMap.needsUpdate=false
   renderer.setRenderTarget(buffer);renderer.setClearColor(0,0)
   if(!renderer.autoClear)renderer.clear()
   renderer.render(render,camera)
  }finally{
   renderer.setRenderTarget(prev);renderer.setClearColor(color,alpha)
   renderer.shadowMap.needsUpdate=shadow
  }
 }
}
