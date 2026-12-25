import {floorPlan} from './space.js'
// Survey corner on Prospect. The painted concrete columns project
// beyond the glass curtain wall. Dimensions inside are photographic estimates.
export const central=floorPlan({
 id:'tasty',name:'Tasty Burger',district:'Central Square',street:'Prospect Street',address:'23 Prospect St',
 x:-2339.78,z:-1355.69,yaw:.8893074426385206,y:4.75,color:'#ec4b41',short:'Prospect St',
 threshold(a,d){
  if(a< -7.159||a>.001||d>1.26)return
  if(a< -3.028)return d>-.384?-.201+.187*(a+7.14)/4.14:undefined
  if(d<-.785)return
  return d<-.413?-.177:-.011
 },
 outside:[-1.642,-.477],start:[-1.653,2.194,-4.662,5.838],exit:[-1.664,1.983],
 limits:[-11.81,-.468,1.681,20.486],
 fixtures:[
  [-12.3,-9.847,.73,4.27,1],       // booth
  [-9.833,-2.707,1.02,2.753,1],    // window rail and high stools
  [-12.4,-4.237,4.621,13.046],      // pass, kitchen, bar
  [-5.43,-4.09,6.841,13.23,1],
  [-8.73,-4.55,12.78,13.569,1],
  [-12.4,-7.875,12.84,20.99],
  [-8.33,-7.391,14.757,15.95],     // play queue and standing cues
  [-8.4,-6.238,16.03,18.893,1],
  [-6.617,-2.074,18.962,21,1],
  [-1.949,0,3.937,16.317,1],       // booths facing down the alley
  [-2.005,0,17.06,18.744,1],
  [-4.91,-3.017,14.339,17.392,1]  // seven foot coin table
 ],
 stations:[
  ['order','Order here',-5.52,4.115,-5.52,5.08,'burger'],
  ['pickup','Pick up',-8.427,4.102,-8.427,5.117,'bag'],
  ['booth','Grab a booth',-2.387,10.825,-.966,10.825,'seat'],
  ['pool','Pool',-3.962,17.984,-3.962,15.837,'pool'],
  ['tv','Watch TV',-3.666,8.412,-8.205,9.354,'tv'],
  ['box','Jukebox',-6.658,15.024,-8.17,15.024,'song']
 ],
 via:[[-2.59,3.374],[-3.387,7.87],[-2.465,17.55],[-5.635,14.138],[-6.651,14.142],[-3.94,18.057]]
})
export function burgerFront(catalog){
 const row=catalog.rows.find(([name,,,id])=>id===330&&name==='Tasty Burger')
 if(!row)return
 const a=central.world(-12.096,0),b=central.world(-.3,0)
 row.splice(4,4,a.x,a.z,b.x,b.z);row[10]='custom'
}
