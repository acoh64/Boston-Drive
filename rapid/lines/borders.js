import {clamp} from '../../roads.js'

const {abs,max}=Math
const width=(d,center)=>clamp((140-abs(d-center))/45,0,1)
export function bounds(path,d){
 const rail=path.offset(d,1)
 if(path.key==='blue'){
  const end=rail+2.56,half=end+(8.45-end)*clamp((94-abs(d-392.82))/41,0,1)
  return [-half,half]
 }
 // Disused island platforms and a third lead remain along the east
 // (negative) edge at both stops under the Northern Expressway.
 const edge=rail+2.56
 const siding=max(width(d,1263.71),width(d,2619.82))
 return [-edge-siding*8.67,edge]
}

// Station roof footprints in the old city model sometimes extend over
// the tracks. Keep stable map IDs but give these sites to the new models.
const lots=[[19824,-184.8],[19825,-211.8],[46889,-165.8],[3198,421.3],[65989,-677.1],
 [59029,-746.8],[60151,-765.4],[58260,-1169.6],[86515,-1111.4],[40442,-984.3],[54725,3644.9],[54726,3655.7]]
export function reserveLines(data,blocks=[]){
 const removed=new Set()
 for(const [id,x] of lots){
  const building=data.buildings[id]
  if(building?.p[0][0]!==x)continue
  building.retired=true
  removed.add(id)
 }
 for(const block of blocks){
  for(let i=block.rows.length-1;i>=0;i--){
   const r=block.rows[i]
   if(!removed.has(r.id))continue
   block.nv-=r.nv;block.facets-=r.nf
   block.rows.splice(i,1)
  }
 }
 return removed
}
