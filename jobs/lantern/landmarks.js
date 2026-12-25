import {church,ship,hill} from './plan.js'
import {createSite} from './finish.js'
import {oldNorth} from './church.js'
import {frigate} from './ship.js'
import {monument} from './monument.js'

export {reserveLookouts} from './plan.js'

// Two slender railings flank the church steps. Treat the treads as three
// short rises without altering the footway, lane, or any deck overhead.
function churchSteps(g){
 for(const sign of [-1,1])for(let i=0;i<3;i++){
  const {x,z}=church.world(sign*1.913,.316+i*.491)
  g.addPost(x,z,.049)
 }
 const floor=g.walkY
 g.walkY=p=>{
  const y=floor(p)
  if(p.deck||Math.abs(p.x-church.x)>3||Math.abs(p.z-church.z)>3)return y
  const [a,d]=church.local(p.x,p.z)
  if(Math.abs(a)>1.96||d<-.09||d>1.556)return y
  const rise=d<.974?.305:d<1.264?.194:.083
  return Math.max(y,church.y+rise)
 }
}
export function buildLookouts(scene,g){
 if(!g.desktop||g.lookouts)return g.lookouts
 churchSteps(g)
 return g.lookouts=[
  createSite(scene,church,1,'Old North Church',oldNorth),
  createSite(scene,ship,2,'USS Constitution · Pier 1',frigate,384),
  createSite(scene,hill,3,'Bunker Hill Monument',monument)
 ]
}
