import {fraction} from '../common.js'

const {PI,cos,hypot,min,max,tan,atan}=Math
const rad=PI/180
const ease=x=>x*x*(3-2*x)

// Corrections are fractions of frame height, positive to the right and
// down. Pointer, keyboard, zoom and near-vertical sights all use the same
// units. A camera swivel never moves the car or changes its heading.
export function raiseGlass(i,rand,held={}){
 return {
  i,u:(rand()<.5?-1:1)*(.154+.06*rand()),v:(rand()<.5?-1:1)*(.093+.04*i+.03*rand()),
  age:0,zoom:0,lock:0,focused:false,wrong:0,accepted:0,
  waitTurn:held.turn||0,waitBrake:!!held.brake,waitGas:!!held.gas
 }
}
export function pan(lens,dx,dy){
 if(!lens||lens.lock||lens.zoom<.86)return
 const u=lens.u+dx,v=lens.v+dy
 const f=.288/max(.288,hypot(u,v))
 lens.u=f*u;lens.v=f*v
}
export function aimGlass(lens,dt,keys={},quiet=false){
 lens.age+=dt
 lens.zoom=quiet?1:ease(fraction(lens.age/.96))
 if(!keys.turn||lens.waitTurn!==keys.turn)lens.waitTurn=0
 if(!keys.brake)lens.waitBrake=false
 if(!keys.gas)lens.waitGas=false
 if(lens.zoom<.86||lens.focused)return
 const r=hypot(lens.u,lens.v)
 if(lens.lock||r<.058){
  lens.lock=fraction(lens.lock+dt/.24)
  lens.u*=Math.exp(-dt*19);lens.v*=Math.exp(-dt*19)
  if(lens.lock===1){
   lens.focused=true;lens.u=lens.v=0
   return true
  }
  return
 }
 const x=lens.waitTurn?0:keys.turn||0
 const y=+(!!keys.gas&&!lens.waitGas)-+(!!keys.brake&&!lens.waitBrake)
 const speed=dt*min(.466,.151+1.14*r)/max(1,hypot(x,y))
 pan(lens,x*speed,y*speed)
}
export function glassCamera(cam,q,lens){
 const {i,lock,zoom,u,v}=lens
 const {eye}=q
 const wide=[51,31,51][i],tight=[8.44,8.84,6.69][i]-.95*ease(lock)
 const aspect=max(.34,cam.aspect||1)
 const ratio=min(1,aspect*.92/.8)
 const scale=2*tan(.5*rad*tight)
 const fov=wide*(1-zoom)+tight*zoom
 const yaw=eye.yaw+atan(u*scale/cos(eye.pitch))*zoom
 const pitch=([.317,.169,.393][i])*(1-zoom)+(eye.pitch+atan(v*scale))*zoom
 cam.position.set(eye.x,eye.y,eye.z)
 cam.rotation.set(pitch,yaw,0,'YXZ')
 cam.fov=2*atan(tan(.5*rad*fov)/ratio)/rad
 // Clip the brass eyepiece and reserve depth precision for the fine
 // mullions, rigging and shutters in the long lens.
 cam.near=5.28
 cam.updateProjectionMatrix()
}
