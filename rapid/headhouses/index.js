import {buildNow} from '../../construction.js'
import {entries} from './layout.js'
import {builder,glassMaterial} from '../entrances/kit.js'
import {arrivals} from '../entrances/wayfinding.js'
import {north,haymarket} from './north.js'
import {chinatown,tufts} from './south.js'
import {backBay} from './bay.js'
import {state} from './state.js'
import {bowdoin} from './bowdoin.js'
import {government,crossing} from './transfers.js'
import {aquarium} from './aquarium.js'
import {maverick} from './maverick.js'

export {prepareUnderground,reserveUnderground} from './layout.js'

const designs={north,state,haecl:haymarket,chncl:chinatown,tumnl:tufts,bbsta:backBay,
 mvbcl:maverick,aqucl:aquarium,bomnl:bowdoin,gover:government,dwnxg:crossing}
export function buildUnderground(...args){return buildNow(undergroundSteps(...args))}
export function* undergroundSteps(scene,g,mat,networks=g.rapid.other){
 let completed=0
 const times=arrivals(),glass=glassMaterial()
 let shared=false
 for(const network of networks){
  // Share the Red Line drawing and timing hardware, but bind it to the
  // correct line. All geometry is generated in the city's world frame.
  const view=Object.create(g,{rapid:{value:network}})
  for(const stop of network.path.stops){
   const {id}=stop,draw=designs[id]
   if(!draw)continue
   // One center for both sets of State countdowns and their shared
   // physical casework. Their platform midpoints are 150 m apart.
   const center=id==='state'?{x:1441,z:-491}:stop
   const K=builder(scene,view,mat,glass,times,id,center)
   draw(K,entries[id],!shared)
   if(id==='state')shared=true
   K.finish()
   yield ++completed/(2+Object.keys(designs).length)
  }
 }
}
