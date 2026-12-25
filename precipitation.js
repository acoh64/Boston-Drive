import * as T from 'three'
import {ejectedSnow} from './winter/kick.js'
import {random} from './roads.js'
import {nightMix} from './nightState.js'
import {air} from './atmosphere.js'

function weatherSheet(scene,compact,cover){
 const max=compact?7200:22800,r=random(177)
 const origin=new T.Vector3(),size=new T.Vector2()
 const near={value:1},drops=new Float32Array(max*4),mesh=new T.InstancedBufferGeometry()
 const sheet=new T.PlaneGeometry(1,1)
 mesh.setIndex(sheet.index)
 mesh.setAttribute('position',sheet.attributes.position)
 mesh.setAttribute('uv',sheet.attributes.uv)
 for(let i=0;i<drops.length;i++)drops[i]=r()
 mesh.setAttribute('drop',new T.InstancedBufferAttribute(drops,4))
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{...air,bdNight:nightMix,...cover?.uniforms,origin:{value:origin},screenSize:{value:size},near},
  vertexShader:`
   uniform vec3 origin,bdHaze;
   uniform vec2 screenSize,bdWind,bdDrift;
   uniform float bdSquall;
   uniform float bdTime,bdRain,bdSnow,bdNight,near,bdFlash,bdSeason;
   ${cover?.glsl||''}
   attribute vec4 drop;
   varying vec2 uv0;
   varying vec4 color0;
   void main(){
    bool dry=bdRain<.01&&bdSnow<.01;
    float slow=max(bdSnow,float(dry));
    vec3 volume=vec3(51.,23.,51.);
    vec3 start=(drop.xyz-.5)*volume;
    float t=bdTime;
    float flutter=sin(t*2.5+start.x)+sin(t*.87+start.z);
    vec2 wind=bdWind*(.66+.54*drop.w);
    vec3 speed=vec3(wind.x,-mix(12.+drop.w*6.,.96+drop.w*1.76,slow),wind.y);
    vec3 pos=start+vec3(bdDrift.x*(.66+.54*drop.w),speed.y*t,bdDrift.y*(.66+.54*drop.w));
    pos.xz+=slow*vec2(flutter*.37,cos(t+drop.z*66.)*.44);
    pos=mod(pos-origin+volume*.5,volume)-volume*.5;
    float d=length(pos);
    float fade=(1.-smoothstep(16.,25.,d))*smoothstep(near,near+.91,d);
    ${cover?'if(railSheltered(pos+origin))fade=0.;':''}
    vec3 cam=(viewMatrix*vec4(pos+origin,1.)).xyz;
    vec3 vel=mat3(viewMatrix)*speed;
    vec2 axis=normalize(vel.xy-vel.z*cam.xy/min(-.01,cam.z)+.001);
    float base=max(.003,d*.86/screenSize.y);
    float diam=dry?.116:mix(.004,min(.082,.024+drop.w*.047),slow);
    float width=max(diam,base);
    float h=dry?.058:mix(.19+.17*drop.y,width*(1.+bdSquall*1.05),slow);
    float spin=(dry?t*2.13:0.)+drop.x*54.;
    if(dry)axis=vec2(cos(spin),sin(spin));
    cam.xy+=position.y*axis*h+position.x*vec2(axis.y,-axis.x)*width;
    float a=fade*(dry?.86:mix(.24,.84,slow))*min(1.,diam/width+.18);
    vec3 c=mix(vec3(.69,.83,1.),vec3(1.),slow);
    if(dry)c=bdSeason<.5?vec3(1.,.64,.67):mix(vec3(.34,.047,.006),vec3(.96,.53,.069),drop.z);
    c*=(1.-.51*bdNight+bdFlash*.74);
    color0=vec4(c,a);uv0=uv;
    gl_Position=projectionMatrix*vec4(cam,1.);
   }`,
  fragmentShader:`
   varying vec2 uv0;
   varying vec4 color0;
   void main(){
    float a=1.-smoothstep(.22,.52,length(uv0-.5));
    gl_FragColor=vec4(color0.rgb,color0.a*a);
    #include <colorspace_fragment>
   }`
 })
 const weather=new T.Mesh(mesh,material);weather.name='Wind-blown precipitation and leaves'
 weather.frustumCulled=false;weather.renderOrder=22;scene.add(weather)
 return (camera,inside,seat,renderer)=>{
  const intensity=Math.max(air.bdSnow.value*(.68+.319*air.bdSquall.value),air.bdRain.value)
  mesh.instanceCount=intensity>0?Math.floor(max*intensity):air.bdSeason.value===2?107:air.bdSeason.value===0?42:0
  weather.visible=!inside&&mesh.instanceCount>0
  if(weather.visible)cover?.update(camera.position)
  origin.copy(camera.position)
  near.value=seat?1.12:.56
  renderer.getDrawingBufferSize(size)
 }
}

// Emit in world coordinates and advect the older part of each cloud
// with the same wind that moves rain and the treetops.
function spray(scene){
 const max=364,geometry=new T.InstancedBufferGeometry(),sheet=new T.PlaneGeometry(1,1)
 geometry.setAttribute('position',sheet.attributes.position)
 geometry.setIndex(sheet.index)
 const A=new Float32Array(max*4),D=new Float32Array(max*4),vel=new Float32Array(max*3)
 const centers=new T.InstancedBufferAttribute(A,4).setUsage(T.DynamicDrawUsage)
 const info=new T.InstancedBufferAttribute(D,4).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('hub',centers);geometry.setAttribute('fume',info)
 geometry.instanceCount=max
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...air,bdNight:nightMix},
  vertexShader:`
   attribute vec4 hub,fume;
   varying vec4 flow;
   varying vec2 vWind;
   void main(){
    vWind=position.xy;
    float life=hub.w,age=1.-life,angle=fume.x*6.283+(.7-1.36*fract(5.49*fume.x))*age;
    vec4 view=modelViewMatrix*vec4(hub.xyz,1.);
    float radius=fume.y*(.178+age*.924);
    float c=cos(angle),s=sin(angle);
    vec2 v=mat2(c,-s,s,c)*position.xy;
    view.xy+=vec2(v.x*1.33,v.y)*radius;
    gl_Position=life>0.?projectionMatrix*view:vec4(2.,2.,1.,1.);
    flow=vec4(life,fume.x,fume.z,fume.w*smoothstep(.633,1.663,-view.z));
   }`,
  fragmentShader:`
   varying vec4 flow;
   varying vec2 vWind;
   uniform float bdNight,bdTime;
   uniform sampler2D bdNoise;
   void main(){
    float s=flow.x;
    vec2 offset=vWind*.019+vec2(flow.y,.141+flow.y*.57);
    vec2 a=texture2D(bdNoise,offset+vec2(.004*s,.0004*bdTime)).rg;
    vec2 b=texture2D(bdNoise,offset-vWind*.066).gb;
    float fleck=mix(a.r,b.x,.275)-.49;
    float d=length(vWind)+.16*fleck;
    if(d>.49)discard;
    float v=(1.-smoothstep(.034,.491,d))*s*smoothstep(0.,.16,1.-s);
    vec3 base=mix(vec3(.671,.739,.799),vec3(.41,.427,.45),flow.z);
    base*=.88+.27*a.g+.21*(a.r-.5)+.21*(b.y-.5);
    gl_FragColor=vec4(base*(1.-.784*bdNight),v*flow.w*(.81-.422*fleck));
    #include <colorspace_fragment>
   }`
 })
 const cloud=new T.Mesh(geometry,material)
 cloud.name='Tire mist and exhaust'
 cloud.visible=cloud.frustumCulled=false;cloud.renderOrder=8;scene.add(cloud)
 const loss=new Float32Array(max)
 let slot=0,rest=0,X=0,Z=0
 const r=random(734)
 function emit(p,h,lat,localZ,lift,strength,life,opacity,shade,size,trailTime,wind){
  const k=slot*4,j=slot*3
  const s=Math.sin(p.yaw),c=Math.cos(p.yaw)
  const side=(Math.sign(lat)*.617+(r()-.5)*1.62)+.274*(p.slip||0)
  localZ+=p.v*trailTime
  A[k]=p.x+lat*c+localZ*s;A[k+2]=p.z-lat*s+localZ*c
  A[k+1]=h(A[k],A[k+2])+lift
  const velZ=p.v*(.04+r()*.281)-.456
  vel[j]=-velZ*s+side*c+wind*.108*air.bdWind.value.x
  vel[j+1]=r()*strength+.338
  vel[j+2]=-velZ*c-side*s+wind*.108*air.bdWind.value.y
  A[k+3]=1;loss[slot]=1/life
  D[k]=r();D[k+1]=size*(.85+.43*r());D[k+2]=shade;D[k+3]=opacity
  slot=(slot+1)%max
 }
 return (p,h,dt,slip,driving,sheltered)=>{
  if(Math.abs(p.x-X)+Math.abs(p.z-Z)>11){cloud.visible=false;A.fill(0);rest=0}
  X=p.x;Z=p.z
  const wet=sheltered?0:Math.max(air.bdSnow.value,air.bdRain.value),v=Math.abs(p.v)
  const burn=p.burnout||0
  const smoke=slip>.99||burn>.051
  const cold=air.bdSeason.value>2.5&&v<4
  const moving=wet&&v>3||smoke
  const wind=sheltered?0:1
  if(driving&&(moving||cold)){
   const rate=moving?(smoke?137+burn*34:Math.min(153,9.88*v*wet)):13
   rest+=dt*rate
   while(rest>=1){
    const W=(r()<.5?-1:1)*(p.truck?.track*.5||.794)
    const L=(p.truck?.wheelbase||2.715)*.5,offset=p.truck?.frontOffset||0
    if(smoke&&wet<.61){
     const front=burn>.049,force=Math.min(1,front?burn*1.42:slip*.222)
     emit(p,h,W,(front?-L:L)-offset+.019,.105,.879,1.43+.49*r(),.049+.146*force,.861,1.438+force,rest/rate,wind)
    }else if(moving){
     const front=burn>.049||r()<.223
     emit(p,h,W,(front?-L:L)-offset+.127,.09,1.04,.55+r()*.292,.18+.082*wet,.078,1.177,rest/rate,wind)
    }else emit(p,h,.525,2.445,.24,.267,1.32,.134,.16,.74,0,wind)
    rest--
   }
  }
  let live=false
  for(let i=0;i<max;i++){
   const k=i*4,j=i*3
   if(A[k+3]<=0)continue
   A[k+3]=Math.max(0,A[k+3]-dt*loss[i])
   live=true
   A[k]+=dt*vel[j];A[k+1]+=dt*vel[j+1];A[k+2]+=dt*vel[j+2]
   vel[j]+=(wind*.631*air.bdWind.value.x-vel[j])*dt*1.15
   vel[j+2]+=(wind*.631*air.bdWind.value.y-vel[j+2])*dt*1.15
   vel[j+1]*=1-dt*.348
  }
  cloud.visible=live
  if(live)centers.needsUpdate=info.needsUpdate=true
 }
}

export function precipitation(scene,graph,compact){
 const flakes=weatherSheet(scene,compact,graph.rapid?.weather)
 const tire=spray(scene),kick=graph.desktop?ejectedSnow(scene,graph):null
 return (camera,dt,inside,seat,renderer,slip,driving)=>{
  flakes(camera,inside,seat,renderer)
  kick?.(camera,dt,inside,driving)
  tire(graph.player,graph.driveHeight||graph.height,dt,slip,driving,inside)
 }
}
