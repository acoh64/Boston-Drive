import * as T from 'three'
import {clamp} from '../../roads.js'
import {angle} from '../../sim.js'
import {lens} from '../space.js'
import {match,options,planShot} from './match.js'
import {bed,trace,R} from './cloth.js'
import {table,marbles,aids,tableX,depth,ballColors} from './table.js'

const {cos,sin,PI,atan2,hypot,min,max,round,atan,exp}=Math
const fps=1.37
function emblem(n){
 return '<i class="pearl '+(n>8?'striped':'')+'" style="--coat:'+ballColors[n>8?n-8:n]+'"><b>'+n+'</b></i>'
}
const note=['Open table','Solids','Stripes']
const welcome='<small>PROSPECT STREET &nbsp; / &nbsp; 7 FT</small><h2>Eight ball</h2>'
const rules='<p>Sink a ball to stay at the table. The first legal pot <b>after the break</b> decides solids and stripes. Clear yours and then sink the eight to win.</p><p>Hit your group first and pocket a ball or touch a rail. A foul gives the other player the cue ball anywhere. Scratch on the eight while sinking it, or sink it early, and you lose.</p>'
function clacks(sound){
 const stamp={}
 return (kind,k,x,z)=>{
  if(!sound.enabled)return
  const t=sound.time,g=min(1,.067+Math.sqrt(k)*.41),pan=-z*.61
  if(t-(stamp[kind]??-1)<(kind==='ball'?.012:.028))return
  stamp[kind]=t
  if(kind==='pot'){
   sound.tone(278,.23*g,.174,0,137,'triangle',pan)
   sound.rush(389,1.44,.5*g,.237,.041,pan)
   sound.tone(716,.086*g,.096,.169,539,'sine',pan)
   sound.rush(587,1.2,.24*g,.342,.197,pan)
  }else if(kind==='rail'){
   sound.tone(181,.098*g,.11,0,98,'triangle',pan)
   sound.rush(417,1.63,.4*g,.117,.003,pan)
  }else{
   const f=kind==='ball'?1360:760
   for(const [n,amp,d] of [[1,.128,.07],[2.38,.084,.034],[.43,.049,.098]])sound.tone(f*n,amp*g,d,0,f*n*.926,'sine',pan,.0007)
   sound.rush(f*2,2.14,.36*g,.065,0,pan)
  }
 }
}
function controls(){
 return '<div class="poolAim"></div><div class="poolBar"><div></div><strong></strong><div></div></div>'+
  '<div class="ballHand">Ball in hand &nbsp; · &nbsp; Click the cloth or use WASD &nbsp; · &nbsp; Enter to set</div>'+
  '<div class="poolDock"><button data-fn="cam">Cue view <kbd>C</kbd></button><button data-fn="tip">Hint <kbd>H</kbd></button>'+
  '<label>Power <input type="range" min="3" max="100" value="100" aria-label="Shot power"><output>100%</output></label>'+
  '<button class="stroke" data-fn="shoot">Shoot <kbd>Space</kbd></button>'+
  '<button data-fn="spin" aria-label="Adjust cue spin"><span><em></em></span>Spin</button><button data-fn="rules">Rules</button></div>'+
  '<div class="poolHelp"></div>'
}
export function billiards(v,K,cx=tableX,d=depth){
 const prologue=welcome.replace('PROSPECT STREET',v.plan.short?.toUpperCase()||'PROSPECT STREET')
 table(K,cx,d)
 const group=new T.Group()
 group.name='Coin table · felt plane';group.position.set(cx,bed,-d)
 v.group.add(group)
 const arrange=marbles(group,K),tool=aids(group),hit=clacks(v.sound)
 let game=match(),result=null,active=false,pending=false
 arrange(game.balls)
 function open(){
  const ui=v.ui.layer
  ui.className='billiards'
  const keys=new Set()
  let aim=.001,power=1,english=0,follow=0,pull=0,wind=0
  let onCloth=false,running=false,low=false,auto=0,help=0
  let aiming=false,spinning=false,selected=null,guide=0,msg=''
  let tip,back,readout,banner,players,hand,move,charge,helpLine,camera,spin,shoot,ball
  const caster=new T.Raycaster(),project=new T.Vector3()
  active=true
  const cue=()=>game.balls[0]
  function view(){
   low=!low
   if(low)onCloth=false
   reset()
   back.innerHTML=(low?'Overhead':'Cue view')+' <kbd>C</kbd>'
   hud()
  }
  function flash(text,time=2.2){
   help=time;msg=text
   hud()
  }
  function reset(){
   keys.clear();aiming=spinning=false
  }
  function placement(){
   onCloth=game.hand&&!game.bot
   if(onCloth&&low)view()
  }
  function trim(p){
   power=clamp(p,.03,1)
   const pct=round(power*100)
   charge.value=pct;readout.value=pct+'%'
   charge.style.setProperty('--pull',pct+'%')
  }
  function tilt(x,y){
   const r=max(1,hypot(x,y))
   english=x/r;follow=y/r
   spin.style.setProperty('--sx',(english*11.5)+'px')
   spin.style.setProperty('--sy',(-follow*11.5)+'px')
   spin.title=hypot(x,y)>.036?'Double-click to center':'Drag the white ball to set top, draw or side spin'
  }
  function spinTip(e){
   const r=ball.getBoundingClientRect()
   tilt((e.clientX-r.left-r.width/2)/12,(r.top+r.height/2-e.clientY)/12)
  }
  function seat(i){
   const k=game.group(i),balls=game.balls.filter(b=>b.id&&b.id!==8&&!b.out&&(!k||(k===1?b.id<8:b.id>8)))
   const title=!balls.length?'Eight':game.solo?balls.length+' left':note[k]
   return '<b>'+game.players[i]+'</b> <small>'+title+'</small>'+
    (!balls.length?emblem(8):!k?'':balls.map(b=>emblem(b.id)).join(''))
  }
  function hud(){
   if(!running)return
   const bot=game.bot,rolling=game.rolling||wind>0
   const waiting=bot||rolling
   players[0].innerHTML=seat(0)
   players[1].innerHTML=game.solo?'<b>'+game.shots+' shots</b>':seat(1)
   players.forEach((el,i)=>el.classList.toggle('shooting',game.turn===i))
   const action=!game.shots?'Your break':game.solo?'Practice':game.turn===1?'Dom’s shot':'Your shot'
   banner.textContent=help>0?msg:rolling?'In play':onCloth?'Ball in hand':game.mode==='pair'?
    game.players[game.turn]+(!game.shots?' breaks':' to shoot'):action
   hand.hidden=!onCloth
   helpLine.innerHTML=game.bot?'Dom is lining up a shot':rolling?'Hold Shift to speed up':onCloth?
    'Move away from the other balls before setting the cue':
    (low?'← → Aim &nbsp; · &nbsp; Shift for precision':'Click to aim &nbsp; · &nbsp; ← → Fine aim')+
    ' &nbsp; · &nbsp; ↑ ↓ Power &nbsp; · &nbsp; Drag to set spin &nbsp; · &nbsp; R Rerack'+(game.hand?' &nbsp; · &nbsp; M Move ball':'')
   for(const b of [charge,tip,shoot,spin])b.disabled=waiting
   back.disabled=bot||onCloth||wind>0
   shoot.innerHTML=onCloth?'Set ball <kbd>Enter</kbd>':'Shoot <kbd>Space</kbd>'
   ui.classList.toggle('placing',onCloth)
  }
  function play(mode){
   if(mode!=='resume'){
    game=match(mode);pending=true;result=null
    if(game.mode==='dom')v.say('dom_rack',true)
    arrange(game.balls)
   }
   running=true;reset();wind=help=auto=guide=0
   ui.innerHTML=controls()
   const find=q=>ui.querySelector(q),fn=q=>find('[data-fn='+q+']')
   banner=find('.poolBar strong');players=Array.from(ui.querySelectorAll('.poolBar>div'))
   hand=find('.ballHand');move=find('.poolAim');helpLine=find('.poolHelp')
   readout=find('output');charge=find('input');spin=fn('spin');ball=spin.querySelector('span')
   tip=fn('tip');back=fn('cam');shoot=fn('shoot')
   back.onclick=view;tip.onclick=suggest;shoot.onclick=fire
   fn('rules').onclick=()=>menu(true)
   charge.oninput=()=>trim(Number(charge.value)/100)
   spin.onpointerdown=e=>{if(!allowed())return;spin.setPointerCapture(e.pointerId);spinning=true;spinTip(e)}
   spin.onpointermove=e=>{if(spinning)spinTip(e)}
   spin.onlostpointercapture=()=>{spinning=false}
   spin.ondblclick=()=>tilt(0,0)
   move.onpointerdown=e=>{
    if(!allowed())return
    if(onCloth){
     if(mouseAim(e)){onCloth=false;help=0;hud()}
     else flash('Choose a clearer spot')
    }else{
     move.setPointerCapture(e.pointerId);aiming=true;mouseAim(e,true)
    }
   }
   move.onpointermove=e=>{if(aiming&&allowed())mouseAim(e)}
   move.onlostpointercapture=()=>{aiming=false}
   low=false;tilt(0,0)
   setup()
  }
  function menu(rulesOnly=false){
   running=false;reset();tool.hide()
   const resume=pending&&game.winner<0
   const win=game.winner>=0
   ui.classList.remove('placing')
   const message=win?(game.solo?'Table cleared':game.players[game.winner]+(game.mode==='pair'||game.winner?' wins':' win')):''
   const desc=win?'<p><b>'+game.shots+' shots.</b> '+(result?.foul?result.foul+' on the eight.':result?.k!==8?'The eight went in too early.':'Eight in the pocket.')+'</p>':''
   const html=rulesOnly?'':[['dom','1','Take on Dom'],['pair','2','Two players'],['solo','3','Practice']].map(([mode,k,text])=>
    '<button data-mode="'+mode+'"><kbd>'+k+'</kbd>'+text+'<span>→</span></button>').join('')
   ui.innerHTML='<div class="rackStart">'+(win?'<small>GAME OVER</small><h2>'+message+'</h2>':prologue)+
    (rulesOnly?rules:'')+desc+
    (resume?'<button data-mode="resume"><kbd>↵</kbd>Resume game<span>→</span></button>':'')+
    html+(win||rulesOnly?'':'<p>Click to aim. Set power with ↑ ↓ and press Space to shoot. Use H to see a shot.</p>')+'</div>'
   for(const b of ui.querySelectorAll('[data-mode]'))b.onclick=()=>play(b.dataset.mode)
  }
  function setup(){
   if(game.winner>=0){menu();return}
   placement();tilt(0,0)
   selected=null;guide=0;pull=0
   if(!game.rolling){
    const q=options(game)[0]
    // Begin by aiming at an actual ball. Use H to line up a cut.
    if(!game.shots)aim=.001
    else if(q){
     const b=game.balls[q.id]
     aim=atan2(b.x-cue().x,cue().z-b.z)
    }
    trim(!game.shots?1:.413)
    if(game.bot){
     selected=planShot(game)
     auto=1.785
     trim(selected.power)
    }
   }
   hud()
  }
  function allowed(){return running&&!game.rolling&&!game.bot&&wind<=0}
  function suggest(){
   if(!allowed())return
   if(onCloth)onCloth=false
   const a=options(game),s=a[guide++%min(5,a.length)]
   aim=s.angle;trim(s.power);tilt(0,0)
   flash(s.kind+'  ·  '+s.id+' ball')
  }
  let originX,originAim
  function mouseAim(e,start=false){
   if(!camera)return false
   if(low){
    if(start){originX=e.clientX;originAim=aim}
    aim=originAim+(e.clientX-originX)*.003
    return true
   }
   const r=move.getBoundingClientRect()
   camera.updateMatrixWorld()
   caster.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},camera)
   const ray=caster.ray,t=(v.plan.y+bed+R-ray.origin.y)/ray.direction.y
   const p=ray.at(t,project),local=v.plan.local(p.x,p.z)
   const x=local.a-cx,z=d-local.d
   if(onCloth)return game.move(x,z)
   const a=x-cue().x,b=z-cue().z
   if(hypot(a,b)>.013)aim=atan2(a,-b)
   return true
  }
  function fire(){
   if(!allowed())return
   if(onCloth){onCloth=false;help=0;hud();return}
   wind=.174;help=0;reset();hud()
  }
  function key(code,rep){
   if(!running){
    if(rep)return
    const mode=['Digit1','Digit2','Digit3'].indexOf(code)
    if(mode!==-1)ui.querySelector('[data-mode='+['dom','pair','solo'][mode]+']')?.click()
    else if(code==='Space'||code==='Enter'||code==='KeyE')ui.querySelector('button').click()
    return
   }
   if(rep)return
   keys.add(code)
   if(code==='KeyC'&&!back.disabled)view()
   if(code==='KeyR')menu()
   if(code==='KeyH')suggest()
   if(!allowed())return
   if(code==='KeyM'&&game.hand){
    if(low)view()
    onCloth=!onCloth;hud()
   }
   if(code==='Enter'||code==='Space'||code==='KeyE')fire()
   if(code==='ArrowLeft'||code==='ArrowRight')aim+=code==='ArrowRight'?.00112:-.00112
   if(code==='ArrowUp'||code==='ArrowDown')trim(power+(code==='ArrowUp'?.01:-.01))
   if(code==='KeyX')tilt(0,0)
  }
  let keyTime=0
  function pointer(dt){
   const right=+keys.has('ArrowRight')-keys.has('ArrowLeft'),up=+keys.has('ArrowUp')-keys.has('ArrowDown')
   const x=+keys.has('KeyD')-keys.has('KeyA'),y=+keys.has('KeyW')-keys.has('KeyS')
   const fine=keys.has('ShiftLeft')||keys.has('ShiftRight')
   keyTime=right||x||up||y?keyTime+dt:0
   if(onCloth){
    const step=dt*(fine?.176:.738)
    game.move(cue().x-(y||up)*step,cue().z-(x||right)*step)
   }else{
    if(x||right&&keyTime>.116)aim+=dt*(right||x)*(fine?.039:min(1.919,.058+keyTime**2*1.359))
    if(up||y)trim(power+dt*(up||y)*(fine?.081:.464))
   }
  }
  function settle(r){
   const human=game.mode==='dom'&&r.who===0
   if(game.winner>=0){
    if(game.mode!=='dom'||!game.winner)v.complete()
    if(game.mode==='dom')v.say(game.winner?'dom_won':'dom_lost',true)
    result=r;pending=false;menu()
    return
   }
   setup()
   const tag=game.players[r.turn],possess=tag==='You'?'Your':tag+'’s'
   if(r.foul){
    flash(r.foul+(game.bot?'  ·  Dom has the cue':'  ·  Ball in hand'))
    if(human&&(r.scratch||r.first===8))v.say(r.scratch?'dom_scratch':'dom_eight')
   }else{
    const ids=r.drops.filter(id=>id&&id!==8)
    if(human&&r.keep&&!r.brk&&(r.bank||game.shots%4===3))v.say(r.bank?'dom_bank':'dom_nice')
    if(r.claim)flash((tag==='You'?'You have ':tag+' has ')+note[r.claim].toLowerCase())
    else if(r.eight)flash(game.solo?'Clear the others first':'Eight respotted')
    else if(ids.length)flash('Pocketed '+ids.join(', ')+'  ·  '+(r.keep?'Shoot again':possess+' turn'))
    else if(!game.solo)flash(possess+' turn',1.34)
   }
  }
  function step(dt){
   if(!running)return
   const fast=keys.has('ShiftLeft')||keys.has('ShiftRight')
   if(help>0&&(help-=dt)<=0)hud()
   if(game.rolling){
    const tick=dt*(fast?3.74:fps)
    const who=game.turn,needed=game.shot.k
    const r=game.step(tick,hit)
    arrange(game.balls,tick)
    if(r)settle({...r,k:needed,who})
    return
   }
   if(wind>0){
    wind-=dt
    if(wind<=0){
     game.shoot(aim,power,english,follow)
     tool.hide();hit('stroke',power*5,cue().x,cue().z)
     hud();return
    }
   }else if(game.bot){
    auto-=dt*(fast?2.75:1)
    aim=angle(aim+angle(selected.angle-aim)*(1-exp(-dt*5.236)))
    if(auto<=0){aim=selected.angle;wind=.171}
   }else pointer(dt)
   pull=wind>0?power*min(1,wind/.129)**1.59:pull+(.034-pull)*(1-exp(-dt*18.9))
   const c=cue(),ray=trace(game.balls,c.x,c.z,sin(aim),-cos(aim))
   tool.show(c,aim,ray,pull,english,follow,onCloth,game.valid(ray.ball?.id),!game.bot&&!onCloth)
   arrange(game.balls,dt)
  }
  function pose(cam){
   camera=cam
   if(!running){
    lens(cam,v.plan,[cx+1.606,1.624,d-2.063],[cx-.625,.898,d+.562],max(48,73/cam.aspect))
   }else if(low&&!game.rolling&&!game.bot){
    const c=cue(),u=sin(aim),w=-cos(aim)
    const dist=.72
    lens(cam,v.plan,[cx+c.x-dist*u,bed+.389,d-c.z+dist*w],[cx+c.x+.432*u,bed+.067,d-c.z-.432*w],44)
   }else{
    const h=1.847
    lens(cam,v.plan,[cx+h*.009,bed+h,d],[cx,bed,d],360/PI*atan(max(.994,1.492/cam.aspect)/h))
   }
  }
  menu()
  return {pose,key,step,reset,release(code){keys.delete(code)},close(){
   active=false;tool.hide()
   v.g.dialogue?.active?.startsWith('dom_')&&v.g.dialogue.stop()
  }}
 }
 function step(dt){
  if(active||!game.rolling)return
  const k=game.shot.k
  const r=game.step(dt*fps)
  arrange(game.balls,dt*fps)
  if(r&&game.winner>=0){
   result={...r,k};pending=false
   if(game.mode!=='dom'||!game.winner)v.complete()
  }
 }
 return {open,step}
}
