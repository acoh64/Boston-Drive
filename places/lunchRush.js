import {actionBar} from './actions.js'
import {lens} from './space.js'
import {center as dome} from './marketPlan.js'
import {clamp} from '../roads.js'
import {angle} from '../sim.js'
import {serving,discard,moveable} from './food.js'
import {colonnade,post} from './stalls.js'
import {ink,rect,panelAtlas} from '../panels.js'

const {PI,abs,min,max,ceil,round,cos,sin}=Math
function bag(k){
 const m=serving(k.name+' · packed lunch'),{f,box}=m
 box(198,129,2,0,201,0xb5824e)
 box(202,133,3,201,11,0xd8a369)
 for(const s of [-1,1]){
  f.block(92*s,0,56,4,211,12,0xa2703d)
  f.block(0,185,62*s,186,48,1.1,0x9d5a2e)
  let prev
  for(let j=0;j<=10;j++){
   const p=[59*cos(PI*j/10),210+41*sin(PI*j/10),49*s]
   if(prev)f.beam(prev,p,3.655,0x764724,5)
   prev=p
  }
 }
 const art=panelAtlas(512)
 const sticker=art.plate('Takeout',271,148,(c,w,h)=>{
  rect(c,0,0,w,h,k.paper,13)
  ink(c,k.name,136,48,36,244,k.ink,'bold 39px Georgia')
  rect(c,18,78,w-36,4,k.accent)
  ink(c,k.dish,136,106,25,234,k.ink)
 })
 sticker(f,0,47,67,162,88)
 art.finish(m.root,'Order label')
 return m.finish()
}
// W is always forward. On pickup we turn back to face the same tour group.
// A/D are from the player's current point of view, not compass directions.
export function orderRun(r=Math.random){
 const near=(a,b)=>colonnade.filter(k=>abs(k.z-dome)>=a&&abs(k.z-dome)<b)
 const sample=a=>a[Math.floor(r()*a.length)]
 const orders=[sample(near(10,32)),sample(near(32,54)),sample(near(54,90))]
 let idx=0,pos=dome,carrying=false,progress=0,wrongs=0,elapsed=0,result=''
 const par=2*orders.reduce((a,k)=>a+abs(k.z-dome),0)
 const budget=ceil(par/5.94+12.6)
 function goal(){return carrying?dome:orders[idx].z}
 function dir(){return (orders[idx].z<dome?-1:1)*(carrying?-1:1)}
 function gap(){return (goal()-pos)*dir()}
 function ready(){
  const k=orders[idx]
  return carrying?abs(pos-dome)<2.841:pos>post(k.a)+.06&&pos<post(k.b)-.06
 }
 function time(dt){
  elapsed+=dt
  if(elapsed>=budget)result='lost'
 }
 function step(dt,axis,sprint=false){
  if(result)return
  time(dt)
  const v=axis*(sprint?8.638:6.692)
  progress+=clamp(v-progress,-(v?18.731:33.681)*dt,(v?18.731:33.681)*dt)
  pos=clamp(pos+progress*dir()*dt,6.404,157.633)
 }
 function take(side){
  if(result)return
  if(!ready())return 'far'
  if(!carrying&&orders[idx].side!==side*dir()){
   wrongs++;time(2.4)
   return result||'no'
  }
  progress=0
  if(!carrying){carrying=true;return 'bring'}
  carrying=false
  if(idx===orders.length-1){result='win';return result}
  idx++
  return idx===orders.length-1?'close':'next'
 }
 return {orders,goal,ready,dir,gap,step,take,budget,
  get score(){return max(0,round(300+(budget-elapsed)*12-10*wrongs))},
  get current(){return orders[idx]},get seconds(){return max(0,budget-elapsed)},get speed(){return progress},
  get idx(){return idx},get result(){return result},get d(){return pos},get bringing(){return carrying}}
}
export function lunchRush(v,eye){
 const {sound}=v
 const keys=new Set()
 let run,bar,tag,wrapped,phase=0,heading=0,turn=0,stage,sticky=0,steps=0,last='',moment=0,stopwatch=-1
 function clear(){keys.clear();sticky=0}
 function home(){
  clear();stage='intro'
  bar.setTitle('Lunch rush','Three orders before the tour bus leaves. Run down the aisle, stop at the right shop and bring each bag to Tess.','Quincy Market   /   Rotunda')
  bar.setButtons([['Start   ·   Space',start],['Food hall',()=>v.walk('directory')],['Back',v.done]])
  v.say('tessq_hi',true)
 }
 function start(){
  run=orderRun()
  stage='running';stopwatch=-1;phase=steps=turn=0;last='';moment=0
  tag.hidden=false
  heading=run.dir()<0?PI:0
  v.say('tessq_start',true)
  render()
 }
 function finish(){
  const good=run.result==='win'
  clear();tag.hidden=true
  stage='end'
  if(wrapped){discard(wrapped);wrapped=null}
  if(good)v.complete()
  bar.setTitle(good?'Right on time':'Missed the bus',good?
   run.score+' points   ·   All three lunches served with '+run.seconds.toFixed(1)+'s left.':
   run.idx+' / 3 delivered. Hold Shift to sprint on the long stretches.','Lunch rush   /   '+(good?'Complete':'Time’s up'))
  v.say('tessq_'+run.result,true)
  bar.setButtons([['Another run',start],['Something to eat',()=>v.walk('directory')],['Done',v.done]])
 }
 function move(sign){
  sticky=sticky===sign?0:sign
  last=''
 }
 function tryOrder(s){
  if(stage!=='running'||turn>.023)return
  const k=run.current
  const msg=run.take(s)
  if(msg==='far'){
   sound.tone(181,.084,.075)
   return
  }
  if(run.result){finish();return}
  if(msg==='no'){
   sound.tone(156,.071,.347,0,87,'triangle')
   v.say('tessq_no',true)
   moment=1.16;last=''
   return
  }
  if(wrapped){discard(wrapped);wrapped=null}
  if(run.bringing)wrapped=moveable(v.group,bag(k),0,1,-run.d)
  clear();turn=.446;last='';moment=0
  sound.bell();v.say('tessq_'+msg,true)
  render()
 }
 function render(){
  const k=run.current,way=run.dir(),d=run.gap(),close=run.ready()
  const left=k.side*way<0,name=run.bringing?'Tess   ·   Rotunda':k.name
  const target=run.bringing?'E   ·   Hand over lunch':left?'A   ·   Grab on left':'D   ·   Grab on right'
  const stop=run.bringing?'At the dome':left?'On your left':'On your right'
  const hint=close?stop+'   /   '+target:d<0?'S to back up   ·   '+ceil(-d)+' m':'W to run   ·   '+ceil(d)+' m   ·   Shift to sprint'
  const space=ceil(run.seconds)
  const title=moment>0?'Wrong side   ·   −2.4s':turn>0?'Turning around':name
  const round='Lunch '+(run.idx+1)+' / 3    ·    '+k.dish
  const next=title+hint+round
  if(last!==next){
   bar.setTitle(title,hint,round);last=next
  }
  const status=[close,run.bringing,sticky,left,turn>0].join('|')
  if(status!==stopwatch){
   stopwatch=status
   if(turn>0)bar.setButtons([])
   else if(run.bringing)bar.setButtons([['E   ·   Deliver',close?()=>tryOrder(0):null],
    [sticky===1?'Stop':'Run',()=>move(1)],[sticky===-1?'Stop':'Back up',()=>move(-1)]])
   else bar.setButtons([['A   ·   Left',close?()=>tryOrder(-1):null],[sticky===1?'Stop':'Run',()=>move(1)],
    ['D   ·   Right',close?()=>tryOrder(1):null],[sticky===-1?'Stop':'Back up',()=>move(-1)]])
  }
  tag.classList.toggle('low',space<=10)
  tag.classList.toggle('ready',close&&!turn)
  tag.querySelector('b').textContent=space+'s'
  tag.querySelector('span').textContent=close&&!turn?target:run.bringing?'Return to Tess':left?'←  Left counter':'Right counter  →'
  tag.style.setProperty('--you',(run.d-4)/1.56+'%')
  tag.style.setProperty('--goal',(run.goal()-4)/1.56+'%')
 }
 function hotkey(code,repeat){
  if(stage!=='running')return false
  if(repeat)return true
  if(['KeyW','KeyS','ArrowUp','ArrowDown'].includes(code))sticky=0
  keys.add(code)
  if(code==='KeyA'||code==='ArrowLeft')tryOrder(-1)
  else if(code==='KeyD'||code==='ArrowRight')tryOrder(1)
  else if(['KeyE','Enter','Space'].includes(code)&&run.bringing)tryOrder(0)
  return !code.startsWith('Digit')
 }
 function step(dt){
  if(stage!=='running')return
  turn=max(0,turn-dt)
  moment=max(0,moment-dt)
  const h=angle((run.dir()<0?PI:0)-heading)
  heading+=h*(turn?min(1,3*dt/(turn+.024)):1)
  const axis=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)
  const before=run.ready()
  run.step(dt,turn?0:axis||sticky,keys.has('ShiftLeft')||keys.has('ShiftRight'))
  phase+=abs(run.speed)*dt*3.69
  if(phase>steps*PI*2+2.03){
   sound.rush(361,1,.103,.117,0,steps%2?.295:-.295);steps++
  }
  if(run.result){finish();return}
  if(run.ready()&&!before){
   sound.tone(895,.057,.208)
   sticky=0
  }
  render()
 }
 function pose(cam){
  if(stage!=='running'){
   eye.a=.293;eye.d=78.015
   lens(cam,v.plan,[eye.a,1.529,eye.d],[-1.04,1.485,79.742],61)
   return
  }
  const a=.026*sin(.5*phase),y=1.594+.022*sin(phase),d=run.d
  eye.a=a;eye.d=d
  if(wrapped){
   const x=.426*cos(heading)-.631*sin(heading)
   const z=.426*sin(heading)+.631*cos(heading)
   wrapped.rotation.y=heading-.37
   wrapped.position.set(a+x,y-.454+.014*cos(phase*.5),-d-z)
  }
  lens(cam,v.plan,[a,y,d],[a-sin(heading)*2.61,y+.108,d+cos(heading)*2.61],79)
 }
 bar=actionBar(v,[],{pose,step,hotkey,close(){discard(wrapped)}})
 tag=document.createElement('div')
 tag.className='foodTimer'
 tag.innerHTML='<b></b><div><div><i></i></div><span></span></div>'
 tag.hidden=true;v.ui.layer.append(tag)
 home()
 return {...bar,release(code){keys.delete(code)},reset:clear,get race(){return run}}
}
