import {frontage} from '../frontage.js'
import {reserve,base} from './plan.js'
import {courtGround,walks} from './land.js'
import {portico} from './great.js'
import {wings} from './wings.js'
import {illuminated} from './lit.js'
import {classrooms} from './sash.js'

export function campusLot(data,blocks,g){
 reserve(blocks,g)
 if(g?.killian)walks(data,g)
}
export function killian(scene,g,mat){
 if(!g.killian)return
 const lit=illuminated(mat)
 const V=frontage(scene,g,lit,base,2048)
 V.details=frontage(scene,g,lit,base,512)
 V.sash=classrooms(V.group)
 portico(V)
 wings(V)
 V.sash.finish()
 V.finish('Main Group · Limestone and glass',1601,0,47)
 for(const m of V.group.children)if(m.name.endsWith(' · signs'))illuminated(m.material,false)
 courtGround(V.details,g)
 V.details.finish('Killian Court · South approach',433,0,81)
 return V
}
