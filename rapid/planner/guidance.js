// No automatic travel. The ride bars offer a change only when the
// chosen train reaches the exact connecting stop. A player can ride
// past, leave on foot or pick a different train to end the directions.
export function guidance(rail,{launch,visitRail},notice=()=>{}){
 let journey,index=0,last
 const leg=()=>journey?.legs[index]
 function clear(){
  journey=undefined
  index=0
  if(last){last=undefined;notice()}
 }
 function start(trip,ride=true,part=0){
  const next=trip?.legs[part]
  if(!next)return false
  const {key,branch,dir,from}=next
  const entered=key==='green'?visitRail(from.id,dir,ride,branch):launch(key,from.id,dir,ride?'cab':'platform')
  if(entered===false)return false
  clear()
  journey=trip;index=part
  return true
 }
 function target(id,from){
  const current=leg()
  if(current?.key===from&&current?.to.id===id)return journey?.legs[index+1]
 }
 function change(id,from,ride=false){
  return target(id,from)?start(journey,ride,index+1):false
 }
 function step(view){
  if(!journey)return
  const heavy=view?.rapid,light=view?.rail
  if(heavy?.game||!heavy&&!light)return clear()
  const platform=heavy?heavy.cam==='platform':!light.ride
  const train=platform?null:heavy?heavy.train:rail.trains.find(t=>t.number===light.number)
  const key=heavy?heavy.path.key:'green',branch=light?.route.line
  const at=heavy?train?.at?.id:train?.stop
  const id=at||(heavy?heavy.stop.id:light.lastStop||light.id)
  let current=leg()
  if(key!==current.key||branch!==current.branch){
   // A player can switch with the ordinary transfer button or Green
   // branch selector too. Keep the trip if they picked the right train.
   const next=target(id,current.key)
   if(!next||next.key!==key||next.branch!==branch)return clear()
   current=next;index++
  }
  const here=current.stops.findIndex(s=>s.id===id)
  if(here<0)return clear()
  const remaining=current.count-here
  // dir is platform-local and flips at the viaduct. heading follows
  // the continuous service, so crossing the portal never ends the trip.
  if(remaining===0){
   if(!platform&&!at)return clear()
  }else if(platform){
   if((heavy||light).dir!==current.stops[here].dir)return clear()
  }else if((heavy?.dir??train?.direction??current.heading)!==current.heading)return clear()
  const next=journey.legs[index+1]
  if(last?.current===current&&last.remaining===remaining&&last.platform===platform)return
  last={current,next,remaining,platform,walk:journey.walk}
  notice(last)
 }
 return {start,target,change,step,clear,get active(){return journey},get atExit(){return !last?.remaining&&!last?.next&&last?.walk},get leg(){return leg()}}
}
