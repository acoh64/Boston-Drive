import {guidebook} from '../../places/guide.js'
import {walkLinks,footRoute} from '../footways/index.js'
import {busTrips} from './bus.js'
import {walkingGuide} from './walk.js'
import {walkNote} from './route.js'
import {railParking} from '../../transit/tour.js'
import {spawn} from '../../sim.js'

const shortNames={library:'the library',infinite:'MIT',spice:'Five Spices',tennis:'MIT Tennis',
 aquarium:'the Aquarium',pub:'the Pub',fenway:'Fenway',phoenix:'Phoenix Landing',central:'Dunkin’',kong:'Hong Kong'}
// Tasty Burger has several distinct doors, including two that share a
// station and the same walking time. List the street on the choice itself.
const names={tasty:'Tasty Burger · Central',jfk:'Tasty Burger · Harvard',backbay:'Tasty Burger · Back Bay',
 van:'Tasty Burger · Van Ness',ross:'Tasty Take Out · Ross Way',jersey:'Tasty Burger · Gate A',kong:'Hong Kong'}
const compact=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
export function destinations(venues,book,links=walkLinks){
 const result=[]
 const entries=guidebook(venues)
 // A stamp covers the whole venue. A walker still needs the right door.
 for(const q of venues)if(q.groupId){
  entries.push({q,text:compact([q.name,q.street,q.address,q.district,q.tag,q.id,q.groupId].join(' '))})
 }
 for(const entry of entries){
  const q=entry.q
  const routes=links.filter(l=>l.place===q.id&&book.lookup.has(l.station)).sort((a,b)=>a.metres-b.metres)
  if(!routes.length)continue
  const {metres,station}=routes[0],stop=book.lookup.get(station)
  const name=names[q.id]||q.title||q.name
  const walk=walkNote(metres)
  const address=q.address||q.street
  result.push({id:'place-'+q.id,place:q.id,name,address,lines:stop.lines,stop,metres,walk,
   short:shortNames[q.id]||q.name,words:entry.text+compact(name+' '+stop.name),
   links:routes.filter(l=>l.station===station)})
 }
 return result.sort((a,b)=>a.name.localeCompare(b.name))
}

// Locate the matching surface street, leaving the train clock alone until
// the destination has been accepted. Entrances may serve just one side.
export function surfaceStart(g,link,leg){
 const {station:id,line}=link
 const dir=link.dir||leg?.to?.dir||1
 if(line==='green'){
  const station=g.rail.locations.get(id)
  const route=station.lines.find(r=>r.line===link.branch)||station.route
  const stop=route.service.visits.find(v=>v.id===id&&v.dir===dir)
  if(stop)return railParking(g,{rail:{id,dir,route,d:stop.d}})
 }else{
  const n=g.rapid.resolve(line)
  return n.gates.park(n.path.lookup.get(id),dir)
 }
}

export function outings(g,scene,rooms,walk,nav,tour,getView,land,toast,busRide){
 if(!tour?.planner)return
 const {planner}=tour
 const list=destinations(rooms.list,planner.book)
 if(!list.length)return
 const items=new Map(list.map(q=>[q.place,q]))
 const trail=walkingGuide(g,scene,walk,nav.footMap)
 function start(place,leg){
  for(const l of place.links){
   const h=surfaceStart(g,l,leg)
   if(!h)continue
   const car={}
   spawn(car,h)
   const route=footRoute(g,car,l)
   if(!route)continue
   land(h)
   planner.clear()
   walk.startAt(route.start)
   trail.start(place,route)
   return true
  }
  toast('The exit is blocked. Try again when the street clears.')
  return false
 }
 function nearby(){
  const v=getView()
  if(v?.rapid)return v.rapid.stop.id
  if(v?.rail)return v.rail.lastStop||v.rail.id
  const p=walk.position||v||g.player
  return g.rapid.chart?.nearest(p)?.id||'knncl'
 }
 function plan(id,from){
  const place=items.get(id)
  if(!place)return false
  if(!planner.book.lookup.has(from))from=nearby()
  const n=g.rapid.all.find(n=>n.path.lookup.has(from))
  tour.open(n?from:place.stop.id,1,n?.path.key||place.links[0].line)
  planner.open(from,place)
  return true
 }
 function link(hash){
  const a=/^#(walkto|transit)=([a-z0-9]+)(?:\/([a-z]+))?$/.exec(hash)
  if(!a||!items.has(a[2]))return
  return {direct:a[1]==='walkto',place:items.get(a[2]),from:a[3]}
 }
 planner.walking(list,start)
 g.walkTrip=trail
 const byBus=busTrips(g,rooms.list,walk,trail,busRide,land,toast)
 return {items,trail,start,link,plan,nearby,byBus}
}
