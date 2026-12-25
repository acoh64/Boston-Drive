import {sidewalk} from './sound/sidewalk.js'
import {coasting} from './bike/sound.js'
import {below} from './transit/central.js'
import {trolleySound} from './transit/sound.js'
import {redSound} from './rapid/sound.js'
import {streetNoises} from './streets/resonance.js'
import {tyreSound} from './sound/tyres.js'
import {warmSound} from './sound/cache.js'
import {soundBoard} from './sound/kernels.js'
import {hardwareSounds} from './sound/doors.js'
import {showers} from './sound/showers.js'
import {flightSound} from './sound/flights.js'
import {air} from './atmosphere.js'
import {sirenBank} from './traffic/sirens.js'

export function cycleBell(ctx,out,pan,level){
 const channel=ctx.createStereoPanner(),now=ctx.currentTime
 channel.pan.value=pan;channel.connect(out)
 let ending=0
 for(const [delay,ratio] of [[0,1],[.183,.567]]){
  for(const [hz,strength,span] of [[2126,.629,1.277],[2131,.663,1.657],[3513,.408,.634],[4337,.362,.841],[6203,.196,.349],[8901,.218,.044],[822,.453,.072],[414,.578,.054],[960,.113,.15]]){
   const tone=ctx.createOscillator(),v=ctx.createGain(),at=now+delay
   tone.connect(v);v.connect(channel)
   tone.frequency.setValueAtTime(hz*(delay?1.0011:1),at)
   v.gain.setValueAtTime(0,at)
   v.gain.linearRampToValueAtTime(level*strength*ratio,at+.003)
   v.gain.exponentialRampToValueAtTime(.000013,at+span)
   tone.start(at);tone.stop(at+span+.013)
   ending++
   tone.onended=()=>{if(!--ending)channel.disconnect()}
  }
 }
}

// Exterior sound continues when you park, exit or board a bus.
// Keep it on the same user-enabled context as the powertrain.
export function exteriorSound(audio,g){
 const printed=g.desktop?warmSound():null
 let ctx,out,ambience,bank,trains,subway,sounds,climate,doors,jets,tyres,board,live=false,lastBell=-4,yaw=0
 g.footfall=(side,speed)=>{if(live&&audio.enabled)ambience?.step(side,speed)}
 g.thunder=time=>{if(live&&audio.enabled)climate?.strike(time)}
 g.streetClatter=(o,bounce)=>{
  if(live&&audio.enabled)sounds?.strike(o,bounce)
 }
 g.bell=(x,z,road=false)=>{
  if(!live||!audio.enabled||!g.onFoot&&!road||ctx.currentTime-lastBell<4.31)return
  const ear=g.onFoot||g.player
  const dx=x-ear.x,dz=z-ear.z,d=Math.hypot(dx,dz)
  if(d>9)return
  lastBell=ctx.currentTime
  const pan=.85*(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1.94,d)
  cycleBell(ctx,out,pan,.115/(1+d*.241))
 }
 let ride
 g.ringBike=()=>{
  if(g.cyclist)g.bikeBell?.(g.cyclist)
  if(!live||!audio.enabled)return false
  cycleBell(ctx,out,-.12,.124)
  return true
 }
 g.cycleSound=b=>{
  if(!live||!audio.enabled||!b){ride?.(null);return}
  ride??=coasting(ctx,out)
  ride(b)
 }
 let quiet=false
 function hushStreet(){
  ambience?.silence()
  ride?.(null)
  sounds?.off();climate?.idle();doors?.idle();board?.off()
  if(bank){bank.stop();bank=null}
 }
 function hush(){
  if(live){trains?.off();subway?.off()}
  hushStreet()
  if(live)out.gain.setTargetAtTime(0,ctx.currentTime,.014)
  live=false
 }
 function step(ear,cam,inside,cabin){
  if(!audio.enabled||inside||!g.desktop&&!g.onFoot){if(live)hush();return}
  if(!out){
   ctx=audio.context
   out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination)
   board=soundBoard(ctx,out,printed)
   ambience=sidewalk(ctx,out,g,board)
   if(g.desktop){
    sounds=streetNoises(ctx,out,g)
    if(g.rail)trains=trolleySound(ctx,out,g)
    if(g.rapid)subway=redSound(ctx,out,g)
    doors=hardwareSounds(g,board);climate=showers(g,board);jets=flightSound(g,board)
    tyres=tyreSound(g,board,ctx,()=>live&&audio.enabled)
   }
  }
  if(!live)out.gain.setTargetAtTime(1,ctx.currentTime,.028)
  live=true;yaw=cam.rotation.y
  if(ear.rapid?.indoor)trains?.off()
  else trains?.step(ear,yaw,cabin)
  subway?.step(ear,yaw,cabin)
  if(ear.rapid?.indoor||below(ear.rail?.tunnel)){
   if(!quiet)hushStreet()
   quiet=true
   return
  }
  quiet=false
  ambience.update(ear)
  if(!g.desktop)return
  sounds.step(ear,yaw,cabin)
  const sheltered=!!g.under||g.submerged?.(ear.x,ear.z)||g.departures?.roof(ear.x,ear.z)||!!g.transit?.riding
  climate.update(air.bdTime.value,cabin,sheltered)
  doors.update(cabin,sheltered)
  jets(ear,cam,yaw,cabin,sheltered)
  tyres(ear,cabin)
  const unit=g.dispatch?.unit
  if(unit){
   bank??=sirenBank(ctx,out)
   bank.tick(unit,ear,cam,g,cabin)
  }else if(bank){bank.stop();bank=null}
 }
 return {hush,step}
}
