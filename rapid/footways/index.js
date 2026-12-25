import {atCar,distance,gaze,pavement} from '../../walkSpace.js'
import {paths} from './paths.js'
import {busPaths} from './byBus.js'

const length=points=>points.reduce((sum,p,i)=>i?sum+distance(points[i-1],p):sum,0)
export const walkLinks=paths.map(([place,station,line,gate,dir,xy,roads=[],branch,door=0])=>{
 const steps=[]
 for(let i=0;i<xy.length;i+=2)steps.push({x:xy[i]/100,z:xy[i+1]/100})
 const crossings=roads.map(([index,street,marked=1,end=index+1])=>({index,end,street,marked:!!marked}))
 const metres=Math.round(length(steps))
 return {place,station,line,gate,dir,steps,crossings,metres,branch,door}
})

// A gate marked 0 is usable from either platform. Omit a filter to see
// the choices before a particular train or direction has been selected.
export function walksFrom(station,line,dir){
 return walkLinks.filter(p=>p.station===station&&(!line||p.line===line)&&(!dir||!p.dir||p.dir===dir))
}

// The player can park on a street the walking route must cross. Reject a
// blocked route, never aim through an obstruction. Moving traffic is checked
// at the exit only. The walker must still look and yield at every crossing.
export function footRoute(g,car,link,start){
 if(!link||(!walkLinks.includes(link)&&!busPaths.includes(link))||g.under)return null
 const points=link.steps.map(p=>({...p}))
 if(start){
  if(!Number.isFinite(start.x+start.z)||distance(start,points[0])>.45||g.surfaceRoad(start.x,start.z,.08))return null
  points[0]={x:start.x,z:start.z}
 }
 if(!pavement(g,car,points[0].x,points[0].z))return null
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],n=Math.ceil(distance(a,b)/.21)
  for(let j=0;j<=n;j++){
   const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
   if(atCar(x,z,car,.42)||g.collides(x,z,.31,null)||g.streetProps?.blocks(x,z,.29)||
      g.water.contains(x,z)||g.onRailBed?.(x,z,.32)||g.rail?.noWalk(x,z))return null
  }
 }
 const exit={...points[0],yaw:gaze(points[0],points[1]),pitch:-.079,fov:73}
 return {link,start:exit,points,crossings:link.crossings,metres:Math.round(length(points)),goal:points.at(-1)}
}

// The west sidewalk on Brookline Avenue narrows at Lansdowne. Shift three
// generated fixtures toward the curb before their height or frame is cached.
// Stay in the original 14 m cell used by streets/placements.js. No road or
// station geometry changes, and a newer inventory can omit these instances.
const kerb=[
 ['hydrant',-1932.73,736.60,-1932.48,736.79],
 ['sign',-1896.38,689.66,-1896.09,689.89],
 ['sign',-1931.18,734.52,-1930.88,734.75]
]
export function reserveFootways(g){
 const grid=g.streetProps?.grid
 if(!grid)return
 for(const [kind,x,z,u,v]of kerb)for(const p of grid.within(x,z,.009)){
  if(p.def.name===kind&&p.y==null){p.x=u;p.z=v}
 }
}
