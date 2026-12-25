import {consoleState} from './state.js'
import {climatePanel} from './climate.js'
import {indicators,keys,relaySound} from './relay.js'
import {interior} from './interior.js'
import {air} from '../atmosphere.js'

const labels=['Trip odometer','Trip A','Trip B']
const subjects=[
 ['Road',-.238,0,69],
 ['Instruments   ·   X switches trip',-.446,0,22.8],
 ['Click a control   ·   Shift-click to turn it back',-.591,-.601,39.74],
 ['Phone mount   ·   U toggles navigator',-.192,-.634,24.1]
]
const climate={cool:'Air conditioning',vent:'Air distribution',recirc:'Circulate',defrost:'Rear defogger',
 fan:'Fan speed',mix:'Temperature',blades:'Wiper speed'}
const titles={...climate,radio:'The Rotary  ·  Power',mount:'Phone  ·  Show or hide',next:'Next show',
 trip:'Change trip  ·  Shift-click to reset',hazards:'Hazard lights'}
export function driver(g,car,nav,audio,lighting,toast,tune,canvas,cam){
 const climateControls=climatePanel()
 if(g.desktop)g.heater=car.custom.heater=climateControls.p
 const signal=g.indicator=indicators(g,relaySound(audio)),instruments=consoleState(g)
 car.custom.lamps=signal.lamps
 const hud=document.getElementById('hud'),dial=document.getElementById('dial')
 let showHands=true
 try{showHands=localStorage.getItem('bd.seat.hands')!=='hide'}catch{}
 let detail,start,view=0,clock=0,clean=false,seat=false,last=0,over=null
 let x=-.238,y=0,lens=69,lean=0
 function load(){
  if(!g.desktop||start)return
  start=interior(car,g,nav,lighting).then(result=>{detail=result;detail.hands.enabled=showHands}).catch(e=>{
   console.warn('Using compact gauges.',e)
   start=null
  })
 }
 function action(id,reset){
  if(Object.hasOwn(climate,id))toast(climateControls.select(id,reset))
  if(id==='hazards')signal.select(2)
  if(id==='trip'){
   const k=instruments.readout(reset)
   const val=[instruments.d.miles,instruments.d.tripA,instruments.d.tripB][k]
   toast(labels[k]+(reset&&k?' reset':'')+'   ·   '+val.toFixed(1)+' mi')
  }
  if(id==='radio')tune()
  if(id==='next')g.radio.enabled?g.radio.skip():tune()
  if(id==='mount')toast(detail.toggle()?'Navigator mounted':'Navigator removed')
 }
 function button(e){
  if(!detail||!seat)return null
  const r=canvas.getBoundingClientRect()
  return detail.hover(cam,2*(e.clientX-r.x)/r.width-1,1-2*(e.clientY-r.y)/r.height)
 }
 function pointer(id=null){
  if(over===id)return
  over=id;canvas.style.cursor=id?'pointer':''
  canvas.title=titles[id]||''
 }
 function key(e,challenge){
  const code=e.code
  if(Object.hasOwn(keys,code)){
   signal.select(keys[code])
   return true
  }
  if(!g.desktop||!seat)return
  if(code==='KeyZ'&&e.shiftKey){
   showHands=!showHands
   if(detail)detail.hands.enabled=showHands
   try{localStorage.setItem('bd.seat.hands',showHands?'show':'hide')}catch{}
   toast(showHands?'Driver’s hands visible':'Driver’s hands hidden   ·   Shift + Z to restore')
   return true
  }
  if(challenge)return
  if(code==='Backslash'){
   clean=!clean
   toast(clean?'Clear view   ·   Backslash to restore':'Driving displays on')
   return true
  }
  if(!detail)return
  if(code==='KeyZ'){
   view=(view+1)%subjects.length;clock=0
   toast(subjects[view][0])
   return true
  }
  if(code==='Semicolon'){
   action('blades',e.shiftKey)
   return true
  }
  if(code==='KeyU'||code==='KeyX'){
   action(code==='KeyU'?'mount':'trip',e.shiftKey)
   return true
  }
 }
 function reset(){
  signal.reset();view=0;clock=0
  last=0;dial.classList.remove('turnLeft','turnRight')
 }
 function step(dt,controls,occupied,challenge){
  const available=!g.aboard&&!g.player.truck
  if(seat!==occupied){
   seat=occupied
   hud.classList.toggle('inSeat',seat)
   if(!seat){view=0;pointer();x=-.238;y=0;lens=69;lean=0}
  }
  car.custom.active=!!detail&&available
  if(seat&&!start)load()
  signal.step(dt)
  const check=signal.lamps
  const mask=+check.left+2*check.right
  if(last!==mask){
   last=mask
   dial.classList.toggle('turnLeft',check.left);dial.classList.toggle('turnRight',check.right)
  }
  instruments.step(dt,controls,g.gearbox,air.bdDark.value)
  if(view){
   clock+=dt
   if(challenge||controls.gas||controls.brake||Math.abs(g.player.v)>.23&&clock>1.4)view=0
  }
  const target=subjects[view],u=1-Math.exp(-dt*(view?10.5:15.6))
  lean+=((view===1?1:0)-lean)*u
  x+=(target[1]-x)*u;y+=(target[2]-y)*u;lens+=(target[3]-lens)*u
  if(Math.abs(lens-target[3])<.005)lens=target[3]
  hud.classList.toggle('examining',!!view)
  hud.classList.toggle('clearSeat',seat&&clean&&!challenge)
 }
 return {load,step,reset,key,get trip(){return instruments.d},get lean(){return lean},get clear(){return view||seat&&clean},get pitch(){return x},get yaw(){return y},get fov(){return lens},
  hover(e){if(seat)pointer(button(e))},
  touch(e,drag){
   if(seat&&e.button===0&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<4){
    const id=button(e)
    if(id)action(id,e.shiftKey)
   }
  },
  pan(){view=0},
  draw(renderer,now,sheltered,dt){
   if(g.desktop){
    climateControls.step(dt,g.weather,sheltered,Math.abs(g.player.v||0))
    instruments.d.blades=climateControls.p.stalk/3
    detail?.hands.step(dt,seat&&!view&&!g.toGo?.tilting&&!g.job?.s.cabin,over)
    detail?.update(renderer,now,instruments.d,sheltered)
   }
  }
 }
}
