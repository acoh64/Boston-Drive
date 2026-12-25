import {bounds} from '../../roads.js'
import {host} from '../entry.js'
import {floorPlan} from '../space.js'

// W53B, Briggs Field. Local +X runs along Amherst Alley toward Mass Ave,
// +Z runs south. Positions are survey centroids, including the break for
// the paved seating aisle. Numbers here select a broadcast camera.
export const courts=[-86.41,-71.81,-57.27,-42.6,-27.99,-13.04,13.28,27.93,42.41,57.12,71.89,86.52]
export const banks=[
 [[-95.28,-15.82],[-95.57,12.94],[-87.86,18.21],[-6.64,18.06],[-4.18,15.45],[-4.41,-15.27],[-6.72,-18.35],[-92.8,-18.59]],
 [[7.62,-18.38],[4.72,-16.34],[4.05,15.09],[7.69,18.37],[92.92,17.97],[95.78,15.24],[95.69,-14.94],[95.47,-15.65],[92.05,-18.6]]
]
export const benches=[[-3.48,-7.54,1],[-3.48,-4.4,1],[-3.48,-1.26,1],[-3.48,2.18,1],[-3.48,5.32,1],[-3.48,8.46,1],[3.35,-4.16,-1],[3.35,-1.02,-1],[3.35,2.37,-1],[3.35,5.51,-1]]
export const tennis=floorPlan({
 id:'tennis',name:'MIT Club Tennis',district:'MIT',address:'W53 · Amherst Alley',street:'Amherst Alley',
 color:'#cce958',x:-1798.1433,z:-318.17508,yaw:.42539056,y:3.205,range:198,outdoor:true,
 limits:[-3.85,3.71,-17.81,17.52],
 start:[1.18,-14.92,2.553,-10.708],outside:[1.102,-19.552],exit:[1.102,-17.39],
 fixtures:[
  [-4.09,-1.946,-14.438,-11.23],[-4.14,-.117,11.38,17.03],
  [-1.053,.204,-13.269,-12.052],[1.272,2.128,16.3,17.28],
  [3.135,4.47,6.227,7.288],[-3.981,-3.094,-10.491,-9.725],
  ...benches.map(([x,z])=>[x-.734,x+.734,-z-1.69,-z+1.69,1])
 ],
 pitch:-.035,
 threshold(a,d){if(Math.abs(a)<3.985&&d<18.94&&d> -20.31)return Math.min(0,(d+16.46)*.04)},
 stations:[
  ['tiebreak','Play MIT Tennis',1.21,-13.311,12,-6,'trophy'],
  ['rally','Rally practice',-1.851,-9.84,-12,-9,'ball'],
  ['watch','Watch courts',2.373,-.495,13.3,.153,'look'],
  ['club','Meet the team',-2.225,4.92,-12,6.829,'star']
 ]
})

export function onCampus(x,z){
 if(x< -1919||x> -1698||z< -452||z> -257)return false
 const {a,d}=tennis.local(x,z)
 return (Math.abs(a)<99.4&&d> -20.05&&d<22.37)||(a> -26.52&&a<94.82&&d>=22&&d<94.12)
}
export function tennisLot(data,blocks,g){
 // Keep the original air hall in the skyline and in the collision index.
 // Nearby it gets a ribbed white envelope. The two playing surfaces are
 // fenced separately so pedestrians can still use the center entrance.
 const r=host(blocks,72148)
 if(r){r.rebuilt=true;r.trimmed=()=>true}
 const legacy=data.buildings[11692]
 if(legacy&&!legacy.retired&&legacy.p[0][0]<-1800)legacy.handBuilt=true
 for(const row of banks){
  const p=row.map(([x,z])=>{const a=tennis.world(x,-z);return [a.x,a.z]})
  g.solids.add({...bounds(p),p},3.6)
 }
 for(const [a,d,r]of [[-.41,-12.62,.28],[-3,-12.82,1.03],[-2.1,13.05,1.31],[-2.1,15.7,1.31]]){
  const p=tennis.world(a,d)
  g.addPost(p.x,p.z,r)
 }
 const clear=g.clearFixture
 g.clearFixture=(x,z)=>onCampus(x,z)||clear?.(x,z)
 g.tennisFence=onCampus
}
