import {outsideArm} from './streetLens.js'
import {atViewpoint} from './common/directions.js'
import {nearMemorial,memorialVisit} from './memorial.js'
import {bikeRide} from './bike/ride.js'
import {townie} from './townie.js'
import {pubEntry} from './places/guide.js'
import {counts} from './stats.js'
import {recordOpen} from './tools/analytics/rooms.mjs'
import {pubGames} from './pubGames.js'
import {pubSing} from './pubSing.js'
import {rider} from './traffic/ride.js'
import {angle} from './sim.js'
import {clamp} from './roads.js'
import {stationList,world,local,inward,entrance,distance,gaze,pubFree,cameraFree,pavement,stepOut} from './walkSpace.js'
import {stepOutPlan} from './places/space.js'
import {pubPath} from './walkSpace.js'

const $=id=>document.getElementById(id)
const {hypot,sin,cos,atan2,min,max,abs,PI}=Math
const turnRate=2.29
const pubSpace={world,local,free:pubFree}
const door=stationList.at(-1)
const icons=[
 '<circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="5"/><path d="m11 13 9-10m-3 1 4-2-.6 4-3.8 1z"/>',
 '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2v20M5 5q9 7 0 14M19 5q-9 7 0 14"/>',
 '<path d="M9 18V2l11 4-11 4M6 14q-5 1-4 4c1 5 19 5 20 0q1-3-7-4"/><circle cx="16" cy="17" r="1"/>',
 '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M7 2v20M17 2v20M5 10h4v4H5zm10-3h4v4h-4zm0 7h4v3h-4z"/>',
 '<path d="M7 16C2 12 1 4 6 3c4-2 12-1 12 3v3c4-2 5 2 1 5l-3 2H7ZM7 16v5h9v-5M11 6h4"/>',
 '<rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 10a7 7 0 0 0 14 0m-7 7v5M8 22h8M8 6h3m-3 3h3"/>',
 '<path d="M11 3H3v18h8M8 12h14m-6-6 6 6-6 6"/>'
]
export function walking(T,scene,g,car,keys,clear,toast){
 let person,arcade,sing,mode=null,playing=null,trip=null,stick=null,drag=null,near=null
 let postcard=null,railDoor=null,landmark=null
 let viewAngle=77,yaw=0,pitch=0,bob=0,speed=0,first=false,back=0,updateAt=0,lastAction=''
 const p={x:0,z:0,yaw:0},aim=new T.Vector3()
 const bus=rider(g,p,toast,{flash,keys,look(a,b,fp){
  yaw=a;pitch=b;first=fp;drag=null;speed=bob=back=0;updateAt=0
 }})
 if(bus)g.transit.rider=bus
 const bike=bikeRide(scene,g,p,keys,toast,(a,b)=>{yaw=a;pitch=b;speed=back=bob=0;first=false;updateAt=0})
 const inside=()=>mode==='pub'||mode==='venue'
 let room=null
 const deck=$('pubDeck'),buttons=stationList.map(({id,name},i)=>{
  const b=document.createElement('button')
  b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[i]}</svg>${name}`
  b.setAttribute('aria-label',name);b.title=name+' ('+(i+1)+')'
  b.dataset.key=String(i+1);b.dataset.id=id;b.onclick=()=>go(stationList[i]);deck.append(b)
  return b
 })
 $('walkAction').onclick=use
 const otherLine=$('otherLine')
 otherLine.onclick=()=>{
  if(inside()||otherLine.hidden||!g.rapid)return
  const gate=rapidDoor()
  const station=atThreshold(gate)?null:g.rail?.entrance?.(p)
  if(station||gate)g.rapid.switchLine(station?.id||gate.id,station?'green':gate.line)
 }
 $('walkSkip').onclick=skip
 $('walkReturn').onclick=drive
 $('toStreet').onclick=()=>go(room?.door||door)
 function axes(x=0,y=0){
  if(stick)Object.assign(stick,{x,y})
  $('stickThumb').style.transform=`translate(${x*32}px,${-y*32}px)`
 }
 const pad=$('walkStick')
 function slide(e){
  if(stick?.id!==e.pointerId)return
  const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=r.top+r.height/2-e.clientY,m=max(33,hypot(x,y))
  axes(x/m,y/m)
 }
 pad.onpointerdown=e=>{e.preventDefault();stick={id:e.pointerId};pad.setPointerCapture(e.pointerId);slide(e)}
 pad.onpointermove=slide
 pad.onpointerup=pad.onlostpointercapture=pad.onpointercancel=e=>{if(stick?.id===e.pointerId){axes();stick=null}}
 function release(preserve=false){axes();stick=drag=null;if(!preserve)g.places?.reset()}
 function begin(kind,pos,heading){
  g.walkTrip?.close()
  bus?.stop()
  if(room&&kind!=='venue'){g.places.leave();room=null}
  clear();release();person??=townie(T)
  if(!person.root.parent)scene.add(person.root)
  Object.assign(p,pos,{level:0,yaw:heading,deck:kind==='street'&&mode==null?g.over:null})
  landmark=postcard=railDoor=null
  viewAngle=77;yaw=heading;pitch=-.146;speed=back=bob=0;first=false
  mode=kind;trip=near=null;updateAt=0;lastAction=''
  g.onFoot=p
  document.body.classList.add('walking')
  document.body.classList.toggle('inPub',mode==='pub')
  $('walkPanel').hidden=false
  $('driverName').textContent='Sully  ·  On foot'
  $('walkReturn').hidden=inside()
  $('pubBearing').hidden=true
  $('toStreet').hidden=!inside()
  deck.hidden=mode!=='pub'
  $('walkHelp').textContent=inside()?'WASD to walk  ·  Drag to look  ·  Pick an activity':'WASD to walk  ·  Shift to run  ·  Drag to look'
  $('notice').style.opacity=0
  updateHUD(0)
 }
 // Retain the exact walking view when a player takes a break for a
 // challenge. In particular, keep the floor of multi-level interiors.
 function bookmark(){
  if(!mode)return null
  const anchor={mode,room,p:{...p},yaw,pitch,first,viewAngle,landmark,postcard,railDoor}
  return ()=>{
   room=anchor.room
   if(room)g.places.enter(room,go)
   begin(anchor.mode,anchor.p,anchor.yaw)
   Object.assign(p,anchor.p)
   ;({pitch,first,viewAngle,landmark,postcard,railDoor}=anchor)
   updateHUD(0)
  }
 }
 function toCar(){return hypot(distance(p,car),g.walkY?g.walkY(p)-g.driveHeight(car.x,car.z):0)}
 function exitCar(){
  if(abs(car.v)>.8||abs(car.slip)>.8){toast('Stop the Highlander to get out');return false}
  const spot=stepOut(g,car)
  if(!spot){toast('No room to get out here. Try another spot.');return false}
  Object.assign(car,{v:0,spin:0,slip:0,yawSpeed:0,roll:0,pitch:0,steering:0,steer:0,brake:false})
  const place=g.places?.list.find(q=>distance(q.entrance,spot)<14)
  const aim=g.dispatch?.day?.approach(spot)
  begin('street',spot,aim?gaze(spot,aim):place?gaze(spot,place.entrance):distance(spot,entrance)<30?gaze(spot,entrance):car.yaw)
  if(place)toast('Walk to '+place.name+'  ·  E to go inside')
  return true
 }
 function flash(){
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   $('threshold').animate?.([{opacity:.94},{opacity:0}],{duration:340,easing:'ease-out'})
 }
 function enterPlace(plan,id,gate){
  if(!gate&&id)gate=plan.extraDoors?.find(q=>q.link===id)
  if(gate?.station)id=gate.station
  room=plan
  g.places.enter(room,go,gate)
  begin('venue',gate?.spawn||room.spawn,gate?.heading??room.heading)
  counts?.visit?.(plan.groupId||plan.id)
  first=true;pitch=gate?.pitch??room.pitch??-.105;flash()
  const s=id&&(room.menu.find(a=>a.id===id)||room.nearby?.find(a=>a.id===id))
  if(s){
   go(s)
   if(room.outdoor&&trip)trip.long=true
   if(trip?.long&&(room.outdoor||room.longWalk))skip()
  }
 }
 function startPub(name){
  g.places?.menu?.visit(pubEntry)
  const atBar=name==='bar'||name==='mirror'
  begin('pub',atBar?world(2.83,3.198):world(7.968,2.665),inward-(atBar?0:.084))
  counts?.visit?.('pub')
  pitch=-.101;flash()
  const station=stationList.find(s=>s.id===name)
  if(station)go(station)
 }
 function street(door){
  const spot=room?stepOutPlan(room,q=>pavement(g,car,q.x,q.z),door):[1.62,2.1,2.65,3.1,3.8].map(d=>world(6.096,-d)).find(q=>pavement(g,car,q.x,q.z))
  if(!spot){toast('The door is blocked. Use Return to car from the menu.');trip=null;return}
  begin('street',spot,door?.outYaw??gaze(spot,car))
  if(door?.outYaw!=null){first=true;pitch=-.046}
  flash()
 }
 function drive(){
  if(!mode)return
  g.walkTrip?.close()
  bike?.reset();bus?.stop()
  if(playing){const prev=playing;playing=null;prev.close()}
  if(room){g.places.leave();room=null}
  clear();release();mode=null;trip=near=null
  g.onFoot=null
  document.body.classList.remove('walking','inPub','pubActivity')
  person.root.visible=false
  $('walkPanel').hidden=true
  $('driverName').textContent='2004 Toyota Highlander'
  $('notice').style.opacity=0
  if(g.toGo)toast(g.toGo.label+'   ·   J for a sip while parked')
 }
 function play(s){
  if(s===door||s===room?.door||s.exit){street(s);return}
  if(room){g.places.action(s);return}
  clear();release()
  const complete=()=>g.places?.menu?.stamp(pubEntry)
  playing=s.id==='karaoke'?(sing??=pubSing({onResult:complete})):(arcade??=pubGames(complete))
  document.body.classList.add('pubActivity')
  const done=()=>{
   clear();release()
   playing=null
   document.body.classList.remove('pubActivity')
   updateAt=0;back=0
  }
  if(playing===sing)playing.open(done)
  else playing.open(s.id,done)
  recordOpen(counts,'pub',s.id)
 }
 function go(s){
  if(!inside()||playing||!s||g.places?.focus)return
  if(s===room?.door&&room.exitFor)s=room.exitFor(p)
  const path=room?room.route(p,s):pubPath(p,s)
  if(!path.length){toast('Take a step toward the aisle and try again');return}
  const length=path.reduce((n,t,i)=>n+distance(i?path[i-1]:p,t),0)
  trip={path,s,long:!!room&&length>21}
  release();keys.clear();updateAt=0
 }
 function skip(){
  if(!inside()&&bus?.next()){updateAt=0;return}
  if(!room||!trip?.long||playing||g.places?.focus)return
  const {s}=trip
  p.x=s.x;p.z=s.z;p.level=s.level||0
  p.yaw=yaw=gaze(p,s.face)
  pitch=-.065;speed=back=bob=0;trip=null
  release();keys.clear();updateAt=0
  flash();play(s)
 }
 function activity(){
  let near=null,best=20
  for(const a of g.activities||[]){
   const d=distance(p,a)
   if(d<a.r&&d<best&&(!a.available||a.available(p))){near=a;best=d}
  }
  return near
 }
 function rapidDoor(){
  if(railDoor?.rapidGate)return {id:railDoor.rapidGate.id,stop:railDoor.rapidGate,dir:railDoor.dir,line:railDoor.rapidLine||'red'}
  return !railDoor&&g.rapid?.entrance(p)
 }
 function atThreshold(gate){
  // At a stair mouth (especially Essex St) a bus stop across the pavement
  // can still be in reach. Keep the prompt and E on the same entrance.
  return gate&&!bus?.active&&!bus?.waiting&&
   (!!railDoor?.rapidGate||distance(p,gate)<2.15&&!activity())
 }
 function use(){
  if(playing)return
  if(trip){trip=null;updateAt=0;return}
  if(!inside()){
   const view=g.walkTrip?.target?.parkWalk
   if(atViewpoint(p,view)){startAt(view);return}
   if(bike?.active){bike.use();updateAt=0;return}
   if(bus?.active||bus?.waiting){if(bus.use()){updateAt=0;return}}
   const gate=rapidDoor()
   if(atThreshold(gate)){g.rapid.enter(gate);return}
   if(railDoor?.gate&&railDoor.gate===g.rail?.entrance?.(p)?.id){g.rail.enter(g.rail.entrance(p),railDoor);return}
   if(!activity()){
    if(bike?.bikeLabel()&&bike.use()){updateAt=0;return}
    if(bus?.use()){updateAt=0;return}
   }
  }
  if(inside()){
   if(near)go(near)
   else toast(room?'Choose an activity below':'Choose a game below to walk over')
  }else if(activity()){
   const at=activity()
   if(at.place)enterPlace(at.place,null,at.gate)
   else if(at.play)g.playAt(at.play)
   else at.use?.(p)
  }else if(distance(p,entrance)<2.56)startPub()
  else if(toCar()<3.66)drive()
  else if(g.rail?.entrance?.(p))g.rail.enter(g.rail.entrance(p),railDoor)
  else if(rapidDoor())g.rapid.enter(rapidDoor())
  else if(distance(p,entrance)<34){yaw=gaze(p,entrance);toast('Walk to the black double doors')}
  else toast('Head back to your Highlander or press R')
 }
 function camera(){
  if(bike?.camera()||bus?.cycle())return
  first=!first;back=0
  toast(first?'First person':'Third person')
 }
 function key(code){
  if(bike?.active&&code==='KeyH')bike.ring()
  if(!bike?.active&&!inside()&&(code==='KeyX'||code==='KeyU')&&g.exterior?.latch(code)){updateAt=0;return}
  if(code==='KeyE')use()
  if(code==='Enter'&&!otherLine.hidden)otherLine.click()
  if(code==='KeyJ'&&!bike?.active)skip()
  if(code==='KeyC')camera()
  if(code==='KeyR')drive()
  if(inside()&&/^Digit[1-9]$/.test(code))go((room?.menu||stationList)[+code.slice(5)-1])
 }
 function updateHUD(now){
  if(now&&now<updateAt)return
  updateAt=now+80
  let label='',hint='',other=''
  const jump=$('walkSkip')
  jump.hidden=!trip?.long
  if(!jump.hidden){
   const meters=Math.ceil(trip.path.reduce((n,t,i)=>n+distance(i?trip.path[i-1]:p,t),0))
   const text='Skip walk  ·  '+meters+' m'
   if(jump.lastChild.textContent!==text)jump.lastChild.textContent=text
  }
  if(inside()){
   near=null;let d=1.07
   for(const s of room?.menu||stationList){
    if(room?.floors&&s.level!==p.level)continue
    const gap=distance(p,s)
    if(gap<d){near=s;d=gap}
   }
   if(!near&&room?.nearby){
    const at=room.local(p.x,p.z)
    let best=Infinity
    for(const s of room.nearby){
     if(s.level!==p.level)continue
     const gap=distance(p,s)
     if(gap>(s.reach||1.196))continue
     const facing=abs(angle(gaze(p,s.face)-yaw))
     const cost=gap+.97*facing
     if(cost<best&&(!s.stall||at.a*s.stall.side>-.34)){best=cost;near=s}
    }
   }
   if(room)g.places.ui.update(near,trip?.s,g.places.active?.hint)
   else for(let i=0;i<buttons.length;i++){
    buttons[i].classList.toggle('closest',(trip?.s||near)===stationList[i])
    buttons[i].classList.toggle('visiting',trip?.s===stationList[i])
   }
   if(trip)label='Stop walking'
   else if(near)label=near===door?'Exit pub':near.outYaw!=null?'Exit to '+near.name:near.id==='karaoke'?'Sing karaoke':near.prompt||near.name
   hint=room?.locationAt?.(p)||(room?.floors&&p.level?room.upstairs:null)||room?.title||room?.name||'Beacon Hill Pub'
  }else{
   const d=toCar(),toDoor=distance(p,entrance)
   const help=bike?.active?bike.help:g.walkTrip?.target?'Hold Space to follow  ·  Shift to run  ·  WASD to walk freely':g.exterior?.guide()||'WASD to walk  ·  Shift to run  ·  Drag to look'
   if($('walkHelp').textContent!==help)$('walkHelp').textContent=help
   hint=nearMemorial(p)?'New England Holocaust Memorial':p.deck?.route?.name||p.deck?.name||(g.common?.inside(p.x,p.z)?'Boston Common':g.garden?.inside(p.x,p.z)?'Boston Public Garden':'')||g.nearest(p.x,p.z,s=>s.road.n)?.s.road.n||g.city(p.x,p.z)
   const a=bike?.active?null:activity()
   const gate=rapidDoor(),rapid=atThreshold(gate)
   const station=g.rail?.entrance?.(p)
   const direct=station&&railDoor?.gate===station.id
   const rent=!rapid&&!direct&&!a&&!bus?.active&&!bus?.waiting&&!bike?.active&&bike?.bikeLabel()
   const route=bus?.hud(!rapid&&!direct&&!a&&!bike?.active&&!rent)
   let atStation=false,atGate=false
   if(bike?.active)label=bike.label
   else if(rapid)atGate=true
   else if(direct)atStation=true
   else if(rent)label=rent
   else if(route){label=route.label;hint=route.hint}
   else if(a){label=a.action;hint=a.name}
   else if(toDoor<2.56)label='Enter Beacon Hill Pub'
   else if(d<3.66)label='Get in'
   else if(station)atStation=true
   else if(gate)atGate=true
   else if(toDoor<34)label='Face pub'
   // Keep the arriving line as E even when the other platform's street
   // entrance is around the corner. Enter can choose the connection.
   if(atStation||atGate){
    const from=atStation?'green':gate.line,id=atStation?station.id:gate.id
    const alt=g.rapid?.change(id,from)
    label=atStation?'Go to platform':g.rapid.resolve(from).path.name+' platform'
    hint=atStation?station.name+' · '+(station.platform||'Green Line'):gate.stop.name
    if(alt){
     label=atStation?'Green Line':g.rapid.resolve(from).path.name
     hint=atStation?station.name:gate.stop.name
     other=alt.name
     if(other!==otherLine.lastChild.textContent)otherLine.style.setProperty('--line',alt.mapColor)
    }
   }
   const focus=g.walkTrip?.target?.parkWalk
   if(atViewpoint(p,focus)){label='Look around';hint=focus.name;other=''}
   $('walkRange').textContent=Math.round(d)+' m'
   $('bearing').style.transform='rotate('+angle(yaw-gaze(p,car))+'rad)'
   $('pubBearing').hidden=toDoor>34||!!route||!!bike?.active
   if(toDoor<=34){
    $('pubMeters').textContent=Math.round(toDoor)+' m'
    $('pubBearing').querySelector('svg').style.transform='rotate('+angle(yaw-gaze(p,entrance))+'rad)'
   }
  }
  if(otherLine.hidden===!!other)otherLine.hidden=!other
  if(other&&other!==otherLine.lastChild.textContent){
   otherLine.lastChild.textContent=other
  }
  if($('walkPlace').textContent!==hint){
   $('walkPlace').textContent=hint
   $('walkPanel').classList.toggle('memorial',!inside()&&nearMemorial(p))
  }
  if(lastAction!==label||!now){
   lastAction=label;$('walkAction').hidden=!label;$('walkLabel').textContent=label
  }
 }
 $('pubBearing').onclick=()=>{if(distance(p,entrance)<2.56)startPub();else{yaw=gaze(p,entrance);pitch=-.08}}
 function move(dt){
  const down=k=>+keys.has(k)
  let ahead=down('KeyW')+down('ArrowUp')-down('KeyS')-down('ArrowDown')+(stick?.y||0)
  let side=down('KeyD')-down('KeyA')+(stick?.x||0)
  let turn=down('ArrowLeft')-down('ArrowRight')
  if(abs(ahead)+abs(side)+abs(turn)>.04)trip=null
  let run=keys.has('ShiftLeft')||keys.has('ShiftRight')||stick&&hypot(side,ahead)>.94
  let rate=inside()?(run?(room?.longWalk?5.16:2.48):1.67):(run?5.22:2.28)
  yaw=angle(yaw+turn*dt*turnRate)
  let heading=yaw+atan2(-side,ahead)
  const assist=!inside()&&g.walkTrip?.steer(p,keys.has('Space'),abs(side)+abs(ahead)+abs(turn)>.04||!!drag||dt<=0)
  if(assist){
   if(assist.heading!=null){
    heading=assist.heading
    const pan=angle((assist.view??heading)-yaw)*(1-Math.exp(-dt*7.27))
    yaw=angle(yaw+clamp(pan,-dt*4.11,dt*4.11))
    pitch+=((assist.pitch??-.11)-pitch)*(1-Math.exp(-dt*4))
    if(assist.end)p.yaw=angle(p.yaw+angle(heading-p.yaw)*(1-Math.exp(-dt*7.27)))
   }
   rate=min(rate,assist.speed??rate,(assist.distance||0)/dt)
  }else if(trip){
   const target=trip.path[0],dist=distance(p,target)
   if(dist<.038){
    p.x=target.x;p.z=target.z
    p.level=target.level||0
    trip.path.shift()
    if(!trip.path.length){
     const s=trip.s;trip=null
     p.yaw=yaw=gaze(p,s.face);pitch=-.065;speed=0;play(s)
    }
    return
   }
   heading=gaze(p,target)
   yaw=angle(yaw+angle(heading-yaw)*(1-Math.exp(-dt*6.5)))
   pitch=-.13
   if(room?.flight){
    const q=room.local(p.x,p.z),flight=room.flight
    if(room.climbing&&(room.slope?.(q.a,q.d)||room.between(q.a,q.d)))pitch=room.climbing(q.a,q.d,room.local(target.x,target.z))>0?.302:-.571
    else if(room.slope?.(q.a,q.d))pitch=room.local(target.x,target.z).d>q.d?.274:-.49
    else if(room.between(q.a,q.d))pitch=(room.local(target.x,target.z).d-q.d)*flight.run>0?.205:-.537
   }
   rate=min(run&&room?.longWalk?5.16:room?.pace||2.46,dist/dt)
  }else rate*=min(1,hypot(side,ahead))
  if(rate>.035)p.yaw=angle(p.yaw+angle(heading-p.yaw)*(1-Math.exp(-dt*16)))
  const count=max(1,Math.ceil(dt*rate/.048)),stride=rate*dt/count
  // On long frames, follow the turn through the collision probes instead of
  // applying the final heading to the whole stride. Keep the 60 Hz lead.
  const arc=assist||trip?0:turn*turnRate*max(0,dt-1/60)
  const X=p.x,Z=p.z
  for(let i=0;i<count;i++){
   const direction=arc?heading-arc*(count-i-.5)/count:heading
   const dx=-sin(direction)*stride,dz=-cos(direction)*stride
   if(inside()){
    const {world,local,free:pubFree}=room||pubSpace
    const {a,d}=local(p.x,p.z),q=local(p.x+dx,p.z+dz)
    if(pubFree(q.a,q.d,false,p.level)){p.x+=dx;p.z+=dz}
    else if(pubFree(a,q.d,false,p.level))Object.assign(p,world(a,q.d))
    else if(pubFree(q.a,d,false,p.level))Object.assign(p,world(q.a,d))
    if(room?.levelAt){
     const at=local(p.x,p.z)
     p.level=room.levelAt(at.a,at.d,p.level)
    }
   }else{
    if(assist){
     if(!pavement(g,car,p.x+dx,p.z+dz))break
     p.x+=dx;p.z+=dz
    }else{
     if(pavement(g,car,p.x+dx,p.z))p.x+=dx
     if(pavement(g,car,p.x,p.z+dz))p.z+=dz
    }
    g.walkLevel?.(p)
   }
  }
  const moved=hypot(X-p.x,Z-p.z)
  if(trip&&dt>0&&moved<.00005){trip=null;toast('Walk closer and try again')}
  speed=dt>0?moved/dt:0;bob+=moved*4.9
 }
 function pose(cam,now,dt){
  if(railDoor&&(!mode||distance(p,railDoor)>4))railDoor=null
  if(landmark&&(!mode||distance(p,landmark)>.66||!first))landmark=null
  if(postcard&&(!mode||distance(p,postcard)>3.5||!g.holiday?.active))postcard=null
  if(room&&g.places.pose(cam)){person.root.visible=false;return}
  if(!inside()&&bike?.step(cam,now,dt,yaw,pitch,!!drag)){person.root.visible=false;updateHUD(now);return}
  if(!inside()&&bus){
   bus.step(dt)
   if(bus.active){
    person.root.visible=false;bus.pose(cam,dt,yaw,pitch);updateHUD(now);return
   }
  }
  if(!playing&&dt>0)move(dt)
  const root=person.root,stage=!!playing&&playing===sing
  const at=stage?world(8.575,10.24):p
  let h=room?(room.floor?.(p.x,p.z,p.level)??room.y):(g.walkY?g.walkY(at):g.height(at.x,at.z))+(stage?.392:inside()?local(p.x,p.z).d>8.955?.249:.122:.049)
  if(!inside()&&g.places)h=g.places.landing(at,h)
  root.position.set(at.x,h,at.z)
  root.rotation.y=stage?inward+PI:p.yaw
  const foot=person.animate(dt,playing?0:speed,stage,stage?sing.beat:null)
  if(foot&&!inside())g.footfall?.(foot,speed)
  const portrait=max(0,1-cam.aspect)
  let fov=63+24*portrait
  if(stage){
   const spot=world(8.575+.13*sin(now*.00085),6.98)
   fov=51+36*portrait
   cam.position.set(spot.x,h+1.27,spot.z)
   aim.set(at.x,h+1.15-.33*portrait,at.z)
   cam.lookAt(aim);root.visible=true
  }else{
   const s=sin(yaw),c=cos(yaw)
   const far=inside()?1.97:3.88
   let wanted=first?0:far
   if(!first&&!inside())wanted=outsideArm(g,p,h,s,c,pitch,car,far)
   else if(!first)for(let i=.08;i<far;i+=.088){
    const q=(room?.local||local)(p.x+s*i,p.z+c*i)
    if(!(room?room.free(q.a,q.d,true,p.level)&&!room.between?.(q.a,q.d):cameraFree(q.a,q.d))){wanted=max(0,i-.135);break}
   }
   back=back?min(wanted,back+dt*5.8):wanted
   root.visible=back>(inside()?1.01:root.visible?1.12:1.37)
   if(!root.visible){
    cam.position.set(p.x,h+1.608+.018*sin(bob)*min(1,speed),p.z)
    cam.rotation.set(pitch,yaw,0,'YXZ')
    viewAngle+=(nearMemorial(p)?memorialVisit.fov-viewAngle:(landmark?.fov??postcard?.fov??77)-viewAngle)*(1-Math.exp(-dt*3))
    fov=viewAngle+31*portrait
   }else{
    const y=clamp(1.24+back*(.232-pitch),.58,inside()?2.69:5.7)
    const lateral=inside()?.206:0
    cam.position.set(p.x+s*back+c*lateral,h+y,p.z+c*back-s*lateral)
    aim.set(p.x-.65*s+c*lateral,h+1.12+pitch*.45,p.z-.65*c-s*lateral)
    cam.lookAt(aim)
    if(inside())fov=74+27*portrait
   }
  }
  if(cam.near!==.056||cam.fov!==fov){cam.near=.056;cam.fov=fov;cam.updateProjectionMatrix()}
  if(!playing)updateHUD(now)
 }
 function startAt(q){
  begin('street',{x:q.x,z:q.z},q.yaw)
  landmark=q.walkKey?q:null
  if(landmark)counts?.visit?.('common-'+landmark.id)
  postcard=q.winter?q:null
  railDoor=q.gate||q.rapidGate?q:null
  if(railDoor){p.deck=null;updateHUD(0)}
  first=true;viewAngle=q.fov??77;pitch=q.pitch??-.12
  if(q.bike){p.deck=null;bike?.rent(q.bike);updateHUD(0)}
  if(q.visit){p.deck=null;bus?.on(q.visit,q.itinerary);updateHUD(0)}
 }
 return {get position(){return mode?p:null},get inside(){return inside()},get playing(){return !!playing||!!g.places?.focus?.performing},
  get singing(){return !!playing&&playing===sing},get active(){return !!mode},get onBus(){return !!bus?.active},get riding(){return !!bike?.active},get yaw(){return bus?.active||bike?.active?angle(p.yaw+yaw):yaw},
  get postcard(){return mode?postcard:null},get landmark(){return mode?landmark:null},
  reaches:id=>id==='pub'?distance(p,entrance)<2.56:activity()?.place?.id===id,
  get share(){return mode&&landmark?landmark.walkKey:bike?.share?bike.share:g.walkTrip?.target?g.walkTrip.target.share||'walkto='+g.walkTrip.target.place:mode&&railDoor?.rapidGate?(railDoor.rapidLine||'red')+'='+railDoor.rapidGate.id+(railDoor.dir<0?railDoor.rapidLine==='blue'?'/east':'/north':'')+'/street':mode&&railDoor?'stairs='+railDoor.gate+'/'+railDoor.line.toLowerCase()+(railDoor.dir<0?'/in':''):mode&&postcard?'event='+postcard.id:room?'enter='+room.id:inside()?'pub=walk':mode&&nearMemorial(p)?'memorial':mode?bus?.share:null},
  exitCar,startPub,enterPlace,drive,release,key,camera,pose,bookmark,leaveRoom(){go(room?.door||door)},startAt,
  grab(e){if(!g.places?.focus&&!drag)drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch}},
  pan(e){
   if(drag?.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(abs(dx)+abs(dy)>3)trip=null
   yaw=angle(drag.yaw-dx*.0075);pitch=clamp(drag.pitch+dy*.0045,-.76,.68)
  },
  drop(e){if(drag?.id===e.pointerId)drag=null}
 }
}
