import {parcel,replaceShell} from '../../landmarks/parcel.js'

// City survey coordinates, with +Z out of the facade. On the ship +Z
// points aft, +X to starboard and the datum is the waterline.
export const church=parcel(1675.85,-1379.65,8.83,-Math.PI/2-.5465)
export const ship=parcel(1517.7,-2049.65,.014,-Math.PI/2-.5909)
export const hill=parcel(1171.21,-2484.46,22.51,-.3023)

// The survey block includes part of a rowhouse and the apse. Preserve
// those, and all ground-level polygons used by maps and collision queries.
function mainBody(a,b,c){
 const x=(a[0]+b[0]+c[0])/3,z=(a[1]+b[1]+c[1])/3
 return z>=-29.005&&z<.112&&Math.abs(x)<(z> -6.19?4.36:8.74)
}
export function reserveLookouts(data,blocks){
 if(!blocks?.length)return
 for(const id of [279,319,320,2198])data.buildings[id].handBuilt=true
 return replaceShell(blocks,58672,church,mainBody)
}

// These simulated signal racks belong to the challenge, not the landmarks.
// Positions are shared with the aim and viewing calculations.
function site(place,x,y,z,spread,size,name,detail){
 return {...place.world(x,z),y:place.y+y,yaw:place.yaw,spread,size,name,detail}
}
export const sights=[
 site(church,0,29.57,-.831,.542,1,'Old North Church','Steeple'),
 site(ship,.365,23.33,28.55,1.16,1.78,'USS Constitution','Mizzenmast'),
 site(hill,0,60.814,2.71,.488,.984,'Bunker Hill','Observation window')
]
