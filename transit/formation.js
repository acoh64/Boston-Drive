// Car lengths and reference points are common to exterior geometry,
// gangways and the passenger camera. The train origin is the coupler.
export const nose=8.536,mid=5.483,total=2*nose+mid
export const unit=(total+.182)*.5
export const sevenHalf=5.638,sevenSpan=11.174,sevenDoor=-3.629
export const passengerUnit=t=>t.seven===1?-1:1
// The operator uses a real seat on the leading Type 8. Angles 2 and
// above hide the low-floor exterior so the interior can replace it.
export const cabAngle=4
export const operatorEye={x:2.824,y:2.273,z:-.359}
export const operatorOffset=unit+(mid+nose)*.5+operatorEye.x
export function carriagePose(t,end){
 const at=t.distance+(passengerUnit(t)*unit+end*(mid+nose)*.5)*t.direction
 return t.path.pose(at,t.direction,end?nose:mid)
}
const {sin,cos,atan2}=Math
export function operatorView(v,t){
 const p=carriagePose(t,1),{x,y,z}=operatorEye
 const a=x*cos(p.pitch)-y*sin(p.pitch)
 Object.assign(v,{x:p.x+a*cos(p.angle)-z*sin(p.angle),z:p.z+a*sin(p.angle)+z*cos(p.angle),
  altitude:p.y+x*sin(p.pitch)+y*cos(p.pitch),yaw:atan2(-cos(p.angle),-sin(p.angle)),
  pitch:p.pitch-.173,fov:66})
}
export function insideView(v,t,side){
 const r=carriagePose(t,-1)
 const angle=r.angle
 const window=v.rail.angle===3
 const x=window?-.318:-.747,z=window?.513*side:.06
 const y=window?2.164:2.247
 const tx=x*cos(r.pitch)-y*sin(r.pitch)
 const yaw=atan2(-cos(angle),-sin(angle))-(window?side*1.291:0)
 Object.assign(v,{
  x:r.x+tx*cos(angle)-z*sin(angle),z:r.z+tx*sin(angle)+z*cos(angle),
  altitude:r.y+x*sin(r.pitch)+y*cos(r.pitch),yaw,
  pitch:window?.027:r.pitch-.107,fov:window?81:76
 })
}
