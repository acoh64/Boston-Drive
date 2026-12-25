// Combine station locations, not trains. A transfer is one named pin on
// the map, retaining a separate platform and driving destination per line.
const {hypot,ceil}=Math
const trim=s=>s.toLowerCase().replace(/[.'’]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
 .replace(/ (?:station|t stop)$/,'').replace(/ sq(?:uare)?$/,'').replace(/ st$/,' street')
const variants={
 alfcl:'alewife brook parkway garage',
 knncl:'kendall mit cambridge center main street',
 chmnl:'charles mgh mass general hospital charles circle',
 pktrm:'park street boston common',
 dwnxg:'downtown crossing dtx washington summer',
 sstat:'south station south terminal',
 jfk:'jfk umass columbia dorchester',
 astao:'assembly square assembly row somerville',
 sull:'sullivan square charlestown',
 ccmnl:'bunker hill community college bhcc',
 north:'td garden causeway bostons north station',
 haecl:'haymarket boston public market',
 state:'state street old state house financial district',
 chncl:'chinatown washington essex',
 tumnl:'tufts medical center theatre district',
 bbsta:'back bay station dartmouth copley',
 masta:'mass ave massachusetts avenue symphony hall',
 rugg:'northeastern university ruggles station',
 aport:'logan airport east boston boston logan',
 mvbcl:'maverick square east boston eastie',
 aqucl:'new england aquarium waterfront long wharf',
 gover:'government center city hall plaza',
 bomnl:'bowdoin square beacon hill'
}
function routeLine(path,first,last,key){
 const n=ceil((last-first)/17),dots=[]
 for(let i=0;i<=n;i++){
  const {x,z}=path.sample(first+(last-first)*i/n)
  dots.push({x,z})
 }
 return {dots,metro:!path.outdoor((first+last)*.5),line:key,color:path.mapColor}
}
function stations(network,key){
 const {path,gates}=network
 const start=path.stops[0].d,end=path.stops.at(-1).d
 const cuts=[start,...path.tunnels.flat().filter(d=>d>start&&d<end),end].sort((a,b)=>a-b)
 const routes=cuts.slice(1).map((d,i)=>routeLine(path,cuts[i],d,key))
 const stops=path.stops.map(s=>{
  const dir=s.d===end?-1:1
  const street=gates.park(s,dir)
  const term=trim(s.name)
  return {id:s.id,x:s.x,z:s.z,name:s.name,street,dir,metro:!s.outdoor,
   term,matches:[term,variants[s.id]||''],key,network,badges:[key]}
 })
 return {key,routes,network,stops}
}
function nearest(point,limit,options){
 let pick
 for(const s of options){
  const d=hypot(s.x-point.x,s.z-point.z)
  if(d<limit){limit=d;pick=s}
 }
 return pick
}
export function combinedChart(g,green){
 const lines=[stations(g.rapid,'R'),...(g.rapid.other||[]).map(t=>stations(t,t.letter))]
 const lineMap=new Map(lines.map(l=>[l.key,l]))
 const paths=[...green.paths,...lines.flatMap(l=>l.routes)]
 const byId=new Map(green.stops.map(p=>[p.id,{...p,badges:[...p.badges]}]))
 const opts=new Map()
 for(const {stops,key} of lines){
  for(const stop of stops){
   const transfer=byId.get(stop.id)
   const here=transfer||{...stop,badges:[]}
   if(!transfer)byId.set(stop.id,here)
   here.badges.push(key)
   if(!opts.has(here.id))opts.set(here.id,new Map())
   opts.get(here.id).set(key,stop)
  }
 }
 const stops=[...byId.values()].sort((a,b)=>a.name.localeCompare(b.name))
 const variant=(pin,branch)=>opts.get(pin?.id)?.get(branch)||pin
 const list=key=>!key?stops:lineMap.get(key)?.stops.map(s=>byId.get(s.id))||green.list(key).map(s=>byId.get(s.id))
 function search(text){
  const raw=trim(text.replace(/^(mbta |t stop )/i,''))
  if(raw.length<2)return []
  const hits=new Map()
  if(!lines.some(a=>raw.startsWith(trim(a.network.path.name))))for(const p of green.search(text)){
   hits.set(p.id,{pin:byId.get(p.id),line:'',rank:p.term.startsWith(raw)?0:2})
  }
  if(!/^green line/i.test(raw))for(const {stops,network,key} of lines){
   const title=trim(network.path.name)
   const explicit=raw.startsWith(title)||raw.endsWith(title)
   const q=trim(raw.replace(title,''))
   if(q.length<2&&!explicit)continue
   for(const p of stops){
    const rank=!q?1:p.term===q?-2:p.term.startsWith(q)?0:p.term.includes(q)?1:p.matches.some(a=>a.includes(q))?3:4
    if(rank<4&&(explicit||!hits.has(p.id)))hits.set(p.id,{pin:byId.get(p.id),rank,line:explicit?key:''})
   }
  }
  return [...hits.values()].sort((a,b)=>a.rank-b.rank)
 }
 const label=branch=>lineMap.get(branch)?.network.path.name
 const color=branch=>lineMap.get(branch)?.network.path.mapColor
 const badges=pin=>[...new Set(pin.badges.map(b=>label(b)||'Green Line'))]
 function suggest(text,branch){
  return search(text).map(({pin,line})=>{
   const next=line||(pin.badges.includes(branch)?branch:'')
   const titles=badges(pin)
   return {pin,line:next,area:titles.length===1&&titles[0]==='Green Line'?titles[0]+' · '+pin.badges.join(' '):titles.join(' + ')}
  })
 }
 return {paths,stops,variant,list,suggest,label,color,badges,byId,
  keys:[...lineMap.keys()],entrance:green.entrance,
  nearest:(a,limit=Infinity,all=stops)=>nearest(a,limit,all)}
}
