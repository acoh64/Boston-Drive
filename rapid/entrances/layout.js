// Each survey frame starts on the sidewalk, at the centre of the doors.
// +z faces the street. Widths, wells, models and interaction targets all
// share these axes. GTFS includes points on roofs and in traffic lanes.
import {mass,stairs} from '../../streets/headhouses.js'
import {aperture,roofOpenings} from '../../storrowTunnel.js'

const {hypot,atan2,cos,sin,abs}=Math
function door(x,z,nx,nz,pitch=.099,turn=0){
 const length=hypot(nx,nz)
 const u=nz/length,v=-nx/length
 return {x,z,u,v,pitch,yaw:atan2(nx,nz)+turn,
  at:(a,d)=>[x+a*u-d*v,z+a*v+d*u]}
}
function building(p,w,d,well){
 p.w=w;p.d=d
 p.body=[-w/2,w/2,-d,0]
 if(well){
  const [width,front,depth,offset=0]=well
  p.well=[offset-width/2,offset+width/2,-front-depth,-front]
 }
 return p
}
function central(i,side=stairs[i][4]){
 const [a,b,d]=stairs[i],u=cos(mass[2]),v=sin(mass[2])
 const x=a+d*side
 return door(mass[0]+x*u-b*v,mass[1]+x*v+b*u,u*side,v*side,.055,i===2?-.18:0)
}
const north=[.4538,-.8911],main=[-.1017,.9948],south=[.1017,-.9948]
const hill=[.607,-.795]
export const entries={
 alfcl:{
  alewife:building(door(-5419.48,-4652.92,1,.011,.335,-.27),9.11,1.68),
  alewifes:building(door(-5449.62,-4635.61,.342,.94),8.82,1.76),
  cambridgepark:building(door(-5473.53,-4545.16,.342,.94),10.74,1.65),
  pathbusway:building(door(-5451.17,-4627.54,.94,-.342),5.71,1.52),
  russell:building(door(-5315.04,-4680.21,1,-.006),10.89,11.74,[4.02,3.44,7.57]),
  steel:building(door(-5555.53,-4612.91,-.94,.342),7.33,1.58)
 },
 davis:{
  busway:door(-3867.37,-4751.34,-.9205,-.3905,.124,-.463),
  holland:door(-3960.15,-4780.92,.8506,-.526)
 },
 portr:{
  escal:building(door(-3635.46,-3830.87,...north,.24,-.28),8.27,8.97,[6.97,1.31,7.19]),
  elevator985:building(door(-3618.04,-3821.77,...north,.177),7.95,8.92,[4.41,1.69,6.78,-1.2]),
  elevator982:building(door(-3610.55,-3811.63,.891,.454),3.71,3.19),
  crtransfer:building(door(-3628.14,-3808.12,-.454,.891),3.72,7.98,[3.12,.423,7.18]),
  cracross:building(door(-3682.72,-3846.19,.976,-.216),3.27,8.52,[2.65,.424,7.74])
 },
 harsq:{
  square:door(-3616.17,-2156.05,.347,-.93787,.085,-.29),
  church:building(door(-3618.79,-2260.53,.043,-.999,.085,.374),3.84,8.42,[3.09,.69,7.3]),
  yard:building(door(-3589.25,-2266.47,-.195,.981),2.86,6.72,[2.23,.587,5.82]),
  brattle:building(door(-3748.91,-2147.32,-.976,.218),4.13,8.13,[3.522,.612,7.17])
 },
 cntsq:{
  ibmass:central(2,1),obmass:central(3),essex:central(1),pearl:central(0),
  prospect:central(5),western:central(4)
 },
 knncl:{
  nbmain:building(door(-919.35,-955.06,...main,.214,.158),15.62,15.67,[6.71,1.69,8.12,-1.01]),
  nbhotel:door(-917.76,-970.65,...south),
  nbsecond:building(door(-809.79,-938.04,.995,.099),2.61,7.23,[2.12,.43,6.41]),
  sbmain:building(door(-916.92,-922.01,...south,.247,-.223),5.21,10.69,[4.406,.639,9.53]),
  sbelevator:building(door(-915.35,-902.38,.995,.104),5.37,4.29),
  sbcarleton:building(door(-925.57,-889.31,-.192,.981),4.01,9.26,[3.36,.68,8.02]),
  sbsecond:building(door(-811.69,-914.85,.995,.099),2.67,7.18,[2.18,.421,6.36])
 },
 pktrm:{
  // Shared with transit/doors.js. Keep both Green Line gates in place.
  tremonte:door(1043.42,-264.13,...hill,.119,-.122),
  tremontw:door(1026.967,-276.966,...hill,.119,.131),
  elevatoreb:building(door(1050.07,-241.32,-.609,.794),2.86,3.32),
  elevatorwb:building(door(1014.22,-259.09,...hill),3.14,3.58),
  west:building(door(954.4,-161.83,...hill),4.93,10.62,[3.658,1.25,8.44]),
  winter:building(door(1069.05,-265.08,.613,-.79),2.37,6.18,[1.913,.399,5.51])
 },
 dwnxg:{
  summer:building(door(1205.94,-171.934,-.7832,-.6218,.172,-.251),7.82,2.47,[5.06,.428,1.449]),
  summereast:building(door(1216.93,-150.731,-.696,.718),6.44,2.15,[4.54,.292,1.038]),
  rochebros:building(door(1226.53,-142.17,-.696,.718),5.98,1.23),
  macys:building(door(1211.3,-140.36,.693,-.721),7.95,1.19),
  winter:building(door(1175.06,-151.63,.789,.615,.131,-.267),4.99,1.36,[3.83,.254,.971]),
  temple:building(door(1101.93,-102.74,.581,-.814),5.32,1.09),
  franklin:building(door(1288.37,-228.24,.533,.846),5.33,10.221,[4.61,.689,8.97]),
  franklinelev:building(door(1286.26,-222.77,-.636,-.772),3.212,3.822),
  '101arch':building(door(1275.84,-93.24,-.72,.694),4.82,1.53),
  chauncy:building(door(1268.31,-39.36,.773,.635),7.31,1.196)
 },
 sstat:{
  main:building(door(1624.63,188.82,-.34,-.94,.35),14.63,1.92),
  outmain:building(door(1639.52,182.86,.829,.56),5.43,9.691,[4.77,.648,8.49]),
  outmainelev:building(door(1612.74,179.6,.837,.547),3.31,3.73),
  dewey:building(door(1604.71,123.55,-.833,-.552),6.82,12.137,[6.02,.694,10.72]),
  deweyelev:building(door(1618.16,124.35,.834,.551),3.18,3.71),
  finctr:building(door(1578.46,161.89,-.93,-.369),7.56,12.29,[6.87,.648,10.92]),
  reserve:building(door(1644.27,146.41,.836,.548),5.32,11.76,[4.69,.64,10.27]),
  atlantic:building(door(1577.86,272.17,-.937,-.348),6.14,1.589),
  bus:building(door(1535.83,403.96,-.937,-.348),7.15,1.62),
  summer:building(door(1693.67,242.89,.814,.581),8.45,1.627),
  usps:building(door(1678.96,293.25,.316,-.949),5.41,1.57)
 },
 brdwy:{
  main:building(door(1482.813,1269.22,-.999,.023,.194,.482),7.081,7.23,[4.21,1.017,5.97]),
  traveler:building(door(1449.87,1226.61,-.716,.699,.236),5.39,5.38)
 },
 andrw:{
  dotave:door(1454.67,2662.34,1,-.014,.178,-.19),
  busway:door(1431.43,2649.37,-.014,-1),
  elevator:door(1424.83,2665.69,-.014,-1),
  exitonly:door(1408.756,2664.939,-1,.014)
 }
}
export const worldRect=(p,[l,r,t,b])=>[p.at(l,t),p.at(r,t),p.at(r,b),p.at(l,b)]
// Supplemental structures and partitions in the station busway.
export const annex={
 alfcl:{wing:building(door(-5315.046,-4685.06,1,-.001),21.42,32.252)},
 davis:{
  east:building(door(-3866.78,-4751.09,-.9205,-.3905),18,18)
 },
 portr:{
  westWing:building(door(-3629.30,-3824.33,...north),8.19,5.981),
  eastWing:building(door(-3614.08,-3816.65,...north),3.84,5.21)
 },
 harsq:{
  lift:building(door(-3751.13,-2151.58,-.976,.218),3.179,3.81),
  pit:building(door(-3616.17,-2156.05,.347,-.93787),6.49,8.76)
 },
 dwnxg:{lift:building(door(1178.88,-152.35,-.78,-.625),3.07,3.716)},
 brdwy:{
  stairs:building(door(1452.412,1225.82,.7,.714),4.952,12.387,[3.27,3.23,8.89])
 },
 andrw:{
  hall:building(door(1431.43,2649.37,-.014,-1),44.66,10.74,[6.83,2.16,7.83]),
  ticket:building(door(1453.86,2662.34,1,-.014),6.087,10.68),
  rear:building(door(1414.51,2666.84,.014,1),11.252,7.92),
  shaft:building(door(1424.83,2665.69,-.014,-1),5.972,4.038),
  west:building(door(1400.77,2657.52,-.014,-1),10.414,11.309),
  east:building(door(1466.62,2660.42,-.014,-1),6.46,6.89)
 }
}
// The Broadway coffee shop shares a triangular parcel with the station.
// Keep the wedge of retail frontage between the entrance and apartments.
export const cornerLot=[[3.49,-8.716],[3.49,.061],[4.978,1.214],[16.371,1.172],[5.454,-8.716]]
// The rounded tip of the bridge island has the same outline for the
// driveable street, pedestrian collisions and the glazed wall panels.
export function roundedEnd(i,shift=0){
 const a=i*Math.PI/15
 return [3.408+(2.148+shift)*sin(a),-2.4195+(2.4195+shift)*cos(a)]
}
const island=[[2.39,0],...Array.from({length:16},(_,i)=>roundedEnd(i)),[2.39,-4.839]]
export const all=Object.values(entries).concat(Object.values(annex)).flatMap(Object.values)
export const wells=all.filter(p=>p.well)
export const solids=all.filter(p=>p.body).map(p=>worldRect(p,p.body))
solids.push(island.map(q=>entries.brdwy.traveler.at(...q)))

// Keep stable building indices. The rail canopies and openings in the
// municipal model are solid blocks. Replace only the named features.
const replacement=new Set([50486,72776,81686,82771,73999,74000,66635,71465,71485,
 6972,65434,66212,66567,16334,69729,58664])
export function prepareKiosks(data,blocks){
 if(!blocks?.length)return
 for(const b of blocks){
  if(!b.rows.some(r=>replacement.has(r.id)))continue
  b.rows=b.rows.filter(row=>{
   if(!replacement.has(row.id))return true
   b.nv-=row.nv;b.facets-=row.nf
   return false
  })
 }
 for(const i of replacement){
  const b=data.buildings[i]
  if(!b)continue
  b.handBuilt=true;b.footprints=[]
 }
 const garage=data.buildings[71814]
 // West end of the fire stair is cantilevered above the busway doors.
 if(garage?.p[7]?.[0]===-5455.6)garage.footprints=[[...garage.p.slice(0,8),...garage.p.slice(16)]]
 const corner=data.buildings[16334]
 if(corner)corner.footprints=[cornerLot.map(([x,z])=>entries.brdwy.main.at(x,z))]
 // Two neighbouring utility buildings share Andrew’s survey object.
 const lot=data.buildings[58664]
 if(lot)lot.footprints=[[[1385.62,2669.24],[1413.28,2668.82],[1413.54,2686.84],
  [1406.02,2686.96],[1406.08,2690.94],[1385.86,2685.80]],
  [[1420.54,2667.04],[1427.14,2666.94],[1427.6,2691.92],[1421.14,2692.04]]]
 ;(data.portals??=[]).push(...solids)
}

// Clearance is queried for every street light, tree, meter and post.
// Bin oriented rectangles once so that city-wide queries stay cheap.
function clearance(){
 const bins=new Map(),cell=x=>Math.floor(x/48),key=(i,j)=>i+j*8192
 function reserve(x,z,u,v,width,back,front){
  const r=hypot(width,Math.max(front,back))
  const row={x,z,u,v,width,back,front}
  for(let i=cell(x-r);i<=cell(x+r);i++)for(let j=cell(z-r);j<=cell(z+r);j++){
   const id=key(i,j)
   if(!bins.has(id))bins.set(id,[])
   bins.get(id).push(row)
  }
 }
 for(const p of all){
  if(p.body)reserve(p.x,p.z,p.u,p.v,p.w/2+.47,p.d+.27,2.6)
 }
 const tip=entries.brdwy.traveler
 reserve(...tip.at(3.96,0),tip.u,tip.v,2.091,4.99,.39)
 for(const group of Object.values(entries))for(const p of Object.values(group))
  reserve(p.x,p.z,cos(p.yaw),-sin(p.yaw),.682,.113,6.871)
 return (x,z)=>{
  if(x>1394&&x<1471&&z>2634.5&&z<2668)return true
  const rows=bins.get(key(cell(x),cell(z)))
  if(rows)for(const p of rows){
   const a=x-p.x,b=z-p.z,d=b*p.u-a*p.v
   if(d<=p.front&&d>=-p.back&&abs(a*p.u+b*p.v)<p.width)return true
  }
  return false
 }
}
const reserved=clearance()
export function reserveKiosks(g,detail){
 if(detail?.subway){
  const nearby=[entries.knncl.nbsecond,entries.knncl.sbsecond,entries.harsq.church,
   entries.harsq.yard,entries.harsq.square]
  detail.subway=detail.subway.filter(([x,z])=>!nearby.some(p=>hypot(x-p.x,z-p.z)<5.12))
 }
 for(const p of wells){
  const q=aperture(worldRect(p,p.well).map(([x,z])=>({x,z})))
  ;(g.portals??=[]).push(q)
  ;(g.foundations??=[]).push({...q,cut:roofOpenings([q])})
 }
 const prior=g.clearFixture
 g.clearFixture=(x,z)=>reserved(x,z)||!!prior?.(x,z)
}

export function placeDoors(g){
 for(const gate of g.rapid.gates.entrances){
  const p=entries[gate.id]?.[gate.key]
  if(!p)continue
  const {x,z,yaw,pitch}=p
  Object.assign(gate,{x,z,yaw,pitch})
 }
}
