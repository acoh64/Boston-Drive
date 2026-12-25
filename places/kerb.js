import {pavement,gaze} from '../walkSpace.js'

// Find a street-level view that can be walked straight back to the
// entrance. Test railing, parked cars, furniture and the road edge.
export function doorstep(g,car,q){
 if(!q.local||!q.world)return
 const {x,z}=q.entrance,{a,d}=q.local(x,z)
 const valid=p=>pavement(g,car,p.x,p.z)&&!g.pedBlocked?.(p.x,p.z,.246)
 // A long shop on a narrow street can be seen better from the side.
 // Only use an alternate angle when there is room on the actual sidewalk.
 for(const [A,D,look,depth,pitch] of q.streetViews||[]){
  const p=q.world(A,D)
  if(valid(p)&&!g.surfaceRoad(p.x,p.z,.2)){
   return {...p,yaw:gaze(p,q.world(look,depth)),pitch,fov:78}
  }
 }
 let fallback
 for(const offset of [0,.47,-.47,.83,-.83]){
  for(let i=0;i<=15;i++){
   const dist=i*.425,p=q.world(a+offset,d-dist)
   if(!valid(p))break
   if(g.surfaceRoad(p.x,p.z,.279)&&i>1)break
   const score=dist-Math.abs(offset)
   if(fallback&&score<=fallback.score)continue
   fallback={...p,score,yaw:gaze(p,q.world(a,d+1.3)),pitch:Math.min(.269,.105+dist*.027),fov:78}
  }
  if(fallback?.score>4.79)break
 }
 return fallback
}
