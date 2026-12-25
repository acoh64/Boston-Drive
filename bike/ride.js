import * as T from 'three'
import {createRig} from './rig/index.js'
import {bicycleState, incline, pedal} from './dynamics.js'
import {nightMix} from '../nightState.js'
import {angle} from '../sim.js'
import {clamp} from '../roads.js'
import {pavement, distance} from '../walkSpace.js'

const {abs,cos,sin,max,min,round,exp,hypot}=Math
const $=id=>document.getElementById(id)
const set=(k,v)=>{const o=$(k);if(o.textContent!==v)o.textContent=v}
const miles=n=>(n/1609.344).toFixed(2)+' mi'
const views=['Follow bike','Handlebars','Wide follow']

export function bikeParking(g,s){
 const x=s.x+23*sin(s.yaw),z=s.z+23*cos(s.yaw)
 return g.nearest(x,z,t=>!t.tube&&!t.bridge&&t.road.n&&!t.road.u&&!t.road.b&&
  t.road.t!=='service'&&t.len>7&&hypot(t.a.x-s.x,t.a.z-s.z)>8&&hypot(t.b.x-s.x,t.b.z-s.z)>8,true)
  ||g.nearest(s.x,s.z,null,true)
}
export function pickup(s,free){
 // Check live obstructions as well as the survey. A bus may be pulling
 // away, a courier paused, or the Highlander parked at the curb.
 const c=cos(s.yaw),a=sin(s.yaw)
 for(const f of [0,.9,-.95,1.95,-1.95,2.97,-2.97,4,-4])
  for(const d of [0,.57,-.57,1.22,-1.22,1.97,-1.97]){
   const x=s.x+c*d-a*f,z=s.z-a*d-c*f
   if([0,.59,-.59,1.18].every(k=>free(x-a*k,z-c*k)))return {x,z,yaw:s.yaw}
  }
}

export function bikeRide(scene,g,p,keys,toast,look){
 const docks=g.bikeStations
 if(!docks)return
 let origin=null,parked=null,b=null,rig,view=0,back=0,stop=false,last=0,lag=0
 const floor=()=>g.walkY?.(p)??g.height(p.x,p.z)
 const probe={x:0,z:0,deck:null}
 const clear=(x,z)=>pavement(g,g.player,x,z)
 const world={
  free:clear,advance:p=>g.walkLevel?.(p),
  height(x,z){
   if(!g.walkY)return g.height(x,z)
   probe.x=x;probe.z=z;probe.deck=p.deck
   return g.walkY(probe)
  },
  bump:()=>toast('A or D to turn in place   ·   Hold S to back up')
 }
 const camAim=new T.Vector3()
 const near=()=>!p.deck&&docks.near(p.x,p.z,4.25)
 const close=()=>parked&&distance(p,parked)<2.81&&abs(parked.y-floor())<1.7
 const cycling=()=>!!origin&&!parked
 const bikeLabel=()=>{if(close())return 'Get back on';if(!origin&&near())return 'Ride Bluebikes'}
 function status(){
  const active=cycling()
  if(active)g.cyclist=p
  else g.cyclist=null
  document.body.classList.toggle('cycling',active)
  $('cycleInfo').hidden=!active
  $('driverName').textContent=active?'Sully  ·  Bluebikes':'Sully  ·  On foot'
  if(!active)g.cycleSound?.(null)
 }
 function reset(){
  if(!origin)return
  docks.dock(origin)
  origin=parked=b=null
  rig.root.visible=false
  stop=false;status()
 }
 function rent(s){
  if(cycling())return
  let q
  if(close()&&!s){
   q=parked
   if(!clear(q.x,q.z)){toast('Wait for the bike to clear');return true}
   parked=null
  }else{
   s=s||near()
   if(!s)return false
   const deck=p.deck
   p.deck=null
   q=pickup(s,clear)
   if(!q){
    p.deck=deck
    toast('Dock blocked   ·   Try a different station')
    return true
   }
   if(origin)reset()
   if(!docks.release(s)){p.deck=deck;toast('No bikes here just now');return true}
   origin=s
   b=bicycleState()
   view=0
  }
  Object.assign(p,{x:q.x,z:q.z,yaw:q.yaw,deck:q.deck||null})
  b.pitch=b.grade=incline(p,world.height)
  back=lag=0;stop=false;keys.clear();look(0,0)
  rig??=createRig(scene)
  rig.root.visible=true
  status()
  toast('W to pedal   ·   Shift to sprint   ·   C to change view')
  return true
 }
 function alight(){
  const s=near()
  const local=s&&docks.dock(s)
  b.speed=b.lean=b.steer=b.brake=b.effort=b.skid=b.bell=0
  stop=false;keys.clear()
  if(local){
   rig.root.visible=false
   origin=parked=null
   toast('Docked   ·   '+miles(b.distance)+'   ·   '+round(b.climb*3.28084)+' ft climbed')
  }else{
   parked={x:p.x,z:p.z,deck:p.deck?{...p.deck}:null,yaw:p.yaw,y:floor()+.048}
   rig.step({...b,...parked,parked:true,first:false,night:nightMix.value},0)
   const r=cos(p.yaw),a=sin(p.yaw)
   for(const d of [-.92,.92,-.6,.6]){
    const x=p.x+r*d,z=p.z-a*d
    if(clear(x,z)){p.x=x;p.z=z;g.walkLevel?.(p);break}
   }
   toast('Bike parked   ·   E to ride again   ·   R for the Highlander')
  }
  look(p.yaw,-.14)
  status()
 }
 function use(){
  if(!cycling())return rent()
  if(stop)stop=false
  else if(abs(b.speed)<.86)alight()
  else {keys.clear();stop=true}
  return true
 }
 function ring(){
  if(!cycling()||b.bell>.02)return
  b.bell=1
  if(!g.ringBike?.())toast('Ding ding!   ·   F for sound')
 }
 function camera(){
  if(!cycling())return false
  view=(view+1)%3;back=0;look(0,0);toast(views[view]);return true
 }
 const down=(k,a)=>+(keys.has(k)||keys.has(a))
 function step(cam,now,dt,yaw,pitch,dragging){
  if(parked){
   rig.root.visible=distance(parked,p)<108
   if(rig.root.visible&&parked.night!==nightMix.value){
    parked.night=nightMix.value;rig.step({...b,...parked,first:false,parked:true},dt)
   }
  }
  if(!cycling())return false
  const controls={
   gas:down('KeyW','ArrowUp'),brake:down('KeyS','ArrowDown'),hand:stop||keys.has('Space'),
   sprint:down('ShiftLeft','ShiftRight'),turn:down('KeyA','ArrowLeft')-down('KeyD','ArrowRight')
  }
  world.wet=g.weather?.wet||0;world.snow=g.weather?.snow||0
  pedal(p,b,controls,world,dt)
  if(stop&&abs(b.speed)<.74){alight();return false}
  const h=floor()+.048
  const fast=clamp(abs(b.speed)/11,0,1)
  const tilt=clamp(pitch,-.63,.63)
  if(!dragging&&fast>.14&&(abs(yaw)+abs(pitch)>.0001)){
   const ease=exp(-dt*4.2)
   yaw*=ease;pitch*=ease;look(yaw,pitch)
  }
  lag+=(b.steer*fast*.72-lag)*(1-exp(-dt*5.2))
  const dir=angle(p.yaw+yaw-(view===1?0:lag)),a=sin(dir),c=cos(dir)
  let wanted=view===1?0:view===2?7.16:4.21+.64*fast
  // Contract immediately around walls. Release gently as the camera
  // clears a building instead of jumping through it on a tight corner.
  for(let d=.12;d<wanted;d+=.19){
   const x=p.x+a*d,z=p.z+c*d
   if(g.solids.contains(x,z)){wanted=max(0,d-.23);break}
  }
  back=back?min(wanted,back+dt*6.55):wanted
  const first=back<1.11
  rig.step({...b,x:p.x,y:h,z:p.z,yaw:p.yaw,first,parked:false,night:nightMix.value},dt)
  const portrait=max(0,1-cam.aspect)
  let fov
  if(first){
   cam.position.copy(rig.eye)
   cam.rotation.set(b.pitch*.64-.287+tilt,dir,b.lean*.296,'YXZ')
   fov=78+5*fast+24*portrait
  }else{
   const focus=view===2?1.46:1.11
   const up=clamp((view===2?.423:.294)-tilt-b.pitch*.39,-.062,.936)
   cam.position.set(p.x+a*back,h+1.378+back*up,p.z+c*back)
   camAim.set(p.x-a*focus,h+1.022+tilt*.47+b.pitch*.84,p.z-c*focus)
   cam.lookAt(camAim)
   fov=(view===2?58:62)+fast*6+22*portrait
  }
  if(cam.near!==.039||abs(cam.fov-fov)>.038){cam.near=.039;cam.fov=fov;cam.updateProjectionMatrix()}
  if(now-last>68||!last){
   last=now
   set('cycleSpeed',String(round(2.23694*abs(b.speed))))
   set('cycleTrip',miles(b.distance))
   const grade=round(100*Math.tan(b.grade))
   set('cycleGrade',(grade>0?'+':'')+grade+'%')
   $('cyclePower').style.transform='scaleX('+b.energy.toFixed(3)+')'
  }
  g.cycleSound?.(b)
  return true
 }
 return {step,reset,camera,use,rent,ring,bikeLabel,
  get active(){return cycling()},get parked(){return parked},
  get label(){return stop?'Cancel stop':near()?'Return bike':'Get off'},
  get help(){return 'WASD   Ride   ·   Shift   Sprint   ·   Space   Brake   ·   H   Bell   ·   C   View'},
  get share(){return cycling()?'bike='+origin.id:null}}
}
