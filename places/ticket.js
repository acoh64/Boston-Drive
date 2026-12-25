import {lens} from './space.js'
import {actionBar,focus} from './actions.js'
import {bowtie} from './redSign.js'
import {mains,shakes,sides,orderTray,burger,shake,fries} from './burgers.js'
import {discard,moveable,serving} from './food.js'
import {nightMix} from '../nightState.js'
import {clamp} from '../roads.js'

const {cos,sin,max,floor,PI}=Math
const WAIT=9.43
export function counter(v,stock,place,preview,camera){
 const address=(v.plan.address||'23 Prospect St').toUpperCase(),city=v.plan.boston?'BOSTON':'CAMBRIDGE'
 const ui=v.ui.layer
 ui.className='order'
 ui.innerHTML='<section class="tastyForm"><div class="ticketLogo"><canvas width="472" height="166"></canvas><span>'+address+'<br>'+city+', MA</span></div>'+
  '<section><h3>Pick a burger <small>1 – 4</small></h3><div></div></section>'+
  '<section><h3>On the side <small>← →</small></h3><div></div></section>'+
  '<section><h3>Milkshake <small>↑ ↓</small></h3><div></div></section>'+
  '<button class="sendTicket"><span>Place order</span><kbd>Enter</kbd></button></section>'
 const mark=ui.querySelector('canvas')
 bowtie(mark.getContext('2d'),472,166,'#c52523','#fffceb','#c52523')
 const form=ui.firstChild
 const blocks=Array.from(form.querySelectorAll(':scope > section > div'))
 const sets=[mains,sides,shakes]
 const choices=sets.map((items,i)=>items.map((q,j)=>{
  const b=document.createElement('button')
  const label=i===1?q:q[0]
  if(i===0)b.innerHTML='<span>'+label+'</span><small>'+q[1]+'</small>'
  else if(i===2)b.innerHTML='<i style="background:#'+q[1].toString(16)+'"></i>'+label
  else b.textContent=label
  blocks[i].append(b)
  b.onclick=()=>{b.blur();select(i,j)}
  return b
 }))
 function update(i){
  choices[i].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===stock[i])))
 }
 function select(i,n){
  stock[i]=(n+sets[i].length)%sets[i].length
  v.sound.click();preview(i);update(i)
 }
 choices.forEach((_,i)=>update(i))
 form.lastChild.onclick=()=>place()
 function key(code,repeat){
  if(repeat)return
  if(code==='Space'||code==='Enter'||code==='KeyE')place()
  if(/^Digit[1-4]$/.test(code))select(0,+code.slice(5)-1)
  if(code==='ArrowLeft'||code==='ArrowRight')select(1,stock[1]+(code==='ArrowLeft'?-1:1))
  if(code==='ArrowUp'||code==='ArrowDown')select(2,stock[2]+(code==='ArrowUp'?-1:1))
 }
 return {key,pose(cam){
  if(camera)return camera(cam)
  lens(cam,v.plan,[-5.586,1.434,4.094],[-6.058,1.245,5.508],max(44.5,65/cam.aspect))
 }}
}
function grill(v,which){
 const body=serving('Smash burger on the griddle')
 const {oval,rand}=body
 oval(0,8,0,61,9,61,0x833119,35,7)
 for(let i=0;i<418;i++){
  const a=PI*2*rand(),r=61*Math.sqrt(rand())
  const k=i%2?1:-1
  oval(r*sin(a),8+k*(9*Math.sqrt(1-(r/61)**2)+.739),r*cos(a),2+rand()*3,1+rand()*1.734,3+rand()*3,[0x58230e,0x692614,0x854121,0x551d15,0x473021][i%5],7,4)
 }
 const burger=moveable(v.group,body.finish(),-9.223,1.055,-8.623)
 const s=serving('Turner')
 s.box(114,132,19,0,3,0xd2d1cb)
 s.f.beam([0,2,64],[0,69,198],6,0x939291,9)
 s.f.beam([0,69,198],[0,114,297],10,0x363032,11)
 for(let j=0;j<5;j++)s.f.block(-33+16*j,3.335,0,5,.25,65,0x262326)
 const turn=moveable(v.group,s.finish(),-9.221,1.052,-8.622)
 const buns=serving('Cut buns on the grill')
 for(let i=0;i<2;i++){
  buns.oval(-151,16,-143*i+26,59,22,59,0xe18a31,22,8)
  buns.oval(156,13,-143*i+26,59,13,58,0xf8c07e,23,6)
 }
 if(which===3)buns.oval(0,7,-155,61,9.6,61,0x6c3722,25,6)
 for(let i=0;i<226;i++){
  const x=(rand()-.5)*721,z=(rand()-.385)*531,k=rand()
  buns.oval(x,-2.582,z,.431+3.6*k,.428,1.11+2.39*k,[0x6b4629,0x382e2a,0xb37234,0x201915][i%4],6,3)
 }
 for(const cx of [-151,156]){
  for(let i=0;i<2;i++){
   const cz=26-143*i
   buns.oval(cx,-2.975,cz,68,.897,66,0x1f1c1b,36,4)
   for(let j=0;j<86;j++){
    const a=rand()*PI*2,r=rand()**.52
    const x=cx+r*58*sin(a),z=cz+r*58*cos(a)
    const h=(cx<0?16:13)+(cx<0?22:13)*Math.sqrt(1-r*r)
    const c=cx<0?0xf7ce77:rand()>.37?0xd88534:0xa35c28
    buns.oval(x,h,z,cx<0?1.24:rand()*3,.637,cx<0?2:rand()*3,c,6,4)
   }
  }
 }
 for(let i=0;i<42;i++){
  const a=rand()*PI*2,r=rand()*11+60,x=sin(a)*r,z=cos(a)*r
  buns.oval(x,-2.583,z,rand()*3.181,.912,rand()*2.163,0x88633f,8,4)
 }
 const toast=moveable(v.group,buns.finish(),-9.223,1.056,-8.623)
 let last=-1
 function step(t){
  const k=clamp((t-1.831)/1.183,0,1),flip=sin(k*PI)
  burger.position.y=1.058+flip*.189+.0093*(1-cos(k*PI))
  burger.rotation.x=k*PI
  turn.position.y=1.052+.091*flip
  turn.position.z=-8.622+clamp((t-2.534)*.547,0,.49)
  turn.rotation.x=.37*flip
  turn.visible=t<3.436
  if(floor(t*9)!==last&&t<5.79){
   last=floor(t*9)
   v.sound.rush(2138,1.373,.127,.631)
   if(last%4===2)v.sound.rush(4177,1.184,.146,.092)
  }
 }
 function dispose(){for(const o of [burger,turn,toast])discard(o)}
 return {step,dispose}
}
export function kitchen(v,K){
 // A guest can step away at any point. The order continues to cook
 // during a game and the tray stays in the booth between bites.
 let ticket=0,tray=null,patties,phase='idle',readyBy=0,callAt=0,seconds=0,more=false,asked=false
 const stock=[0,0,4]
 const name=()=>mains[stock[0]][0],line=()=>sides[stock[1]]+'  ·  '+shakes[stock[2]][0]+' shake'
 const group=()=>tray.group
 const clear=()=>{if(tray)discard(group());tray=null}
 const trayPosition=(a,y,d,r=0)=>{
  group().position.set(a,y,-d);group().rotation.set(0,r,0)
 }
 function make(){
  clear()
  tray=orderTray(stock[0],stock[2],stock[1])
  v.group.add(group())
  trayPosition(-5.612,1.0752,5.061)
 }
 function order(){
  if(phase!=='idle')return waitOrEat()
  make()
  phase='preview'
  v.say(more?'jules_again':'jules_ready')
  function preview(i){
   const m=[burger,fries,shake]
   const row=tray.layout[i]
   discard(tray.items[i])
   tray.items[i]=moveable(group(),m[i](stock[i]),...row)
  }
  function place(){
   if(phase!=='preview')return
   phase='cooking';ticket++;seconds=0;asked=false
   readyBy=v.time+WAIT
   v.sound.bell();v.say('jules_'+mains[stock[0]][2],true)
   patties=grill(v,stock[0])
   group().visible=false
   v.play(v.plan.menu.find(s=>s.id==='pickup'))
  }
  return {...counter(v,stock,place,preview),close(){
   if(phase==='preview'){phase='idle';clear()}
  }}
 }
 function step(dt,t){
  if(phase==='cooking'){
   seconds=WAIT-readyBy+t
   if(seconds<5.8&&v.current&&v.task==='pickup')patties.step(seconds)
   else if(seconds>=5.8&&patties){patties.dispose();patties=null}
   if(seconds>3.49&&!asked){
    asked=true
    if(v.current&&(!v.busy||v.task==='pickup'))v.say(stock[2]===4?'jules_green':'jules_next')
   }
   if(seconds>5.63)K.pickup=true
   if(t>=readyBy){
    phase='ready';callAt=t
    trayPosition(-8.397,1.0752,5.026)
    group().visible=true
    if(v.current){v.sound.bell();v.say(stock[1]===0?'jules_up':'jules_up2',true)}
   }
  }else if(phase==='ready'&&t-callAt>21&&!v.busy&&v.current){
   v.say('jules_up2')
   callAt=Infinity
  }
 }
 function pickup(){
  if(phase==='idle'){
   return actionBar(v,[['Go to the register',()=>v.walk('order')]],{
    label:'Pickup counter',detail:'Place your order at the register on the right.',pose:focus(v,[-8.4,1.535,3.946],[-7.453,1.651,5.889])})
  }
  if(phase==='eating'||phase==='carry')return waitOrEat()
  let last=-1
  const seeGrill=focus(v,[-9.292,1.55,8.038],[-9.244,1.114,8.654],34)
  const seeCounter=focus(v,[-8.47,1.393,4.146],[-8.416,1.197,5.376],43.4)
  function pose(cam){
   if(phase==='cooking'&&seconds<5.8)seeGrill(cam)
   else seeCounter(cam)
  }
  const info=actionBar(v,[],{pose,step(){
   if(phase==='ready'){
    if(last===0)return
    last=0
    info.setTitle(name(),line(),'ORDER '+(112+ticket)+'    •    READY')
    info.setButtons([['Take tray to booth',()=>take(true)],['Pick up',()=>take(false)]])
   }else if(phase==='cooking'){
    const n=max(1,Math.ceil(readyBy-v.time))
    if(n===last)return
    last=n
    info.setTitle(seconds<5.8?'On the grill':'Finishing your shake',name()+'  ·  '+n+'s','ORDER '+(112+ticket))
    info.setButtons([['Step away',()=>v.done()],['Play pool while you wait',()=>v.walk('pool')]])
   }
  }})
  info.step(0)
  return info
 }
 function take(seat){
  phase='carry';K.pickup=false
  v.say(seat?'jules_eat':stock[2]===4?'jules_bye':'jules_take',true)
  if(seat)v.walk('booth')
  else v.done()
 }
 function waitOrEat(){
  const active=phase==='cooking'||phase==='ready'
  if(active&&phase!=='ready')v.say('jules_wait')
  return actionBar(v,[[active?'Go to pickup':'Back to the booth',()=>v.walk(active?'pickup':'booth')]],{
   label:phase==='cooking'?'Order in progress':phase==='ready'?'Your tray is ready':'You have a meal',detail:name()+'  ·  '+line()})
 }
 function booth(){
  const dinner=[-1.194,.7383,10.715,.019]
  const sit=cam=>lens(cam,v.plan,[-1.283,1.136,10.153],[-1.191,.818,10.706],max(45,66/cam.aspect))
  if(!tray||phase!=='carry'&&phase!=='eating'){
   const next=phase==='idle'
   return actionBar(v,[[next?'Go to the counter':'Go to pickup',()=>v.walk(next?'order':'pickup')]],{
    label:'Window booth',detail:next?'Grab a burger and bring it over.':'Check on your order.',pose:sit})
  }
  phase='eating'
  trayPosition(...dinner);group().visible=true
  let state=0,nibble=-1
  const info=actionBar(v,[],{label:name(),detail:line(),pose:sit,step(dt){
   if(nibble<0)return
   const i=nibble,row=tray.layout[i]
   const last=state;state+=dt*(i===2?.879:1.182)
   if(last<.38&&state>=.38){
    if(i===2){
     for(let j=0;j<4;j++)v.sound.rush(488+59*j,3,.23,.192,j*.087)
     v.sound.tone(381,.026,.213,.103,750)
    }else{
     v.sound.rush(935,.829,.18,.275);v.sound.rush(2784,2.16,.124,.097,.086)
    }
    tray.bite(i)
    buttons()
   }
   const b=tray.items[i]
   if(b){
    const f=sin(clamp(state,0,1)*PI)**1.17
    b.position.set(row[0]*(1-.76*f),row[1]+f*(i===2?.155:.348),row[2]+f*.366)
    b.rotation.x=.21*f
   }
   if(state>=1){
    nibble=-1
    if(tray.done){
     phase='idle';more=true;v.complete()
     v.sound.bell()
     info.setTitle('That hit the spot','Order '+(112+ticket)+'  ·  '+name(),'TRAY CLEARED')
     info.setButtons([['Play pool',()=>v.walk('pool')],['Back for seconds',()=>v.walk('order')],['Stand up',v.done]])
    }
   }
  },close(){
   if(phase==='idle'||tray?.done){phase='idle';more=true;clear()}
   else if(nibble>=0&&tray.items[nibble]){
    tray.items[nibble].position.set(...tray.layout[nibble].slice(0,3));tray.items[nibble].rotation.x=0
   }
  }})
  function buttons(){
   info.setButtons(['Bite','Eat '+sides[stock[1]].toLowerCase(),'Sip shake'].map((s,i)=>
    [s+'  ·  '+tray.left(i),tray.left(i)?()=>{if(nibble<0){nibble=i;state=0}}:null]))
  }
  buttons()
  return info
 }
 function view(cam){
  if(phase!=='carry')return
  group().visible=!v.busy
  if(v.busy)return
  const p=v.g.onFoot
  if(!p)return
  const q=v.plan.local(p.x,p.z),r=(p.yaw||0)-v.plan.yaw
  trayPosition(q.a-.387*sin(r),1.226+.006*cos(v.time*4.51),q.d+.387*cos(r),r)
 }
 return {step,order,pickup,booth,view,get phase(){return phase},
  enter(){
   if(phase==='ready')v.say('jules_up2')
   else v.say(nightMix.value>.619?'jules_night':'jules_hi')
  },
  get hint(){return phase==='ready'?'pickup':phase==='carry'||phase==='eating'?'booth':null},
  leave(){
   if(phase==='carry'){phase='eating';group().visible=true;trayPosition(-1.194,.7383,10.715)}
  }}
}
