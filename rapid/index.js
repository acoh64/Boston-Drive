import {redPath} from './red.js'
import {cutRed,connectBridge} from './wayside.js'
import {railwayClock} from './service.js'
import {streamRail} from './render.js'
import {access} from './access.js'
import {pose,newView,viewControl,viewNames,readTrip} from './ride.js'
import {controls} from './menu.js'

export {tripLink} from './ride.js'

// The city and station boards stay on one timetable per route. The
// active train alone owns the camera, keyboard and underground scene.
export function rapidTransit(g,extra=[]){
 let current
 function line(path){
  const clock=railwayClock(path),gates=access(g,path)
  function arrival(stop,dir){
   const v=current?.rapid,t=v?.train
   if(v?.path===path&&v.game&&v.dir===dir){
    const {state}=v.game
    if(t.at===stop)return {eta:0,t:state.timer,dwell:state.timer+3}
    if(t.next===stop)return {eta:Math.max(1,v.game.row().run.total-state.legTime),dwell:13.48,t:18}
   }
   return clock.arrival(stop,dir)
  }
  return {path,clock,gates,arrival,letter:path.letter||'R',platformPeople:new Map(),trains:null}
 }
 const root=line(redPath),other=extra.map(line),all=[root,...other]
 const resolve=key=>all.find(n=>n.path.key===key||n.letter===key)
 function entrances(p){
  const result=[]
  for(const net of all){
   const door=net.gates.door(p)
   if(door)result.push(door)
  }
  const dist=a=>(p.x-a.x)**2+(p.z-a.z)**2
  return result.sort((a,b)=>dist(a)-dist(b))
 }
 // Six transfer points exist on the playable corridors. A line never
 // gets a station it doesn't serve, even at overlapping downtown gates.
 function change(id,from){
  const provider=all.find(net=>net.path.key!==from&&net.path.lookup.has(id))
  if(provider)return provider.path
  if(from!=='green'&&g.rail?.locations.has(id))return {key:'green',name:'Green Line',mapColor:'#62d199'}
 }
 function load(scene,mat){
  connectBridge(scene,g,mat)
  for(const n of all)n.display=streamRail(scene,g,mat,n.path,n.clock,n)
 }
 function step(view,keys,dt,observer){
  current=view
  for(const n of all)n.clock.advance(dt)
  if(view?.rapid)pose(view,keys,dt)
  for(const n of all)n.display.step(view,dt,observer)
 }
 cutRed(g)
 Object.assign(root,{all,other,resolve,entrances,entrance:p=>entrances(p)[0],step,load,change})
 Object.defineProperty(root,'metro',{get:()=>resolve(current?.rapid?.path.key||'red').display?.metro})
 return root
}

// The controller only changes game modes via the same warp/walk functions
// used by an ordinary driver. Driving and walking always resume at ground level.
export function rapidTour(g,{getView,setView,land,walk,show,reset,green,transfer,toast}){
 if(!g.rapid)return
 const net=g.rapid,state=()=>getView()?.rapid
 for(const n of net.all)n.visit=(...args)=>launch(n.path.key,...args)
 const visit=net.visit
 const ui=controls(net,state,{show,launch,command,green,rail:g.rail,visitRail:transfer,getView,fromGreen:()=>switchLine(getView()?.rail?.id,'green')})
 function launch(key,id,dir=1,cam='platform',window=0){
  const n=net.resolve(key)
  if(!n)return false
  const {path,gates,clock}=n,stop=path.lookup.get(id)
  if(!stop)return false
  if(!path.stops[stop.index+dir])dir=-dir
  const parking=gates.park(stop,dir)
  if(!parking)return false
  const out=cam==='street'||cam==='car'
  if(out){
   land(parking)
   if(cam==='street'){
    const point=gates.outside(stop,dir)
    if(point)walk(point)
    else toast('The sidewalk is blocked. Press E to get out nearby.')
   }
   return true
  }
  // Boarding an open train keeps its doors and departure time in sync.
  const old=state()
  const same=old?.stop===stop&&old.dir===dir&&!old.game&&old.train?.at===stop
  const wait=same&&cam!=='drive'&&(cam==='platform'||old.train.opening>.5)?old.train.t:null
  land(parking)
  const view=newView(path,clock,stop,dir,cam,window)
  if(wait!=null)clock.focus(stop,dir,wait)
  pose(view,new Set(),0);reset();setView(view)
  ui.step()
  return true
 }
 function switchLine(id,from){
  if(!id)return false
  if(ui.planner?.target(id,from))return ui.planner.change(id,from)
  const target=net.change(id,from)
  if(!target)return false
  return target.key==='green'?transfer(id):launch(target.key,id)
 }
 function command(key){
  const v=state()
  if(!v)return getView()?.rail?.game?.command(key)
  const {cam,stop,dir,game,train,path}=v
  const ride=net.resolve(path.key).visit
  if(key==='menu')return ui.open(stop.id,dir,path.key)
  if(key==='KeyR')return ride(stop.id,dir,'car')
  if(key==='retry')return ride(v.origin.id,dir,'drive')
  if(key==='transfer'&&cam==='platform')return switchLine(stop.id,path.key)
  if(game&&(key==='KeyE'||key==='Enter')){
   if(game.state.phase==='complete')return ride(stop.id,dir)
   const message=game.action()
   if(message)toast(message)
   return
  }
  if(cam==='platform'){
   if(key==='Enter')return ride(stop.id,dir,'aisle')
   if(key==='KeyE')return ui.planner?.finish()||ride(stop.id,dir,'street')
   if(key==='drive')return ride(stop.id,dir,'drive')
   if(key==='KeyC'&&path.stops[stop.index-dir])return ride(stop.id,-dir)
  }else if(!game&&(key==='Enter'||key==='KeyE')){
   // Let a rider get off mid-route without going back to the last platform.
   if(!train.at&&train.next)return ride(train.next.id,dir)
   return ride(stop.id,dir)
  }
  if(viewControl(v,key)){
   if(key!=='KeyJ')reset()
   if(key==='KeyC')toast(viewNames[v.cam]+(v.cam==='aisle'?'   ·   Walk with W and S':''))
   if(key.startsWith('Bracket'))toast('Car '+(v.car+1)+' of 6')
   ui.step()
  }
 }
 function begin(hash){
  if(hash==='#play=operator')return visit('knncl',1,'drive')
  const link=readTrip(hash)
  return link?launch(...link):false
 }
 net.enter=gate=>launch(gate.line||'red',gate.id,gate.dir||1)
 net.drawOperator=ui.operator
 net.switchLine=switchLine
 net.open=ui.open
 return {visit,launch,command,begin,...ui}
}
