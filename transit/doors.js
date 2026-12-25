// MBTA GTFS stops.txt and pathways.txt in the game's local metre grid.
// Third value is a preferred platform (+1 west, -1 north), either (0),
// or no inbound path from the street (2). See transit/README.md.
export const streetDoors={
 north:{
  causewaye:[1195.51,-1293.67,0],
  causewayexite:[1204.89,-1285.78,2],
  causewayexitw:[1198.22,-1272.45,2],
  causeways:[1194.03,-1277.78,0],
  crcanal:[1089.6,-1331.02,0],
  crcauseway:[1125.4,-1378.7,0],
  crcausewayw:[1018.17,-1295.9,0],
  crnashua:[991.51,-1335.91,0],
  tdgarden:[1160.95,-1315.24,0],
  valenti:[1272.12,-1183.97,0],
  valentiexite:[1245.21,-1236.54,2],
  valentiexitw:[1242.74,-1219.32,2],
 },
 haecl:{
  busway:[1387.57,-989.24,0],
  congress:[1414.98,-886.64,0],
 },
 gover:{
  main:[1287.02,-633.44,0],
 },
 pktrm:{
  elevatoreb:[1050.1,-241.42,-1],
  elevatorwb:[1014.22,-259.09,1],
  exitalewife:[1077.67,-278.32,2],
  exitashbrain:[1034.63,-219.63,2],
  tremonte:[1043.35,-263.43,-1],
  tremontw:[1026.07,-276.76,1],
  tremstair:[1042.29,-229.97,2],
  west:[954.4,-161.83,1],
  winter:[1069.11,-266.43,-1],
 },
 boyls:{
  inbound:[848.82,163.28,-1],
  outbound:[860.26,87.36,1],
 },
 armnl:{
  arlte:[369.56,251.42,0],
  arltw:[355.0,256.31,0],
  elevator:[306.12,244.97,0],
  garden:[340.35,222.3,0],
 },
 coecl:{
  bpl:[-249.01,466.94,-1],
  church:[-209.92,423.04,1],
  east:[-196.01,409.92,1],
 },
 hymnl:{
  mass:[-1055.37,685.02,0],
  newbury:[-1033.15,650.12,2],
 },
 kencl:{
  beacon:[-1690.98,525.41,0],
  stairs:[-1688.59,568.98,0],
  commonwealth:[-1688.59,598.43,0],
  elevator948:[-1693.53,592.54,0],
  elevator972:[-1674.6,566.53,0],
  escalator430:[-1707.52,571.2,2],
 },
 prmnl:{
  huntington:[-543.85,912.43,0],
  prudential:[-512.09,930.1,0],
 },
 symcl:{
  ebchurch:[-782.66,1248.88,-1],
  ebsymphony:[-811.54,1283.0,-1],
  falmouth:[-838.95,1214.31,1],
  hunte:[-824.63,1227.43,1],
  huntw:[-838.12,1242.43,1],
  westland:[-852.52,1229.21,1],
 }
}

// Nearest signed entrance takes priority, even if it only allows exit.
// A different entrance across the street must not steal the interaction.
const gates=Object.entries(streetDoors).flatMap(([id,doors])=>
 Object.entries(doors).map(([key,[x,z,dir]])=>({id,key,x,z,dir})))
export function gateAt(point){
 let best,range=14.25**2
 for(const gate of gates){
  const a=point.x-gate.x
  if(a>15||a< -15)continue
  const d=a*a+(point.z-gate.z)**2
  if(d>=range)continue
  range=d;best=gate
 }
 return best?.dir===2?undefined:best
}
const pairs={
 north:['causeways'],haecl:['busway'],gover:['main'],pktrm:['tremontw','tremonte'],
 boyls:['outbound','inbound'],armnl:['garden'],coecl:['church','bpl'],hymnl:['mass'],
 kencl:['stairs'],prmnl:['prudential'],symcl:['hunte','ebsymphony']
}
export function primaryDoor(id,dir){
 if(!Object.hasOwn(pairs,id))return
 const [west,east]=pairs[id]
 const key=dir<0&&east?east:west
 const [x,z]=streetDoors[id][key]
 return {x,z,key}
}

// Preferred direction looking OUT from the building, and space to
// stand. The user faces back toward the sign after coming up the stairs.
const approach={
 pktrm:[.607,-.795,9.25,.091],boyls:[-.161,.986,9.38,.075],
 gover:[-.858,-.518,13.61,.203],kencl:[.953,.301,5.87,.127],
 armnl:[.993,.097,7,.04],north:[.681,-.732,6,.086],haecl:[.674,.739,7,.097],
 hymnl:[-.919,-.34,7.48,.09],prmnl:[-.83,.56,7,.102]
}
const {cos,sin,atan2,hypot,PI}=Math
export function streetLanding(g,car,v,available){
 const {route,id,d,dir}=v
 const door=primaryDoor(id,dir)
 const aim=door||route.sample(d,route.offset(d,dir))
 const bias=approach[id]
 const angle=bias?atan2(bias[0],bias[1]):atan2(car.x-aim.x,car.z-aim.z)
 let best,score=Infinity
 // Check live traffic, the actual car, posts and walls. Large platforms
 // like Science Park can project over water or a walled-in median.
 for(const range of door?[bias?.[2]??7.5,10.97,5.25,13.72,2.88]:[9.47,13.82,6.32,18.61,22.91,27.72]){
  for(let i=0;i<32;i++){
   const turn=(i%2?1:-1)*Math.ceil(i/2)*PI/16
   const yaw=angle+turn
   const x=aim.x+sin(yaw)*range,z=aim.z+cos(yaw)*range
   const a=Math.abs(turn)*2.43+Math.abs(range-(bias?.[2]??9))*.241
   if(a>=score||hypot(x-car.x,z-car.z)<4.54)continue
   if(door&&gateAt({x,z})?.key!==door.key||!available(g,car,x,z))continue
   const cost=a+(g.surfaceRoad(x,z,.31)?16:0)
   if(cost>=score)continue
   score=cost
   best={x,z,yaw,pitch:bias?.[3]??.048,fov:70,gate:id,dir,line:route.line}
   if(score<.01)return best
  }
 }
 return best
}
