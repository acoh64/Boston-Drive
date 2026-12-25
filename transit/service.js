import {greenStart,lechmere,sciencePark} from '../greenRoute.js'
import {clamp} from '../roads.js'
import {central,northJoin} from './central.js'

const {abs,min,max,sqrt,ceil,floor}=Math
const river=[
 ['spmnl','Science Park/West End',greenStart-sciencePark,greenStart-sciencePark],
 ['lech','Lechmere',greenStart-lechmere,greenStart-lechmere]
]
const interval=116
const formation=[1,-1,0,-1,1]
const vmax={B:12.1,C:12.35,D:16.5,E:11.25,U:15.3,M:17.4}
const slot={D:0,B:29,E:58,C:87}
const mod=t=>t-interval*floor(t/interval)

// The operator's speed board and the timetable use the same limits.
export function lineSpeed(path,d){
 if(d>path.length)return vmax[path.south.key]
 if(d<0)return d>northJoin?16.17:vmax[path.extension.key]
 const left=path.sample(d-6),right=path.sample(d+6)
 const curve=abs(left.dx*right.dz-left.dz*right.dx)/12
 return min(15.431,sqrt(1.176/max(.00001,curve)))
}

export function islandPlatform(route,stop,dir){
 if(route.metro)return route.island(stop,dir)
 return route.north&&stop!=='spmnl'&&!(dir<0&&stop===route.stops.at(-1)[0])
}

// Convert global stationing to a local track pose. The sign changes on
// the two north extensions, including the Science Park viaduct.
export function trainPose(path,state,n,schedule){
 const {distance:m,direction:s,stop}=state
 const {route,dir,d}=path.section(m,s),p=path.centre(m,s)
 const {line,south,extension}=path
 const vehicle=line.charCodeAt(0)-66+n
 const seven=formation[(vehicle%5+5)%5]*s
 const fleet=(vehicle%6+6)%6
 const island=islandPlatform(route,stop,dir)
 return {...state,route,dir,d,path,seven,fleet,schedule,x:p.x,z:p.z,dx:p.dx*s,dz:p.dz*s,
  number:line+n+(extension?'':s>0?'out':'in'),island,destination:s>0?south.out:south.in}
}

// A forward pass limits acceleration and a backwards pass establishes
// braking points before stations and curves. Interpolate at constant
// acceleration within each sample, including the sharp Boylston bend.
function run(path,a,b){
 const n=max(2,ceil(abs(b-a)/3.67)),dir=b>a?1:-1,h=abs(b-a)/n
 const speed=new Float64Array(n+1),time=new Float64Array(n+1)
 for(let i=1;i<n;i++){
  const d=a+dir*i*h
  const v=lineSpeed(path,d)
  speed[i]=min(v,sqrt(speed[i-1]**2+2*1.19*h))
 }
 for(let i=n-1;i>0;i--)speed[i]=min(speed[i],sqrt(speed[i+1]**2+2*1.19*h))
 for(let i=1;i<=n;i++)time[i]=time[i-1]+2*h/(speed[i-1]+speed[i])
 function at(t){
  let lo=0,hi=n
  while(lo+1<hi){
   const j=(lo+hi)>>1
   if(time[j]<=t)lo=j
   else hi=j
  }
  const dt=t-time[lo],v=speed[lo],s=v+(speed[hi]-v)*dt/(time[hi]-time[lo])
  return {distance:a+dir*(lo*h+dt*(v+s)*.5),speed:s,direction:dir,opening:0}
 }
 return {duration:time[n],at}
}
function sectionService(start,end){
 return {start,end,interval,visits:[]}
}

function routePlan(path){
 const {south,extension:north,length:L,line}=path
 const end=L+south.length+44
 south.service=sectionService(-44,end-L)
 path.service=sectionService(0,L)
 if(north)north.service=sectionService(northJoin,north.length+44)
 const rows=dir=>{
  const s=south.stops.map(([id,name,a,b])=>[id,name,L+(dir>0?a:b)])
  const r=north?[...river,...north.stops].reverse().map(([id,name,a,b])=>[id,name,northJoin-(dir>0?b:a)]):[]
  const trunk=path.stops.map(([id,name,a,b])=>[id,name,dir>0?a:b])
  const list=[...r,...trunk,...s]
  return dir>0?list:list.reverse()
 }
 path.service.stops=rows
 // Build inbound and outbound runs in one clock. Every train crosses
 // the same distance origin, so even its trailing car follows the turn
 // when the leading cab is already on the other side of the portal.
 const parts=[]
 function part(dir,stops,start,end){
  const legs=[],visits=[]
  let time=0,prev=start
  function add(duration,at){
   legs.push({start:time,end:time+duration,at});time+=duration
  }
  function move(to){
   const leg=run(path,prev,to)
   add(leg.duration,leg.at)
   prev=to
  }
  for(const [id,station,d] of stops){
   move(d)
   const dwell=id==='lech'?15.3:11.6
   visits.push({id,time,d,dir,dwell})
   add(dwell,t=>({distance:d,station,stop:id,direction:dir,age:t,speed:0,opening:clamp(min(t,dwell-t)-.65,0,1)}))
  }
  move(end)
  const p={visits,legs,duration:time,atCenter:visits.find(v=>v.id==='gover').time}
  parts.push(p)
  return p
 }
 const inbound=rows(-1),outbound=rows(1)
 // B & C trains disappear beyond the Government Center platform on
 // a short layover track. Only D & E use the North Station approach.
 const last=north?inbound.pop():null
 if(north)outbound.shift()
 const far=last?last[2]:1041
 const first=part(-1,inbound,end,far),back=part(1,outbound,far,end)
 first.epoch=slot[line]-first.atCenter
 // Alternate the D and E across the viaduct. Set the return times from
 // Government Center first and absorb the difference during layover.
 const arrive=first.epoch+first.duration
 const gap=mod(slot[line]+47-(arrive+back.atCenter))
 const layover=gap<19?gap+interval:gap
 back.epoch=arrive+layover
 if(north){
  north.turn=layover
  const [id,station,d]=last
  const turn={epoch:arrive,duration:layover,visits:[
   {id,d,dir:-1,time:0,dwell:Infinity},{id,d,dir:1,time:layover-11,dwell:11}
  ],legs:[{start:0,end:layover,at:t=>({
   distance:d,direction:t<layover*.46?-1:1,station,stop:id,age:t,
   turn:t<layover*.46?'arrive':'depart',remaining:layover-t,
   opening:clamp(min(t,layover-t)-.85,0,1),speed:0
  })}]}
  parts.push(turn)
 }
 for(const {visits,epoch} of parts){
  for(const v of visits){
   const {d,dir,route}=path.section(v.d,v.dir)
   route.service.visits.push({id:v.id,d,dir,time:epoch+v.time,dwell:v.dwell})
  }
 }
 function trains(now,list,only,metroView=true){
  for(const {epoch,legs,duration} of parts){
   const since=now-epoch
   for(let n=floor(since/interval);since-n*interval<duration;n--){
    const age=since-n*interval
    let i=0,j=legs.length
    while(i<j){
     const mid=(i+j)>>1
     if(age<legs[mid].end)j=mid
     else i=mid+1
    }
    if(i===legs.length)continue
    const step=legs[i],state=step.at(max(0,age-step.start))
    const {distance:m,direction:s}=state
    if(m>end-17||!metroView&&m>23&&m<L-23)continue
    if(only&&only!==path.section(m,s).route)continue
    // Keep the same pair on both sides of a portal and through a
    // turnback. A high-floor Type 7 always travels with a Type 8.
    list.push(trainPose(path,state,n,now-n*interval))
   }
  }
 }
 for(const r of [south,path,north])if(r)r.service.trains=(t,list)=>trains(t,list,r)
 return trains
}

export function timetable(routes){
 const [B,C,D,E,U,M]=routes
 const paths=[central(B),central(C),central(D,U),central(E,M)]
 const plans=paths.map(routePlan)
 function trains(now,list,metroView){
  for(const plan of plans)plan(now,list,null,metroView)
 }
 return {paths,trains}
}
