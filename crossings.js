import {charlesCircle} from './charlesCircle.js'
import {redLine} from './redLine.js'
import {span} from './spans.js'
import {longfellow} from './longfellow.js'
import {massBridge,buBridge} from './massBridge.js'

export function crossings(scene,g,{L,H,U},mat){
 span(scene,g,L,mat,longfellow)
 span(scene,g,H,mat,massBridge)
 span(scene,g,U,mat,buBridge)
 const red=redLine(scene,g,mat,L),station=charlesCircle(scene,g,mat)
 return (dt,x,z)=>{red(dt,x,z);station(g.redLine)}
}
