// Dimensions are metres. Local +X points to the cab and +Z is its right.
// Aisle and camera coordinates are instead relative to train movement.
// Keep door offsets symmetric so paired, reversed bodies use the same
// boarding coordinates. See README.md for measured and estimated sizes.
function layout(key){
 const blue=key==='blue'
 const spacing=blue?14.8844:19.914
 const axle=blue?4.74:7.0865
 const halfWidth=1.4097,platformHeight=1.12
 const doorCenters=blue?[-3.71,3.71]:[-6.68,0,6.68]
 const doorWidth=blue?1.32:1.626
 const aisle=blue?5.44:7.97
 const half=spacing/2-.218
 const cab=half-1.533
 const nose=half-.168
 // [centre, seats across, pitch]. The short end is opposite the cab.
 const banks=blue?[[-5.694,5,.447],[0,12,.452]]:[[-8.569,3,.482],[-3.34,9,.496],[3.34,9,.496]]
 const name=blue?'Siemens 0700':'CRRC 1400'
 function stockView(cam,window=1){
  const s=window<0?-1:1
  if(cam==='cab')return {x:half-.781,y:2.485,z:.856,yaw:-.015,pitch:-.158,fov:65}
  if(cam==='seat')return {x:blue?-1.295:-3.342,y:2.343,z:.923*s,yaw:-.905*s,pitch:-.092,fov:79}
  if(cam==='window')return {x:blue?.063:2.625,y:2.417,z:.876*s,yaw:1.405*s,pitch:-.057,fov:78}
  return {x:blue?-4.677:-5.77,y:2.686,z:.019,yaw:0,pitch:-.087,fov:74}
 }
 return {key,name,blue,spacing,axle,halfWidth,platformHeight,doorCenters,doorWidth,aisle,stockView,
  half,cab,nose,banks,seats:blue?0x17599c:0xf67522,poles:blue?0xc6caca:0xffcd26,leaf:doorWidth*.5,doors:doorCenters.length,side:halfWidth,inner:1.264,
  body:blue?0x154ba3:0xf27924,letter:blue?'B':'O',color:blue?'#1263b6':'#eb791e',
  destinations:blue?['BOWDOIN','WONDERLAND']:['FOREST HILLS','OAK GROVE']}
}
const orange=layout('orange'),blue=layout('blue')
export function fleetLayout(key){
 if(key==='orange')return orange
 if(key==='blue')return blue
 throw new RangeError('Unknown rapid-transit vehicle '+key)
}
