// Shared desktop fixture. Keep the same order as the browser, including
// the hand-built lots and cuts that change the collision geometry.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
import {graph} from '../../roads.js'
import {elevation} from '../../relief.js'
import {addEastBoston} from '../../eastBoston.js'
import {districts} from '../../harbor.js'
import {mergeModels} from '../../cityModel.js'
import {storageLot} from '../../mainStreet.js'
import {squareLots} from '../../copley.js'
import {riverDecks,riverLots} from '../../decks.js'
import {parkLots} from '../../hatch.js'
import {clubLots,memorialBank,landings} from '../../wharves.js'
import {parkService} from '../../embankment.js'
import {restoreTunnel,storrowTrench} from '../../storrowTunnel.js'
import {parkway,parkwayRoads} from '../../parkway.js'
import {gardenPlan} from '../../lagoon.js'
import {basinRoads,northDecks} from '../../northPoint.js'
import {bowker} from '../../bowker.js'
import {departureRoad,departureDeck} from '../../departures.js'
import {centralArtery} from '../../artery.js'
import {passages} from '../../passage.js'
import {riverTrails} from '../../riverTrails.js'
import {greenCut} from '../../greenRoute.js'
import {replaceShelters} from '../../transit/network.js'
import {parseRim,striping} from '../../streets/rim.js'
import {revereLot} from '../../houses/revereLot.js'
import {stationLots} from '../../streets/headhouses.js'
import {venueStreets} from '../../places/arrowPlan.js'
import {installSections} from '../../traffic/sections.js'
import {installBands} from '../../surface/bands.js'
import {promenades} from '../../esplanade.js'

export async function world({streets=true,paint=streets,bands=false,rail=false,express,prepare}={}){
 const read=name=>readFileSync(new URL('../../dist/'+name,import.meta.url))
 await MeshoptDecoder.ready
 const scene=new T.Scene(),data=JSON.parse(read('city.json'))
 addEastBoston(data);districts(data,JSON.parse(read('harbor.json')))
 const stores=JSON.parse(read('storefronts.json')),buf=gunzipSync(read('metro.bin'))
 const blocks=mergeModels(data,stores,buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length))
 const b=read('relief.bin'),grid=b.buffer.slice(b.byteOffset,b.byteOffset+b.length)
 storageLot(data,blocks);squareLots(data,blocks);riverLots(data,grid,blocks)
 parkLots(data,blocks);clubLots(data,blocks);parkService(data,blocks)
 restoreTunnel(data)
 const boulevard=parkwayRoads(data)
 const garden=gardenPlan(data,grid,blocks)
 const basin=basinRoads(data,grid,blocks)
 const upper=departureRoad(data)
 centralArtery(data)
 venueStreets(data)
 stationLots(data,blocks)
 if(rail)replaceShelters(data,blocks)
 revereLot(data)
 prepare?.(data,blocks,stores)
 const g=graph(data)
 g.jobRoads=data.roads
 if(streets){
  g.corners=JSON.parse(gunzipSync(read('corners.bin')))
 }
 if(paint){
  const bytes=gunzipSync(read('curbs.bin'))
  striping(g,parseRim(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)))
 }
 g.garden=garden
 g.height=elevation(grid)
 memorialBank(g)
 bowker(g,data);northDecks(g,data,basin,express)
 departureDeck(g,data,upper)
 passages(g);riverDecks(g);storrowTrench(g);greenCut(g);riverTrails(g)
 parkway(g,boulevard);promenades(data,g);landings(g)
 if(bands){
  const raw=read('sections.bin')
  installSections(g,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
  installBands(g,gunzipSync(read('streetbeds.bin')))
 }
 const mat=new T.MeshLambertMaterial()
 g.pavement=Object.fromEntries(['road','paint','gold','sidewalk'].map(k=>[k,{mat,tile:7}]))
 g.player={}
 return {g,scene,data,stores,blocks,mat}
}
export function canvas(){
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({
 measureText:s=>({width:String(s).length*35}),createLinearGradient:()=>({addColorStop(){}}),
 createRadialGradient:()=>({addColorStop(){}})
},{get:(o,k)=>o[k]||(()=>{})})})}

}
