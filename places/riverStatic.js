import {clamp} from '../roads.js'
import {actionBar} from './actions.js'
import {lens} from './space.js'

// Three original sets. Each character is one eighth note in the band's
// clock. The same four stems drive the physical console and the challenge.
export const setList=[
 {name:'Lowell Line',key:'D',bpm:146,pattern:'drive',bars:[
  'Bm:B... -BAF','G:G..E D.E.','D:F..A ..FD','A:E..A -c.B',
  'Bm:B... -BAF','G:G..B .AG.','D:F..A ..de','A:c... A..-',
  'G:d..B g..B','A:c..A e..A','D:dffe ..d.','Bm:B.A. FA.-',
  'G:d..B g.f.','A:e... c..A','D:d.dc B.A.','D:F..A d...'
 ]},
 {name:'Static on the Pike',key:'G',bpm:119,pattern:'dance',bars:[
  'Em:-B.. -GBd','D:-A.. F.D.','C:-E.. -G.E','G:-d.d B...',
  'Em:-B.. -GBd','D:F..G A..d','C:ec.G E.G.','C:c... .---',
  'Em:e... B.GB','G:dG.B ..G.','Am:cA.- ec.A','C:c.eG c..-',
  'Em:e... B.GB','G:dG.B d..d','Am:e.c. A.A.','D:F..A d.A.'
 ]},
 {name:'Blue Hour at Weeks',key:'D',bpm:97,pattern:'shuffle',bars:[
  'G:B... AG.A','D:F.D. .-EF','Bm:BA.F ..BA','A:E... ..-F',
  'G:G..B .-AG','D:FA.d .-d.','A:cee. ..d.','A:A... .-Ac',
  'D:d... ..AF','Bm:B..d ...B','A:ce.d c.A.','G:G..A .-GB',
  'D:d... .-fe','Bm:dAB. ..AF','G:G... B..d','A:c.AE --A.'
 ]}
]
export const stems=['kit','bass','guitar','electric']
const labels=['Drums','Bass','Rhythm','Lead']
const calls=[
 ['guitar',3,9,'Bring up the lead guitar'],
 ['kick',0,4,'Ease off the drums'],
 ['low',1,10,'Push the bass up front'],
 ['rhythm',2,3,'Make room for the solo']
]
export function consoleGame(){
 const levels=[10,3,9,4],targets=[8,6,5,7]
 let index=-1,stage='line',timer=0,score=0,playing=false
 function next(){
  if(++index>=calls.length){
   stage='clear'
   targets.fill(null)
   return 'nice'
  }
  const [line,i,value]=calls[index]
  targets.fill(null)
  targets[i]=value
  timer=10-index
  stage='cue'
  return line
 }
 function sound(){
  return Object.fromEntries(stems.map((id,i)=>[id,levels[i]===0?0:2**((levels[i]-7)/3.858)]))
 }
 function correct(){return targets.every((v,i)=>v===null||levels[i]===v)}
 function submit(){
  if(stage==='free'||stage==='clear'||stage==='late')return
  if(!correct()){
   if(stage==='cue')timer=Math.max(0,timer-.85)
   return 'again'
  }
  if(stage==='cue')score+=Math.round(50+10*timer)
  playing=true
  return next()
 }
 function step(dt){
  if(!playing||stage!=='cue')return
  timer=Math.max(0,timer-dt)
  if(timer===0){stage='late';return 'again'}
 }
 function free(){stage='free';targets.fill(null);playing=false}
 function set(i,k){levels[i]=clamp(Math.round(k),0,11)}
 return {levels,targets,correct,free,step,submit,sound,set,
  get stage(){return stage},get score(){return score},get timer(){return timer},get index(){return index},
  get label(){return stage==='cue'?calls[index][3]:stage==='free'?'Free mix':stage==='line'?'Sound check':stage==='late'?'Missed the cue':'Show mixed'}}
}

export function mixShow(v,band,mix){
 let menu='',state=consoleGame(),select=0,refresh='',drag=0,held=0,hold=0
 const levels=mix.levels
 const palette=['#e39d7a','#6fc3d7','#dc90b3','#a6cf83']
 const div=document.createElement('section')
 div.className='soundDesk'
 function cue(s){
  if(!s)return
  v.say('tsq_'+s,true)
  if(s==='nice')v.complete()
 }
 function reset(){
  state=consoleGame()
  select=0;refresh=''
  cue('desk')
 }
 function send(){
  if(state.stage==='clear'||state.stage==='late')reset()
  else if(state.stage==='free')band.set(band.index+1)
  else cue(state.submit())
  refresh=''
 }
 function toggle(){
  if(state.stage==='free')reset()
  else{state.free();refresh='';v.g.dialogue?.stop()}
 }
 function move(d){
  state.set(select,state.levels[select]+d)
  v.sound.click?.()
 }
 function hotkey(code,repeat){
  const d=code==='ArrowRight'||code==='KeyD'?1:code==='ArrowLeft'||code==='KeyA'?-1:0
  const h=code==='ArrowUp'||code==='KeyW'?1:code==='ArrowDown'||code==='KeyS'?-1:0
  if(repeat)return true
  if(d){select=(select+d+4)%4;held=0}
  else if(h){held=h;hold=.34;move(h)}
  else return false
  return true
 }
 const ui=actionBar(v,[],{pose:cam=>lens(cam,v.plan,[3.866,1.858,35.267],[8.726,2.222,22.291],58),
  hotkey,step,close(){
   mix.active=false
   levels.fill(7)
   v.g.dialogue?.stop()
  }})
 ui.title.append(div)
 ui.title.className='counterTitle audioPanel'
 mix.active=true
 const sliders=labels.map((label,i)=>{
  const unit=document.createElement('div')
  unit.style.setProperty('--accent',palette[i])
  unit.innerHTML='<span></span><section class="rail"><i></i><b></b></section><output></output>'
  const rail=unit.querySelector('.rail')
  unit.querySelector('span').textContent=label
  const input=document.createElement('input')
  input.type='range';input.min=0;input.max=11;input.step=1
  input.setAttribute('aria-label',label+' level')
  input.onpointerdown=e=>{select=i;held=0;drag=e.pointerId}
  input.onpointerup=()=>{drag=0;input.blur()}
  input.onpointercancel=()=>{drag=0}
  input.onfocus=()=>{select=i}
  input.onkeydown=e=>{if(e.key.startsWith('Arrow')||e.key===' ')e.preventDefault()}
  input.oninput=()=>{select=i;state.set(i,Number(input.value))}
  rail.append(input)
  div.append(unit)
  return {unit,input,target:unit.querySelector('i'),meter:unit.querySelector('b'),out:unit.querySelector('output')}
 })
 ui.reset=()=>{held=0;drag=0}
 ui.release=code=>{if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(code))held=0}
 function step(dt){
  if(held&&!drag){
   hold-=dt
   if(hold<=0){move(held);hold=.148}
  }
  cue(state.step(dt))
  const {timer,index,score,stage,targets}=state
  const ready=state.correct(),watch=Math.ceil(timer*10)
  const stamp=[stage,ready,watch,band.index,v.sound.enabled].join('/')
  if(stamp!==refresh){
   const finished=stage==='late'||stage==='clear'
   const title=stage==='cue'?'Cue '+(index+1)+' / 4   ·   '+(watch/10).toFixed(1)+' s':stage==='line'?band.song.name:
    stage==='free'?band.song.name:score+' pts'
   const help=stage==='line'?'Match the gold marks. Drag the faders or use ← → and ↑ ↓. Space checks your mix.':
    stage==='cue'?'Adjust the marked fader, then press Space.':
    stage==='free'?'← → channels   /   ↑ ↓ levels   /   F sound':
    stage==='clear'?'Four cues nailed. Stay to mix the next song.':'Run the sound check again to restart the set.'
   ui.setTitle(state.label,help,title)
   const next=stage+v.sound.enabled
   if(menu!==next)ui.setButtons([[finished?'Try again':stage==='free'?'Next song':stage==='line'?'Start set':'Send mix',send],
    [stage==='free'?'Challenge':'Free mix',toggle],[v.sound.enabled?'Mute':'Sound on',()=>v.listen()],['Step away',v.done]])
   menu=next;refresh=stamp
  }
  for(let i=0;i<4;i++){
   const {unit,input,target,meter,out}=sliders[i],goal=targets[i],val=state.levels[i]
   levels[i]=val
   if(+input.value!==val)input.value=val
   const right=goal===val
   unit.className=(select===i?'selected ':'')+(right?'on':'')
   target.hidden=goal===null
   if(goal!==null)target.style.bottom='calc(10px + (100% - 20px) * '+goal/11+')'
   const pulse=Math.max(0,Math.cos(band.beat*6.2832*(i===3?.5:1)+i*.463))
   meter.style.height=(val/11*(.56+pulse*.382)*100).toFixed(2)+'%'
   const display=(val===0?'Off':String(val))+(right?' ✓':goal!==null?' / '+goal:'')
   if(out.textContent!==display){
    out.textContent=display
    input.setAttribute('aria-valuetext',val+' of 11'+(goal!==null?', target '+goal:''))
   }
  }
  mix.gains=state.sound()
 }
 cue('desk')
 step(0)
 return Object.assign(ui,{getState:()=>state})
}
