import * as T from 'three'
import {batch} from '../../../architectural.js'
import {panelAtlas} from '../../../panels.js'
import {staticGeometry} from '../../../staticBuffers.js'
import {lamplight,lit} from './paint.js'
import {asphalt} from './asphalt.js'
import {bindery} from './bindings.js'
import {mural} from './mural.js'
import {partyWalls} from './walls.js'
import {saleCarts,casework} from './trucks.js'
import {shoppers} from './readers.js'

export function buildLot(group,mat){
 const yard=new T.Group()
 yard.name='Brattle · West Street sale lot'
 const B=batch(T,lit(null,'steel'))
 const glass=batch(T,mat||lit(null,'window'))
 const art=panelAtlas(1456,{pack:true,lit:true})
 const books=bindery()
 asphalt(yard,B)
 partyWalls(yard,B,glass,art)
 mural(B,art)
 saleCarts(B,art,books)
 casework(B,art,books)
 yard.userData.volumes=books.finish(yard)
 const windows=glass.mesh('Brattle · fire escape windows')
 windows.castShadow=false
 yard.add(windows,B.mesh('Brattle · steel book trucks, wall shelving, gates and stairs'))
 for(const m of art.finish(yard,'Brattle · literary collage and sticker prices'))
  lamplight(m.material,'paper')
 for(const m of yard.children)staticGeometry(m.geometry)
 const tick=shoppers(yard)
 group.add(yard)
 return tick
}
