import {random} from '../../roads.js'
import {paving} from '../../streets/asphalt.js'
import {street,target,offset,reverse,forward,side} from '../common.js'

// These are game dispatches, not real pickup bays. The legs use the
// directed street graph. The two Hanover stands face opposite directions.
const rows=[
 {label:'Hanover at Fleet',from:[1642,-903,'Cross Street',1.1],to:[1754,-1173,'Hanover Street'],
  count:2,pitch:18,length:10.5,width:3.48,route:'Right on Hanover',accent:'wine'},
 {label:'Lower Hanover',from:[1559,-1036,'Salem Street',0],to:[1647.43,-1033.31,'Hanover Street',true],
  count:3,pitch:15,length:9.4,width:3.27,route:'Prince to Hanover',accent:'pine'},
 {label:'Battery Wharf',from:[1828,-1171,'Fleet Street',0],to:[1987.54,-1425.44,'Battery Wharf'],
  count:4,pitch:13,length:8.7,width:3.12,route:'Left at the waterfront',accent:'navy'}
]
function curb(g,row){
 const [x,z,name,back]=row.to
 const h=street(g,x,z,name),along=back?reverse(h):h
 const at=d=>{
  const curb=paving(h.s,h.t+(back?-d:d))
  return offset(along,back?-curb.l:curb.r,d)
 }
 const a=at(-1),b=at(1)
 const yaw=Math.atan2(a.x-b.x,a.z-b.z)
 // Use one continuous curb datum. This keeps the final row parallel
 // with the graded hotel drive, even across lane/profile transitions.
 const c={...at(0),yaw}
 const center=offset(c,-row.width/2-.1)
 const bays=Array.from({length:row.count},(_,i)=>{
  const d=(i-(row.count-1)/2)*row.pitch
  const wait=offset(c,1.48,d+.53)
  const stand=offset(c,1.13,d+2.39)
  return {...offset(center,0,d),i,wait,stand,d}
 })
 return {center,bays,target:target(h,row.label)}
}
export function runs(g,seed){
 const pick=random(seed)
 return rows.map((row,i)=>{
  const [x,z,name,dx]=row.from
  const start=offset(street(g,x,z,name),dx)
  const {center,bays,target}=curb(g,row)
  const winner=Math.floor(pick()*bays.length)
  const base=Math.floor(pick()*88)+10
  const first=Math.floor(pick()*10)
  for(const bay of bays){
   // First the hundreds change, then the tens, and finally the last
   // digit. The player can always tell the claims apart without color.
   const j=bay.i
   const code=i===0?base+100+j*200:i===1?300+((base+3*j)%10)*10+first:
    10*base+(first+3*j)%10
   bay.code=String(code)
  }
  return {...row,start,target,center,bays,winner,guest:bays[winner]}
 })
}

// Project both half-axes of the car onto the sides of the parking bay.
// The available clearance shrinks as the SUV swings out from the curb.
export function position(p,run){
 const across=side(p,run.center),d=forward(p,run.center)
 const i=Math.round(d/run.pitch+(run.bays.length-1)/2),q=run.bays[i]
 const theta=run.center.yaw-p.yaw,a=Math.abs(Math.sin(theta)),b=Math.cos(theta)
 const lead=Math.abs(q?d-q.d:Infinity)
 const length=p.halfLength||2.31,width=p.halfWidth||.935
 const excessX=Math.abs(across)+Math.abs(b)*width+a*length-run.width/2
 const excessZ=lead+Math.abs(b)*length+a*width-run.length/2
 const aligned=b>.933
 const inside=aligned&&excessX<.22&&excessZ<.22
 return {across,d,i:q?i:-1,q,lead,aligned,theta,inside,excessX,excessZ}
}
