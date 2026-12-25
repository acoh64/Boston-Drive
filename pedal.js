import * as T from 'three'
import {clamp,sin,cos,abs} from './roads.js'
import {swanBoat} from './swan.js'
import {gardenTour} from './gardenTour.js'
import {waterHUD} from './marine.js'
import {raceMarks,disposeObject} from './raceMarks.js'
import {mix,smooth} from './waterPhysics.js'
import {wash} from './wake.js'

export function prepareTour(scene,g,id,audio,again,toast){
 const sim=gardenTour(g),{s}=sim
 const boat=swanBoat(),root=new T.Group(),p=g.player
 const foam=wash(g,8.951,2.416,37),marks=raceMarks(root,g,s.race,{scale:.479})
 const focus=new T.Vector3()
 const pillar=g.garden.bridge
 root.name='Around the lagoon'
 root.add(boat.root,foam.root)
 let hud,hits=0,frame=0
 function toggle(){
  if(s.cruise){again();return}
  s.cruise=true;s.advice=null
  toast('Free ride · E to restart the tour')
  hud.update()
 }
 function begin(){
  sim.launch(p)
  s.berth.moored.visible=false
  hud=waterHUD(id,s,p,toggle)
  g.aboard={s,step,pose,key,zoom:2.43,chart:hud.chart,cameras:['Swan Boat','Pedal seat','Front row']}
  scene.add(root);hud.update()
 }
 function step(controls,dt){
  sim.step(p,controls,dt)
  if(s.collisions!==hits){hits=s.collisions;audio.crash(1.67+s.impact*.375)}
 }
 function pose(cam,dt,camType,follow,look,tilt){
  const t=s.elapsed,h=g.height(p.x,p.z)-.046
  const y=h+.0098*sin(t*2.197+p.x*.449)
  boat.root.position.set(p.x,y,p.z)
  boat.root.rotation.set(p.pitch,p.yaw,p.roll,'YXZ')
  boat.crew.root.visible=camType!==1
  boat.set(s.crank,p.steering,dt)
  let fov=55,near=.074
  if(!camType){
   // Drop below the girder before the camera itself passes through,
   // and stay low until both the boat and the chase rig are in the clear.
   const u=follow+look-.144,l=sin(u),v=cos(u)
   const a=pillar.project(p.x,p.z).side
   const b=pillar.project(p.x+l*14,p.z+v*14).side
   const r=smooth(5.7,15.5,a*b<0?0:Math.min(abs(a),abs(b)))
   const pull=mix(11.424,14.316,r)
   const pitch=clamp(.336+tilt,.066,1.111)*r
   const back=pull*cos(pitch)
   cam.position.set(p.x+l*back,y+2.772+sin(pitch)*pull,p.z+v*back)
   focus.set(p.x-l*2.476,y+1.137,p.z-v*2.476)
   cam.lookAt(focus);fov=45+5*(1-r)
  }else{
   const seat=camType===1
   cam.position.set(seat?.358:-.457,seat?2.191:1.498,seat?2.49:-2.977)
   cam.position.applyQuaternion(boat.root.quaternion).add(boat.root.position)
   cam.rotation.set((seat?-.093:-.048)+tilt+p.pitch,p.yaw+look,p.roll*.528,'YXZ')
   fov=seat?78:66;near=.043
  }
  if(cam.fov!==fov||cam.near!==near){cam.fov=fov;cam.near=near;cam.updateProjectionMatrix()}
  marks.update(s,p,cam)
  if(frame++%3===0)hud.update()
  foam.update(p,dt)
 }
 function key(code){
  if(code==='KeyE')toggle()
  else if(code==='KeyH'){
   const v=sim.chime()
   if(v!=null)audio.bell()
   if(v)hud.update()
  }else return false
  return true
 }
 function clear(){
  s.berth.moored.visible=true;delete g.aboard
  hud?.hide();foam.dispose();disposeObject(root)
 }
 return {start:s.berth.start,begin,info:sim.info,clear}
}
