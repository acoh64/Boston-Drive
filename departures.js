import {interchange} from './bowker.js'
import {course} from './course.js'
import {smooth} from './waterPhysics.js'
import {entry,curb,exit} from './departureLines.js'

const {abs}=Math
// The street tiles contain both ends of the elevated roadway. Fill the
// missing concourse between them, keeping separate vertices at each level.
export function departureRoad(data){
 if(!data.airport)return
 const r=data.roads
 // Hold clearance on the inside of the two control tower piers.
 const opposite=r[14875].p
 opposite.splice(-4,2,[4630.3,-1248.3],[4641.2,-1263.4],[4677.7,-1323.4])
 const split=r[14888].p.at(-1)
 const approach=r[14946]
 approach.p=[...approach.p.slice(0,3),split]
 const p=[split,[4350.3,-1316.32],[4366,-1305.1],...entry,...curb.slice(1),...exit.slice(1,-1),r[14941].p[0]]
 const line=course(p)
 // A tiny bit of rounding at the two tight turns on the south apron.
 const path=p.map(([x,z],i)=>{
  if(!i||i===p.length-1)return [x,z]
  const d=line.points[i].d
  const span=d>615&&d<800?5.5:3.45
  const a=line.sample(d-span),b=line.sample(d+span)
  return [.56*x+.22*(a.x+b.x),.56*z+.22*(a.z+b.z)]
 })
 const id=r.length
 r.push({p:path,w:10.6,n:'Terminal B · Departures',t:'secondary',b:1,o:1})
 // Existing skywalks were drawn at the same level as the driving deck.
 // Keep the walkways, with clearance for the upper road.
 const road=course(path)
 for(const span of data.airport.skywalks){
  if(span[0]<7)continue
  const line=course([...span[2],span[2][0]])
  for(let d=0;d<line.length;d+=3.3){
   const q=line.sample(d)
   if(road.project(q.x,q.z).distance<8.054){span[0]=12.42;break}
  }
 }
 return id
}
export function departureDeck(g,data,id){
 if(id==null)return
 const grade=(d,n,x,z)=>g.height(x,z)+6.816*smooth(24,142,d)*smooth(n-15,n-166,d)
 const deck=interchange(g,data.roads,'Logan · Terminal B departures',[[[id,14941,14957],5.269,true,true,grade]])
 const path=deck.path=deck.all[0]
 path.y=d=>{
  const q=path.sample(d)
  return path.grade(q.x,q.z,d)
 }
 const a=path.project(...curb[0]).d,b=path.project(...curb.at(-1)).d
 deck.approach=data.roads[14888]
 deck.enter=a;deck.exit=b;deck.road=data.roads[id]
 deck.upper=true
 deck.doors=[]
 const american=[23,59,99,141,181,218],united=[-226,-197,-169,-143,-115,-89,-63,-39,-16]
 for(const [i,s] of [...american,...united].entries()){
  const d=s>0?a+s:b+s
  const at=path.sample(d,3.524,3)
  deck.doors.push({...at,number:'B'+(201+i),airline:s>0?'American':i<12?'United':'Southwest'})
 }
 deck.roof=(x,z)=>{
  if(x<4550||x>4730||z< -1155||z> -765)return false
  const q=path.project(x,z)
  return q.d>=a-18&&q.d<=b+27&&abs(q.side)<9
 }
 const inside=deck.contains
 deck.contains=(x,z,m=0)=>{
  if(!inside(x,z,m))return false
  // On the common approach, wait until the two roads have diverged.
  if(x<4365&&z< -1300){
   const q=path.project(x,z)
   return q.d>18&&q.side> -2.997-m&&q.side<5.23+m
  }
  return true
 }
 g.extraDecks=[...g.extraDecks||[],deck]
 g.departures=deck
}
