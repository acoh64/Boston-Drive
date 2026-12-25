import {actionBar,focus} from '../actions.js'
import {projector} from './plan.js'

import {targets,goalArea,controls} from './targets.js'
const key=pro=>'bd.phoenix.keeper.'+(pro?'fast':'regular')+'.2'

// Keep the physics and input clock independent of texture refreshes. The
// extra 190 ms after a choice is for the keeper's plant, push and reach.
// An early key warns the player but never consumes the actual save.
export function fiveKicks(random=Math.random,onEvent=()=>{}){
 const state={phase:'ready',time:0,saves:0,points:0,history:[],total:5,pro:false,practice:false,shot:null,warning:0}
 function phase(name){
  state.phase=name;state.time=0;state.warning=0
  onEvent(name,state)
 }
 function next(){
  const i=state.history.length
  const unused=targets.filter(z=>!state.history.some(q=>q.id===z.id))
  // Spread each five-shot round over the goal. Practice visits every
  // target once, in a shuffled order, with no timed record.
  const last=state.history[i-1]
  const varied=i>1&&last.lane===state.history[i-2].lane?unused.filter(q=>q.lane!==last.lane):unused
  const pool=varied.length?varied:unused
  const zone=pool[Math.floor(random()*pool.length)]
  state.shot={
   ...zone,run:.976+random()*.447,
   window:state.practice?.66:state.pro?.445-i*.025:.68-i*.045,
   y:zone.y+(random()-.5)*13,
   bend:(random()-.5)*58,reaction:null,choice:null
  }
  phase('run')
 }
 function start(pro=false,practice=false){
  state.practice=!!practice;state.total=practice?8:5
  state.pro=!!pro&&!state.practice;state.history=[];state.points=0;state.saves=0
  next()
 }
 function choose(id){
  const {shot,phase,time}=state
  if(phase==='run')state.warning=.336
  if(phase!=='flight'||time>shot.window||shot.choice!==null||!Number.isInteger(id)||!goalArea[id])return false
  shot.reaction=time;shot.choice=id
  return true
 }
 function advance(dt){
  while(dt>0&&state.phase!=='ready'&&state.phase!=='end'){
   const {phase:name,shot}=state
   // Show contact, then suspend the ball during the yellow cue. Never
   // consume a choice or advance into the result while the player reads.
   if(name==='flight'&&state.practice&&shot.choice===null){
    state.time=Math.min(.153,state.time+dt*.221)
    return
   }
   const length=name==='run'?shot.run:name==='flight'?shot.window+.19:1.386
   const step=Math.min(length-state.time,dt)
   state.time+=step;dt-=step;state.warning=Math.max(0,state.warning-step)
   if(state.time<length)break
   if(name==='run')phase('flight')
   else if(name==='flight'){
    shot.saved=shot.id===shot.choice
    if(shot.saved){
     state.saves++
     if(!state.practice)state.points+=1000+Math.round((1-shot.reaction/shot.window)*200)
    }
    state.history.push(shot)
    phase('result')
   }else if(state.history.length===state.total)phase('end')
   else next()
  }
 }
 return {state,start,choose,advance}
}

export function penalties(v,show,react){
 const board=fiveKicks(Math.random,onEvent),s=board.state
 const {x,d,y}=projector,aim=focus(v,[x,y,d-2.766],[x,y,d],46.2)
 const ui=actionBar(v,[],{pose:aim,hotkey,step:dt=>{board.advance(dt);draw()},close:()=>{status.remove?.();show(null)}})
 const status=document.createElement('div')
 status.setAttribute('role','status')
 status.setAttribute('aria-live','polite')
 status.setAttribute('aria-atomic','true')
 Object.assign(status.style,{position:'absolute',width:'1px',height:'1px',overflow:'hidden',clipPath:'inset(50%)'})
 v.ui.layer.append(status)
 const announce=text=>{status.textContent=text}
 const keys=controls(board)
 function early(){
  if(s.phase==='run'&&s.warning<=0)announce('Too early. Wait for the kick.')
 }
 function setPad(){
  ui.setButtons(targets.map(z=>[z.arrow,()=>{early();board.choose(z.id)}]))
  ui.row.classList.add('savePad')
  for(let i=0;i<targets.length;i++){
   const b=ui.row.children[i],z=targets[i]
   b.firstChild.textContent=z.key
   b.title=z.name+' ('+z.key+' or '+z.arrows+')'
   b.setAttribute('aria-label','Save '+b.title)
  }
 }
 function draw(){
  const target=s.phase==='flight'?s.shot.id:0
  const chosen=s.phase==='flight'||s.phase==='result'?s.shot.choice:0
  if(ui.target!==target||ui.chosen!==chosen){
   ui.target=target;ui.chosen=chosen
   if(s.phase!=='ready'&&s.phase!=='end')for(let i=0;i<targets.length;i++){
    const b=ui.row.children[i],id=targets[i].id
    b.classList.toggle('called',id===target)
    b.classList.toggle('chosen',id===chosen)
   }
  }
  show(s)
 }
 function rounds(replay){
  ui.row.classList.remove('savePad')
  const buttons=[
   [replay?!s.pro&&!s.practice?'Again':'Regular':'Kick off',()=>board.start()],
   [replay&&s.pro?'Again (fast)':'Faster',()=>board.start(true)],
   [replay&&s.practice?'Practice again':'Practice',()=>board.start(false,true)]
  ]
  if(replay)buttons.push(['Step back',v.done])
  ui.setButtons(buttons)
 }
 function read(){
  try{return Math.max(0,Number(localStorage.getItem(key(s.pro)))||0)}catch{return 0}
 }
 function onEvent(event){
  if(event==='run'&&!s.history.length){
   setPad()
   s.best=s.practice?0:read()
   announce(s.practice?'Practice. The ball waits for your move.':'Save three of five shots.')
  }
  if(event==='flight')announce('Dive '+s.shot.name+'. Press '+s.shot.key+'.')
  if(event==='result'){
   const outcome=s.shot.saved?'Saved.':s.shot.choice===null?'Too late.':'Wrong way.'
   announce(outcome+' '+s.saves+' of '+s.history.length+' stopped.')
  }
  if(event==='end'){
   if(!s.practice&&s.points>s.best){
    s.best=s.points
    try{localStorage.setItem(key(s.pro),String(s.points))}catch{}
   }
   if(!s.practice&&s.saves>=3)v.complete()
   announce((s.practice?'Practice over. ':s.saves>=3?'You won. ':'Full time. ')+s.saves+
    ' of '+s.total+' saved. '+(s.practice?'':s.points+' points. ')+'1 regular, 2 faster, 3 practice.')
   rounds(true)
  }
  react(event,s)
 }
 function hotkey(code,repeat){
  if(repeat)return true
  if(s.phase==='ready'||s.phase==='end'){
   if(['Space','Enter','KeyE'].includes(code)){board.start(s.pro,s.practice);return true}
   return false
  }
  const warn=s.phase==='run'&&s.warning<=0
  if(keys.input(code)&&warn)announce('Too early. Wait for the kick.')
  return true
 }
 s.best=read()
 rounds(false)
 announce('Save three of five. Space starts. 2 for a faster round, 3 for untimed practice.')
 show(s)
 return {...ui,board,status,reset:keys.reset}
}
