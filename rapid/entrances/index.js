import {entries,placeDoors} from './layout.js'
import {builder,glassMaterial} from './kit.js'
import {arrivals} from './wayfinding.js'
import {alewife,porter} from './northwest.js'
import {davis,harvard,central,park} from './squares.js'
import {kendall} from './kendall.js'
import {downtown} from './downtown.js'
import {southStation} from './dewey.js'
import {broadway} from './broadway.js'
import {andrew} from './andrew.js'

export {prepareKiosks,reserveKiosks} from './layout.js'

// Charles/MGH and JFK/UMass already have their own outdoor stations.
const stations={alfcl:alewife,davis,portr:porter,harsq:harvard,cntsq:central,
 knncl:kendall,pktrm:park,dwnxg:downtown,sstat:southStation,brdwy:broadway,andrw:andrew}

export function buildKiosks(scene,g,mat){
 if(!g.rapid||g.desktop===false)return
 placeDoors(g)
 const times=arrivals(),glass=glassMaterial()
 for(const stop of g.rapid.path.stops){
  const {id}=stop,build=stations[id]
  if(!build)continue
  const K=builder(scene,g,mat,glass,times,id,stop)
  build(K,entries[id])
  K.finish()
 }
}
