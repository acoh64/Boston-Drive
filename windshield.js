import * as T from 'three'
import {air,timeLabel} from './atmosphere.js'
import {nightMix} from './nightState.js'
import {wetOptics} from './cockpit/glass.js'
import {liveMirrors} from './cockpit/mirrors.js'

const glassCode=`
 varying vec3 site;
 uniform sampler2D bdNoise;
 uniform float bdTime,cycle,bdRain,bdSnow,bdNight;
 float clean(vec2 p,float pivot,float span,float amount){
  vec2 rel=p-vec2(pivot,.0);
  float radius=length(rel);
  if(radius<.193||radius>.703)return 0.;
  float sweep=atan(rel.y,rel.x);
  if(sweep>span*amount||sweep<0.)return 0.;
  // Time since the outbound or returning blade crossed this bead.
  float u=acos(clamp(1.-2.*sweep/(span*amount),-1.,1.))/6.283;
  float age=fract(cycle-u);
  age=min(age,fract(cycle+u));
  return 1.-smoothstep(.007,.49,age);
 }
 vec2 drop(vec2 p,float size,float seed){
  vec2 q=p*size;
  vec2 cell=floor(q);
  vec4 k=texture2D(bdNoise,(cell+seed+.5)/256.);
  float age=fract(k.x+bdTime*(.45+k.y*.43));
  vec2 v=fract(q)-.5-(k.zw-.5)*.72;
  v.y=v.y*.82+(age-.5)*k.w*.36;
  float r=(.03+.19*k.y)*(.54+.52*age);
  float d=length(v)/r;
  float a=(1.-smoothstep(.63,1.,d))*min(1.,age*5.)*(1.-smoothstep(.80,1.,age));
  float shine=smoothstep(-.58,.27,(v.y-v.x*.4)/r)*(.5+.45*smoothstep(.4,.68,d));
  return vec2(a,shine);
 }
 void main(){
  vec2 p=vec2(site.x,(site.y-1.15)*1.73);
  float wipe=max(clean(p,-.657,1.26,1.),clean(p,.0,1.46,1.));
  vec2 a=drop(p,49.,.0),b=drop(p,103.,173.);
  vec2 bead=a.x>b.x?a:b;
  float amount=max(bdRain,bdSnow*.69);
  float alpha=amount*(.018+bead.x*.51)*(1.-.991*wipe);
  vec3 dye=mix(vec3(.007,.018,.026),vec3(1.03,1.18,1.32)*(1.-bdNight*.61),bead.y);
  gl_FragColor=vec4(dye,alpha);
  #include <colorspace_fragment>
 }`

export function wiperPose(x,y,z,hinge,amount){
 // Lift along the windshield's rake. The glass curves back towards the
 // A pillars, so a rotation about a fixed world axis clips the screen.
 if(!amount)return [x,y,z]
 const dx=x-hinge,angle=(hinge<0?1.26:1.46)*amount
 const X=hinge+dx*Math.cos(angle)
 const rise=Math.min(.363,dx*Math.sin(angle)*.558)
 return [X,y+rise,z+rise*1.42+.25*(X*X-x*x)-.008*amount]
}
function wipers(models){
 const pos=models.trim.geometry.attributes.position
 // The two arms and blades are existing connected pieces of this car.
 const settings=[[4023,4414,0],[4872,5240,-.657]]
 const saved=settings.map(([lo,hi])=>pos.array.slice(3*lo,3*(hi+1)))
 let prev=0
 pos.setUsage(T.DynamicDrawUsage)
 return amount=>{
  if(amount===prev)return
  pos.clearUpdateRanges()
  settings.forEach(([lo,hi,hinge],j)=>{
   const orig=saved[j]
   for(let k=lo;k<=hi;k++){
    const i=(k-lo)*3
    const x=orig[i],y=orig[i+1],z=orig[i+2]
    pos.setXYZ(k,...wiperPose(x,y,z,hinge,amount))
   }
   pos.addUpdateRange(3*lo,orig.length)
  })
  prev=amount;pos.needsUpdate=true
 }
}

function windshield(root,models){
 const {position:p,color:c}=models.glass.geometry.attributes
 const idx=models.glass.geometry.index.array
 const positions=[]
 for(let i=0;i<idx.length;i+=3){
  const k=idx[i]
  if(p.getZ(k)>-.41||p.getY(k)<1.03||c.getX(k)<.077)continue
  for(let j=i;j<i+3;j++){
   const v=idx[j]
   positions.push(p.getX(v),p.getY(v),p.getZ(v)+.004)
  }
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 const cycle={value:0}
 const mat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...air,cycle,bdNight:nightMix},
  vertexShader:'varying vec3 site; void main(){site=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:glassCode})
 mat.forceSinglePass=true
 const drops=new T.Mesh(mesh,mat)
 drops.name='Water on windshield';drops.visible=false;drops.renderOrder=25;root.add(drops)
 return (seat,t,wipe)=>{drops.visible=seat&&wipe;cycle.value=t}
}

function mirrors(root,models){
 // Project a single wide rear view into three separate fitted pieces.
 // The side mirrors see the shoulders while the centre sees the lane.
 const source=models.chrome.geometry,p=source.attributes.position
 const spans=[[14380,14445,0],[11461,11677,-1],[11800,12015,1]]
 const positions=[],uv=[]
 for(const [lo,hi,side] of spans){
  const q=new T.Box3()
  const v=new T.Vector3()
  for(let i=lo;i<=hi;i++)q.expandByPoint(v.fromBufferAttribute(p,i))
  const idx=source.index.array
  for(let j=0;j<idx.length;j++){
   const k=idx[j]
   if(k<lo||k>hi)continue
   v.fromBufferAttribute(p,k)
   positions.push(v.x,v.y,v.z+.0018)
   const u=(v.x-q.min.x)/(q.max.x-q.min.x)-.5,h=(v.y-q.min.y)/(q.max.y-q.min.y)-.5
   uv.push(.5-side*.31-u*(side?.32:.59),.5+h*(side?.96:.81))
  }
 }
 const glass=new T.BufferGeometry()
 glass.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 glass.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const r=new T.WebGLRenderTarget(720,224)
 const mirror=new T.Mesh(glass,new T.MeshBasicMaterial({map:r.texture,color:0xe9f3fa,side:T.DoubleSide,fog:false}))
 mirror.visible=false;mirror.name='Live mirrors'
 root.add(mirror)
 const rear=new T.PerspectiveCamera(33,3.21,.22,480)
 let last=-Infinity
 return (scene,renderer,seat,now)=>{
  mirror.visible=seat
  if(!seat||now-last<87)return
  last=now
  rear.position.set(0,1.37,2.16).applyQuaternion(root.quaternion).add(root.position)
  rear.rotation.set(-.087-root.rotation.x,root.rotation.y+Math.PI,-root.rotation.z,'YXZ')
  const shown=root.visible,shadow=renderer.shadowMap.needsUpdate
  root.visible=false
  renderer.shadowMap.needsUpdate=false
  renderer.setRenderTarget(r)
  renderer.render(scene,rear)
  renderer.setRenderTarget(null)
  renderer.shadowMap.needsUpdate=shadow
  root.visible=shown
 }
}

function dashboard(root){
 const screen=document.createElement('canvas')
 screen.width=256;screen.height=96
 const c=screen.getContext('2d'),tex=new T.CanvasTexture(screen)
 tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace
 const clock=new T.Mesh(new T.PlaneGeometry(.054,.018),new T.MeshBasicMaterial({map:tex}))
 clock.rotation.x=-.35;clock.position.set(-.004,1.0675,-.5125)
 clock.visible=false;clock.name='Dashboard time';root.add(clock)
 let prev
 return (seat,hours)=>{
  clock.visible=seat
  if(!seat)return
  const label=timeLabel(hours).split(' ')[0]
  if(prev===label)return
  prev=label
  c.fillStyle='#182320';c.fillRect(0,0,256,96)
  c.fillStyle='#c1ffd2';c.textAlign='center';c.font='80px Digits'
  c.fillText(label,128,78,241)
  tex.needsUpdate=true
 }
}

export function cockpit(car){
 const {root}=car
 const models={trim:root.getObjectByName('trim'),glass:root.getObjectByName('glass'),chrome:root.getObjectByName('chrome')}
 const blades=wipers(models),wetGlass=windshield(root,models),rear=mirrors(root,models),lcd=dashboard(root)
 let sharp,coat
 let t=0
 return (scene,renderer,seat,weather,dt,now,cam,resolved)=>{
  const wipe=weather.wet>0||weather.snow>0
  t=wipe?(t+dt*(weather.snow?.58:weather.wet>.87?1.04:.71))%1:0
  const panel=car.custom.heater
  blades(panel?panel.wiper:(1-Math.cos(t*2*Math.PI))*.5)
  const overlay=seat&&car.custom.active&&resolved
  wetGlass(seat&&!overlay,panel?panel.phase:t,wipe)
  lcd(seat&&!car.custom.active,weather.hour)
  if(seat&&car.custom.active&&!sharp)sharp=liveMirrors(car,models.chrome.geometry)
  rear(scene,renderer,seat&&!sharp,now)
  sharp?.(scene,renderer,seat&&car.custom.active,now,cam)
  if(overlay)return coat??=wetOptics(root,models.glass.geometry,panel)
 }
}
