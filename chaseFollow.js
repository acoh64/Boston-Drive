import {angle} from './sim.js'

const response=8.7,frame=1/60
// Seconds the original 60 Hz follow filter trails a constant-rate turn.
const lag=frame/Math.expm1(response*frame)

export function chaseFollow(follow,yaw,dt,priorYaw=yaw){
 const approach=1-Math.exp(-dt*response)
 const next=follow+angle(yaw-follow)*approach
 if(dt<=frame||priorYaw===yaw)return next
 // A long frame turns progressively. Preserve the 60 Hz lag instead of
 // pulling the camera toward the final heading for the entire frame.
 const turn=angle(yaw-priorYaw)
 if(Math.abs(turn)>=.4)return next // A warp or reset, not a steering input.
 return next+turn*(1-approach-approach*lag/dt)
}
