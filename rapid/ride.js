import {jfkFollow} from './jfk/profile.js'
import {clamp} from '../roads.js'
import {angle} from '../sim.js'
import {localRide,platformHeight} from './red.js'
import {stockView} from './cars/layout.js'
import {shift} from './shift.js'
import {consist,stopMark} from './service.js'

const {sin,cos,abs,atan2,hypot,min,max,PI}=Math
export const views=['cab','aisle','seat','window','follow']
export const viewNames={cab:'Cab',aisle:'Aisle',seat:'Seat',window:'Window',follow:'Follow'}
export function readTrip(hash){
 const m=/^#(red|orange|blue)(?:=([a-z]+)(\/(?:north|east))?(?:\/(ride|cab|follow|seat|window|aisle|drive|car|street)(-left|-right)?)?)?$/.exec(hash)
 if(!m)return
 const [,line,id,north,cam,w]=m
 if(north==='/east'&&line!=='blue')return
 if(w&&!['window','seat'].includes(cam))return
 return [line,id||({red:'chmnl',orange:'astao',blue:'aport'})[line],north?-1:1,cam==='ride'?'cab':cam||'platform',w==='-left'?-1:w?1:0]
}
export function tripLink(v){
 const id=v.game?v.origin.id:v.stop.id
 return v.path.key+'='+id+(v.dir<0?v.path.key==='blue'?'/east':'/north':'')+
  (v.game?'/drive':v.cam==='platform'?'':'/'+v.cam+(['window','seat'].includes(v.cam)?v.window<0?'-left':'-right':''))
}

export function newView(path,clock,stop,dir=1,cam='platform',window=0){
 const index=stop.index
 if(!path.stops[index+dir])dir=-dir
 const game=cam==='drive'?shift(clock,path,stop,dir):null
 if(game)cam='cab'
 const v={path,clock,dir,stop,origin:stop,game,cam,window:window||stop.side(dir)||1,car:2,
  foot:path.layout?.blue?25.15:36.8,edge:2.64,aisle:path.layout?.stockView('aisle').x??-5.77,
  along:cam==='platform'?-1:1,offset:0,bob:0,d:stopMark(stop,dir)}
 clock.focus(stop,dir,cam==='platform'&&path.stops[index-dir]?-.64:1.517)
 return {x:0,z:0,altitude:0,yaw:0,pitch:0,fov:70,rapid:v}
}

export function viewControl(v,key){
 if(key==='KeyX'&&(v.cam==='window'||v.cam==='seat')){v.window*=-1;return true}
 if(key==='KeyX'&&v.cam==='aisle'){v.along*=-1;return true}
 if(key==='KeyX'&&v.cam==='platform'){v.along*=-1;return true}
 if(key==='KeyC'&&v.cam!=='platform'){
  v.cam=views[(views.indexOf(v.cam)+1)%views.length];v.along=1
  return true
 }
 if((key==='BracketLeft'||key==='BracketRight')&&!['cab','follow','platform'].includes(v.cam)){
  v.car=(v.car+(key==='BracketLeft'?5:1))%6
  return true
 }
 if(key==='KeyJ'&&!v.game&&v.cam!=='platform'&&v.train&&!v.train.finished){
  v.clock.skip(v.train)
  return true
 }
 return false
}
const input=(keys,k,a)=>+(keys.has(k)||keys.has(a))
function position({path,dir,stop},along,offset,h=1.596){
 const side=stop.side(dir)||1
 return path.track(stopMark(stop,dir)+dir*along,dir,offset*side,(path.layout?.platformHeight??platformHeight)+h)
}

function platform(view,keys,dt){
 const v=view.rapid
 const rate=keys.has('ShiftLeft')||keys.has('ShiftRight')?4.61:2.316
 const fore=input(keys,'KeyW','ArrowUp')-input(keys,'KeyS','ArrowDown')
 const side=input(keys,'KeyD','ArrowRight')-input(keys,'KeyA','ArrowLeft')
 const facing=v.along,face=v.stop.side(v.dir)||1
 const before=v.foot
 const mark=stopMark(v.stop,v.dir)
 const [start,end]=v.stop.range?.(v.dir)??[]
 const first=start==null?(v.stop.kind==='bridge'?56.1:62.24):mark-start-1.82
 const last=end==null?first:end-mark-1.82
 v.foot=clamp(v.foot+rate*dt*fore*facing,v.dir>0?-first:-last,v.dir>0?last:first)
 v.edge=clamp(v.edge+side*dt*rate*face*facing,1.94,v.stop.kind==='bridge'?2.935:3.438)
 v.bob+=abs(before-v.foot)*4.5
 const p=position(v,v.foot,v.edge),q=position(v,v.foot+facing*7.63,-.84)
 Object.assign(view,{x:p.x,z:p.z,altitude:p.y+sin(v.bob)*(fore?.02:0),yaw:atan2(p.x-q.x,p.z-q.z),pitch:-.112,fov:74})
 v.d=mark+v.dir*v.foot
}
function follow(view){
 const v=view.rapid,{path,train:t,dir}=v
 const d=t.d-dir*(path.spacing*3+11.155)
 // Stay inside the loading gauge under the street. Let the camera
 // rise on the open bridge when both it and the tail clear the roof.
 const margin=min(...path.tunnels.map(([a,b])=>max(a-d,d-b)))
 const u=clamp((margin-29)/59,0,1)
 const h=3.781+u*u*(3-2*u)*((path.follow?.(d)??(d>14140?jfkFollow(d):6.85))-3.781)
 const a=path.track(d,dir,0,h),b=path.track(d+dir*17.581,dir,0,2.02)
 Object.assign(view,{x:a.x,z:a.z,altitude:a.y,yaw:atan2(a.x-b.x,a.z-b.z),pitch:atan2(b.y-a.y,hypot(b.x-a.x,b.z-a.z)),fov:65})
 v.d=d
}
function cabin(view,keys,dt){
 const v=view.rapid,t=v.train
 const i=v.cam==='cab'?0:v.car
 const car=t.cars[i]
 const eye=(v.path.layout?.stockView||stockView)(v.cam,v.window)
 if(v.cam==='aisle'){
  if(!v.game){
   const f=input(keys,'KeyW','ArrowUp')-input(keys,'KeyS','ArrowDown')
   const r=input(keys,'KeyD','ArrowRight')-input(keys,'KeyA','ArrowLeft')
   const limit=v.path.layout?.aisle??8.21
   v.aisle=clamp(v.aisle+dt*f*1.684*v.along,-limit,limit)
   v.offset=clamp(v.offset+dt*r*.642*v.along,-.246,.246)
  }
  eye.x=v.aisle;eye.z=v.offset;eye.yaw=v.along<0?PI:0
 }
 const pos=localRide(car,eye.x,eye.y,eye.z)
 const sway=clamp(t.speed/17,0,1)
 Object.assign(view,{x:pos.x,z:pos.z,altitude:pos.y+.006*sin(t.d*.975)*sway,
  yaw:angle(-PI*.5-car.heading-eye.yaw),pitch:eye.pitch+car.pitch*cos(eye.yaw),fov:eye.fov})
 v.d=t.d+(v.path.spacing*(2.5-i)+eye.x)*t.dir
}
export function pose(view,keys,dt){
 const v=view.rapid,{path,clock,dir,game}=v
 if(v.cam==='platform'){
  v.train=clock.nearest(stopMark(v.stop,dir),dir)
  platform(view,keys,dt)
 }else{
  if(game)game.step(keys,dt)
  const train=v.train=consist(path,game?game.frame():clock.fixed(dir))
  v.stop=train.previous
  if(!game&&train.finished)train.opening=1
  if(v.cam==='follow')follow(view)
  else cabin(view,keys,dt)
 }
 const d=v.d
 // The draw distances from two mouths can overlap in a short open cut.
 let tunnel,depth=-Infinity
 for(const span of path.tunnels){
  const inside=min(d-span[0],span[1]-d)
  if(inside> -272&&inside>depth){depth=inside;tunnel=span}
 }
 v.tunnel=tunnel;v.depth=depth
 v.indoor=depth>31
 v.deep=depth>274
}
