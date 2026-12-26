import {buildNow} from '../construction.js'
import {counts} from '../stats.js'
import {recordOpen} from '../tools/analytics/rooms.mjs'
import * as T from 'three'
import {disposeObject} from '../raceMarks.js'
import {foundation} from './entry.js'
import {north,causewayHub,stationLot} from './gardenGate.js'
import {portalSlots,westEnd} from './portland.js'
import {campusLanding} from './killian/plan.js'
import {students} from './killian/quads.js'
import {campusLot,killian} from './killian/index.js'
import {openCampus,massAve,memorialWindows,corridor} from './rogers.js'
import {churchFace,churchTenants,sinclair} from './sinclairFront.js'
import {quincy,marketSurvey} from './marketPlan.js'
import {oneSquare} from './oneSquare.js'
import {glassHouse} from './pavilion.js'
import {plaza} from './plaza.js'
import {buskers} from './buskers.js'
import {canopies} from './canopies.js'
import {marketBlocks} from './marketBlocks.js'
import {faneuil} from './faneuil.js'
import {exterior} from './portico.js'
import {hall} from './market.js'
import {institute} from './infinite.js'
import {sinclairRoom} from './sinclair.js'
import {concourse} from './concourse.js'
import {harp,causeway,harpFace} from './causeway.js'
import {harpRoom} from './harp.js'
import {burren,burrenRoom} from './burren.js'
import {kongRoom} from './kong.js'
import {kong,kongFront} from './kongFront.js'
import {harBurger,garageBlock} from './garageBlock.js'
import {station,backBay,backBayStore} from './dartmouth.js'
import {original,takeout,vanRoom,rossRoom,vanCorner} from './vanNess.js'
import {backRoom} from './backRoom.js'
import {jfkRoom} from './jfk.js'
import {berryRoom} from './berry.js'
import {oldBanks,templeRow} from './limestone.js'
import {towerStores,plazaTower} from './tower.js'
import {cornerStores,massCorner} from './massCorner.js'
import {arrow} from './arrow.js'
import {berry,arrowFront} from './arrowPlan.js'
import {kenmore} from './kenmore.js'
import {gameDay} from './gameday.js'
import {gameGate,jerseyStand,parkSurvey,ballpark} from './ballpark.js'
import {jerseyRoom,fenRoom} from './fenway.js'
import {central,burgerFront} from './central.js'
import {prospect,tastyInside} from './tasty.js'
import {regina,northRoom,santarpios,eastRoom} from './pizzerias.js'
import {boylstonCoffee,pruCoffee,dotCoffee,squareCoffee,coffeeHouse} from './coffee.js'
import {tennis,tennisLot} from './tennis/plan.js'
import {athletic} from './tennis/courts.js'
import {athleticsLot,stadium} from './tennis/stadium.js'
import {lindeLot,musicHall} from './tennis/linde.js'
import {outdoorCourts} from './tennis/campus.js'
import {spice,spiceFront} from './spice/plan.js'
import {mass546} from './spice/exterior.js'
import {spiceRoom} from './spice/index.js'
import {library} from './library/index.js'
import {brattle,westStreet,block as brattleBuilding} from './brattle/index.js'
import {aquarium,aquariumLot,centralWharf} from './aquarium/index.js'
import {manray,manrayLot,buildManray} from './manray/index.js'
import {sojuba,sojubaLot,buildSojuba} from './sojuba/index.js'
import {phoenix,phoenixLot,buildPhoenix} from './phoenix/index.js'
import {brothers} from './brothers/index.js'
import {brothersLot} from './brothers/plan.js'
import {brothersFront} from './brothers/front.js'
import {houseAudio} from './sounds.js'
import {directory,venueHUD} from './visits.js'

const {hypot}=Math
export function prepareRooms(data,stores,blocks,g){
 burgerFront(stores)
 spiceFront(data,stores,g)
 cornerStores(data,stores)
 towerStores(stores)
 templeRow(stores)
 arrowFront(data,stores)
 backBayStore(stores,data,blocks)
 parkSurvey(stores,data,blocks)
 stationLot(data,stores,blocks)
 portalSlots(blocks,stores)
 churchTenants(data,stores)
 openCampus(data,stores,blocks)
 campusLot(data,blocks,g)
 marketSurvey(data,stores,blocks)
 if(g)tennisLot(data,blocks,g)
 if(g&&blocks.length){lindeLot(blocks,g);athleticsLot(blocks,g)}
 if(g?.desktop)aquariumLot(data,blocks,g)
 if(g)causeway(data,stores,blocks,g)
 if(g)foundation(g,burren,-6.345,6.345,.237,39.983)
 if(g?.desktop)phoenixLot(data,stores,blocks,g)
 if(g?.desktop)sojubaLot(data,stores,blocks,g)
 if(g?.desktop)manrayLot(data,stores,blocks,g)
 if(g?.desktop)westStreet(data,stores,blocks,g)
 if(g?.desktop)brothersLot(data,stores,blocks,g)
}
export const venues=[{...central,model:tastyInside,tag:'Burgers, shakes & pool'},
 {...harBurger,model:jfkRoom,tag:'Downstairs pool & shakes'},
 {...backBay,model:backRoom,tag:'Station counter & sports'},
 {...original,model:vanRoom,tag:'Corner booths & sports'},
 {...takeout,model:rossRoom},
 {...gameGate,model:fenRoom,tag:'Batting, seats & Tasty Burger'},
 {...jerseyStand,model:jerseyRoom},
 {...boylstonCoffee,model:coffeeHouse,tag:'Coffee, doughnuts & morning rush'},
 {...pruCoffee,model:coffeeHouse,tag:'Mall café & Dunkin’ Run'},
 {...squareCoffee,model:coffeeHouse,tag:'Coffee, the Red Line mural & morning rush'},
 {...dotCoffee,model:coffeeHouse,tag:'Breakfast & window seats'},
 {...regina,model:northRoom,tag:'Pizza, brick oven & jukebox'},
 {...santarpios,model:eastRoom,tag:'Pizza, grill & takeout line'},
 {...kong,model:kongRoom,tag:'Dinner, punch & karaoke'},
 {...burren,model:burrenRoom,tag:'Fiddle session, pub quiz & live set'},
 {...north,model:concourse,tag:'Arena escalator & the train hall'},
 {...harp,model:harpRoom,tag:'Hockey shootout, sports trivia & DJ'},
 {...quincy,model:hall,tag:'Food hall, chowder & lunch rush'},
 {...corridor,model:institute,tag:'Lobby 7, solar system & MIThenge'},
 {...tennis,model:athletic,tag:'Play singles, practice or watch'},
 {...sinclair,model:sinclairRoom,tag:'Concert, live sound & roof deck'},
 {...spice,model:spiceRoom,tag:'Build a dry pot at the counter'},
 {...berry,model:berryRoom,tag:'Sundaes & a counter shift'},
 library,aquarium,manray,sojuba,phoenix,brattle,brothers]
export function places(...args){return buildNow(venueSteps(...args))}
export function* venueSteps(scene,g,mat,audio,show,toast,clear,listen){
 const live=new Map()
 const list=g.desktop?venues:venues.slice(0,venues.indexOf(library))
 const sound=houseAudio(audio),ui=venueHUD(),menu=directory(list,show,()=>g.onFoot||g.player)
 let proceed,room=null,focus=null,active=null,clock=0
 const choices=g.activities??=[]
 for(const q of list){
  choices.push({...q.entrance,name:q.name,action:'Enter '+q.name,r:q.radius||3.24,place:q,
   available:p=>!p.deck&&!g.under})
  for(const gate of q.extraDoors||[])choices.push({...gate.entrance,name:q.name,action:gate.label||'Enter '+q.name+' · '+gate.sign,
   r:gate.r||q.radius||3.24,place:q,gate,available:p=>!p.deck&&!g.under})
 }
 if(g.desktop)centralWharf(scene,g,mat)
 outdoorCourts(scene,g,mat)
 yield 0.1
 musicHall(scene,g,mat)
 const laps=stadium(scene,g,mat)
 yield 0.22
 prospect(scene,g,mat)
 mass546(scene,g,mat)
 massCorner(scene,g,mat)
 plazaTower(scene,g,mat)
 oldBanks(scene,g,mat)
 arrow(scene,g,mat)
 yield 0.34
 garageBlock(scene,g,mat)
 kongFront(scene,g,mat)
 harpFace(scene,g,mat)
 causewayHub(scene,g,mat)
 westEnd(scene,g,mat)
 yield 0.43
 churchFace(scene,g,mat)
 massAve(scene,g,mat)
 killian(scene,g,mat)
 const quad=students(scene,g)
 yield 0.54
 memorialWindows(scene,g,mat)
 exterior(scene,g,mat)
 faneuil(scene,g,mat)
 marketBlocks(scene,g,mat)
 yield 0.65
 canopies(scene,g,mat)
 plaza(scene,g,mat)
 glassHouse(scene,g,mat)
 oneSquare(scene,g,mat)
 const marketMusic=buskers(scene,g,audio,sound,listen,toast)
 yield 0.75
 station(scene,g,mat)
 vanCorner(scene,g,mat)
 ballpark(scene,g,mat)
 const home=gameDay(scene,g,mat,gameGate,audio,sound,listen,toast)
 yield 0.86
 kenmore(scene,mat)
 if(g.desktop)buildPhoenix(scene,g,mat)
 if(g.desktop)buildSojuba(scene,g,mat)
 if(g.desktop)buildManray(scene,g,mat)
 yield 0.96
 if(g.desktop)brattleBuilding(scene,g,mat)
 if(g.desktop)brothersFront(scene,g,mat)
 function get(plan){
  if(live.has(plan))return live.get(plan)
  const group=new T.Group()
  group.name=plan.name+' · '+plan.district+' · interior'
  // Local X is right, local -Z away from the street.
  group.position.set(plan.x,plan.y,plan.z);group.rotation.y=plan.yaw
  const visit={plan,g,group,audio,toast,ui,sound,listen,
   get time(){return clock},get pulse(){return performance.now()*.001},get current(){return room===plan},
   get busy(){return !!focus&&room===plan},get task(){return focus?.id},
   complete:()=>menu.stamp(plan),done:finish,
   say(k,forced=false){if(room===plan)g.dialogue?.say(k,forced)},
   play:action,
   walk(id){
    if(room!==plan)return
    const s=plan.menu.find(q=>q.id===id)||plan.nearby?.find(q=>q.id===id)
    if(s){finish();proceed(s)}
   },get held(){return active?.hands}}
  const model=plan.model(visit)
  group.updateMatrixWorld(true)
  const value={group,model}
  live.set(plan,value);scene.add(group)
  return value
 }
 function enter(plan,go,gate){
  room=plan;proceed=go
  g.dialogue?.preload()
  active=get(plan).model
  active.enter?.(gate)
  ui.open(plan,go)
  menu.visit(plan)
 }
 function goAway(){
  finish()
  active?.leave?.()
  room=active=null
  g.dialogue?.stop()
  sound.route(false)
  ui.leave()
 }
 function finish(){
  const v=focus;focus=null
  if(!v)return
  v.close?.()
  clear()
  ui.reset()
 }
 function action(s){
  if(!active)return
  finish()
  clear()
  const f=active.action(s.id,s)
  if(!f)return
  focus=f;focus.id=s.id;focus.activityName=s.name
  ui.start(s,finish)
  recordOpen(counts,room.id,s.id)
 }
 function capture(renderer,cam){
  active?.view?.(cam)
  for(const [plan,{model}] of live){
   const dx=plan.entrance.x-cam.position.x,dz=plan.entrance.z-cam.position.z
   if(room===plan||dx*dx+dz*dz<29**2)model.capture?.(renderer)
  }
 }
 function step(x,z,dt){
  clock+=dt
  laps?.(x,z,dt,clock)
  quad?.(x,z,dt,clock)
  const music=marketMusic(x,z,dt,clock,room)||home(x,z,dt,clock,room)
  sound.route((room||music||g.transit?.riding||g.transit?.rider?.waiting)&&audio.enabled)
  for(const plan of list){
   let d=hypot(x-plan.entrance.x,z-plan.entrance.z)
   for(const door of plan.extraDoors||[])d=Math.min(d,hypot(x-door.entrance.x,z-door.entrance.z))
   if(plan===room||d<(plan.range||62)){
    const {model}=get(plan)
    model.step?.(dt,clock,d)
   }else if(d>(plan.range||62)+31&&live.has(plan)){
    const {model,group}=live.get(plan)
    model.dispose?.()
    disposeObject(group);live.delete(plan)
   }
  }
  focus?.step?.(dt)
 }
 function pose(cam){
  if(!focus)return false
  if(focus.pose)focus.pose(cam)
  else{
   const s=room.menu.find(s=>s.id===focus.id)
   const h=room.floor?.(s.x,s.z,s.level)??room.y
   cam.position.set(s.x,h+1.58,s.z)
   cam.lookAt(s.face.x,h+1.33,s.face.z)
   cam.fov=61;cam.near=.037;cam.updateProjectionMatrix()
  }
  return true
 }
 function key(e){
  if(!focus)return false
  if(e.code==='Escape'){
   if(!e.repeat&&!focus.escape?.())finish()
   return true
  }
  if(e.code==='KeyF')return false
  if(e.code==='Tab')return false
  if(e.target.tagName==='BUTTON'&&e.code==='Enter'&&e.target.matches(':focus-visible'))return false
  focus.key?.(e.code,e.repeat,e)
  return true
 }
 function landing(p,base){
  if(p.deck)return base
  if(g.killian)base=campusLanding(p,base)
  for(const q of live.keys()){
   if(!q.threshold)continue
   const {a,d}=q.local(p.x,p.z)
   const y=q.threshold(a,d)
   if(Number.isFinite(y))return Math.max(base,q.y+y)
  }
  return base
 }
 return {list,sound,landing,step,capture,enter,leave:goAway,pose,key,action,ui,menu,get room(){return room},
  // A single visit can also take the player outside, as on West Street.
  get outdoor(){return g.onFoot&&room?.outdoorAt?room.outdoorAt(g.onFoot):room?.outdoor},
  release:e=>focus?.release?.(e.code),reset:()=>focus?.reset?.(),
  finish,get activityName(){return focus?.activityName||'Activity'},
  get focus(){return focus},get active(){return active}}
}
