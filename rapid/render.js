import {commuterKit} from '../crowd/prints.js'
import {commuter} from '../crowd/jerseys.js'
import * as T from 'three'
import {batch} from '../architectural.js'
import {random,clamp} from '../roads.js'
import {lining} from '../transit/lining.js'
import {crowd} from '../crowd/render.js'
import {dresser} from '../pedestrians.js'
import {staticGeometry,releaseCanvas} from '../staticBuffers.js'
import {trackBed} from './wayside.js'
import {stationHall} from './halls/index.js'
import {createStock,doorCenters} from './cars/index.js'
import {createFleet} from './fleet/index.js'
import {platformHall} from './platforms/index.js'
import {outdoorPassengers} from './outdoor.js'
import {consist} from './service.js'
import {tunnelHalf,localRide} from './red.js'

const {abs,floor,ceil,hypot,sin,min,max}=Math
export function inventory(path){
 const parts=[]
 for(const [from,to] of path.tunnels){
  let start=from
  function fill(end){
   const n=ceil((end-start)/165)
   for(let i=0;i<n;i++)parts.push({a:start+(end-start)*(i/n),b:start+(end-start)*((i+1)/n)})
   start=end
  }
  for(const stop of path.stops){
   if(stop.outdoor||stop.d<from||stop.d>to)continue
   fill(stop.from??stop.d-tunnelHalf)
   const end=stop.to??stop.d+tunnelHalf
   parts.push({a:start,b:end,stop})
   start=end
  }
  fill(to)
 }
 return parts
}
function release(group,shared){
 const materials=new Set(),textures=new Set()
 group.removeFromParent()
 group.traverse(m=>{
  if(!m.isMesh)return
  m.geometry.dispose()
  if(!shared.includes(m.material))materials.add(m.material)
 })
 for(const material of materials){
  const map=material.map
  if(map&&!textures.has(map)){
   if(map.isCanvasTexture)releaseCanvas(map.image)
   map.dispose();textures.add(map)
  }
  material.dispose()
 }
}
function traveler(p){
 const rng=random(p.seed||floor(p.x*471-p.z*906.1))
 return commuter({...dresser(rng),...p,base:p.y,alpha:1,phase:6.28*rng(),pause:1,phone:rng()<.48,motion:0,range:0,react:0,look:0})
}
// Small streams of boarding and alighting passengers on the open side.
// Assign a separate door to each passenger so the flows don't pile up.
function boarding(path,people,t,pool,subject){
 if(!t.at||t.opening<.38||!t.cars)return
 const time=t.exchange??t.t
 const centers=path.layout?.doorCenters??doorCenters
 const n=centers.length
 for(let i=0;i<n*6;i++){
  const slot=i%n,seat=floor(i/n),gettingOn=i%2===1
  if(t.doorMask&&!t.doorMask[seat])continue
  const start=gettingOn?2.294:1.405
  const q=clamp((time-start-.097*(i%5))/1.963,0,1)
  const u=gettingOn?1-q:q
  if((q===1&&gettingOn)||(!q&&!gettingOn))continue
  const side=t.side||((i*7)%5>1?-1:1)
  const x=centers[slot]+.59*max(0,u-.658)*(slot<n/2?-1:1)
  const z=side*(.925+u*2.312)
  const car=t.cars[seat]
  if(!car)continue
  const a=localRide(car,x,path.layout?.platformHeight??(t.at.kind==='bridge'?1.247:1.197),z)
  if(hypot(a.x-subject.x,a.z-subject.z,a.y-subject.altitude)<.67)continue
  const p=pool[i+(t.dir>0?24:0)]
  p.x=a.x;p.z=a.z;p.base=a.y
  p.alpha=clamp(min((u-.161)*5.2,(t.opening-.38)*3.7,gettingOn?1:(6-time)*1.6),0,1)
  if(!p.alpha)continue
  p.pause=q<=0||q>=1?1:0;p.motion=p.pause?0:1.37
  p.phase=11.97*q+(i%5)
  p.range=hypot(p.x-subject.x,p.z-subject.z)
  p.yaw=-car.heading+(side*(gettingOn?-1:1)<0?Math.PI:0)
  people.push(p)
 }
}
// Select a street observer's nearest visible section, even when the
// open stretch has no station (e.g. the South End and the bridge).
// Sampling once avoids thousands of guide projections per frame.
function streetIndex(path){
 const spans=[]
 const knots=[0,...path.tunnels.flat().filter(d=>d>0&&d<path.length),path.length]
 for(let i=1;i<knots.length;i++){
  const a=knots[i-1],b=knots[i]
  if(!path.outdoor((a+b)/2))continue
  const count=ceil((b-a)/53)
  let first=path.sample(a)
  for(let j=1;j<=count;j++){
   const d=a+(b-a)*j/count,p=path.sample(d)
   const dx=p.x-first.x,dz=p.z-first.z
   spans.push({x:first.x,z:first.z,dx,dz,den:max(.01,dx*dx+dz*dz),d,span:(b-a)/count})
   first=p
  }
 }
 return observer=>{
  let best=1804**2,center
  if(!observer)return
  for(const u of spans){
   const x=observer.x-u.x,z=observer.z-u.z
   if(abs(x)>1860||abs(z)>1860)continue
   const k=clamp((x*u.dx+z*u.dz)/u.den,0,1)
   const r=(x-k*u.dx)**2+(z-k*u.dz)**2
   if(r<best){best=r;center=u.d-u.span*(1-k)}
  }
  return center
 }
}
export function streamRail(surface,g,mat,path,clock,network=g.rapid){
 const metro=new T.Scene(),track=new T.Group(),fixtures=new Map(),parts=inventory(path)
 metro.name=path.name+' underground'
 metro.background=new T.Color(0x06090f);metro.fog=new T.Fog(0x090d11,76,239)
 const key=new T.DirectionalLight(0xf3f4fb,1.43),sky=new T.HemisphereLight(0xfff9e9,0xb6a38d,1.635)
 key.position.set(.28,.946,-.404)
 metro.add(key,sky)
 const light={position:{value:new T.Vector3()},direction:{value:new T.Vector3()}}
 const shared=[],boardingPool=[]
 let fleet,paintPeople
 const board=(...args)=>boarding(path,...args)
 const outdoors=outdoorPassengers(surface,g,path,traveler,board,network)
 const street=streetIndex(path)
 const hallFor=path.layout?platformHall:stationHall
 function build(part){
  const ix=part.stop?1:0
  const paint=shared[ix]??=lining(!!part.stop,light)
  const B=batch(T,paint),group=new T.Group()
  trackBed(B,path,part.a,part.b,!part.stop,!!part.stop)
  const details=part.stop?hallFor(B,path,part.stop,group):{}
  const mesh=B.mesh(path.name+' · '+(part.stop?.name||'running tunnel'))
  mesh.castShadow=mesh.receiveShadow=false
  group.add(mesh)
  group.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh)staticGeometry(m.geometry)})
  track.add(group)
  return {group,step:details.step,people:details.people?.map(traveler)||[]}
 }
 function populate(v,view,dt,served){
  const {d}=v,people=[]
  let hall=0
  for(const part of parts){
   const delta=max(0,part.a-d,d-part.b)
   let record=fixtures.get(part)
   if(delta>254){
    if(record)record.group.visible=false
    if(record&&(delta>422||fixtures.size>8)){release(record.group,shared);fixtures.delete(part)}
    continue
   }
   if(!record){record=build(part);fixtures.set(part,record)}
   record.group.visible=true
   if(!part.stop)continue
   hall=max(hall,clamp((43-delta)/42,0,1))
   if(record.step)record.step(network.arrival(part.stop,1),network.arrival(part.stop,-1),dt)
   if(delta>131)continue
   for(const p of record.people){
    p.range=hypot(p.x-view.x,p.z-view.z)
    if(p.range>128||p.range<.69)continue
    p.alpha=clamp(min((129-p.range)/26,(p.range-.69)/.337),0,1)
    p.look=.423*sin(clock.time*.74+p.phase)
    people.push(p)
   }
  }
  sky.intensity=.484+hall*1.32;key.intensity=.441+hall*1.135
  if(!paintPeople)paintPeople=crowd(track,152,{name:path.name+' platforms',kit:commuterKit,local:true})
  if(!boardingPool.length)for(let i=0;i<48;i++)boardingPool.push(traveler({seed:28681+i*157}))
  for(const t of served)if(!t.at?.outdoor)board(people,t,boardingPool,view)
  paintPeople(people,g,clock.time)
  const main=served.find(t=>t.dir===v.dir)
  if(main){
   const nose=main.d+main.dir*(3*path.spacing-.486),front=path.track(nose,v.dir,0,1.89),look=path.track(nose+v.dir*11,v.dir,0,1.24)
   light.position.value.set(front.x,front.y,front.z)
   light.direction.value.set(look.x-front.x,look.y-front.y,look.z-front.z).normalize()
  }else light.position.value.set(0,-245,0)
 }
 function clean(){
  if(!track.parent)return
  track.removeFromParent()
  for(const {group} of fixtures.values())release(group,shared)
  fixtures.clear()
 }
 function step(view,dt,observer){
  const v=view?.rapid?.path===path?view.rapid:null
  network.trains=null
  const d=v?v.d:view?.rapid?.indoor?null:street(observer)
  if(d==null){if(fleet)fleet.root.visible=false;outdoors(null);clean();return}
  const room=v?.indoor?metro:surface
  const trains=[]
  for(const dir of [1,-1]){
   const train=v?.cam&&v.cam!=='platform'&&v.dir===dir?v.train:clock.nearest(d,dir)
   if(!train||abs(train.d-d)>(v?.indoor?364:1775))continue
   if(!v&&!path.outdoor(train.d)&&!path.outdoor(train.d-3*path.spacing)&&!path.outdoor(train.d+3*path.spacing))continue
   const t=train.cars?train:consist(path,train)
   if(!v){
    for(let i=0;i<t.cars.length;i++)if(!path.outdoor(t.d+dir*(2.5-i)*path.spacing))t.cars[i]=null
   }
   trains.push(t)
  }
  network.trains=trains
  const seat=v&&v.cam!=='platform'?{id:v.train.id,cam:v.cam,window:v.window,index:v.car}:
   v?{id:v.train?.id,cam:'platform',x:view.x,z:view.z}:null
  if(trains.length){
   if(!fleet)fleet=path.layout?createFleet(mat,path):createStock(mat)
   if(fleet.root.parent!==room)room.add(fleet.root)
   fleet.step(trains,seat,dt,!!v?.indoor)
  }else if(fleet)fleet.root.visible=false
  outdoors(v?view:observer,trains,clock.time)
  if(v?.tunnel){
   if(track.parent!==room)room.add(track)
   populate(v,view,dt,trains)
  }else clean()
 }
 return {step,metro,get active(){return fixtures.size}}
}
