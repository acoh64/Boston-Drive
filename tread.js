import * as T from 'three'
import {air} from './atmosphere.js'
import {nightMix} from './nightState.js'
import {clamp} from './roads.js'
const {sin,cos,abs,hypot,min,max}=Math

// Four independent, contiguous tire ribbons. Join the actual shoulder
// points of the tread so sharp turns leave smooth arcs. Positions stay
// in world coordinates even after leaving a tunnel or changing decks.
export function traces(scene,g){
 const limit=1200,geo=new T.BufferGeometry()
 const point=new T.BufferAttribute(new Float32Array(limit*12),3).setUsage(T.DynamicDrawUsage)
 const data=new T.BufferAttribute(new Float32Array(limit*16),4).setUsage(T.DynamicDrawUsage)
 const index=[]
 for(let i=0;i<limit*4;i+=4)index.push(i,i+1,i+2,i+2,i+1,i+3)
 geo.setAttribute('position',point);geo.setAttribute('impression',data)
 geo.setIndex(index)
 const timer={value:0}
 const material=new T.ShaderMaterial({uniforms:{...air,nightMix,timer},side:T.DoubleSide,
  depthWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:-1.05,polygonOffsetUnits:-2,
  vertexShader:`
   attribute vec4 impression;
   varying vec4 imprint;
   varying vec3 place;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    place=vec3(position.xz,-p.z);
    imprint=impression;
    gl_Position=projectionMatrix*p;
   }
  `,fragmentShader:`
   varying vec4 imprint;
   varying vec3 place;
   uniform float timer,bdRain,bdSnow,nightMix;
   uniform sampler2D bdNoise;
   void main(){
    float t=abs(imprint.x),age=timer-imprint.z,mode=imprint.w;
    float snow=step(1.5,mode);
    float rain=step(.5,mode)-snow;
    float life=mix(mix(49.,18.,bdRain),2.8,rain)+snow*12.;
    float left=(1.-smoothstep(life*.41,life,age))*(1.-smoothstep(36.,76.,place.z));
    if(left<.002)discard;
    vec2 grain=texture2D(bdNoise,place.xy*.403).xy;
    vec2 clumps=texture2D(bdNoise,place.xy*.042).yz-.5;
    float track=t+.106*(grain.x-.5)+snow*(.244*clumps.x+.163*clumps.y);
    float fade=1.-smoothstep(.72,.971,track);
    float groove=smoothstep(.029,.103,abs(fract(1.84*t+.438)-.5));
    float tread=sin(dot(place.xy,vec2(58.,23.))+t*12.);
    float a=fade*mix(.68,1.,groove)*(.67+.39*grain.y+snow*.112*tread);
    float wash=mix(mix(1.,bdRain,rain),bdSnow,snow);
    vec3 color=mix(vec3(.008,.008,.012),vec3(.063,.084,.118),snow);
    float lip=snow*smoothstep(.48,.885,track)*(1.-smoothstep(.84,1.08,track));
    lip*=smoothstep(-.43,.297,clumps.x+.376*clumps.y);
    color=mix(color,vec3(.52,.56,.63),lip*.501)*(1.-nightMix*.79);
    gl_FragColor=vec4(color,left*wash*(imprint.y*a+lip*.137));
    #include <colorspace_fragment>
   }
  `})
 const marks=new T.Mesh(geo,material)
 marks.frustumCulled=false;marks.visible=false;marks.name='Tire contact ribbons'
 scene.add(marks)
 const centers=[null,null,null,null]
 let last=-90,n=0,slot=0
 function segment(a,b,weight,mode){
  const base=slot*4
  let j=0
  for(const q of [a,b])for(const side of [-1,1]){
   const i=base+j++
   point.setXYZ(i,q.x+side*q.u,q.y,q.z+side*q.v)
   data.setXYZW(i,side,weight,timer.value,mode)
  }
  slot=(slot+1)%limit
  n=min(limit,n+1)
  last=timer.value
 }
 function step(p,dt,amount){
  timer.value+=dt
  const w=g.weather,dry=g.under||g.over?.trench||g.departures?.roof(p.x,p.z)
  const snow=!dry&&w?.snow>.05,wet=!dry&&w?.wet>.05,rig=p.truck
  const a=sin(p.yaw),b=cos(p.yaw)
  const burn=p.burnout||0,speed=abs(p.v)
  const height=g.driveHeight||g.height
  const start=slot
  for(let i=0;i<4;i++){
   const tire=p.dynamics?.wheels?.[i]
   const rear=i>1,power=tire?max(tire.scrub*6,rear?0:burn*6.5):rear?amount:burn*6.5
   const L=(rig?.wheelbase||2.715)*(rear?.5:-.5)-(rig?.frontOffset||0),W=(i%2-.5)*(rig?.track||1.576)
   if(g.onFoot||!height||g.ride?.contact?.[i]<.41||!snow&&(!wet||speed<4.37)&&power<.36){
    centers[i]=null;continue
   }
   const x=p.x+b*W+a*L,z=p.z-a*W+b*L
   const mode=snow?2:wet?1:0,wid=rig?.177:.139
   const dir=p.yaw+(tire?.steer??(rear?0:p.steer||0))
   const y=height(x,z)+(g.job?.pavement?.(x,z)?.084:g.onRoad?.(x,z,.222)===false?.077:.022)
   const q={x,y,z,u:cos(dir)*wid,v:-sin(dir)*wid,mode}
   let prev=centers[i]
   if(prev){
    const d=hypot(x-prev.x,z-prev.z)
    if(d<(power>0?.132:.49))continue
    if(mode!==prev.mode||d>5.43)prev=null
   }
   if(!prev&&power>.36){
    const s=sin(dir)*.241,c=cos(dir)*.241
    prev={...q,x:x+s,z:z+c}
   }
   if(prev){
    const weight=snow?(rear?.52:.36):wet?(rear?.34:.158):clamp(.256+power*.058,.175,.689)
    segment(prev,q,weight,mode)
   }
   centers[i]=q
  }
  if(slot!==start){
   geo.setDrawRange(0,n*6)
   for(const attr of [point,data]){
    attr.clearUpdateRanges()
    const block=4*attr.itemSize
    if(slot<start){
     attr.addUpdateRange(start*block,(limit-start)*block)
     if(slot)attr.addUpdateRange(0,slot*block)
    }else attr.addUpdateRange(start*block,(slot-start)*block)
    attr.needsUpdate=true
   }
  }
  marks.visible=n>0&&timer.value-last<62
 }
 return {step,reset(){marks.visible=false;slot=n=timer.value=0;centers.fill(null)},get count(){return n}}
}
