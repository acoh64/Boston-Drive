import {mph,segment} from '../rapid/service.js'
import {shift} from '../rapid/shift.js'
import {northJoin,sameBore} from './central.js'
import {trainPose,lineSpeed,islandPlatform} from './service.js'

// The last passenger clears the step at 8.51 s. Keep the doors open
// through the whole exchange before enabling the departure button.
export const boardingSeconds=9.2

function itinerary(path,id,dir){
 const stops=path.service.stops(dir)
 const start=stops.findIndex(s=>s[0]===id)
 if(start<0)return []
 return stops.slice(start,start+4).map(([id,name,d])=>({
  id,name,d,side(direction){
   const {route,dir}=path.section(d,direction)
   return islandPlatform(route,id,dir)?-1:1
  }
 }))
}

// Reserve the active track instead of letting a scheduled car run into
// a player who is waiting at a signal. Opposing traffic runs normally
// except at the two single-track turnbacks past Lechmere.
function reserved(path,dir,t){
 if(t.path===path&&t.route.north&&t.d>t.route.terminal-182)return true
 if(t.direction!==dir)return false
 if(t.distance<northJoin)return t.path===path
 return sameBore(t.path,path,t.distance)
}

export function greenShift(rail,platform,keys){
 const {id,route}=platform
 const path=rail.paths.find(p=>p.line===route.line)
 let dir=route.north?-platform.dir:platform.dir
 let stops=itinerary(path,id,dir)
 if(stops.length===1){
  dir=-dir
  stops=itinerary(path,id,dir)
 }
 if(stops.length<2)return
 const origin=stops[0],number='operator-'+path.line
 // The shared braking envelope anticipates curves and speed restrictions
 // where a street reservation meets the subway.
 const line={
  key:'green-'+path.line.toLowerCase(),name:'Green Line '+path.line,
  sample:path.sample,level:path.level,zone:d=>lineSpeed(path,d)*mph,
  destination:s=>s>0?path.out:path.in
 }
 const rows=stops.map((stop,i)=>{
  const run=stops[i+1]?segment(line,stop,stops[i+1]):null
  // The first timetable sample starts at rest. The safe *departure*
  // speed must still allow traction on a grade, even inches into a run.
  if(run)run.points[0].safe=run.points[1].safe
  return {stop,i,d:stop.d,run}
 })
 const table={rows,byId:new Map(rows.map(r=>[r.stop.id,r]))}
 const game=shift({schedule:()=>table},line,origin,dir,3,boardingSeconds)
 function dispatch(dt,trains,clock){
  game.step(keys,dt)
  const f=game.frame(),{phase,timer}=game.state
  const t=trainPose(path,{
   distance:f.d,direction:dir,speed:f.speed,opening:f.opening,
   stop:f.at?.id,station:f.at?.name,age:phase==='boarding'?timer:boardingSeconds+timer,
   manual:true,closing:phase==='closing'
  },0,clock)
  // Use the low-floor cab for every assignment. The high-floor car,
  // when present, travels at the rear for the entire shift.
  if(t.seven===1)t.seven=-1
  t.number=number
  game.train=t
  let count=0
  for(const other of trains)if(!reserved(path,dir,other))trains[count++]=other
  trains.length=count
  trains.push(t)
  return t
 }
 game.dispatch=dispatch
 return {game,path:line,origin,dir,number,side:route.north?-dir:dir}
}
