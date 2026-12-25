import * as T from 'three'
import {nightMix} from './nightState.js'
import {drape} from './relief.js'

// Light the actual lenses and reflectors. A 2004 Highlander's ruby clusters
// each have two bulbs and a clear band. The high-mounted stop is independent.
export function highlanderLights(models,rearPlate){
 const brake={value:0},reverse={value:0},side={value:new T.Vector2()}
 function lens(material,key,code){
  material.customProgramCacheKey=()=>'highlander-'+key
  material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{vehicleNight:nightMix,vehicleBrake:brake,vehicleReverse:reverse,turnSide:side})
   const varying='varying vec3 lampLocal;\n'
   shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n lampLocal=position;')
   shader.fragmentShader=varying+'uniform vec2 turnSide;uniform float vehicleNight,vehicleBrake,vehicleReverse;\n'+shader.fragmentShader
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float amber=lampLocal.x<0.?turnSide.x:turnSide.y;
    if(vehicleNight>0.0||amber>0.0||vehicleReverse>0.){
     vec3 lens=vec3(abs(lampLocal.x),lampLocal.yz);
     ${code}
    }`)
  }
 }
 lens(models.lenses.material,'head',`
  if(lens.z<0.0 && lens.y>.71){
   vec2 outer=(lens.xy-vec2(.665,.845))*vec2(9.6,11.5);
   vec2 inner=(lens.xy-vec2(.537,.833))*vec2(14.0,13.2);
   float lamp=exp2(-2.3*dot(outer,outer))+.14*exp2(-2.0*dot(inner,inner));
   float side=smoothstep(.745,.809,lens.x);
   vec3 reflector=vec3(1.,.817,.558)*(.23+5.9*lamp);
   totalEmissiveRadiance+=vehicleNight*mix(reflector,vec3(1.32,.286,.026),side);
   vec2 turn=(lens.xy-vec2(.819,.861))*vec2(17.,10.);
   totalEmissiveRadiance+=vec3(1.,.314,.014)*amber*side*(2.71+5.24*exp2(-dot(turn,turn)));
  }`)
 const ruby=`
  vec2 bulb=(vec2(lens.x,abs(lens.y-.963))-vec2(.729,.092))*vec2(11.,19.);
  float hot=exp2(-1.9*dot(bulb,bulb));
  float bright=.42+1.91*hot+vehicleBrake*(.72+3.3*hot);
  vec3 filament=vec3(.86,.12,.021)*hot*hot*(1.+vehicleBrake);
  if(lens.y>1.4)bright=.012+vehicleBrake*3.8;
  totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(1.,.026,.004)*bright+filament,vehicleNight);`
 for(const m of [models.brake.material,models.stop.material]){
  m.emissive.set(0xff0601)
  lens(m,'ruby',ruby)
 }
 lens(models.band.material,'back',`
  float outer=smoothstep(.753,.781,lens.x);
  float dx=(lens.x-.702)*17.,sx=(lens.x-.81)*22.;
  totalEmissiveRadiance+=vec3(1.,.918,.74)*vehicleReverse*(1.-outer)*(.39+2.5*exp2(-dx*dx));
  totalEmissiveRadiance+=vec3(1.,.334,.012)*amber*outer*(1.44+4.2*exp2(-sx*sx));`)
 // The two small lamps in the liftgate garnish wash the plate from above.
 lens(rearPlate.material,'plate',`
  vec2 d=(vec2(lens.x,lens.y)-vec2(.089,.094))*vec2(11.,7.);
  totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.85,.63)*vehicleNight*(.09+.37*exp2(-dot(d,d)));`)
 // Backlit dial markings are already unlit meshes. Give the adjacent
 // instrument binnacle, radio and steering rim a little reflected light.
 const cabin=`
  vec2 d=(lampLocal.xy-vec2(-.433,1.036))*vec2(3.2,4.5);
  vec2 dash=(lampLocal.xy-vec2(0.,.88))*vec2(5.1,2.6);
  float depth=smoothstep(-.79,-.45,lampLocal.z)*(1.-smoothstep(-.22,.08,lampLocal.z));
  totalEmissiveRadiance+=vec3(.013,.031,.023)*vehicleNight*depth*(exp2(-dot(d,d))+.57*exp2(-dot(dash,dash)));`
 for(const part of ['steering','inside','silver'])lens(models[part].material,'console',cabin)
 let lastNight
 return (stopping,backing,signals)=>{
  side.value.set(+!!signals?.left,+!!signals?.right)
  const night=nightMix.value
  brake.value=stopping&&!backing?1:0
  reverse.value=backing?1:0
  if(lastNight!==night){
   lastNight=night
   models.lit.material.color.setRGB(1+.16*night,1+.32*night,1+.15*night)
   models.dial.material.color.setRGB(1+.1*night,1+.21*night,1+.16*night)
  }
 }
}

// No screen-sized bloom target. A single batch of depth-tested, directional
// quads holds the falloff around both headlights and both rear light clusters.
export function glints(scene,capacity,name='Vehicle lamp glow'){
 const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2))
 function channel(name,size){
  const a=new T.InstancedBufferAttribute(new Float32Array(capacity*size),size)
  g.setAttribute(name,a.setUsage(T.DynamicDrawUsage));return a
 }
 const at=channel('bulb',4),tint=channel('glare',4),aim=channel('aim',2)
 const mat=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   attribute vec4 bulb,glare;
   attribute vec2 aim;
   varying vec4 radiance;
   varying vec2 xy;
   void main(){
    vec4 p=viewMatrix*vec4(bulb.xyz,1.);
    float depth=-p.z;
    vec3 ray=normalize(cameraPosition-bulb.xyz);
    float facing=dot(aim,aim)<.05?1.:smoothstep(-.07,.88,dot(ray.xz,aim));
    xy=position.xy;
    radiance=glare;
    if(facing<.003||depth<.3){gl_Position=vec4(2.,2.,2.,1.);return;}
    radiance.a*=facing*smoothstep(.3,1.2,depth)*(1.-smoothstep(95.,200.,depth)*.47);
    float scale=bulb.w*(1.+min(max(depth,0.)*.012,1.36));
    // Pull a halo just toward the eye so the bumper cannot cut a
    // silhouette into a lamp on its own grille. Keep farther cars
    // occluded and preserve the projected position on oblique views.
    p.xyz*=1.-min(.209,(.065+.168*min(1.,bulb.w*.74))/depth);
    p.xy+=xy*scale;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec4 radiance;
   varying vec2 xy;
   void main(){
    float r2=dot(xy,xy);
    float aura=exp2(-7.2*r2)*.22+exp2(-52.*r2)*.47+exp2(-400.*r2)*.81;
    float flare=exp2(-4.7*r2-460.*xy.y*xy.y)*.092;
    gl_FragColor=vec4(radiance.rgb,min(1.,radiance.a*(aura+flare)));
    #include <colorspace_fragment>
   }`
 })
 const mesh=new T.Mesh(g,mat)
 mesh.frustumCulled=mesh.visible=false;mesh.renderOrder=4;mesh.name=name
 scene.add(mesh)
 let n=0
 const v=new T.Vector3()
 function bulb(matrix,x,y,z,radius,tone,brightness,wide=false){
  v.set(x,y,z).applyMatrix4(matrix)
  at.setXYZW(n,v.x,v.y,v.z,radius)
  tint.setXYZW(n,tone.r,tone.g,tone.b,brightness)
  const direction=wide?0:Math.sign(z)
  aim.setXY(n++,matrix.elements[8]*direction,matrix.elements[10]*direction)
 }
 function flush(){
  mesh.visible=n>0
  g.instanceCount=n
  if(n)for(const attr of [at,tint,aim])attr.needsUpdate=true
  n=0
 }
 return {bulb,flush,mark(){mesh.userData.traffic=n}}
}

// These short pools ride the same elevation triangles as the pavement so
// they don't cut through hills. A beam and both tail lights cost two quads
// per car before tessellation. The player's low beams are shaded separately.
export function lensOutput(c,x,z){
  if(!c.damage)return 1
  const fade=(n,X,Z)=>{
   if(!n)return 0
   const a=Math.min(1,Math.max(0,(Math.hypot(X-x,Z-z)-.145)/1.331))
   return n*(1-a*a*(3-2*a))
  }
  const q=Math.max(fade(c.damage,c.hitX,c.hitZ),fade(c.scar,c.scarX,c.scarZ))
  const v=Math.min(1,Math.max(0,(q-.176)/.234))
  return 1-v*v*(3-2*v)
}
function spill(scene,height,capacity){
 const g=new T.BufferGeometry()
 const attr=(name,stride)=>{
  const a=new T.BufferAttribute(new Float32Array(capacity*stride),stride)
  g.setAttribute(name,a.setUsage(T.DynamicDrawUsage));return a
 }
 const position=attr('position',3),uv=attr('uv',2),power=attr('power',4),output=attr('pair',2)
 const mat=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  polygonOffset:true,polygonOffsetUnits:-2,
  vertexShader:`
   attribute vec4 power;
   attribute vec2 pair;
   varying vec2 pairOutput;
   varying vec2 offset;
   varying vec4 levels;
   void main(){
    offset=uv;levels=power;pairOutput=pair;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 offset;
   varying vec4 levels;
   varying vec2 pairOutput;
   void main(){
    float side=abs(offset.x)-levels.w;
    float d=max(.0,offset.y);
    float falloff=side/(.71+.22*d);
    float paired=exp2(-1.62*falloff*falloff);
    float start=smoothstep(-.25,.73,offset.y);
    float white=levels.x*start*(.17+.83*paired)*(1.-smoothstep(1.5,13.,d));
    white+=levels.z*start*paired*(1.-smoothstep(.83,5.6,d));
    float red=max(0.,levels.y)*(.1+.9*paired)*(1.-smoothstep(.14,3.12,d))*smoothstep(-.34,.36,offset.y);
    float amber=max(0.,-levels.y)*paired*(1.-smoothstep(.05,2.83,d))*smoothstep(-.23,.26,offset.y);
    float alpha=white+red+amber;
    float spread=.22+.23*d;
    float visible=mix(pairOutput.x,pairOutput.y,smoothstep(-spread,spread,offset.x));
    float edge=1.-smoothstep(.91+.21*d,1.46+.218*d,abs(offset.x));
    vec3 rgb=vec3(1.,.814,.605)*white+vec3(1.,.009,.002)*red+vec3(1.,.256,.009)*amber;
    gl_FragColor=vec4(rgb/max(.00001,alpha),alpha*edge*visible);
    #include <colorspace_fragment>
   }`
 })
 const mesh=new T.Mesh(g,mat)
 mesh.frustumCulled=mesh.visible=false;mesh.name='Traffic light on pavement';mesh.renderOrder=-2
 scene.add(mesh)
 let n=0,X,Z,dx,dz,beam,tail,back,spacing,floor,left,right
 function vertex(x,z){
  position.setXYZ(n,x,floor(x,z)+(floor===height?.018:.026),z)
  uv.setXY(n,(x-X)*dz-(z-Z)*dx,(x-X)*dx+(z-Z)*dz)
  output.setXY(n,left,right)
  power.setXYZW(n++,beam,tail,back,spacing)
 }
 const split=drape((p,len)=>{
  for(let j=4;j<len&&n+3<=capacity;j+=2){
   vertex(p[0],p[1]);vertex(p[j],p[j+1]);vertex(p[j-2],p[j-1])
  }
 })
 function cast(c,front,amount,brake,reverse,width,hazard=false){
  const xLamp=front?width:-width,zLamp=(front?-1:1)*c.halfLength
  left=lensOutput(c,xLamp,zLamp);right=lensOutput(c,-xLamp,zLamp)
  if(left===0&&right===0)return
  floor=c.deck?.height||height
  dx=front?c.fx:-c.fx;dz=front?c.fz:-c.fz
  X=c.x+c.halfLength*dx;Z=c.z+c.halfLength*dz
  beam=front?amount:0;tail=front?0:amount*(brake?1.:.36);back=reverse?.173*nightMix.value:0;spacing=width
  if(hazard){beam=0;tail=-amount}
  const d=hazard?3.12:front?13:reverse?5.6:3.12,w=1.56+.224*d
  const x=X-.34*dx,z=Z-.34*dz,u=X+d*dx,v=Z+d*dz
  const A=x-1.56*dz,B=z+1.56*dx,C=x+1.56*dz,D=z-1.56*dx
  const E=u+w*dz,F=v-w*dx,G=u-w*dz,H=v+w*dx
  split(A,B,C,D,E,F);split(A,B,E,F,G,H)
 }
 function flush(){
  mesh.visible=n>0;g.setDrawRange(0,n)
  if(n)for(const a of [position,uv,power,output]){
   a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true
  }
  n=0
 }
 return {cast,flush}
}

const halogen=new T.Color(0xffe5ba),led=new T.Color(0xe2efff),ruby=new T.Color(0xff2612)

// Share the same two batches across traffic, buses and the Highlander.
// The vehicle matrix includes the bank of the road and suspension travel.
export function vehicleLights(scene,graph,count){
 const halos=glints(scene,count*4+40),road=spill(scene,graph.height,(2*count+1)*144)
 const suv={halfLength:2.31}
 const police=new T.Color(0x2174ff),amber=new T.Color(0xff9a16)
 function beacons(c,matrix){
  const glint=(side,x,y,z,r,wide=false)=>{
   const power=side<0?c.blue:c.red
   if(!(power>0))return
   const alpha=c.alpha*power*(.062+.104*nightMix.value)
   halos.bulb(matrix,side*x,y,z,r,c.kind===6?police:ruby,alpha,wide)
  }
  for(const s of [-1,1]){
   if(c.kind===6){
    glint(s,.421,1.934,-.136,1.498,true)
    glint(s,.243,.667,-2.421,.788)
    glint(s,.497,1.289,2.146,.862)
   }else if(c.kind===7){
    for(const z of [-.732,3.824])glint(s,.948,2.778,z,1.596)
    glint(s,1.31,2.77,1.573,1.386,true)
    glint(s,.32,.997,-4.066,1.093)
   }else{
    glint(s,.702,3.166,-3.821,1.748,true)
    glint(s,.929,1.467,-4.266,1.247)
    glint(s,1.047,3.082,4.271,1.654,true)
   }
  }
 }
 function lights(c,matrix,flash=false,player=false){
  if(c.parked)return
  const bus=c.bus,van=c.kind===2,pickup=c.kind===4
  const high=pickup||van,belt=pickup?1.21:van?1.18:c.kind===1?1.105:.961
  const lamps=c.lamps
  const xf=lamps?lamps[0]:player?.663:bus?.831:c.halfWidth-.36
  const yf=lamps?lamps[1]:player?.845:bus?.775:belt-.142
  const zf=lamps?-lamps[2]:player?-2.11:-c.halfLength-.015
  const xt=lamps?lamps[3]:player?.73:bus?.908:c.halfWidth-(high?.254:.36)
  const yt=lamps?lamps[4]:player?1.053:bus?.81:belt-(high?.21:.138)
  const zt=lamps?lamps[5]:player?2.248:c.halfLength+.017
  const white=player||van||bus?halogen:led
  const backing=player&&c.reverse,brake=c.braking&&!backing
  const alpha=c.alpha*nightMix.value
  const glow=alpha*(flash?1.36:.71),rear=alpha*(brake?.55:.318)
  for(const side of [-1,1]){
   halos.bulb(matrix,side*xf,yf,zf,flash?2.07:1.43,white,glow*lensOutput(c,side*xf,zf))
   halos.bulb(matrix,side*xt,yt,zt,brake?1.26:1.,ruby,rear*lensOutput(c,side*xt,zt))
   if(player&&!lamps)halos.bulb(matrix,side*xt,.868,zt,brake?.87:.71,ruby,.71*rear)
   if(backing)halos.bulb(matrix,side*xt,.968,zt,.92,halogen,.48*alpha)
  }
  if(player&&!lamps&&brake)halos.bulb(matrix,0,1.613,2.059,.64,ruby,.38*alpha)
  if(!player)road.cast(c,true,alpha*(flash?.24:.155),false,false,xf)
  road.cast(c,false,alpha*(player?.215:.145),brake,backing,xt)
 }
 return {
  traffic(c,matrix,flash){
   if(c.blue||c.red)beacons(c,matrix)
   if(c.hazards&&c.lamps){
    const [xf,yf,zf,xt,yt,zt]=c.lamps
    const power=c.alpha*(.382+.568*nightMix.value)
    for(const s of [-1,1]){
     halos.bulb(matrix,s*(xf+.119),yf,-zf-.034,.852,amber,power,true)
     halos.bulb(matrix,s*(xt+.069),yt,zt+.034,.916,amber,power,true)
    }
    if(nightMix.value){
     const splash=.23*c.alpha*nightMix.value
     road.cast(c,true,splash,false,false,xf,true)
     road.cast(c,false,splash,false,false,xt,true)
    }
   }
   if(nightMix.value)lights(c,matrix,flash)
  },
  flush(player,matrix){
   halos.mark()
   if(nightMix.value&&player&&(!graph.aboard||graph.aboard.land)){
    suv.halfLength=player.halfLength||2.31;suv.lamps=player.truck?.lights
    suv.deck=graph.under||graph.over;suv.x=player.x;suv.z=player.z;suv.fx=-Math.sin(player.yaw);suv.fz=-Math.cos(player.yaw)
    suv.alpha=1;suv.braking=player.brake&&!graph.onFoot;suv.reverse=player.v<-.05&&!graph.onFoot
    lights(suv,matrix,false,true)
    const on=graph.indicator?.lamps
    if(on)for(const s of [-1,1])if(s===-1?on.left:on.right){
     halos.bulb(matrix,.817*s,.868,-2.035,.82,amber,.56*nightMix.value,true)
     halos.bulb(matrix,.817*s,.971,2.225,.9,amber,.51*nightMix.value,true)
    }
   }
   halos.flush();road.flush()
  }
 }
}
