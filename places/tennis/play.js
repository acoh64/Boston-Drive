import * as T from 'three'
import {courts} from './plan.js'
import {disposeObject} from '../../raceMarks.js'
import {lens} from '../space.js'

const {max,min,ceil,exp,abs}=Math
function indicators(v,x){
 const root=new T.Group()
 v.group.add(root);root.position.x=x
 const disc=(inside,outside,tone)=>{
  const geo=new T.RingGeometry(inside,outside,48).rotateX(-Math.PI/2)
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:tone,transparent:true,opacity:.85,depthWrite:false}))
  m.position.y=.027;root.add(m);return m
 }
 const landing=disc(.309,.378,0xfafcff),aim=disc(.51,.623,0xdafa46)
 const bull=disc(0,.141,0xeaff84),guide=disc(.427,.494,0x84e7fc),me=disc(.438,.497,0xd9f480)
 const fill=disc(.01,.479,0xe2fc4f)
 fill.material.opacity=.134
 const pin=new T.Sprite(new T.SpriteMaterial({color:0xdffa57,depthWrite:false,transparent:true}))
 pin.scale.set(.053,.445,1)
 root.add(pin)
 const trail=new T.InstancedMesh(new T.SphereGeometry(.042,7,6),new T.MeshBasicMaterial({
  color:0xecff76,transparent:true,opacity:.388,depthWrite:false}),9)
 trail.frustumCulled=false;trail.name='Ball · short flight trail'
 root.add(trail)
 const frame=new T.Object3D(),pos={}
 function draw(game){
  const path=game.path
  const elapsed=game.time-game.started
  trail.count=0
  const serving=(game.phase==='ready'||game.phase==='toss')&&game.server===0
  const returning=game.phase==='flight'&&game.receiver===0
  const hit=game.phase==='flight'&&game.receiver===1&&elapsed<path.bounce
  landing.visible=returning&&elapsed<path.bounce+.14
  guide.visible=returning&&(!game.assist||game.free)&&!game.beaten
  me.visible=game.phase!=='over'
  const p=game.players[0]
  me.position.set(p.x,.027,p.z)
  me.material.color.setHex(game.assist?0xa7dfed:0xe5f97f)
  if(landing.visible){
   const q=path.bounceAt
   landing.position.set(q.x,.032,q.z)
   landing.scale.setScalar(1+min(1,max(0,path.bounce-elapsed)))
  }
  if(guide.visible){
   const q=path.contact
   guide.position.set(q.x-(q.x<p.x?-.77:.89)*p.scale,.031,q.z+.363*p.scale)
  }
  aim.visible=pin.visible=bull.visible=fill.visible=serving||returning||hit||game.phase==='toss'||game.phase==='ready'
  if(aim.visible){
   const q=hit?path.bounceAt:game.target(serving)
   aim.position.set(q.x,.036,q.z)
   bull.position.copy(aim.position);fill.position.copy(aim.position)
   pin.position.set(q.x,.262,q.z)
   aim.material.color.setHex(game.locked||hit?0xf3ffbe:0xdafb41)
   fill.material.opacity=.11+.32*game.power
  }
  if(path&&game.phase==='flight'&&elapsed>0){
   for(let i=0;i<9;i++){
    const t=elapsed-(i+1)*.0051
    if(t<0)break
    path.at(t,pos)
    frame.position.set(pos.x,pos.y,pos.z)
    frame.scale.setScalar((1-i*.09)*(1.08-.031*pos.z))
    frame.updateMatrix();trail.setMatrixAt(trail.count++,frame.matrix)
   }
   trail.instanceMatrix.needsUpdate=true
  }
 }
 return {draw,close(){disposeObject(root)}}
}

function matchPanel(ui,training,court){
 ui.className='tennisLive'
 ui.innerHTML=`<section class="courtScore">
  <div>MIT Club Tennis <b>CT ${String(court+1).padStart(2,'0')}</b></div>
  <div><i></i><strong>${training?'Returns':'You'}</strong><em></em></div>
  <div><i></i><strong>${training?'Best rally':'Engineers'}</strong><em></em></div>
  <small></small>
 </section>
 <div class="courtCenter"><b></b><h2></h2><p></p></div>
 <section class="courtCoach">
  <div><b></b><span>Aim</span></div>
  <button class="courtPrompt" data-code="Space"><small></small><strong></strong><i><span></span></i></button>
  <div><b></b><span>Pace</span></div>
 </section>
 <div class="courtTip">
  <div aria-label="Move using the arrow keys"><kbd>← ↑ ↓ →</kbd> Move</div>
  <button data-code="KeyA"><kbd>A</kbd> Left</button><button data-code="KeyD"><kbd>D</kbd> Right</button>
  <button data-code="KeyW"><kbd>W</kbd> Deep</button><button data-code="KeyS"><kbd>S</kbd> Short</button>
  <button data-code="KeyR"><kbd>R</kbd> Restart</button>
 </div>
 <div class="courtModes">
  <button data-code="KeyH" aria-pressed="true"><kbd>H</kbd> Auto chase <span>On</span></button>
  <button data-code="${training?'Digit1':'Digit2'}"><kbd>${training?1:2}</kbd> ${training?'Play singles':'Rally practice'}</button>
 </div>`
 const [score,center,coach,tip,modes]=ui.children
 const [,you,them,summary]=score.children
 const [direction,key,stroke]=coach.children
 const [cue,command,meter]=key.children
 const [kicker,heading,detail]=center.children
 const chase=modes.firstElementChild
 const set=(node,text)=>{if(node.textContent!==String(text))node.textContent=text}
 function point(left,right,server,message){
  set(you.lastChild,left);set(them.lastChild,right)
  you.classList.toggle('serving',server===0);them.classList.toggle('serving',server===1)
  set(summary,message)
 }
 function call(a='',b,c){
  center.hidden=!b
  if(b){set(kicker,a);set(heading,b);set(detail,c)}
 }
 function output(a,b,state){
  set(cue,a);set(command,b)
  if(key.dataset.state!==state)key.dataset.state=state
 }
 function display(game,held){
  const {locked,holding,power,assist,phase,receiver}=game
  const x=locked?.aim??game.aim,k=locked?.choice??game.choice
  const aiming=x===-1?'Left':x===1?'Right':'Center'
  const depth=k==='deep'?'Deep':k==='short'?'Short':''
  set(direction.firstChild,depth?aiming+' · '+depth:aiming)
  const pct=Math.round(15+85*power)
  const active=holding||!!locked
  const away=phase==='flight'&&receiver===1
  set(stroke.firstChild,active||away?pct+'%':'—')
  meter.hidden=!active
  if(active)meter.firstChild.style.width=pct+'%'
  if(chase.getAttribute('aria-pressed')!==String(assist)){
   chase.setAttribute('aria-pressed',String(assist));set(chase.lastChild,assist?'On':'Off')
  }
  for(const b of tip.children)b.classList.toggle('pressed',held.has(b.dataset.code))
 }
 return {call,point,output,display,buttons:ui.querySelectorAll('button[data-code]')}
}

// Arrows move independently of WASD. Commit one stroke per physical
// press, even on a keyboard with repeat enabled or after a lost focus.
export function tennisControls(game,switchMode=()=>{}){
 const held=new Set()
 const shot=k=>k==='Space'||k==='KeyE'||k==='Enter'
 const swing=()=>held.has('Space')||held.has('KeyE')||held.has('Enter')
 function send(){
  game.steer(+held.has('ArrowRight')-held.has('ArrowLeft'),+held.has('ArrowDown')-held.has('ArrowUp'))
  const depth=+held.has('KeyW')-held.has('KeyS')
  game.input(+held.has('KeyD')-held.has('KeyA'),depth>0?'deep':depth<0?'short':'drive')
 }
 function clear(){held.clear();game.clear()}
 function key(k,repeat=false){
  if(repeat||held.has(k))return
  if(k==='KeyR'){clear();game.reset();return}
  if(k==='KeyH'){game.help(!game.assist);return}
  if(k==='Digit2'||k==='Digit1'){
   const id=k==='Digit2'?'rally':'tiebreak'
   if(id!==game.mode)switchMode(id)
   return
  }
  if(shot(k)){
   if(game.phase==='over'){clear();game.reset()}
   if(!swing())game.charge()
  }
  held.add(k)
  if(!shot(k))send()
 }
 function release(k){
  if(!held.delete(k))return
  if(shot(k)){if(!swing())game.release()}
  else send()
 }
 return {key,release,held,clear}
}
function bind(buttons,controls){
 for(const b of buttons){
  const k=b.dataset.code
  b.onpointerdown=e=>{
   if(e.button!==0)return
   e.preventDefault()
   b.setPointerCapture(e.pointerId)
   controls.key(k)
  }
  b.onpointerup=b.onlostpointercapture=b.onpointercancel=()=>controls.release(k)
  b.onclick=e=>{
   if(e.detail===0){controls.key(k);controls.release(k)}
   b.blur()
  }
 }
}

export function pointGame(v,team,mode){
 const training=mode==='rally'
 const panel=matchPanel(v.ui.layer,training,team.index)
 const origin=courts[team.index],visual=indicators(v,origin)
 let trackX=0,trackZ=0
 function signal(what,data){
  if(what==='point'&&data.i===0&&!training)v.sound.bell()
  if(what==='match'&&data.i===0||what==='ten')v.complete()
 }
 const game=team.play(mode,signal)
 const controls=tennisControls(game,id=>v.play(v.plan.menu.find(s=>s.id===id)))
 bind(panel.buttons,controls)
 const goal=training?'10 returns in a row':'First to 7 • Win by 2'
 function step(dt){
  const {phase,players,score,server,receiver,path,rally,winner,holding,locked}=game
  const near=players[0]
  trackX+=(.499*near.x+.062*game.ball.x-trackX)*(1-exp(-dt*5.446))
  trackZ+=(max(0,near.z-12.72)-trackZ)*(1-exp(-dt*5.73))
  visual.draw(game)
  const n=ceil(rally*.5)
  const mx=max(...score),diff=abs(score[1]-score[0])
  const cue=training?goal:mx>=6&&diff>0?'Match point':mx>=6&&diff===0?'All square • Win by 2':goal
  const show=phase!=='flight'?cue:path.mph+' mph  ·  '+(path.service?'Serve':rally+' stroke'+(rally!==1?'s':''))
  if(training)panel.point(n,game.best,-1,show)
  else panel.point(...score,server,show)
  panel.display(game,controls.held)
  const command=panel.output
  if(phase==='ready'&&!mx){
   panel.call(training?'Practice • 10 returns':'Singles tiebreak • Win by two',training?'Keep the rally going':'First to seven',
    'Move with the arrows. Aim with WASD. Tap Space for a soft shot or hold for more pace.')
  }else if(phase==='over'){
   const won=winner===0
   panel.call('Final  ·  '+score.join(' – '),won?'You win':'Engineers win',won?'Tiebreak complete.':'Try alternating deep shots and short angles.')
  }else panel.call()
  if(phase==='ready')command(server===0?'Your serve':'Receive serve',server===0?'Space  ·  Serve':'Space  ·  Start','start')
  else if(phase==='miss')command('Ball away',receiver===0?'Missed it':'Winner','wait')
  else if(phase==='over')command('New tiebreak','Space  ·  Replay','start')
  else if(phase==='break'){
   const playerWon=game.lastWinner===0
   const text=training?n+' return'+(n===1?'':'s'):playerWon?'Your point':'Engineers point'
   command(game.cause,text,playerWon?'good':'wait')
  }else if(locked)command('Aim locked',phase==='toss'?'Serve ready':'Shot ready','good')
  else if(holding)command(game.power>=1?'Full pace':'Building pace','Release Space','charge')
  else if(phase==='toss')command('Watch the serve','Get ready','wait')
  else if(game.beaten)command('Open court','Passing shot','good')
  else if(receiver===1)command(game.reads>=2?'They know your angle':'Across the net',game.reads>=2?'Change sides':'Get ready','wait')
  else if(controls.held.has('Space'))command('New shot','Release & tap','safe')
  else command('Incoming  ·  Aim with WASD','Space  ·  Return','start')
 }
 function pose(cam){
  // Clip the fence behind the camera while keeping both baselines clear.
  const z=23.36+trackZ,x=origin+trackX,h=7.079
  const n=5.76+trackZ
  lens(cam,v.plan,[x,h,-z],[x,.68,-n],max(48.7,min(82,50.627/cam.aspect)),8.14+trackZ*.948)
 }
 step(0)
 return {game,step,pose,key:controls.key,release:controls.release,reset:controls.clear,close(){
  controls.clear();visual.close();team.close()
 }}
}
