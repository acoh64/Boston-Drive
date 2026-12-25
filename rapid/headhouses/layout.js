import {cutFront,host} from '../../places/entry.js'
import {aperture,roofOpenings} from '../../storrowTunnel.js'
import {entries as red} from '../entrances/layout.js'

// Local +z comes out of the station, +x points to the right as you go in.
// Inset doorways belong to the existing buildings. Only a standalone
// pavilion or a projecting lobby adds a collision polygon to the map.
const {abs,hypot,sin,cos,atan2,max,floor}=Math
function door(x,z,nx,nz,pitch=.138,turn=0){
 const m=hypot(nx,nz),u=nz/m,v=-nx/m
 return {x,z,u,v,yaw:atan2(nx,nz)+turn,pitch,at:(a,d)=>[x+u*a-v*d,z+v*a+u*d]}
}
function hall(p,w,d,well){
 p.w=w;p.d=d
 if(well){
  const [span,lead,length,mid=0]=well
  p.well=[mid-span/2,mid+span/2,-lead-length,-lead]
 }
 return p
}
// The two MBTA door records at the Old State House are opposite
// openings into one basement. Preserve the surveyed long axis. The
// recessed doors leave space to step clear of traffic on State Street.
export const house=door(1441.79,-525.57,.06293,.998019)
function oldStateGate(s){
 const x=house.at(14.19,s*4.496)
 return hall(door(...x,-s*house.v,s*house.u,s>0?.243:.254,s>0?-.379:.077),3.82,4.496)
}
export const entries={
 north:{
  // The Hub's north, east and west concourse exits are inside its
  // large survey shell. Route to each public passage mouth instead.
  causewaye:hall(door(1198.363,-1291.769,-.762,.647,.342,-.607),5.617,.591,[4.23,1.197,6.918]),
  causeways:hall(door(1194.273,-1277.967,.778,-.628,.176,.268),6.699,.719),
  valenti:hall(door(1269.431,-1181.551,.653,.757,.16,-.683),6.171,1.063,[4.617,1.218,7.071]),
  crcanal:door(1135.423,-1293.472,.587,.81,.157,-.622),
  tdgarden:door(1161.484,-1312.366,.587,.81,.128,-.338),
  crcauseway:hall(door(1134.167,-1387.983,.677,-.736,.153,-.172),8.821,1.521),
  crcausewayw:hall(door(1015.185,-1294.974,-.818,.575,.143,.229),7.196,1.095),
  crnashua:hall(door(1002.395,-1313.415,-.818,.575,.154,.272),4.954,.893)
 },
 haecl:{
  congress:hall(door(1414.249,-886.257,-.856,.517,.169,.256),10.754,1.37),
  busway:hall(door(1388.661,-985.792,.539,.842,.134,-.193),15.42,10.269,[5.287,2.783,6.876])
 },
 chncl:{
  // The southbound lift has its own door west of the CVS on Boylston.
  // Opposite platforms are reached on the Washington St side of Essex.
  fhelevator:hall(door(980.292,176.959,.151,.989,.28,-.64),4.048,.681),
  foresthills:hall(door(1011.484,168.961,-.053,.999,.231,.111),3.859,.873,[2.965,.936,6.018]),
  ogelevator:hall(door(1032.221,152.478,-.999,-.037,.204,-.74),8.612,.773,[4.216,.998,7.416,-1.429]),
  ogessex:hall(door(1026.165,194.291,-.975,-.223,.243,.199),4.814,.774,[3.712,.871,7.042])
 },
 tumnl:{
  tremont:hall(door(797.397,589,-.985,-.17,.203,.127),6.124,3.483,[4.613,1.192,7.658]),
  washington:hall(door(902.104,499.301,-.198,.98,.209,.148),13.904,1.677,[7.872,1.667,8.726,-1.041])
 },
 bbsta:{
  // Keep the two portals flanking Dartmouth's existing timber hall.
  dartmn:door(-74.014,713.413,-.939,.344,.253,.388),
  dartms:door(-64.324,739.85,-.939,.344,.228,-.36),
  buswayn:hall(door(26.571,705.525,.9965,-.084,.186,.341),5.502,2.342),
  busways:hall(door(28.425,727.529,.9965,-.084,.177,-.363),5.501,2.355),
  garage:hall(door(4.611,703.66,-.079,-.997,.18,-.279),6.871,1.172),
  underpass:hall(door(-125.232,755.221,0,1,.182,.429),7.642,1.127,[5.876,1.168,7.529])
 },
 state:{
  cityhall:hall(door(1426.855,-603.627,-.994,.109,.173,-.291),6.05,1.411,[4.907,1.185,7.601]),
  congress:hall(door(1507.854,-566.463,-.529,.849,.227,.204),7.938,1.461,[4.112,1.193,7.465,-1.232]),
  exchange:hall(door(1518.812,-487.944,-.971,.243,.211,-.583),6.681,.914,[3.063,1.134,7.854,-1.101]),
  meeting:hall(door(1366.486,-349.784,-.805,-.594,.193,.388),4.056,8.923,[2.742,1.083,7.278]),
  water:hall(door(1444.926,-387.833,.998,.058,.228,.334),6.829,1.379,[5.182,1.078,7.968]),
  state:oldStateGate(-1),devonshire:oldStateGate(1)
 },
 mvbcl:{
  square:hall(door(2922.61,-1689.8,.489,-.872,.192,.08),11.734,20.581,[6.371,5.036,11.412,-.247]),
  lewis:hall(door(2832.49,-1585.04,-.862,-.506,.163,.11),6.148,13.57,[3.821,2.619,9.885,-.451])
 },
 aqucl:{
  atlantic:hall(door(1921.92,-642.689,-.979,.206,.207,-.248),6.654,12.681,[5.702,1.618,10.234]),
  atlanticelev:hall(door(1956.631,-648.094,.979,-.206,.112,-.229),3.805,8.868),
  mcknorth:hall(door(1796.881,-610.164,.226,.974,.161,-.111),7.147,1.896),
  mcksouth:hall(door(1808.513,-591.833,.978,-.21,.149,-.246),4.786,10.112,[3.68,.915,8.609])
 },
 bomnl:{
  main:hall(door(1072.193,-818.761,.971,.238,.108,.203),4.911,8.151,[3.996,.529,7.101])
 },
 gover:{main:door(1280.46,-637.137,-.8487,-.5289,.254,-.25)},
 dwnxg:red.dwnxg
}
// Use the quantized street datum of each threshold when clipping its
// survey mesh. Keep the rest of the block, shops and roof intact.
export const reveals=[
 [entries.north.causewaye,58594,3.56],[entries.north.causeways,58466,3.47],
 [entries.north.valenti,58466,3.46],[entries.north.crcauseway,58173,2.21],
 [entries.north.crcausewayw,58173,3.33],[entries.north.crnashua,58173,3.3],
 [entries.haecl.congress,58350,4.81],
 [entries.chncl.foresthills,58233,5.68],[entries.chncl.ogelevator,58467,5.96],
 [entries.chncl.ogessex,59345,5.19],[entries.tumnl.tremont,58435,5.21],
 // The four hospital footprints share the shell anchored at row 58078.
 [entries.tumnl.washington,58078,4.94,5.471],
 [entries.bbsta.buswayn,58174,3.34],[entries.bbsta.busways,58174,4.53],
 [entries.bbsta.garage,58174,2.75],[entries.bbsta.underpass,58089,6.46],
 [entries.state.cityhall,59283,7.33],[entries.state.congress,58347,5.25],
 [entries.state.exchange,58505,4.81],[entries.state.water,60471,6.13]
]
export const clarendon=hall(door(27.498,716.527,.9965,-.084),16.623,.926)
const newDoors=Object.entries(entries).filter(([id])=>id!=='dwnxg').flatMap(([,x])=>Object.values(x))
export const structures=[clarendon,...newDoors.filter(p=>p.w)]
export const wells=structures.filter(p=>p.well)
export function rect(p,[l,r,b,t]){
 return [[l,b],[r,b],[r,t],[l,t]].map(q=>p.at(...q))
}
export const solids=structures.map(p=>rect(p,[-p.w/2,p.w/2,-p.d,0]))

solids.push(rect(house,[-16.99,12.28,-5.739,5.739]),rect(house,[16.1,16.99,-5.739,5.739]),
 rect(house,[-1.542,1.542,5.739,10.131]),rect(house,[-20.364,-16.99,-1.542,1.542]))

// Rebuild generic survey shapes, keeping indices stable in city.json and
// metro.bin. Other buildings, including the two Marriott parcels, stay.
export const replacement=new Set([2693,55484,57335,49796,49797,50613,67142,17762,61018])
function libertyTree(stores){
 // The Washington Street retail survey joined these two windows across
 // the entrance. Keep both tenants, moving just their inside jambs.
 const p=entries.chncl.ogessex
 for(const row of stores?.rows||[]){
  if(row[3]!==59345)continue
  const side=row[0]==="Dunkin'"?-1:row[0]==='Bank of America'?1:0
  if(!side)continue
  const i=side<0?6:4
  if(hypot(row[i]-p.x,row[i+1]-p.z)>2)continue
  row.splice(i,2,...p.at(side*2.479,-.39))
 }
}
export function prepareUnderground(data,blocks,stores){
 if(!blocks?.length)return
 for(const b of blocks){
  if(!b.rows.some(r=>replacement.has(r.id)))continue
  b.rows=b.rows.filter(r=>{
   if(!replacement.has(r.id))return true
   b.nv-=r.nv;b.facets-=r.nf
   return false
  })
 }
 for(const id of replacement){
  const b=data.buildings[id]
  if(b){b.handBuilt=true;b.footprints=[]}
 }
 libertyTree(stores)
 for(const [p,id,y,h=3.864] of reveals){
  const row=host(blocks,id)
  if(!row)continue
  const a=p.w/2-.194
  cutFront(row,{world:()=>p,yaw:atan2(-p.v,p.u),y},-a,a,h,p.well?-p.well[2]+.48:3.927)
 }
 // Government Center's survey includes the three-metre forecourt under
 // the eave. Leave that pavement open as far as the actual glass wall.
 const cityHall=data.buildings[60010],p=entries.gover.main
 if(cityHall?.p.length===12)cityHall.footprints=[
  [...cityHall.p.slice(0,10),p.at(-16.92,.141),p.at(15.61,.141)]
 ]
 ;(data.portals??=[]).push(...solids)
}

// Bin the new lobby footprints and camera corridors at load time. The
// fixture placement loop then looks at the current 48 m cell only.
function clearances(){
 const cells=new Map()
 const grid=x=>floor(x/48),key=(i,j)=>i+j*16384
 function reserve(p,x,z,l,r,b,t,yaw){
  const [a,d]=p.at(x,z)
  const u=yaw==null?p.u:cos(yaw),v=yaw==null?p.v:-sin(yaw)
  const range=hypot(max(abs(l),abs(r)),max(abs(t),abs(b)))
  const q={a,d,u,v,l,r,b,t}
  for(let i=grid(a-range);i<=grid(a+range);i++)for(let j=grid(d-range);j<=grid(d+range);j++){
   const k=key(i,j)
   if(!cells.has(k))cells.set(k,[])
   cells.get(k).push(q)
  }
 }
 for(const p of newDoors){
  if(p.w)reserve(p,0,0,-p.w/2-.5,p.w/2+.5,-p.d-.4,1.69)
  reserve(p,0,0,-.76,.76,-.17,7.442,p.yaw)
 }
 reserve(house,0,0,-17.968,18.54,-6.627,7.671)
 reserve(house,0,0,-20.849,-16.619,-1.978,1.978)
 reserve(house,0,0,-1.991,1.991,5.402,10.562)
 reserve(entries.gover.main,5.345,2.089,-.581,.581,-.504,.503)
 reserve(red.dwnxg.summer,4.437,.129,-.671,.671,-.442,.442)
 reserve(clarendon,0,0,-8.429,8.429,-.966,2.693)
 reserve(entries.mvbcl.square,0,0,-5.871,5.871,-1.2,7.832)
 reserve(entries.aqucl.atlantic,0,0,-3.486,3.464,-35.68,.507)
 reserve(entries.bomnl.main,0,0,-3.742,3.742,-8.916,4.196)
 return (x,z)=>{
  const cell=cells.get(key(grid(x),grid(z)))
  if(!cell)return false
  for(const p of cell){
   const a=x-p.a,d=z-p.d,h=a*p.u+d*p.v
   if(h<p.l||h>p.r)continue
   const j=d*p.u-a*p.v
   if(j>p.b&&j<p.t)return true
  }
  return false
 }
}
const clear=clearances()
export function reserveUnderground(g,detail,networks=g.rapid?.other||[]){
 for(const network of networks)placeGates(network)
 if(detail?.subway)detail.subway=detail.subway.filter(([x,z])=>!newDoors.some(p=>abs(x-p.x)<8&&hypot(x-p.x,z-p.z)<7.2))
 for(const p of wells){
  const q=aperture(rect(p,p.well).map(([x,z])=>({x,z})))
  ;(g.portals??=[]).push(q)
  ;(g.foundations??=[]).push({...q,cut:roofOpenings([q])})
 }
 const prior=g.clearFixture
 g.clearFixture=(x,z)=>clear(x,z)||!!prior?.(x,z)
}
function placeGates(network){
 for(const gate of network.gates.entrances){
  const p=entries[gate.id]?.[gate.key]
  if(!p)continue
  const {x,z,yaw,pitch}=p
  Object.assign(gate,{x,z,yaw,pitch})
 }
}
