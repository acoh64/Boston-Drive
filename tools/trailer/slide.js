// The plaza has a dedicated game renderer. Stage only the slide take, after
// simulation and before the camera is drawn, leaving gameplay untouched.
import {shutter} from './slide/shutter.js'
import {contacts,leaves} from './slide/apron.js'
import {PointLight,MathUtils,Quaternion,Vector3} from 'three'
import {performanceFor,descent,tip} from './slide/performance.js'

function stage(scene,root,vertical){
 const act=performanceFor(root),head=root.getObjectByName('Head')
 const shadows=contacts(scene,root),gust=leaves(scene,act)
 const rim=new PointLight(0xffc889,11,6),fill=new PointLight(0xc4ecff,5,5)
 scene.add(rim,fill)
 return (time,camera)=>{
  const t=time-descent.launch
  const {com,face,hit}=act.pose(t)
  const {right,forward}=tip
  rim.position.copy(com).addScaledVector(right,-1.45).addScaledVector(forward,-.9)
  rim.position.y+=1.9
  fill.position.copy(com).addScaledVector(right,1.4).addScaledVector(forward,1.1)
  fill.position.y+=1.6
  shadows(t);gust(t)
  const phase=MathUtils.smoothstep(t,-.84,.19),approach=MathUtils.smootherstep(t,vertical?1.19:.81,vertical?2.22:2.34)
  const drop=MathUtils.smoothstep(t,.12,.64)
  const target=com.clone().lerp(face,.12+(vertical?.81:.62)*approach)
  const lag=MathUtils.smoothstep(t,-.72,.33)
  // In portrait give the flailing shoes enough lead room through both
  // heel strikes, then move straight in to the stunned expression.
  target.addScaledVector(forward,vertical?
   (.145+.067*drop)*(1-approach):(.84-.97*lag)*(1-drop))
  const since=Math.max(0,t-hit)
  const tap=Math.sin(since*39)*Math.exp(-12*since)
  target.y+=.02+.076*drop-.079*approach+.048*tap
  camera.position.copy(com)
    .addScaledVector(right,3.75-1.12*phase-(vertical?1.39:1.32)*approach)
    .addScaledVector(forward,4.3-2.66*phase-.86*drop-.61*approach)
  camera.position.y+=.32+.345*phase+.22*drop-.32*approach
  camera.up.set(0,1,0)
  camera.lookAt(target)
  camera.rotateZ(.026*tap)
  if(t>1.84){
   // The last beat is a glance at the audience after he blinks.
   const from=new Vector3(0,0,-1).transformDirection(head.matrixWorld)
   const to=camera.position.clone().sub(face).normalize()
   const turn=new Quaternion().setFromUnitVectors(from,to)
   const parent=head.parent.getWorldQuaternion(new Quaternion())
   turn.multiply(parent).premultiply(parent.clone().invert())
   head.quaternion.slerp(turn.multiply(head.quaternion),MathUtils.smoothstep(t,1.84,2.095)*.91)
  }
  camera.fov=(vertical?56:31.5)+2*phase+(vertical?11:3)*drop-(vertical?7:4)*approach
  camera.updateProjectionMatrix()
 }
}

export function slideUnit(renderer,vertical){
 const render=renderer.render,exposure=shutter(renderer,render)
 let perform,time
 renderer.render=function(scene,camera){
  const root=scene.children.find(m=>m.name==='Slide rider')
  if(!root)return render.call(this,scene,camera)
  if(time===undefined)return
  perform??=stage(scene,root,vertical)
  exposure.expose(time,at=>{
   perform(at,camera)
   renderer.shadowMap.needsUpdate=true
   render.call(this,scene,camera)
  })
 }
 return {
  frame(i,show){time=show?(i-33)/30:undefined},
  restore(){renderer.render=render;exposure.dispose()}
 }
}
