// Export actual road widths, connections, bridges and medians used by
// landscape.js. The curb builder works on the occupied asphalt footprint,
// even around a tiny triangle or a five-way intersection.
import {widthPlan} from './widths.js'
import {paving} from '../../streets/asphalt.js'
import {world} from '../river/map.js'
import {writeFileSync} from 'node:fs'
import {beaconHill} from '../../roads.js'
import {resolve} from 'node:path'

const {data,g}=await world({streets:false})
const fits=widthPlan(g,process.argv[2])
const lines=[],nodes=[],city=data.districts.find(t=>t.name==='Cambridge').p
for(const n of g.nodes){
 if(n.deck||!n.edges.some(s=>!s.bridge))continue
 if(g.cambridge(n.x,n.z)&&!n.edges.some(s=>s.road.b||s.road.u))continue
 const {x,z,w}=n.asphalt||n
 nodes.push([x,z,w])
}
for(const s of g.segments){
 if(s.bridge)continue
 const {a,b,w,road:r}=s,x=(a.x+b.x)*.5,z=(a.z+b.z)*.5
 if(g.cambridge(x,z)&&!r.b&&!r.u&&!r.slip&&!r.damDrive)continue
 // Highways contribute to the union, but not to sidewalk generation.
 const skip=r.b||r.u||r.damDrive||r.slip||r.parkway||s.tube||/motorway|trunk/.test(r.t)||
  /^(Airport Road|Terminal B|Science Park|Day Boulevard Ramp)$/.test(r.n)||r.t==='service'
 const start=paving(s,0),end=paving(s,s.len)
 lines.push([start.x,start.z,end.x,end.z,start.w,skip?0:beaconHill(x,z)?3:g.city(x,z)==='Somerville'?2:1,
  end.w,s.dx,s.dz])
}
writeFileSync(resolve(process.argv[2],'outlines.json'),JSON.stringify({lines,nodes,city,limit:data.driveArea,fits:[...fits]}))
console.log(lines.length,'sections and',nodes.length,'junctions outside Cambridge')
