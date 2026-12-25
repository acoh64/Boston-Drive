import {counts} from './stats.js'
import {prepareJob,jobAvailable} from './jobs/dispatch.js'
import {jobArt} from './jobs/prints.js'
import {lanternPrint} from './jobs/lantern/print.js'
import {valetPrint} from './jobs/valet/print.js'
import {schoolPrint} from './jobs/school/print.js'
import {redPostcard} from './rapid/postcard.js'
import {playKey} from './rapid/shift.js'
import {prepareVoyage} from './voyage.js'
import {prepareTour} from './pedal.js'
import {prepareDuck} from './duck.js'
import {posters,regatta,lagoon,amphibian} from './posters.js'
import {challenges,sprint} from './challenges.js'

const $=id=>document.getElementById(id)
const shiftPrint=()=>redPostcard().replace('<svg ','<svg class="print" ').replaceAll('rDusk','rShift')
const catalogue=[
 ['red','Beat the Red Line','Harvard → Davis','Weave through traffic and pass both gates. The train stops for just six seconds at Porter.',clockText(sprint)],
 ['park','Beacon Hill Parking','Mount Vernon St','Back down a 10% grade into a 6.4 m gap. Use the handbrake to stop.','Precision'],
 ['move','September 1st','Central → Harvard','Dodge 59 moving trucks on Mass Ave. Flashing lights mean one’s backing out.','2:00'],
 ['slide','Boston Cop Slide','City Hall Plaza','Launch down the steel tube, lean into the bends and time your landing.','Skill'],
 ['cbi','Esplanade Regatta','Community Boating','Steer a Mercury through six pairs of buoys. The sail trims itself. Hold W to hike out for extra speed.','4:45','Sail',()=>regatta(false)],
 ['swan','Swan Boat Tour','Public Garden','Pedal through 14 pairs of flags. Ring the bell at six scenic stops and keep your passengers happy.','3:54','Pedal',lagoon],
 ['mit','Tech Dinghy Cup','MIT Sailing Pavilion','Race the little red dinghy. Tack across the wind to reach the fifth gate, then sprint for home.','5:30','Sail',()=>regatta(true)],
 ['duck','Duck Boat Dash','Museum of Science','Drive into the Charles at North Point. Quack for the crowd and steer through the old lock to the Esplanade.','5:45','Drive',amphibian],
 ['storrow','Storrowed','Storrow Drive','Three tall moving trucks. Three last chances to get off the parkway. Save each roof before it’s too late.','2:35','Rescue',jobArt.storrow],
 ['dig','The Big Dig','O’Neill Tunnel','Find three routes through I-93. Dodge lane closures and catch the right exits. Miss one and lose ten seconds.','4:10','Drive',jobArt.dig],
 ['airport','The Airport Run','Seaport → Logan','Dash through Ted Williams traffic. Catch the ramp for departures, pull over at the right airline and unload before boarding closes.','~5:00','Drive',jobArt.airport],
 ['snow','Snow Emergency','South Boston','Four leads, one open space. Check the curbs, dodge plows and leave your neighbors’ space savers alone.','2:24','Park',jobArt.snow],
 ['coffee','Dunkin’ Run','Back Bay → Fenway','Six iced coffees, six thirsty regulars. Take the corners carefully and deliver every drink at least half full.','5:44','Deliver',jobArt.coffee],
 ['pro','Moving Day Pro','Cambridgeport','Drive a rental truck to four apartments. Pack eight pieces of furniture and get them all to Harvard Street.','8:15','Pack',jobArt.pro],
 ['last','Last Call','North End → Central','Round up four very drunk friends, keep the back seat clean and get everybody to Tasty Burger. Stop for water with X.','15:47','Pick up',jobArt.last],
 ['cake','The Pothole Challenge','North End → Back Bay','Keep a three-tier wedding cake in one piece. Miss the yellow rings or slow to 10 mph before your tires hit.','6:30','Deliver',jobArt.cake],
 ['school','Southie Skid School','South Lot · Seaport','Aim for 30 mph. Brake at the stripe, stop in blue and weave through six gates on packed snow.','2:00','Drive',schoolPrint],
 ['operator','Red Line Operator','Kendall/MIT → Downtown','Take the controls across the Longfellow Bridge. Line up three stops and open the doors on time.','3 stops','Operate',shiftPrint],
 ['valet','North End Valet','Boston’s North End','Three dinner runs. Match each numbered ticket, pull up to the right guest and hand over the keys.','4:00','Valet',valetPrint],
 ['lantern','Midnight Ride','North End → Charlestown','Drive to three lookouts. Stop in the blue bay, raise the spyglass and count the lanterns before midnight.','5:00','Decode',lanternPrint]
]
export function clockText(t,elapsed){
 const s=Math.max(0,elapsed?Math.floor(t):Math.ceil(t))
 return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
}
const format=n=>n.toLocaleString('en-US')
export function arcade(scene,g,nav,audio,place,show,ride,toast=()=>{}){
 const modes=g.desktop?catalogue:catalogue.slice(0,16)
 const missions=challenges(scene,g)
 const cards=$('events'),best={}
 const groups=['The originals','On the water','Road hazards','City jobs','Extra miles']
 const switcher=$('eventTabs'),buttons=[],tabs=[]
 let group=0
 const setGroup=n=>{
  group=(n+tabs.length)%tabs.length
  for(const [i,b] of buttons.entries())b.hidden=group!==Math.floor(i/4)
  for(const [i,b] of tabs.entries()){
   b.setAttribute('aria-pressed',String(i===group))
   const complete=modes.slice(i*4,i*4+4).map(([id])=>!!best[id])
   b.innerHTML=groups[i]+'<small aria-hidden="true">'+complete.map(v=>'<i class="'+(v?'won':'')+'"></i>').join('')+'</small>'
   b.title=complete.filter(Boolean).length+' of '+complete.length+' won'
  }
 }
 for(let i=0;i<Math.ceil(modes.length/4);i++){
  const b=document.createElement('button')
  b.onclick=()=>setGroup(i)
  tabs.push(b);switcher.append(b)
 }
 let extra,mode=null,lead=0,checkpoint=0,guide=null,finished=false,lastTone=0,eventTitle
 for(const [i,[id,title,area,desc,tag,verb,art]] of modes.entries()){
  const b=document.createElement('button')
  b.className='event';b.dataset.mode=id
  buttons.push(b)
  b.innerHTML=`<span class="num" aria-hidden="true">${i%4+1}</span>${(art||posters[i])()}<span class="caption"><span class="hood">${area}</span>
   <strong>${title}</strong><span class="blurb">${desc}</span>
   <span class="launch"><span id="record-${id}">${tag}</span><b>${verb||(id==='slide'?'Ride':'Drive')} <svg><use href="#steer"/></svg></b></span></span>`
  b.onclick=()=>start(id);cards.append(b)
  try{best[id]=Number(localStorage.getItem('boston-best-'+id))||0}catch{}
  record(id)
 }
 setGroup(0)
 function record(id){
  if(best[id]&&$('record-'+id))$('record-'+id).textContent='Best · '+format(best[id])
 }
 function menu(){
  if(g.desktop){
   try{best.operator=Number(localStorage.getItem(playKey+'.knncl.1'))||0}catch{}
   record('operator')
  }
  setGroup(group);show('arcade')
 }
 function flag(active){
  document.body.classList.toggle('competing',active)
  document.body.classList.toggle('parking',active&&mode==='park')
  $('mission').hidden=!active
  $('quitCurrent').hidden=!active||mode==='slide'
  $('freeDrive').textContent=active?'Quit challenge':'Free drive'
  $('recover').title=active?'Restart challenge (R)':'Return to road (R)'
  $('recover').setAttribute('aria-label',$('recover').title)
  $('sharelink').lastChild.textContent=active?'Share this challenge':'Share this starting spot'
  $('openmap').hidden=$('pauseGarage').hidden=active
  $('radar').setAttribute('aria-label',active?'Challenge options':'Open city map')
  $('radar').title=active?'Challenges (B)':'City map (M)'
 }
 function exit(){
  if(mode){
   counts?.outcome(mode)
   if(mode==='slide')ride.close()
   else nav.guide(null)
   extra?.clear();extra=null
   missions.clear();flag(false)
   mode=guide=null;finished=false;lead=0
   $('count').hidden=true
   place(null)
  }
  show()
 }
 function start(id){
  const m=modes.find(m=>m[0]===id)
  if(!m)return
  group=Math.floor(modes.indexOf(m)/4)
  if(mode)counts?.outcome(mode)
  if(id==='operator'){g.operate?.();return}
  if(mode==='slide')ride.close()
  else if(mode&&id==='slide')nav.guide(null)
  extra?.clear();extra=null
  mode=id;eventTitle=m[1];finished=false;lead=3;lastTone=checkpoint=0
  guide=null;flag(true)
  if(id==='slide'){
   lead=0;$('count').hidden=true
   missions.clear()
   ride.open(best.slide,score=>save('slide',score))
   show();return
  }
  if(jobAvailable(id)){
   missions.clear()
   extra=prepareJob(scene,g,id,audio,place,toast)
   place(extra.start)
   extra.begin()
  }else if(id==='duck'||id==='mit'||id==='cbi'||id==='swan'){
   missions.clear()
   extra=(id==='duck'?prepareDuck:id==='swan'?prepareTour:prepareVoyage)(scene,g,id,audio,()=>start(id),toast)
   place(extra.start)
   extra.begin()
  }else place(missions.start(id))
  nav.guide(null)
  show()
  counts?.begin(id)
  update(0)
 }
 function save(id,score){
  if(score<=(best[id]||0))return false
  best[id]=score;record(id)
  try{localStorage.setItem('boston-best-'+id,score)}catch{}
  return true
 }
 function finish(info){
  finished=true
  const win=info.done==='win',top=win&&save(mode,info.score)
  counts?.outcome(mode,win?'win':'loss')
  $('eventName').textContent=eventTitle
  $('verdict').textContent=info.verdict||(win?{red:'Train beaten!',park:'Parked!',move:'Moved in!'}[mode]:'Out of time')
  $('points').textContent=format(info.score)+' pts'+(top?'  ·  New best':'')
  $('recap').textContent=info.summary
  $('again').textContent=win?'Play again':'Try again'
  show('result');audio.cue(info.done)
 }
 function update(dt){
  if(!mode||finished||mode==='slide')return
  const info=extra?extra.info(dt):missions.update(dt)
  if(g.aboard?.s?.cruise)counts?.outcome(mode)
  if((info.target||null)!==guide){guide=info.target||null;nav.guide(guide)}
  if(info.checkpoint!==checkpoint){
   if(!info.done)audio.cue('gate')
   checkpoint=info.checkpoint
  }
  const title=lead>0?eventTitle:info.title
  const detail=lead>0?info.title:info.detail
  if($('objective').textContent!==title)$('objective').textContent=title
  if($('instruction').textContent!==detail)$('instruction').textContent=detail
  const clock=clockText(info.time,mode==='park'||info.elapsed)
  if($('clock').textContent!==clock)$('clock').textContent=clock
  $('clock').classList.toggle('urgent',mode!=='park'&&!info.elapsed&&info.time<15)
  $('meter').style.width=info.progress*100+'%'
  $('rival').hidden=mode!=='red'
  if(mode==='red')$('rival').style.left=info.rival*100+'%'
  if(info.done)finish(info)
 }
 function tick(dt){
  if(!mode)return dt
  if(finished||mode==='slide')return 0
  const paused=Math.min(dt,Math.max(0,lead))
  if(lead>-.62){
   lead-=dt
   const n=Math.ceil(lead)
   if(n!==lastTone){
    lastTone=n;audio.cue(n?'tick':'go')
    $('count').textContent=n||'GO!'
    $('count').hidden=false
   }
   if(lead<=-.62)$('count').hidden=true
  }
  return dt-paused
 }
 $('mission').onclick=$('games').onclick=$('pauseGames').onclick=$('moreGames').onclick=menu
 $('again').onclick=()=>start(mode)
 $('freeDrive').onclick=$('finishDrive').onclick=exit
 return {menu,start,exit,update,tick,
  impact(e){if(extra)extra.impact?.(e);else missions.impact(e)},
  step(dt,controls){if(extra)extra.step?.(dt,controls);else missions.step(dt)},
  action(code){return !finished&&lead<=0&&extra?.action?.(code)},
  get mode(){return mode},get title(){return eventTitle},
  get description(){return modes.find(m=>m[0]===mode)?.[3]||''},get bay(){return g.job?.bay||missions.bay},get finished(){return finished},
  key(code){
   if($('arcade').open&&/^(?:Digit|Numpad)[1234]$/.test(code))start(modes[group*4+Number(code.at(-1))-1]?.[0])
   else if($('arcade').open&&['ArrowRight','ArrowLeft'].includes(code)){
    setGroup(group+(code==='ArrowRight'?1:-1));tabs[group].focus()
   }
   else if($('result').open&&code==='KeyR')start(mode)
   else return false
   return true
  }}
}
