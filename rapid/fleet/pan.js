import * as T from 'three'
import {batch} from '../../architectural.js'
import {signs,black,steel,seal,machinery,metal,rod} from '../cars/layout.js'

// At Airport the 0700 switches between third rail (towards the tunnel)
// and overhead (towards Revere). Keep the head parallel to the wire.
// The animation is a function of schedule time, including after skips.
export function contact(train,airport){
 if(train.at?.id==='aport'||train.at&&train.at===airport){
  const f=train.finished?1:Math.max(0,Math.min(1,((train.t??0)-.16)/1.68))
  const open=f*f*(3-2*f)
  return train.dir<0?open:1-open
 }
 return airport&&train.d<(airport.mark?.(train.dir)??airport.d)?1:0
}
const arm=1.64,pivot=-3.86,datum=3.737
export function collector(L,material,stream){
 const B=batch(T,material.shell,true),H=batch(T,material.shell,true)
 const f=B.frame(0,0),g=H.frame(0,0)
 for(const s of signs){
  f.block(arm*.5,-.021,.193*s,arm,.042,.044,seal,machinery)
  f.block(.026,-.025,.192*s,.052,.051,.069,steel,metal)
  f.block(arm-.083,-.023,.193*s,.063,.046,.049,0xe27d31)
  f.beam([arm*.248,0,.191*s],[arm*.684,0,-.191*s],.012,black,5)
  g.block(.124*s,-.049,0,.059,.026,1.344,steel,metal)
  g.block(.124*s,-.023,0,.049,.023,1.26,black,machinery)
  for(const q of signs){
   g.beam([0,-.077,q*.196],[s*.124,-.043,q*.528],.019,seal,6)
   rod(H,[[.124*s,-.01,.623*q],[.124*s,-.018,.688*q],[.124*s,-.063,.754*q],
    [.124*s,-.117,.793*q]],.01,black,machinery,5)
  }
 }
 f.beam([0,0,-.279],[0,0,.279],.031,black,7)
 g.beam([0,-.08,-.309],[0,-.08,.309],.032,black,7)
 const links=stream(B.mesh(L.name+' · pantograph arms'),24)
 const heads=stream(H.mesh(L.name+' · contact strips'),12)
 const local=new T.Matrix4(),world=new T.Matrix4()
 return (body,service,lift)=>{
  const top=3.898+.792*lift
  const rise=(top-.08-datum)*.5
  const turn=Math.asin(rise/arm),run=Math.sqrt(arm**2-rise**2)
  local.makeRotationZ(turn).setPosition(pivot,datum,0)
  links.push(world.multiplyMatrices(body,local),service)
  local.makeRotationZ(Math.PI-turn).setPosition(pivot+run,datum+rise,0)
  links.push(world.multiplyMatrices(body,local),service)
  local.makeTranslation(pivot,top,0)
  heads.push(world.multiplyMatrices(body,local),service)
 }
}
