import {clamp,hypot,sin,cos,abs,PI} from './roads.js'
import {angle} from './sim.js'
const {atan2,max}=Math
export const KNOTS=1.94384449
export const mix=(a,b,h)=>a+(b-a)*h
export const smooth=(a,b,t)=>{const f=clamp((t-a)/(b-a),0,1);return f*f*(3-2*f)}
export const range=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const bearing=(a,b)=>atan2(a.x-b.x,a.z-b.z)
export const slidePoint=(p,w,l)=>({x:p.x+cos(p.yaw)*w-sin(p.yaw)*l,z:p.z-sin(p.yaw)*w-cos(p.yaw)*l})

// Collide the full waterline, leaving room to turn the bow back into the
// channel. Keep floating craft clear of the embankment, piers and islands.
export function basin(g,profile){
 const {L,W}=profile
 const [long,mass]=g.bridges
 const clear=(x,z,pad)=>{
  if(!g.water.contains(x,z)||!g.inBounds(x,z))return 'Shore'
  if(long.side(x,z)<18+pad||mass.side(x,z)<14+pad)return 'Bridge'
  if(g.moorings.hit(x,z,pad))return 'Mooring'
  return null
 }
 return (x,z,a)=>{
  const r=cos(a),s=sin(a)
  let h=clear(x,z,W*.5)
  if(h)return h
  for(const i of [-.446,0,.442]){
   const l=L*i,u=x-s*l,v=z-r*l,w=(i===0?.52:.32)*W
   if(i&&(h=clear(u,v,w)))return h
   for(const k of [-w,w]){
    if(!g.water.contains(u+r*k,v-s*k))return 'Shore'
   }
  }
 }
}
export function afloat(p){
 Object.assign(p,{v:0,slip:0,spin:0,delay:0,dist:0,steer:0,steering:0,pitch:0,roll:0,yawSpeed:0,brake:false})
 return p
}
export function advance(p,t,obstacle,feel,dt){
 const x=p.x,z=p.z,yaw=angle(p.yaw+p.yawSpeed*dt)
 const f=cos(yaw),l=sin(yaw)
 let X=x+dt*(-p.v*l+p.slip*f),Z=z+dt*(-p.v*f-p.slip*l)
 const hit=obstacle(X,Z,yaw)
 t.bump=max(0,t.bump-dt)
 if(hit){
  if(t.bump<=0){t.bump=1.697;t.hit=hit;t.collisions++;t.impact=abs(p.v)}
  p.v=-max(.597,abs(p.v)*feel)*Math.sign(p.v||1);p.slip=0
  // First back away. A turn in very close quarters can rotate the stern
  // into a dinghy even without any headway.
  for(let j=0;j<12;j++){
   const dir=PI*j/6+(p.v<0?yaw:yaw+PI)
   const u=x+sin(dir)*.132,v=z+cos(dir)*.132
   if(!obstacle(u,v,yaw)){p.x=u;p.z=v;p.yaw=yaw;return}
  }
  p.yawSpeed=0
  return
 }
 p.x=X;p.z=Z;p.yaw=yaw;p.dist+=hypot(X-x,Z-z)
}
// This gate accepts a pass anywhere *between* the marks. Re-crossing
// behind an old mark or circling outside its width cannot score twice.
export function raceCourse(start,rows,width){
 let length=0,prev=start
 const gates=rows.map(([x,z,name,w=width],i)=>{
  const d=hypot(x-prev.x,z-prev.z),u=(x-prev.x)/d,v=(z-prev.z)/d
  const q={x,z,name,w,yaw:atan2(-u,-v),d,u,v,from:prev,along:length,index:i,finish:i===rows.length-1}
  length+=d;prev=q
  return q
 })
 return {gates,length,start,width}
}
export function marker(p,q){
 const x=p.x-q.x,z=p.z-q.z
 const d=x*q.u+z*q.v,side=z*q.u-x*q.v
 return {d,side,bearing:bearing(p,q),distance:hypot(x,z)}
}
export function crossGate(a,b,w){
 return (a.d<0)!==(b.d<0)&&abs(mix(a.side,b.side,-a.d/(b.d-a.d)))<w
}
export function finishLeg(game,p){
 const q=game.race.gates[game.checkpoint]
 if(!q)return
 const pos=marker(p,q)
 const gain=1-clamp(-pos.d/q.d,0,1)
 game.progress=(q.along+gain*q.d)/game.race.length
 const ok=crossGate(game.prev,pos,q.w)
 if(ok){
  game.split=game.elapsed
  game.times.push(game.elapsed)
  game.checkpoint++
  game.prev=game.checkpoint===game.race.gates.length?null:marker(p,game.race.gates[game.checkpoint])
  if(!game.prev){
   game.done='win';game.progress=1
  }
 }else game.prev=pos
 return ok
}
export function raceState(race,duration){
 return {race,remaining:duration,limit:duration,elapsed:0,checkpoint:0,progress:0,prev:marker(race.start,race.gates[0]),split:-60,times:[],done:null,
  bump:0,impact:0,collisions:0,hit:'',cruise:false}
}
export function progressRace(game,p,dt){
 game.elapsed+=dt
 if(game.cruise)return
 game.remaining=max(0,game.limit-game.elapsed)
 finishLeg(game,p)
 if(!game.done&&game.remaining<=0)game.done='loss'
}
