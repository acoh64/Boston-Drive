import * as T from 'three'
import {hub} from '../panels.js'
import {handMaterial} from './material.js'
import {gesture} from './gesture.js'
import {uniform} from './sleeve.js'
import {skin,palmPose,radius} from './grip.js'

// Sculpt once while cabin.bin loads. Yield between stages to keep
// steering responsive when the driver changes cameras on the move.
let sculpt,master,pending
function stage(){
 sculpt??=skin()
 const r=sculpt.next()
 if(r.done){
  master=r.value
  sculpt=null
 }
}
const pause=()=>globalThis.scheduler?.yield?.()||new Promise(r=>setTimeout(r,0))
async function warmup(){
 let start=performance.now()
 while(!master){
  stage()
  if(performance.now()-start>3){
   await pause()
   start=performance.now()
  }
 }
}
export function prepareHands(){
 return pending??=warmup()
}

export function drivingHands(group,controls,g){
 const frame=new T.Group()
 frame.name='Sully · steering'
 frame.position.copy(hub());frame.rotation.x=hub.tilt
 frame.scale.setScalar(.001)
 group.add(frame)
 const paint=handMaterial(controls)
 while(!master)stage()
 const preference=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
 let quiet=!!preference?.matches,motion=gesture(quiet)
 let time=0
 function hand(side){
  const pivot=new T.Group()
  pivot.name=side<0?'Left wrist':'Right wrist'
  pivot.scale.x=side
  frame.add(pivot)
  const {model:geo,bend}=palmPose(master,side)
  const palm=new T.Mesh(geo,paint)
  pivot.add(palm)
  palm.name='Hand'
  palm.position.x=radius
  const arm=uniform(side,pivot,paint,radius)
  let rotation=0,opened=0
  return function pose({angle,release},turn){
   if(Math.abs(rotation-angle)>.034||Math.abs(opened-release)>.14){
    state.stamp++
    rotation=angle
    opened=release
   }
   pivot.rotation.z=side*angle
   bend(release,arm(angle,release,time,g.weather?.hour),angle-side*turn)
   palm.position.set(radius+5*release,0,4*release)
  }
 }
 const left=hand(-1),right=hand(1)
 const state={enabled:true,step,stamp:0}
 function step(dt,active,over){
  const on=!!active&&state.enabled
  if(frame.visible!==on){
   // Sun-mask copies share transforms but aren't children of this group.
   frame.scale.setScalar(on?.001:0)
   frame.visible=on
   state.stamp++
   if(!on)motion.reset()
  }
  if(!on)return
  if(quiet!==!!preference?.matches){
   quiet=!quiet
   motion=gesture(quiet)
  }
  const turn=g.player.steer*13
  if(!quiet)time+=dt
  motion.step(turn,dt,over==='radio'||over==='blades'||over==='fan'||over==='next')
  left(motion.left,turn)
  right(motion.right,turn)
 }
 step(0,false)
 return state
}
