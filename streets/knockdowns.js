import {sprayAt} from './gusher.js'
import {spill} from './spill.js'
import {bump,settle} from './looseBody.js'

const {hypot}=Math

// Scenery is disposable. Keep the original placements immutable during
// the motion. An object can be hit once until it is restored out of sight.
export function knockdowns(scene,g,layout,quiet){
 const {grid,enabled}=layout
 const loose=[],pieces=quiet?null:spill(scene,g)
 let dirty=false,shadow=0
 function restore(i){
  const [o]=loose.splice(i,1)
  o.k.gone=false
  o.jet?.dispose()
  dirty=true
 }
 function reset(){
  for(const o of loose){o.k.gone=false;o.jet?.dispose()}
  pieces?.reset()
  dirty=true;loose.length=0;shadow=0
 }
 function impact(p){
  if(g.under||g.over||g.onFoot||g.aboard&&!g.aboard.land)return
  const radius=hypot(p.halfLength??2.31,p.halfWidth??.935)+1.04
  for(const k of grid.within(p.x,p.z,radius)){
   if(k.gone||!enabled(k))continue
   const o=bump(g,p,k)
   if(!o)continue
   if(loose.length===74)restore(0)
   k.gone=true
   loose.push(o)
   if(k.def.effect==='water')o.jet=sprayAt(scene,g,k,quiet)
   pieces?.scatter(o)
   g.streetClatter?.(o)
   dirty=true;shadow=0
  }
 }
 function step(dt,x,z){
  let animate=false
  pieces?.step(dt,x,z)
  for(let i=loose.length-1;i>=0;i--){
   const o=loose[i],dx=o.k.x-x,dz=o.k.z-z,d=dx*dx+dz*dz
   o.age+=dt
   if(d>296*296||o.age>34&&d>151*151){restore(i);continue}
   if(o.jet&&!o.jet.step(o.age,Math.sqrt(d)))o.jet=null
   if(o.asleep)continue
   animate=true
   settle(o,g,dt)
   if(o.asleep)shadow=0
  }
  const refresh=dirty||animate
  if(refresh&&(shadow-=dt)<=0){g.weather?.invalidate();shadow=.171}
  dirty=false
  return refresh
 }
 function draw(pool,x,z){
  for(const o of loose){
   const d=hypot(x-o.pos.x,z-o.pos.z)
   if(d<132)pool.add(o.k,o.matrix,d<43)
  }
 }
 return {loose,impact,step,reset,draw,pieces}
}
