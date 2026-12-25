import * as T from 'three'
import {plan} from './plan.js'
import {lighting} from './light.js'
import {gallery} from './gallery.js'
import {reef} from './reef.js'
import {colonies} from './colonies.js'
import {safari,watch} from './finder.js'
import {seals} from './seals.js'
export {aquariumLot,centralWharf} from './wharf.js'

function model(v){
 const {group,g}=v
 const plaza=g.centralWharf&&seals(group)
 let tank,birds,exhibit,focus,time=0,splash=0
 function enter(){
  // Passers-by only need the street exhibit. Build the large indoor meshes
  // on first entry and release them with the normal venue eviction radius.
  if(!exhibit){
   const hall=new T.Group()
   group.add(hall)
   const build=lighting(hall)
   gallery(build)
   tank=reef(build,g.desktop!==false)
   birds=colonies(build,g.desktop!==false)
   build.finish()
   exhibit={group:hall,uniforms:build.uniforms}
  }
  exhibit.group.visible=true
  step(0)
 }
 function step(dt,clock=0,d=0){
  if(plaza)plaza(clock,!exhibit?.group.visible&&d<58)
  if(!exhibit?.group.visible)return
  time+=dt
  exhibit.uniforms.tick.value=time
  tank.step(time)
  birds(time)
  if(v.sound.enabled&&time>splash){
   splash=time+1.36
   const pan=Math.sin(.368*time)*.45
   v.sound.rush(761,.84,.032,2.1,0,pan)
   v.sound.rush(2554,1.81,.024,1.07,.08,-pan)
   v.sound.tone(387,.012,.221,.14,712,'sine',pan,.046)
   v.sound.tone(526,.009,.179,.296,903,'sine',pan,.038)
  }
 }
 function leave(){
  focus?.close()
  if(exhibit)exhibit.group.visible=false
 }
 function action(id){
  const active=id==='photo'?safari(v,tank.models):watch(v,id)
  const end=active.close
  active.close=()=>{focus=null;end()}
  return focus=active
 }
 return {enter,step,leave,action,view:cam=>focus?.view?.(cam),dispose:leave}
}
export const aquarium={...plan,model}
