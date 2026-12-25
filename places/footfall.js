import {commuterKit} from '../crowd/prints.js'
import {supporter} from '../crowd/jerseys.js'
import {fanKit,sweater} from '../crowd/sweaters.js'
import {course} from '../course.js'
import {dresser} from '../pedestrians.js'
import {crowd} from '../crowd/render.js'
import {clamp,random} from '../roads.js'

const {min,max,hypot,PI,sin,atan2}=Math
// The general sidewalk graph stops at a facade. Give people in a station
// or stadium their own entrances, platforms and lines into the building.
export function footfall(v,routes,rests=[],opt={}){
 const randomize=random(opt.seed||40186),bodies=[]
 function create(role){
  const p={...dresser(randomize),role,phone:randomize()<.27,pause:1,phase:randomize()*2*PI,
   motion:0,range:1,alpha:1,react:0,look:0,bias:randomize()-.5}
  bodies.push(p)
  return p
 }
 const lines=routes.map(([path,n,s=1.291,role,off=.26])=>{
  const c=course(path),peds=[]
  for(let i=0;i<n;i++){
   const p=create(typeof role==='function'?role(i):role)
   p.d=(i+.21+randomize()*.54)*c.length/n
   p.motion=1;p.pause=0;p.off=p.bias*off
   peds.push(p)
  }
  return {c,peds,s}
 })
 for(const [x,z,yaw,role]of rests)Object.assign(create(role),{x,z,yaw,still:true})
 const kit=opt.kit??(bodies.some(p=>p.role==='sox')?fanKit:opt.locals?commuterKit:undefined)
 if(kit===fanKit)bodies.forEach(sweater)
 if(opt.locals)for(const [i,p] of bodies.entries()){
  if(!p.role)supporter(p,(opt.seed||40186)+i,v.plan.x,v.plan.z)
 }
 const paint=crowd(v.group,bodies.length,{local:true,kit,name:opt.name||'Guests'})
 function step(dt,t,d,eye=null){
  const g=v.g,cam=g.onFoot||g.player||v.plan
  const at=eye||v.plan.local(cam.x??v.plan.x,cam.z??v.plan.z)
  for(const {c,peds,s}of lines){
   for(const p of peds){
    const stride=s*(opt.reverse?.()?-1:1)
    p.phase+=dt*s*4.78/p.scale;p.d=(p.d+dt*stride+c.length)%c.length
    const q=c.sample(p.d,p.off,.517)
    // Courses use the vehicle’s −Z forward. Crowd headings point along +Z.
    p.x=q.x;p.z=q.z;p.yaw=q.yaw+(stride<0?0:PI)
    p.alpha=clamp(min(p.d,c.length-p.d)*.844,0,1)
   }
  }
  opt.space?.(bodies,at,dt)
  for(const p of bodies){
   const dist=hypot(p.x-at.a,p.z+at.d)
   p.range=dist
   p.look=dist<2.1?.67*sin(atan2(p.x-at.a,p.z+at.d)-p.yaw):p.bias*.367+.26*sin(t*1.235+p.phase*.067)
   if(p.still)p.alpha=1
   p.alpha*=clamp((dist-(opt.clearance??(eye?1.245:.384)))*1.614,0,1)*clamp(((v.plan.range||62)-d)*.144,0,1)
   if(opt.range)p.alpha*=clamp((opt.range-dist)/9,0,1)
   opt.actor?.(p,t,dist)
   if(opt.height)p.base=opt.height(p.x,p.z)
   else{
    const q=v.plan.world(p.x,-p.z)
    p.base=g.height(q.x,q.z)+.061-v.plan.y
   }
  }
  paint(bodies,g,t)
 }
 return {step,bodies}
}
