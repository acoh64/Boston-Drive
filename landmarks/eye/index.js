import {frontage} from '../../places/frontage.js'
import {classrooms} from '../../places/killian/sash.js'
import {brick} from './brick.js'
import {skylineCut} from '../parcel.js'
import {eye} from './plan.js'
import {tower,wards} from './tower.js'
import {parking,yard} from './yard.js'
import {arrivals} from './fruit.js'

export function hospital(scene,g,mat){
 if(!g.eyeLot)return
 const V=frontage(scene,g,mat,eye,1024,0)
 V.windows=classrooms(V.group,'Charles Street · steel window grid',wards,{w:'.982',base:0x56585a})
 const fruit=tower(V)
 brick(V)
 arrivals(V,g,fruit)
 yard(V);parking(V,g)
 V.lit.finish(V.group,'Mass Eye and Ear · drop-off signs')
 V.windows.finish()
 skylineCut(V,eye,mat,V.finish('Charles Street · Mass Eye and Ear',921,-44,-12),
  (x,z,y)=>x< -54?0x876a51:y<26&&x< -38?0x894832:0xd6d2c4)
 return V
}
