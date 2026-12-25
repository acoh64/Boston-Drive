import * as T from 'three'
import {actionBar,focus} from './actions.js'
import {baked,brew,trayPaper,orderName,orderDetails,ticketGroups,takeout} from './bakery.js'
import {moveable,discard} from './food.js'
import {roomLight} from './patrons.js'
import {sixPack} from '../iced.js'
import {lens} from './space.js'

const {sin,cos,PI,min,max,floor,ceil}=Math
const servedNames=['Nicole','Patrick','Tommy','Maureen','Kev']
export const usual=[0,1,0,3,0]
export function changeRecipe(stock,i,direction){
 const n=ticketGroups[i][1].length
 stock[i]=(stock[i]+n+direction)%n
 if(stock[0]>=3){
  if(!stock[1])stock[1]=i===0?2:direction>0?1:3
 }
}
function make(node,tag,cls,text){
 const b=document.createElement(tag)
 if(cls)b.className=cls
 if(text)b.textContent=text
 node.append(b)
 return b
}
function options(v,stock,send,preview,order=null){
 const root=v.ui.layer
 root.className='sheetView coffeeCard'
 const card=make(root,'section','orderCard')
 make(card,'small','',v.plan.address)
 const title=make(card,'h2','',order?'Morning rush':'Your usual?')
 const hint=make(card,'p')
 const fields=make(card,'section','coffeeOptions')
 const buttons=ticketGroups.map(([category,opts],i)=>{
  const row=make(fields,'div','recipeRow')
  make(row,'kbd','',String(i+1))
  make(row,'span','coffeeType',category)
  const less=make(row,'button','','‹')
  const label=make(row,'button','chosen')
  const more=make(row,'button','','›')
  less.setAttribute('aria-label','Previous '+category)
  more.setAttribute('aria-label','Next '+category)
  less.onclick=()=>{less.blur();change(i,-1)}
  for(const el of [more,label])el.onclick=()=>{el.blur();change(i,1)}
  return label
 })
 const submit=make(card,'button','brewSubmit')
 submit.onclick=()=>{submit.blur();send()}
 make(submit,'span','',order?'Serve':'Place order')
 make(submit,'kbd','','Enter')
 const foot=make(card,'p','coffeeHelp','Press 1–5 to cycle options. Hold Shift to go back.')
 let active=0
 function update(){
  buttons.forEach((b,j)=>{
   const [label,items]=ticketGroups[j]
   const value=items[stock[j]]
   b.textContent=value
   b.setAttribute('aria-label',label+' · '+value)
   b.classList.toggle('isActive',j===active)
   b.classList.toggle('isReady',order&&stock[j]===order[j])
  })
  hint.textContent=order?orderName(order)+'   /   '+orderDetails(order):orderName(stock)+' with '+ticketGroups[4][1][stock[4]]
  if(!order&&stock[4]===7)hint.textContent=orderName(stock)+'   ·   Just the coffee'
 }
 function change(i,n){active=i;changeRecipe(stock,i,n);v.sound.click();preview(i);update()}
 update()
 function key(code,repeat,e){
  if(repeat)return
  if(code==='Space'||code==='KeyE'||code==='Enter')return send()
  if(/^Digit[1-5]$/.test(code))change(Number(code.at(-1))-1,e.shiftKey?-1:1)
  if(code==='ArrowRight'||code==='ArrowLeft')change(active,code==='ArrowRight'?1:-1)
  if(code==='ArrowDown'||code==='ArrowUp'){active=(active+(code==='ArrowDown'?1:4))%5;update()}
 }
 return {key,update,setTitle:s=>{title.textContent=s},help:s=>{foot.textContent=s}}
}
function combo(v,at,stock){
 const root=moveable(v.group,new T.Group(),at[0],at[1],-at[2],at[3]||0)
 root.add(trayPaper())
 let cup,food,level=0,sips=0,kind=-1,time=0
 function update(i=-1){
  if(i<0||i===4){
   discard(food)
   food=stock[4]===7||level>=3?null:moveable(root,baked(stock[4],level),-.069,.014,.007)
  }
  if(i!==4&&i!==3){
   discard(cup?.root)
   cup=brew(stock)
   moveable(root,cup.root,.079,.014,-.011)
  }
 }
 update()
 function step(dt){
  if(kind===-1)return false
  time+=dt
  const k=min(1,time/.728),amount=sin(PI*k),isDrink=kind===1
  const item=isDrink?cup.root:food
  const x=isDrink?.079:-.069,y=.014,z=isDrink?-.011:.007
  item.position.set(x*(1-amount),y+amount*(isDrink?.165:.265),z+amount*.359)
  item.rotation.x=amount*(isDrink?.4:-.128)
  if(isDrink)cup.set(.974-.295*(sips+k),0,sin(k*PI*2)*.31)
  if(k<1)return false
  item.rotation.x=0
  if(isDrink){sips++;if(sips===3)cup.root.visible=false}
  else {level++;update(4)}
  kind=-1;return true
 }
 function bite(i){
  if(kind!==-1||!i&&!food||i&&sips===3)return
  time=0;kind=i
  if(i===1)v.sound.rush(1158,1.116,.377,.446,.138)
  else for(let j=0;j<4;j++)v.sound.rush(2948+866*j,1.855,.183,.148,.163+j*.067)
 }
 return {root,update,step,bite,get busy(){return kind>=0},get snacks(){return food?3-level:0},get drinks(){return 3-sips}}
}
export function coffeeOrder(v,at,table,shift=false){
 const stock=usual.slice()
 const tray=combo(v,at,stock)
 let ui,ordered=false,stamp=false,next,round=0,errors=0,target,started=false,left=100
 const reset=()=>v.play(v.plan.menu.find(s=>s.id===(shift?'shift':'order')))
 const start=()=>{
  if(shift){
   const num=n=>floor(Math.random()*n)
   target=[num(5),num(4),num(4),num(4),num(7)]
   if(target[0]>=3&&!target[1])target[1]=2
   if(target.every((x,k)=>stock[k]===x))target[4]=(target[4]+2)%7
   if(!started)v.say('counter_tap',true)
  }
  v.ui.layer.replaceChildren()
  ui=options(v,stock,place,tray.update,target)
  if(shift)ui.help('Match all five items in green. Press Enter to serve.')
  next=0
 }
 function pose(cam){
  const [x,y,d,a=0]=ordered?table:at
  const p=(x1,h,z)=>[x+x1*cos(a)+z*sin(a),y+h,d+x1*sin(a)-z*cos(a)]
  const m=ordered||shift&&!started?0:-.128
  lens(cam,v.plan,p(m,.313,.493),p(m,.097,0),max(ordered?42:46,55/cam.aspect))
 }
 function shiftResult(){
  started=false
  const win=round===5
  if(win){v.complete();v.sound.bell();v.say('counter_rush',true)}
  ui=actionBar(v,[['Another shift',reset],['Order something',()=>v.walk('order')],['Clock out',v.done]],
   {label:win?'Morning rush cleared':'Out of time',detail:round+' / 5 served   ·   '+errors+' corrections   ·   '+ceil(max(0,left))+'s left',tag:v.plan.name})
 }
 function place(){
  if(shift){
   if(!started)return
   const diff=stock.filter((x,j)=>x!==target[j]).length
   if(diff){
    v.say(stock[0]===target[0]?'counter_try':'counter_dump',true)
    errors++;left=max(0,left-4)
    if(left<=0)return shiftResult()
    ui.help('−4s   ·   '+diff+(diff===1?' item needs':' items need')+' a change. Match the green labels.')
    return
   }
   v.sound.bell()
   if(++round===5)return shiftResult()
   if(round===1)v.say('counter_good')
   if(round===3)v.say('counter_thanks')
   start()
   return
  }
  if(ordered)return
  ordered=true;v.sound.bell()
  const [a,h,b,r=0]=table
  moveable(v.group,tray.root,a,h,-b,r)
  const line=stock[4]===6?'egg':stock[4]===4?'snack':stock[0]>=3?'milk':stock[0]===2?'hot':stock[0]===1?'cold':v.g.weather?.condition==='snow'?'ice':'iced'
  if(line!=='iced'||orderName(stock)==='Iced regular')v.say('counter_'+line,true)
  else v.say('counter_thanks',true)
  ui=actionBar(v,[])
  dine()
 }
 function finish(carry){
  if(stamp)return
  stamp=true;v.complete();v.sound.bell()
  if(carry){
   takeout(v,stock,tray.drinks)
   tray.root.visible=false;v.say('counter_road',true)
  }else v.say('counter_thanks')
  ui.setTitle(carry?'Packed to go':'Breakfast done',carry?'In the Highlander   ·   J for a sip while parked.':v.plan.address,v.plan.name)
  ui.setButtons([['Another order',reset],['Dunkin’ Run',()=>v.walk('run')],['Leave table',v.done]])
 }
 function dine(){
  const {snacks,drinks}=tray
  if(!snacks&&!drinks)return finish(false)
  ui.setTitle(orderName(stock),orderDetails(stock),v.plan.name)
  ui.setButtons([['Bite   ·   '+snacks,snacks?()=>tray.bite(0):null],['Sip   ·   '+drinks,drinks?()=>tray.bite(1):null],['Take to car',drinks?()=>{if(!tray.busy)finish(true)}:null]])
 }
 if(shift)ui=actionBar(v,[['Start shift',()=>{start();started=true}]],{label:'Morning rush',tag:v.plan.name,detail:'Make five orders in 100 seconds. Use 1–5 to change ingredients and Enter to send each one. A mistake costs four seconds.'})
 else start()
 return {pose,step(dt){
  if(shift&&started){
   left-=dt
   if(left<=0)return shiftResult()
   if(next!==ceil(left)){
    next=ceil(left)
    ui.setTitle(servedNames[round]+'   /   '+(round+1)+' of 5   ·   '+next+'s')
    if(next<=9)v.sound.tone(834,.061,.081)
   }
  }
  if(ordered&&tray.step(dt))dine()
 },key(...args){ui.key(...args)},close(){discard(tray.root)}}
}
export function pickupSix(v,[x,y,d]){
 const order=sixPack({})
 const root=moveable(v.group,order.root,x,y,-d)
 roomLight(root,.795)
 const pru=v.plan.id==='pru'
 v.say(pru?'counter_box':'counter_six',true)
 return actionBar(v,[['Start Dunkin’ Run',()=>v.g.playAt('coffee')],['Stay here',v.done]],{label:'Six iced coffees',tag:'Dunkin’ Run   /   Back Bay → Fenway',
  detail:pru?'Deliver all six, at least half full. The Highlander is waiting on Boylston.':'This trip starts outside the Prudential Center on Boylston. Deliver all six, at least half full.',
  pose:focus(v,[x,y+.466,d-.593],[x,y+.101,d],41),close:order.dispose})
}
