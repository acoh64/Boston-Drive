import {axis,profile} from './decks.js'
import {course} from './course.js'
import {interchange} from './bowker.js'
import {clamp} from './roads.js'

const {min,abs,max,hypot}=Math
export const craigie=axis(486.83,-1463.281,547.5,-1421.5)
export const launchAxis=axis(680.56,-1731.63,697.41,-1714.7)
export const spine=axis(896.3,-1723.8,1102,-1478.2)
export const entry=course([[529,-1811.7],[544.9,-1821.7],[561.4,-1834.5],[567.4,-1837.3],[573.7,-1837.1],
 [580.1,-1833.8],[636.1,-1784.6],[641.3,-1779.6],[645.1,-1774.8],[658.6,-1755.9],[664.4,-1747.6],[670.3,-1740.5],
 [675.4,-1735.6],[680.56,-1731.63]])
export const pickup=course([[-281,.961],[-272,2.077],[-262,6.474],[-247,13.114],[-231,16.091],
 [-107,16.091],[-83,16.762],[-69,17.421],[-57,16.77],[-49,13.706],[-45.868,8.643],[-43.88,3.691]].map(q=>craigie.point(...q)))
const points=line=>line.points.map(p=>[p.x,p.z])
export const duckGate={x:399.51,z:-1488.11,yaw:-1.476}
export const inNorth=(x,z)=>x>324&&x<790&&z> -1915&&z< -1320
export const lockZone=(x,z)=>x>324&&x<552&&z> -1524&&z< -1297
const ease=t=>clamp(t,0,1)**2*(3-2*clamp(t,0,1))

// Cut back two bridge footprints (the span in the slip was originally a
// building) and replace the locks with custom masonry and steel.
export function basinRoads(data,buffer,blocks=[]){
 const lots=data.buildings
 const retired=new Set([73223,71222,67802,71013])
 for(const block of blocks){
  block.rows=block.rows.filter(r=>{
   if(!retired.has(r.id))return true
   lots[r.id].retired=true
   block.facets-=r.nf;block.nv-=r.nv
   return false
  })
 }
 // Keep the footprints as collision solids below the station and at
 // the lock house, with the street geometry supplied separately.
 if(blocks.length){
  for(let i of [67802,71013,71222])if(lots[i])lots[i].retired=false
  for(let i of [10986,10987,14308,14309])if(lots[i])lots[i].handBuilt=true
 }
 const museum=new Set([67742,67762,67800,67803,67775,67788,67838,68318])
 for(const block of blocks)block.rows=block.rows.filter(r=>{
  if(!museum.has(r.id))return true
  block.facets-=r.nf;block.nv-=r.nv
  return false
 })
 const roads=data.roads
 if(roads[9871].n!=='Charles River Dam Road'||roads[9229].n!=='Education Street')throw Error('Lower basin roads changed')
 roads[9871].w=16.2;roads[9871].damDrive=true
 const service=(line,w,n,slip=false)=>{
  const p=points(line)
  if(slip)p.pop()
  roads.push({p,w,n,t:'service',o:0,b:0,slip})
 }
 service(entry,9.71,'North Point',true)
 service(pickup,9.344,'Science Park')
 // A tapered opening about the ramp axis. Widen the narrow canal enough
 // to leave a little rudder room between the granite wing walls.
 const water=data.water[16],k=water.findIndex(p=>p[0]===709.1&&p[1]===-1702.5)
 if(k<0)throw Error('North Point slip changed')
 water.splice(k,11,...[[42,-6.39],[39,-6.94],[28,-7.13],[7,-4.98],[0,-4.63],[0,4.63],[9,4.86],[25,6.75],[32,7.76],[35,9.18]].map(q=>launchAxis.point(...q)))
 // The metro DEM is interpolated between the road grades, and otherwise
 // pulls river water up to the deck. Use local zero in the dredged channel.
 const cm=new Uint16Array(buffer)
 for(let i=23;i<=72;i++)for(let j=-154;j<=-97;j++){
  const x=12*i,z=12*j,index=i+656+1200*(660+j)
  const u=craigie.dist(x,z),v=craigie.side(x,z)
  const d=launchAxis.dist(x,z),l=abs(launchAxis.side(x,z))
  let y=cm[index]*.01
  if(u> -92&&u<90&&v>=-59&&v<179){
   if(v< -28&&v> -57)y*=ease((-v-45)/15)
   if(abs(u)<38)y*=ease((abs(u)-24)/14)
   if(abs(u)>29&&abs(u)<80&&abs(v)<26)y+=max(0,1.805-y)*ease((abs(u)-29)/17)*ease((80-abs(u))/12)*ease((26-abs(v))/10)
  }
  if(d> -59&&d<96&&l<76){
   const shore=profile([[-59,3.31],[-33,2.864,-.019],[-16,1.181,-.139],[-8,.115,-.047],[-4,0]],d)
   y+=(shore-y)*ease((d+59)/23)*ease((76-l)/51)*ease((96-d)/39)
  }
  if(x>474&&z< -1394&&z> -1772&&v< -34&&d>7){
   const distance=min((x-474)/61,(-1394-z)/24,(z+1772)/52,(-34-v)/41,(d-7)/34)
   y*=1-ease(distance)
  }
  cm[index]=Math.round(y*100)
 }
 const s=pickup.sample(pickup.length-39)
 return {entry,pickup,origin:{x:s.x,z:s.z,yaw:s.yaw+Math.PI},ramp:launchAxis,gate:duckGate}
}

// The road runs over the old lock. Use one deck for both carriageways
// and provide actual clearance below the steel, including the camera.
function drawbridge(g,roads){
 const a=-81.51,b=59.473
 const {dist,side}=craigie
 function limits(d){
  const v=clamp((-d-57)/24.5,0,1)
  return [-8.982+4.426*v,8.982-2.462*v]
 }
 const grade=[[-82,1.292,.022],[-65,2.44,.091],[-35,4.598,.049],[-17,5.144,.016],[3,5.257],
  [19,5.11,-.027],[34,4.257,-.082],[60,1.815,-.062]]
 const height=(x,z)=>{
  const d=dist(x,z),fade=ease(min(d-a,b-d)/14)
  const h=g.height(x,z)
  return h+max(0,profile(grade,d)-h)*fade
 }
 const contains=(x,z,m=0)=>{
  if(x<399-m||x>551+m||z< -1531-m||z> -1412+m)return false
  const d=dist(x,z),[left,right]=limits(d),v=side(x,z)
  return d>=a&&d<=b&&v>left-m&&v<right+m
 }
 function wall(x,z,r,walk){
  const d=dist(x,z),v=side(x,z),[l,h]=limits(d)
  return d>-41.36&&d<37.99&&abs(v)<.383+r||d>a+5&&d<b-5&&(v<l+r-(walk?2.332:0)||v>h-r+(walk?2.332:0))
 }
 const b0={...craigie,name:'Craigie Bridge',a,b,height,limits,wall,contains,walk:true}
 const members=new Set([9872,9905,9953,9954,9860,9894].map(i=>roads[i]))
 for(const s of g.segments)if(members.has(s.road))s.bridge=b0
 return b0
}
export function northDecks(g,data,basin,extend){
 const roads=data.roads
 const ramp=(name,arms)=>interchange(g,roads,name,arms)
 // The three bundles of roadways cross in plan. Each has its own
 // collision surface so turning down Education Street stays at grade.
 const main=(d,n,x,z)=>profile([[-560,2.68],[-368,12.46,.041],[-175,22.675,.045],[-71,25.148,.012],[32,25.726],
  [96,24.455,-.038],[211,17.621,-.071],[320,7.944,-.081],[415,2.318]],spine.dist(x,z))
 const connectorY=(d,n,x,z)=>profile([[-486,3.366],[-339,7.63,.067],[-239,13.843,.041],[-165,17.014,.014],[-55,18.238],
  [57,18.222],[161,15.005,-.052],[247,10.366,-.052],[277,8.433]],spine.dist(x,z))
 const river=(d,n,x,z)=>{
  const y=connectorY(d,n,x,z),t=ease((x-915)/26)*ease((z+1513)/63)
  const target=profile([[-1513,8.437],[-1438,8.386,.006],[-1390,7.048,-.059],[-1342,3.099]],z)
  return y*(1-t)+t*target
 }
 const branch=(d,n,x,z)=>{const y=profile([[401,4.85],[439,7.9,.105],[490,12.121,.03],[562,12.584],[602,12.739],[657,14.269],[716,13.024],[803,10.702],[889,8.832],[1002,4.056],[1034,2.804]],x)
  const base=g.height(x,z)
  return base+(y-base)*ease((z+1923)/95)*ease((1045-x)/107)
 }
 const low=ramp('North Point ramps',[
  [[9934],3.1,true,false,branch],
  [[9962,9963,9921],6.468,true,true,branch],
  [[9920,9961,9964,9960],6.137,true,true,branch],
  [[9933],3.091,true,false,branch]
 ])
 const rise=(fn,entry,exit)=>(d,n,x,z)=>{
  const y=g.height(x,z),t=ease(min(entry?d/entry:1,exit?(n-d)/exit:1))
  return y+(fn(d,n,x,z)-y)*t
 }
 const connector=ramp('Leverett Circle Connector',[
  [[9925,9981,9972,9982,9976,9922],5.96,true,true,rise(river,120,203)],
  [[9978,9983,9970,9980,9977],5.861,true,true,rise(river,84,126)],
  [[9966],3.058,true,false,rise(river,233,0)],
  [[9965],3.072,false,true,rise(river,0,171)],
  [[9984,9968],3.363,true,false,(d,n,x,z)=>g.height(x,z)+(river(d,n,x,z)-g.height(x,z))*ease(d/40)]
 ])
 const express=extend?.(g,roads,spine,main,rise,ramp)
 const zak=express?.[0]??ramp('Leonard P. Zakim Bridge',[
  [[9975,9971,9974,9923],8.948,true,true,main],
  [[9918,9988,9987],8.867,true,true,main],
  [[9425,9967,9985],5.181,true,true,rise(main,96,140)],
  [[9969],3.029,true,false,main],
  [[9989],5.994,false,true,rise(main,0,150)],
  [[9990,9973],5.763,true,false,rise(main,213,0)]
 ])
 const turn=ramp('Rutherford Avenue ramp',[
  [[9509,9935,9456],3.271,true,true,(d,n,x,z)=>g.height(x,z)+(17.319-g.height(x,z))*ease(min(d,n-d)/172)]
 ])
 const dam=drawbridge(g,roads)
 g.north=Object.assign(basin,{low,connector,zak,main,dam})
 const decks=[low,connector,...express||[zak],turn,dam]
 g.north.express=express
 g.north.decks=decks
 g.north.ramps=decks.slice(0,-1)
 g.north.clip=(x,z)=>{
  if(z> -1307||z< -1910||x<195||x>1115)return false
  return g.water.contains(x,z)||dam.contains(x,z,3.25)||x>606&&x<794&&z< -1680&&z> -1769
 }
 g.extraDecks=decks
 return g.north
}


// Adapt the two layers of OSM cycleway and the short park footbridge
// to the same deck graph as the crossings along the Esplanade.
export function northPaths(g,make,routes){
 const add=(name,w,nodes,grade,posts,link=false)=>{
  const r=make(g,{name,w,style:'north',nodes,link},{grade,posts})
  routes.push(r)
  return r
 }
 const girder=add('North Bank Bridge',2.161,
  [[559.7,-1731.2],[573,-1734.8],[585.3,-1736.9],[599,-1737.8],[613.2,-1737.1],[624.1,-1735.7],[633.1,-1734.4],[641.9,-1733.2],
   [650.7,-1732.3],[660.3,-1731.8],[670.2,-1731.7],[681.1,-1731.8],[691.1,-1732.3],[700.6,-1733],[710.8,-1734.1],[721,-1735.6],
   [732.9,-1737.8],[743,-1739.6],[753,-1741.2],[762,-1742.2],[771.2,-1743.2],[781.6,-1744.1],[798.6,-1745.4],[814.7,-1745.8],
   [827,-1745.4],[836.3,-1745],[849.3,-1743.8],[859.6,-1743],[864.6,-1742.3],[876.3,-1741],[881.6,-1742.2]],
  [[0,'first',.047],[61.2,5.724,.052],[136,8.506],[224,7.202,-.042],[286,3.638,-.056],[Infinity,'last',-.053]],
  [26.41,65.206,94.001,150.225,188.93,226.14,274.1,302.78])
 const slip=add('North Point Park',2.056,
  [[598,-1725.5],[618.8,-1725.6],[632.1,-1723.8],[641.7,-1721.4],[654.3,-1717.7],[661.3,-1714.9],[677.4,-1706.2],
  [680.9,-1704.2],[684.5,-1703.3],[688.3,-1703.5],[697.6,-1704.7],[709.6,-1705.9],[720.5,-1706.6],[737,-1708.6],[744.1,-1713.7],[750.33,-1722.8]],
  [[0,'first',.028],[52,2.844,.049],[102,4.802],[119,4.674,-.054],[Infinity,'last',-.072]],
  [16,36,63,82,92.3,124.8,137,149])
 const at=slip.project(654.3,-1717.7).d
 const path=add('North Point lagoon',1.316,[[654.3,-1717.7],[652.6,-1713.1],[647.8,-1700.9],[646.2,-1698.8],[642.7,-1695.4],[640.7,-1693.9]],
  [[0,slip.y(at)],[11,3.043,-.087],[Infinity,'last',-.066]],[4.9,18.12],true)
 path.links.push({d:0,route:slip,at})
 slip.links.push({d:at,route:path,at:0})
 g.north.paths={girder,slip,path}
}
