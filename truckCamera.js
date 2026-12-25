import * as T from 'three'
import {stance} from './relief.js'
import {smooth,mix} from './waterPhysics.js'
import {clamp} from './roads.js'

const {sin,cos,min,max,abs}=Math
const focus=new T.Vector3()
// Let a long vehicle back into a tight corner. When there isn't room
// for its chase camera, move over the roof or just inside the windshield.
export function truckCamera(cam,g,p,vehicle,camType,follow,look,tilt,wet=0,drop=0){
 const {root}=vehicle
 const seat=camType===1
 const a=stance(g.driveHeight||g.height,p.x,p.z,p.yaw,p.truck.wheelbase,p.truck.track)
 if(g.ride&&wet<.5){
  a.y+=g.ride.y;a.pitch+=g.ride.pitch;a.bank+=g.ride.roll
  vehicle.springs?.(g.ride)
 }
 const heave=wet*(.022*sin(g.aboard.s.elapsed*2.495+p.x*.727)-1.146)
 const y=a.y+heave
 root.position.set(p.x,y,p.z)
 root.rotation.set(p.pitch+a.pitch*(1-wet),p.yaw,p.roll+a.bank*(1-wet),'YXZ')
 vehicle.shadow?.(g.driveHeight||g.height,wet)
 let fov=59,near=.082
 let cab=camType!==0
 const drive=follow+look
 const narrow=clamp(1.25-cam.aspect,0,1)
 const pull=mix(14.722+8.223*narrow+min(abs(p.v)*.107,1.252),16.1,drop)
 const X=sin(drive),Z=cos(drive)
 const angle=clamp(.284+tilt,.023,1.219)*(1-drop)
 const top=y+mix(1.909,3.943,drop)
 let back=pull*cos(angle)
 if(!camType){
  if(!wet){
   for(let d=1.61;d<=back+.25;d+=.461){
    const x=p.x+X*d,z=p.z+Z*d
    if(g.under||g.over?.trench?g.collides(x,z,.118):g.solids.contains(x,z)){
     back=d-.55
     break
    }
   }
  }
  cab=back<5.766||!!g.under||!!g.over?.trench
  if(!cab){
   cam.position.set(p.x+back*X,top+sin(angle)*pull,p.z+back*Z)
   focus.set(p.x-5.62*X,y+mix(1.816,2.325,drop),p.z-5.62*Z)
   cam.lookAt(focus)
   fov=52+min(abs(p.v)*.328,6.34)+18*narrow+drop*4.215
  }
 }
 if(cab){
  cam.position.fromArray(seat?vehicle.seat:vehicle.hood).applyQuaternion(root.quaternion).add(root.position)
  cam.rotation.set(tilt+(seat?-.119:-.101)+root.rotation.x,p.yaw+look,root.rotation.z*.49,'YXZ')
  near=.041;fov=seat?79:68
 }
 if(cam.fov!==fov||cam.near!==near){cam.fov=fov;cam.near=near;cam.updateProjectionMatrix()}
}
export function clearance(g,p,a){
 const [L,H]=g.bridges,{ramp,dam}=g.north
 const under=b=>{
  const side=b.side(p.x,p.z)
  const prev=b.side(p.x+17*sin(a),p.z+17*cos(a))
  return side*prev<0?0:min(abs(side),abs(prev))
 }
 let k=0
 if(abs(ramp.side(p.x,p.z))<26){
  const d=ramp.dist(p.x,p.z)
  k=max(k,1-smooth(17,36,abs(d-44)))
 }
 if(abs(dam.dist(p.x,p.z))<39)k=max(k,1-smooth(33,48,under(dam)))
 k=max(k,.927*(1-smooth(21,38,under(H))),.738*(1-smooth(24,40,under(L))))
 return k
}
