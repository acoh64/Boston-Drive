import * as T from 'three'
import {lens} from '../space.js'
import {disposeObject} from '../../raceMarks.js'
import {clamp} from '../../roads.js'
import {lines} from '../../dialogueLines.js'
import {ticket,ingredients,options,money} from './menu.js'
import {meal,bowlAt} from './meal.js'
import {presenter} from './check.js'
import {paper} from './paper.js'
import {tableTop as H} from './plan.js'
import {tumbler} from './tables.js'
import {batch} from '../../architectural.js'
import {foot} from './cookware.js'
import {counterService} from './scoop.js'
import {station,weighAt} from './display.js'

const {sin,cos,exp,min,max}=Math
const blend=(a,b,t)=>a+(b-a)*t
const ease=u=>{const v=clamp(u,0,1);return v*v*(3-2*v)}
const mix=(a,b,t)=>a.map((x,i)=>blend(x,b[i],t))

function drink(group){
 const shell=new T.MeshStandardMaterial({roughness:.19,vertexColors:true,side:T.DoubleSide})
 const crystal=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.224,depthWrite:false,side:T.DoubleSide})
 const B=batch(T,shell),G=batch(T,crystal)
 tumbler(B.frame(0,0),G.frame(0,0),0,0,0)
 const cup=new T.Group(),shade=foot(.07)
 cup.add(B.mesh('Water glass · rim'),G.mesh('Water glass · sides'))
 group.add(cup,shade)
 shade.position.set(1.387,H+.002,-6.744)
 function lift(t){
  const u=ease(t/.381)*ease((1-t)/.311)
  cup.position.set(1.387+.175*u,H+.003+.429*u,-6.744+.833*u)
  cup.rotation.x=u*.657
  shade.material.uniforms.opacity.value=.45*(1-u)
 }
 lift(0)
 return lift
}
const results=[
 'Easy does it. The pitcher survived.',
 'A little sweat never hurt anybody.',
 'Large spice. No water. Fran noticed.'
]
export function dinner(v,people){
 let visit=null
 function start(){
  if(visit?.order.paid)drop()
  if(!visit)visit=course(v,people)
  visit.open()
  return visit
 }
 function drop(){
  visit?.dispose()
  visit=null
 }
 return {start,drop,prep:(dt,t)=>visit?.prep(dt,t),get pending(){return !!visit&&!visit.order.paid}}
}

function course(v,people){
 const order=ticket(),group=new T.Group()
 group.name='Mala dry pot · service';v.group.add(group)
 const {sound}=v,lift=drink(group)
 const counter=counterService(group,order,people,sound)
 let page='welcome',age=0,warn='',used=0,tease=0,dish,book
 let water=0,hot=0,chew=0,sip=0,still=0,turn=0,closeUp=0,speed=0
 let queued='',voice=0,heard=v.audio.enabled,noted=false,active=false
 let jolt=0,framing=0,custom=false
 const ui=paper(v.ui.layer,order,v.audio,()=>v.listen())
 const tapping=()=>{sound.rush(2478,1.92,.142,.152);sound.rush(4515,2.19,.073,.121,.04)}
 const sizzle=()=>{
  sound.rush(2447,.67,.194,1.931,0,-.46);sound.rush(5610,1.4,.256,2.63,.08,-.29)
  for(let i=0;i<18;i++)sound.rush(1365+i*207,3,.256,.053,.14+i*.106,-.6+i*.038)
 }
 const clink=()=>{
  for(const [f,w]of [[830,.085],[1677,.04],[2928,.022],[3462,.052]])sound.tone(f,w,.36,0,f*.993)
  sound.rush(613,2,.126,.146)
 }
 function say(key,force=false){
  if(key==='chilli_ask'||key==='chilli_tip')queued=''
  else if(voice>0){
   queued=key
   return
  }
  v.say(key,force)
  if(key==='chilli_ask'||key==='chilli_tip')voice=lines[key].duration+.15
 }
 function show(k,call,redraw=false){
  if(!redraw){age=0;warn='';tease=0}
  page=k
  if(call)say(call,true)
  render()
 }
 function refresh(){show(page,'',true)}
 function where(k){return page===k}
 function eat(){
  if(chew||sip)return
  const item=dish.eat()
  if(!item)return
  chew=.001;still=0
  sound.tone(874,.044,.117,.17,348)
  sound.rush(2260,1.3,.173,.149,.553)
  sound.rush(1121,1.525,.134,.224,.603)
 }
 function cool(){
  if(chew||sip)return
  sip=.001;still=0
  sound.tone(1178,.028,.177)
  for(let i=0;i<4;i++)sound.tone(178+i*51,.037,.157,.279+.144*i,631-i*43)
  sound.rush(728,1.58,.112,.83,.153)
  water++
  if(water===1&&dish.left>=order.bites-1)say('chilli_water')
 }
 function extras(){
  if(chew||sip)return
  const items=order.extras.map((k,j)=>[ingredients.get(k)[1],(used&(1<<j))?null:()=>{
   if(!dish.biteSide(k))return
   used|=1<<j
   hot=max(0,hot-32)
   sound.rush(1261,1.8,.119,.313)
   if(k==='rice')say('chilli_rice')
   show('eat')
  }])
  items.push(['Back',()=>show('eat')])
  page='sides'
  ui.choices(items)
 }
 function check(){
  if(chew||sip)return
  closeUp=0
  if(!book)book=presenter(group,order)
  book.check.visible=false
  people.away=false
  book.hold(0)
  show('bill','chilli_pay')
  tapping()
 }
 function settle(extra){
  if(!order.pay(extra))return
  book.mark(true,true)
  sound.tone(294,.118,.266,0,121)
  sound.rush(817,.85,.169,.163)
  v.complete()
  show('stamp',extra?'chilli_extra':'chilli_keep')
 }
 function stand(){
  v.done()
  v.say('chilli_bye',true)
 }
 const actions={
  scale(n){order.scale(order.weight+n);counter.sync();sound.click();refresh()},
  mix(i){custom=false;order.preset(i);counter.sync();tapping();show('fill')},
  custom(){custom=true;show('veg','chilli_veg')},
  choose(i,k){
   const old=order.get(k),n=options[i].findIndex(row=>row[0]===k)
   order.toggle(k);counter.sync();tapping();warn=''
   if(old&&!order.get(k))say('grill_again')
   refresh()
   ui.restore(n)
  },
  clear(i){order.clear(i);counter.sync();warn='';tapping();refresh()},
  next(){
   const i=+where('protein')
   if(order.count(i)<3){
    warn='Mark at least three '+(i?'proteins':'vegetables')+'.'
    say(i?'chilli_three':'chilli_veg',true)
    refresh();return
   }
   if(i)show(counter.busy?'fill':'weigh')
   else show('protein','chilli_three')
  },
  back(){
   show(where('protein')?'veg':where('confirm')?'spice':(where('spice')||where('fill'))&&custom?'protein':'welcome',
    where('confirm')?'chilli_ask':'grill_again')
  },
  heat(i){order.spice(i);show('confirm','chilli_'+['small','medium','large'][i])},
  side(k){order.toggle(k);tapping();refresh()},
  place(){
   if(!order.valid||order.heat<0||!counter.ready||counter.busy||dish)return
   used=0
   dish=meal(group,order)
   dish.root.visible=false;people.away=true
   show('cook','chilli_order')
   sizzle()
  },
  percent(p){order.gratuity(order.cost*p/100);tapping();book.mark(true);refresh()},
  amount(add){order.gratuity(order.tip+add);tapping();book.mark(true);refresh()},
  pay(){
   if(!where('payment'))return
   book.mark(true)
   show('cash')
   tapping()
  },
  restart(){
   // Re-enter through the venue dispatcher to remove the old controls,
   // drop the last meal and create precisely one new activity.
   v.play(v.plan.menu.find(s=>s.id==='drypot'))
  },
  stand
 }
 function render(){
  switch(page){
   case 'welcome':ui.welcome(actions);break
   case 'veg':case 'protein':ui.custom(+where('protein'),actions,warn);break
   case 'fill':case 'weigh':ui.prepare(actions,where('weigh'));break
   case 'spice':ui.temp(actions);break
   case 'confirm':ui.confirm(actions);break
   case 'cook':case 'serve':case 'bill':case 'cash':case 'stamp':
    ui.clear()
    break
   case 'eat':{
    const items=dish.left?[['Take a bite',eat],['Water',cool]]:[['Check, please',check],['Water',cool]]
    if(order.extras.length&&used!==(1<<order.extras.length)-1)items.push(['Sides',extras])
    items.push(['Look closer',()=>{if(!chew&&!sip){show('inspect');say('chilli_eat')}}])
    if(dish.left)items.push(['Check, please',check])
    ui.eat(items,dish.left,order.heat,hot)
    break
   }
   case 'inspect':ui.choices([['Left',()=>turn=max(-1.083,turn-.32)],['Right',()=>turn=min(1.103,turn+.32)],['Back to dinner',()=>show('eat')]]);break
   case 'payment':ui.payment(actions);break
   case 'returned':
    ui.choices([['Keep my tip',()=>settle(0)],['Add $2',()=>settle(200)],['Add $5',()=>settle(500)]],lines.chilli_tip.text)
    break
   case 'paid':{
    const text=dish.left?'The rest is boxed up. You ate '+(order.bites-dish.left)+' of '+order.bites+' bites.':
     water?'You finished your bowl and drank '+water+' '+(water===1?'glass':'glasses')+' of water.':results[order.heat]
    ui.paid(actions,text);break
   }
  }
 }
 function open(){
  active=true
  heard=v.audio.enabled
  people.table=!!dish;people.away=false
  if(people.table&&!where('cook'))people.atTable()
  if(where('sides'))page='eat'
  if(where('returned')){age=0;people.hand=book.hold(v.time)}
  if(where('cook'))people.away=true
  if(where('spice')||where('returned'))say(where('spice')?'chilli_ask':'chilli_tip',true)
  else if(where('welcome'))say('grill_pot',true)
  render()
 }
 function close(){
  active=false
  people.table=people.away=false
  people.hand=null;counter.pause()
  voice=0;queued=''
  if(chew){dish.chew(1);chew=0}
  if(sip){lift(0);sip=0}
  if(where('cash')||where('returned')){book.movement(1,true);page='returned';age=0}
  if(where('stamp')){book.movement(1,true);page='paid'}
  if(where('bill')){book.check.visible=true;book.movement(1);page='payment'}
  if(where('serve')||where('cook')){
   dish.root.visible=true;dish.deliver(bowlAt[0],bowlAt[1],-bowlAt[2])
   page='eat'
  }
  v.g.dialogue?.stop()
 }
 function dispose(){counter.pause();disposeObject(group)}
 function prep(dt,t){
  if(active)counter.step(dt,t,page,age)
 }

 function step(dt){
  if(!active)return
  age+=dt
  const t=v.time
  dish?.step(t)
  if(heard!==v.audio.enabled){
   heard=v.audio.enabled;ui.labelSound()
   if(heard){
    v.g.dialogue?.preload()
    if(where('spice')||where('returned'))say(where('spice')?'chilli_ask':'chilli_tip',true)
    else if(where('welcome'))say('grill_pot',true)
   }
  }
  if(voice>0){
   voice-=dt
   if(voice<=0&&queued){const k=queued;queued='';say(k,true)}
  }
  if(where('fill')||where('veg')||where('protein')){
   const pan=counter.serving,rows=counter.scoops
   const done=rows.reduce((a,b)=>a+Number(b.landed),0)
   const plural=done===1?'':'s'
   if(pan)ui.progress(pan.name,'Scoop '+(done+1)+' of '+rows.length)
   else ui.progress('Your bowl',done?done+' scoop'+plural:'Choose a vegetable')
   if(where('fill')&&!pan)show('weigh')
  }
  if(where('weigh')){
   if(counter.ready){
    ui.progress('Net weight',order.netLabel+'  ·  '+money(order.potPrice))
    if(age>3.16)show('spice','chilli_ask')
   }else ui.progress('Weighing your bowl',counter.pounds.toFixed(2)+' lb')
  }
  if(where('cook')&&age>=2.884){
   clink()
   counter.pause();people.fromKitchen()
   people.table=true;people.away=false
   dish.root.visible=true
   show('serve','grill_pass')
  }
  people.hand=null
  if(where('serve')){
   const p=people.location,s=ease((age-1.257)/.772),push=ease((age-2.079)/.504)
   const x=blend(p.x+.293,1.336,s),y=blend(1.105+.017*sin(11*t),bowlAt[1],s),d=blend(-p.z-.303,6.486,s)
   dish.deliver(blend(x,bowlAt[0],push),y,d)
   const X=x-.112+push*.201
   if(push<.833)people.hand=[X,y+.048,-d-.064,X+.017,y+.045,-d+.096]
   if(!noted&&age>1.946){noted=true;clink();say('chilli_serve',true)}
   if(age>2.763)show('eat')
  }
  if(where('eat')||where('sides')||where('inspect')){
   jolt*=exp(-dt*2.419)
   closeUp+=(+where('inspect')-closeUp)*(1-exp(-dt*7.6))
   speed+=(turn-speed)*(1-exp(-dt*6.2))
   if(chew){
    chew=min(1,chew+dt/.883)
    dish.chew(chew)
    if(chew>=1){
     chew=0;hot=min(100,hot+[8.68,21.5,41][order.heat])
     jolt=order.heat===2?.96:.221
     if(!dish.left)say('chilli_empty')
     else if(order.heat===2&&hot>60&&hot<97)say('chilli_hot')
     refresh()
    }
   }
   if(sip){
    sip=min(1,sip+dt/1.057)
    lift(sip)
    if(sip>=1){sip=0;hot=max(0,hot-68);clink()}
   }
   hot=max(0,hot-dt*1.164)
   ui.update(hot)
   if(!sip&&!chew&&dish.left>0&&(still+=dt)>24){say('chilli_slow');still=-30}
  }
  if(where('bill')){
   book.check.visible=true
   const u=(age-.331)/1.126
   people.hand=book.movement(u)
   if(u>=1){sound.rush(962,.789,.188,.239);people.hand=null;show('payment')}
  }
  if(where('cash')){
   if(age<.859)people.hand=book.movement(1-age/.859)
   else if(age<1.414)people.hand=book.inspect(1-ease((age-.859)/.555))
   else if(age<2.021)people.hand=book.inspect(ease((age-1.414)/.607))
   else{
    people.hand=book.hold(t)
    show('returned','chilli_tip')
    tapping()
   }
  }
  if(where('returned'))people.hand=book.hold(t)
  if(where('stamp')){
   people.hand=book.movement(age/.776,true)
   if(age>=.776){people.hand=null;tapping();show('paid')}
  }
  if(where('paid'))book.movement(1,true)
  if(age>9.4&&!tease){
   if(where('welcome'))say('grill_rush')
   if(where('confirm'))say('chilli_sides')
   if(where('veg')||where('protein')||where('payment'))say('chilli_wait')
   tease=1
  }
  const side=counter.serving?.s||(where('veg')?-1:where('protein')?1:0)
  framing+=(side-framing)*(1-exp(-dt*6.3))
 }
 function pose(cam){
  const {aspect}=cam,t=v.time
  const bob=.003*sin(t*1.763)
  function see(a,b,fov){lens(cam,v.plan,a,b,min(86,max(fov,fov*1.43/aspect)),.012)}
  // Keep the optical axis on the food. Offset this frame's projection for
  // the paper ticket without persisting a view offset on the driving camera.
  const panel=()=>{const w=v.ui.layer.clientWidth||1280
   if(w<=680)return [0,.451]
   const sheet=v.ui.layer.querySelector('.potSheet')
   return [clamp(sheet?.getBoundingClientRect?.().right/w||.456,.18,.564),0]
  }
  function reframe(x,y=0){
   cam.projectionMatrix.elements[8]-=x;cam.projectionMatrix.elements[9]-=y
   cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  }
  if(where('cash')||where('returned')||where('bill')||where('stamp')){
   // Follow the check off the table, hold it out through Fran's demand,
   // then let her push it back. Keep her face and the slip together.
   const paid=where('stamp')
   const k=where('bill')?ease((age-.53)/.935):where('cash')?1-ease(age/1.057):paid?ease(age/.776):0
   const x=paid?1.408:1.335
   see(mix([1.645,1.307+bob,5.676],[x+.069,1.151,5.993],k),
    mix([.977,1.294,6.468],[x-.09,.772,6.249],k),blend(53,43,k))
   return
  }
  if(where('welcome')){
   const [x,y]=panel()
   see([-.251,1.711+bob,4.829],[-1.746,1.296,4.71],57)
   reframe(x,y)
   return
  }
  if(where('veg')||where('protein')||where('fill')||where('weigh')){
   const paper=where('veg')||where('protein')
   const [x,y]=paper?panel():[0,0]
   const k=where('weigh')?counter.progress:0
   const shift=(paper?.38:.217)*framing
   const d=blend(station.d+shift,weighAt.d,k)
   const a=ease((age-.144)/.531)
   const q=where('weigh')?ease((age-1.561)/.59):0
   const wide=paper?clamp(1.74/aspect,1,1.28):1
   const eye=[-.706,.0015*sin(t*1.82)+1.95+.141*(wide-1),d-.023]
   const goal=[-1.449,1.123,d]
   const center=where('weigh')?mix([-.85,2.012,d-.154],[-.819,1.859,d-.026],q):eye
   see(center,where('weigh')?mix(goal,[-1.308,1.174,d],q):goal,
    where('weigh')?blend(56,51,q):paper?65*wide:blend(62,56,a))
   reframe(x,y+(paper?.024:.121))
   return
  }
  if(where('spice')){
   const d=weighAt.d
   see([-.314,1.77+bob,d-.372],[-1.857,1.247,d-.026],62)
   reframe(0,.232)
   return
  }
  if(where('confirm')){
   const [x,y]=panel()
   see([-.673,1.859+bob,weighAt.d-.137],[-1.374,1.129,weighAt.d],52)
   reframe(x,y+.127)
   return
  }
  if(where('payment')||where('paid')){
   const x=where('paid')?1.408:1.335
   see([x+.069,1.151,5.993],[x-.09,.772,6.249],43)
   return
  }
  if(where('cook')){
   const q=ease((age-.344)/1.646)
   see([-.433,1.739+bob,6.098+q*.176],[-1.868-.911*q,1.281+.1*q,weighAt.d+q*1.028],55-16*q)
   return
  }
  if(where('serve')){
   const k=ease(age/2.546)
   see([1.557,1.327+bob,5.766],mix([.23,1.148,7.641],[1.748,.858,6.498],k),59-4*k)
   return
  }
  const k=closeUp,toss=jolt*.0072*sin(t*21.32)
  const origin=[1.578+toss,1.314+bob+toss,5.752+toss],target=[1.747,.828+hot*.00034,6.499]
  const a=clamp(speed+sin(t*.32)*.064,-1.094,1.164)
  const zoom=[1.724+.393*sin(a),1.142+bob,6.486-.376*cos(a)]
  see(mix(origin,zoom,k),mix(target,[1.724,.851,6.486],k),54-k*14+jolt)
 }
 function key(code,repeat){
  if(where('inspect')){
   if(['KeyA','ArrowLeft'].includes(code)){turn=max(-1.083,turn-.149);return}
   if(['KeyD','ArrowRight'].includes(code)){turn=min(1.103,turn+.149);return}
  }
  if(where('eat')&&!repeat&&code==='KeyW'){cool();return}
  if(where('eat')&&!repeat&&code==='KeyC'){check();return}
  ui.key(code,repeat)
 }
 return {open,close,step,key,pose,dispose,prep,counter,order,get page(){return page},get dish(){return dish},get book(){return book}}
}
