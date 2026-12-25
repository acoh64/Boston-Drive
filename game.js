import {downloads,AssetError} from './downloads.js'
import {memorial,memorialVisit} from './memorial.js'
import {sealArtwork,staticGeometry,staticTexture} from './staticBuffers.js'
import {venueStreets} from './places/arrowPlan.js'
import {hotelLot} from './landmarks/liberty/plan.js'
import {hotel} from './landmarks/liberty/index.js'
import {eyeLot} from './landmarks/eye/plan.js'
import {hospital} from './landmarks/eye/index.js'
import {blossomLots} from './landmarks/blossom/plan.js'
import {blossomStreet} from './landmarks/blossom/index.js'
import {updateSites} from './landmarks/public.js'
import {doorstep} from './places/kerb.js'
import {venueSteps,prepareRooms} from './places/index.js'
import {walking} from './walking.js'
import {beaconHillPub,pubView} from './beaconHillPub.js'
import {footings,utilities} from './streetscape.js'
import {reginaPizza} from './reginaPizza.js'
import {santarpios} from './santarpios.js'
import {addEastBoston,addEastViaduct} from './eastBoston.js'
import {favorites,favoriteStop,pizzaViews,pizzaView} from './favorites.js'
import {landmarkDetails} from './landmarkDetails.js'
import {oyster} from './oyster.js'
import {hanover} from './hanover.js'
import {bookrow} from './bookrow.js'
import * as T from 'three'
import {loadCar} from './car.js'
import {exterior} from './coach/exterior.js'
import {storefronts} from './storefronts.js'
import {addTarget,marketCentral} from './target.js'
import {revereLot} from './houses/revereLot.js'
import {revere} from './houses/revere.js'
import {stationLots,reserveStation} from './streets/headhouses.js'
import {rims} from './streets/rim.js'
import {placeObjects} from './streets/placements.js'
import {centralSquare} from './streets/central.js'
import {centralStation} from './centralStation.js'
import {boylstonPlaza} from './shops/prudential.js'
import {dotWalk} from './shops/dotWalk.js'
import {parkStreet} from './shops/bayVillage.js'
import {charlesWalk} from './shops/charlesWalk.js'
import {fens} from './fens.js'
import {businessDistricts,streetscape} from './shops/districts.js'
import {reservePavilions} from './streets/green/pavilions.js'
import {greenLandmarks,cornerView} from './streets/green/landmarks.js'
import {duckStop} from './duck.js'
import {scienceMuseum} from './scienceMuseum.js'
import {viaduct} from './viaduct.js'
import {greenCut} from './greenRoute.js'
import {railway,replaceShelters} from './transit/network.js'
import {carHorn,engineActive,roadControls} from './transit/roadControls.js'
import {below} from './transit/central.js'
import {streetLanding} from './transit/doors.js'
import {pavement} from './walkSpace.js'
import {greenTour,platformView,railParking,railLink,readRailLink} from './transit/tour.js'
import {northernExpressway} from './rapid/lines/express.js'
import {buildExpressway,expressStart} from './rapid/lines/bents.js'
import {rapidTransit,rapidTour,tripLink} from './rapid/index.js'
import {extensions} from './rapid/lines/routes.js'
import {outings} from './rapid/outing/index.js'
import {reserveFootways} from './rapid/footways/index.js'
import {reserveLines} from './rapid/lines/borders.js'
import {landscapeCuts} from './rapid/lines/earth.js'
import {approachSteps} from './rapid/lines/open.js'
import {reserveStations,stationSteps} from './rapid/sunlit/index.js'
import {prepareUnderground,reserveUnderground,undergroundSteps} from './rapid/headhouses/index.js'
import {stationWeather} from './rapid/weather/index.js'
import {reserveLookouts,buildLookouts} from './jobs/lantern/landmarks.js'
import {prepareKiosks,reserveKiosks,buildKiosks} from './rapid/entrances/index.js'
import {reserveJFK,decksJFK,cutJFK,buildJFK} from './rapid/jfk/index.js'
import {greenSteps} from './greenLine.js'
import {craigieBridge} from './craigieBridge.js'
import {slipway} from './slipway.js'
import {cableBridge} from './zakim.js'
import {basinRoads,northDecks} from './northPoint.js'
import {gardenPlan,gardenLanding} from './lagoon.js'
import {commonPlan} from './common/plan.js'
import {walkLink} from './common/walks.js'
import {pauseMenu} from './pause.js'
import {boatLanding} from './boatLanding.js'
import {publicGarden} from './publicGarden.js'
import {gardenMall} from './gardenMall.js'
import {lagoonLife} from './lagoonLife.js'
import {gardenBridge} from './gardenBridge.js'
import {duckGarden,bronzeVisit} from './mallards.js'
import {common} from './common.js'
import {storageLot,depot} from './mainStreet.js'
import {copley,squareLots} from './copley.js'
import {rooftops} from './houses/roofline.js'
import {thresholdDetail} from './houses/streets.js'
import {register as homeSurvey} from './houses/register.js'
import {skyline as distantSkyline,renderNearby} from './daylight/skyline.js'
import {chaseFollow} from './chaseFollow.js'
import {frameBudget} from './resolution.js'
import {webSurveys} from './surveys.js'
import {urbanLayer,mergeModels,buildSurvey,modelGeometry} from './cityModel.js'
import {addBuildings} from './buildings.js'
import {terrain,sky} from './landscape.js'
import {winterVisits,parkFor} from './woods/tour.js'
import {captureView,skyFlight,heading,flightKeys,skyView,skyline,encodeView} from './skyCamera.js'
import {saveStill} from './photo.js'
import {winter} from './woods/winter.js'
import {grass} from './woods/grass.js'
import {streetSteps} from './street.js'
import {assemble} from './construction.js'
import {frameStats} from './frameStats.js'
import {transmission} from './drivetrain.js'
import {scorecard} from './etiquette.js'
import {driverCloseup} from './traffic/closeup.js'
import {curbPlan} from './traffic/stops.js'
import {passengers} from './traffic/passengers.js'
import {busOrigin,roadside} from './traffic/ride.js'
import {chaseCone,chasePitch,followBoom} from './chase.js'
import {vehicleSurface} from './ride/pavement.js'
import {fallowKin} from './places/fallow.js'
import {commuting} from './surface/riders.js'
import {cycling} from './surface/striping.js'
import {installBands} from './surface/bands.js'
import {installSections} from './traffic/sections.js'
import {busNetwork} from './traffic/transit.js'
import {trafficSteps} from './traffic.js'
import {graph,PI,sin,cos,abs,hypot,clamp} from './roads.js'
import {spawn,physics,angle} from './sim.js'
import {navigatorUI,speed} from './instruments.js'
import {river} from './charles.js'
import {promenades,esplanade} from './esplanade.js'
import {parkLots,hatchShell} from './hatch.js'
import {riverTrails} from './riverTrails.js'
import {clubLots,memorialBank,landings} from './wharves.js'
import {parkService,embankment} from './embankment.js'
import {boatHouses} from './clubs.js'
import {bowker,overpasses} from './bowker.js'
import {footbridges} from './footbridges.js'
import {storrowed} from './storrowed.js'
import {fleet} from './fleet.js'
import {parkwayArt} from './parkwayArt.js'
import {parkway,parkwayRoads} from './parkway.js'
import {storrowLining} from './storrowLining.js'
import {restoreTunnel,storrowTrench} from './storrowTunnel.js'
import {riverDecks,riverLots} from './decks.js'
import {crossings} from './crossings.js'
import {binary,civic,layers} from './civic.js'
import {davis} from './davis.js'
import {harvard} from './harvard.js'
import {finishes} from './architectural.js'
import {suspension} from './suspension.js'
import {feedback} from './ride/feedback.js'
import {coverPlates} from './surface/iron.js'
import {brokenStreets} from './potholes.js'
import {elevation,stance,groundObjects} from './relief.js'
import {applySurvey,streetCorners,hillGardens} from './neighborhoods.js'
import {pedestrians} from './pedestrians.js'
import {recreation} from './crowd/promenades.js'
import {streetLife} from './streetLife.js'
import {arcade} from './arcade.js'
import {counts} from './stats.js'
import {slideGame} from './slideGame.js'
import {broadcast} from './radio.js'
import {driver} from './cockpit/driver.js'
import {conversation} from './dialogue.js'
import {cityEvents} from './traffic/events.js'
import {incidents,eventOrigin} from './traffic/dispatch.js'
import {exteriorSound} from './streetSound.js'
import {fuelStops} from './pitStop.js'
import {bikeParking} from './bike/ride.js'
import {createStations} from './bike/stations/index.js'
import {reserveForecourts,createForecourts} from './forecourts/index.js'
import {motor} from './audio.js'
import {cockpit} from './windshield.js'
import {precipitation} from './precipitation.js'
import {reflections} from './reflections.js'
import {windowViews} from './glazing/views.js'
import {climate} from './atmosphere.js'
import {forecast} from './forecast.js'
import {optics} from './optics.js'
import {logan} from './logan.js'
import {airportFlights} from './aircraft.js'
import {addTunnels} from './tunnel.js'
import {terminalUpper} from './terminalDeck.js'
import {departureRoad,departureDeck} from './departures.js'
import {centralArtery} from './artery.js'
import {passages} from './passage.js'
import {districts} from './harbor.js'
import {sunshine} from './daylight/pass.js'
import {cityNight} from './night.js'
import {progressCar} from './arrival.js'
const $=id=>document.getElementById(id)
// Let this frame paint before returning to expensive geometry work. A promise
// resolved *in* rAF would start the next task in the pre-paint microtask queue.
const wait=()=>new Promise(done=>{
 if(document.hidden){
  // If the tab comes forward first, don't leave the player waiting on a
  // background timer that the browser can throttle to a second or more.
  const resume=()=>{
   document.removeEventListener('visibilitychange',resume)
   clearTimeout(limit)
   done()
  }
  const limit=setTimeout(resume,0)
  document.addEventListener('visibilitychange',resume)
  return
 }
 // WebKit may defer an animation frame indefinitely when the page is
 // partially covered or switching views. Let a normal task take over.
 const frame=requestAnimationFrame(()=>{clearTimeout(limit);setTimeout(done,0)})
 const limit=setTimeout(()=>{cancelAnimationFrame(frame);done()},80)
})
const controls={gas:false,brake:false,hand:false,turn:0}
let fade,graphicsLost=false,stopped=false,loadTimer
function toast(msg){
 clearTimeout(fade);$('notice').textContent=msg;$('notice').style.opacity=1
 fade=setTimeout(()=>$('notice').style.opacity=0,2200)
}
function failed(e,driving=false){
 if(stopped)return
 stopped=true
 clearTimeout(loadTimer)
 counts?.failure(driving?'interrupted':graphicsLost?'graphics':e instanceof AssetError?'asset':'startup')
 console.error(e)
 for(const d of document.querySelectorAll('dialog[open]'))d.close()
 $('hud').hidden=true;$('boot').hidden=false
 $('status').textContent=graphicsLost?'Graphics were interrupted. Reload to rebuild the city.':
  e instanceof AssetError?'Couldn’t finish loading '+e.file+'. Check your connection and try again.':
  driving?'The drive stopped unexpectedly. Reload to restart at your starting spot.':
  'Boston Drive couldn’t start. Check that your browser supports WebGL 2.'
 $('bootInfo').textContent=graphicsLost?'Graphics interrupted':driving?'Drive interrupted':'Loading interrupted'
 $('retry').hidden=false;$('progress').hidden=true
}
$('boot').dataset.started='true'
$('status').textContent='Loading Boston, Cambridge and Somerville…'
$('retry').hidden=true
$('retry').onclick=()=>location.reload()
// Offer a restart even if a browser stalls during model or font setup.
// Never interrupt a slow load, and clear the offer as soon as it advances.
function progress(){
 clearTimeout(loadTimer)
 if(!$('retry').hidden)$('bootInfo').textContent=''
 $('retry').hidden=true
 loadTimer=setTimeout(()=>{
  if(stopped||$('boot').hidden)return
  if(!document.hidden)counts?.warning?.('slow')
  $('bootInfo').textContent='Taking longer than usual. Keep waiting or try again.'
  $('retry').hidden=false
 },25000)
}
progress()
const traveled=progressCar($)
let lastYield=0
// Keep every progress milestone, but batch the waits for paint while a
// tab is hidden. Bound the work between yields so a foreground switch
// stays responsive, even when timer callbacks run just once a second.
async function paintCity(interval){
 if(performance.now()-lastYield<(document.hidden?160:interval))return
 await wait()
 lastYield=performance.now()
}
async function advance(percent){
 if(graphicsLost)throw Error('WebGL context lost')
 if(!stopped&&percent>$('progress').value)progress()
 traveled(percent)
 await paintCity(32)
}
async function stage(percent,text){
 if(graphicsLost)throw Error('WebGL context lost')
 progress()
 traveled(percent)
 $('status').textContent=text
 $('bootInfo').textContent=''
 await paintCity(0)
}
async function loadCity(scene,mobile){
 const read=downloads({surveys:webSurveys(),update({loaded,total,count,done,retry,file}){
  if(stopped||!total)return
  if(retry)counts?.warning?.('retry')
  progress()
  traveled(6+37*loaded/total)
  $('status').textContent=retry?'Retrying '+file+'…':'Loading Boston, Cambridge and Somerville…'
  $('bootInfo').textContent=done+' of '+count+' files  ·  '+(loaded/1e6).toFixed(1)+' / '+(total/1e6).toFixed(1)+' MB'
 }})
 const layer=name=>binary(name,read)
 const json=async name=>JSON.parse(new TextDecoder().decode(await layer(name)))
 // Start the large surveys first. A single rejection reaches the retry
 // screen immediately, even if another download is still in progress.
 const tasks={
  data:read.json('city.json'),urban:mobile?null:urbanLayer(read),car:loadCar(scene,read),
  survey:layers(read),expansion:read.json('harbor.json'),stores:read.json('storefronts.json')
 }
 if(!mobile)Object.assign(tasks,{
  granite:layer('curbs.bin'),items:layer('fittings.bin'),lightPlan:layer('lighting.bin'),
  roofPlans:json('roofs.bin'),homes:json('houses.bin'),forest:layer('forest.bin'),
  corners:json('corners.bin'),banding:layer('streetbeds.bin'),riders:layer('riders.bin'),
  aggregate:layer('aggregate.bin'),sections:read('sections.bin'),lines:read.json('bus.json')
 })
 const names=Object.keys(tasks),values=await Promise.all(Object.values(tasks))
 return Object.fromEntries(names.map((k,i)=>[k,values[i]]))
}
async function run(){
 const scene=new T.Scene,cam=new T.PerspectiveCamera(53,innerWidth/innerHeight,.23,1350)
 const mobile=matchMedia('(pointer:coarse)').matches
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 const sample=frameStats(renderer)
 const opticsPass=optics(renderer,mobile)
 const canvas=renderer.domElement
 canvas.setAttribute('aria-label','Drive the Highlander around Boston, Cambridge and Somerville');$('stage').prepend(canvas)
 // Some immutable CPU buffers have already been released. Rebuild them
 // on an explicit retry instead of rendering invalid data or looping reloads.
 let stopGraphics
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();graphicsLost=true
  try{stopGraphics?.()}catch(cleanup){console.error(cleanup)}
  failed('WebGL context lost')
 })
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
 const key=new T.DirectionalLight(0xffeed5,2.65);key.castShadow=true
 const shadow=key.shadow
 Object.assign(shadow.camera,{left:-65,right:65,top:65,bottom:-65,near:.1,far:520});shadow.camera.updateProjectionMatrix()
 shadow.mapSize.setScalar(mobile?1024:Math.min(renderer.capabilities.maxTextureSize,3072));shadow.bias=-.00011;shadow.normalBias=mobile?.096:.065
 const hemi=new T.HemisphereLight(0xfffcf5,0xd3c8b6,1.8)
 if(!mobile){hemi.color.set(0xe0edff);hemi.groundColor.set(0xdfc9ab);hemi.intensity=1.55}
 scene.add(key,key.target,hemi)
 const {data,car,expansion,stores,urban,survey,granite,items,lightPlan,roofPlans,homes,forest,corners,
  banding,riders,aggregate,sections,lines}=await loadCity(scene,mobile)
 await stage(44,'Matching streets and buildings…')
 car.root.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.receiveShadow=true})
 addEastBoston(data)
 districts(data,expansion)
 const blocks=mergeModels(data,stores,urban)
 storageLot(data,blocks);squareLots(data,blocks)
 const [detail,surfaces,grid,facades]=survey
 riverLots(data,grid,blocks)
 parkLots(data,blocks)
 clubLots(data,blocks)
 parkService(data,blocks)
 restoreTunnel(data)
 const boulevard=parkwayRoads(data)
 const garden=gardenPlan(data,grid,blocks)
 const commons=commonPlan(data,grid,blocks)
 const basin=basinRoads(data,grid,blocks)
 const upper=departureRoad(data)
 centralArtery(data)
 venueStreets(data)
 stationLots(data,blocks)
 if(!mobile)replaceShelters(data,blocks)
 const terrace=!mobile&&revereLot(data)
 await stage(47,'Connecting roads and bridges…')
 if(!mobile)reserveForecourts(data,blocks)
 if(!mobile){
  reserveJFK(data,blocks);prepareKiosks(data,blocks);reserveLookouts(data,blocks)
  reserveLines(data,blocks);prepareUnderground(data,blocks,stores)
 }
 const g=graph(data)
 g.dockNetwork=g.desktop=!mobile
 const dayArg=new URLSearchParams(location.search).get('day')
 if(/^[0-6]$/.test(dayArg))g.weekday=Number(dayArg)
 if(sections)installSections(g,sections)
 if(corners)g.corners=corners
 if(granite)g.rim=rims(scene,g,granite)
 g.garden=garden
 g.common=commons
 g.height=elevation(grid)
 memorialBank(g)
 scene.userData.height=g.height
 bowker(g,data)
 northDecks(g,data,basin,g.desktop?northernExpressway:null)
 departureDeck(g,data,upper)
 if(g.desktop)decksJFK(g,data)
 const levels=passages(g),decks=riverDecks(g)
 storrowTrench(g)
 greenCut(g)
 if(g.desktop){g.rail=railway(g);g.rapid=rapidTransit(g,extensions);cutJFK(g);landscapeCuts(g)}
 riverTrails(g)
 parkway(g,boulevard)
 promenades(data,g)
 landings(g)
 if(banding)installBands(g,banding)
 if(lines){g.transit=busNetwork(g,lines);curbPlan(g)}
 applySurvey(data.buildings,facades)
 prepareRooms(data,stores,blocks,g)
 hotelLot(data,stores,blocks,g)
 eyeLot(data,stores,blocks,g)
 blossomLots(data,stores,blocks,g)
 const frontage=businessDistricts(data,stores,blocks,g)
 detail.subway=detail.subway.filter(([x])=>Math.abs(x+3617.7)>.05)
 if(!mobile){reserveStation(g,detail);reserveKiosks(g,detail);reserveUnderground(g,detail);reserveStations(g,detail)}
 if(g.rail&&blocks.length)reservePavilions(g,data)
 const pavements=civic(scene,g,detail,surfaces)
 await stage(52,'Shaping the river and terrain…')
 sky(scene);terrain(scene,data,g);await stage(57,'Building neighborhoods…')
 const start=scene.children.length,mat=finishes(T,g.desktop&&opticsPass.supported)
 const compact=mobile||innerWidth<=760
 staticTexture(mat.map)
 if(compact)renderer.initTexture(mat.map)
 let current=start
 async function seal(){
  if(graphicsLost)throw Error('WebGL context lost')
  await sealArtwork(scene.children.slice(current),mat.map,compact)
  current=scene.children.length
  await paintCity(70)
 }
 harvard(T,scene,data.buildings,stores,mat)
 await seal()
 davis(T,scene,data.buildings,stores,mat,g)
 await seal()
 bookrow(T,scene,data.buildings,stores,mat)
 await seal()
 hanover(T,scene,data.buildings,stores,mat)
 await seal()
 reginaPizza(T,scene,data.buildings,stores,mat)
 await seal()
 santarpios(T,scene,data.buildings,stores,mat)
 addEastViaduct(T,scene,g,mat)
 const loganLights=logan(scene,g,data,mat)
 await seal()
 oyster(T,scene,data.buildings,stores,mat)
 await seal()
 landmarkDetails(T,scene,data.buildings,stores,mat)
 await seal()
 const pubRoom=beaconHillPub(T,scene,data.buildings,stores,mat)
 await seal()
 memorial(T,scene,g)
 await seal()
 footings(scene,data.buildings,stores)
 utilities(scene,g)
 await stage(63,'Opening the shops…')
 await advance(63.3)
 const shops=storefronts(T,scene,g,data.buildings,stores,mobile)
 scene.userData.shopLights.push(...loganLights)
 await advance(64.5)
 streetCorners(T,scene,data.buildings,mat)
 hillGardens(T,scene,data,mat,g)
 await advance(65.5)
 addBuildings(T,scene,data.buildings.filter(b=>{if(b.retired||b.corner||b.handBuilt)return false;const [x,z]=b.p[0];return !(x>-106&&x<35&&z> -884&&z< -787&&b.h===32)}),data.roads.filter(r=>!r.subway),g,mat)
 await stage(68,'Building the skyline…')
 if(data.buildings[1554]?.corner)addTarget(T,scene,mat)
 if(data.buildings[16761]?.store)marketCentral(T,scene,mat)
 if(mobile)centralStation(T,scene)
 river(scene,g)
 groundObjects(scene.children.slice(start),g.height)
 for(const root of scene.children.slice(start,current))root.traverse(o=>{
  if(o.isMesh&&!o.isInstancedMesh)staticGeometry(o.geometry)
 })
 await advance(69)
 if(terrace)revere(scene,g,mat,terrace)
 if(g.desktop&&blocks.length)fallowKin(scene,g,mat,blocks,stores)
 hotel(scene,g,mat)
 hospital(scene,g,mat)
 blossomStreet(scene,g,mat)
 if(homes)homeSurvey(g,blocks,homes)
 await advance(70)
 buildSurvey(scene,blocks,g,mat)
 if(g.desktop)distantSkyline(scene,g,blocks,modelGeometry,cam)
 await advance(71)
 if(homes)thresholdDetail(scene,g,mat)
 if(roofPlans)rooftops(scene,mat,roofPlans,blocks)
 await advance(72)
 const central=mobile?null:centralSquare(scene,g,mat)
 await stage(73,'Connecting the T…')
 const train=crossings(scene,g,decks,mat)
 if(g.rapid){
  await advance(73.4)
  g.rapid.load(scene,mat)
  await advance(74)
  await assemble(approachSteps(scene,g,data,mat),advance,74,74.34)
  await advance(74.34)
  buildJFK(scene,g,mat)
  await advance(74.43)
  buildKiosks(scene,g,mat)
  await advance(74.6)
  const platforms=await assemble(stationSteps(scene,g,mat),advance,74.6,75.7)
  g.rapid.weather=stationWeather(g,platforms)
  await advance(75.7)
  await assemble(undergroundSteps(scene,g,mat),advance,75.7,76.7)
  buildLookouts(scene,g)
 }
 await advance(76.7)
 overpasses(scene,g,mat)
 await advance(76.84)
 buildExpressway(scene,g,mat)
 await advance(76.96)
 overpasses(scene,g,mat,true)
 await advance(77.1)
 cableBridge(scene,g,mat)
 terminalUpper(scene,g,mat)
 slipway(scene,g,mat)
 craigieBridge(scene,g,mat)
 await advance(77.3)
 viaduct(scene,g,mat)
 scienceMuseum(scene,g,mat)
 await advance(77.4)
 const green=await assemble(greenSteps(scene,g,mat),advance,77.4,79)
 await stage(79,'Laying out the Esplanade…')
 footbridges(scene,g,mat)
 hatchShell(scene,g,mat)
 boatHouses(scene,g,mat)
 fleet(scene,g)
 gardenLanding(g)
 const waitingDuck=duckStop(scene,g)
 gardenBridge(scene,g,mat)
 await advance(79.2)
 publicGarden(scene,g,mat)
 gardenMall(scene,g,mat)
 const fowl=lagoonLife(scene,g,mat)
 boatLanding(scene,g,mat)
 duckGarden(scene,g,mat)
 await advance(79.5)
 storrowLining(scene,g,mat)
 embankment(scene,g,mat)
 await advance(79.75)
 parkwayArt(scene,g,mat)
 const jam=storrowed(scene,g,mat)
 esplanade(scene,g,mat)
 await stage(80,'Adding storefronts and landmarks…')
 if(blocks.length){
  depot(scene,g,mat);copley(scene,g,mat);boylstonPlaza(scene,g,mat)
  await advance(80.3)
  common(scene,g,mat);fens(scene,g,mat)
  await advance(80.7)
  charlesWalk(scene,g,mat);parkStreet(scene,g,mat);dotWalk(scene,g,mat)
 }
 await advance(81)
 if(g.desktop&&blocks.length)greenLandmarks(scene,g,data,mat)
 await advance(82)
 streetscape(scene,g,frontage,mat)
 if(g.desktop){
  await advance(83)
  g.forecourts=createForecourts(scene,g,mat,data,detail)
  g.bikeStations=createStations(scene,g,mat)
 }
 const flights=airportFlights(scene,data.airport,g)
 addTunnels(scene,g,levels,mat)
 const audio=motor(),streetSound=exteriorSound(audio,g)
 await stage(84,'Opening the doors…')
 const rooms=g.places=await assemble(venueSteps(scene,g,mat,audio,show,toast,clear,toggleSound),advance,84,85.2)
 if(items)g.newInventory=true
 if(lightPlan)g.lightingMap=lightPlan
 if(forest)g.forest=forest
 await advance(85.2)
 const trees=await assemble(streetSteps(scene,g,detail),advance,85.2,86.9)
 if(g.bikeStations){
  const blocked=g.pedBlocked
  g.pedBlocked=(x,z,r=.273)=>g.bikeStations.blocks(x,z,r)||!!blocked?.(x,z,r)
 }
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
 await advance(86.9)
 if(g.grove&&g.masts)g.holiday=winter(scene,g,quiet)
 const lawn=g.grove?grass(scene,g,data,quiet):null
 await advance(87.4)
 if(items)g.streetProps=placeObjects(scene,g,items,quiet)
 await advance(88.1)
 if(g.desktop)reserveFootways(g)
 if(banding){
  g.cycles=cycling(scene,g)
  g.commuting=commuting(scene,g,riders)
 }
 await advance(88.6)
 g.dialogue=conversation(g,audio)
 g.car=car
 const state=g.player={dist:0,wheel:0}
 const gearbox=g.gearbox=transmission()
 let lastLightX=1e5,look=0,tilt=0,follow=0,drag=null,lookTimer=0,camType=0,dragged=false
 let walk,seatControls
 let paused=false,nav,active=false,lastHUD=-Infinity,lastObjX=1e5,lastObjZ=1e5,hit,dialog=null
 let tier=1,prev=performance.now(),lastWall=0
 const budget=frameBudget()
 let measuringFrames=false
 const resetFrames=()=>{measuringFrames=false;budget.reset()}
 document.addEventListener('visibilitychange',resetFrames)
 addEventListener('blur',resetFrames);addEventListener('focus',resetFrames);addEventListener('pageshow',resetFrames)
 const keys=new Set,touches=new Map
 function adjust(){
  if(graphicsLost)return
  const ratio=Math.min(devicePixelRatio,1.65,Math.sqrt((mobile?1170000:2230000)/(innerWidth*innerHeight)))*tier
  renderer.setDrawingBufferSize(innerWidth,innerHeight,ratio)
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
  lastHUD=-Infinity
 }
 adjust();addEventListener('resize',()=>{budget.reset();adjust()})
 function clear(keepActivity=false){
  keys.clear();touches.clear();drag=null;walk?.release(keepActivity===true)
  document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'))
  Object.assign(controls,{gas:false,brake:false,hand:false,turn:0})
 }
 // Defer a key-up that would swing a racquet, release a shot or finish
 // a pour until the same activity actually resumes.
 const afterPause=new Map()
 let fromPause=false
 function show(name,screen){
  if(stopped)return
  if(!name||name==='paused')fromPause=false
  else if(dialog===$('paused'))fromPause=true
  if(name==='city'&&games.mode)name='arcade'
  $('link').hidden=true
  if(dialog&&dialog.open)dialog.close()
  dialog=name?$(name):null
  if(name==='paused'){
   const rail=view?.rapid||view?.rail
   const tag=rail?.path?.name||(view?.rail||view?.greenShot?'Green Line':view?.free?'Aerial photo':games.mode?'Challenge':rooms.room?.name||(walk.riding?'Bluebikes':g.transit?.riding?'Bus':walk.inside?'Beacon Hill Pub':walk.active?'On foot':'Highlander'))
   const place=rail?.stop?.name||walk?.landmark?.name||(walk.active?$('walkPlace').textContent:games.mode?games.title:$('road').textContent)
   const link=nav.streetView(walk.position||view||state,walk.active?walk.yaw:view?view.yaw+look:state.yaw)
   panel.open({walk,view,games,rooms,photo:skyAllowed(),tag,place,link,on:audio.enabled,screen})
   $('sharelink').lastChild.textContent=shareLabel()
  }
  if(name==='arcade'&&!games.mode){
   $('freeDrive').textContent=walk.active||view?'Return to car':'Free drive'
  }
  if(name){streetSound.hush();g.dialogue?.stop();rooms.sound.route(false)}
  paused=!!dialog;clear(!!rooms.focus);audio.update(0,false,paused||!!walk?.active)
  g.radio?.update(paused||walk?.active||games.mode==='slide')
  if(dialog){dialog.showModal();dialog.scrollTop=0}
  else{
   for(const [code,owner] of afterPause)if(owner===rooms.focus)rooms.release({code})
   afterPause.clear()
  }
  if(name==='paused')$('resume').focus({preventScroll:true})
  resetFrames()
  prev=performance.now()
 }
 // Optional street-height view for a shared location. Movement and all
 // ordinary three-coordinate links use the original driving cameras.
 let view=null
 function warp(h,rev=h.reverse){
  walk?.drive()
  view=null
  levels.choose(h.s?.tube||null)
  if(!g.inBounds(h.x,h.z)){
   h=g.nearest(h.x,h.z,s=>s.len>10&&g.inBounds(s.a.x,s.a.z)&&g.inBounds(s.b.x,s.b.z),true)
   rev=false
  }
  spawn(state,h,rev)
  traffic.centerStart(state,h)
  g.locateDeck(state,h)
  if(!g.inBounds(state.x,state.z)||[-1.36,0,1.36].some(f=>g.collides(state.x+f*h.s.dx,state.z+f*h.s.dz))){state.x=h.x;state.z=h.z}
  if(h.name==='MIT Great Dome'||h.name==='MIT Building 66'){
   view=h.name==='MIT Great Dome'?{x:-1312,z:-435,yaw:.423,pitch:.086,fov:21.5}:
    {x:-1089,z:-766,yaw:1.48,pitch:.38,fov:84}
   camType=0
  }
  if(h.shopView){
   view=h.shopView;camType=0
   // Starting at a pizzeria from map search also offers the other angles.
   const pizza=favorites.findIndex(([id,name])=>pizzaViews[id]&&name.replace('’',"'")===h.name)
   if(pizza>=0&&view.favorite==null)view=favoriteStop(g,pizza).shopView
   if(h.name==='Beacon Hill Pub'&&view.favorite==null)selectPubRoom('street')
  }
  resetWorld(h)
 }
 function resetWorld(h){
  boom.reset();g.manners.separate();g.operating=false;gearbox.reset();seatControls?.reset();g.exterior?.reset()
  g.locateDeck(state,h)
  traffic.reset();g.commuting?.reset();walkers.reset();effects.reset();g.ride.reset();g.streetProps?.reset()
  follow=state.yaw;look=0;tilt=0;lookTimer=0;lastObjX=lastLightX=1e5;lastHUD=-Infinity
  hit=g.nearest(state.x,state.z)
 }
 nav=navigatorUI(scene,data,g,state,warp,show,toast,visitRail,()=>walk?.position||view||state,()=>{
  // When directions are requested from a station, put the driver at the
  // street by that platform before computing the first turn.
  if(walk?.active)walk.drive()
  if(view?.rapid||view?.rail?.game)metroTour.command('KeyR')
  else if(view?.rail){act();follow=state.yaw;resetRailCam()}
 })
 await stage(89,'Bringing the streets to life…')
 const vehicles=new T.Group();scene.add(vehicles)
 const broken=brokenStreets(scene,g)
 if(g.desktop)g.covers=coverPlates(scene,g)
 const report=scorecard(g,show)
 g.ride=suspension(g,audio)
 const boom=followBoom(g),feel=feedback(g.desktop&&!quiet)
 await advance(90)
 const traffic=g.traffic=await assemble(trafficSteps(vehicles,g),advance,90,91.15)
 g.gameNotice=()=>toast('Home game  ·  Jersey St closed   ·   E to walk to Gate A')
 g.detourNotice=event=>{
  if(event.id==='closure')nav.guide({...event.exit,name:'Exeter Street past the library'})
  toast(event.name+' closed  ·  '+(event.turn>0?'Right':'Left')+' on '+event.via)
 }
 await advance(91.15)
 const commuters=passengers(vehicles,g)
 g.deckChange=tube=>{g.tubeVisibility?.();traffic.reset();g.commuting?.reset();walkers.reset();effects.reset();g.ride.reset();lastHUD=-Infinity;g.weather?.invalidate();if(tube)toast(tube.name||'Ted Williams Tunnel  ·  '+(tube===g.tubes[0]?'Logan Airport':'Boston'))}
 const closeup=driverCloseup(scene,renderer,g,traffic)
 await advance(91.3)
 const walkers=pedestrians(scene,g,mobile),effects=streetLife(scene,g,audio)
 await advance(92)
 const parkLife=g.desktop?recreation(scene,g,data.paths):null
 let free=null
 function rememberTrip(){
  free??={foot:walk?.bookmark(),tube:g.under,state:{...state},view,camType,look,tilt,lookTimer,route:nav.destination()}
  walk?.drive()
 }
 function place(at){
  if(at){
   rememberTrip()
   const {tube,...spawnPoint}=at
   levels.choose(tube||null)
   act();camType=0;dragged=false
   spawn(state,g.nearest(at.x,at.z,null,true));Object.assign(state,spawnPoint,{dist:0})
   resetWorld()
  }else if(free){
   levels.choose(free.tube)
   Object.assign(state,free.state);state.v=state.spin=state.slip=0
   resetWorld()
   ;({view,camType,look,tilt,lookTimer}=free)
   nav.restore(free.route)
   free.foot?.()
   free=null
  }
 }
 const ride=slideGame(renderer,audio,{
  enter(){rememberTrip();act();audio.silence()},
  pause:()=>show('paused'),menu:()=>games.menu(),sound:()=>toggleSound(),exit:()=>games.exit()
 })
 g.jobRoads=data.roads
 function visitCommon(q){
  if(!q||!g.common)return false
  if(games.mode)games.exit()
  show();nav.guide(null)
  warp(g.nearest(q.x,q.z,s=>s.road.n===q.street,true))
  act();camType=0;walk.startAt(q)
  return true
 }
 g.visitCommon=visitCommon
 const playTennis=()=>enterPlace(rooms.list.find(q=>q.id==='tennis'),'tiebreak')
 const games=arcade(scene,g,nav,audio,place,show,ride,toast)
 g.challengeActive=()=>!!games.mode
 g.playAt=id=>games.start(id)
 walk=walking(T,scene,g,state,keys,clear,toast)
 stopGraphics=()=>{streetSound.hush();paused=true;walk.drive();clear();audio.update(0,false,true)}
 function getOut(){
  if(games.mode||walk.active)return
  if(g.under||g.over?.trench){toast('Leave the tunnel to get out');return}
  if(view?.room){walkIn(view.room);return}
  if(walk.exitCar()){act();camType=0;follow=state.yaw}
 }
 function walkIn(room){
  act();camType=0;follow=state.yaw
  walk.startPub(room)
 }
 $('enterPub').onclick=()=>walkIn(view?.room)
 $('getOut').onclick=getOut
 $('walkMap').onclick=()=>nav.open()
 function returnToCar(){
  if(view?.rapid||view?.rail?.game){metroTour.command('KeyR');show();return}
  if(view?.free){skyToggle();return}
  walk.drive();act();follow=state.yaw;resetRailCam();show()
 }
 function quitTrip(){
  if(games.mode){games.exit();return}
  if(rooms.focus){rooms.finish();show();return}
  returnToCar()
 }
 const panel=pauseMenu(g,{
  visit:visitCommon,
  sound:toggleSound,
  pictures:()=>enterPlace(rooms.list.find(q=>q.id==='santarpios'),'gallery'),
  restart:()=>{
   if(games.mode)games.start(games.mode)
   else if(view?.rapid?.game||view?.rail?.game){metroTour.command('retry');show()}
  },
  quit:quitTrip,
  stand(){show();getOut()},
  street(){show();walk.leaveRoom()}
 })
 $('parkedCar').onclick=returnToCar
 $('freeDrive').onclick=()=>games.mode?games.exit():returnToCar()
 $('quitCurrent').onclick=()=>games.exit()
 $('rideQuit').onclick=()=>games.exit()
 $('pauseActivity').onclick=()=>show('paused')
 $('visitPub').onclick=()=>{visit(pubIndex);walkIn('walk')}
 function busRide(v,itinerary){
  if(games.mode)games.exit()
  show();nav.guide(null)
  const {hit,reverse,start}=roadside(g,v)
  warp(hit,reverse)
  act();camType=0;walk.startAt({...start,itinerary})
 }
 $('visitBus').hidden=!g.transit
 $('visitBus').onclick=()=>busRide(busOrigin(g.transit))
 function rideBike(id){
  if(!g.bikeStations||games.mode)return false
  const p=walk?.position||view||state
  const dock=id?g.bikeStations.stations.find(s=>s.id===id):
   g.bikeStations.stations.reduce((a,s)=>hypot(s.x-p.x,s.z-p.z)<hypot(a.x-p.x,a.z-p.z)?s:a)
  if(!dock)return false
  if(dialog)show()
  nav.guide(null)
  warp(bikeParking(g,dock));act();camType=0
  walk.startAt({x:dock.x,z:dock.z,yaw:dock.yaw,bike:dock})
  return true
 }
 g.startBike=rideBike
 $('visitBike').onclick=()=>rideBike()
 function resetRailCam(){
  look=tilt=0;lookTimer=Infinity;drag=null;dragged=false
 }
 function visitRail(id,dir=1,ride=false,line,camMode=0,side=0){
  const spot=g.rail&&platformView(g.rail,id,dir,line)
  if(!spot)return false
  const h=railParking(g,spot)
  if(!h)return false
  if(games.mode)games.exit()
  if(dialog)show()
  nav.guide(null);warp(h);act();camType=0
  view=spot;resetRailCam()
  g.rail.watch=view.rail
  g.rail.advance(0,view.x,view.z)
  if(ride)railTour.board(camMode,side)
  railTour.step()
  return true
 }
 function visitSights(id){
  const corner=cornerView(g,id)
  if(!corner)return false
  if(dialog)show()
  nav.guide(null);warp(corner.start);act();camType=0;view=corner.view;resetRailCam()
  railTour.step()
  return true
 }
 function stationStreet(){
  const v=view?.rail
  if(!v||v.ride)return
  if(metroTour?.planner?.finish())return
  const point=streetLanding(g,state,v,pavement)
  if(!point){toast('The sidewalk is blocked. Try the other side.');return}
  act();walk.startAt(point)
 }
 const railTour=greenTour(g,show,()=>view,visitRail,()=>{act();follow=state.yaw},resetRailCam,visitSights,stationStreet,keys,toast)
 const metroTour=rapidTour(g,{
  getView:()=>view,setView:v=>view=v,reset:resetRailCam,show,toast,
  land(h){
   if(games.mode)games.exit()
   if(dialog)show()
   nav.guide(null);warp(h);act();camType=0
  },
  walk:point=>walk.startAt(point),
  green:()=>railTour.open(),transfer:visitRail
 })
 if(metroTour)g.operate=()=>metroTour.begin('#play=operator')
 function visitMemorial(){
  if(games.mode)games.exit()
  nav.guide(null);show()
  const {x,z}=memorialVisit
  warp(g.nearest(x,z,s=>s.road.n==='Union Street',true))
  act();camType=0;walk.startAt(memorialVisit)
 }
 $('visitMemorial').onclick=visitMemorial
 function destination(q){
  const spot=q.parking||q.entrance
  const h=g.nearest(spot.x,spot.z,s=>s.road.n===(q.road||q.street),true)||g.nearest(spot.x,spot.z,null,true)
  return {...h,name:q.title||q.name}
 }
 function enterPlace(q,station){
  if(q.id==='pub'){
   visit(pubIndex)
   if(station==='street'){act();getOut()}
   else if(station!=='car')walkIn(station||'walk')
   return
  }
  if(games.mode)games.exit()
  show();nav.guide(null)
  warp(destination(q))
  act();camType=0
  if(station==='car')return
  if(station==='street'){
   const spot=doorstep(g,state,q)
   if(spot)walk.startAt(spot)
   else getOut()
   return
  }
  walk.enterPlace(q,station)
 }
 const trips=outings(g,scene,rooms,walk,nav,metroTour,()=>view,h=>{
  if(games.mode)games.exit()
  show();nav.guide(null);warp(h);act();camType=0
 },toast,busRide)
 rooms.menu.wire(enterPlace,q=>{
  walk.drive();act();show()
  nav.guide(destination(q));toast('Follow the blue line  ·  Stop and get out with E')
 },trips)
 const pubIndex=favorites.findIndex(s=>s[0]==='pub')
 const pizzaButtons=document.querySelectorAll('[data-angle]')
 function selectAngle(index){
  view=pizzaView(favoriteStop(g,view.favorite),index)
  look=tilt=0;drag=null;camType=0
 }
 for(const b of pizzaButtons)b.onclick=()=>selectAngle(+b.dataset.angle)
 const pubButtons=document.querySelectorAll('[data-room]')
 function selectPubRoom(room){
  view=pubView(favoriteStop(g,pubIndex),room)
  look=tilt=0;drag=null;camType=0
 }
 for(const b of pubButtons)b.onclick=()=>selectPubRoom(b.dataset.room)
 function visit(i,room='street'){
  if(games.mode)games.exit()
  i=(i+favorites.length)%favorites.length
  const stop=favoriteStop(g,i)
  nav.guide(null);show();warp(stop)
  if(i===pubIndex)selectPubRoom(room)
 }
 let shownView
 // Keep vehicle rendering and simulation in step during the Green
 // Line street tour, even when the camera hides the Highlander.
 const showTraffic=()=>!view||!!(view.free||view.rail||view.rapid||view.greenShot)
 function showTour(){
  $('skyCamera').hidden=!view?.free
  document.body.classList.toggle('skyMode',!!view?.free)
  if(!view?.free)document.body.classList.remove('skyClear')
  const touringRails=!!(view?.rail||view?.greenShot)
  $('rapidBar').hidden=!view?.rapid||!!view.rapid.game
  $('shiftPanel').hidden=!(view?.rapid?.game||view?.rail?.game)
  $('railBar').hidden=!touringRails||!!view?.rail?.game
  document.body.classList.toggle('railTour',touringRails||!!view?.rapid)
  const visiting=view?.favorite!=null
  $('favorites').hidden=!visiting
  document.body.classList.toggle('touring',visiting||touringRails||!!view?.rapid)
  if(!visiting)return
  const i=view.favorite,stop=favoriteStop(g,i)
  $('favoriteIndex').textContent=String(i+1).padStart(2,'0')+' / '+favorites.length
  $('favoriteArea').textContent=stop.area
  $('favoriteName').textContent=stop.name
  $('favoriteStreet').href=stop.reference
  $('favoriteStreet').hidden=!!view.room
  $('enterPub').hidden=$('pubRooms').hidden=!view.room
  $('enterPub').lastChild.textContent=view.room==='street'?'Walk in':'Explore'
  const angles=pizzaViews[favorites[i][0]]
  $('pizzaAngles').hidden=!angles
  if(angles){
   for(const b of pizzaButtons){
    b.textContent=angles[+b.dataset.angle][0]
    b.setAttribute('aria-pressed',+b.dataset.angle===(view.angle||0))
   }
   if(view.angle)$('favoriteStreet').href=nav.streetView(view,view.yaw)
  }
  $('favorites').classList.toggle('pub',!!view.room)
  for(const b of pubButtons)b.setAttribute('aria-pressed',String(b.dataset.room===view.room))
 }
 $('prevFavorite').onclick=()=>visit((view?.favorite??0)-1)
 $('nextFavorite').onclick=()=>visit((view?.favorite??0)+1)
 $('visitPizza').onclick=()=>visit(favorites.findIndex(s=>s[0]==='regina'))
 $('visit').onclick=()=>visit(view?.favorite??0)
 $('driveHere').onclick=act

 g.onImpact=event=>{g.manners.impact(event);effects.impact(event);games.impact(event)}
 function honk(){
  carHorn(view,audio,g,walkers,traffic)
 }
 $('beep').onclick=honk
 const mirrors=cockpit(car)
 const outside=precipitation(scene,g,mobile)
 const solar=g.solar=sunshine(g,renderer,scene,key)
 const lighting=cityNight(scene,g,key,hemi,car,traffic)
 let dark=false
 function signal(on){
  dark=on
  const btn=$('night')
  btn.setAttribute('aria-pressed',String(on))
  btn.title=on?'Switch to day (N)':'Switch to night (N)'
  btn.querySelector('use').setAttribute('href',on?'#sun':'#moon')
  document.body.classList.toggle('night',on)
 }
 const weather=climate(scene,g,key,hemi,renderer,lighting,signal,mobile)
 const reflect=reflections(scene,renderer,g,opticsPass,aggregate)
 const coach=g.exterior=g.desktop?exterior(scene,g,renderer,opticsPass,car,lighting,toast):null
 const glassPass=g.desktop&&opticsPass.supported?windowViews(scene,g,renderer,opticsPass):null
 const openForecast=forecast(weather,opticsPass,show,toast,g.desktop)
 function timeOfDay(on){weather.set({hour:on?23:14.75,cycle:false});signal(on)}
 function toggleNight(){
  if(weather.locked){toast('Time set by this challenge');return}
  timeOfDay(!dark)
  toast(dark?'Night driving':'Daylight')
 }
 $('night').onclick=toggleNight

 const radio=g.radio=broadcast(audio,(item,status)=>{
  $('radioChip').hidden=!item
  $('radioTitle').textContent=status||item?.title||''
  $('radioTopic').textContent=item&&!status?item.type+'  /  The Rotary':'The Rotary'
  $('radioToggle').textContent=item?'Turn radio off':'Play The Rotary'
  $('radioNext').disabled=!item
  const preset=!!item&&radio.patsOnly
  $('radioPats').textContent=preset?'All sports':'Pats only'
  $('patsChip').textContent=preset?'All sports':'Pats'
  $('patsChip').title=(preset?'Return to The Rotary':'Play only Patriots calls')+' (Shift+T)'
  if(preset)$('radioTopic').textContent='Patriots  /  The Rotary'
  document.body.classList.toggle('tuned',!!item)
  if(!item&&status)toast(status)
 },()=>({x:state.x,z:state.z,mode:games.mode,dark,weather:g.weather?.condition,
  speed:state.v,temper:g.temper,road:hit?.s?.road?.n,incident:g.manners.alert,story:g.dispatch?.news||(g.jetNoise>.165?'jet':null),
  tunnel:!!g.under||!!g.over?.trench,rush:g.rushHour||0}))
 function tune(){
  if(!radio.enabled&&!audio.enabled)toggleSound()
  if(!audio.enabled){toast('Enable audio to listen');return}
  radio.toggle()
  if(radio.enabled&&paused&&!walk.active&&dialog===$('paused'))show()
 }
 function tunePats(){
  if(!audio.enabled)toggleSound()
  if(!audio.enabled){toast('Enable audio to listen');return}
  radio.preset()
  if(paused&&!walk.active&&dialog===$('paused'))show()
 }
 $('radioPats').onclick=$('patsChip').onclick=tunePats
 $('radioToggle').onclick=$('radioOff').onclick=tune
 $('radioNext').onclick=$('radioSkip').onclick=()=>radio.skip()
 $('radioVolume').oninput=e=>radio.gain(+e.target.value/100)
 seatControls=driver(g,car,nav,audio,lighting,toast,tune,canvas,cam)
 const fuel=fuelStops(g,seatControls,nav,warp,resetWorld,()=>!walk.active&&!games.mode&&!g.aboard&&!view,toast)
 g.startFuel=id=>{if(dialog)show();camType=0;return fuel?.land(id)}
 const events=cityEvents(g,show,encounter)
 let menuOnLoad=false
 let requestedPhoto=false
 g.takePostcard=()=>{if(g.desktop)requestedPhoto=true}
 function skyAllowed(){
  return g.desktop&&!games.mode&&!walk?.active&&!g.aboard&&(!g.under&&!g.over?.trench||view?.free)&&!view?.room&&!view?.rapid&&!view?.rail&&!view?.greenShot
 }
 function enterSky(q){
  const last=view?.free?view.camType:camType
  clear()
  view=captureView(g,q,last)
  camType=0;look=tilt=0;dragged=false;lookTimer=Infinity
  lastHUD=-Infinity
 }
 function skyToggle(){
  if(!skyAllowed())return
  if(paused)show()
  if(view?.free){
   camType=view.camType
   clear();act();dragged=false;follow=state.yaw
   lastHUD=-Infinity
   return
  }
  if(abs(state.v)>.61){toast('Stop to launch the camera');return}
  state.v=0
  const spot=view||state
  enterSky({x:spot.x,z:spot.z,yaw:spot.yaw+look,eye:view?Math.max(3.2,view.eye||0):Math.max(11.5,g.viewHeight(spot.x,spot.z)-g.height(spot.x,spot.z)+8.4),
   pitch:view?view.pitch+tilt:-.321,fov:view?.fov||56})
 }
 function skyStep(dir){
  if(!view?.free)return
  const n=skyline.length,i=view.index<0?(dir<0?n-1:0):(view.index+dir+n)%n
  enterSky(skyView(g,i,cam.aspect))
 }
 function skyHUD(){
  $('skyLocation').textContent=view.limit||(!view.modified&&view.title)||g.city(view.x,view.z)
  $('skyRead').toggleAttribute('data-limit',!!view.limit)
  $('skyBearing').textContent=heading(view.yaw+look)
  $('skyHeight').textContent=Math.round(view.eye*3.28084)+' ft'
  $('skyLens').textContent=Math.round(cam.fov)+'° FOV'
  $('skyTour').textContent=view.index<0?'Skyline tour':(view.index+1)+' / '+skyline.length
 }
 $('openSky').onclick=$('skyReturn').onclick=skyToggle
 $('skySnap').onclick=()=>{requestedPhoto=true}
 $('skyTour').onclick=$('skyNext').onclick=()=>skyStep(1)
 $('skyPrevious').onclick=()=>skyStep(-1)
 function lensStep(delta){
  view.fov=clamp(view.fov+delta,14,90)
  view.modified=true
 }
 canvas.addEventListener('wheel',e=>{
  if(view?.free&&!paused&&!e.ctrlKey){
   lensStep(clamp(e.deltaY*(e.deltaMode===1?1.46:.046),-8,8))
   e.preventDefault()
  }
 },{passive:false})
 function encounter(id){
  if(id==='pickups'&&g.pickups){
   const example=g.pickups.example()
   if(!example)return false
   if(dialog)show()
   if(games.mode)games.exit()
   nav.guide(null)
   warp(example.hit,false);camType=0;act()
   g.pickups.stage(example.stop)
   toast('Double parked  ·  F for sound  ·  H to honk')
   return true
  }
  if(g.holiday&&Object.hasOwn(winterVisits,id)){
   const start=winterVisits[id],stamp=parkFor(g,start)
   if(!stamp)return false
   if(dialog)show()
   if(games.mode)games.exit()
   nav.guide(null);warp(stamp)
   weather.set({hour:19.45,condition:start.condition,cycle:false,season:3})
   events.walks()
   camType=0;act();walk.startAt(start)
   toast(start.title+'  ·  K to save a photo  ·  O for more walks')
   return true
  }
  if(!g.dispatch||!Object.hasOwn(incidents,id))return false
  const spot=eventOrigin(g,id)
  if(!spot)return false
  if(dialog)show()
  if(games.mode)games.exit()
  nav.guide(null)
  warp(spot,cos(incidents[id][3]-spot.yaw)<0)
  camType=0;act();dragged=false;lookTimer=Infinity
  g.dispatch.stage(id)
  if(incidents[id][6]){
   lookTimer=0;toast(incidents[id][6]+'  ·  '+incidents[id][4])
   return true
  }
  toast('Emergency response  ·  '+incidents[id][4]+(audio.enabled?'':'  ·  F for sirens'))
  return true
 }
 function begin(){
  if(stopped)return
  if(games.mode)games.exit()
  walk.drive()
  if(dialog)show()
  nav.guide(null);levels.choose(null)
  if(location.hash==='#night')timeOfDay(true)
  menuOnLoad=g.desktop&&location.hash==='#lights'?'lights':g.desktop&&location.hash==='#events'?'events':location.hash==='#places'?'places':location.hash==='#challenges'
  if(location.hash==='#common=walks'&&g.common){
   visitCommon(walkLink('#common'));menuOnLoad='common';return
  }
  if(visitCommon(walkLink(location.hash)))return
  if(metroTour?.begin(location.hash))return
  const highway=/^#i93=(north|south)$/.exec(location.hash)
  if(highway){
   const start=expressStart(g,highway[1])
   if(start){
    warp(start,false)
    toast(start.s.bridge.name+'   ·   Northern Expressway')
    return
   }
  }
  if(g.rapid&&location.hash==='#transit')menuOnLoad='rapid'
  if(trips?.byBus.link(location.hash))return
  const outing=trips?.link(location.hash)
  if(outing){
   if(outing.direct&&trips.start(outing.place))return
   menuOnLoad=outing
  }
  const pump=/^#fuel(?:=([a-z0-9]+))?$/.exec(location.hash)
  if(pump&&g.startFuel(pump[1]||'w29902309'))return
  const bike=/^#bike(?:=([a-z0-9]+))?$/.exec(location.hash)
  if(bike&&rideBike(bike[1]||'n3061427061'))return
  const stairs=/^#stairs=([a-z]+)(?:\/([bcde]))?(\/in)?$/.exec(location.hash)
  if(stairs&&visitRail(stairs[1],stairs[3]?-1:1,false,stairs[2]?.toUpperCase())){stationStreet();return}
  const station=readRailLink(location.hash)
  if(station&&visitRail(...station))return
  if(visitSights(location.hash.slice(1)))return
  if(location.hash==='#pickups'&&encounter('pickups'))return
  if(encounter(/^#event=([a-z]+)$/.exec(location.hash)?.[1]))return
  if(location.hash==='#memorial'){visitMemorial();return}
  if(location.hash==='#appleton'){
   const approach=g.trails.find(b=>b.style==='appleton'&&!b.link).sample(-1.2)
   warp(g.nearest(341.2,-736,s=>s.road.n==='Charles Street',true))
   act();camType=0;walk.startAt(approach);return
  }
  if(location.hash==='#play=tennis'||location.hash==='#tennis'){playTennis();return}
  // Start beyond the crosswalk, facing the one-way traffic. Both
  // directions of the tour also work on the original touch map.
  if(location.hash==='#charles'||location.hash==='#charles=north'){
   const [x,z]=location.hash==='#charles'?[341.2,-736]:[357.454,-830.295]
   const start=g.nearest(x,z,s=>s.road.n==='Charles Street',true)
   if(start){warp(start,false);camType=0;return}
  }
  const byBus=/^#bus=([A-Z0-9]+)(?:\/(\d+)(?:\/(\d+))?)?$/.exec(location.hash)
  if(byBus&&g.transit){
   const v=busOrigin(g.transit,byBus[1],byBus[2],byBus[3])
   if(v){busRide(v);return}
  }
  const venue=/^#enter=([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/.exec(location.hash)
  if(venue){
   const room=venue[1]==='pub'?{id:'pub'}:rooms.list.find(q=>q.id===venue[1])
   if(room){enterPlace(room,venue[2]);return}
  }
  const explore=/^#pub=(walk|outside|karaoke|darts|hoops|foosball|golf|punch)$/.exec(location.hash)
  if(explore){
   visit(pubIndex)
   if(explore[1]==='outside'){act();getOut()}
   else walkIn(explore[1])
   return
  }
  const pub=/^#pub(?:=(street|bar|mirror|games))?$/.exec(location.hash)
  if(pub){visit(pubIndex,pub[1]);return}
  const favorite=/^#favorites(?:=([a-z]+)(?:-([12]))?)?$/.exec(location.hash)
  if(favorite){
   const i=Math.max(0,favorites.findIndex(s=>s[0]===favorite[1]))
   visit(i)
   if(favorite[2]&&pizzaViews[favorites[i][0]])selectAngle(+favorite[2])
   return
  }
  if(location.hash==='#ducklings'){
   const {x,z}=bronzeVisit
   warp(g.nearest(x,z,s=>s.road.n==='Beacon Street',true))
   act();camType=0;walk.startAt(bronzeVisit);return
  }
  const dock=/^#dock=(mit|cbi|swan|duck)$/.exec(location.hash)
  if(dock&&g.moorings?.launch?.[dock[1]]){
   const {start,gate}=g.moorings.launch[dock[1]]
   const mit=dock[1]==='mit',duck=dock[1]==='duck'
   const spot=duck?g.north.pickup.sample(167):gate
   warp(g.nearest(spot.x,spot.z,s=>s.road.n===(duck?'Science Park':mit?'Memorial Drive':'Charles Street')&&!s.bridge,true))
   act();walk.startAt({yaw:start.yaw,...gate})
   toast(duck?'Press E to board the Duck Boat':'Press E to cast off  ·  B to see all challenges')
   return
  }
  const direct=/^#play=(red|park|move|slide|cbi|mit|swan|duck|storrow|dig|airport|snow|coffee|pro|last|cake|school|valet|lantern)$/.exec(location.hash)
  if(direct&&(g.desktop||!['school','valet','lantern'].includes(direct[1]))){
   warp(g.nearest(-164,424,s=>s.road.n==='Boylston Street',true))
   games.start(direct[1]);return
  }
  if(location.hash==='#resume'){
   try{
    const saved=JSON.parse(sessionStorage.getItem('driveReturn'))
    history.replaceState({},'',location.pathname)
    if(saved&&[saved.x,saved.z,saved.yaw].every(Number.isFinite)&&g.inBounds(saved.x,saved.z)){
     const h=(saved.tube&&g.underground(saved.x,saved.z,g.tubes[saved.tube-1]))||g.nearest(saved.x,saved.z,null,true)
     warp(h,cos(saved.yaw-h.yaw)<0)
     if(h.d<45&&!g.collides(saved.x,saved.z)){state.x=saved.x;state.z=saved.z;follow=state.yaw=saved.yaw}
     if(saved.dark)timeOfDay(true)
     state.dist=saved.dist||0;camType=saved.camType||0
     nav.restore(saved.route)
     return
    }
   }catch{}
  }
  const overhead=/^#sky=(\d+)$/.exec(location.hash)
  if(g.desktop&&overhead&&skyline[+overhead[1]-1]){
   const q=skyView(g,+overhead[1]-1,cam.aspect)
   const h=g.nearest(q.x,q.z,null,true)
   if(h){warp(h,cos(q.yaw-h.yaw)<0);enterSky(q);return}
  }
  const loc=location.hash.slice(1).split(',').map(Number)
  const aerial=loc.length===7||loc.length===9
  if((loc.length===3||loc.length===6||aerial)&&loc.every(Number.isFinite)&&g.inBounds(loc[0],loc[1])){
   const below=loc.length===3&&g.underground(loc[0],loc[1])
   const car=loc.length===9&&g.inBounds(loc[7],loc[8])&&g.nearest(loc[7],loc[8],null,true)
   const parked=car&&car.d<35
   const h=parked?car:below&&below.d<.09?below:g.nearest(loc[0],loc[1],null,true)
   if(h&&h.d<(aerial?1850:loc.length===6?193:40)){
    warp(h,cos(loc[2]-h.yaw)<0)
    if(aerial&&g.desktop){
     if(parked&&![-1.37,0,1.37].some(d=>g.collides(loc[7]+d*sin(loc[2]),loc[8]+d*cos(loc[2])))){
      state.x=loc[7];state.z=loc[8];state.yaw=angle(loc[2]);follow=state.yaw
      g.locateDeck(state,h)
     }
     enterSky({x:loc[0],z:loc[1],yaw:loc[3],pitch:loc[4],fov:loc[5],eye:loc[6]})
    }else if(loc.length===6){
     view={x:loc[0],z:loc[1],yaw:angle(loc[3]),pitch:clamp(loc[4],-.85,1.44),fov:clamp(loc[5],14,90)}
     camType=0;lookTimer=Infinity
    }
    return
   }
  }
  warp(g.nearest(-164,424,s=>s.road.n==='Boylston Street',true))
  look=.46;tilt=-.122;lookTimer=Infinity
 }
 begin()
 if(!view&&!walk.active&&!games.mode&&new URLSearchParams(location.search).get('camera')==='driver'){
  camType=1;look=tilt=lookTimer=0
 }
 addEventListener('hashchange',begin)
 function garage(){
  if(games.mode){games.menu();return}
  const {x,z,yaw,dist}=state
  try{sessionStorage.setItem('driveReturn',JSON.stringify({x,z,yaw,dist,tube:g.tubes.indexOf(g.under)+1,camType,dark,route:nav.destination()}))}catch{}
  clear();streetSound.hush();audio.update(0,false,true);paused=true
  location.assign('garage/')
 }
 $('toGarage').onclick=$('pauseGarage').onclick=garage
 addEventListener('pageshow',e=>{if(e.persisted&&!dialog)show()})
 function recover(){
  if(walk.active){walk.drive();return}
  if(games.mode){games.start(games.mode);return}
  if(g.under){warp(g.underground(state.x,state.z,g.under),false);toast(g.under?.name||'Ted Williams Tunnel');return}
  let h=g.nearest(state.x,state.z,s=>s.road.n&&s.road.t!=='service'&&s.len>12,true)
  const k=clamp(h.t,6,h.s.len-6)-h.t
  h.x+=h.s.dx*k;h.z+=h.s.dz*k
  const direction=cos(h.yaw-state.yaw)<0?-1:1
  const edge=!g.inBounds(h.x+direction*h.s.dx*48,h.z+direction*h.s.dz*48)
  warp(h,edge?direction>0:!h.s.road.o&&direction<0)
  toast(h.s.road.n)
 }
 function toggleSound(){
  const on=audio.toggle($('talk').checked);$('audio').setAttribute('aria-pressed',on);$('audio').firstChild.firstChild.setAttribute('href',on?'#volume':'#muted')
  $('menuAudio').firstChild.firstChild.setAttribute('href',on?'#volume':'#muted')
  $('menuAudio').lastChild.textContent=on?'Sound on':'Sound off'
  panel.sound(on)
  g.radio?.update(paused||walk.active||games.mode==='slide')
  if(!on)g.dialogue.stop()
  if(!paused)toast(on?'City sound on':'City sound off')
 }
 $('menuAudio').onclick=$('soundSetup').onclick=toggleSound
 function dismiss(){
  if(games.finished)games.exit()
  else if(fromPause)show('paused')
  else show()
 }
 const cameras=['Chase camera','Driver’s seat','Hood camera']
 function cycle(){
  if(view?.rapid){metroTour.command('KeyC');return}
  if(view?.rail||view?.greenShot){railTour.camera();return}
  if(walk.active){walk.camera();return}
  view=null
  camType=(camType+1)%3;look=0;tilt=0;lookTimer=0;follow=state.yaw;drag=null;toast((g.aboard?.cameras||cameras)[camType])
 }
 $('view').onclick=cycle;$('recover').onclick=recover;$('audio').onclick=toggleSound
 $('menu').onclick=()=>show('paused');$('resume').onclick=()=>show()
 for(const d of document.querySelectorAll('dialog')){
  d.querySelector('.close').onclick=dismiss
  d.oncancel=e=>{e.preventDefault();dismiss()}
  d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}}
 }
 function shareLabel(){return games.mode?'Share this challenge':view?.free?'Share this view':'Share this starting spot'}
 $('sharelink').onclick=async()=>{
  const h=g.under?g.underground(state.x,state.z,g.under):g.nearest(state.x,state.z,null,true)
  const locationData=view?.rapid?[tripLink(view.rapid)]:fuel?.current&&!walk.active&&!games.mode&&!view?['fuel='+fuel.current.id]:view?.greenShot?[view.greenShot]:view?.rail?[railLink(view.rail)]:view?.free?encodeView(view,state.yaw,look,tilt,state):games.mode?['play='+games.mode]:walk.share?[walk.share]:view?.room?['pub='+view.room]:
   view?.favorite!=null&&pizzaViews[favorites[view.favorite][0]]&&!look&&!tilt?
    ['favorites='+favorites[view.favorite][0]+(view.angle?'-'+view.angle:'')]:view?[view.x,view.z,state.yaw.toFixed(3),angle(view.yaw+look).toFixed(4),(view.pitch+tilt).toFixed(4),view.fov]:
   [h.x.toFixed(1),h.z.toFixed(1),state.yaw.toFixed(3)]
  const choices=new URLSearchParams(weather.query())
  if(camType===1&&!view&&!walk.active&&!games.mode)choices.set('camera','driver')
  const url=location.origin+location.pathname+(choices.size?'?'+choices:'')+'#'+locationData.join(',')
  const link=$('link');link.value=url;link.hidden=false
  try{await navigator.clipboard.writeText(url);$('sharelink').lastChild.textContent='Link copied'}
  catch{link.select();$('sharelink').lastChild.textContent='Select and copy the link'}
  setTimeout(()=>{$('sharelink').lastChild.textContent=shareLabel()},2800)
 }
 $('menu').addEventListener('click',()=>{$('link').hidden=true})
 const driving=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'])
 function act(){
  if(view?.rail?.ride){
   const v=view.rail
   const route=g.rail.locations.get(v.lastStop)?.lines.find(r=>r.line===v.route.line)
   const dest=route?.service.visits.find(a=>a.id===v.lastStop&&a.dir===v.lastDir)
   const h=dest&&railParking(g,{rail:{route,id:dest.id,d:dest.d,dir:dest.dir}})
   if(h){warp(h);follow=state.yaw;resetRailCam()}
  }
  if(view){view=null;look=tilt=0;drag=null}
  if(!active){active=true;$('hint').style.opacity='0'}
  if(lookTimer===Infinity)lookTimer=0
 }
 addEventListener('keydown',e=>{
  if(stopped||!$('boot').hidden)return
  // P always pauses a venue round. Escape steps back through any nested
  // sheet first, then leaves the activity. Keep inputs out of the room while paused.
  if(rooms.focus&&!rooms.focus.performing&&!e.metaKey&&!e.altKey&&!e.ctrlKey){
   if(e.code==='KeyP'){
    e.preventDefault()
    if(!e.repeat)paused?dismiss():show('paused')
    return
   }
   if(paused){
    if(e.code==='KeyF'&&!e.repeat)toggleSound()
    return
   }
  }
  if(!paused&&rooms.focus&&!e.metaKey&&!e.altKey&&!e.ctrlKey){
   if(rooms.key(e)){e.preventDefault();return}
   if(e.code==='KeyF'&&!e.repeat)toggleSound()
   return
  }
  if(e.code==='KeyV'&&!walk.playing&&games.mode!=='slide'&&!e.repeat&&!e.metaKey&&!e.altKey&&!e.ctrlKey&&(!paused||dialog===$('forecast')||dialog===$('paused'))){openForecast();return}
  if(walk.playing||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT'&&e.target.type!=='checkbox'&&!(e.target.type==='range'&&e.code==='KeyP'))return
  const code=e.code
  if(paused&&dialog===$('paused')&&code==='KeyF'){
   e.preventDefault()
   if(!e.repeat)toggleSound()
   return
  }
  if(!e.repeat&&games.key(code)){e.preventDefault();return}
  if(code==='KeyQ'&&skyAllowed()&&(!paused||dialog===$('paused'))){
   e.preventDefault()
   if(!e.repeat)skyToggle()
   return
  }
  if(view?.free&&!paused){
   if(code==='KeyH'){
    if(!e.repeat)document.body.classList.toggle('skyClear')
    return
   }
   if(flightKeys.has(code)){e.preventDefault();keys.add(code);return}
   if(['KeyR','KeyE','KeyC','Escape','BracketLeft','BracketRight','Minus','Equal','NumpadAdd','NumpadSubtract'].includes(code)){
    e.preventDefault()
    if(code==='Equal'||code==='NumpadAdd')lensStep(-3)
    else if(code==='Minus'||code==='NumpadSubtract')lensStep(3)
    else if(!e.repeat){
     if(code.startsWith('Bracket'))skyStep(code==='BracketLeft'?-1:1)
     else skyToggle()
    }
    return
   }
  }
  if(code==='KeyI'&&games.mode!=='slide'&&(!paused||dialog===$('paused')||dialog===$('record'))){
   e.preventDefault()
   if(!e.repeat){if($('record').open)dismiss();else report.open()}
   return
  }
  if(code==='KeyR'&&e.shiftKey&&metroTour&&!games.mode){
   e.preventDefault()
   if(!e.repeat){if($('rapidMap').open)dismiss();else metroTour.open()}
   return
  }
  if(code==='KeyG'&&e.shiftKey&&railTour&&!games.mode){
   e.preventDefault()
   if(!e.repeat){if($('stations').open)dismiss();else railTour.open()}
   return
  }
  if(!paused&&view?.rail?.game&&railTour.handle(e)){e.preventDefault();return}
  if(!paused&&view?.rail&&code==='KeyE'){
   e.preventDefault()
   if(!e.repeat){if(view.rail.ride)railTour.board();else stationStreet()}
   return
  }
  if(!paused&&view?.rail?.ride&&view.rail.angle===3&&code==='KeyX'){
   e.preventDefault();if(!e.repeat)railTour.windowSeat();return
  }
  if(!paused&&view?.rail?.ride&&code==='KeyJ'){
   e.preventDefault();if(!e.repeat)railTour.skip();return
  }
  if(!paused&&(view?.rail||view?.greenShot)&&code==='Enter'&&e.target.tagName!=='BUTTON'){
   e.preventDefault();if(!e.repeat)railTour.board();return
  }
  if(code==='KeyO'&&g.desktop&&!games.mode){
   e.preventDefault()
   if(!e.repeat){if($('localEvents').open)dismiss();else events.open()}
   return
  }
  if(code==='KeyL'&&!games.mode){
   e.preventDefault()
   if(!e.repeat){if($('venues').open)dismiss();else rooms.menu.open()}
   return
  }
  if(code==='KeyB'&&e.shiftKey&&g.bikeStations&&!games.mode&&(!paused||dialog===$('paused'))){
   e.preventDefault()
   if(!e.repeat&&!walk.riding)rideBike()
   return
  }
  if(code==='KeyB'){
   if(!e.repeat){e.preventDefault();if($('arcade').open)dismiss();else games.menu()}
   return
  }
  if(code==='KeyM'&&paused&&dialog===$('paused')&&!games.mode&&!view?.rail?.game&&!view?.rapid?.game){
   if(!e.repeat){e.preventDefault();nav.open()}
   return
  }
  if(code==='KeyP'||code==='KeyM'||(code==='Escape'&&!paused)){
   if(!e.repeat){e.preventDefault();if(paused)dismiss();else if(code==='KeyM'){if(games.mode)games.menu();else nav.open()}else show('paused')}
   return
  }
  if(paused)return
  if(games.mode==='slide'){
   if(driving.has(code)){
    e.preventDefault();keys.add(code)
    if(!e.repeat){
     if(code==='Space')ride.press()
     if(code==='KeyA'||code==='ArrowLeft')ride.nudge(-1)
     if(code==='KeyD'||code==='ArrowRight')ride.nudge(1)
    }
   }else if(!e.repeat){
    if(code==='KeyC')ride.view()
    if(code==='KeyR')ride.retry()
    if(code==='KeyF')toggleSound()
   }
   return
  }
  if(code==='KeyK'&&!games.mode&&g.desktop&&!e.repeat){requestedPhoto=true;return}
  if(code==='KeyN'&&!e.repeat){toggleNight();return}
  if(view?.rapid){
   if(driving.has(code)||code==='ShiftLeft'||code==='ShiftRight'){
    e.preventDefault();keys.add(code);return
   }
   if(e.repeat||code==='Enter'&&e.target.tagName==='BUTTON')return
   if(code==='KeyF'){toggleSound();return}
   if(code==='KeyT'){e.shiftKey?tunePats():tune();return}
   if(code==='KeyY'){radio.skip();return}
   e.preventDefault();metroTour.command(code);return
  }
  if(walk.active){
   if(code==='KeyF'&&!e.repeat){toggleSound();return}
   if(code==='KeyT'&&!e.repeat){show('paused','audio');return}
   if(code==='KeyG'&&!e.repeat){garage();return}
   if(driving.has(code)||code==='ShiftLeft'||code==='ShiftRight'){
    e.preventDefault();keys.add(code);return
   }
   if(code==='Enter'&&e.target.tagName==='BUTTON')return
   if(!e.repeat)walk.key(code)
   return
  }
  if(view?.rail||view?.greenShot){
   if(code==='KeyR'){e.preventDefault();if(!e.repeat)returnToCar();return}
   if(view.rail?.ride&&driving.has(code)){e.preventDefault();return}
  }
  if(g.job?.s.packing&&e.repeat){
   if(/^Arrow|^Key[WASD]$/.test(code))games.action(code)
   e.preventDefault()
   return
  }
  if(!e.repeat&&code==='Enter'&&fuel?.action()){e.preventDefault();return}
  if(!e.repeat&&code==='KeyF'&&e.shiftKey&&fuel&&!games.mode&&!view){e.preventDefault();fuel.closest();return}
  if(!e.repeat&&games.action(code)){e.preventDefault();return}
  if(e.repeat&&driving.has(code)&&!keys.has(code))return
  if(!e.repeat&&g.aboard?.key(code)){e.preventDefault();return}
  if(code==='KeyE'){if(!e.repeat)getOut();return}
  if(view?.favorite!=null&&['BracketLeft','BracketRight'].includes(code)){
   if(!e.repeat)visit(view.favorite+(code==='BracketRight'?1:-1))
   return
  }
  if(driving.has(code)){e.preventDefault();keys.add(code);act();return}
  if(e.repeat)return
  if(!view&&!g.aboard&&!state.truck&&coach&&(code==='BracketLeft'||code==='BracketRight')){
   if(coach.windowToggle((code==='BracketRight'?1:0)+(e.shiftKey?2:0))){e.preventDefault();return}
  }
  if(!view&&!g.aboard&&!state.truck&&seatControls.key(e,games.mode)){
   if(code==='KeyZ'&&!e.shiftKey){look=tilt=lookTimer=0;dragged=false}
   e.preventDefault();return
  }
  if(code==='KeyC')cycle()
  if(code==='KeyG')garage()
  if(code==='KeyR')recover()
  if(code==='KeyF')toggleSound()
  if(code==='KeyH'&&!g.aboard)honk()
  if(code==='KeyJ'&&!g.aboard&&!games.mode&&!view)g.toGo?.sip(toast)
  if(code==='KeyT')e.shiftKey?tunePats():tune()
  if(code==='KeyY')radio.skip()
  if(code==='KeyU')tunePats()
 })
 addEventListener('keyup',e=>{
  keys.delete(e.code)
  if(paused&&rooms.focus)afterPause.set(e.code,rooms.focus)
  else rooms.release(e)
 })
 addEventListener('blur',()=>{clear(!!rooms.focus);if((active||rooms.focus)&&!paused&&!walk.playing)show('paused')})
 document.addEventListener('visibilitychange',()=>{if(document.hidden){streetSound.hush();clear(!!rooms.focus);if(!paused&&(active||rooms.focus)&&!walk.playing)show('paused');audio.update(0,0,true);radio.update(true)}})
 for(const b of document.querySelectorAll('[data-hold]')){
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touches.set(e.pointerId,b.dataset.hold);b.classList.add('pressed')
   if(games.mode==='slide'&&(b.dataset.hold==='KeyA'||b.dataset.hold==='KeyD'))ride.nudge(b.dataset.hold==='KeyA'?-1:1)
   act()}
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{touches.delete(e.pointerId);b.classList.remove('pressed')}
  b.oncontextmenu=e=>e.preventDefault()
 }
 canvas.onpointerdown=e=>{if(walk.active){walk.grab(e);canvas.setPointerCapture(e.pointerId);return}if(!drag){drag={x:e.clientX,y:e.clientY,look,tilt,id:e.pointerId};canvas.setPointerCapture(e.pointerId);dragged=true}}
 canvas.onpointermove=e=>{
  if(walk.active){walk.pan(e);return}
  if(!drag||drag.id!==e.pointerId){seatControls.hover(e);return}
  if(Math.hypot(drag.x-e.clientX,drag.y-e.clientY)>4)seatControls.pan()
  let y=drag.look-(e.clientX-drag.x)*.007
  look=camType?clamp(y,-1.17,1.17):angle(y)
  if(view?.free){
   tilt=clamp(drag.tilt+(e.clientY-drag.y)*.004,-1.44-view.pitch,1.44-view.pitch)
   view.modified=true
   return
  }
  tilt=clamp(drag.tilt+(e.clientY-drag.y)*.004,view?-.81:camType?-.56:-.21,view?.7:camType?.56:.74)
 }
 canvas.onlostpointercapture=canvas.onpointerup=e=>{walk.drop(e);if(drag?.id===e.pointerId){
   if(e.type==='pointerup')seatControls.touch(e,drag)
   drag=null;lookTimer=.72
  }}
 function motion(){
  if(view?.free)return
  const held=k=>keys.has(k)||Array.from(touches.values()).includes(k)
  roadControls(view,controls,held)
  if(!walk.active&&!view&&(controls.gas||controls.brake))g.operating=true
 }
 const target=new T.Vector3, cameraOffset=new T.Vector3
 function vehicle(dt,now,priorYaw=state.yaw){
  const p=state,root=car.root
  if(walk.active||g.aboard||view||camType!==0)boom.reset()
  const speed=abs(p.v)
  feel.step(p,g.ride,dt,!walk.active&&!view&&!g.aboard)
  const {rpm}=gearbox.step(p,controls,dt,!walk.active&&!view)
  gearbox.feedback=feel
  seatControls.step(dt,controls,!walk.active&&!view&&!g.aboard&&!p.truck&&camType===1,games.mode)
  const pavement=vehicleSurface(g)
  const pose=stance(pavement,p.x,p.z,p.yaw)
  pose.y+=g.ride.y;pose.pitch+=g.ride.pitch;pose.bank+=g.ride.roll
  root.position.set(p.x,pose.y,p.z);root.rotation.set(p.pitch+pose.pitch,p.yaw,p.roll+pose.bank,'YXZ')
  car.springs(g.ride,p,pavement)
  coach?.step(dt,walk.position)
  const cancelSip=walk.active||games.mode||g.aboard||view||controls.gas||controls.brake
  if(cancelSip)g.toGo?.step(cam,0,true)
  if(walk.active){
   if(shownView!==view){shownView=view;showTour()}
   root.visible=vehicles.visible=true
   car.update(0,p.wheel,false,'orbit',0,765)
   walk.pose(cam,now,dt)
   trips?.trail.step(now)
   return
  }
  // At a staged arrival, look down the road at the incoming crew.
  // Driving or grabbing the camera immediately gives control back.
  const unit=g.dispatch?.unit
  if(unit?.tour&&lookTimer===Infinity&&!drag&&!dragged&&!view&&!camType){
   const x=unit.x-p.x,z=unit.z-p.z
   const focus=angle(Math.atan2(-x,-z)-p.yaw)
   const d=hypot(x,z)
   const turn=angle(focus-look)
   look=angle(look+(unit.age<.16?turn:clamp(turn,-dt*2.72,dt*2.72)))
   tilt=-.069+.157*clamp(1-d/22,0,1)
   if(d>31&&x*unit.fx+z*unit.fz>0)unit.tour=false
  }
  if(!drag){
   lookTimer-=dt
   if(!view&&lookTimer<0&&(abs(p.v)>.02||!dragged)){const r=Math.exp(-5.25*dt);look*=r;tilt*=r}
  }
  follow=chaseFollow(follow,p.yaw,dt,!view&&!g.aboard&&!camType?priorYaw:p.yaw)
  if(g.aboard){
   if(shownView!==view){shownView=view;showTour()}
   root.visible=false;vehicles.visible=true
   g.aboard.pose(cam,dt,camType,follow,look,tilt)
   return
  }
  const portrait=clamp(1-cam.aspect,0,.65)
  let fov,near
  if(view){
   fov=view.free?view.fov:Math.min(112,view.fov*(1+.79*portrait));near=view.rapid?.cam==='cab'?.051:.12
   if(view.favorite!=null&&pizzaViews[favorites[view.favorite][0]]){
    fov=Math.min(113,fov+portrait*18)
   }
   cam.position.set(view.x,view.free||view.rail||view.rapid?view.altitude:(view.eye??2.51)+g.viewHeight(view.x,view.z),view.z)
   cam.rotation.set(clamp(view.pitch+tilt,-1.44,1.44),view.yaw+look,0,'YXZ')
   car.update(0,p.wheel,false,'chase',0,rpm)
  }else if(camType===0){
   const parking=games.bay
   const drift=parking||drag||abs(look)>.15?0:feel.slide
   const a=follow+look+drift
   let back=(parking?15.4:8.15)+portrait*7.65+Math.min(.55,abs(p.v)*.035)
   const trench=!!g.over?.trench||g.departures?.roof(p.x,p.z)
   if(!parking)back+=feel.push*2.7
   if(g.under||trench)back=7.6
   const height=trench?clamp(.211+tilt,-.045,.268):g.under?clamp(.225+tilt,-.045,.41):parking?Math.min(1.49,1.07+tilt):chasePitch(look,tilt,p.truck,feel.push)
   const dx=sin(a)*cos(height),dz=cos(a)*cos(height)
   for(let t=2.65;t<back;t+=.43){
    if(g.under||trench?g.collides(p.x+dx*t,p.z+dz*t,.18):g.solids.contains(p.x+dx*t,p.z+dz*t)){back=Math.max(3,t-.55);break}
   }
   fov=51+Math.min(7,abs(p.v)*.3)+portrait*19;near=.26
   let rise=1.06+back*sin(height)+Math.max(0,5-back)*.74
   if(!parking&&height>-.081&&height<.874){
    const arm=boom.adjust(p,a,height,back,dt,trench)
    back=arm.back;rise=arm.rise;fov+=arm.widen
   }else boom.reset()
   cam.position.set(p.x+back*dx,g.driveHeight(p.x+back*dx,p.z+back*dz)+Math.min(trench?2.836:(g.over?.chaseLimit??Infinity),rise),p.z+back*dz)
   const focusX=parking?p.x+clamp((parking.x-p.x)*.62,-4,4):p.x-dx*1.86
   const focusZ=parking?p.z+clamp((parking.z-p.z)*.62,-4,4):p.z-dz*1.86
   target.set(focusX,g.driveHeight(focusX,focusZ)+1.03+.095*portrait,focusZ)
   if(!parking){
    target.y+=feel.dive*.85+feel.lift*.8+g.ride.y*.24
    const side=feel.turn*4.4*Math.max(0,cos(look))
    target.x-=cos(a)*side;target.z+=sin(a)*side
   }
   cam.lookAt(target)
   if(!parking)cam.rotateZ(feel.bank*.29)
   chaseCone.value.set(cam.position.x,cam.position.y,cam.position.z,Math.max(1,back-1.26))
   car.update(p.steer,p.wheel,p.brake,abs(angle(a-p.yaw))<.59&&tilt<.22?'chase':'orbit',speed*2.236936,rpm,p.v<-.05)
  }else{
   const seat=camType===1
   const full=seat&&car.custom.active
   fov=(full?seatControls.fov:seat?70:58)+portrait*26;near=seat?.035:.115
   cameraOffset.copy(seat?car.seat:car.hood)
   if(full){
    const lean=seatControls.lean
    cameraOffset.y=1.36-.100*lean
    cameraOffset.z-=.123*lean
   }
   if(seat){
    cameraOffset.x+=feel.lean
    cameraOffset.y+=feel.lift
    cameraOffset.z+=feel.push
   }
   cameraOffset.applyQuaternion(root.quaternion)
   cam.position.copy(root.position).add(cameraOffset)
   cam.rotation.set((full?seatControls.pitch:seat?-.245:-.105)+tilt+p.pitch+pose.pitch,p.yaw+look+(full?seatControls.yaw:0),p.roll*.66+pose.bank,'YXZ')
   if(seat){
    cam.rotation.z+=feel.bank
    cam.rotation.x+=feel.dive
    if(!drag)cam.rotation.y+=feel.turn*.46*Math.max(0,cos(look))
   }
   car.update(p.steer,p.wheel,p.brake,seat?'driver':'hood',speed*2.236936,rpm,p.v<-.05)
  }
  if(shownView!==view){shownView=view;showTour()}
  car.root.visible=!view||!!view.free
  vehicles.visible=showTraffic()
  if(cam.fov!==fov||cam.near!==near){cam.near=near;cam.fov=fov;cam.updateProjectionMatrix()}
  if(g.job?.s.cabin)car.update(p.steer,p.wheel,p.brake,'driver',speed*2.236936,rpm,p.v<-.05)
  g.job?.pickupCamera?.(cam)
  if(g.toGo?.tilting){
   car.update(p.steer,p.wheel,p.brake,'driver',0,rpm)
   g.toGo.step(cam,dt)
  }
 }
 const backup=new T.PerspectiveCamera(50,2.8,.22,475)
 const mirrorTarget=new T.WebGLRenderTarget(448,160)
 const mirrorScene=new T.Scene(),flatCam=new T.OrthographicCamera(-1,1,1,-1,0,2)
 flatCam.position.z=1
 const mirrorMat=new T.MeshBasicMaterial({map:mirrorTarget.texture})
 mirrorTarget.texture.repeat.x=-1;mirrorTarget.texture.offset.x=1
 mirrorScene.add(new T.Mesh(new T.PlaneGeometry(2,2),mirrorMat))
 function rearView(){
  const {x,z,yaw}=state
  const w=Math.round(Math.min(innerWidth*.42,300,innerWidth<=540?Math.max(90,innerWidth-250):300)),h=Math.round(w/2.8)
  const box=$('backing')
  box.style.width=w+'px';box.style.height=h+'px'
  const b=box.getBoundingClientRect()
  const pose=stance(g.driveHeight,x,z,yaw)
  backup.position.set(x+2.4*sin(yaw),pose.y-2.4*sin(pose.pitch)+1.47,z+2.4*cos(yaw))
  backup.rotation.set(-.202-pose.pitch,yaw+PI,-pose.bank,'YXZ')
  renderer.setRenderTarget(mirrorTarget)
  car.root.visible=false;renderNearby(renderer,scene,backup);car.root.visible=true
  renderer.setRenderTarget(null)
  renderer.setScissorTest(true)
  const left=Math.round(b.left),y=Math.round(innerHeight-b.bottom)
  renderer.setViewport(left,y,w,h);renderer.setScissor(left,y,w,h)
  renderer.render(mirrorScene,flatCam)
  renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)
 }
 function renderWorld(dt,now,slide=0){
  const subway=g.rail?.stage(view?.rail,cam)||view?.rapid?.indoor&&g.rapid.metro
  if(subway)opticsPass.render(subway,cam,null)
  else renderStreets(dt,now,slide)
  if(requestedPhoto)saveView()
 }
 function renderStreets(dt,now,slide){
  const driving=car.root.visible&&!walk.active
  const seat=driving&&camType===1
  const sheltered=!!g.transit?.riding||!!g.under||g.submerged?.(state.x,state.z)||g.departures?.roof(state.x,state.z)||walk.inside&&!rooms.outdoor||view?.room&&view.room!=='street'
  g.rim?.winter?.()
  lawn?.step(cam.position.x,cam.position.z,sheltered)
  coach?.pose(dt)
  solar?.step(cam)
  rooms.capture(renderer,cam)
  seatControls.draw(renderer,now,sheltered,dt)
  const pane=mirrors(scene,renderer,seat,weather,dt,now,cam,opticsPass.active)
  outside(cam,dt,sheltered,seat,renderer,slide,driving)
  // Under sustained load, spread the secondary city views across frames.
  // Keep the primary view, mirrors and every reflection texture at the
  // normal settings. The surface and paint shaders reproject between draws.
  const paced=tier<1&&!requestedPhoto
  const water=reflect(cam,walk.position||view||state,sheltered,paced)
  g.drawGates?.(renderer,cam,weather)
  const busy=coach?.begin(cam,now,car.root.visible&&!seat&&!walk.inside&&!state.truck,paced,water)
  glassPass?.begin(cam,now,sheltered,busy||paced&&water)
  opticsPass.render(scene,cam,pane)
  glassPass?.end()
  coach?.end()
  rooms.focus?.frame?.(renderer.domElement)
 }
 function saveView(){
  requestedPhoto=false
  const name=view?.rapid&&view.rapid.path.name+' · '+view.rapid.stop.name||view?.rail&&(view.rail.ride?'Green Line '+view.rail.route.line:view.rail.name)||view?.free&&(!view.modified&&view.title||g.city(view.x,view.z))||walk.postcard?.title||rooms.room?.name||'Free drive'
  saveStill(renderer.domElement,name,toast,()=>toast('Saved photo  ·  '+name))
 }
 function frame(now){
  if(stopped)return
  try{drawFrame(now)}
  catch(e){
   if(graphicsLost)return
   try{stopGraphics?.()}catch(cleanup){console.error(cleanup)}
   failed(e,true)
  }
 }
 function drawFrame(now){
  const elapsed=Math.max(0,(now-prev)/1000);prev=now
  if(paused&&dialog===$('forecast')&&!document.hidden){
   const {x,z}=walk.position||view||state
   weather.step(0,x,z,walk.inside&&!rooms.outdoor)
   g.common?.tick?.(0,x,z)
   g.holiday?.step(cam.position.x,cam.position.z)
   g.marketGreen?.step(cam.position.x,cam.position.z)
   lighting.update(cam,car.root.visible&&!walk.inside)
   renderWorld(0,now)
  }
  if(paused||document.hidden||walk.playing&&!walk.singing&&!rooms.focus?.performing){streetSound.hush();resetFrames();counts?.travel(null);requestAnimationFrame(frame);return}
  // Resize before drawing. Resizing a WebGL canvas after rendering clears
  // the frame we were about to present, including the T and slide views.
  const mode=games.mode==='slide'?'slide':view?.rapid||view?.rail?'train':walk.active?'walk':view?'tour':camType
  const nextTier=budget.sample(elapsed,mode)
  if(tier!==nextTier){tier=nextTier;adjust()}
  motion()
  if(counts){
   if(measuringFrames&&elapsed>=8&&document.hasFocus())counts.warning?.('stall')
   measuringFrames=true
  }
  if(counts)counts.travel(games.mode||view?.free||walk.inside?null:
   view?.rail?view.rail.ride?'train':null:
   view?.rapid?view.rapid.cam==='platform'?null:'train':
   walk.onBus?'bus':walk.riding?'bike':walk.active?'walk':view?null:'drive')
  if(games.mode==='slide'){
   streetSound.hush();ride.frame(Math.min(.1,elapsed),-controls.turn)
   requestAnimationFrame(frame);return
  }
  const dt=games.tick(Math.min(.1,elapsed))
  if(view?.free)skyFlight(g,view,keys,dt,look,tilt)
  const observer=walk.position||view||state
  if(g.rail)g.rail.watch=view?.rail
  if(g.rapid){
   g.rapid.step(view,keys,dt,observer)
   counts?.trainStep(view?.rapid)
   if(view?.rapid)metroTour.step()
  }
  green(dt,observer.x,observer.z)
  if(view?.rail)railTour.step()
  metroTour?.planner?.step(view)
  if(lastLightX===1e5)weather.invalidate()
  const at=walk.position||view||state
  // Keep time and the PA active under the city. The train camera has
  // its own scenery here. Resume surface streaming before each portal.
  const tube=view?.rail?.tunnel
  if(view?.rapid?.deep||below(tube)&&tube.d>265&&tube.d<tube.path.length-282){
   weather.step(dt,at.x,at.z,true)
   vehicle(dt,now)
   audio.update(0,false,true,0,false,null,g.weather,false,true)
   streetSound.step(view,cam,false,false)
   radio.update(false)
   g.dialogue.step(dt)
   renderWorld(dt,now)
   $('backing').hidden=true
   sample?.()
   requestAnimationFrame(frame)
   return
  }
  weather.step(dt,at.x,at.z,walk.inside&&!rooms.outdoor||!!g.under||g.submerged?.(at.x,at.z)||g.departures?.roof(at.x,at.z))
  if(!g.under&&(!walk.inside||rooms.outdoor)){
   walkers.update(dt);parkLife?.advance(dt)
  }else if(parkLife?.walkers.length||parkLife?.bikes.length)parkLife.reset()
  const priorYaw=state.yaw
  const steps=walk.active||view?.free||view?.rail||view?.rapid?0:Math.max(1,Math.ceil(dt*100))
  if(!g.under&&!walk.active&&!view&&(!g.aboard||g.aboard.land))walkers.warn(state,controls,dt)
  for(let i=0;i<steps;i++){
   if(g.aboard){g.aboard.step(controls,dt/steps);continue}
   const stop=!g.job?.s.paused&&physics(state,controls,g,dt/steps)
   games.step(dt/steps,controls)
   if(stop){
    if(now-lastWall>2000){
     toast(stop==='edge'?'Map edge · Turn back or reset':'Impact · Back up or reset')
     lastWall=now
    }
    break
   }
  }
  // In a shared street-height view the parked car can be two blocks away.
  // Stream scenery around the camera while physics stays with the car.
  const {x,z}=walk.position||view||state,{v,yaw}=state
  const inTraffic=(!walk.inside||rooms.outdoor)&&showTraffic()
  if(inTraffic)traffic(x,z,dt)
  commuters?.(x,z,dt,inTraffic)
  if(hypot(x-lastObjX,z-lastObjZ)>19){trees(x,z);pavements(x,z);g.rim?.update(x,z);shops(x,z);lastObjX=x;lastObjZ=z}
  lastLightX=x
  g.bikeStations?.step(x,z,dt)
  g.forecourts?.step(x,z,dt)
  fuel?.step(dt)
  g.streetProps?.frame(dt,x,z)
  updateSites(g,dt,x,z)
  g.cycles?.update(x,z,dt)
  g.commuting?.step(x,z,dt,!g.under&&inTraffic)
  broken(x,z);g.covers?.update(x,z);rooms.step(x,z,dt)
  central?.(dt,x,z);waitingDuck(x,z);fowl(dt,x,z);g.common?.tick?.(dt,x,z);flights(dt,x,z);trees.signals(dt,x,z);vehicle(dt,now,priorYaw);train(dt,x,z);jam(dt,x,z)
  const slide=g.aboard?0:effects.update(dt,cam,controls.hand)
  audio.update(abs(v),controls.gas&&dt>0,walk.active,slide,engineActive(view,g.aboard),g.aboard?null:gearbox,g.weather,camType===1,!!g.under||!!g.over?.trench)
  streetSound.step(view?.rail||view?.rapid||view?.greenShot?view:walk.position||state,cam,walk.inside&&!rooms.outdoor||!!view&&!view.rail&&!view.rapid&&!view.greenShot,!walk.active&&camType===1)
  report.step(dt,!!view||games.finished||g.job?.s.paused)
  radio.update(walk.active)
  g.dialogue.step(dt)
  games.update(dt)
  if(walk.riding&&now-lastHUD>63){nav.cycling();lastHUD=now}
  if(!walk.active&&now-lastHUD>63){
   if(view?.free)skyHUD()
   hit=g.drivingHit(state)
   const road=hit?.s.road.n||(g.over?.express?g.over.name:g.nearest(x,z,s=>s.road.n)?.s.road.n)
   $('road').textContent=g.aboard?.s?.water?'Charles River':road||g.city(x,z)
   $('heading').textContent=['N','NE','E','SE','S','SW','W','NW'][(Math.round(-yaw*4/PI)+8)%8]
   speed(abs(v)*2.236936,state.dist,v,g.aboard||state.truck?null:gearbox);nav.update(now,hit)
   lastHUD=now
  }
  g.holiday?.step(cam.position.x,cam.position.z)
  g.marketGreen?.step(cam.position.x,cam.position.z)
  lighting.update(cam,car.root.visible&&!walk.inside)
  pubRoom?.(renderer,cam.position,walk.singing?'singing':walk.inside&&!rooms.room?'walking':view?.room,now)
  renderWorld(dt,now,slide)
  const backing=!g.aboard&&v<-.12&&!(games.mode==='park'&&!camType)
  $('backing').hidden=!backing
  if(backing)rearView()
  closeup(seatControls.clear)
  sample?.()
  if(menuOnLoad){
   if(menuOnLoad==='events'||menuOnLoad==='lights')events.open(menuOnLoad==='lights')
   else if(menuOnLoad==='rapid')metroTour.open()
   else if(menuOnLoad.place)trips.plan(menuOnLoad.place.place,menuOnLoad.from)
   else if(menuOnLoad==='places')rooms.menu.open()
   else if(menuOnLoad==='common')show('paused','locals')
   else games.menu()
   menuOnLoad=false
  }
  requestAnimationFrame(frame)
 }
 await stage(94,'Starting the Highlander…')
 // Font downloads can stall independently of the playable city. Display
 // the system fallback until the local type finishes loading.
 await Promise.race([document.fonts.ready,new Promise(done=>setTimeout(done,1250))])
 await stage(98,'Drawing the first frame…')
 prev=performance.now()
 drawFrame(prev)
 if(graphicsLost)return
 clearTimeout(loadTimer)
 traveled(100)
 $('hud').hidden=false;$('boot').hidden=true
 counts?.ready()
 if(g.desktop)setTimeout(seatControls.load,740)
 if(coach)setTimeout(coach.load,1140)
}
run().catch(failed)
