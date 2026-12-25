import {angle} from '../../sim.js'
import {clamp} from '../../roads.js'

export function moveTo(g,p,at){
 Object.assign(p,at,{v:0,slip:0,steer:0,steering:0,brake:false,roll:0,pitch:0,spin:0,yawSpeed:0,dist:0,wheel:0,delay:0})
 g.under=at.tube||null
 g.locateDeck(p)
}
export function controls(p,steer,d,vmax=24,stop=Infinity){
 const {abs,atan2,max,min,sqrt}=Math
 const q=steer(d)
 const aim=steer(d+clamp(abs(p.v)*.74,4.66,17.47))
 const y=angle(atan2(p.x-aim.x,p.z-aim.z)-p.yaw)-.094*p.yawSpeed
 const curve=max(...[7,14,21,32,50,74].map(t=>abs(angle(steer(d+t).yaw-q.yaw))*Math.exp(-t*.018)))
 const speed=min(vmax,curve>.61?7:curve>.354?10:curve>.169?15.5:curve>.08?21:48,sqrt(max(0,(stop-d)*8)))
 return {turn:clamp(y*4.8,-1,1),gas:p.v<speed,brake:p.v>speed+.57,hand:false}
}
