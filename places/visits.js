import {elevation} from './prints.js'
import {guidebook,selectStops,distanceAway} from './guide.js'

const $=id=>document.getElementById(id)
const icons={
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9h4m6 0h4"/>',
 cart:'<path d="M3 4h2l2 13h12l2-11H6m1 7h12M9 9v4m4-6v6m3-5v5M9 20h.1M18 20h.1"/>',
 phone:'<path d="M6 4 3 6q-1 2 2 7t8 7q3 2 5 1l2-3-5-3-2 2q-4-2-6-6l2-2Z"/><path d="M14 7q3 0 3 3m-3-7q7 0 7 7"/>',
 ball:'<circle cx="12" cy="12" r="10"/><path d="M3 6q9 6 0 12M21 6q-9 6 0 12M4 8l2-2m-1 6h3m-4 4 2 2m14-10-2-2m1 6h-3m4 4-2 2"/>',
 meal:'<path d="M2 11h20c-1 7-4 9-10 9S3 18 2 11Zm6 10h8M7 11l12-9m-8 9 11-7M4 8q2-1 0-3T5 2"/>',
 burger:'<path d="M3 9c0-8 18-8 18 0ZM3 17h18c0 5-3 4-9 4s-9 1-9-4ZM2 13l4-1 5 2 5-2 6 1M9 6h.2M14 5h.2"/>',
 pool:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="9.7" r="2.2"/><circle cx="12" cy="14.6" r="2.6"/>',
 tv:'<rect x="2" y="4" width="20" height="14" rx="3"/><path d="m10 8 5 3-5 3ZM8 21h8"/>',
 song:'<path d="M9 18V6l12-3v12M9 10l12-3"/><ellipse cx="5.85" cy="18" rx="3.15" ry="2.72"/><ellipse cx="17.85" cy="15" rx="3.15" ry="2.72"/>',
 seat:'<path d="M5 10V6c0-3 1-3 7-3s7 0 7 3v4M4 18v3m16-3v3M3 10q-2 0-2 2v4q0 2 3 2h16q3 0 3-2v-4q0-2-2-2h-1q-2 0-2 2v2H6v-2q0-2-2-2Z"/>',
 bag:'<path d="M5 8h14l2 13H3Zm3 1V6c0-5 8-5 8 0v3M9 15l2 2 4-5"/>',
 soda:'<path d="M5 6h14l-2 15H7ZM4 6h16m-7 0 1-4 4-1M7 12h11"/>',
 pizza:'<path d="M4 3a17 17 0 0 1 17 17L3 21Zm-.5 5C11 8 16 13 16 20"/> <circle cx="8" cy="15" r="2"/>',
 look:'<path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 trophy:'<path d="M7 3h10v6q0 6-5 6T7 9ZM7 5H3q0 6 5 6M17 5h4q0 6-5 6M12 15v6m-5 0h10"/>',
 mic:'<rect x="8" y="2" width="8" height="13" rx="4"/><path d="M4 10q0 8 8 8t8-8M12 18v4M8 22h8"/>',
 star:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>'
}
export function svg(id){
 return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(icons[id]||icons.look)+'</svg>'
}
export function venueHUD(){
 const deck=$('roomDeck'),layer=$('tabletop')
 let buttons=[]
 function open(room,go){
  document.body.classList.add('visiting')
  document.body.style.setProperty('--place',room.color||'#ffb548')
  $('toStreet').textContent=(room.leave||'Exit to '+(room.short||room.street))+' ↗'
  buttons=room.menu.slice(0,-1).map((s,i)=>{
   const b=document.createElement('button')
   b.innerHTML=svg(s.icon)+'<span></span><kbd>'+(i+1)+'</kbd>'
   b.querySelector('span').textContent=s.name
   if(room.id==='tennis'&&s.id==='tiebreak')b.classList.add('startTennis')
   b.title=s.name+' ('+(i+1)+')'
   b.onclick=()=>{b.blur();go(s)}
   return {s,b}
  })
  deck.replaceChildren(...buttons.map(({b})=>b));deck.hidden=false
 }
 function update(at,queued,tag){
  for(const {b,s} of buttons){
   b.classList.toggle('closeBy',s===at)
   b.classList.toggle('headed',s===queued)
   b.classList.toggle('hasItem',s.id===tag)
  }
 }
 function leave(){
  document.body.classList.remove('visiting')
  $('toStreet').textContent='Exit to Charles St ↗'
  deck.replaceChildren();deck.hidden=true
 }
 function start(station,done){
  document.body.classList.add('atTable')
  $('stepAway').onclick=done
  const label=$('stepAway').querySelector?.('span')
  if(label)label.textContent=station.kind==='meal'?'Leave table':/tennis|tiebreak|pool|memory|goal|shoot|penalt|match|game|basket|darts/i.test(station.name)?'Leave game':'Back'
  $('stepAway').setAttribute('aria-label','Leave '+station.name)
  $('stepAway').hidden=false;layer.hidden=false
 }
 function reset(){
  document.body.classList.remove('atTable')
  $('stepAway').hidden=true
  layer.replaceChildren();layer.className='';layer.hidden=true
 }
 return {open,leave,update,start,reset,layer}
}
export function directory(list,show,at){
 const book=guidebook(list)
 const history={}
 try{Object.assign(history,JSON.parse(localStorage.getItem('bd.doorways.1')||'{}'))}catch{}
 function start(q){enter(q,q.id==='tennis'?'tiebreak':undefined)}
 function record(plan,rank){
  const key=plan.groupId||plan.id
  if(history[key]>=rank)return
  history[key]=rank
  try{localStorage.setItem('bd.doorways.1',JSON.stringify(history))}catch{}
 }
 const visit=plan=>record(plan,1),stamp=plan=>record(plan,2)
 let enter,guide,trips
 const rows=$('roomList'),search=$('roomSearch'),buttons=[...$('roomCities').querySelectorAll('button')]
 const nearest=$('roomNearest'),fresh=$('roomFresh')
 const options={city:'All',nearest:false,unvisited:false,seen:history}
 const name=q=>q.title||q.name
 let first=null
 function card({q,area,caption,distance}){
  const row=document.createElement('div'),done=history[q.id],full=done===2
  row.className='placeListing'
  row.innerHTML='<button><span><small></small><strong></strong><span></span><em></em></span></button><button><svg><use href="#way"/></svg>Drive</button>'
  const [b,drive]=row.querySelectorAll('button')
  b.prepend(elevation(q.id))
  const meta=b.querySelector('small')
  meta.textContent=area
  if(done){
   const s=document.createElement('b')
   if(full&&q.id==='spice'){
    s.className='been'
    s.textContent='Meal paid'
    s.title='You paid for a dry pot. Visit again to order another.'
   }else if(full&&q.id==='brothers'){
    s.className='been'
    s.textContent='Checked out'
    s.title='You bagged your groceries. Visit again with a fresh basket.'
   }else{
    s.className=full?'finished':'been'
    s.textContent=full?'✓ Complete':'Visited'
   }
   meta.append(s)
  }
  b.querySelector('strong').textContent=q.id==='kong'?'Hong Kong':name(q)
  b.querySelector('span span').textContent=caption
  b.querySelector('em').textContent=(q.address||q.street)+'  ·  '+distanceAway(distance)
  b.querySelector('em').title='Straight-line distance'
  const tennis=q.id==='tennis'
  if(tennis){
   const play=document.createElement('b')
   play.className='serveNow';play.textContent='▶ Play'
   b.querySelector('strong').append(play)
  }
  b.title=(tennis?'Play ':'Enter ')+name(q)+' · '+(q.address||q.street)
  drive.title='Drive to '+name(q)+' · '+area
  drive.setAttribute('aria-label',drive.title)
  b.onclick=()=>start(q)
  drive.onclick=()=>guide(q)
  const route=trips?.items.get(q.id),bus=trips?.byBus?.routes(q.id)[0]
  if(route||bus){
   const actions=document.createElement('div')
   actions.className='placeTravel'
   actions.append(drive)
   if(route){
    const train=document.createElement('button')
    train.innerHTML='<span class="tRoundel">T</span>Transit'
    train.title='Take the T to '+route.name+' via '+route.stop.name
    train.setAttribute('aria-label',train.title)
    train.onclick=()=>trips.plan(q.id)
    actions.append(train)
   }
   if(bus){
    const b=document.createElement('button')
    b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="2" width="16" height="18" rx="4"/><path d="M4 13h16M4 6h16M7 16h2m6 0h2M7 20v3m10-3v3"/></svg>'
    b.append('Bus '+bus.ref)
    b.title='Take the '+bus.ref+' to '+bus.name+' from '+bus.origin.stop.name
    b.setAttribute('aria-label',b.title)
    b.onclick=()=>trips.byBus.take(q.id,bus.ref)
    actions.append(b)
   }
   row.append(actions)
  }
  return row
 }
 function render(){
  options.search=search.value
  const results=selectStops(book,options)
  const n=results.length
  first=results[0]?.q
  for(const b of buttons)b.setAttribute('aria-pressed',b.textContent===options.city)
  nearest.setAttribute('aria-pressed',options.nearest)
  fresh.setAttribute('aria-pressed',options.unvisited)
  const content=[]
  let last=null
  for(const item of results){
   if(!options.nearest&&item.city!==last){
    last=item.city
    const group=document.createElement('h2')
    group.textContent=item.city
    content.push(group)
   }
   content.push(card(item))
  }
  rows.replaceChildren(...content)
  $('roomNone').hidden=n>0
  $('roomList').hidden=!n
  $('roomFound').textContent=n+' place'+(n===1?'':'s')
  rows.scrollTop=0
 }
 function reset(){
  options.city='All';options.nearest=false;options.unvisited=false
  search.value=''
  render()
 }
 for(const b of buttons)b.onclick=()=>{options.city=b.textContent;render()}
 fresh.onclick=()=>{options.unvisited=!options.unvisited;render()}
 nearest.onclick=()=>{options.nearest=!options.nearest;render()}
 $('roomReset').onclick=()=>{reset();search.focus()}
 search.oninput=render
 search.onkeydown=e=>{
  if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='Enter'&&first){
   // The destination may immediately handle Enter (e.g. serving at MIT).
   e.preventDefault();e.stopPropagation()
   if(e.shiftKey)guide(first)
   else start(first)
  }else if(e.key==='ArrowDown'){
   e.preventDefault();rows.querySelector('button')?.focus()
  }else if(e.key==='Escape'&&search.value){
   e.preventDefault();search.value='';render()
  }
 }
 $('venues').onkeydown=e=>{
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey){
   e.preventDefault();search.focus();search.select()
  }
 }
 function open(){
  const count=book.filter(d=>history[d.q.id]).length
  $('roomCount').textContent=count+' / '+book.length+' visited'
  $('visitsBar').style.width=(count/book.length*100)+'%'
  options.start=at()
  reset()
  show('venues')
 }
 $('openPlaces').onclick=$('findRooms').onclick=open
 function wire(go,route,travel){
  enter=go;guide=route;trips=travel
  if(trips)$('roomTravelTip').innerHTML='Pick a place to enter, or go by car, train or bus.'
 }
 return {wire,open,stamp,visit}
}
