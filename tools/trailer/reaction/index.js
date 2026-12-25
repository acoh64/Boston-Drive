import {roadMaterials} from '../../../traffic/finish.js'
import {autoPool} from '../../../traffic/pools.js'
import {T,sin,ease,pulse,clamp,group} from './rig.js'
import {player} from './surface.js'
import {shirt} from './jersey.js'
import {ballCap} from './kit.js'
import {arms} from './arms.js'

// Interpolate the same landmarks that moved the two shirt poses. Keep
// the occipital pivot over C7 even when the driver leans out to speak.
function skeleton([first,last]){
 const joints={},bones=[]
 for(const id of ['collar','near','far','elbow','steer']){
  const v=joints[id]=new T.Vector3()
  const a=new T.Vector3().fromArray(first[id]),b=new T.Vector3().fromArray(last[id])
  bones.push(t=>v.lerpVectors(a,b,t))
 }
 return t=>{
  for(const interpolate of bones)interpolate(t)
  joints.yaw=first.yaw+t*(last.yaw-first.yaw)
  return joints
 }
}
function neckSkin(face,matrix){
 const v=new T.Vector3()
 face.geometry.userData.deform((src,dest)=>{
  for(let i=0;i<src.length;i+=3){
   const x=src[i],y=src[i+1],z=src[i+2]
   if(y>=-.064)continue
   const back=ease(-.064,-.135,y)
   const throat=ease(-.113,-.155,y)
   const w=back+(throat-back)*ease(.018,.065,z)
   v.set(x,y,z).applyMatrix4(matrix)
   dest[i]=x+w*(v.x-x)
   dest[i+1]=y+w*(v.y-y)
   dest[i+2]=z+w*(v.z-z)
  }
 })
}

export function createReaction(data){
 const {face,arm,eyeL,eyeR,brows,teeth}=player(data)
 const root=new T.Group()
 root.name='The other driver'
 // Reuse real fleet panels, glass, lamps, seats, MA vanity plate and wheel.
 const materials=roadMaterials([])
 // The sleeve takes weight on the weatherstrip. Fade its contact shadow
 // over the paint and chrome in car space, including during the push in.
 const body=materials[0],finish=body.onBeforeCompile
 body.customProgramCacheKey=()=>'reverse-sedan'
 body.onBeforeCompile=shader=>{
  finish(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 contact=(panelPosition-vec3(-.828,.989,-.166))/vec3(.16,.078,.129);
   outgoingLight*=1.-.82*exp(-dot(contact,contact));
   #include <opaque_fragment>`)
 }
 const sedan=autoPool(root,0,true,1,materials)
 sedan.draw({kind:0,tag:6,rgb:new T.Color(0x163347),alpha:1,braking:true,
  windowUntil:4,shoutFor:6},new T.Matrix4().makeScale(1.035,1,1.027),0,false)
 sedan.flush()
 const man=group(root,'Driver')
 const head=group(man,'Head')
 const mask=group(head,'Face')
 mask.rotation.y=Math.PI
 mask.add(face,brows,teeth,eyeL,eyeR)
 const oral=(name,color,w,h,d)=>{
  const m=new T.Mesh(new T.SphereGeometry(1,42,18),new T.MeshBasicMaterial({color}))
  m.scale.set(w,h,d)
  m.name=name
  mask.add(m)
  return m
 }
 const throat=oral('Mouth',0x220d12,.029,.026,.017)
 throat.position.set(0,-.079,.065)
 const tongue=oral('Tongue',0x69303a,.0174,.0054,.0146)
 eyeL.position.set(.0293,0,.0806)
 eyeR.position.set(-.0293,0,.0806)
 const cap=group(head,'Cap')
 cap.position.set(0,-.004,-.007)
 cap.scale.set(.972,.967,1.018)
 ballCap(cap)
 const leanBody=shirt(man,data.jersey),gesture=arms(man,arm,data.arm)
 const seat=skeleton(data.jersey.joints)
 const neck=new T.Matrix4(),inverse=new T.Matrix4(),chin=new T.Matrix4().makeTranslation(0,.151,.025)
 const axis=new T.Vector3(0,1,0),skull=new T.Vector3(),atlas=new T.Vector3()
 const joints=seat(0)
 function pose(t,mouth=0){
  const open=clamp(mouth),angry=ease(.07,.51,t)
  const accent=.87*pulse(t,.99,.142)+pulse(t,1.54,.164)+.41*pulse(t,2.18,.105)+
   .92*pulse(t,2.88,.158)+.79*pulse(t,3.43,.20)
  const lean=.075+.836*ease(.064,.853,t)-.176*ease(3.64,4.28,t)+.085*accent-.045*pulse(t,1.98,.23)
  const round=Math.max(pulse(t,.315,.125),pulse(t,.557,.109),pulse(t,2.21,.14),.59*pulse(t,2.858,.129))
  const liftBrow=.46*pulse(t,1.47,.205)+.89*pulse(t,2.172,.29)+.85*pulse(t,3.486,.325)+.50*ease(3.78,4.109,t)
  const spread=.56*pulse(t,.987,.121)+.81*pulse(t,1.534,.146)+.45*pulse(t,2.546,.112)+.97*pulse(t,3.283,.187)
  const shake=.62*sin(t*6.7)-.33*sin(t*10.4)
  const settle=ease(3.59,4.32,t)
  const lift=ease(.34,1.16,t)-.409*settle
  const blink=pulse(t,.105,.048)+pulse(t,1.909,.053)+pulse(t,3.83,.051)
  const nod=pulse(t,.32,.136)
  seat(lean)
  head.rotation.set(.036+.028*angry+.052*open-.084*accent-.112*nod,
   .34+.178*angry+.117*ease(.92,1.44,t)+.068*shake-.129*settle,
   -.017+.027*lean+.046*shake+.034*accent-.086*pulse(t,2.285,.259),'YXZ')
  // Rotate around the base of the skull. The driver nods from this
  // point, with a smaller excursion through the cervical vertebrae.
  atlas.set(-.013*lean-.006*shake,
   .098-.004*accent-.004*nod+.002*pulse(t,2.09,.24),
   -.022-.011*lean-.012*accent-.004*pulse(t,2.986,.62))
  atlas.applyAxisAngle(axis,joints.yaw).add(joints.collar)
  skull.set(0,.038,-.0034).applyQuaternion(head.quaternion)
  head.position.copy(atlas).add(skull)
  const glare=.41*angry+.08+.34*accent-.27*pulse(t,2.12,.241)-.29*settle
  face.morphTargetInfluences.splice(0,6,open,glare,blink,round,liftBrow,spread)
  teeth.morphTargetInfluences[0]=open
  tongue.position.set(0,-.082-.0106*open+.0031*spread,.0788-.0021*open)
  tongue.rotation.x=.18-.24*open
  brows.morphTargetInfluences[0]=glare
  brows.morphTargetInfluences[1]=liftBrow
  for(const eye of [eyeL,eyeR]){
   eye.rotation.y=.733-head.rotation.y+(eye===eyeL?-.011:.011)-.082*pulse(t,1.954,.182)-.086*settle-.162*(1-ease(.1,.63,t))
   eye.rotation.x=-head.rotation.x+.024-.022*shake+.019*settle
  }
  leanBody(lean)
  gesture({...joints,lift,accent,shake,t})
  root.updateMatrixWorld(true)
  // Blend the low neck into the torso in the shirt frame. The jaw
  // retains the exact orientation of the upper head at every phoneme.
  neck.makeRotationY(Math.PI+joints.yaw)
  neck.setPosition(joints.collar)
  inverse.copy(mask.matrixWorld).invert().multiply(man.matrixWorld)
  neckSkin(face,neck.premultiply(inverse).multiply(chin))
 }
 pose(0)
 return {root,pose,joints}
}
