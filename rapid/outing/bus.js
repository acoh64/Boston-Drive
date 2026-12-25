import {distance} from '../../walkSpace.js'
import {distanceLabel} from './route.js'
import {roadside} from '../../traffic/ride.js'
import {guidebook} from '../../places/guide.js'
import {busPaths} from '../footways/byBus.js'
import {footRoute} from '../footways/index.js'

// Only offer a departure that is selectable at its own bus flag. Multiple
// branches of the same line can share an inbound stop and headsign.
export function localRides(net,rooms,links=busPaths){
 const options=new Map()
 if(!net)return options
 const book=new Map(guidebook(rooms).map(({q})=>[q.id,q]))
 const score=ride=>{
  const {origin,end,link}=ride
  const stops=end.index-origin.index
  const preference=['8','17','1','47','57'].indexOf(origin.line.ref)
  return link.crossings.length*14+Math.abs(stops-4)*2+(preference<0?8:preference)
 }
 for(const link of links){
  const q=book.get(link.place)
  const stop=net.stops.find(s=>s.id===link.stop)
  if(!q||!stop||distance(stop,link.steps[0])>4)continue
  const length=link.steps.reduce((n,p,i)=>n+(i?distance(link.steps[i-1],p):0),0)
  for(const end of stop.lines){
   const {line,index}=end
   let origin
   for(let i=Math.max(0,index-4);i<index;i++){
    const v=line.visits[i]
    if(v.stop.pickups.includes(v)&&distance(v.stop,stop)>50){origin=v;break}
   }
   if(!origin)continue
   const {ref}=line
   const list=options.get(q.id)||[]
   const ride={place:q.id,name:q.title||q.name,ref,origin,end,metres:Math.round(length),link,
    badge:distanceLabel(length)+' walk',share:'buswalk='+q.id+'/'+ref}
   const i=list.findIndex(r=>r.ref===ref)
   if(i<0)list.push(ride)
   else if(score(ride)<score(list[i]))list[i]=ride
   list.sort((a,b)=>score(a)-score(b))
   options.set(q.id,list)
  }
 }
 return options
}

export function busTrips(g,rooms,walk,trail,busRide,land,toast){
 const options=localRides(g.transit,rooms)
 function routes(id){return options.get(id)||[]}
 function take(id,ref,direct=false){
  const list=routes(id)
  const trip=ref?list.find(v=>v.ref===ref):list[0]
  if(!trip)return false
  const finish=()=>footRoute(g,g.player,trip.link)
  if(direct){
   const {hit,reverse}=roadside(g,trip.end)
   land({...hit,reverse})
   const path=finish()
   if(path){
    walk.startAt(path.start)
    trail.start(trip,path)
   }else toast('The sidewalk is blocked. Try the bus again in a moment.')
   return true
  }
  busRide(trip.origin,{...trip,finish})
  return true
 }
 function link(hash){
  const m=/^#(busto|buswalk)=([a-z0-9]+)(?:\/([a-z0-9]+))?$/i.exec(hash)
  return !!m&&take(m[2],m[3],m[1]==='buswalk')
 }
 return {options,take,routes,link}
}
