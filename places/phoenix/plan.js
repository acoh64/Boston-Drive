import {floorPlan} from '../space.js'
import {foundation} from '../entry.js'

// The 7.824 m street edge of Cambridge lot 1563. The alley runs almost
// straight back while the party wall drifts inward 82 cm toward the rear.
export const opening=2.407
export const room=[-3.697,3.218,.121,20.67,3.485]
export const bar={x:-1.892,d:10.852,length:11.812,height:1.076}
export const tables=[4.353,6.63,8.907,11.184,13.461,15.738]
export const projector={x:.01,d:20.417,y:2.317,width:3.25}
export const plan=floorPlan({
 id:'phoenix',name:'The Phoenix Landing',district:'Central Square',
 address:'512 Massachusetts Ave',street:'Massachusetts Avenue',short:'Mass Ave',
 tag:'Penalties, trophy wall & match nights',color:'#ffbe64',
 x:-2211.25,z:-1125.15,y:3.137,yaw:Math.atan2(4.9,-6.1),range:39,
 streetLens:[[-3.97,3.97,-.3,.35,-.37,4],[2.11,2.34,0,1.97,2.72,4.94],
  ...[-3.729,1.209,3.659].map(a=>[a-.19,a+.19,0,.736,2,2.71]),[.24,1.016,.91,1.54,-.23,1.19]],
 outside:[opening,-1.468],start:[opening,1.531,.13,6.34],exit:[opening,1.21],
 limits:[-3.357,2.865,.672,19.763],
 fixtures:[
  [-4,1.335,.1,1.41],[1.293,4,.05,1.12],
  [-4,-2.446,.422,4.754,true],  // memorabilia ledge and bench
  [-4,-.949,4.561,17.185,true], // counter and taps
  [-1.416,-.264,5.211,16.63,true], // rail stools
  [2.41,4,2.812,17.291,true],
  ...tables.map(d=>[1.228,2.681,d-1.013,d+1.013,true]),
  [-4,-1.352,17.114,20.71],[1.527,4,17.433,20.72],
  [-1.69,1.72,18.891,20.72,true] // booth under the projector
 ],
 stations:[
  ['penalties','Save penalties',.131,16.17,projector.x,projector.d,'trophy'],
  ['wall','Reds wall',-1.561,2.79,-3.59,2.69,'look'],
  ['kitchen','Pub kitchen',.449,8.183,-1.418,8.12,'meal'],
  ['late','Club night',-.251,18.173,.1,19.54,'song']
 ],
 threshold(a,d){
  if(Math.abs(a-opening)<.86&&d>=-.693&&d<=1.086)return Math.min(.003,(d+.369)*.037)
 }
})

export function phoenixLot(data,stores,blocks,g){
 const b=data.buildings[1563]
 if(!g?.desktop||b?.p[0][0]!==-2224.6||b.p[1][1]!==-1122.7||g.phoenixLot)return
 const row=stores.rows.find(q=>q[3]===1563&&q[0]===plan.name)
 if(!row)return
 // Preserve the mapped solid, sign search, night spill and directions.
 // Only retire the two generic draw calls on this lot.
 b.handBuilt=true;b.h=7.7
 row[10]='custom'
 g.phoenixLot=true
 foundation(g,plan,-3.699,3.295,.447,20.66)
 const old=g.clearFixture
 g.clearFixture=(x,z)=>{
  if(Math.abs(x-plan.x)<7&&Math.abs(z-plan.z)<7){
   const {a,d}=plan.local(x,z)
   if(a>-3.91&&a<3.887&&d>=-2.087&&d<=.232)return true
  }
  return old?.(x,z)
 }
}
