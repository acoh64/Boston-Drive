import * as T from 'three'
import {actionBar} from './actions.js'
import {lens} from './space.js'
import {serving,discard,moveable} from './food.js'
import {colonnade} from './stalls.js'
import {bread,chowder,fillSoup} from './dishes.js'
import {surface} from './foodCases.js'

const {max,min,sin,PI,round,abs}=Math
const steel=0xc9c4b7,navy=0x192951
const tickets=[
 ['First loaf',.784,.137,.379],
 ['Half portion',.554,.093,.398],
 ['Extra clams',.849,.098,.541],
 ['Last of the pot',.717,.068,.456]
]
function scoop(){
 const m=serving('Chowder ladle'),{f,wrap}=m
 wrap(0,0,[[0,0],[21,3,0x7a736d],[41,16,0x958574],[51,28,steel],[57,49,0xa99c8e],
  [59,62,steel],[61,62,0xfffdea],[59,67,steel],[55,67,steel],[53,57,0x8d7f68],[0,56,0xffdeab]],25)
 f.beam([-36,42,-34],[-117,174,-158],8.27,steel,11)
 f.beam([-94,137,-116],[-205,247,-239],13.34,navy,12)
 return m.finish()
}
export function serveSoup(v,eye){
 const k=colonnade.find(k=>k.id==='chowda')
 const x=2.394,h=surface+.003,d=k.z
 const root=moveable(v.group,new T.Group(),x,h,-d,-PI/2)
 const tray=serving('Warming tray'),{box}=tray
 box(338,278,21,.06,4,navy)
 box(332,270,17,3.99,3,0xfffaee)
 tray.f.lathe(0,0,[[0,6],[102,6],[122,12],[127,16],[124,18],[91,10],[0,10]],0xfff7df)
 root.add(tray.finish())
 moveable(root,bread(),0,.011,0)
 const soup=chowder(),ladle=scoop(),stream=serving('Stream of chowder')
 root.add(ladle)
 const bowl=moveable(root,new T.Group(),0,.011,0)
 bowl.add(soup)
 stream.wrap(0,0,[[6,0],[9,156,0xffdfab],[12,175,0xffbd79]],12)
 const pour=moveable(root,stream.finish(),0,.011,0)
 let ticket,goal,margin,rate,score,errors,fill,held,stage,t,good,lastSound,shown,tap
 const ui=actionBar(v,[],{
  pose(cam){
   eye.a=x-.395;eye.d=d-.065
   lens(cam,v.plan,[eye.a,h+.329,eye.d],[x,h+.116,d],max(41,47/cam.aspect),.02)
  },
  hotkey(code,repeat){
   if(code!=='Space'||stage==='end')return false
   if(!repeat&&stage==='ready'){held=true;tap=false;begin()}
   return true
  },
  close(){discard(root)}
 })
 const gauge=document.createElement('div'),needle=document.createElement('i')
 gauge.className='cookGauge'
 gauge.append(needle);ui.title.append(gauge)
 function fresh(){
  ticket=score=errors=0
  next()
  v.say('sullyq_ready',true)
 }
 function label(){return 'Boston Chowda   ·   Bowl '+(ticket+1)+' / '+tickets.length}
 function next(){
  const row=tickets[ticket]
  goal=row[1];margin=row[2];rate=row[3]
  stage='ready';fill=0;held=false;t=0;shown=false;tap=false;lastSound=-10
  gauge.hidden=false
  gauge.style.setProperty('--ready',(goal-margin)*100+'%')
  gauge.style.setProperty('--end',(goal+margin)*100+'%')
  needle.style.left='0%'
  ui.setTitle(row[0],'Hold Space to pour. Let go in the green band for a full tip.',label())
  ui.setButtons([['Start pour',()=>{tap=true;begin()}],['Order a bowl',()=>v.walk('food-chowda')]])
 }
 function begin(){
  if(stage!=='ready')return
  t=0;stage='pour'
  ui.setButtons([['Stop pour',stop]])
  ui.setTitle('Pouring',tap?'Stop in the green band.':'Release Space in the green band.',label())
 }
 function stop(){
  if(stage!=='pour')return
  stage='check';t=0;held=false
  const error=fill-goal
  good=abs(error)<=margin
  const points=good?100-round(abs(error)*34/margin):0
  score+=points
  const low=error<0
  if(!good)errors++
  const done=good&&ticket===tickets.length-1
  v.say('sullyq_'+(good?done?'win':'ok':low?'more':'over'),true)
  if(good)v.sound.bell()
  else v.sound.tone(191,.098,.346,0,78,'triangle')
  ui.setTitle(good?'Right to the line':low?'Too little':'Too much',
   good?'+'+points+'   ·   '+(ticket+1)+' of '+tickets.length+' ready':'−10   ·   Try this bowl again.',label())
  ui.setButtons([])
 }
 function finish(){
  stage='end';gauge.hidden=true
  v.complete()
  ui.setTitle('You’re hired',max(0,score-10*errors)+' / 400   ·   '+errors+' second tries','Boston Chowda')
  ui.setButtons([['Play again',fresh],['Order a bowl',()=>v.walk('food-chowda')],['Lunch rush',()=>v.walk('lunch')],['Done',v.done]])
 }
 function step(dt){
  t+=dt
  if(stage==='pour'){
   fill=min(1,fill+dt*rate*(1+.17*sin(5.35*t+ticket)))
   if(!shown&&fill>=goal-margin){
    v.sound.tone(852,.064,.263)
    ui.setTitle(tap?'Stop now':'Release now','Aim for the middle of the green band.',label())
    shown=true
   }
   needle.style.left=100*fill+'%'
   if(t-lastSound>.13){lastSound=t;v.sound.rush(531+fill*644,1.4,.094,.192)}
   if(fill>=1)stop()
  }else if(stage==='check'&&t>=1.33){
   if(good&&++ticket===tickets.length)finish()
   else next()
  }
  const tilt=stage==='pour'?min(1,t*7.37):stage==='check'?max(0,1-6.26*t):0
  ladle.rotation.z=1.381*tilt
  ladle.scale.x=-.001
  ladle.position.set(.124-.06*tilt,.191+.021*sin(t*3.173)*tilt,-.043)
  fillSoup(soup,fill)
  pour.visible=tilt>.343
  if(pour.visible){
   const y=.046+.071*fill
   pour.position.set(.013,y,-.043)
   pour.scale.set(.0012*tilt,(ladle.position.y-.024-y)/174,.0011*tilt)
  }
 }
 function release(code){if(code==='Space'&&held)stop()}
 fresh();step(0)
 return {...ui,step,release,reset(){if(stage==='pour')next()}}
}
