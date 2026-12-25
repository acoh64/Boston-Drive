import {player} from '../nightlife/player.js'

// Three synchronized recorded parts plus the lighting palette.
export const voices=[
 ['Machine','Break','Half-time'],
 ['Pulse','Octave','Drone'],
 ['Glass','Arp','Choir']
]
const stems=patch=>['rhythm'+patch[0],'bass'+patch[1],'keys'+patch[2]]
export function transport(s,deck=player(s)){
 let beat=0,bar=0,live=[0,0,0,0],pending=null,revision=0,last,volume=.71
 let current=stems(live),next=null
 function queue(patch){
  if(pending)return false
  bar=4*Math.floor(beat/4)+4
  pending=patch.slice()
  next=stems(pending)
  return true
 }
 function step(dt,gain){
  const clock=s?.enabled?s.time:undefined
  const since=clock-last
  last=clock
  const elapsed=Number.isFinite(since)&&since>0&&since<.228&&dt>0?since:dt
  beat+=Math.max(0,elapsed)*2
  if(pending&&beat+1e-8>=bar){
   live=pending;pending=null;revision++
   current=next;next=null
  }
  volume+=(gain-volume)*(1-Math.exp(-dt*4.1))
  if(!s?.enabled){deck.stop();return}
  deck.step(current,beat*.5,volume,next)
 }
 function stop(){last=undefined;pending=next=null;deck.stop()}
 return {step,queue,stop,get beat(){return beat},get live(){return live},get pending(){return pending},
  get revision(){return revision},get remaining(){return pending?bar-beat:0}}
}
