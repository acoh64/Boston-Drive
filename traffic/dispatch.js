import {homeStand,homeStart} from './homeStand.js'
import {detours,scenes} from './detours.js'
import {response} from './priority.js'
import {random} from '../roads.js'

const {abs}=Math
const chance=random(371021)
// A staged encounter uses the same rules, path planner and vehicles as
// ambient calls. It simply starts the clock as the player arrives.
export const incidents={
 ...scenes,
 baseball:homeStart,
 fire:[8,-647.7,602.2,-1.225,'Boylston Street'],
 ems:[7,-2386.5,-1287.8,-2.242,'Massachusetts Avenue'],
 police:[6,-1026.1,807.4,.353,'Massachusetts Avenue'],
 cambridge:[8,-1506,-512,.42,'Massachusetts Avenue'],
 somerville:[8,-2368.5,-4798.1,1.2,'Broadway']
}
export function eventOrigin(g,id){
 const r=incidents[id]
 return r&&g.nearest(r[1],r[2],s=>s.road.n===r[4]&&!s.bridge,true)
}

export function dispatch(g,parking,rand=chance){
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 const streets=detours(g,parking),day=homeStand(g)
 let unit=null,pending=null,delay=0,elapsed=0,last=0
 function reset(){
  streets.reset();day.reset()
  clear();pending=null
  delay=33+rand()*33;elapsed=0
 }
 function stage(event){
  if(event==='baseball'){day.stage();return}
  if(Object.hasOwn(scenes,event)){streets.stage(event);return}
  pending=event;delay=0;elapsed=0
 }
 function clear(){
  if(unit){unit.beacon=false;unit.red=unit.blue=unit.veer=0}
  unit=null
 }
 function score(c,dt){
  const p=g.player
  if(g.onFoot||g.aboard||g.over||!g.operating||c.rewarded||!p)return
  const q=c.run.project(p.x,p.z,c.d-19,c.d+63)
  if(!q||q.distance>7.811)return
  const ahead=q.d-c.d
  if(ahead>0&&ahead<56){
   if(abs(p.v)>3.114||q.distance<1.818)c.moving=true
   if(abs(p.v)<2.16&&q.distance>c.halfWidth+(p.halfWidth||.935)+.248)c.stood=(c.stood||0)+dt
  }
  if(c.moving&&c.stood>.35&&ahead< -c.halfLength&&q.distance>2.28){
   g.manners?.mark('yield',-8,16)
   c.rewarded=true
  }
 }
 function before(cars,x,z,dt,free){
  elapsed+=dt
  const busy=!free||g.under||g.over||g.transit?.riding||g.transit?.want
  if(unit&&(unit.detached||!cars.includes(unit)||busy))clear()
  day.before(cars,x,z,dt,free,unit||pending||streets.event)
  streets.before(cars,x,z,dt,busy,unit||pending||day.news)
  if(busy||streets.event||day.news)return
  if(unit){
   score(unit,dt)
   const t=elapsed*1.68%1
   const lit=reduced?.397:.066
   // Alternate two halves of the bar. Every emitter obeys reduced motion.
   unit.blue=reduced?2.361:t<.444?6.332:lit
   unit.red=reduced?2.361:t>.506&&t<.961?6.332:lit
   return
  }
  if(!pending&&!g.onFoot&&g.operating===false)return
  if((delay-=dt)>0)return
  const kind=incidents[pending]?.[0]||6+(last+(rand()<.52?1:2))%3
  const cue=!!pending
  const c=response(g,parking,cars,x,z,kind,rand,cue,eventOrigin(g,pending)?.s)
  if(!c){
   delay=cue?1.05:9.2
   if(cue&&elapsed>8)pending=null
   return
  }
  last=kind-6
  c.blue=4;c.red=0;c.tour=cue&&!reduced
  unit=c;pending=null
  delay=48+rand()*61
  cars.unshift(c)
 }
 function after(cars){
  if(unit&&!cars.includes(unit))clear()
 }
 reset()
 return {reset,stage,before,after,streets,day,
  closed:(x,z,r)=>streets.closed(x,z,r)||day.closed(x,z,r),
  offLimits:s=>s===streets.closure?.s||day.offLimits(s),get surge(){return day.surge},
  get unit(){return unit},
  get news(){return unit?'rescue':day.news?'baseball':streets.event?.type||null}}
}
