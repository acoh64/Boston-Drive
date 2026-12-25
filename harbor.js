// OSM centerlines, building outlines and land cover in the same projection
// as city.json. Keep all existing indices stable for bespoke street art.
export function districts(data,extra){
 if(data.roads.includes(extra.roads[0]))return
 data.airport=extra.airport
 data.coverage=extra.coverage
 data.driveArea=extra.driveArea
 for(const r of data.roads){
  const [x,z]=r.p[0],end=r.p.at(-1)
  if(r.n==='Massachusetts Avenue'&&x<=-1047&&x>-1300&&z>=744&&end[1]>z)r.n='Boylston Street'
  if(!r.n&&(end[0]===2540.2&&end[1]===670.1||x===2616.5&&z===634))r.n='I-90'
 }
 // Verified directions from the Massachusetts street extract. In
 // particular the southbound Brookline pair feeds Reid Rotary, including
 // the 47 bus. Preserve indices relied on by building and bridge details.
 for(const id of [909,926,931,932,2021,3512,3513,5168,5259,9469])
  data.roads[id].p.reverse()
 // Explicitly tagged two-way sections on Harvey, Everett, Banks, Franklin,
 // State and Main. Do not infer two-way traffic from absent tags alone.
 for(const id of [728,3589,4049,4050,4125,4126,6933,7498])
  data.roads[id].o=0
 data.roads.push(...extra.roads)
 // These two cut-and-cover exits pass below crossing roads. Keep them
 // underground for a few more metres to clear the *entire* surface street.
 for(const t of extra.roads.filter(r=>r.subway)){
  const end=t.p.at(-1)
  const link=data.roads.find(r=>!r.subway&&r.p[0][0]===end[0]&&r.p[0][1]===end[1])
  if(!link||Math.abs(end[0]-4167.3)>.01&&Math.abs(end[0]-2616.5)>.01)continue
  const [x,z]=link.p[1],amount=end[0]>3000?.48:.79
  link.p[0]=t.p[t.p.length-1]=[end[0]+amount*(x-end[0]),end[1]+amount*(z-end[1])]
 }
 for(const b of extra.buildings)data.buildings.push(b.terminal?{...b,handBuilt:true}:{...b})
 data.parks.push(...extra.parks)
}
