import {random} from '../../roads.js'
import {halfDepth,rowDistance,unpack} from './layout.js'
import {plan} from './plan.js'
import {stationPool} from './pool.js'

const {floor,max,abs,hypot}=Math
const cell=(x,z)=>floor(x/32)*10000+floor(z/32)
function inventory(row){
 const p=unpack(row)
 // Stable order, independent of visiting order, so a borrowed bike leaves a
 // real gap even when the station streams out and comes back into range.
 const rng=random(Number(p.id.slice(1)))
 p.order=Array.from({length:p.capacity},(_,k)=>k)
 for(let i=p.order.length-1;i>0;i--){
  const j=floor(rng()*(i+1)),t=p.order[i]
  p.order[i]=p.order[j]
  p.order[j]=t
 }
 p.initial=max(3,floor(p.capacity*(.423+rng()*.366)))
 p.bikes=p.initial
 return p
}

export function createStations(scene,g,mat){
 const stations=plan.map(inventory),byId=new Map(),cells=new Map()
 const pool=stationPool(scene,g,stations)
 for(const p of stations){
  byId.set(p.id,p)
  // Expand the index enough for car collision tests. No allocation and no
  // map-wide search for the common case of a pedestrian in an empty block.
  const w=hypot(p.half,halfDepth)+4
  for(let a=floor((p.cx-w)/32);a<=floor((p.cx+w)/32);a++){
   for(let b=floor((p.cz-w)/32);b<=floor((p.cz+w)/32);b++){
    const k=a*10000+b
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push(p)
   }
  }
 }
 function blocks(x,z,r=.31){
  const list=r>4?stations:cells.get(cell(x,z))
  if(!list)return false
  for(const p of list){
   const a=x-p.cx,b=z-p.cz
   const u=max(0,abs(a*p.dx+b*p.dz)-p.half)
   const v=max(0,abs(b*p.dx-a*p.dz)-halfDepth)
   if(u*u+v*v<=r*r)return true
  }
  return false
 }
 const distance=(p,x,z)=>Math.min(rowDistance(p,x,z),hypot(x-p.x,z-p.z))
 function near(x,z,r=6){
  let found
  for(const p of stations){
   if(abs(p.cx-x)>r+12||abs(p.cz-z)>r+12)continue
   const d=distance(p,x,z)
   if(d<=r){found=p;r=d}
  }
  return found
 }
 function change(p,delta){
  if(!p||byId.get(p.id)!==p)return false
  // This is a single-player fleet. Simulate rebalancing at the extremes
  // so reusing a favorite start can never strand the player.
  if(p.bikes+delta<1||p.bikes+delta>=p.capacity)p.bikes=p.initial
  p.bikes+=delta
  pool.flash(p,p.order[p.bikes-(delta>0?1:0)])
  return true
 }
 function reset(){
  for(const p of stations)p.bikes=p.initial
  pool.reset()
 }
 return {stations,byId,near,distance,blocks,release:p=>change(p,-1),dock:p=>change(p,1),
  reset,step:pool.step}
}
