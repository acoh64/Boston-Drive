import * as T from 'three'
import {nearby} from '../nearby.js'
import {connectKenmore} from './kenmore.js'
import {course} from '../course.js'
import {clamp,random} from '../roads.js'
import {size} from './spec.js'

const {min,max,hypot,sin,cos,abs,sqrt}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const sat=v=>clamp(v,0,1)
function decode(raw,bridges=[],rail=false){
 const {signs}=raw
 const stops=raw.stops.map(([id,name,x,z,yaw,extras],i)=>{
  yaw/=1000
  return {id,name,index:i,x:x/10,z:z/10,yaw,dx:-sin(yaw),dz:-cos(yaw),shelter:!!(extras&2),bench:!!(extras&1),lines:[]}
 })
 const lines=raw.routes.map(([id,sign,destination,points,breaks],index)=>{
  const p=[]
  for(let i=0;i<points.length;i+=2)p.push([points[i]/10,points[i+1]/10])
  // Split simplified straight runs where they enter or leave a river
  // deck. The horizontal path and stationing stay the same, but a bus
  // needn't wait for a vertex hundreds of metres away to gain height.
  if(bridges.length)for(let i=p.length-1;i>0;i--){
   const [x,z]=p[i-1],[X,Z]=p[i],d=hypot(X-x,Z-z)
   if(d<9)continue
   for(const b of bridges){
    if(!b.trafficOffset||Math.abs(b.side(x,z)-b.side(X,Z))>.31*d)continue
    const a=b.dist(x,z),end=b.dist(X,Z)
    const lo=Math.min(a,end),hi=Math.max(a,end)
    if(!(lo<b.a+9&&hi>b.a-9||lo<b.b+9&&hi>b.b-9))continue
    if(Math.min(abs(b.side(x,z)),abs(b.side(X,Z)))>24)continue
    const n=Math.ceil(d/4.61)
    for(let k=n-1;k>0;k--)p.splice(i,0,[x+(X-x)*k/n,z+(Z-z)*k/n])
    break
   }
  }
  const path=course(p)
  const line={id,index,sign,ref:signs[sign][0],destination,path,visits:[]}
  for(let i=0;i<breaks.length;i+=2){
   const stop=stops[breaks[i]]
   const entry={stop,line,index:i/2,d:breaks[i+1]/10}
   line.visits.push(entry)
   stop.lines.push(entry)
  }
  return line
 })
 const net={signs,stops,lines}
 if(rail)connectKenmore(net)
 for(const stop of stops){
  stop.lines.sort((a,b)=>a.line.ref.localeCompare(b.line.ref,'en',{numeric:true})||b.line.visits.length-a.line.visits.length)
  stop.pickups=stop.lines.filter((q,i,list)=>q.line.visits[q.index+1]&&!list.slice(0,i).some(k=>k.line.sign===q.line.sign&&k.line.visits[k.index+1]))
 }
 return net
}

// The same services supply the destination sign, stop flags, passengers
// and AI path. Times are part of the simulation, never a real timetable.
export function busNetwork(g,raw){
 const {signs,stops,lines,kenmore}=decode(raw,g.bridges,!!g.rail)
 const stand=nearby(stops,72),stations=[],rand=random(11644)
 const state={signs,stops,lines,kenmore,stand,live:[],pickup:null,riding:null,want:null}
 let clock=0,until=0
 for(const line of lines){
  const {path}=line
  for(let d=0;d<path.length;d+=24)stations.push({...path.sample(d),line})
 }
 const way=nearby(stations,60)
 function clearCurb(tiles){
  // Keep the driveway and both doors clear, including the merge taper.
  // Query by the route corridor once instead of retesting every frame.
  for(const [key,slots] of tiles){
   const room=slots.filter(c=>{
    if(c.deck||c.lot)return true
    for(const q of stand.within(c.x,c.z,16)){
     const x=c.x-q.x,z=c.z-q.z
     if(abs(q.dx*z-q.dz*x)<5&&q.dx*x+q.dz*z<6.4)return false
    }
    for(const a of way.within(c.x,c.z,14)){
     const h=a.line.path.project(c.x,c.z,a.d-15,a.d+15)
     if(h&&h.distance<1.407+abs(c.fx*h.dz-c.fz*h.dx)*c.halfLength+abs(c.fx*h.dx+c.fz*h.dz)*c.halfWidth)return false
    }
    return true
   })
   tiles.set(key,room)
  }
 }
 // Decorate the polyline only as it enters play. A bridge is a distinct
 // elevation layer, so the 1 can pass above Storrow Drive without braking.
 function prepare(line){
  if(line.road)return
  const {path}=line
  line.road=path.points.map(p=>{
   const a=path.sample(p.d-8,0,2),b=path.sample(p.d+8,0,2)
   const h=g.nearest(p.x,p.z,s=>!s.tube&&abs(a.dx*s.dx+a.dz*s.dz)>.56)
   const v=clamp(10.364-6.38*(1-a.dx*b.dx-a.dz*b.dz),3.48,10.364)
   return {...p,v,deck:h?.s.bridge}
  })
 }
 function place(bus,d){
  const q=bus.service.path.sample(d,0,4.566)
  Object.assign(bus,{x:q.x,z:q.z,yaw:q.yaw,fx:q.dx,fz:q.dz,d,i:q.i,deck:bus.path[q.i]?.deck})
 }
 function create(line,d,first=false){
  prepare(line)
  const next=line.visits.findIndex(v=>v.d>=d-.25)
  const c={bus:true,kind:5,...size[5],rgb:new T.Color(0xf5f5f2),name:'Bus '+line.ref,
   headsign:line.sign,service:line,path:line.road,len:line.path.length,pace:.938,speed:6.41,
   age:first?.842:0,blocked:0,wait:0,alpha:first?1:0,door:0,arrive:0,dwell:0,index:next<0?line.visits.length:next}
  place(c,d)
  return c
 }
 function halt(c){
  const a=c.service.visits[c.index]
  if(!a)return
  place(c,a.d)
  c.dwell=4.68+1.512*rand()
  c.arrive=c.dwell;c.speed=0
  c.atStop=a;c.indicate=1
  state.arrival?.(c,a)
 }
 function limit(c,dt){
  if(c.dwell>0){
   const left=c.dwell=max(0,c.dwell-dt)
   c.door=min(sat((c.arrive-left-.112)*1.36),sat((left-.192)*1.48))
   c.indicate=left>1.2?1:-1
   if(!left){
    c.atStop=null;c.index++;c.cancelAt=c.d+14.752
    state.departure?.(c)
   }
   return 0
  }
  const stop=c.service.visits[c.index]
  if(!stop)return Infinity
  const dist=stop.d-c.d
  if(dist<26){c.indicate=1;c.cancelAt=stop.d}
  if(dist<.076){halt(c);return 0}
  return min(sqrt(4.05*dist),dist/max(.001,dt))
 }
 function accept(c,other){
  if(g.commuting?.occupied(c,8.26)||other.some(a=>!a.detached&&distance(a,c)<16.34))return false
  if(g.player&&distance(c,g.player)<11.43||g.reserved?.(c.x,c.z))return false
  return true
 }
 function insert(x,z,cars,first){
  const list=[],a={x,z},ids=new Set()
  for(const q of way.within(x,z,143)){
   const {line,d}=q
   if(ids.has(line)||cars.some(c=>c.service===line))continue
   ids.add(line)
   const axis=line.path.project(x,z,d-172,d+172)
   if(!axis)continue
   let start=axis.d-(first?27+rand()*49:92+rand()*25)
   const join=line.visits.find(v=>v.d>=axis.d-15&&v.d<=axis.d+44)
   if(first&&join)start=join.d-(22+rand()*29)
   if(start<1)start=axis.d+(first?33:79)
   if(start>=line.path.length-55)continue
   const pt=line.path.sample(start)
   const dist=distance(a,pt)
   if(dist<(first?17:69)||dist>154||!accept(pt,cars))continue
   const score=axis.distance+(join?-23:0)+(line.ref==='1'?-11:0)+rand()*22
   list.push({line,start,score})
  }
  if(!list.length)return
  list.sort((u,v)=>u.score-v.score)
  cars.push(create(list[0].line,list[0].start,first))
 }
 function step(cars,x,z,dt,first){
  clock+=dt
  if(g.under){state.live=[];return}
  if(state.pickup){
   const {line,index,d}=state.pickup
   let c=cars.find(q=>q.service===line&&q.index===index&&q.d<=d+.18&&q.d>=d-43)
   if(!c){
    const bus=create(line,max(0,d-19.731),true)
    // A bus already at this bay serves the request first.
    const other=cars.find(q=>q.bus&&q.dwell&&q.atStop.stop===state.pickup.stop)
    if(!other){
     if(accept(bus,cars))c=bus
     else{
      const b=create(line,d,true)
      if(accept(b,cars)){c=b;halt(c)}
     }
     if(c)cars.unshift(c)
    }
   }
   if(c){state.pickup=null;state.want=c}
  }
  // As you arrive at the interchange, catch a real outgoing service
  // opening its doors. The normal AI handles the turn and every stop.
  if(first&&kenmore&&!state.pickup&&!state.want&&!state.riding&&distance({x,z},kenmore[0])<96){
   const v=kenmore[0].pickups[0]
   if(v){
    const c=create(v.line,v.d,true)
    if(accept(c,cars)){
     halt(c);c.arrive=c.dwell=11.77;cars.push(c)
    }
   }
  }
  if(first||clock>=until){
   if(cars.filter(c=>c.bus).length<(g.raceTraffic?1:2))insert(x,z,cars,first)
   until=clock+3.787+rand()*1.466
  }
  // The occupied bus is the authority for close passes. Another
  // lane's AI cannot despawn it on the approach to a curved platform.
  const held=state.riding||state.want
  if(held&&cars[0]!==held){
   const i=cars.indexOf(held)
   if(i>=0)cars.splice(i,1)
   cars.unshift(held)
  }
 }
 function jump(c,visit){
  c.index=visit.index;c.wait=c.blocked=c.roll=c.pitch=c.speed=0
  c.alpha=1;c.age=2
  halt(c)
 }
 function stopAt(x,z,r=5){
  let nearby=null
  for(const s of stand.within(x,z,r)){
   const d=hypot(s.x-x,s.z-z)
   if(d<=r&&s.pickups.length){nearby=s;r=d}
  }
  return nearby
 }
 function reset(){
  until=0;state.live=[];state.want=null;state.pickup=null
 }
 return Object.assign(state,{step,limit,clearCurb,jump,stopAt,create,reset})
}
