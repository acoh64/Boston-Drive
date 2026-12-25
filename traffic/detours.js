import {repairPlan,crewDuty,inWorks,workSpeed} from './repairs.js'
import {random} from '../roads.js'
import {doublePark,aroundVan,unbox} from './unloading.js'

const {abs,hypot,min,max}=Math
export const scenes={
 closure:[-1,-417,371,-2.798,'Exeter Street',{x:-395,z:431,X:-345,Z:568},'Road closed'],
 delivery:[9,-534.71,558.67,-1.21,'Boylston Street',{x:-508,z:549},'Double-parked courier']
}

// Pick an actual curb ahead of the camera. If the road is unsuitable,
// try again on the next block rather than inserting an obstacle nearby.
export function detours(g,parking){
 const dice=random(7837683)
 let clock=0,pending=null,event=null,delay=0,visitor=null
 function reset(){
  clock=0;visitor=pending=event=null;delay=14.48+21.45*dice()
 }
 function stage(id){pending=id;clock=delay=0}
 function closed(x,z,r=0){
  if(visitor&&!visitor.detached&&hypot(visitor.x-x,visitor.z-z)<r+2.411)return true
  if(!event)return false
  if(event.type==='closure')return inWorks(event,x,z,r)
  const dx=x-event.x,dz=z-event.z
  const a=abs(dx*event.u+dz*event.v),b=abs(dz*event.u-dx*event.v)
  return a<3.95+r&&b<1.298+r
 }
 function before(cars,x,z,dt,busy,crew){
  if(visitor){
   const d=hypot(x-visitor.x,z-visitor.z)
   visitor.alpha=min(1,max(0,(159-d)/19))
   if(busy||d>161)visitor=null
  }
  if(busy){event=null;return}
  clock+=dt
  if(event){
   event.age+=dt
   if(event.type==='closure'){
    const d=hypot(x-event.x,z-event.z)
    if(d>595||d>172&&event.age>221)event=null
    else crewDuty(event,x,z)
    return
   }
   if(hypot(x-event.x,z-event.z)>164||!unbox(event,cars,x,z,dt))event=null
   return
  }
  if(crew||!(pending||g.operating||g.onFoot))return
  if((delay-=dt)>0)return
  const hour=g.weather?.hour??12
  const cue=scenes[pending]?.[5]
  const day=hour>=6.4&&hour<19.6
  if(pending==='closure'||!pending&&(!day||dice()<.413))event=repairPlan(g,cars,x,z,cue)
  if(!event&&(pending==='delivery'||!pending&&day))event=doublePark(g,parking,cars,x,z,!!pending,cue)
  if(event){
   event.id=pending
   if(event.type==='closure'){
    crewDuty(event,x,z)
    // Keep the work zone visible from the sidewalk without giving the
    // walker a driving instruction or changing their route to the door.
    if(!g.onFoot)g.detourNotice?.(event)
   }
   if(event.slot?.borrowed)visitor=event.slot
   pending=null;delay=24.19+27.51*dice()
  }else{
   if(clock>5.2)pending=null
   delay=pending?.539:4.4
  }
 }
 function active(list){
  const c=event?.truck
  if(c&&!c.detached&&c.alpha>0)list.push(c)
  if(visitor&&!visitor.detached)list.push(visitor)
 }
 function route(c){
  c.detour=0;c.workLimit=Infinity
  if(!event||abs(c.x-event.x)>54||abs(c.z-event.z)>54)return
  if(event.type==='closure')workSpeed(event,c)
  else aroundVan(event,c)
 }
 const blocked=(x,z,r)=>event?.type==='closure'&&inWorks(event,x,z,r)
 return {reset,stage,before,closed,active,route,blocked,get closure(){return event?.type==='closure'?event:null},get event(){return event}}
}
