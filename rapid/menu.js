import {linePoster} from './gallery.js'
import {tripPlanner} from './planner/index.js'
import {viewNames} from './ride.js'
import {cue,playKey,tolerance} from './shift.js'
import {mph} from './service.js'

const $=id=>document.getElementById(id)
const {ceil,min,abs,round,max}=Math
function label(id,value){
 const el=$(id)
 if(el.textContent!==String(value))el.textContent=value
}
function pressed(id,active){$(id).setAttribute('aria-pressed',String(active))}
const seconds=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
const distance=d=>d>999?(d/1000).toFixed(2)+' km':(d<10?d.toFixed(1):round(d))+' m'
const notes={
 alfcl:'Start at the north end of the line. Follow the long curve under the Somerville bike path toward Davis.',
 davis:'Look for the station art along the brick walls. Head upstairs to explore Davis Square on foot.',
 portr:'Two levels, deep under the square. Northbound trains run below the tracks for Boston.',
 harsq:'A tight turn beneath Harvard Square. Switch directions to see the platforms on different levels.',
 cntsq:'Step out on Mass Ave for Central Square. Visit Five Spices or play pool at Tasty Burger.',
 knncl:'Listen for the doors and watch the chimes. Ride toward Boston for the skyline from the Longfellow Bridge.',
 chmnl:'Above Charles Street at the foot of Beacon Hill. Ride toward Alewife to cross the river, or walk to the Esplanade.',
 pktrm:'Beneath Boston Common. Switch to the Green Line from the platform or walk out onto Tremont Street.',
 dwnxg:'Look for the older station tile. Step outside to explore the shops along Washington and Summer streets.',
 sstat:'Ride beneath Fort Point Channel toward Broadway, or surface by the main train hall on Summer Street.',
 brdwy:'The island platform sits under the edge of South Boston. Take the northbound train across the channel.',
 andrw:'The last underground stop on this ride. Stay in the cab to watch the tracks rise into daylight.',
 astao:'Start in the open at Assembly. Take the cab toward Sullivan Square and the elevated highways of Charlestown.',
 sull:'Look for the busway along the platforms. Trains toward Assembly open both sides at this station.',
 ccmnl:'Ride under the highway by the college. Stay aboard toward North Station to dive under the Charles.',
 north:'Head upstairs for the Garden and the commuter rail hall, or change to Green for the branches into Somerville.',
 haecl:'Change to the Green Line, or walk to the market stalls and the North End.',
 state:'Change between Orange and Blue. Walk outside at the Old State House for a view up State Street.',
 chncl:'Surface by Washington and Essex streets for Chinatown and the Theatre District.',
 tumnl:'Walk out on Washington Street by the hospital or take the curve west toward Back Bay.',
 bbsta:'Take the Dartmouth Street exit to the main hall or head to the nearby Tasty Burger.',
 masta:'Look down into the Southwest Corridor. Ride toward Ruggles to follow the tracks beside the commuter rail.',
 rugg:'Start at the southern end of this ride. Follow the open cut back toward downtown from the front of the train.',
 aport:'Look for the overhead wires. Ride in the cab as the tracks dive under East Boston toward Maverick.',
 mvbcl:'Board for Aquarium to ride under Boston Harbor. Walk outside to explore East Boston.',
 aqucl:'Exit by the waterfront to visit the New England Aquarium. The cab ride toward Maverick goes under the harbor.',
 gover:'Change to Green below City Hall Plaza or ride to the next stop at Bowdoin.',
 bomnl:'Only the first four cars line up with this short eastbound platform. Step aboard toward Government Center.',
 jfk:'The south end of the playable route. Board an Alewife train for a view of Columbia Junction from the cab.'
}
function boardGuide(v,t){
 if(v.cam==='platform')return 'WASD Walk   ·   X Turn   ·   Drag to look'
 if(v.cam==='aisle')return 'W S Walk   ·   X Turn   ·   [ ] Car '+(v.car+1)
 if(v.cam==='seat'||v.cam==='window')return 'X Side   ·   [ ] Car '+(v.car+1)+'   ·   Drag to look'
 return t.finished?'End of this ride   ·   E Platform':'Drag to look   ·   C View   ·   J Next'
}

export function controls(net,view,{show,launch,command,green,fromGreen,rail,visitRail,getView}){
 const tabs={red:'rRed',orange:'rOrange',blue:'rBlue'}
 const planner=tripPlanner(net,rail,{launch,visitRail,getView}),previous=new Map()
 let path,clock,list,selected,dir=1,lastResult
 function line(n){
  if(path===n.path)return
  path=n.path;clock=n.clock
  const map=$('rMap')
  $('rapidMap').dataset.route=path.key
  $('rArt').innerHTML=linePoster(path.key)
  map.setAttribute('aria-label','Choose a station on the '+path.name)
  map.style.setProperty('--rStops',path.stops.length)
  map.style.setProperty('--endInset',(50/path.stops.length).toFixed(3)+'%')
  list=path.stops.map(stop=>{
   const b=document.createElement('button')
   b.textContent=stop.name
   b.onclick=()=>choose(stop,dir)
   b.dataset.stop=stop.id
   const link=net.change(stop.id,path.key)
   if(stop.outdoor||link){
    const span=document.createElement('span')
    span.textContent=link?link.name.replace(' Line',''):'Outdoor'
    if(link){
     span.dataset.route=link.key
     b.title='Change for the '+link.name
     b.setAttribute('aria-label',stop.name+', change for the '+link.name)
    }
    span.setAttribute('aria-hidden','true')
    b.append(span)
   }
   return b
  })
  map.replaceChildren(...list)
 }
 function choose(stop,d){
  const i=stop.index
  dir=path.stops[i+d]?d:-d;selected=stop
  planner?.reset(stop.id)
  previous.set(path.key,{stop,dir})
  for(const n of net.all)pressed(tabs[n.path.key],n.path===path)
  for(const [k,b]of list.entries())b.setAttribute('aria-pressed',String(k===i))
  const next=path.stops[i+dir]
  const step=min(3,dir>0?path.stops.length-1-i:i)
  const table=clock.schedule(dir)
  const length=table.byId.get(path.stops[i+dir*step].id).arrive-table.byId.get(stop.id).leave
  label('rTag',path.name+'   /   '+(stop.outdoor?'Open air':'Subway')+'   /   '+String(i+1).padStart(2,'0')+' of '+path.stops.length)
  label('rName',stop.name)
  const link=net.change(stop.id,path.key)
  label('rDesc',stop.id==='dwnxg'&&link?'Change for the '+link.name+' or take the Summer Street exit to the shops of Downtown Crossing.':notes[stop.id])
  for(const d of [1,-1]){
   const id=d>0?'rPlus':'rMinus'
   const link=path.stops[i+d]
   $(id).disabled=!link
   pressed(id,dir===d)
   label(id,(d>0?'↓  ':'↑  ')+path.end(d))
   $(id).title=link?'Next stop · '+link.name:'End of this route'
  }
  label('rChallenge',step+(step===1?' stop':' stops')+'  ·  '+seconds(length)+'  ·  First up, '+next.name)
 }
 function select(n,id,d){
  const old=previous.get(n.path.key)
  const focus=n.path.lookup.get(id)
  const stop=focus||old?.stop||n.path.lookup.get('knncl')||n.path.stops[0]
  line(n);choose(stop,d||old?.dir||1)
 }
 function open(id,d,key){
  const v=view()
  select(net.resolve(key||v?.path.key||path?.key)||net,id||v?.stop.id,d||v?.dir)
  show('rapidMap')
  list[selected.index].scrollIntoView?.({block:'nearest',inline:'nearest'})
 }
 $('visitRapid').hidden=$('rideT').hidden=$('toRapid').hidden=false
 $('rideT').onclick=$('visitRapid').onclick=$('toRapid').onclick=()=>open()
 for(const n of net.all){
  const tab=$(tabs[n.path.key])
  tab.hidden=false
  tab.onclick=()=>select(n,selected?.id)
 }
 $('rPlus').onclick=()=>choose(selected,1)
 $('rMinus').onclick=()=>choose(selected,-1)
 $('rGreen').onclick=()=>green()
 $('railChange').onclick=fromGreen
 for(const [id,cam]of [['rRide','cab'],['rPlatform','platform'],['rWalk','street'],['rGame','drive']]){
  $(id).onclick=()=>launch(path.key,selected.id,dir,cam)
 }
 for(const button of document.querySelectorAll('[data-rail]')){
  button.onclick=e=>{
   if(e.detail)button.blur()
   command(button.dataset.rail)
  }
 }
 function result(v){
  if(lastResult===v.game)return
  lastResult=v.game
  const {score,received,stops,rideTime}=v.game.state
  const key=playKey+(v.path.key==='red'?'':'.'+v.path.key)+'.'+v.origin.id+'.'+v.dir
  label('sLineName',v.path.name+' operator')
  let best=0
  try{
   best=Number(localStorage.getItem(key))||0
   if(score>best)localStorage.setItem(key,score)
  }catch{}
  label('sTotal',score+' / '+stops*1000+' points')
  label('sRecord',(score>best?'Personal best':'Best on this run   '+best)+'    ·    '+seconds(rideTime)+' driving')
  const table=$('sBreakdown')
  table.replaceChildren()
  for(const r of received){
   const line=document.createElement('div')
   for(const text of [r.name,r.offset.toFixed(2)+' m off',r.points+' pts']){
    const cell=document.createElement('span');cell.textContent=text;line.append(cell)
   }
   line.title='Position '+r.precision+'   Comfort '+r.safe+'   Time '+r.pace+(r.penalty?'   Retry −'+r.penalty:'')
   table.append(line)
  }
  show('shiftResult')
 }
 // The cab has live station and speed instruments at the bottom. Give the
 // floating controls their own space while that camera is selected. The
 // Green Line also borrows the operator panel, without a rapid camera.
 function place(panel,v){
  if(panel.dataset.route!==v.path.key)panel.dataset.route=v.path.key
  const camera=v.cam||''
  if(panel.dataset.camera!==camera)panel.dataset.camera=camera
 }
 function operator(v){
  if(planner.active)planner.clear()
  const game=v.game,{state}=game
  const panel=$('shiftPanel')
  place(panel,v)
  const [key,hint]=cue(game),{limit,distance:gap,advice}=game.limits()
  const {speed,phase,leg,score,stops}=state
  const stopped=phase==='boarding'||phase==='dispatch'||phase==='complete'
  label('sLeg',v.path.name.replace(' Line','')+'   /   Stop '+(leg+1)+' of '+stops)
  label('sScore',score+' pts')
  label('sTitle',game.dest().name)
  label('sGap',distance(gap))
  label('sLimit',round(limit*mph))
  label('sSpeed',round(speed*mph))
  $('sSpeed').classList.toggle('sOver',speed>limit+.357)
  const target=gap<58&&phase==='driving',bar=$('sPlot')
  bar.classList.toggle('approach',target)
  const targetMark=target?85:100*advice/24
  const carMark=target?85-1.36*gap:100*speed/24
  bar.style.setProperty('--target',targetMark.toFixed(2)+'%')
  bar.style.setProperty('--speed',min(100,max(0,carMark)).toFixed(2)+'%')
  bar.title=target?'Stop within '+tolerance+' m of the marker':'Gold marker shows suggested speed'
  bar.hidden=stopped
  label('sKey',key);$('sKey').hidden=!key
  label('sHint',hint)
  if(phase==='complete')result(v)
 }
 function step(){
  const v=view()
  if(!v)return
  const {path}=v,{clock}=net.resolve(path.key)
  if(v.game)return operator(v)
  const hud=$('rapidBar')
  place(hud,v)
  const {train:t,cam,dir,stop}=v,p=cam==='platform',at=t?.at
  const c=p?clock.arrival(stop,dir):null
  const station=p?stop:at||t.next
  const head=p?c.eta?'In '+seconds(ceil(c.eta)):'Boarding':t.finished?'Last stop':at?'Boarding':'Next   '+seconds(ceil(t.eta))
  const detail=p?'Platform':viewNames[cam]+(cam==='window'||cam==='seat'?(v.window<0?' L':' R'):'')
  const end=path.end(dir)
  // The headsign shows the train's full destination. The player can
  // ride the Ashmont train as far as JFK/UMass on this map.
  const endpoint=cam==='cab'&&path.destination(dir)!==end?'Ride to '+end:end
  label('rService',path.name.replace(' Line','')+'   •   '+endpoint+'   /   '+detail)
  label('rStop',station.name+'   ·   '+head)
  label('rNote',boardGuide(v,t))
  label('rBoard',p?'Ride train':at?'Platform':'Get off next')
  $('rBoard').title=p?'Ride the next train (Enter)':'Return to the platform (E)'
  $('rNext').hidden=p||t.finished
  $('rEye').hidden=p&&!path.stops[stop.index-dir]
  label('rEye',p?'Other side':'View')
  $('rEye').title=p?'Other direction (C)':'Change view (C)'
  $('rFlip').hidden=cam==='follow'||cam==='cab'
  label('rFlip',cam==='window'||cam==='seat'?'Swap side':'Turn')
  $('rFlip').title='Look the other way (X)'
  $('rOutside').hidden=!p
  const alt=p&&net.change(stop.id,path.key),change=$('rTransfer')
  change.hidden=!alt
  if(alt){
   label('rTransfer',alt.name);change.dataset.route=alt.key
   change.title='Change to the '+alt.name+' at '+stop.name
  }
 }
 return {step,open,planner,operator}
}
