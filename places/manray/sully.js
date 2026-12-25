import * as T from 'three'
import {townie} from '../../townie.js'
import {staticTexture} from '../../staticBuffers.js'
const {sin,cos,PI,max}=Math

// The walking controller hides its driver for close-ups. Instantiate
// the same Boston 04 skinned character here only if a dance begins.
// Reuse planted foot IK, with free hands instead of coffee and the mic.
export function floorGuest(group,light){
 const driver=townie(T)
 const body=driver.root.getObjectByName('Spine')
 const head=driver.root.getObjectByName('Head')
 const mic=driver.root.getObjectByName('Karaoke mic')
 const voice=driver.root.getObjectByName('Voice')
 const actor=driver.root.getObjectByName('Boston • Driver')
 const mat=actor.material
 staticTexture(mat.map)
 actor.receiveShadow=false
 mat.customProgramCacheKey=()=> 'ManRay · dance guest'
 mat.onBeforeCompile=s=>{
  s.uniforms.mrKey=light.aLight
  s.uniforms.mrFill=light.bLight
  s.fragmentShader='uniform vec3 mrKey,mrFill;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 stageLight=mix(mrKey,mrFill,.5+.5*normal.x);
   float mrEdge=1.-abs(normal.z);
   outgoingLight=diffuseColor.rgb*(vec3(.33,.29,.42)+.39*stageLight+.16*normal.y)
    +stageLight*.21*mrEdge*mrEdge;
   #include <opaque_fragment>
  `)
 }
 const arms=[-1,1].map(s=>({s,
  shoulder:driver.root.getObjectByName('Shoulder '+s),
  elbow:driver.root.getObjectByName('Elbow '+s),
  palm:driver.root.getObjectByName('Palm '+s)}))
 const pose={yaw:0,side:0,jump:0}
 function step(dt,beat){
  driver.animate(dt,0,true,beat)
  mic.scale.setScalar(0);voice.scale.y=.29
  const {side,jump,yaw}=pose,t=beat*PI
  driver.root.position.set(.273*side,.068*jump,-14.4)
  driver.root.rotation.y=PI+yaw
  head.rotation.z=.113*side+.044*sin(t*2)
  body.rotation.z+=.22*side
  for(const {s,shoulder,elbow,palm} of arms){
   const reach=max(0,-side*s)
   shoulder.rotation.set(.136+.196*s*cos(t),.082*s,s*(.41+.161*sin(t)+reach*1.16+.64*jump))
   elbow.rotation.set(.916+.261*sin(t+s)-.76*reach,0,s*.11)
   palm.rotation.set(.093*sin(t),0,s*.063)
  }
 }
 group.add(driver.root)
 return {pose,step,show(on){driver.root.visible=on}}
}
