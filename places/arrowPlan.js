import {arcadeLots} from './lanes.js'
import {openArcades} from '../shops/marketRow.js'
import {floorPlan} from './space.js'

// The wood-frame block is deeper along the dormer side than it looks
// from Mass Ave. Arrow runs at an angle past the splayed display bay.
export const berry=floorPlan({
 id:'berry',name:'BerryLine',district:'Harvard Square',address:'3 Arrow St',street:'Arrow Street',short:'Arrow St',
 color:'#dd739e',x:-3263.7,z:-1913.9,yaw:-Math.atan2(11.2,10.4),y:7.055,
 outside:[6.985,-.965],start:[6.991,.46,5.971,2.311],exit:[7.017,.409],
 limits:[3.856,8.809,-1.164,2.51],
 threshold(a,d){
  if(a>6.408&&a<7.61&&d<=.174&&d> -1.206)return d>-.47?-.052:-.171
 },
 fixtures:[[3.1,3.93,-1.9,3.04],[3.01,5.918,-1.8,-.441,1],[5.86,6.765,-1.5,.025,1],
  [3,9.6,1.525,4.17],[8.277,9.562,-.1,1.61],[6.541,9.71,-1.441,.362]],
 stations:[
  ['sundae','Build a cup',6.23,1.164,6.23,2.17,'soda'],
  ['shift','Work the line',4.994,1.133,5.037,2.45,'star'],
  ['view','Window seat',4.668,-.192,4.57,-1.642,'seat']
 ]
})
export function venueStreets(data){
 openArcades(data)
 arcadeLots(data)
 const corner=data.roads[7667]
 if(corner?.p[0][0]===-1956.8&&corner.n==='Van Ness Street')corner.n='Richard B. Ross Way'
 const r=data.roads[4243]
 if(r?.n==='Arrow Street'&&r.o&&r.p[0][0]===-3223.2)r.w=4.17
}
export function arrowFront(data,catalog){
 const b=data.buildings[1987]
 if(b?.p[0][0]!==-3265.8)return
 b.handBuilt=true;b.h=11.11
 for(const row of catalog.rows){
  if(row[3]!==1987)continue
  row[10]='custom'
  if(row[0]==='BerryLine'){
   const a=berry.world(3.48,-1.616),c=berry.world(6.39,-1.21)
   row.splice(4,4,a.x,a.z,c.x,c.z)
  }
 }
}
