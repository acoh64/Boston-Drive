import {frontage} from '../../places/frontage.js'
import {classrooms} from '../../places/killian/sash.js'
import {wards} from '../eye/tower.js'
import {skylineCut} from '../parcel.js'
import {blossom,westEnd} from './plan.js'
import {warren} from './warren.js'
import {cox} from './cox.js'
import {apartments,residences} from './apartments.js'
import {grounds} from './grounds.js'

export function blossomStreet(scene,g,mat){
 if(!g.blossomLots)return
 const V=frontage(scene,g,mat,blossom,1024,0)
 V.windows=classrooms(V.group,'MGH · clinical windows',wards,{w:'1.739',base:0x696b6c})
 warren(V,g);cox(V)
 V.windows.finish()
 skylineCut(V,blossom,mat,V.finish('Charles Street · Warren and Cox buildings',812,-160,-27),
  (x,z,y)=>x< -165?y<8?0x8c4b37:0xb7b2a7:z< -40&&y>45?0x6c8394:0x9c5c4d)

 const A=frontage(scene,g,mat,westEnd,1024,0)
 A.windows=classrooms(A.group,'West End · river apartments',apartments,{w:'1.538',base:0x484f54})
 residences(A);grounds(A,g)
 A.windows.finish()
 skylineCut(A,westEnd,mat,A.finish('West End · Blossom to the river',765,-271,-29),
  (x,z,y)=>x> -230&&z> -13?0x758991:z< -52&&y<49?0x72968a:0xd7d6cd)
 return [V,A]
}
