import {fitout} from '../fitout.js'
import {plan,room} from './plan.js'
import {roomShell} from './room.js'
import {supporters} from './fans.js'
import {houseLights} from './lights.js'
import {televisions} from './screens.js'
import {trophyWall} from './relics.js'
import {penalties} from './keeper.js'
import {kitchen} from './kitchen.js'
import {mix} from './night.js'

export {phoenixLot} from './plan.js'
export {buildPhoenix} from './front.js'

function model(v){
 const audio=mix(v)
 let kit,tv,lights,cast,elapsed=0
 function build(){
  kit=fitout(v.group,room,{sheet:1536,pack:true,probe:[.08,1.62,-9],exposure:.909,
   warm:0xffddbc,windows:[.61,0,0,0]})
  const frames=roomShell(kit)
  lights=houseLights(kit,v.group)
  cast=supporters(v,kit)
  tv=televisions(v.group,frames)
  kit.finishUp('The Phoenix Landing · Central Square')
  v.group.updateMatrixWorld(true)
 }
 function visible(on){
  v.group.visible=on
  if(v.g.phoenixWindows)v.g.phoenixWindows.visible=!on
 }
 function enter(){
  if(!kit)build()
  visible(true)
  step(0)
 }
 function step(dt){
  if(!kit||!v.group.visible)return
  elapsed+=dt
  audio.step(dt,elapsed)
  lights(elapsed,audio.fade,audio.cheer)
  cast(dt,elapsed)
  tv.step(elapsed,audio.club)
 }
 function leave(){
  visible(false)
  audio.leave()
 }
 function action(id){
  if(!kit||!v.group.visible)enter()
  if(id==='wall')return trophyWall(v)
  if(id==='kitchen')return kitchen(v)
  if(id==='late')return audio.night()
  if(id==='penalties'){
   audio.kickoff()
   return penalties(v,s=>{if(!s)audio.finish();tv.show(s)},audio.react)
  }
 }
 visible(false)
 return {enter,step,leave,action,
  capture(renderer){if(v.group.visible)kit?.capture(renderer)},
  dispose(){leave();tv?.dispose();kit?.dispose()}}
}
export const phoenix={...plan,model}
