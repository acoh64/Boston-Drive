import {floorPlan} from '../space.js'
import {foundation} from '../entry.js'

// Inside faces. The wall on the left jogs behind the short service alley.
// Numbers follow the scenes, with table 4 in the center of the mural.
export const tables=[
 [1,1.81,2.146,.866],[2,2.095,4.174,1.431],[4,1.924,6.49,1.597],
 [6,2.095,8.756,1.431],[8,2.095,10.977,1.431],[10,1.991,16.208,1.446],
 [3,-2.123,9.523,1.493],[5,-2.117,11.818,1.496],[7,-2.146,14.125,1.491],
 [9,-2.102,16.371,1.524]
]
export const four=tables.find(q=>q[0]===4)
export const banquet=[1.719,13.553],tableTop=.757
export const spice=floorPlan({
 id:'spice',name:'5 Spices House',district:'Central Square',address:'546 Massachusetts Ave',
 street:'Massachusetts Avenue',short:'Mass Ave',color:'#f9b555',
 x:-2247.56697415548,z:-1154.4747653306824,y:3.656,yaw:2.4574512832223157,
 outside:[0,-1.05],start:[0,1.569,-.125,6.024],exit:[0,1.479],
 limits:[-2.955,2.81,1.411,17.587],
 fixtures:[
  [-3.3,-1.021,.2,2.137],[-3.3,-2.094,2.123,3.198],
  [-3.3,-.787,2.796,8.459],[2.218,3.4,.25,2.167],
  ...tables.map(([id,x,d,w])=>[x-w/2-.318,x+w/2+.315,d-.945,d+.949,true]),
  [.351,3.4,12.171,14.937,true],[-3.3,-.83,17.419,18.2],
  [-.623,3.4,17.196,18.2]
 ],
 stations:[
  ['drypot','Order dry pot',-.478,5.094,-1.431,5.094,'meal'],
  ['counter','At the counter',-.421,3.691,-2.387,3.944,'bag'],
  ['window','Window seat',.61,2.12,1.531,.07,'seat'],
  ['banquet','Lazy Susan',-.063,13.62,1.721,13.511,'star']
 ],
 threshold(a,d){
  if(Math.abs(a)<.852&&d>-.876&&d<=1.37)return Math.min(.021,(d+.193)*.084)
 }
})
export function spiceFront(data,stores,g){
 const b=data.buildings[1555]
 if(b?.p[0][0]!==-2244.9)return
 b.handBuilt=true
 const span={546:[-3.389,3.244],548:[3.31,8.425],550:[8.524,9.793]}
 for(const row of stores.rows){
  if(row[3]!==1555||!span[row[2]])continue
  const [a,b]=span[row[2]].map(x=>spice.world(x,0))
  row.splice(4,4,a.x,a.z,b.x,b.z)
  row[10]='custom'
 }
 if(g)foundation(g,spice,-3.28,3.15,.62,18.39)
}
