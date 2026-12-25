import {distance,trip,dot,tripDistance,fraction} from './common.js'
import {stopAt,inside,pickup} from './stops.js'
import {bay,rows,foot,fits,moveCursor,loadMeter,preset} from './load.js'
import {angle} from '../sim.js'

const {abs,min,round,cos}=Math
const addresses=[
 [-1884,-1035,'Main Street','U-Haul',1,true],
 [-2481,-927,'Pearl Street','Pearl Street'],
 [-2934,-541,'Putnam Avenue','Putnam Ave',1,true],
 [-2976,-825,'Pleasant Street','Pleasant St'],
 [-2697,-1423,'Green Street','Green Street'],
 [-2885,-1875,'Harvard Street','Harvard St']
]
const moves={
 KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],
 KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0],KeyQ:[0,0,1]
}
export function movingPro(g,p){
 const [depot,...stops]=addresses.map(row=>stopAt(g,row))
 const {s,tick,end,remaining,bump,flash,info:status}=trip(495)
 const start={x:depot.road.x,z:depot.road.z,yaw:depot.road.yaw}
 Object.assign(s,{load:[],kg:0,help:0,packing:false,valid:true,hazards:false})
 let cargo,curb,sound
 function mass(){
  s.kg=s.load.reduce((k,a)=>k+a.mass,0)
  p.mass=p.truck.mass+s.kg/1000
  p.truck.thrust=4.25*p.truck.mass/p.mass
 }
 function show(){
  const i=s.checkpoint,q=stops[i]
  Object.assign(s,{q,near:false,ready:false,packing:false,hazards:false,paused:false,leg:distance(p,q)})
  const person={standing:true,style:'hood',cap:i%2?0x10385c:0xdb6833,skin:[0xe0a377,0x96553a,0xc0805c,0xe8b994,0xa26745][i],
   coat:[0x996330,0x455040,0xc1804b,0x62749a,0xb2612a][i],pose:'wave'}
  curb.show(q,q.label,i<4?'PICKUP '+(i+1)+' / 4':'UNLOAD',person,831+i)
  cargo.show(s,true)
 }
 function begin({root,van,audio}){
  g.reserved=(x,z)=>[depot,...stops].some(q=>abs(q.x-x)<16&&abs(q.z-z)<16)
  g.noWalk=(x,z)=>stops.some(q=>abs(q.wait.x-x)<3.5&&abs(q.wait.z-z)<3.5)
  sound=audio;cargo=bay(root,g,van);curb=pickup(root,g,{length:17.687,width:3.739,color:'#ffcb54'})
  show()
 }
 function impact(hit){
  if(!s.paused&&bump(hit,1.727,1.21)){
   const fine=min(12,2+round(hit.speed*.6))
   s.penalty+=fine;flash('Scrape   /   +'+fine+' s')
  }
 }
 function move(a){
  s.cursor=a
  s.valid=fits(s.load,a)
  cargo.show(s)
 }
 function next(){
  const a=foot(s.load.length)
  move(moveCursor(a,1,rows))
 }
 function fasten(){
  if(!s.valid){flash('Overlap   ·   Move or rotate',1.24);return}
  s.load.push(s.cursor)
  sound?.cue('tick')
  mass()
  if(s.load.length===2*s.checkpoint+2){
   s.checkpoint++
   flash('Straps on   /   '+s.kg+' kg')
   show()
  }else next()
 }
 function pack(){
  if(!s.ready||s.done)return
  if(s.checkpoint===4){
   end('Moved in!',true);return
  }
  p.v=p.yawSpeed=p.spin=p.slip=0
  s.near=s.ready=false
  s.paused=s.packing=s.hazards=true
  s.notice=''
  curb.hide();next()
 }
 function action(code){
  if(s.done)return false
  if(!s.packing){
   if(code==='KeyE'){pack();return true}
   return false
  }
  if(code==='KeyE'||code==='Space')fasten()
  else if(code==='KeyH'){
   s.load=s.load.map((_,i)=>preset(i))
   s.help++;s.penalty+=15
   move(preset(s.load.length))
   flash('Repacked   ·   +15 s',1.471)
  }else if(code==='KeyX'){
   if(s.load.length){
    const q=s.load.pop()
    mass();move(q)
   }else flash('Nothing to undo')
  }else if(moves[code])move(moveCursor(s.cursor,...moves[code]))
  else if(code==='KeyR')flash('Finish packing to recover')
  else return false
  return true
 }
 function step(dt){
  if(!tick(dt))return
  s.progress=(s.load.length+.886*fraction(1-distance(p,s.q)/s.leg))/9
  if(s.packing)return
  s.near=!g.over&&!g.under&&inside(p,s.q,3.375,7.286)
  s.aligned=abs(cos(angle(p.yaw-s.q.yaw)))>.734
  s.ready=s.near&&s.aligned&&abs(p.v)<.768&&abs(p.slip)<.61
 }
 function info(){
  const i=s.checkpoint,d=distance(p,s.q),loading=s.packing
  let hint='Drive to the curb  ·  E to pack two items',key='',use
  if(loading){
   hint='WASD or arrows to move   ·   Q to turn   ·   '+(s.valid?'E to strap in':'Find free space')
   key=s.valid?'E':''
   if(s.valid)use=fasten
  }else if(s.ready){
   hint=i===4?'Unload all eight pieces':'Open truck  ·  Pack the next two'
   key='E';use=pack
  }else if(s.near)hint=s.aligned?'Brake to a stop':'Line up with the curb'
  else if(d<47)hint='Pull into the blue box'
  else if(i===4)hint='Full truck  ·  Unload it on Harvard Street'
  else if(s.elapsed<6)hint='Four pickups  ·  Stop in the blue box and press E'
  return status(loading?'Pack the truck':s.q.label,
   loading?'Cab at top   /   Rear at bottom':(i===4?'Unload':'Pickup '+(i+1)+' of 4')+'   ·   '+tripDistance(d),
   s.load.length*435+remaining()*9.6-s.bumps*48-s.help*62,
   s.load.length+' of 8 packed   ·   '+s.bumps+' bumps   ·   '+s.help+' assists',
   {target:loading?null:s.q.target,hint,key,use,ready:s.ready||loading&&s.valid,warn:loading&&!s.valid})
 }
 function paint(dt){curb.paint(s.elapsed,dt,s.ready)}
 function camera(cam){if(s.packing)cargo.camera(cam)}
 return {s,van:true,cutaway:true,start,stops,step,action,paint,impact,begin,info,camera,
  draw:c=>loadMeter(c,s),chart:c=>dot(c,s.q),clear(){cargo.clear();curb.clear()}}
}
