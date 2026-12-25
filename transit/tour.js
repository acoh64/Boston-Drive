import {kenmoreParking} from '../traffic/kenmore.js'
import {alongLine} from '../streets/green/landmarks.js'
import {insideView,operatorView,cabAngle,operatorOffset,unit,mid,nose,passengerUnit} from './formation.js'
import {stationList} from './central.js'
import {greenShift} from './operator.js'
const {abs,atan2,hypot}=Math
const $=id=>document.getElementById(id)

const angles=['ride','follow','inside','window']
export function readRailLink(hash){
 const m=/^#green(?:=([a-z]+))?(?:\/([bcdeBCDE]))?(\/in)?(?:\/(ride|follow|inside|window|drive)(?:-(left|right))?)?$/.exec(hash)
 if(!m||m[5]&&m[4]!=='window')return
 return [m[1]||'amory',m[3]?-1:1,!!m[4],m[2]?.toUpperCase(),
  m[4]==='drive'?'drive':Math.max(0,angles.indexOf(m[4])),m[5]==='left'?-1:m[5]==='right'?1:0]
}
export function railLink(v){
 if(v.game)return 'green='+v.id+'/'+v.route.line.toLowerCase()+(v.dir<0?'/in':'')+'/drive'
 const stop=(v.lastStop||v.id)+'/'+v.route.line.toLowerCase()+((v.lastDir||v.dir)<0?'/in':'')
 const camera=v.ride?'/'+angles[v.angle]+(v.angle===3?(v.window<0?'-left':'-right'):''):''
 return 'green='+stop+camera
}

export function platformView(rail,id,dir=1,line){
 const p=rail.focus(id,dir,line)
 if(!p)return
 const {d,route:r}=p
 const island=r.metro?r.island(id,dir):r.north&&id!=='spmnl'
 const track=r.offset(d,dir),s=Math.sign(track)
 const length=r.metro?30.351:id==='lech'?30.7:island?24.6:25.942
 const along=d+length*dir
 const eye=r.sample(along,track+s*(island?-2.451:2.577))
 const target=r.sample(d+dir*13.67,track)
 const yaw=atan2(eye.x-target.x,eye.z-target.z)
 const height=d=>r.metro?r.level(d,dir):r.y(d)
 const altitude=height(along)+2.071
 const pitch=atan2(height(d)+1.454-altitude,hypot(eye.x-target.x,eye.z-target.z))
 const tunnel=r.metro?{path:r,d:along,dir}:null
 return {x:eye.x,z:eye.z,altitude,yaw,pitch,fov:69,rail:{...p,dir,ride:false,angle:0,tunnel}}
}

export function railParking(g,view){
 const {route:r,d,dir,id}=view.rail
 if(id==='kencl')return kenmoreParking(g)
 const p=r.sample(d,dir*(r.median?11.143:14))
 const road=id==='spmnl'?'Charles River Dam Road':({B:'Commonwealth Avenue',E:'Huntington Avenue',C:'Beacon Street'})[r.key]
 const main=s=>s.road.n&&s.len>7&&!s.tube&&!s.bridge&&!s.road.u&&!s.road.b&&
  (!road||s.road.n===road)&&s.road.t!=='service'&&g.inBounds(s.a.x,s.a.z)&&g.inBounds(s.b.x,s.b.z)
 return g.nearest(p.x,p.z,main,true)||g.nearest(p.x,p.z,s=>s.road.n&&!s.tube,true)
}

// Camera, articulated car ends and station clock all use the same
// continuous distance. There is no snap or clock change at the portals.
export function rideFrame(v,t){
 const {path, distance:d, direction:dir}=t
 const chase=v.rail.angle===1
 const interior=v.rail.angle>=2
 const cab=v.rail.angle===cabAngle
 const a=d+(cab?operatorOffset:interior?passengerUnit(t)*unit-(mid+nose)*.5:chase?-35.63:23.319)*dir
 const section=path.section(a,dir),r=section.route
 if(!path.extension&&a<1100||r===path.south&&section.d>r.length-28)return false
 const underground=a>-188&&a<path.length+188
 v.rail.tunnel=underground?{path,d:a,dir}:null
 if(interior){
  if(cab)operatorView(v,t)
  else insideView(v,t,v.rail.window||1)
  return true
 }
 const low=underground||r.bridge(section.d,8)||r.north&&section.d<19
 const h=chase?(low?4.159:6.738):2.26
 const b=a+(chase?21.454:10.62)*dir
 const p=path.centre(a,dir,5.4),q=path.centre(b,dir,5.4)
 const altitude=path.level(a,dir)+h
 const yaw=atan2(p.x-q.x,p.z-q.z)
 const pitch=atan2(path.level(b,dir)+(chase?1.297:1.47)-altitude,hypot(q.x-p.x,q.z-p.z))
 Object.assign(v,{x:p.x,z:p.z,altitude,yaw,pitch,fov:chase?64:73})
 return true
}

// Identify the next station even when it is on the other side of a portal.
export function nextPlatform(t){
 const {path,direction,route,dir,d}=t
 let v=route.service.visits.find(a=>a.dir===dir&&(a.d-d)*dir>0)
 if(v)return v
 if(route===path){
  const next=direction>0?path.south:path.extension
  return next?.service.visits.find(a=>a.dir===1)
 }
 if(dir<0)return path.service.visits.find(a=>a.dir===direction)
 if(route.north&&t.stop)return route.service.visits.find(a=>a.dir===-1&&a.id!==t.stop)
}

export function jumpTime(t){
 const next=nextPlatform(t)
 if(!next)return 0
 const remaining=next.time-t.schedule
 return remaining>8?remaining-6.75:Math.max(0,remaining+.65)
}

export function greenTour(g,show,getView,visit,leave,reset,sight,street,keys,toast){
 const rail=g.rail
 if(!rail)return
 const tabs=Array.from($('railTabs').children)
 const hint='Pick a platform and choose <b>Drive train</b> to operate a trolley. Press <kbd>Enter</kbd> to ride or <kbd>C</kbd> to switch sides.'
 function select(page){
  for(const button of tabs){
   const id=button.getAttribute('aria-controls')
   $(id).hidden=id!==page
   button.setAttribute('aria-pressed',String(id===page))
  }
  if(page==='railStreets')$('railHint').textContent='Choose a street view. Drag to look around and switch to night for the marquees.'
  else if(page==='subwayGrid')$('railHint').textContent='Choose a branch at any stop. Select Drive train to operate, C to switch sides or Enter to ride.'
  else $('railHint').innerHTML=hint
 }
 for(const button of tabs)button.onclick=()=>select(button.getAttribute('aria-controls'))
 const open=()=>{
  select(getView()?.greenShot?'railStreets':getView()?.rail?.tunnel?'subwayGrid':'stationGrid')
  show('stations')
 }
 // Pointer clicks should not leave a hidden or previously clicked button
 // receiving Enter. Preserve native keyboard focus for tab navigation.
 for(const id of ['railBar','stations']){
  $(id).addEventListener('click',e=>{
   if(e.detail&&document.activeElement?.tagName==='BUTTON')document.activeElement.blur()
  })
 }
 $('railMenu').onclick=open
 $('railReturn').onclick=leave
 $('railReturn').textContent='Car'
 $('railStreet').onclick=street
 const drive=document.createElement('button')
 drive.id='railDrive'
 drive.textContent='Drive train'
 drive.title='Operate this branch for up to three stops'
 drive.onclick=()=>startShift(getView().rail)
 $('railBoard').after(drive)
 const sections=[
  ['B','Commonwealth Avenue','B'],
  ['C','Beacon Street','C'],
  ['D','Fenway & Longwood','D'],
  ['E','Huntington Avenue','E'],
  ['D · E','Charles River','shared'],
  ['D','Union Square','U'],
  ['E','Medford / Tufts','M']
 ]
 const make=(tag,text,parent)=>{
  const el=document.createElement(tag)
  el.textContent=text;parent.append(el)
  return el
 }
 for(const [key,label,group] of sections){
  const branch=make('section','',$('stationGrid')),title=make('h2','',branch)
  make('b',key,title);make('span',label,title)
  const ids=group==='shared'?['spmnl','lech']:rail.routes.find(r=>r.key===group).stops.map(a=>a[0])
  for(const id of ids){
   const item=rail.locations.get(id)
   const b=make('button',item.name,branch)
   b.onclick=()=>visit(id,item.route.north&&item.route.stops.at(-1)[0]===id?-1:1)
  }
 }
 for(const [id,name] of stationList){
  const area=make('div','',$('subwayGrid'))
  const choice=rail.locations.get(id)
  const primary=make('button',name,area)
  primary.onclick=()=>visit(id)
  for(const r of [...choice.lines].sort((a,b)=>a.line.localeCompare(b.line))){
   const b=make('button',r.line,area)
   const description=name+' · '+r.line+' to '+r.out
   b.setAttribute('aria-label',description)
   b.title=description
   b.onclick=()=>visit(id,1,false,r.line)
  }
 }
 $('railBadge').onclick=()=>{
  const v=getView()?.rail
  if(!v||v.ride||v.lines.length<2)return
  visit(v.id,v.dir,false,v.lines[(v.lines.indexOf(v.route)+1)%v.lines.length].line)
 }
 const place=id=>alongLine.find(row=>row[0]===id)
 for(const [id,name,stop] of alongLine){
  const b=make('button','',$('railStreets'))
  const s=rail.locations.get(stop)
  make('b',s.route.line,b);make('span',name,b);make('small',s.name,b)
  b.onclick=()=>sight(id)
 }
 function startShift(v){
  visit(v.id,v.dir,true,v.route.line,'drive')
 }
 function command(code){
  const v=getView()?.rail
  if(!v?.game)return
  if(code==='retry')return startShift(v)
  if(code==='KeyR'){show();leave();return}
  if(code==='KeyC')return camera()
  if(code==='KeyX')return windowSeat()
  if(code==='KeyE'||code==='Enter'){
   if(v.game.state.phase==='complete')return board()
   const message=v.game.action()
   if(message)toast(message)
  }
 }
 function handle(e){
  const key=e.code
  if(key==='Enter'&&e.target?.tagName==='BUTTON')return false
  if(['KeyW','KeyS','ArrowUp','ArrowDown','Space'].includes(key)){
   keys.add(key)
   return true
  }
  // Do not let a driving key return to the car or J skip a scored stop.
  if(!['KeyE','Enter','KeyR','KeyC','KeyX','KeyJ','KeyH','KeyA','KeyD','ArrowLeft','ArrowRight'].includes(key))return false
  if(!e.repeat)command(key)
  return true
 }
 function board(angle=0,side=0){
  const v=getView()
  if(v?.greenShot){visit(place(v.greenShot)[2]);return}
  if(!v?.rail)return
  const info=v.rail,{id,dir,route,d}=info
  if(info.ride){
   visit(info.lastStop||id,info.lastDir||dir,false,route.line)
   return
  }
  if(angle==='drive'){
   const panel=greenShift(rail,info,keys)
   if(!panel)return
   const {game,number,side}=panel
   game.command=command
   Object.assign(info,{panel,game,number,ride:true,lastStop:id,dir:side,lastDir:side,angle:cabAngle,window:1})
   rail.advance(0,v.x,v.z)
   reset();step()
   return
  }
  let t=rail.trains.find(t=>t.route===route&&t.dir===dir&&abs(t.d-d)<63)
  if(!t){
   rail.focus(id,dir,route.line)
   t=rail.advance(4.16,v.x,v.z).find(t=>t.route===route&&t.dir===dir&&abs(t.d-d)<24)
  }
  if(!t)return
  info.number=t.number;info.ride=true;info.lastStop=id;info.lastDir=dir
  info.angle=Number.isInteger(angle)?angle:0
  info.window=side||(t.island?-1:1)
  reset();step()
 }
 function camera(){
  const v=getView()
  if(v?.greenShot){
   const i=alongLine.indexOf(place(v.greenShot))
   sight(alongLine[(i+1)%alongLine.length][0]);return
  }
  if(!v?.rail)return
  if(!v.rail.ride){visit(v.rail.id,-v.rail.dir,false,v.rail.route.line);return}
  v.rail.angle=(v.rail.angle+1)%4||(v.rail.game?cabAngle:0)
  reset();step()
 }
 function windowSeat(){
  const w=getView()?.rail
  if(!w?.ride||w.angle!==3)return
  w.window*=-1
  reset();step()
 }
 function skip(){
  const view=getView(),v=view?.rail
  if(!v?.ride||v.game)return
  const t=rail.trains.find(t=>t.number===v.number)
  const dt=t&&jumpTime(t)
  if(!dt)return
  rail.advance(dt,view.x,view.z)
  reset();step()
 }
 function step(){
  const view=getView(),v=view?.rail
  if(g.rapid){
   const target=v&&!v.ride&&g.rapid.change?.(v.id,'green'),button=$('railChange')
   button.hidden=!target
   if(target&&target.key!==button.dataset.route){
    button.textContent=target.name;button.dataset.route=target.key
   }
  }
  if(view?.greenShot){
   drive.hidden=true
   const [,name,stop]=place(view.greenShot),station=rail.locations.get(stop)
   $('railStreet').hidden=true
   $('railSide').hidden=true
   $('railNext').hidden=true
   $('railBadge').disabled=true
   $('railBadge').title=''
   $('railBadge').textContent=station.route.line
   $('railName').textContent=name
   $('railBound').textContent=station.name+' station'
   $('railBoard').textContent='Go to train'
   $('railCamera').textContent='Next view'
   $('railBoard').title='Visit the platform (Enter)'
   $('railCamera').title='Next landmark (C)'
   return
  }
  if(!v)return
  const t=v.ride?rail.trains.find(t=>t.number===v.number):null
  if(v.ride&&(!t||!rideFrame(view,t))){
   visit(v.lastStop,v.lastStop==='gover'?1:v.lastDir,false,v.route.line);return
  }
  if(t?.stop){v.lastStop=t.stop;v.lastDir=t.dir}
  if(v.game){
   v.next=v.game.dest()
   g.rapid.drawOperator(v.panel)
   return
  }
  const target=t?t.destination:v.dir>0?v.route.out:v.route.in
  const here=t?.station||v.name
  v.next=t&&nextPlatform(t)
  const next=t&&!t.stop&&v.next
  const text=t?(t.station?here:Math.round(t.speed*2.23694)+' mph  ·  '+(next?rail.locations.get(next.id).name:t.route.label)):here
  const canJump=!!v.next
  const key=text+target+v.ride+v.angle+canJump
  if(key===v.status)return
  v.status=key
  drive.hidden=v.ride
  $('railStreet').hidden=v.ride
  $('railSide').hidden=!v.ride||v.angle!==3
  $('railNext').hidden=!canJump
  $('railBoard').title='Ride or return to platform (Enter)'
  $('railCamera').title='Change view (C)'
  $('railBadge').disabled=!!t||v.lines.length<2
  $('railBadge').title=$('railBadge').disabled?'':'Switch branch'
  $('railBadge').textContent=v.route.line
  $('railName').textContent=text
  $('railBound').textContent='To '+target
  $('railBoard').textContent=v.ride?'Platform':'Ride train'
  $('railCamera').textContent=v.ride?['Follow','Inside','Window seat','Front view'][v.angle]:'Other side'
 }
 $('railSide').onclick=windowSeat
 $('railBoard').onclick=board
 $('railCamera').onclick=camera
 $('railNext').onclick=skip
 return {open,board,camera,step,skip,windowSeat,handle}
}
