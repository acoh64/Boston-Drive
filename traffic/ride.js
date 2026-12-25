import * as T from 'three'
import {kenmoreParking} from './kenmore.js'
import {along} from './stops.js'
import {pavement} from '../walkSpace.js'
import {angle} from '../sim.js'
import {stance} from '../relief.js'
import {clamp} from '../roads.js'

const {hypot,atan2,sin,cos,PI,abs,min,max,round}=Math
const $=id=>document.getElementById(id)
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const mit=1399811978
const stops={
 'Holyoke St':'holyoke','DeWolfe St':'dew','Putnam Av':'putnam','Putnam Ave':'putnam','Bay St':'bay','Lee St':'lee','Inman St':'inman',
 'Pearl St':'pearl','Sidney St':'sidney','Albany St':'albany','Marlborough St':'marlborough','Newbury St':'newbury',
 'Christian Science Ctr':'christian','Huntington Ave':'huntington','Massachusetts Ave Station':'station','Tremont St':'tremont',
 'Washington St':'washington','Harrison Ave':'harrison','St Botolph St':'botolph','Clearway St':'clearway','Beacon St':'beacon',
 'Prospect St':'prospect','Hancock St':'hancock','Dana St':'danast','Trowbridge St':'trowbridge','Bow St':'bow',
 '77 Massachusetts Ave':'mit','84 Massachusetts Ave':'mit','William St':'william','Erie St':'erie','Granite St':'granite',
 'Brookline St':'brookline','Lenox St':'lenox','Fenway Sta':'fenway','Fenway Station':'fenway','Pilgrim Rd':'pilgrim',
 'Short St':'short','The Fenway':'thefenway','Carlton St':'carlton','University Rd':'university','Pacific St':'pacific',
 'Magazine St':'magazine','Green St':'green'
}
export function announcement(visit){
 const {line,stop}=visit
 const n=stop.name.split(/ @ | opp /).at(-1)
 if(n==='Pearl St'&&line.ref==='47'&&stop.name.startsWith('Granite'))return 'pearls'
 if(n==='Pearl St'&&!/^(Massachusetts Ave|Green St)/.test(stop.name))return 'pearls'
 if(n==='Holyoke St'&&line.ref!=='1')return null
 if(n==='Prospect St'&&line.ref!=='1')return null
 if(n==='Huntington Ave'&&line.ref!=='1')return null
 return stops[n]
}
export function busOrigin(net,ref='1',platform,relation){
 // Two directions or branches can share a flag. Resolve the same
 // passenger-facing choice as the platform, including its longest run.
 if(platform)return net.stops.find(s=>s.id===+platform)?.pickups.find(v=>v.line.ref===ref&&(!relation||v.line.id===+relation))
 const options=net.lines.filter(l=>l.ref===ref&&l.visits.length>1)
 if(ref==='1')return busOrigin(net,ref,mit)
 if(ref==='57'&&net.kenmore)return busOrigin(net,ref,net.kenmore[0].id)
 if(ref==='47')return net.stops.find(s=>s.name==='Green St @ Magazine St')?.pickups.find(v=>v.line.ref===ref)||options[0]?.visits[0]
 options.sort((a,b)=>b.visits.length-a.visits.length)
 return options[0]?.visits[0]
}
function apron(g,s,arriving){
 const angles=arriving?[1.54,.743,2.323,-.977,-1.74,2.828,-2.375,3.417,-3.798]:[2.795,2.114,1.363,.748,-.866,-2.404]
 for(const a of angles){
  for(const z of [.84,1.321,.236,1.787,-.16,2.166,2.916]){
   const p=along(s,a,z),{x,z:Z}=p
   if(!g.onRoad(x,Z,-.129)&&pavement(g,g.player,x,Z)&&!g.pedBlocked?.(x,Z,.251))return p
  }
 }
 // The platform itself is guaranteed walkable by the route generator.
 for(let i=0;i<10;i++){
  const p=along(s,.616*cos(i*2.4),.616*sin(i*2.4))
  if(pavement(g,g.player,p.x,p.z))return p
 }
 return along(s,.516,0)
}
function facing(a,b){return atan2(a.x-b.x,a.z-b.z)}
export function roadside(g,o){
 const s=o.stop,q=apron(g,s,false)
 const target=o.line.path.sample(o.d+2.896,.904)
 // Leave the Highlander on a through street out of the boarding lane.
 const near=along(s,-48.3,-7.21)
 const hit=g.nearest(near.x,near.z,t=>t.road.n&&!t.tube&&!t.bridge&&t.road.t!=='service'&&t.len>8)
 const park=s.bay?kenmoreParking(g):hit?.d<62?hit:g.nearest(near.x,near.z,null,true)
 return {hit:park,reverse:!park.s.road.o&&s.dx*park.s.dx+s.dz*park.s.dz>0,
  start:{...q,yaw:facing(q,target),fov:76,pitch:-.052,visit:o}}
}

const short=s=>s.name.replace(/^Massachusetts Ave/,'Mass Ave').replace(' @ ',' & ').replace(' opp ',' / ')
const cameras=[
 ['Front aisle',.125,1.972,-2.693,-.01,-.065,82],
 ['Window seat',.736,1.635,-1.584,-1.224,-.072,72],
 ['Back row',-.316,1.994,4.833,-.038,-.053,81],
 ['Rear-facing seat',.161,2.053,-2.831,-2.72,-.096,81],
 ['Follow the bus',0,0,0,0,0,59]
]
export function rider(g,p,toast,{flash,look,keys}){
 const net=g.transit
 if(!net)return
 let origin=null,waiting=null,offset=0,requested=null,selected=null,angleOfView=0,heading=0
 let notified=null,showing=false,previous=null,itinerary=null
 const card=$('routeCard'),ars=$('routeStops').children
 const coords=new T.Vector3(),rotate=new T.Euler()
 const sound=g.places?.sound
 const pa=(id,force=false)=>{if(id)g.dialogue?.say('mb_'+id,force)}
 function on(v,trip){
  origin=v;offset=v.stop.pickups.findIndex(q=>q.line.sign===v.line.sign);selected=v.stop
  if(trip?.origin===v&&trip.end?.line===v.line&&trip.end.index>v.index){
   itinerary=trip
   waitFor(v)
  }
 }
 function scan(){
  const s=!p.deck&&net.stopAt(p.x,p.z,4.587)
  if(!s)return null
  if(selected!==s){offset=0;selected=s}
  return s.pickups[offset]||s.pickups[0]
 }
 function stop(){
  net.pickup=net.want=net.riding=requested=origin=waiting=notified=selected=previous=null
  offset=angleOfView=0;itinerary=null
  if(g.dialogue?.active?.startsWith('mb_'))g.dialogue.stop()
  hide()
 }
 function getOff(c){
  const a=c.atStop,{stop:s}=a
  const goal=itinerary?.end===a?itinerary:null
  p.deck=null
  stop()
  // Test again at arrival. A bus or a moving car may have changed
  // the available space since the journey began.
  const route=goal?.finish()
  // Shared flags may display several lines. Offer the same bus if
  // this stop accepts passengers for its onward journey.
  const sameLine=s.pickups.findIndex(v=>v.line.sign===a.line.sign)
  if(sameLine>=0){selected=s;offset=sameLine}
  const q=route?.start||apron(g,s,true)
  p.x=q.x;p.z=q.z;p.yaw=route?q.yaw:facing(q,along(s,-4,-2))
  flash();look(p.yaw,-.09,true)
  if(route)g.walkTrip.start(goal,route)
  else toast(goal?'Sidewalk blocked · Continue on foot':short(s)+'   ·   R to return to the Highlander')
 }
 function sit(c){
  const {line}=waiting
  net.riding=c;net.want=net.pickup=waiting=null
  requested=notified=null
  flash();angleOfView=0;heading=c.yaw;look(0,0,false)
  pa(({1:/Harvard/.test(line.destination)?'harvard':'nubian',47:/Central/.test(line.destination)?'central':'broadway'})[line.ref]||'enter',true)
  follow(c)
 }
 function follow(c){
  p.x=c.x;p.z=c.z;p.deck=c.deck||null;p.yaw=c.yaw
 }
 function waitFor(a){
  origin=waiting=net.pickup=a
  g.dialogue?.preload()
  const target=a.line.path.sample(a.d+2.566,.97)
  look(facing(p,target),-.055,true)
 }
 function request(visit){
  requested=visit
  if(!requested)return
  sound?.tone(872,.147,.528)
  sound?.tone(1744,.067,.376)
  pa('request',true)
 }
 function use(){
  const c=net.riding
  if(c){
   if(c.atStop&&c.door>.35&&c.dwell>.446){getOff(c);return true}
   if(itinerary&&c.atStop===itinerary.end)return true
   itinerary=null
   if(requested){requested=null;toast('Staying on board');return true}
   request(c.service.visits[c.index+(c.atStop?1:0)])
   return true
  }
  if(waiting){stop();toast('Cancelled bus pickup');return true}
  const a=scan()
  if(!a)return false
  waitFor(a)
  return true
 }
 function next(){
  const c=net.riding
  if(c){
   if(itinerary&&c.atStop===itinerary.end)return true
   const q=c.service.visits[c.index+(c.atStop?1:0)]
   if(!q){if(c.atStop)getOff(c);return true}
   // Refill the streets at the destination. Keep this one bus alive.
   g.traffic.reset()
   net.jump(c,q);c.door=1;c.arrive+=1.1
   previous=null;follow(c)
   if(q===itinerary?.end)getOff(c)
   else flash()
   return true
  }
  if(waiting){
   const b=net.want||net.create(waiting.line,waiting.d,true)
   g.traffic.reset()
   net.jump(b,waiting);b.door=1;b.arrive+=1.1
   sit(b)
   return true
  }
  const a=scan()
  if(!a||a.stop.pickups.length<2)return false
  offset=(offset+1)%a.stop.pickups.length
  return true
 }
 function cycle(){
  if(!net.riding)return false
  angleOfView=(angleOfView+1)%cameras.length
  look(0,0,false)
  toast(cameras[angleOfView][0])
  return true
 }
 function step(dt){
  if(waiting){
   const c=net.want
   if(p.deck||distance(p,waiting.stop)>7.441){stop();return}
   if(c&&c.index>waiting.index){net.want=null;net.pickup=waiting;return}
   if(c?.atStop===waiting&&c.door>.788&&c.dwell>.967){
    c.dwell=max(1.916,c.dwell)
    sit(c)
   }else if(!net.pickup&&!c)net.pickup=waiting
   return
  }
  const c=net.riding
  if(!c)return
  follow(c)
  const visits=c.service.visits
  if(c.atStop){
   if(previous!==c.atStop){
    previous=c.atStop
    sound?.rush(3749,.69,.151,.673)
    if(!visits[c.index+1])pa('end')
   }
   if(c.door>.809&&(c.atStop===requested||c.atStop===itinerary?.end||!visits[c.index+1]&&c.dwell<2.35))getOff(c)
  }else{
   const v=visits[c.index]
   if(v&&v===itinerary?.end&&requested!==v)request(v)
   if(v&&notified!==v&&v.d-c.d<114.66){
    const msg=announcement(v)
    if(!msg||!g.dialogue?.remaining){notified=v;pa(msg)}
   }
  }
 }
 function hide(){
  if(showing){
   if(!g.walkTrip?.target)$('walkHelp').textContent='WASD to walk  ·  Shift to run  ·  Drag to look'
   $('driverName').textContent='Sully  ·  On foot'
   card.hidden=true;showing=false
   document.body.classList.remove('busRide')
  }
 }
 function text(el,value){if(el.textContent!==value)el.textContent=value}
 function hud(available){
  const c=net.riding
  const a=c?c.atStop||c.service.visits[c.index]:waiting||(available&&scan())
  if(!a){hide();return null}
  const {line,stop}=a,visits=line.visits,at=!!c?.atStop,more=visits[a.index+1]
  const held=waiting&&net.want
  const board=c?'On board':waiting?'Waiting':'On foot'
  let label,jump,help,place,call
  if(c){
   label=at&&c.door>.35?'Get off here':requested?'Cancel request':'Request stop'
   jump=more||!at?'Jump to stop':'End ride'
   place='Bus '+line.ref+'  ·  '+line.destination
   help='C   Change seat    ·    Drag to look    ·    R   Return to car'
   call=at?more?'Now at':'Last stop':requested?'Stop requested':'Next stop'
  }else{
   const many=stop.pickups.length>1
   label=waiting?'Cancel wait':'Ride the '+line.ref
   place=short(stop)
   jump=waiting?'Board now':many?'Change route':''
   help=waiting?'Boarding automatically    ·    Walk away to cancel':many?'Choose a route with J    ·    E to board':'E   Board the bus    ·    R   Return to car'
   call=waiting?held?held.dwell?'Boarding':'Approaching':'Waiting for bus':'Bus stop'
  }
  const dest=$('routeGoal')
  dest.hidden=!itinerary
  if(itinerary){
   const remain=itinerary.end.index-a.index+(c&&!at?1:0)
   text($('routeVenue'),itinerary.name)
   text($('routeWalk'),short(itinerary.end.stop)+'  ·  '+itinerary.badge)
   const count=remain+' stop'+(remain===1?'':'s')
   const progress=remain<1?'Arriving':remain===1?'Next stop':count
   text($('routeCount'),progress)
   if(c)help='Automatic stop request   ·   C to change seats   ·   R to return'
   else if(waiting)help='Boarding automatically   ·   J to board now'
   if(c&&!at&&!requested)label='Request earlier stop'
   if(c&&!remain){jump='';if(c.door<=.35)label='Doors opening'}
  }
  showing=true;card.hidden=false
  document.body.classList.toggle('busRide',!!c)
  text($('driverName'),'Sully  ·  '+board)
  if(!g.walkTrip?.target||c||waiting)text($('walkHelp'),help)
  text($('routeBadge'),line.ref)
  text($('routeEnd'),line.destination.split(',')[0])
  text($('routeState'),call)
  const meters=c&&!at?a.d-c.d:held&&!held.dwell?a.d-held.d:0
  text($('routeMeters'),meters>0?Math.ceil(meters)+' m':'')
  for(let i=0;i<ars.length;i++){
   const v=visits[a.index+i]
   ars[i].hidden=!v
   if(v)text(ars[i],short(v.stop))
  }
  $('walkSkip').hidden=!jump
  if(jump)text($('walkSkip').lastChild,jump)
  return {label,hint:place}
 }
 function pose(cam,dt,yaw,pitch){
  const c=net.riding
  const [,x,y,z,d,e,fov]=cameras[angleOfView]
  const st=stance(c.deck?.height||g.height,c.x,c.z,c.yaw,6.571)
  heading=angle(heading+angle(c.yaw-heading)*(1-Math.exp(-dt*6)))
  const pan=+keys.has('ArrowLeft')-+keys.has('ArrowRight')
  if(pan)look(angle(yaw+dt*pan*1.827),pitch,false)
  const tilt=(st.pitch+(c.pitch||0)),bank=st.bank+(c.roll||0)
  if(y){
   rotate.set(tilt,c.yaw,bank,'YXZ')
   cam.position.set(x,y,z).applyEuler(rotate)
   cam.position.x+=c.x;cam.position.z+=c.z;cam.position.y+=st.y+.005
   cam.rotation.set(tilt+pitch+e,c.yaw+yaw+d,bank,'YXZ')
  }else{
   const D=heading+yaw
   let desired=14
   for(let r=7;r<=14;r+=.61){
    if(g.solids.contains(c.x+sin(D)*r,c.z+cos(D)*r)){desired=r-.3;break}
   }
   cam.position.set(c.x+sin(D)*desired,st.y+clamp(5.286-pitch*9.164,2.05,10),c.z+cos(D)*desired)
   coords.set(c.x-1.412*sin(D),st.y+1.37,c.z-1.412*cos(D))
   cam.lookAt(coords)
  }
  const w=fov+max(0,1-cam.aspect)*23
  if(cam.near!==.034||cam.fov!==w){cam.near=.034;cam.fov=w;cam.updateProjectionMatrix()}
 }
 return {stop,step,pose,hud,cycle,use,next,on,scan,get requested(){return requested},get active(){return !!net.riding},get waiting(){return !!waiting},
  get share(){
   if(itinerary)return 'busto='+itinerary.place+'/'+itinerary.ref
   const v=waiting||net.riding?origin:(!p.deck&&scan())
   if(!v)return null
   const choices=v.stop.pickups.filter(o=>o.line.ref===v.line.ref)
   return 'bus='+v.line.ref+'/'+v.stop.id+(choices.length>1?'/'+v.line.id:'')
  }}
}
