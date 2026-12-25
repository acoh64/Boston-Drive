import {plan} from './plan.js'
import {panelAtlas} from '../../panels.js'
import {batch} from '../../architectural.js'
import {staticGeometry} from '../../staticBuffers.js'
import * as T from 'three'
import {lighting,surface} from './surface.js'
import {halos} from './lighting.js'
import {backBars,bottleRack,mixer} from './bar.js'
import {decks} from './decks.js'
import {guests} from './guests.js'
import {transport} from './sequencer.js'
import {dance,mixSession,order,spin} from './activities.js'
import {floorGuest} from './sully.js'
import {room} from './room.js'

export {buildManray} from './front.js'
export {manrayLot} from './plan.js'
export const manray={...plan,model}

function model(v){
 const group=v.group
 const deck=transport(v.sound),session=mixSession(v,deck)
 let cue,soda,cast,eye,player,bottles,hasCamera=false
 const frustum=new T.Frustum(),clip=new T.Matrix4()
 const point=p=>{eye=p}
 function build(){
  const art=panelAtlas(1536,{pack:true})
  cue=lighting()
  const mat=surface(cue.uniforms),B=batch(T,mat,true)
  const lights=halos(group,cue.uniforms)
  room(B,art,lights)
  decks(B,art,lights)
  cast=guests(v,cue.uniforms)
  const rack=bottleRack(group,mat)
  backBars(B,art,lights,rack)
  bottles=rack.finish()
  soda=mixer(group,mat)
  const house=B.mesh('ManRay · dance hall, stage and Dominion Lounge')
  house.castShadow=house.receiveShadow=false
  staticGeometry(house.geometry)
  group.add(house)
  lights.finish()
  art.finish(group,'ManRay · letters, signs and handbills')
  group.updateMatrixWorld(true)
 }
 function enter(){
  if(!cue)build()
  group.visible=true
  step(0)
 }
 function leave(){
  group.visible=false
  eye=null;hasCamera=false
  deck.stop();session.reset()
 }
 function step(dt){
  if(!group.visible||!v.current)return
  const p=v.g.onFoot||plan.spawn,at=plan.local(p.x,p.z)
  const lounge=at.a>5.31&&at.d<13.3
  deck.step(dt,lounge?.274:at.d<5.6?.44:.789)
  session.step()
  cue.move(deck.beat,deck.live[3],dt)
  if(!hasCamera)cast.step(deck.beat,eye||[at.a,1.61,at.d])
 }
 // Cull individual instances against the actual walking or activity
 // camera. Keep rig poses current even when the camera is stationary.
 function view(cam){
  if(!group.visible||!v.current)return
  hasCamera=true
  cam.updateMatrixWorld();group.updateWorldMatrix(true,false)
  clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(group.matrixWorld)
  frustum.setFromProjectionMatrix(clip)
  const at=plan.local(cam.position.x,cam.position.z)
  cast.step(deck.beat,[at.a,cam.position.y-plan.y,at.d],frustum)
  bottles(frustum)
 }
 function action(id){
  if(!cue)enter()
  if(id==='decks')return spin(v,deck,session,point)
  if(id==='dance')return dance(v,deck,player??=floorGuest(group,cue.uniforms),point)
  if(id==='lounge')return order(v,deck,soda,point)
 }
 group.visible=false
 return {enter,leave,step,view,action}
}
