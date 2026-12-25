import {panelAtlas} from '../../panels.js'
import {plan} from './plan.js'
import {workshop} from './finishes.js'
import {grandStair} from './stair.js'
import {foyer} from './lobby.js'
import {batesHall} from './hall.js'
import {readingTables,clocks} from './furniture.js'
import {hunt} from './hunt.js'
import {story} from './story.js'
import {tour} from './tour.js'

export const library={...plan,model:libraryRoom}
function libraryRoom(v){
 // The Dartmouth door has opaque bronze leaves. Build on entry only.
 // The host releases the group and its immutable buffers on streaming out.
 let tick
 function build(){
  const kit=workshop(v.group)
  const art=panelAtlas(1792,{pack:true})
  kit.section('McKim · Bates Hall',B=>batesHall(B,art))
  readingTables(kit,art)
  tick=clocks(v,kit,art)
  kit.section('McKim · Guastavino lobby',B=>foyer(B,art))
  kit.section('McKim · grand staircase',B=>grandStair(B,art))
  art.finish(v.group,'McKim · book bindings, murals, inlays and clock faces')
  v.group.updateMatrixWorld(true)
 }
 function enter(){
  if(!tick)build()
  v.group.visible=true
  tick()
 }
 function leave(){v.group.visible=false}
 function action(id){
  if(!tick)enter()
  if(id==='hunt')return hunt(v)
  if(id==='read')return story(v)
  return tour(v,id)
 }
 leave()
 return {enter,leave,action,step(){if(v.current)tick?.()}}
}
