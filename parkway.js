import {course} from './course.js'
import {nearby} from './nearby.js'
import {clamp} from './roads.js'

const {hypot,min,max,abs}=Math
// Ordered ways between the Museum of Science and the BU Bridge. The two
// sides can be separated by an entire park, or share just one guardrail.
export function parkwayRoads(data){
 const r=data.roads
 if(r[9927]?.n!=='Storrow Drive')return
 const joint=r.findIndex(row=>row.p[0][0]===-1231.9&&row.p[0][1]===273.1)
 const west=[9811,9800,9778,9877,9862,9887,9929,9919,9914,9927,10910,10909,10913,10914,8135,8132,8136,8128,8137,8126,8122,5338,5349,5343,5347]
 const east=[5346,5333,5348,5350,8129,8133,8124,8169,8125,joint,8131,8130,10908,10906]
 const north=[10912,10911,10898,9879,9880,9883,9884,9885,9928,9861,9857,9850]
 function lane(ids,dir){
  const path=course(ids.flatMap(i=>r[i].p))
  const spans=[]
  for(const i of ids){
   const road=r[i],d=path.project(...road.p[0]).d
   const w=i<8100||[8122,8129].includes(i)?4.394:
    [10908,10906,8130,8132,8135,8136,10914,10913].includes(i)?5.223:
    [10912,10911,10898,9879,9880,9883,9884,9885,10909,8133,8124].includes(i)?4.629:
    [9919,9914].includes(i)?4.427:[9927,10910].includes(i)?5.748:i===9928?4.814:min(5.28,road.w/2)
   road.w=w*2
   road.parkway={dir,d,lanes:w>5.6?3:2}
   spans.push({d,w,i,road})
  }
  const at=d=>{
   for(let j=spans.length-1;j>=1;j--)if(d>=spans[j].d)return spans[j]
   return spans[0]
  }
  const width=d=>{
   const a=at(d-6),b=at(d+6)
   if(a===b)return a.w
   return a.w+(b.w-a.w)*clamp(.5+(d-b.d)/12,0,1)
  }
  return {...path,at,width,spans,dir}
 }
 return {wb:lane(west,-1),eb:lane(east,1),ne:lane(north,1)}
}
export function parkway(g,plan){
 if(!plan)return
 const {wb,eb,ne}=plan
 const barriers=nearby([],21)
 const oldWall=g.deckWall
 // Keep barriers out of acceleration lanes, merges and branches. A long
 // narrow oriented strip is cheaper than posts along the whole parkway.
 function bar(a,b,r=.172){
  const n=hypot(a.x-b.x,a.z-b.z)
  if(n<.05)return
  barriers.add({x:(a.x+b.x)*.5,z:(a.z+b.z)*.5,n:n*.5,u:(b.x-a.x)/n,v:(b.z-a.z)/n,r})
 }
 const jam=wb.sample(2420.86,2.534,6)
 jam.yaw+=.028
 const lanes=[wb,eb,ne]
 const low=[]
 // Measure each bridge across the pavement itself. A bus under an arch
 // and a car on the upper deck should not share a clearance test.
 function crossing(path,d,high,name,dist=1.39){
  const q=path.sample(d,0,3.1)
  low.push({...q,path,d,high,name,dist,w:path.width(d)})
 }
 crossing(wb,2423.605,3.504,'Gloucester Street')
 crossing(eb,2284.594,3.504,'Gloucester Street')
 crossing(wb,3799.421,3.352,'Silber Way')
 crossing(eb,910.438,3.352,'Silber Way')
 crossing(wb,1927.621,3.658,'Dartmouth Street')
 low.push({...g.trench.lines[0].sample(4.29),path:g.trench.lines[0],high:3.658,name:'Dartmouth Street',dist:1.41,w:5.088,trench:true})
 crossing(wb,411.25,3.504,'Blossom Street')
 crossing(ne,941.5,3.504,'Blossom Street')
 crossing(wb,4284.76,3.65,'BU West')
 crossing(eb,424.238,3.65,'BU West')
 for(const s of g.trench.lines){
  if(s.entrance)low.push({...s.sample(s.entrance),path:s,high:3.048,name:s.id===3?'Berkeley Underpass':'Storrow Tunnel',dist:1,w:s.w,trench:true})
  low.push({...s.sample(s.exit),path:s,high:3.048,name:s.id===3?'Berkeley Underpass':s.id===1?'Storrow Tunnel':'Arlington Street Exit',dist:1,w:s.w,trench:true})
 }
 function stopped(x,z,r){
  if(abs(x-jam.x)>9||abs(z-jam.z)>8)return false
  const X=x-jam.x,Z=z-jam.z
  return abs(X*jam.dz-Z*jam.dx)<1.345+r&&abs(X*jam.dx+Z*jam.dz)<5.348+r
 }
 g.deckWall=(x,z,r,b)=>{
  const prev=oldWall(x,z,r,b)
  if(b||prev!==undefined)return prev
  if(x< -3198||x>622||z< -1439||z>413)return
  if(stopped(x,z,r))return true
  for(const o of barriers.within(x,z,r+6.38)){
   const X=x-o.x,Z=z-o.z
   if(abs(X*o.v-Z*o.u)<r+o.r&&abs(X*o.u+Z*o.v)<r+o.n)return true
  }
 }
 // Align the taper to the road station, even if traffic is spawned partway
 // through this OSM way. Give trucks a full extra metre of clearance.
 const weave=(d,l)=>l+(-2.101-l)*clamp(min((d-2329)/48,(2464-d)/27),0,1)
 g.parkway={wb,eb,ne,bar,stopped,low,lanes,jam,weave}
 return g.parkway
}
