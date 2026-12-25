import * as T from 'three'
import {duckBoat} from './duckBoat.js'
import {duckRun} from './duckRoute.js'
import {truckCamera,clearance} from './truckCamera.js'
import {haul} from './sim.js'
import {waterHUD} from './marine.js'
import {disposeObject,raceMarks} from './raceMarks.js'
import {wash} from './wake.js'
import {stance} from './relief.js'
import {craigie} from './northPoint.js'
import {batch} from './architectural.js'

const {min}=Math
export function duckStop(scene,g){
 const {origin,gate}=g.north
 const choices=g.activities??=[]
 choices.push({...gate,name:'Museum of Science',action:'Drive the Duck Boat',r:6.348,play:'duck',available:p=>!p.deck})
 g.moorings.launch.duck={start:origin,gate}
 const [X,Z]=craigie.point(-75.9,19.123),yaw=Math.atan2(craigie.u,craigie.v)
 const pose=stance(g.height,X,Z,yaw,5.424,2.179)
 const wall=g.deckWall
 let boat,taken=false
 const load=()=>boat??=duckBoat()
 g.north.fetch=()=>{
  taken=true
  load().root.visible=true
  return boat
 }
 g.north.returnBoat=()=>{
  taken=false
  const {root}=load()
  root.rotation.set(pose.pitch,yaw,pose.bank,'YXZ')
  root.position.set(X,pose.y,Z)
  boat.update({steering:0,steer:0,wheel:0,brake:false},0)
  boat.shadow(g.height)
  scene.add(root)
 }
 g.north.docked=(x,z,r)=>!taken&&(x-X)**2+(z-Z)**2<(8+r)**2&&
  Math.abs(craigie.dist(x,z)+75.9)<5.871+r&&Math.abs(craigie.side(x,z)-19.123)<1.314+r
 g.deckWall=(x,z,r,deck)=>!deck&&g.north.docked(x,z,r)?true:wall(x,z,r,deck)
 return (x,z)=>{
  if(taken)return
  const visible=(x-X)**2+(z-Z)**2<213**2
  if(visible&&!boat)g.north.returnBoat()
  if(boat)boat.root.visible=visible
 }
}
// A dozen arrows in front of the bow. The path turns in the right lane,
// without sending the driver diagonally over a building on the next block.
export function routePaint(root,g,path,limit=path.length,height=g.height){
 const B=batch(T,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,depthWrite:false,transparent:true,opacity:.788}))
 const list=[]
 for(let d=7;d<limit;d+=6.5){
  const p=path.sample(d,0,3.7),col=0x78efcd
  list.push(d)
  const point=(k,t)=>{
   const x=p.x+p.dx*k-p.dz*t,z=p.z+p.dz*k+p.dx*t
   return [x,height(x,z,d)+.145,z]
  }
  for(let s of [-1,1])B.poly([point(-.78,s*1.07),point(.115,0),point(.885,0),point(-.01,s*1.07)],col)
 }
 const paint=B.mesh('Turn guidance')
 paint.castShadow=paint.receiveShadow=false
 root.add(paint)
 return (p,active=true)=>{
  paint.visible=active
  if(!active)return
  const near=path.project(p.x,p.z)
  const start=Math.max(0,Math.floor((near.d-2)/6.5))
  paint.geometry.setDrawRange(12*start,12*min(19,Math.max(0,list.length-start)))
 }
}
export function prepareDuck(scene,g,id,audio,again,toast){
 const sim=duckRun(g),{s}=sim,boat=g.north.fetch(),p=g.player
 const root=new T.Group(),foam=wash(g,11.62,2.691,55)
 const marks=raceMarks(root,g,s.race,{scale:.796})
 const guide=routePaint(root,g,s.race.path,s.race.waterAt)
 root.name='Museum of Science · Land and water'
 root.add(boat.root,foam.root)
 let hud,hits=0,frame=0,stop=0
 const ports=[[s.race.waterAt-22.644,'North Point ramp'],[s.race.gates[14].station+10,'Craigie Bridge'],
  [s.race.gates[21].station+9,'Longfellow Bridge'],[s.race.path.length-33,'Community Boating'],[0,'Museum of Science']]
 function toggle(){
  if(s.cruise){again();return}
  s.cruise=true;s.advice=null
  toast('Free cruise · L to jump to the ramp or E to race')
  hud.update()
 }
 function begin(){
  sim.launch(p)
  hud=waterHUD(id,s,p,toggle)
  g.aboard={s,step,pose,key,engine:true,root:boat.root,get land(){return !s.water},chart:hud.chart,cameras:['Duck Boat','Captain’s seat','Bow camera']}
  scene.add(root);hud.update()
 }
 function step(c,dt){
  const wet=s.water
  sim.step(p,c,dt)
  if(!wet&&s.water)audio.splash?.()
  if(s.collisions!==hits){
   if(s.water)audio.crash(min(4.87,1.617+s.impact*.5))
   hits=s.collisions
  }
 }
 function pose(cam,dt,camType,follow,look,tilt){
  const drop=s.wet?clearance(g,p,follow+look):0
  truckCamera(cam,g,p,boat,camType,follow,look,tilt,s.wet,drop)
  boat.update(p,dt,camType===1)
  if(s.wet>.51)foam.update(p,dt)
  else if(foam.root.visible)foam.clear()
  guide(p,!s.cruise&&!s.water)
  marks.update(s,p,cam)
  if(frame++%3===0)hud.update()
 }
 function key(code){
  if(code==='KeyE')toggle()
  else if(code==='KeyL'&&s.cruise){
   const [d,name]=ports[stop]
   stop=(stop+1)%ports.length;s.location=name
   sim.recover(p,d);foam.clear();hud.update()
   toast(name+'  ·  L for '+ports[stop][1])
  }
  else if(code==='KeyQ'){s.location='';sim.recover(p);foam.clear();hud.update()}
  else if(code==='KeyH'){
   const bonus=sim.quack()
   if(bonus!=null)audio.quack?.(bonus)
   if(bonus)hud.update()
  }else return false
  return true
 }
 function clear(){
  haul(p,null)
  delete g.aboard
  g.north.returnBoat()
  hud?.hide();foam.dispose();disposeObject(root)
 }
 return {start:s.race.start,begin,info:sim.info,clear}
}
