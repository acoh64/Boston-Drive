// Desktop survey for fitting and regression tests only. The game never imports this.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {world,canvas} from '../../../tools/river/map.js'
import {pavement} from '../../../tools/traffic/pavement.js'
import {applySurvey} from '../../../neighborhoods.js'
import {businessDistricts} from '../../../shops/districts.js'
import {prepareRooms} from '../../../places/index.js'
import {storefronts} from '../../../storefronts.js'
import {register} from '../../../houses/register.js'
import {railway} from '../../../transit/network.js'
import {reservePavilions} from '../../../streets/green/pavilions.js'
import {greenLandmarks} from '../../../streets/green/landmarks.js'
import {parkingPlan} from '../../../traffic.js'
import {busNetwork} from '../../../traffic/transit.js'
import {curbPlan} from '../../../traffic/stops.js'
import {locations,occupies} from '../../../streets/placements.js'
import {nearby} from '../../../nearby.js'
import {dress} from '../../../street.js'
import {hotelLot} from '../../../landmarks/liberty/plan.js'
import {hotel} from '../../../landmarks/liberty/index.js'
import {eyeLot} from '../../../landmarks/eye/plan.js'
import {hospital} from '../../../landmarks/eye/index.js'
import {blossomLots} from '../../../landmarks/blossom/plan.js'
import {blossomStreet} from '../../../landmarks/blossom/index.js'
import {scienceMuseum} from '../../../scienceMuseum.js'
import {parkStreet} from '../../../shops/bayVillage.js'
import {davis} from '../../../davis.js'
import {centralSquare} from '../../../streets/central.js'
import {reserveStation} from '../../../streets/headhouses.js'
import {common} from '../../../common.js'
import {depot} from '../../../mainStreet.js'
import {copley} from '../../../copley.js'
import {boylstonPlaza} from '../../../shops/prudential.js'
import {dotWalk} from '../../../shops/dotWalk.js'
import {charlesWalk} from '../../../shops/charlesWalk.js'
import {fens} from '../../../fens.js'
import {memorial} from '../../../memorial.js'
import {gardenLanding} from '../../../lagoon.js'
import {fleet} from '../../../fleet.js'
import {publicGarden} from '../../../publicGarden.js'
import {greenLine} from '../../../greenLine.js'
import {parkwayArt} from '../../../parkwayArt.js'
import {hatchShell} from '../../../hatch.js'
import {embankment} from '../../../embankment.js'

const read=name=>readFileSync(new URL('../../../dist/'+name,import.meta.url))
function layer(name,parse=false){
 const b=gunzipSync(read(name+'.bin'))
 return parse?JSON.parse(b):b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
}

export async function surveyWorld(){
 canvas()
 const create=document.createElement
 document.createElement=()=>{
  const c=create(),ctx=c.getContext('2d')
  ctx.getImageData=ctx.createImageData=(x,y,w=x,h=y)=>({data:new Uint8ClampedArray(w*h*4)})
  c.getContext=()=>ctx
  return c
 }
 const {g,scene,data,blocks,stores,mat}=await world({bands:true,rail:true})
 g.desktop=g.dockNetwork=g.newInventory=true
 g.rail=railway(g)
 g.transit=busNetwork(g,JSON.parse(read('bus.json')))
 curbPlan(g)
 applySurvey(data.buildings,layer('facades',true))
 prepareRooms(data,stores,blocks,g)
 hotelLot(data,stores,blocks,g)
 eyeLot(data,stores,blocks,g)
 blossomLots(data,stores,blocks,g)
 businessDistricts(data,stores,blocks,g)
 const detail=layer('details',true)
 reserveStation(g,detail)
 reservePavilions(g,data)
 scene.userData.height=g.height
 davis(T,scene,data.buildings,stores,mat,g)
 memorial(T,scene,g)
 storefronts(T,null,g,data.buildings,stores,false)
 register(g,blocks,layer('houses',true))
 hotel(scene,g,mat)
 hospital(scene,g,mat)
 blossomStreet(scene,g,mat)
 centralSquare(scene,g,mat)
 scienceMuseum(scene,g,mat)
 greenLine(scene,g,mat)
 fleet(scene,g)
 gardenLanding(g)
 for(const draw of [hatchShell,publicGarden,embankment,parkwayArt,depot,copley,boylstonPlaza,
  common,fens,charlesWalk,parkStreet,dotWalk])draw(scene,g,mat)
 greenLandmarks(scene,g,data,mat)
 g.parking=detail.parking
 g.lightingMap=layer('lighting')
 g.forest=layer('forest')
 dress(scene,g,detail)
 const props=locations(g,layer('fittings'))
 const cars=nearby([...parkingPlan(g).tiles.values()].flat().filter(p=>!p.deck),10)
 const {surface}=pavement()
 function obstructed(x,z,r){
  if(!g.inBounds(x,z)||g.water.contains(x,z)||
   g.solids.contains(x,z)||g.collides(x,z,r,null)||g.pedBlocked(x,z,r)||
   g.transit.obstacles(x,z,r)||props.blocks(x,z,r))return true
  for(const p of cars.within(x,z,r+3.64))if(occupies(p,x,z,r))return true
  return false
 }
 function occupied(x,z,r){
  return g.surfaceRoad(x,z,.064)||obstructed(x,z,r)||
   g.cambridge(x,z)&&[1,5].includes(surface(x,z))
 }
 return {g,scene,mat,surface,occupied,obstructed,curbs:layer('curbs')}
}
