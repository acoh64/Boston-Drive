import {floorPlan} from '../space.js'
import {host,cutFront,foundation} from '../entry.js'

// One Broadway. Local zero is the elbow of the curtain wall. Facing
// in from the sidewalk, +a runs east and +d runs into the building.
const yaw=-Math.atan2(2.5,19.7)
export const bend=14.26/34.57
export const frontage=a=>Math.max(0,-a*bend)
export const door=3.02,ceiling=4.53
export const bounds=[-25.3,22.22,0,32.9,ceiling]
export const patio=[8.08,12.31,16.54]
export const cafe=[8,10.75,13.5,16.25]
export const tilts=[[-8.9,8.12,5.18],[-13.03,12.53,5.76],[-4.43,12.53,5.68],[-18.33,16.43,3.88]]
export const stacks=[-13.55,-9.94,-6.33,6.63,10.18]
export const lanes=Array.from({length:9},(_,i)=>9.62+i*1.22)
export const columns=[[-14.85,7.36],[-.78,8.03],[14.48,7.64],[-15.22,19.2],[.77,18.47],[14.46,19.29]]
export const counters=[
 [-2.16,3.86,4.31,1.67], // cut flowers
 [10.31,7.898,9.83,3.746], // bakery and coffee
 [-1.92,17.85,2.16,5.27],[3.25,17.85,1.83,5.27], // hot bar, salad
 [14.05,15.01,2.35,6.47], // staffed checkouts
 [20.81,14.54,2.61,11.49], // FastLane
 [9.6,13.28,3.8,1.29], // impulse table
 [8.21,26.22,25.82,5.47] // deli, fresh meals and seafood
]
const fixtures=[]
function reserve(a,d,w,l,low=false){
 const x=w/2+.34,z=l/2+.34
 fixtures.push([a-x,a+x,d-z,d+z,low])
}
// Stair-step only the unwalkable margins of the oblique walls. Using
// the existing router keeps manual walking and number-key walks in sync.
for(let i=0;i<26;i++)fixtures.push([-i-1.01,-i+.01,-1,frontage(-i-1)+.52])
for(let d=10;d<33;d+=2)fixtures.push([-26,-23.45+(d-8)*.221,d-.01,d+2.01])
for(let a=-22;a< -2;a+=2)fixtures.push([a-.01,a+2.01,27.42-(a+4)*.199,34])
fixtures.push([18.95,24,0,4.45],[21.52,24,4,30],[-2,24,28.25,34],
 [-10.74,-4.61,26.67,32],[-24,-18.244,20.06,27.824], // perimeter cases
 [5.94,18.34,.2,3.33,true],[18.23,22.62,4.43,7.57],
 [-21.96,-15.55,9.57,11.64,true])
for(const [x,d,w] of tilts)reserve(x,d,w,1.98,true)
for(const x of stacks)reserve(x,19.03,1.26,6.16)
for(const [x,d] of columns)reserve(x,d,.79,.79)
for(const rect of counters)reserve(...rect)
const porch=patio.map(a=>[a-1.59,a+1.59,.54,3.28])

export const plan=floorPlan({
 id:'brothers',name:'Brothers Marketplace',district:'Kendall Square',
 address:'1 Broadway',street:'Broadway',road:'Main Street',short:'Broadway',
 tag:'Shop for groceries, self-checkout & café',color:'#d6e781',
 x:-686.1,z:-927.2,y:2.837,yaw,range:49,radius:3.15,
 outside:[door,-1.66],start:[door,1.94,-.57,11.84],exit:[door,1.05],
 streetViews:[[2.29,-4.01,.98,.14,.182],[3.36,-3.56,1.49,.21,.176],[door,-2.06,door,.8,.13]],
 limits:[-24.71,21.57,.62,32.17],fixtures,
 streetLens:[[-.2,19.95,-.25,.29,-.2,4.8],...porch.map(box=>[...box,0,2.83])],
 stations:[
  ['flowers','Flower stand',.68,3.72,-2.16,3.86,'bag'],
  ['produce','Fresh produce',-5.29,8.15,-8.9,8.12,'cart'],
  ['bakery','Bakery & coffee',8.57,5.04,8.57,7.3,'soda'],
  ['pantry','Grocery aisle',-8.12,20.05,-9.94,20.05,'cart'],
  ['kitchen','Prepared foods',1.9,22.41,1.9,24.55,'meal'],
  ['mural','Cambridge mural',16.82,10.02,22.1,13.63,'look'],
  ['checkout','Self-checkout',18.43,lanes[4],20.66,lanes[4],'bag'],
  ['cafe','Window seat',10.75,4.05,10.75,.05,'seat']
 ],
 threshold(a,d){
  if(Math.abs(a-door)<1.2&&d>-.69&&d<1.03)return Math.min(.005,d*.046)
 }
})

export function brothersLot(data,stores,blocks,g){
 if(!g?.desktop||g.brothers)return
 const row=stores.rows.find(r=>r[0]===plan.name&&r[1]==='supermarket'&&Math.abs(r[4]-plan.x)<28)
 if(!row)return
 const site=host(blocks,row[3])
 if(!site||!data.buildings[row[3]]?.p.some(([x,z])=>Math.hypot(x-plan.x,z-plan.z)<.12))return
 const wing={...plan,yaw:yaw-Math.atan(bend),world:(a,d)=>plan.world((a+d*bend)/Math.hypot(1,bend),(d-a*bend)/Math.hypot(1,bend))}
 const trim=site.trimmed
 site.trimmed=(x,z)=>{
  const {a,d}=plan.local(x,z)
  return a>=-34.61&&a<=19.88&&Math.abs(d-frontage(a))<.84||trim?.(x,z)
 }
 // Keep the surveyed office floors, tower, adjoining businesses and
 // distant LOD. Remove only the glass covering the retail volume.
 const cuts=[cutFront(site,wing,-37.27,.3,4.82,.81,.66),cutFront(site,plan,-.27,19.81,4.82,.87,.66)]
 row[10]='custom'
 const left=plan.world(.3,0),right=plan.world(door*2-.3,0)
 row.splice(4,4,left.x,left.z,right.x,right.z)
 foundation(g,plan,-.06,19.54,.43,28.82)
 foundation(g,plan,-22.1,-.04,10.11,29.44)
 const near=(x,z)=>Math.abs(x-plan.x)<29&&Math.abs(z-plan.z)<19
 function apron(x,z){
  if(!near(x,z))return false
  const {a,d}=plan.local(x,z)
  return a> -13.26&&a<19.92&&d>=-5.42&&d<frontage(a)+.63
 }
 const clear=g.clearFixture,wall=g.portalWall
 g.clearFixture=(x,z)=>apron(x,z)||clear?.(x,z)
 g.portalWall=(x,z,r)=>{
  if(near(x,z)){
   const {a,d}=plan.local(x,z)
   for(const [l,b,t,h] of porch)if(a>l-r&&a<b+r&&-d>t-r&&-d<h+r)return true
  }
  return !!wall?.(x,z,r)
 }
 for(const a of [-.64,6.02]){const p=plan.world(a,-1.22);g.addPost(p.x,p.z,.113)}
 g.brothers={cuts,apron}
}
