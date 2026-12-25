// Coarse granules break free at each tire, while the soft cloud in
// precipitation.js hangs in the air behind the axle. Nearby AI cars
// kick up snow from their rear tires and exhale puffs in a stopped queue.
import * as T from 'three'
import {air} from '../atmosphere.js'
import {nightMix} from '../nightState.js'
import {random} from '../roads.js'

const {min,max,abs,sin,cos,hypot}=Math
const capacity=704
function material(timer){
 return new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{...air,timer,bdNight:nightMix},
  vertexShader:`
   attribute vec4 origin,velocity,grain;
   uniform float timer,bdNight;
   uniform vec2 bdWind;
   varying vec4 ice;
   varying vec3 point;
   void main(){
    float age=timer-origin.w;
    float u=clamp(age/max(.001,velocity.w),0.,1.);
    float vapor=step(.9,grain.z);
    float drag=age*(1.-mix(.16,.39,vapor)*u);
    vec3 p=origin.xyz+velocity.xyz*drag;
    p.xz+=bdWind*age*age*(.086+.424*vapor);
    float y=velocity.y*drag-(1.-vapor)*4.905*age*age;
    p.y=origin.y+max(-.052,y);
    vec4 view=modelViewMatrix*vec4(p,1.);
    float d=max(.0,-view.z);
    float a=6.2832*grain.y+age*(grain.y-.5)*mix(24.,3.7,vapor);
    vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy;
    view.xy+=q*grain.x*vec2(1.,.706+.244*grain.y)*(1.+vapor*3.16*u);
    gl_Position=projectionMatrix*view;
    float alpha=smoothstep(.68,1.38,d)*(1.-smoothstep(31.,51.,d))*(1.-smoothstep(.56,1.,u));
    alpha*=mix(smoothstep(-.162,.0,y),smoothstep(.0,.17,u),vapor);
    ice=vec4(grain.y,grain.z,grain.w*alpha,1.-.793*bdNight);
    point=vec3(position.xy,u);
   }
  `,
  fragmentShader:`
   uniform sampler2D bdNoise;
   varying vec4 ice;
   varying vec3 point;
   void main(){
    float d=length(point.xy);
    if(d>.54||ice.z<.002)discard;
    float vapor=step(.9,ice.y);
    vec2 noise=texture2D(bdNoise,point.xy*.017+ice.x+vec2(point.z*.003,-.142)).rg-.5;
    float r=d+.22*noise.r;
    float alpha=1.-smoothstep(.27-.269*vapor,.498,r);
    vec3 light=mix(vec3(.588,.552,.534),vec3(.92,.95,1.),ice.y);
    light*=ice.w*(.931+.314*noise.x+.15*noise.y);
    gl_FragColor=vec4(light,alpha*ice.z);
    #include <colorspace_fragment>
   }
  `
 })
}

export function ejectedSnow(scene,g){
 const geo=new T.InstancedBufferGeometry(),sheet=new T.PlaneGeometry(1,1)
 geo.setIndex(sheet.index);geo.setAttribute('position',sheet.attributes.position)
 const buffer=name=>{
  const data=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage)
  geo.setAttribute(name,data)
  return data
 }
 const birth=buffer('origin'),motion=buffer('velocity'),seed=buffer('grain')
 const timer={value:0}
 const snow=new T.Mesh(geo,material(timer))
 snow.frustumCulled=snow.visible=false;snow.renderOrder=7;snow.name='Wheel spray and winter traffic'
 scene.add(snow)
 const r=random(12821),left=[0,0,0,0]
 let slot=0,count=0,x=1e5,z=1e5,last=-3,elapsed=0,live=false
 // Keep all particle lifetimes in simulation time so a pause doesn't
 // make the exhaust jump or release a burst after resuming.
 function emit(X,h,Z,u,v,w,life,size,kind,alpha,age){
  birth.setXYZW(slot,X,h,Z,timer.value-age)
  motion.setXYZW(slot,u,v,w,life)
  seed.setXYZW(slot,size,r(),kind,alpha)
  slot=(slot+1)%capacity;count=min(capacity,count+1)
  last=timer.value
 }
 function spray(c,speed,fx,fz,a,b,h,powder,scrub,age,other){
  const side=a<0?-1:1,dir=speed<0?-1:1
  const along=b-speed*age-.136*dir
  const w=a+.175*(r()-.5),V=abs(speed)
  const force=min(1,.027*V+powder*.568+.3*scrub)
  const cross=(.372+force*(1.16+2.81*r())+(r()-.5)*1.174)*side+.19*(c.slip||0)
  const drag=speed*(.257+.42*r())-.364*dir
  const up=.34+r()*(1.09+1.863*force)
  const X=c.x+fx*along-fz*w,Z=c.z+fz*along+fx*w
  const size=(.011+.032*r()**2)*(.93+powder*1.3+.48*force)
  const y=h(X,Z)+.063+powder*.298
  emit(X,y,Z,drag*fx-fz*cross,up,drag*fz+fx*cross,.091+up*.16,size,.328+.472*r(),.39+.376*r(),age)
  if((other||powder>.23)&&r()<.34){
   // Fine dust diffuses into the wake of the cars further ahead.
   emit(X,y,Z,fx*drag*.26-.333*fz*cross,.442+r()*.463,fz*drag*.26+.333*fx*cross,
    .67,.251+.118*r(),1,.098+powder*.148,age)
  }
 }
 function near(c){
  if(c.parked||c.detached||abs(c.x-x)+abs(c.z-z)>56||!c.fz&&!c.fx||!Number.isFinite(c.speed))return
  if(c.deck?.trench||g.submerged?.(c.x,c.z)||g.departures?.roof(c.x,c.z))return
  const speed=c.speed,h=c.deck?.height||g.height
  const near=max(0,1.-hypot(c.x-x,c.z-z)/51)
  if(speed<2.1){
   if(r()>7.26*elapsed*near)return
   const a=c.halfWidth*.56,b=-c.halfLength-.125
   const X=c.x+c.fx*b-c.fz*a,Z=c.z+c.fz*b+c.fx*a
   const outward=-.461-.78*r()
   emit(X,h(X,Z)+.201,Z,c.fx*outward,.138+r()*.263,c.fz*outward,1.432,.236+.09*r(),1,.157,elapsed*r())
  }else{
   const V=min(11,speed)*near
   for(let n=V*3.51*elapsed+r();n>=1;n--){
    const side=r()>.5?1:-1
    spray(c,speed,c.fx,c.fz,side*c.halfWidth*.828,-c.halfLength*.667,h,0,0,elapsed*r(),true)
   }
  }
 }
 function reset(){
  snow.visible=live=false
  left.fill(0)
  slot=count=timer.value=geo.instanceCount=0;last=-3
 }
 return function kick(cam,dt,inside,driving){
  if(!g.weather?.snow||inside){
   if(live)reset()
   return
  }
  if(hypot(cam.position.x-x,cam.position.z-z)>25)reset()
  x=cam.position.x;z=cam.position.z
  if(!dt)return
  elapsed=min(dt,.109);timer.value+=elapsed;live=true
  const first=slot,p=g.player
  if(driving){
   const v=abs(p.v),fx=-sin(p.yaw),fz=-cos(p.yaw)
   const h=g.driveHeight||g.height
   for(let i=0;i<4;i++){
    const tire=p.dynamics?.wheels[i]
    const powder=g.ride?.powder?.[i]||0,scrub=tire?.scrub||0
    const rate=(i<2?1.671:4.634)*min(21,max(0,v-1.64))*(.793+scrub)+
     194*powder*min(1,v/8.73)+(i<2?93*(p.burnout||0):0)
    const a=(i%2-.5)*(p.truck?.track||1.575)
    const b=(i<2?.5:-.5)*(p.truck?.wheelbase||2.715)+(p.truck?.frontOffset||0)
    left[i]+=elapsed*rate
    while(left[i]>=1){
     left[i]--
     if((g.ride?.contact?.[i]??1)>.172)spray(p,p.v,fx,fz,a,b,h,powder,scrub,left[i]/rate,false)
    }
   }
  }
  g.traffic?.forEachVisible(near)
  if(first!==slot){
   geo.instanceCount=count
   for(const attr of [birth,motion,seed]){
    attr.clearUpdateRanges()
    if(slot<first){
     attr.addUpdateRange(first*4,(capacity-first)*4)
     if(slot)attr.addUpdateRange(0,slot*4)
    }else attr.addUpdateRange(first*4,(slot-first)*4)
    attr.needsUpdate=true
   }
  }
  snow.visible=count>0&&last+1.44>timer.value
 }
}
