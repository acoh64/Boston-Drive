// The walking route is independent of the car's map and GPS. Match to
// path distance, never a straight line through the next building.
import {distance,gaze,world as pubWorld} from '../../walkSpace.js'
import {angle} from '../../sim.js'
const {hypot,min,max,abs,round}=Math
export const distanceLabel=m=>m>=161? (m/1609.344).toFixed(1)+' mi':max(1,round(m/.3048))+' ft'
export const walkSeconds=m=>Math.ceil(m/1.42)
const short=s=>s.replace(/\b(Street|Avenue|Massachusetts|Boulevard|Highway|Road|Drive)\b/g,
 k=>({Street:'St',Avenue:'Ave',Massachusetts:'Mass',Boulevard:'Blvd',Highway:'Hwy',Road:'Rd',Drive:'Dr'})[k])

export function trace(route){
 const {points}=route,legs=[],events=[],at=[0]
 let length=0
 for(let i=0;i<points.length-1;i++){
  const a=points[i],b=points[i+1],d=distance(a,b)
  if(d>.0001){
   legs.push({a,b,d,i,s:length,u:(b.x-a.x)/d,v:(b.z-a.z)/d,yaw:gaze(a,b)})
   length+=d
  }
  at.push(length)
 }
 if(!legs.length)throw Error('A footpath needs at least two distinct points')
 const crossings=route.crossings.map(c=>({...c,s:at[c.index],limit:at[c.end],street:short(c.street||'the street')}))
 function sample(s){
  const leg=legs.find(q=>q.s+q.d>=s)||legs.at(-1)
  const t=min(leg.d,max(0,s-leg.s))
  return {x:leg.a.x+leg.u*t,z:leg.a.z+leg.v*t,yaw:leg.yaw}
 }
 // Use headings a few metres apart to ignore the short adjustments that
 // take a walker around a lamp post or a tree pit.
 for(const leg of legs.slice(1)){
  const s=leg.s,turn=angle(gaze(leg.a,sample(s+4))-gaze(sample(s-4),leg.a))
  if(abs(turn)<.63||s<1||s>length-1.9||crossings.some(c=>s>c.s-3&&s<c.limit+2))continue
  const prev=events.at(-1)
  if(prev&&s-prev.s<4.5&&abs(prev.turn)>abs(turn))continue
  if(prev&&s-prev.s<4.5)events.pop()
  events.push({s,turn})
 }
 function match(p,last){
  let best,cost=Infinity
  for(const leg of legs){
   const x=p.x-leg.a.x,z=p.z-leg.a.z
   const t=min(leg.d,max(0,x*leg.u+z*leg.v))
   const gap=hypot(x-leg.u*t,z-leg.v*t),s=leg.s+t
   // Prefer the same side of a hairpin, but allow backtracking and
   // rejoining after a detour without forcing a restart.
   const loss=gap+(last==null?0:min(1.15,.08*abs(last-s)))
   if(loss<cost){cost=loss;best={gap,s,leg}}
  }
  return best
 }
 function directions(p,yaw,last,atDoor=false){
  const {s,gap}=match(p,last),remaining=length-s
  const turn=events.find(e=>s<e.s+.62)
  const crossing=crossings.find(c=>s<c.limit-.3)
  const aim=sample(gap>3?s:s+min(4.6,remaining))
  let action='Continue',symbol='ahead'
  if(atDoor){action='Press E to enter';symbol='door'}
  else if(gap>3){action='Return to the path';symbol='back'}
  else if(remaining<1.46){action='Find the entrance';symbol='door'}
  else if(crossing&&s>crossing.s-6){
   action=s<crossing.s+.51?'Check traffic · '+crossing.street:'Cross '+crossing.street
   symbol='cross'
  }else if(turn&&turn.s-s<30){
   const side=turn.turn>0?'left':'right'
   action='Turn '+side+(turn.s-s>2.5?' in '+distanceLabel(turn.s-s):'')
   symbol=side
  }else if(crossing&&crossing.s-s<24){
   action='Cross '+crossing.street+' in '+distanceLabel(crossing.s-s)
  }else if(remaining<=15)action='Entrance ahead'
  const direction=angle(yaw-gaze(p,aim))
  if(!atDoor&&abs(direction)>2.29&&gap<3&&remaining>2.1&&symbol!=='cross'){
   action='Turn around';symbol='back'
  }
  return {s,remaining:remaining+gap,direction,action,symbol,gap,atDoor}
 }
 return {directions,sample,length,crossings,events,legs,match}
}

// An entrance trigger is the place to stand on the sidewalk. To frame
// the building, look through its physical door instead. The MIT walk ends
// on the steps, and Gate A has a walk-up window with an exit to the side.
export function arrivalView(place,gate){
 if(!place)return
 if(place.id==='pub')return {...pubWorld(6.096,.18),pitch:.154}
 if(place.id==='infinite')return {...place.world(0,.27),pitch:.252}
 if(place.id==='jersey')return {...place.world(49.72,.14),pitch:.17}
 const door=gate?.door||place.door
 if(!door)return
 const pitch={manray:.217,sojuba:.186,tennis:.026,library:.241,aquarium:.071}[place.id]??.143
 return {x:door.x,z:door.z,pitch}
}

// Follow only while Space is held. Stop at a curb until a fresh press,
// and let normal collision tests reject a blocked stride. The player can
// move off the line at any time to look around or wait for traffic.
export function follow(path,face){
 // Turn the head during the last few steps. The feet keep following the
 // tested pavement segments. Releasing Space immediately frees the view.
 const arriveFrom=max(0,path.length-4.24,path.crossings.at(-1)?.limit||0)
 // Use a fixed approach angle for the turn so tiny diagonal correction
 // steps can't swing the head away from the door or reverse the turn.
 const approach=face&&path.sample(max(0,arriveFrom-.01)).yaw
 const turn=face&&angle(gaze(path.legs.at(-1).b,face)-approach)
 let cursor,stopped,passed=-1,released=false
 function steer(p,held,manual){
  const {s,gap}=path.match(p,cursor)
  cursor=s
  if(!held)released=true
  if(stopped&&abs(s-stopped.s)>1.66)stopped=null
  const next=path.crossings.find(q=>q.s>passed&&q.s>=s-.28)
  if(!held||manual)return
  if(gap>2.65)return {message:'Move closer to the path'}
  if(stopped){
   if(!released)return {message:'Release Space · Check traffic'}
   passed=stopped.s;stopped=null
  }else if(next&&s>=next.s-.083){
   stopped=next;released=false
   return {message:'Release Space · Check traffic'}
  }
  if(path.length-s<.06&&gap<.109){
   return face?{end:true,heading:gaze(p,face),pitch:face.pitch}:{end:true}
  }
  const leg=path.legs.find(l=>l.s+l.d>s+.044)||path.legs.at(-1)
  const dest=gap>.12?path.sample(s+.11):leg.b
  const move={heading:gaze(p,dest),distance:distance(p,dest)}
  if(face&&s>arriveFrom&&gap<.32){
   const k=min(1,(s-arriveFrom)/max(.01,path.length-arriveFrom)*1.31)
   const t=k*k*(3-2*k)
   move.view=approach+turn*t
   move.speed=1.29+1.67*(path.length-s)
   move.pitch=-.11+(.11+face.pitch)*t
  }
  return move
 }
 return {steer,get curb(){return stopped}}
}
export function walkNote(metres){
 return metres<42?'Short walk':Math.ceil(walkSeconds(metres)/60)+' min walk'
}
export function gateCost(l,leg){
 const dir=leg?.to.dir
 return l.metres+(l.dir&&dir&&dir!==l.dir?500:0)+(leg&&l.line!==leg.key?300:0)
}
export function pickGate(place,leg){
 const links=place.links.slice().sort((a,b)=>gateCost(a,leg)-gateCost(b,leg))
 const {metres}=links[0]
 return {...place,links,metres,walk:walkNote(metres)}
}
