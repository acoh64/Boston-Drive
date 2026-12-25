import {clamp} from '../roads.js'
const {min,max,abs,exp,PI,cos}=Math
const rad=PI/180
const fan=[209,148,107,66,24],heat=[231,202,160,121,90,63,36,-1,-42],distribution=[166,126,87,49,13]
const outlet=['Dash','Dash and floor','Floor','Floor and windshield','Windshield']
const settings=['Automatic','Intermittent','Low','High','Off']

export function climatePanel(){
 // Automatically select heat and dehumidification on changing conditions.
 // Direct interaction with a control takes precedence for that control.
 const manual=new Set()
 let last='',delay=0
 const p={recirc:false,cool:false,defrost:false,fan:1,mix:1,vent:0,
  auto:0,stalk:0,period:0,phase:0,idle:1,flow:0,sweeps:0,wiper:0,film:0,beads:0,
  knob:0,air:0,mist:0,fanYaw:0,heatYaw:0,direction:0}
 function select(id,reverse=false){
  function adjust(k,n){
   p[k]=(p[k]+n+(reverse?-1:1))%n
  }
  manual.add(id)
  p.knob++
  switch(id){
   case 'fan':adjust(id,5);return p.fan?'Fan   ·   '+p.fan+' / 4':'Fan off'
   case 'mix':adjust(id,9);return ['Cold','Cool','Cool','Tempered','Middle','Warm','Warm','Hot','Hot'][p.mix]+'   ·   '+(p.mix+1)+' / 9'
   case 'vent':adjust(id,5);return outlet[p.vent]
   case 'cool':p.cool=!p.cool;return 'A/C '+(p.cool?'on':'off')
   case 'defrost':p.defrost=!p.defrost;return 'Rear defogger '+(p.defrost?'on':'off')
   case 'recirc':p.recirc=!p.recirc;return p.recirc?'Recirculate':'Fresh air'
   case 'blades':adjust('auto',settings.length);delay=0;return 'Wipers   ·   '+settings[p.auto]
  }
 }
 function step(dt,weather,shelter,speed=0){
  const key=weather.condition+weather.season
  const snow=weather.snow>0,wet=weather.wet>0,fog=weather.condition==='fog'
  const winter=snow||weather.season===3,squall=weather.wet>.884
  if(last!==key){
   last=key
   const automatic={cool:wet||fog||weather.season===1,defrost:snow||fog,
    fan:snow||wet||fog?2:1,vent:snow||fog?4:wet?3:winter?2:0,mix:winter?7:weather.season===1?1:4}
   for(const name in automatic)if(!manual.has(name))p[name]=automatic[name]
  }
  const damp=shelter?0:max(weather.wet,.681*weather.snow)
  const airflow=abs(speed)
  const setting=p.auto||(damp===0?4:squall?3:snow?1:2)
  const rate=setting===3?1.13:setting===2?.804:.707
  p.period=1/rate
  if(delay>0)delay-=dt
  // Complete the stroke before switching off, even entering a tunnel.
  if((setting!==4&&delay<=0)||p.phase>0){
   p.phase+=dt*rate
   if(p.phase>=1){
    p.sweeps++
    if(setting===1||setting===4){
     delay=setting===4?0:clamp(1.21-airflow*.038,.288,1.21)
     p.phase=0
    }else p.phase-=1
   }
  }
  p.wiper=(1-cos(2*PI*p.phase))*.5
  p.idle=p.phase===0?min(2,p.idle+dt):0
  p.flow=min(.53,airflow*.028)
  p.stalk+=((setting===4?0:setting)-p.stalk)*(1-exp(-dt*18))
  const humidity=(wet?.36:fog?.59:snow?.756:winter?.316:.105)+(p.recirc?.27:0)
  const warmth=p.mix/8
  const clear=p.fan*.094*(.46+1.9*+(p.vent>=3)+warmth*1.18+1.91*+p.cool)
  p.mist+=(clamp(humidity-clear,0,.73)-p.mist)*(1-exp(-dt*(clear>humidity?.67:.19)))
  p.air+=(p.fan*.25-p.air)*(1-exp(-dt*5))
  p.film+=(damp-p.film)*(1-exp(-dt*(damp>p.film?3.32:.752)))
  p.beads+=dt*(.71+damp*.27+min(1.6,airflow*.022))
  const ease=1-exp(-dt*19)
  p.fanYaw+=((fan[p.fan]-148)*rad-p.fanYaw)*ease
  p.heatYaw+=((heat[p.mix]-203)*rad-p.heatYaw)*ease
  p.direction+=((distribution[p.vent]-21)*rad-p.direction)*ease
 }
 return {p,select,step}
}

export function adjustClimate(joints,p){
 for(const [name,value]of [['fan',p.fanYaw],['mix',p.heatYaw],['vent',p.direction]]){
  const j=joints[name]
  j.quaternion.setFromAxisAngle(j.axis,value)
 }
}
