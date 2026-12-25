// Read the same stop clocks the trains use. A run is one continuous
// service in one direction, even where the Green Line changes its local
// coordinate system on the approach to Science Park.
function* services(net,rail){
 for(const {path,clock}of net.all)for(const dir of [1,-1]){
  const rows=clock.schedule(dir).rows.map(({stop,arrive})=>
   ({id:stop.id,name:stop.name,arrive,dir}))
  yield {key:path.key,name:path.name,dir,headsign:path.destination(dir),rows}
 }
 for(const path of rail?.paths||[])for(const dir of [1,-1]){
  const rows=[]
  for(const route of [path.extension,path,path.south]){
   if(!route)continue
   const side=route.north?-dir:dir
   for(const q of route.service.visits)if(q.dir===side){
    const {name}=rail.locations.get(q.id)
    rows.push({id:q.id,name,arrive:q.time,dir:side})
   }
  }
  // Turnback visits at Union and Medford are appended after all other
  // visits, and the first inbound runs start before clock zero.
  rows.sort((a,b)=>a.arrive-b.arrive)
  yield {key:'green',name:'Green '+path.line,branch:path.line,dir,
   headsign:dir>0?path.out:path.in,rows}
 }
}

// Simulated platform arrival to platform arrival, including the starting
// dwell. A change gets a minute for finding the next train. Default to
// the fewest changes. Saving seconds should never send somebody via a
// third line, e.g. Airport → Lechmere via State and Haymarket.
export const changeSeconds=60
function earlier(a,b){
 return !b||a.seconds<b.seconds-.01||Math.abs(a.seconds-b.seconds)<=.01&&
  (a.changes<b.changes||a.changes===b.changes&&a.count<b.count)
}
function simpler(a,b){
 return !b||a.changes<b.changes||a.changes===b.changes&&earlier(a,b)
}

function leg(service,i,j){
 const {rows,key,name,branch,headsign}=service,from=rows[i],to=rows[j]
 return {key,name,branch,headsign,end:rows.at(-1).name,from,to,dir:from.dir,heading:service.dir,
  stops:rows.slice(i,j+1),count:j-i,seconds:to.arrive-from.arrive}
}

export function routeBook(net,rail){
 const lookup=new Map(),departures=new Map()
 const runs=Array.from(services(net,rail))
 for(const run of runs)for(const [i,stop]of run.rows.entries()){
  const {id,name}=stop
  if(!lookup.has(id)){
   lookup.set(id,{id,name,lines:[],branches:[]})
   departures.set(id,[])
  }
  const station=lookup.get(id)
  if(!station.lines.includes(run.key))station.lines.push(run.key)
  if(run.branch&&!station.branches.includes(run.branch))station.branches.push(run.branch)
  departures.get(id).push([run,i])
 }
 const stations=[...lookup.values()].sort((a,b)=>a.name.localeCompare(b.name,'en'))
 // A graph edge is a ride to any later station on this train. In
 // particular we charge nothing for passing portals or intermediate
 // transfer stops, and never splice unrelated branches into one ride.
 function plan(from,to,{fastest=false}={}){
  const before=fastest?earlier:simpler
  if(!lookup.has(from)||!lookup.has(to))return
  const start={from:lookup.get(from),to:lookup.get(from),seconds:0,count:0,changes:0,legs:[]}
  const best=new Map([[from,start]]),ready=new Set([from])
  while(ready.size){
   let at
   for(const id of ready)if(before(best.get(id),at))at=best.get(id)
   const here=at.to.id
   if(here===to)return at
   ready.delete(here)
   const changes=at.legs.length,wait=changes?changeSeconds:0
   for(const [service,i]of departures.get(here)){
    const {rows}=service
    for(let j=i+1;j<rows.length;j++){
     const dest=rows[j].id,seconds=at.seconds+wait+rows[j].arrive-rows[i].arrive
     const count=at.count+j-i
     if(!before({seconds,changes,count},best.get(dest)))continue
     best.set(dest,{from:start.from,to:lookup.get(dest),seconds,changes,count,
      legs:[...at.legs,leg(service,i,j)]})
     ready.add(dest)
    }
   }
  }
 }
 return {stations,lookup,plan}
}
