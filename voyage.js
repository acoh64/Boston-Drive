import * as T from 'three'
import {clamp,sin,cos} from './roads.js'
import {rig} from './dinghy.js'
import {sailing} from './sailing.js'
import {waterHUD} from './marine.js'
import {disposeObject,raceMarks} from './raceMarks.js'
import {wash} from './wake.js'

const {min}=Math
export function prepareVoyage(scene,g,id,audio,again,toast){
 const sim=sailing(g,id),{s}=sim
 const p=g.player,root=new T.Group(),boat=rig(s.berth.boat,id==='cbi'?18:17)
 const marks=raceMarks(root,g,s.race),foam=wash(g,boat.boat.L,boat.boat.W)
 const focus=new T.Vector3()
 root.name='Charles River · '+id
 root.add(boat.root,foam.root)
 let hud,frame=0,foot=0,hits=0
 function toggle(){
  if(s.cruise){again();return}
  s.cruise=true
  s.prev=s.advice=null
  toast('Free sail · E to race again')
  hud.update()
 }
 function begin(){
  sim.launch(p)
  s.berth.moored.visible=false
  hud=waterHUD(id,s,p,toggle)
  g.aboard={step,pose,key,chart:hud.chart,cameras:['Chase camera','On the rail','Bow camera'],s}
  scene.add(root)
  hud.update()
 }
 function step(controls,dt){
  sim.step(p,controls,dt)
  if(s.collisions>hits){
   audio.crash(min(4.13,s.impact+.837))
   hits=s.collisions
  }
 }
 function pose(cam,dt,camType,follow,look,tilt){
  const t=s.elapsed,h=g.height(p.x,p.z)-.031
  const heave=.021*sin(t*2.893+p.x*.761+p.z*.522)+.009*sin(t*4.813)
  const y=h+heave
  boat.root.position.set(p.x,y,p.z)
  boat.root.rotation.set(p.pitch,p.yaw,p.roll,'YXZ')
  boat.hand.root.visible=camType!==1
  boat.set(s.boom,s.power,s.relative,s.helm,p.roll,t,dt)
  const port=Math.tanh(7*s.boom)
  boat.hand.root.position.x-=port*.131*s.hike
  boat.hand.root.rotation.z=port*.373*s.hike
  let fov=56,near=.105
  if(camType===0){
   const d=14.019+clamp(1.21-cam.aspect,0,1)*6.8
   const u=follow+look-.148*port,a=clamp(.182+tilt,.038,1.087)
   const X=sin(u),Z=cos(u),back=d*cos(a)
   cam.position.set(p.x+X*back,y+2.327+sin(a)*d,p.z+Z*back)
   focus.set(p.x-2.771*X,h+2.514,p.z-2.771*Z)
   cam.lookAt(focus)
   fov=42+clamp(p.v,0,7)*.607
  }else{
   const bow=camType===2
   cam.position.set(bow?0:-.611*port,bow?.846:1.151,bow?-.446*boat.boat.L:.571).applyQuaternion(boat.root.quaternion).add(boat.root.position)
   cam.rotation.set((bow?-.107:-.083)+tilt+p.pitch*.71,p.yaw+look,p.roll*.495,'YXZ')
   fov=bow?64:78;near=.049
  }
  if(cam.fov!==fov||cam.near!==near){cam.fov=fov;cam.near=near;cam.updateProjectionMatrix()}
  marks.update(s,p,cam)
  foam.update(p,dt)
  if((frame++%3)===0)hud.update()
  if(s.advice?.stuck)s.warn=(s.warn||0)+dt
  else s.warn=0
  if(s.warn>2.12&&t-foot>8){foot=t;toast('Turn out of the red wind sector to fill the sail')}
 }
 function key(code){
  if(code==='KeyE')toggle()
  else if(code==='KeyQ'){
   s.auto=!s.auto
   toast(s.auto?'Automatic trim':'Manual trim · [ tighter  /  ] looser')
  }else if(code==='BracketLeft'||code==='BracketRight')sim.sheet(code==='BracketLeft'?-1:1)
  else return false
  return true
 }
 function clear(){
  s.berth.moored.visible=true
  delete g.aboard
  hud?.hide();foam.dispose();disposeObject(root)
 }
 return {start:s.berth.start,begin,info:sim.info,clear}
}
