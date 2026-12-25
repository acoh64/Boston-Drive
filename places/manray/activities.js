import {mirror,roundName,lengthFor,finale} from './memory.js'
import {controls} from './controls.js'
import {voices} from './sequencer.js'
import {palettes} from './surface.js'
import {tonics} from './bar.js'

const {ceil,sin,PI,max,min}=Math
const banks=[...voices,palettes.map(([name])=>name)]
const requests=[['Crypt',[0,1,1,0]],['Campus',[1,0,2,1]],['Heroes',[2,2,0,2]]]
const cycle=(i,k)=>(k+1)%banks[i].length
// The booth remains live after stepping away. A queued bar can land
// during a walk to the lounge without losing the score or cutting sound.
export function mixSession(v,deck){
 let round=0,free=false,notice='',revision=0,waiting=false,score=0
 function toggle(){
  if(deck.pending)return
  if(round===requests.length){round=0;free=false}
  else free=!free
  notice='';revision++
 }
 function submit(patch){
  if(!deck.queue(patch))return
  waiting=true;notice='';revision++
 }
 function step(){
  if(!waiting||deck.pending)return
  waiting=false;revision++
  if(free||!requests[round])return
  score=requests[round][1].filter((p,j)=>deck.live[j]===p).length
  if(score<4){notice=score+' of 4 matched. Adjust the remaining cues.';return}
  if(++round===requests.length){v.complete();free=true}
  else notice='Set '+round+' landed. Match the next request.'
 }
 return {step,toggle,submit,reset(){waiting=false;notice='';revision++},
  get completed(){return round===requests.length},get revision(){return revision},
  get free(){return free},get round(){return round},get notice(){return notice},
  get target(){return free?null:requests[round]}}
}

export function spin(v,deck,session,point){
 const ui=controls(v,deck,[
  [[0,2.04,24.19],[0,1.78,12.16],68],
  [[-2.43,2.48,8.06],[.53,1.94,19.39],61],
  [[1.28,2.23,23.983],[-.136,1.446,23.116],56]
 ],point)
 let patch=(deck.pending||deck.live).slice(),stamp=-1,countdown=-1,changed=false
 const buttons=banks.map((_,j)=>ui.pick(String(j+1),['Drums','Bass','Keys','Lights'][j],()=>shift(j)))
 const drop=ui.pick('Space','Mix',launch,true)
 const mode=ui.utility('M','Free mix',toggle)
 function shift(j){
  if(deck.pending)return
  patch[j]=cycle(j,patch[j]);changed=true
  refresh()
 }
 function toggle(){session.toggle();changed=false;refresh()}
 function launch(){
  if(deck.pending)return
  session.submit(patch)
  changed=false
  refresh()
 }
 function refresh(){
  stamp=session.revision
  const queued=!!deck.pending
  countdown=ceil(deck.remaining)
  const goal=session.target
  mode.textContent=session.completed?'Replay':session.free?'Requests':'Free mix'
  const count=goal?goal[1].filter((value,j)=>patch[j]===value).length:0
  const name=goal?goal[0]+'  ·  Set '+(session.round+1)+' / 3':session.completed?'All 3 sets landed':'Free mix'
  let note
  if(queued)note='Queued for beat one. Keep dancing.'
  else if(!changed&&session.notice)note=session.notice
  else if(goal)note=count===4?'All four cues match. Press Space to drop the mix.':'Match each request with 1–4, then press Space to drop the mix.'
  else note='Dial in a groove with 1–4. Space brings it in on the next bar.'
  ui.caption('ManRay  /  DJ booth  ·  120 BPM',name,note)
  for(let j=0;j<4;j++){
   const pick=banks[j][patch[j]]
   const cue=goal?.[1][j],match=!!goal&&patch[j]===cue
   const detail=goal?(match?'✓ Matched':'Try '+banks[j][cue]):('Live · '+banks[j][deck.live[j]])
   buttons[j](pick,detail,match,queued)
  }
  drop(queued?'Queued':'Drop mix',queued?(countdown===1?'Next beat':countdown+' beats'):goal?count+' / 4 cues':'Next bar',false,queued)
 }
 function key(code,repeat){
  if(repeat||ui.key(code))return
  if(code==='Space'||code==='Enter')launch()
  else if(code==='KeyM')toggle()
  else if(/^Digit[1-4]$/.test(code))shift(+code.slice(-1)-1)
 }
 function step(){
  ui.step()
  if(stamp!==session.revision||countdown!==ceil(deck.remaining))refresh()
 }
 refresh()
 return {key,step,pose:ui.pose,close:ui.close}
}

const moves=['Left','Spin','Right']
const keys=['A','S','D']
export function dance(v,deck,guest,point){
 const player=guest.pose
 guest.show(true)
 const ui=controls(v,deck,[
  [[0,1.691,10.351],[0,1.295,14.41],65],
  [[0,2.025,18.13],[0,1.12,14.41],63]
 ],point)
 let move=-1,mark=-10
 function gesture(j){move=j;mark=deck.beat}
 // Keep the last cleared round when a visitor steps away for a drink.
 const session=v.g.mirrorSet??={next:0,long:new URLSearchParams(globalThis.location?.search).get('mirror')==='long'}
 const {state,play,tap,replay,reset,switchSet,step:update}=mirror(session,()=>deck.beat,refresh,gesture,v.complete)
 const pads=moves.map((_,j)=>ui.pick(keys[j],'Move',()=>tap(j)))
 const action=ui.pick('Space','Mirror',play,true)
 ui.utility('R','Replay',replay)
 const restart=ui.utility('N','New set',reset)
 const change=ui.utility('H','Long set',switchSet)
 function refresh(){
  const {phase,long,round,index,shown,cue,sequence,best,clean}=state
  const n=sequence.length,remaining=n-index,label=roundName(round)
  const lead=(long&&phase!=='free'?'  ·  Long set':'')+'  ·  '+label
  const more=round===finale-2?'the finale':round>=finale-1?'another encore':'the next round'
  const wording={
   free:[long?'Long set':'Dance floor',round?'Space resumes at '+label+' with '+lengthFor(round,long)+' moves. N starts over.':
    long?'Space starts ten rounds of 10 to 19 moves. Copy with A, S and D. Watch for double steps.':
    'Space starts ten rounds of 3 to 12 moves. Copy with A, S and D. H selects the long set.'],
   watch:['Watch  ·  '+(moves[cue]||(shown?'Next':'Get ready')),(shown?'Move '+shown+' of '+n:'Remember '+n+' moves')+
    (!long&&round<3?'  ·  Wait for “Your turn”.':'  ·  Watch for double steps.')],
   copy:['Your turn  ·  '+index+' / '+n,'Repeat the moves in order. Take your time. R replays the sequence.'],
   retry:['Try that round again','Move '+(index+1)+' was '+moves[sequence[index]]+'. Space replays this sequence.'],
   ready:['Matched all '+n+' moves','Space for '+more+'  ·  '+lengthFor(round+1,long)+' moves.'],
   done:['Ten rounds complete','Space for a '+lengthFor(finale,long)+'-move encore. N starts a new set.']
  }[phase]
  ui.caption('ManRay  /  Mirror'+lead,...wording)
  ui.progress(n,phase==='watch'?shown-(cue>=0?1:0):index,phase)
  restart.parentElement.hidden=phase==='free'?!round:phase!=='ready'&&phase!=='done'
  change.parentElement.hidden=!['free','ready','done'].includes(phase)
  change.textContent=long?'Regular set':'Long set'
  for(let j=0;j<3;j++){
   const on=phase==='watch'&&j===cue
   pads[j](moves[j],on?'Remember':phase==='watch'?'Watch':'Dance',on,phase==='watch')
  }
  const act={free:round?'Resume':'Play',watch:'Skip demo',copy:'Watch again',ready:'Next round',done:'Encore',retry:'Replay'}
  action(act[phase],phase==='copy'?remaining+' left':phase==='watch'?'Memorize':
   phase==='retry'?'Same moves':best?'Best first try · '+best:clean?'First try':'Memory game')
 }
 function step(dt=0){
  ui.step()
  update()
  const q=min(1,max(0,(deck.beat-mark)/1.29)),ease=q*q*(3-2*q)
  const peak=sin(PI*q)
  player.side=move===0?-peak:move===2?peak:0
  player.jump=move===1?peak:0
  player.yaw=move===1?ease*PI*2:player.side*.326
  guest.step(dt,deck.beat)
 }
 function key(code,repeat){
  if(repeat||ui.key(code))return
  if(code==='Space'||code==='Enter')play()
  else if(code==='KeyR')replay()
  else if(code==='KeyN')reset()
  else if(code==='KeyH')switchSet()
  else{
   const j=['KeyA','KeyS','KeyD','ArrowLeft','ArrowDown','ArrowRight'].indexOf(code)
   if(j>=0)tap(j%3)
  }
 }
 refresh();step()
 return {step,key,pose:ui.pose,close(){ui.close();guest.show(false);player.yaw=player.side=player.jump=0}}
}

export function order(v,deck,glass,point){
 const ui=controls(v,deck,[
  [[9.714,1.505,7.412],[11.233,1.375,7.096],49],
  [[7.848,1.542,8.124],[10.366,1.44,6.705],59],
  [[9.24,1.63,8.73],[6.657,1.34,11.658],59]
 ],point)
 const choices=tonics.map((_,i)=>ui.pick(String(i+1),'Soda',()=>serve(i)))
 function refresh(){
  const current=tonics[glass.current]
  ui.caption('ManRay  /  Dominion Lounge',current?current[0]:'House sodas',
   current?current[1]+' on the bar. Try another or take in the room.':'Choose a house soda. V switches between the bar and lounge.')
  for(const [i,[name,recipe]]of tonics.entries())choices[i](name,recipe,i===glass.current)
 }
 function serve(i){
  glass.select(i)
  if(v.sound.enabled){
   v.sound.tone(1532,.038,.274,0,1527)
   v.sound.rush(5328,.95,.044,.51,.112)
   v.sound.tone(576,.026,.176,.37,744)
  }
  refresh()
 }
 function key(code,repeat){
  if(repeat||ui.key(code))return
  if(/^Digit[1-3]$/.test(code))serve(+code.slice(-1)-1)
 }
 refresh()
 return {step:ui.step,key,pose:ui.pose,close:ui.close}
}
