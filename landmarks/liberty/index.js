import {frontage} from '../../places/frontage.js'
import {classrooms} from '../../places/killian/sash.js'
import {atrium} from './interior.js'
import {skylineCut} from '../parcel.js'
import {plan} from './plan.js'
import {yard} from './yard.js'
import {paving} from './paving.js'
import {suites} from './guest.js'
import {rooftop} from './roof.js'
import {jailhouse} from './wings.js'
import {floodlight} from './stone.js'
import {animate} from './pennants.js'

export function hotel(scene,g,mat){
 if(!g.hotel)return
 const V=frontage(scene,g,floodlight(mat),plan)
 V.windows=classrooms(V.group,'Liberty · iron, brass and glass',atrium,{w:'.555',base:0x564e42})
 jailhouse(V)
 rooftop(V)
 suites(V)
 paving(V)
 yard(V)
 animate(V)
 V.letters.finish(V.group,'Liberty · illuminated lettering')
 V.windows.finish()
 skylineCut(V,plan,mat,V.finish('Charles Street Jail and Liberty Hotel',1041,0,-33),
  x=>x>14?0x89533a:0x9b9b98)
 return V
}
