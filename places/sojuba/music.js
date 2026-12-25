import {player} from '../nightlife/player.js'
import {tracks} from '../nightlife/tracks.js'

const list=['pop']
export function music(v,K,deck=player(v.sound)){
 function step(time){
  const beat=time*96/tracks.pop.duration
  K.uniforms.tempo.value.y=Math.pow(1-beat%1,3)
  if(!v.current||!v.sound?.enabled){deck.stop();return}
  const gain=v.task==='pour'?.35:v.busy?.5:.66
  deck.step(list,time,gain)
 }
 step.stop=deck.stop
 return step
}
