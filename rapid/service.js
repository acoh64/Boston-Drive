import {clamp} from '../roads.js'
import {carPose} from './red.js'

const {abs,min,max,sqrt,atan2,ceil,floor}=Math
export const mph=2.236936
export const brakeRate=1.11
const wrap=(v,len)=>((v%len)+len)%len
const ease=v=>v*v*(3-2*v)
const acc=1.031
const eps=.0001
export const stopMark=(stop,dir)=>stop.mark?.(dir)??stop.d
const dwell=s=>s.id==='aport'?19.23:s.id==='pktrm'||s.id==='sstat'?16.1:s.id==='chmnl'?13.48:11.91
export function doors(t,length){
 return ease(clamp(min(t-.51,length-1.11-t)*.81,0,1))
}

// Compute a braking envelope over the actual curves and measured distance
// between station centres. The automatic service and the player's ATO
// warning band use exactly the same limits.
export function speedLimit(path,d){
 const a=path.sample(d-14),b=path.sample(d+14)
 const radius=28/max(.001,abs(atan2(b.dz*a.dx-b.dx*a.dz,b.dx*a.dx+b.dz*a.dz)))
 let limit=radius<92?15:radius<157?20:radius<255?25:radius<399?30:radius<588?35:40
 if(path.zone)limit=min(limit,path.zone(d))
 return limit/mph
}
function bound(a,key,value){
 let l=0,r=a.length-1
 while(l+1<r){
  const m=(l+r)>>1
  if(a[m][key]<=value)l=m;else r=m
 }
 return a[l]
}
export function segment(path,source,dest){
 const dir=Math.sign(dest.d-source.d),from=stopMark(source,dir),to=stopMark(dest,dir),distance=abs(to-from)
 const count=ceil(distance/3.6),step=distance/count
 const points=[]
 for(let i=0;i<=count;i++){
  const d=from+step*i*dir,limit=speedLimit(path,d)
  points.push({i,d,s:i*step,limit,v:i===0||i===count?0:limit,t:0})
 }
 // Inspect the next block, not a single sample at a bend. Avoid pulsing
 // the traction contactor as the survey toggles between adjoining bands.
 for(const p of points){
  let limit=p.limit
  for(let k=max(0,p.i-4);k<min(points.length,p.i+14);k++)limit=min(limit,points[k].limit)
  p.v=min(p.v,limit)
 }
 for(let j=count-1;j>=0;j--){
  const p=points[j],v=points[j+1].v
  p.v=min(p.v,sqrt(v*v+2*brakeRate*step))
  p.safe=p.v
 }
 for(let i=1;i<=count;i++){
  const a=points[i-1],p=points[i]
  p.v=min(p.v,sqrt(a.v*a.v+2*acc*step))
  p.t=a.t+2*step/(a.v+p.v)
  a.accel=(p.v-a.v)/(p.t-a.t)
 }
 const total=points[count].t
 function sample(seconds){
  const p=bound(points,'t',clamp(seconds,0,total)),dt=clamp(seconds,0,total)-p.t
  return {d:p.d+dir*(p.v+.5*p.accel*dt)*dt,speed:max(0,p.v+p.accel*dt),power:p.accel/acc,limit:p.limit}
 }
 function signal(d){
  const s=clamp(dir*(d-from),0,distance)
  const p=points[min(count-1,floor(s/step))],q=points[p.i+1]
  const k=(s-p.s)/step
  return {limit:p.limit,advice:sqrt(max(0,p.safe*p.safe*(1-k)+(q.safe||0)**2*k)),distance:dir*(to-d)}
 }
 return {source,dest,dir,distance,total,points,sample,signal}
}
export function timetable(path,dir){
 const stops=dir>0?path.stops:path.stops.slice().reverse()
 const runs=stops.map((stop,i)=>i+1<stops.length?segment(path,stop,stops[i+1]):null)
 let elapsed=0
 const rows=stops.map((stop,i)=>{
  const arrive=elapsed,length=dwell(stop),leave=arrive+length
  elapsed=leave+(runs[i]?.total||0)
  return {i,stop,d:stopMark(stop,dir),arrive,leave,length,run:runs[i]}
 })
 const byId=new Map(rows.map(r=>[r.stop.id,r]))
 function frame(sec,id=0){
  const time=clamp(sec,0,elapsed)
  const row=time>=rows.at(-1).arrive?rows.at(-1):bound(rows,'arrive',time)
  const {i,stop,arrive,leave,length,run}=row
  const next=rows[i+1],t=time-arrive,moving=time>leave&&!!next
  const d=row.d
  return {id,dir,time,row,at:moving?null:stop,next:next?.stop,previous:stop,stop:moving?next.stop.name:stop.name,
   destination:path.destination(dir),t,dwell:length,eta:moving?next.arrive-time:0,side:stop.side(dir),
   opening:moving?0:doors(t,length),finished:!next&&t>1.9,
   ...(moving?run.sample(time-leave):{d,speed:0,limit:0,power:0})}
 }
 // Invert stationing monotonically. Used for the nearest train and the
 // time on the other platform when a rider changes direction.
 function timeAt(d){
  const first=rows[0],last=rows.at(-1)
  if((d-first.d)*dir<=0)return 0
  if((d-last.d)*dir>=0)return last.arrive
  const row=rows.find((r,i)=>r.run&&(rows[i+1].d-d)*dir>=0)
  const q=bound(row.run.points,'s',(d-row.d)*dir)
  const ds=max(0,(d-q.d)*dir)
  return row.leave+q.t+2*ds/max(eps,q.v+sqrt(max(0,q.v*q.v+2*q.accel*ds)))
 }
 return {rows,byId,frame,timeAt,dir,total:elapsed}
}
export function consist(path,t){
 // Both the centre and the east platform serve Oak Grove trains here.
 if(t.at?.id==='sull'&&t.dir<0)t.side=0
 // At Bowdoin only the leading four cars reach the Wonderland platform.
 if(t.at?.kind==='wedge'&&t.dir<0)t.doorMask=[true,true,true,true,false,false]
 t.cars=[]
 for(let i=0;i<6;i++)t.cars.push(carPose(path,t.d+t.dir*(2.5-i)*path.spacing,t.dir))
 return t
}

export function railwayClock(path){
 const south=timetable(path,1),north=timetable(path,-1)
 const schedule=dir=>dir>0?south:north
 const reference=path.lookup.get(path.reference||'chmnl')||path.stops[0]
 const cycle=path.headway||164,offset=dir=>dir>0?0:37
 const phase=dir=>schedule(dir).byId.get(reference.id).arrive+offset(dir)
 let clock=-24
 function focus(stop,dir,after=0){
  const a=schedule(dir).byId.get(stop.id)
  clock=a.arrive+after-phase(dir)
  return a
 }
 function fixed(dir){return schedule(dir).frame(clock+phase(dir),dir)}
 function arrival(stop,dir){
  const a=schedule(dir).byId.get(stop.id)
  const t=wrap(clock+phase(dir)-a.arrive,cycle)
  return {dwell:a.length,t,eta:t<=a.length?0:cycle-t}
 }
 function nearest(d,dir){
  const table=schedule(dir),time=clock+phase(dir)
  const i=Math.round((time-table.timeAt(d))/cycle)
  const sec=time-i*cycle
  // A train can turn at the end of the playable line. Leave a gap
  // between the last arrival and the next departure on that track.
  if(sec<0||sec>table.total)return null
  return table.frame(sec,dir*(1+abs(i)*2+(i<0?1:0)))
 }
 function skip(t){
  const at=schedule(t.dir).rows[t.row.i+1]
  if(!at)return
  const left=at.arrive-t.time
  // Keep enough approach for both the transfer and door-side announcements.
  // Key repeat or a second tap can precede the next render. Resolve
  // against this exact trip row once, even for two events in one frame.
  clock=max(clock,at.arrive+(left>9.61?-8.94:1.55)-phase(t.dir))
 }
 return {south,north,cycle,get time(){return clock},advance(dt){clock+=dt},focus,schedule,fixed,arrival,nearest,skip}
}
