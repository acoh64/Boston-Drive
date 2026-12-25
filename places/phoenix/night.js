import {actionBar,focus} from '../actions.js'

import {player} from '../nightlife/player.js'

const {sin,cos,exp}=Math
function clap(sound,loud,pan,delay){
 sound.rush(1412,1.55,.109*loud,.106,delay,pan)
 sound.rush(3614,1.82,.081*loud,.149,delay+.016,pan)
}

const list=['elements']
export function mix(v,deck=player(v.sound)){
 const sound=v.sound
 let room=-1,cheer=0,late=false,fade=0,playing=false
 function react(event,s){
  if(event==='run'){playing=true;sound.tone(1661,.027,.263,.021,1531,'sine',0,.03)}
  if(event==='flight'){
   sound.tone(139,.081,.162,0,47)
   sound.rush(716,.57,.169,.097)
  }
  if(event==='result'){
   const pan=s.shot.lane*.461
   if(s.shot.saved){
    cheer=1
    sound.rush(301,.845,.164,.277,0,pan)
    sound.rush(819,1.291,.168,.984,.048,-pan)
    for(let i=0;i<9;i++)clap(sound,.73,cos(i*7.13)*.728,.101+i*.087)
   }else{
    sound.rush(2423,2.5,.067,.207,0,pan)
    sound.tone(163,.034,.547,.143,111,'triangle')
   }
  }
  if(event==='end'&&s.saves>=3){
   cheer=1
   for(let k=0;k<8;k++)clap(sound,.57,sin(k*2.58)*.77,.088*k)
   sound.rush(934,1.16,.137,1.229)
  }
 }
 function step(dt,t){
  cheer*=exp(-2.184*dt)
  const on=late&&!playing
  fade+=(Number(on)-fade)*(1-exp(-4.637*dt))
  if(!sound?.enabled||!on)deck.stop()
  if(!sound?.enabled)return
  if(on)deck.step(list,t,.47)
  else if(t>=room){
   room=t+.582
   sound.rush(357,1.661,.023,1.731,.074,sin(3.72*t)*.56)
   sound.rush(1252,1.461,.019,1.368,0,cos(2.876*t)*.641)
  }
 }
 function night(){
  const views=[
   focus(v,[.083,1.617,12.963],[0,1.939,20.27],65),
   focus(v,[.342,1.817,20.217],[.115,1.527,11.436],72),
   focus(v,[.962,1.58,6.651],[-.741,1.807,14.104],65)
  ]
  let camera=0
  const ui=actionBar(v,[],{pose:cam=>views[camera](cam)})
  function change(on){
   late=on
   ui.setTitle(late?'Club night':'Match day',late?'Press F for sound. The set keeps playing while you walk.':'All twelve screens are back on the match.','The Phoenix Landing   /   Central Square')
   ui.setButtons([[late?'Back to soccer':'Start the set',()=>change(!late)],['Next view',()=>{camera=(camera+1)%views.length}],['Step back',v.done]])
  }
  change(true)
  return ui
 }
 return {step,react,night,kickoff(){playing=true;fade=0;deck.stop()},finish(){playing=false},leave(){deck.stop();late=playing=false;fade=cheer=0},
  get club(){return late&&!playing},get fade(){return fade},get cheer(){return cheer}}
}
