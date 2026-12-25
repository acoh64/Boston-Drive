import {routeBook,changeSeconds} from './routes.js'
import {guidance} from './guidance.js'
import {count} from './stations.js'
import {selector,add,press,label,icon} from './widgets.js'
import {routeDiagram} from './map.js'
import {walkSeconds,distanceLabel,pickGate} from '../outing/route.js'

const $=id=>document.getElementById(id)
const mins=s=>Math.max(1,Math.round(s/60))+' min'
function clock(s){
 const n=Math.round(s)
 return (n>=60?Math.floor(n/60)+' min ':'')+(n%60?n%60+' sec':'')
}
// The sign on an Orange train says Forest Hills. The simulator's
// direction button says Ruggles, the last station available to ride.
function bound(leg){
 return leg.key==='green'||leg.headsign===leg.end?'toward '+leg.headsign:
  'toward '+leg.end+' · '+leg.headsign+' train'
}
function directions(parent,trip){
 const list=add(parent,'ol','tpPath')
 list.setAttribute('aria-label','Directions')
 for(const [i,leg]of trip.legs.entries()){
  const step=add(list,'li','tpLeg')
  step.dataset.line=leg.key
  const station=add(step,'div','tpName')
  if(i)add(station,'span','tpChange','Change')
  add(station,'strong','',leg.from.name)
  const line=add(step,'div','tpBound')
  add(line,'b','',leg.name)
  add(line,'span','',bound(leg))
  const text=count(leg.count,'stop')+'  ·  '+clock(leg.seconds)
  if(leg.count<2)add(step,'span','tpTime',text)
  else{
   const detail=add(step,'details')
   detail.open=trip.changes===0
   const show=add(detail,'summary','tpTime',text)
   show.title='Intermediate stops'
   add(detail,'p','',leg.stops.slice(1,-1).map(s=>s.name).join('  ›  '))
  }
 }
 const end=add(list,'li','tpFinish')
 add(end,'strong','',trip.to.name)
 if(trip.walk){
  end.className='tpWalk'
  add(end,'span','tpTime',distanceLabel(trip.walk.metres)+' on foot  ·  '+trip.walk.walk)
  const last=add(list,'li','tpFinish tpVenue')
  add(last,'strong','',trip.walk.name)
  add(last,'small','',trip.walk.address)
 }
}

// Leave the standard ride bars alone until someone explicitly follows
// a trip. These labels never choose a branch or jump on their own.
function notices(start,cancel,finish){
 const slots=['rStop','railName'].map(id=>{
  const parent=$(id)?.parentElement
  if(!parent)return
  const box=add(parent,'div','tpGuide')
  box.hidden=true
  const info=add(box,'span')
  info.setAttribute('role','status')
  const end=add(box,'button','tpEnd')
  label(end,'End trip guidance');icon(end,'close');end.onclick=cancel
  return {box,info}
 })
 return status=>{
  for(const slot of slots)if(slot)slot.box.hidden=true
  if(!status)return
  const {current,next,remaining}=status
  const slot=slots[current.key==='green'?1:0]
  if(!slot)return
  const {box,info}=slot
  box.hidden=false;info.replaceChildren()
  if(remaining){
   info.textContent=count(remaining,'stop')+' · '+(next?'Change at ':'To ')+current.to.name
   info.title=info.textContent+(next?' for '+next.name+' '+bound(next):'')
  }else if(next){
   info.title='Change at '+current.to.name+' for '+next.name+' '+bound(next)
   const b=add(info,'button','tpNow','Change to '+next.name+' →')
   label(b,'At '+current.to.name+'. Board '+next.name+' '+bound(next))
   b.onclick=()=>start(current.to.id,current.key,true)
  }else if(status.walk){
   const b=add(info,'button','tpNow','Walk to '+status.walk.short+' →')
   info.title='Walk from '+current.to.name+' to '+status.walk.name
   label(b,info.title);b.onclick=finish
  }else{
   info.textContent='Arrived · '+current.to.name
   info.title='Get off here or keep riding'
  }
 }
}

export function tripPlanner(net,rail,{launch,visitRail,getView}){
 const dialog=$('rapidMap'),tabs=$('rLines'),body=dialog?.querySelector('.rBody')
 if(!dialog||!tabs||!body||!net?.all?.length)return
 const book=routeBook(net,visitRail?rail:null)
 let exit
 function finish(){
  const target=trip.atExit
  return !!(target&&exit?.(target,trip.leg))
 }
 const trip=guidance(rail,{launch,visitRail},notices((...args)=>trip.change(...args),()=>trip.clear(),finish))
 const toggle=add(tabs,'button')
 toggle.id='rPlan';icon(toggle,'plan');add(toggle,'span','','Plan trip')
 toggle.setAttribute('aria-controls','rPlanner');press(toggle,false)
 const panel=add(dialog,'section')
 panel.id='rPlanner';panel.hidden=true
 panel.setAttribute('aria-label','Plan a trip')
 const sync=selector(panel,book,choose)
 const result=add(panel,'div','tpResult')
 const summary=add(result,'div','tpSummary')
 const totals=add(summary,'div')
 const time=add(totals,'strong')
 const subtitle=add(totals,'span')
 const announce=add(result,'span','tpRead')
 announce.setAttribute('role','status')
 const alternative=add(summary,'button','tpAlternate')
 const map=add(summary,'button','tpMap')
 const content=add(result,'div','tpContent')
 const footer=add(result,'footer')
 const actions=add(footer,'div','tpActions')
 const ride=add(actions,'button','tpRide')
 const verb=add(ride,'span','','Ride train')
 icon(ride,'next')
 const platform=add(actions,'button','tpPlatform','Start on platform')
 const note=add(footer,'small','tpNote')
 let origin=book.lookup.get('knncl')||book.stations[0]
 let destination,journey,simple,fast,mapped=false,previous
 function draw(){
  content.replaceChildren()
  content.scrollTop=0
  map.replaceChildren()
  map.hidden=!journey.legs.length
  icon(map,mapped?'steps':'map')
  add(map,'span','',mapped?'Steps':'Map')
  if(mapped&&!map.hidden)routeDiagram(content,journey,net,rail)
  else directions(content,journey)
 }
 function preview(value){
  journey=value
  const {legs,changes,seconds}=journey
  const {walk}=journey
  const duration=mins(seconds+(walk?walkSeconds(walk.metres):0)),stops=count(journey.count,'stop')
  const transfers=changes?count(changes,'change'):'Direct'
  time.textContent='≈ '+duration
  subtitle.textContent=legs.length?stops+'  ·  '+transfers:'Walk from '+journey.to.name
  announce.textContent=origin.name+' to '+destination.name+'. About '+duration+'. '+
   (legs.length?transfers+'. Start on '+legs[0].name+' '+bound(legs[0])+'.':'Start at the station exit.')+
   (walk?' Walk '+distanceLabel(walk.metres)+' to '+walk.name+'.':'')
  alternative.hidden=!fast
  if(fast){
   const save=mins(simple.seconds-fast.seconds)
   alternative.textContent=journey===fast?'Fewer changes':'Save '+save
   label(alternative,journey===fast?'Show the trip with fewer changes':'Save '+save+' with one extra change')
  }
  note.textContent=changes?'Game time includes stops and '+mins(changeSeconds)+' per change.':'Game time includes all station stops.'
  if(walk)note.textContent=legs.length?'Includes the walk from '+walk.stop.name+'.':'Start at the station exit or choose a different stop to ride the T.'
  verb.textContent=legs.length?'Ride train':'Start walking'
  platform.hidden=!legs.length
  if(legs.length){
   for(const b of [ride,platform])label(b,b.textContent+' at '+origin.name+' · '+legs[0].name+' '+bound(legs[0]))
  }else label(ride,'Walk from '+origin.name+' to '+walk.name)
  draw()
 }
 function choose(from,to,ready=false){
  origin=from;destination=to
  const dest=to.stop||to
  simple=book.plan(from.id,dest.id)
  const quickest=book.plan(from.id,dest.id,{fastest:true})
  if(to.place){
   simple.walk=pickGate(to,simple.legs.at(-1))
   quickest.walk=pickGate(to,quickest.legs.at(-1))
  }
  fast=quickest.changes>simple.changes&&quickest.seconds+60<simple.seconds?quickest:null
  preview(simple)
  if(ready)ride.focus({preventScroll:true})
 }
 function begin(ride){
  if(!journey.legs.length){
   if(!exit?.(journey.walk))note.textContent='This exit is obstructed. Please try another stop.'
   return
  }
  if(!trip.start(journey,ride)){
   note.textContent='This platform is unavailable. Try another station.'
   announce.textContent=note.textContent
  }
 }
 function reset(id){
  if(!panel.hidden){
   panel.hidden=true;body.hidden=false;press(toggle,false)
   if(previous&&!tabs.querySelector('[aria-pressed="true"]'))press(previous,true)
   previous=null
  }
  if(book.lookup.has(id)){
   // The line tab has to open on a heavy-rail station. Coming from a
   // trolley, start at its last actual stop until the rider explicitly
   // selects a different station while the menu is open.
   const rider=!dialog.open&&getView?.()?.rail
   origin=book.lookup.get(rider?.lastStop||rider?.id)||book.lookup.get(id)
  }
 }
 function open(id,place){
  if(book.lookup.has(id))origin=book.lookup.get(id)
  if(place)destination=place
  if(!destination||origin===destination){
   destination=['aport','harsq','knncl'].map(k=>book.lookup.get(k)).find(s=>s&&s!==origin)||
    book.stations.find(s=>s!==origin)
  }
  if(panel.hidden){
   previous=tabs.querySelector('[aria-pressed="true"]')
   if(previous)press(previous,false)
   press(toggle,true);body.hidden=true;panel.hidden=false
  }
  sync(origin,destination,place?0:1)
  choose(origin,destination)
 }
 toggle.onclick=()=>panel.hidden?open():reset()
 map.onclick=()=>{mapped=!mapped;draw()}
 alternative.onclick=()=>preview(journey===fast?simple:fast)
 ride.onclick=()=>begin(true)
 platform.onclick=()=>begin(false)
 dialog.addEventListener('close',()=>{if(!dialog.open)reset()})
 function walking(places,go){book.places=places;exit=go}
 return {book,reset,open,walking,finish,step:trip.step,target:trip.target,change:trip.change,clear:trip.clear,
  get active(){return trip.active},get preview(){return journey}}
}
