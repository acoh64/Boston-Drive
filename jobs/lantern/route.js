import {stopAt} from '../stops.js'
import {aim,distance} from '../common.js'
import {sights} from './plan.js'

// Use actual lane offsets, then stand on the outward-facing curb. The last
// view is from the park side, across from the car's right-hand parking bay.
export function lookoutRoute(g){
 const start=stopAt(g,[1485,-1487,'Hull Street','North End'])
 const end=[1165.6,-2400.4,'Monument Square','Bunker Hill']
 const stops=[
  stopAt(g,[1621,-1401,'Hull Street','Old North']),
  stopAt(g,[1402.5,-2121.6,'Constitution Road','Navy Yard',-1]),
  stopAt(g,[...end,1,true])
 ]
 stops[2].wait=stopAt(g,[...end,-1,true]).wait
 stops[2].wait.yaw=aim(stops[2].wait,stops[2])
 for(const [i,q] of stops.entries()){
  const sight=q.sight=sights[i]
  const {x,z}=q.wait
  const y=g.height(x,z)+1.735
  const span=distance(q.wait,sight)
  q.eye={x,y,z,span,yaw:aim(q.wait,sight),pitch:Math.atan2(sight.y-y,span)}
 }
 return {start,stops}
}
