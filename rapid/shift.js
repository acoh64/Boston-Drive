import {clamp} from '../roads.js'
import {mph,doors,stopMark} from './service.js'
const {abs,min,max,round,sqrt,sin,atan,ceil}=Math
// The white six-car board is a stop marker for the leading cab. The
// outermost passenger doors sit 60.66 m either side of the centre.
export const tolerance=4.8
export const targetSpeed=distance=>sqrt(max(0,2*.934*distance))
export const display=v=>round(v*mph)+' mph'
export const playKey='bd.red.shift.1'
const closingSeconds=2.4

export function shift(clock,path,start,dir=1,count=3,duration=5.85){
 const table=clock.schedule(dir)
 const first=table.byId.get(start.id)
 const hops=table.rows.slice(first.i,first.i+count+1)
 if(hops.length<2)return null
 const state={dir,phase:'ready',d:first.d,speed:0,power:0,rideTime:0,legTime:0,elapsed:0,
  delay:0,precision:0,overspeed:0,harsh:0,penalty:0,overruns:0,timer:0,leg:0,score:0,
  stops:hops.length-1,verdict:'',received:[],begun:false}
 const row=()=>hops[state.leg],dest=()=>hops[state.leg+1].stop
 const limits=()=>{
  const {limit,advice,distance}=row().run.signal(state.d)
  return {limit,advice:min(limit,advice||limit,targetSpeed(distance)),distance}
 }
 function rescue(){
  const runway=min(123,row().run.distance)
  state.d=stopMark(dest(),dir)-dir*runway
  state.speed=state.power=0
  state.legTime=max(state.legTime,row().run.total-12)
  state.penalty+=190;state.overruns++
  state.phase='recovery';state.timer=.98
 }
 function land(){
  const offset=abs(state.d-stopMark(dest(),dir)),late=max(0,state.legTime-row().run.total-7)
  const precision=max(0,round(520-84*offset))
  const safe=max(0,round(310-state.harsh*51-state.overspeed*25))
  const pace=max(0,round(170-late*4))
  const points=max(0,precision+safe+pace-state.penalty)
  state.score+=points
  state.speed=state.power=0
  state.received.push({id:dest().id,name:dest().name,offset,precision,safe,pace,late,points,
   overspeed:state.overspeed,harsh:state.harsh,penalty:state.penalty})
  state.verdict=(offset<.5?'Spot on':offset<1.5?'Great stop':offset.toFixed(1)+' m off')+'   +'+points
  state.phase='boarding';state.timer=0
 }
 function action(){
  if(state.phase==='driving'){
   const {distance}=limits()
   if(abs(distance)>tolerance)return distance<0?'Past the marker':'Stop within '+tolerance+' m of the marker'
   if(state.speed>.24)return 'Brake to a stop before opening the doors'
   land();return
  }
  if(state.phase==='ready'||state.phase==='dispatch'){
   state.phase='closing';state.timer=0;state.begun=true
  }else if(state.phase==='boarding')return 'Wait for boarding to finish'
 }
 function step(keys,dt){
  const {phase}=state
  if(phase==='complete'||!(dt>0))return
  state.timer+=dt
  if(state.begun)state.elapsed+=dt
  if(phase==='ready'||phase==='dispatch')return
  if(phase==='recovery'){
   if(state.timer>=2.43){state.phase='driving';state.timer=0}
   return
  }
  if(phase==='boarding'){
   if(state.timer>=duration){
    state.phase=state.leg+1===state.stops?'complete':'dispatch';state.timer=0
   }
   return
  }
  if(phase==='closing'){
   if(state.timer>=closingSeconds){
    if(state.received.length>state.leg)state.leg++
    state.phase='driving';state.timer=0
    state.overspeed=state.harsh=state.penalty=state.legTime=0
   }
   return
  }
  const gas=keys.has('KeyW')||keys.has('ArrowUp')
  const service=keys.has('KeyS')||keys.has('ArrowDown'),hard=keys.has('Space')
  const k=ceil(dt*60),h=dt/k
  for(let j=0;j<k;j++){
   const {limit,distance}=limits()
   const speed=state.speed
   const grade=(path.level(state.d+dir*7,dir)-path.level(state.d-dir*7,dir))/14
   const load=9.81*sin(atan(grade))
   const power=hard?-1.64:service?-1:gas?1:0
   state.power+=clamp(power-state.power,-h*(hard?21:7.61),h*4.45)
   if(!gas&&speed<.12&&state.power<=0)state.speed=0
   else{
    const tractive=state.power<0?state.power*1.063:state.power*min(1.278,16.76/max(speed,1))
    const accel=tractive-load-.037-.000173*speed*speed
    state.speed=clamp(speed+h*accel,0,23.57)
   }
   state.d+=dir*.5*(speed+state.speed)*h
   if(speed>limit+.357)state.overspeed+=h*min(3,(speed-limit)*.85)
   if(hard&&speed>1.1)state.harsh+=h
   state.legTime+=h;state.rideTime+=h
   if(distance< -tolerance){rescue();break}
  }
 }
 function frame(){
  const {d,speed,power,timer,phase}=state
  const arrived=state.received.length>state.leg
  const stop=arrived?dest():row().stop
  const moving=phase==='driving'||phase==='recovery'
  const opening=moving?0:phase==='closing'?doors(timer+2,closingSeconds+2):phase==='boarding'?doors(timer,duration+4):1
  return {d,speed,power,dir,opening,side:stop.side(dir),id:dir,at:moving?null:stop,previous:stop,
   next:dest(),stop:moving?dest().name:stop.name,eta:0,destination:path.destination(dir),
   t:timer,exchange:phase==='boarding'?timer:phase==='ready'?0:7,limit:limits().limit,finished:phase==='complete',row:row()}
 }
 return {state,row,dest,frame,step,action,limits,duration}
}

export function cue(game){
 const {state}=game,{phase,speed}=state
 if(phase==='ready')return ['E','Close doors to start']
 if(phase==='dispatch')return ['E','Close doors']
 if(phase==='closing')return ['','Doors closing   ·   '+(closingSeconds-state.timer).toFixed(1)+' s']
 if(phase==='boarding')return ['',state.verdict+'   ·   Boarding '+ceil(game.duration-state.timer)+' s']
 if(phase==='complete')return ['','Shift complete']
 if(phase==='recovery')return ['','Missed stop   ·   Retry from signal   −190']
 const {limit,distance,advice}=game.limits()
 if(abs(distance)<=tolerance&&speed<=.24)return ['E','Open doors']
 if(distance<1&&speed>.24)return ['Space','Full brake']
 if(distance<22&&speed<.31)return ['W','Ease forward']
 if(speed>limit+.357)return ['S','Over limit']
 if(speed>advice+.61&&distance<speed*speed/2.31)return ['Space','Full brake']
 if(speed>advice-.46&&speed>.5&&distance<speed*speed/1.72+6)return ['S','Brake for stop']
 if(speed>advice+.66)return ['S','Brake for curve']
 if(speed>advice-.84)return ['','Coast']
 return ['W',speed<.21?'Pull away':'Power']
}
