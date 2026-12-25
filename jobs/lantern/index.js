import {random} from '../../roads.js'
import {trip,distance,dot,fraction,tripDistance} from '../common.js'
import {inside,pickup} from '../stops.js'
import {lookoutRoute} from './route.js'
import {raiseGlass,aimGlass,glassCamera} from './spyglass.js'
import {signals} from './signals.js'
import {overlay} from './overlay.js'
import {logbook,meaning} from './logbook.js'

const {abs,hypot,max,min,round}=Math
const limit=300
const weather={condition:'clear',season:0,hour:24-limit/3600}
const still=p=>hypot(p.v,p.slip||0)<1.05

export function lantern(g,p,seed=round(Math.random()*2147483646)){
 const {s,tick,remaining,end,bump,flash,info:status}=trip(limit)
 const {start:{x,z,yaw},stops}=lookoutRoute(g)
 const start={x,z,yaw},rand=random(seed)
 // The first signal is the real April 18 warning. The ship and the
 // monument are modern relay stations. Both codes appear in every run.
 const answers=[2,rand()<.5?1:2]
 answers.push(answers[1]===2||rand()<.5?1:2)
 const quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 const reserved=(x,z)=>stops.some(q=>abs(x-q.x)<12&&abs(z-q.z)<12)
 const noWalk=(x,z)=>stops.some(({wait:q})=>abs(x-q.x)<1.6&&abs(z-q.z)<1.6)
 Object.assign(s,{log:[],errors:0,points:0,scope:null,ready:false,q:stops[0]})
 let curb,art,sound,hud,held,closed=false
 function show(){
  const q=s.q=stops[s.checkpoint]
  s.leg=max(1,distance(p,q))
  s.progress=s.checkpoint/stops.length
  s.near=s.ready=false
  curb.show(q,q.label,'STOP   ·   LOOKOUT')
 }
 function begin({root,audio}){
  g.reserved=reserved;g.noWalk=noWalk
  sound=audio
  art=signals(root,stops,answers)
  curb=pickup(root,g,{color:'#ffcf78',length:13.83,width:3.57})
  show()
 }
 function park(){
  s.near=!g.under&&!g.over&&inside(p,s.q,3.16,7.18)
  s.ready=s.near&&still(p)
 }
 function open(){
  if(closed||s.done||s.scope)return
  park()
  if(!s.ready){flash(s.near?'Stop to raise the spyglass':'Stop in the marked bay',1.4);return}
  s.notice='';s.paused=true;s.ready=false
  p.v=p.slip=p.yawSpeed=p.spin=0
  s.scope=raiseGlass(s.checkpoint,rand,held)
  hud=overlay(s.q,s.scope,action)
 }
 function lower(){
  hud?.clear();hud=null
  s.scope=null;s.paused=false
 }
 function midnight(){
  lower();s.done='loss';s.reason='Midnight struck'
 }
 function relay(){
  const i=s.checkpoint
  lower();s.checkpoint++
  if(s.checkpoint===stops.length){
   end(s.errors?'Message delivered!':'All clear before midnight!',true)
   return
  }
  show()
  const msg=i===0?'Two lights warned Charlestown':meaning(s.log[i])+' received   ·   Last lookout'
  flash(msg,2.37)
 }
 function answer(n){
  const lens=s.scope
  if(!lens||lens.wrong||lens.accepted)return
  if(!lens.focused){lens.prompt=1.73;return}
  if(n!==answers[s.checkpoint]){
   s.errors++;s.penalty+=10
   if(!remaining()){midnight();return}
   lens.wrong=1.04;sound?.cue('yield')
   return
  }
  s.log.push(n)
  lens.accepted=n;lens.sentTime=.84
  s.points+=500+round(max(0,15-lens.age)*12)
  if(s.checkpoint===stops.length-1)relay()
 }
 function action(code){
  if(closed||s.done)return false
  if(code==='KeyE'){
   if(!s.scope)open()
   else if(!s.scope.accepted){lower();park()}
   return true
  }
  if(!s.scope)return false
  if(code==='Digit1'||code==='Numpad1')answer(1)
  else if(code==='Digit2'||code==='Numpad2')answer(2)
  else if(!['KeyC','KeyG','KeyR'].includes(code))return false
  return true
 }
 function step(dt,controls={}){
  if(closed||s.done||dt<=0)return
  held=controls
  const lens=s.scope
  if(lens?.accepted){
   // Freeze the clock during the short acknowledgment. A valid last-second
   // read must never turn into a loss during the camera transition.
   lens.sentTime-=dt
   if(lens.sentTime<=0)relay()
   return
  }
  if(!tick(dt)){midnight();return}
  const i=s.checkpoint
  if(lens){
   lens.wrong=max(0,lens.wrong-dt)
   lens.prompt=max(0,(lens.prompt||0)-dt)
   if(aimGlass(lens,dt,controls,quiet))sound?.cue('tick')
   s.progress=(i+.84+.12*lens.lock)/stops.length
   return
  }
  park()
  const approach=.798*fraction(1-distance(p,s.q)/s.leg)
  s.progress=max(s.progress,(i+(s.near?.827:approach))/stops.length)
 }
 function impact(hit){
  if(closed||s.paused||!bump(hit,1.71,1.05))return
  s.penalty+=4
  if(!remaining())midnight()
  else flash('Bump   ·   −4 seconds')
 }
 function paint(dt){
  if(closed)return
  curb.paint(s.elapsed,dt,s.ready)
  art.paint(s,p)
  hud?.paint()
 }
 function pickupCamera(cam){
  if(s.scope)glassCamera(cam,s.q,s.scope)
 }
 function info(){
  const q=s.q,d=distance(p,q),i=min(3,s.checkpoint+1)
  const label=q.label+'    '+i+'/3'
  const detail=s.scope?s.scope.focused?'One by land   ·   Two by sea':'Center the lights':q.street+'   ·   '+tripDistance(d)
  let hint='',key=''
  if(!s.scope&&!s.done){
   if(s.ready){hint='Raise the spyglass';key='E'}
   else if(s.near){hint='Come to a stop';key='Space'}
   else if(d<43)hint='Stop in the marked bay'
  }
  const count=s.log.length
  const recap=count+' of 3 signals   ·   '+s.errors+' missed calls   ·   '+s.bumps+' bumps'
  const score=s.points+(s.done==='win'?remaining()*5:0)-s.errors*125-s.bumps*35
  return status(label,detail,score,recap,{
   target:s.scope||s.done?null:q.target,hint,key,warn:!!hint&&!s.ready,ready:s.ready,
   use:s.ready&&!s.done?open:null
  })
 }
 function clear(){
  if(closed)return
  closed=true;lower();curb?.clear();art?.clear()
  if(g.noWalk===noWalk)delete g.noWalk
  if(g.reserved===reserved)delete g.reserved
 }
 return {s,start,stops,begin,step,action,impact,info,paint,pickupCamera,weather,clear,
  chart:c=>dot(c,s.q,'#ffce71'),draw:c=>logbook(c,s,remaining())}
}
