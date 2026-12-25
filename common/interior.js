// Boston Common's interior paths and landmarks. The Boylston edge and
// Central Burying Ground remain in common.js with the subway entrances.
import * as T from 'three'
import {air} from '../atmosphere.js'
import {batch} from '../architectural.js'
import {areaDetail,site} from '../publicWorks.js'
import {panelAtlas} from '../panels.js'
import {stateGrounds} from './gates.js'
import {bulfinch} from './bulfinch.js'
import {freedomPlaza} from './freedom.js'
import {monument} from './hill.js'
import {bandstand} from './bandstand.js'
import {frogPond} from './pond.js'
import {merryGoRound} from './carousel.js'
import {brewer} from './brewer.js'
import {visitors} from './trail.js'
import {sports} from './sports.js'
import {baker} from './flour.js'
import {tadpole} from './tadpole.js'
import {memorial} from './shaw.js'
import {garages} from './garage.js'

export function interior(scene,g,mat,figure){
 const updates=[],art=panelAtlas(1024,{lit:true,pack:true})
 // Five pre-survey fixtures sat across the pavement centerline. Keep
 // the rest of the inventory, including the benches along Liberty Mall.
 const clear=g.clearFixture
 const blocked=[[698.43,-146.74],[860.56,-265.92],[854.75,114.96],[836.22,-100.97],[831.28,-211.81]]
 g.clearFixture=(x,z)=>clear?.(x,z)||(x>698&&x<861&&z>-266&&z<115&&
  blocked.some(([u,v])=>Math.abs(u-x)<.03&&Math.abs(v-z)<.03))
 const animate=fn=>updates.push(fn)
 function area(title,x,z,range,build){
  const group=new T.Group(),B=batch(T,mat),S=site(B,g,0,0)
  const name='Boston Common · '+title
  build({scene,group,g,mat,figure,art,B,S,animate})
  group.add(B.mesh(name))
  areaDetail(scene,name,x,z,range,group)
 }
 const wave=g.common.bulfinch=bulfinch(scene,g)
 animate((x,z,t)=>{
  if((x-931)**2+(z+463)**2<653**2)wave(t)
 })
 area('State House · marble wings and gates',931,-463,611,stateGrounds)
 area('Soldiers and Sailors Monument',707,-163,886,monument)
 area('1965 Freedom Plaza',875,-104,372,freedomPlaza)
 area('Parkman Bandstand',781,-38,511,bandstand)
 area('Frog Pond',759,-234,514,frogPond)
 area('Frog Pond Carousel',678,-217,349,merryGoRound)
 area('Brewer Fountain',979,-245,393,brewer)
 area('Visitor Center and Freedom Trail',928,-200,431,visitors)
 area('Athletic fields',673,14,427,sports)
 area('Flour Bakery and Café',706,-33,313,baker)
 area('Tadpole Playground',844,-232,315,tadpole)
 area('Shaw and 54th Regiment Memorial',946,-387,279,memorial)
 area('Common Garage pavilions',592,-158,430,garages)
 const letters=new T.Group()
 art.finish(letters,'Boston Common · park lettering')
 areaDetail(scene,'Boston Common · inscriptions',769,-120,460,letters)
 g.common.tick=(dt,x,z)=>{
  for(const update of updates)update(x,z,air.bdTime.value,air.bdSeason.value)
 }
}
