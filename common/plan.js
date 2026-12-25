import {clamp} from '../roads.js'
import {course} from '../course.js'
import {lanterns} from './lanterns.js'
import {shaw} from './shaw.js'
import {sportsLots,rectangle} from './diamonds.js'
import {pond,footways,courts,cusick,rao,pavilion,visitor,flourLot,playground} from './survey.js'

const {abs,hypot,max,min}=Math
export const pondY=9.65
export const fountainY=12
export const hill=[706.69,-163.02]
export const stage=[781.49,-37.83]
export const plaza=[875.22,-104.45]
export const fountain=[979.03,-244.74]
export const carousel=[678.04,-217.15]
export const circle=(x,z,r,n=36)=>Array.from({length:n},(_,j)=>{
 const a=j*2*Math.PI/n
 return [x+r*Math.sin(a),z+r*Math.cos(a)]
})

// Boston Common is surveyed independently of the Public Garden.
export function contains(p,x,z){
 let inPark=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[u,v]=p[j]
  if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inPark=!inPark
 }
 return inPark
}

function distance(p){
 const edge=course([...p,p[0]])
 return (x,z)=>contains(p,x,z)?0:edge.project(x,z).distance
}

// The base relief interpolates road elevations right across the park.
// Level only the water, sports surfaces and monument foundations. Keep
// all samples within a terrain triangle of a road or perimeter intact.
function grades(grid,outline,pondDistance){
 const edge=course([...outline,outline[0]])
 const dem=new Uint16Array(grid)
 const pitch=[distance(rao),distance(cusick)],court=distance(courts)
 for(let i=47;i<=84;i++)for(let j=-25;j<=10;j++){
  const x=i*12,z=j*12,k=i+656+(660+j)*1200
  if(!contains(outline,x,z)||edge.project(x,z).distance<17.1)continue
  let y=dem[k]
  function level(cm,d,a,b){
   const t=clamp((b-d)/(b-a),0,1)
   y+=(cm-y)*t*t*(3-2*t)
  }
  function pad(cm,[X,Z],a,b){level(cm,hypot(x-X,z-Z),a,b)}
  // Leave gentle drainage across the two diamonds, then roll up
  // toward the Tennis Courts and the steps of Parkman Bandstand.
  if(z> -98&&x<775){
   level(467+(x-650)*.58-z*.13,min(pitch[0](x,z),pitch[1](x,z)),5,29)
   level(681,court(x,z),12,27)
   pad(618,[705.45,-33.46],16,31)
  }
  pad(740,stage,17.8,31)
  pad(839,plaza,23,39)
  pad(917,[913.43,-162.82],21,31)
  pad(966,[848,-233],17,28)
  pad(pondY*100,carousel,18,31)
  pad(1257,hill,17.4,64)
  // Every triangle that can touch the shoreline needs all three
  // vertices on the same datum. The DEM diagonal is ~16.97 metres.
  level(pondY*100,pondDistance(x,z),17.15,33)
  pad(fountainY*100,fountain,21.6,32)
  dem[k]=Math.round(y)
 }
}

function buildings(data,blocks,inside){
 // The field's bleachers, seasonal carousel and round monuments are
 // building outlines in the base map. Remove only those now modelled
 // in Common geometry, including their duplicate city mesh records.
 const lots=data.buildings
 const replaced=new Set([5064,17775,17379,66138,67360,8653,8654,8631,11220,67527,70764])
 const footprints=data.portals??=[]
 for(const id of [17776,66276,66297,66474]){
  const shape=lots[id]?.p
  if(shape?.length&&inside(...shape[0])){
   footprints.push(shape)
   replaced.add(id)
  }
 }
 for(const id of replaced){
  const lot=lots[id]
  if(lot?.p?.length&&inside(...lot.p[0]))lot.retired=true
 }
 for(const block of blocks){
  if(!block.rows.some(r=>replaced.has(r.id)))continue
  block.rows=block.rows.filter(r=>{
   if(!replaced.has(r.id)||!lots[r.id]?.retired)return true
   block.facets-=r.nf;block.nv-=r.nv
   return false
  })
 }
 sportsLots(footprints)
 // The 54th Regiment memorial and the three sides of its granite terrace.
 const [A,D,t]=shaw
 const ledge=(x,z,w,d)=>rectangle(A+x*Math.cos(t)-z*Math.sin(t),D+x*Math.sin(t)+z*Math.cos(t),t,w,d)
 footprints.push(ledge(0,0,6.33,2.48),ledge(-.822,-.975,14.784,.498),
  ledge(-8.092,1.89,.54,6.106),ledge(6.393,2.012,.54,6.274))
 for(let j=0;j<playground.length;j++){
  const [x,z]=playground[j],[a,b]=playground[(j+1)%playground.length]
  if(x<835.29&&a<835.29)continue // arch at the west gate
  footprints.push(rectangle((x+a)/2,(z+b)/2,Math.atan2(b-z,a-x),hypot(a-x,b-z)+.052,.377))
 }
 const [a,b]=hill
 footprints.push(circle(...stage,4.6),Array.from({length:4},(_,j)=>{
  const t=j*Math.PI/2+.785398-.314
  return [a+8.192*Math.cos(t),b+8.192*Math.sin(t)]
 }))
 footprints.push(pavilion,visitor,flourLot,circle(...carousel,5.088),[[682,-218.47],[684,-218.47],[684,-216.56],[682,-216.56]])
}

export function commonPlan(data,grid,blocks=[]){
 const outline=data.parks[2171]
 if(outline?.[0]?.[0]!==480.9||!blocks.length)return null
 const inside=(x,z)=>x>478&&x<1060&&z>-401&&z<170&&contains(outline,x,z)
 const shore=distance(pond)
 function pondDistance(x,z){
  if(abs(x-756)>183||abs(z+232)>145)return Infinity
  return shore(x,z)
 }
 grades(grid,outline,pondDistance)
 buildings(data,blocks,inside)
 // At this scale the base map treats the four infield dirt patches as
 // beaches. The shaped infields, grass and warning tracks replace them.
 data.beaches=data.beaches.filter((p,i)=>![78,79,80,82].includes(i)||!inside(...p[0]))
 // Replace the coarse existing Brewer basin, and give the previously
 // missing Frog Pond the game's real water shading and collision.
 if(data.water[100]?.[0]?.[0]===983.2)data.water[100]=circle(...fountain,4.47,56)
 data.water.push(pond)
 data.paths=data.paths.filter(p=>{
  const [x,z]=p[0],[a,b]=p.at(-1)
  return !(inside((a+x)*.5,(b+z)*.5)||inside(x,z)&&inside(a,b))
 })
 const trails=[]
 for(const [id,w,points,kind,name] of footways){
  const q=points.slice()
  q.width=w
  q.asphalt=!kind
  data.paths.push(q)
  // Stop walking tracks at the curb and the parking garage door,
  // leaving the entire surveyed approach visible on the ground.
  let line=points
  if(id===23786710||id===63104579)line=points.slice(0,-1)
  // People circle Brewer on the inside of the path, away from the
  // four south-facing benches. The paving stays on its surveyed line.
  if(id===854094249)line=points.map(([x,z])=>[
   x+(fountain[0]-x)*.07,z+(fountain[1]-z)*.07
  ])
  const road=course(line)
  if(road.length<70||w<2||kind==='steps')continue
  trails.push({id,w,name,road})
 }
 return {inside,pondDistance,trails,lamps:lanterns}
}
