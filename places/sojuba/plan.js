import {floorPlan} from '../space.js'
import {cutFront,host} from '../entry.js'
import {site} from '../../publicWorks.js'

// The origin is at the centre of the former Tony C’s frontage, the
// westernmost 22.23 m bay of the common Boylston / Guitar Center shell.
// +a is towards Guitar Center. +d is away from Boylston, towards Fenway.
export const highTops=[[-2.72,3.57],[-2.72,6.55],[-2.72,9.53],[-2.72,12.51],[-2.72,15.49],
 [1.67,6.55],[1.67,9.53],[1.67,12.51],[1.67,15.49]]
export const booths=[6.45,9.49,12.53,15.57]
export const posts=[[.18,4.36],[.18,12.46],[-8.263,4.36],[-8.263,12.46],[7.52,4.36],[7.52,12.46]]
export const doorX=8.719,landing=1.36,steps=4,rise=.177,tread=.31,W=11.105
export const height=5.872
export const plan=floorPlan({
 id:'sojuba',name:'SOJUba',title:'SOJUba',district:'Fenway',address:'1265 Boylston St',
 street:'Boylston Street',short:'Boylston St',tag:'Korean wings, tower pour & neon booth',
 x:-1754.00431,z:985.5653,yaw:Math.atan2(64.4,176.2),y:3.589,
 color:'#83fcca',range:69,radius:3.12,desktopOnly:true,
 streetLens:[[-W,W,-.31,.31,-.44,5.33],[6.91,7.14,.12,2.94,-.7,1.11],[10.32,10.58,.12,2.94,-.7,1.11],
  [-10.59,6.25,3.2,3.51,2.49,3.13],...[-10.52,-2.2,6.12].map(a=>[a-.04,a+.04,3.25,3.44,-.79,2.94])],
 outside:[doorX,-.845],start:[doorX,1.37,-3.78,8.87],exit:[doorX,1.42,doorX,.3],
 threshold(a,d){
  if(a<6.99||a>10.45||d< -landing-tread*steps||d>.02)return
  return -Math.max(0,Math.ceil((-d-landing)/tread))*rise
 },
 limits:[-10.59,10.53,.725,19.71],
 fixtures:[
  [-11,-8,0,20.1],[-8,-4.424,2.735,17.17,true],
  [-8.23,4.816,17.94,22], // service passage
  [-3.77,3.79,0,1.637,true], // window ledge and stools
  [-7.92,-5.16,0,1.61,true],
  [5.76,7.06,0,1.64,true],
  [5.61,6.94,2.49,4.62,true], // host
  [4.96,9.76,18.29,21,true], // neon couch
  [9.75,11,16.98,21],
  ...highTops.map(([a,d])=>[a-1.249,a+1.249,d-.94,d+.94,true]),
  ...booths.map(d=>[7.77,11.1,d-1.44,d+1.44,true]),
  ...posts.map(([a,d])=>[a-.58,a+.58,d-.58,d+.58])
 ],
 stations:[
  ['pour','Tower pour',-1.38,4.844,-2.72,3.57,'soda'],
  ['wings','Window seats',.148,2.25,.148,.679,'meal'],
  ['neon','Neon booth',6.976,16.941,6.976,19.43,'star']
 ],
 via:[[4.92,2.03],[3.89,5.43],[4.1,17.23],[-.523,5.011],[-.597,2.16],[6.867,16.87]]
})

// Punch just these display windows through the shared municipal shell.
// The passage is open to the real street from inside the dining room.
export function sojubaLot(data,stores,blocks,g){
 const row=host(blocks,58820)
 if(!row)return
 cutFront(row,plan,-11.003,11.047,6.43,20.97,1.92,0,-.934)
 g.sojuba=plan
 const S=site(null,g,plan.x,plan.z,-plan.yaw)
 S.clear((a,z)=>a> -11.12&&a<10.79&&z>-.85&&z<4.243)
 // Furnishing strips leave the door, stair and outer sidewalk clear.
 for(const side of [-1,1])for(const d of [.41,1.3,2.28])S.post(doorX+side*1.756,d,.096)
 for(let i=0;i<6;i++){
  const x=-8.74+2.545*i
  S.post(x,1.934,.596)
  S.post(x,3.34,.403)
  S.post(x+.736,3.34,.306);S.post(x-.736,3.34,.306)
 }
}
