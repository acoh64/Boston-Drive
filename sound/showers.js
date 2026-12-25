import {random,clamp} from '../roads.js'
import {mallet} from '../collisionSound.js'
import {wave,gain,hz,loop,bands} from './kernels.js'
const {PI,min,max,exp,sqrt,sin,cos,abs}=Math

// Broadband distant rain, with transient impacts on glass and a metal
// roof, and a shorter slap from pavement when standing out in the open.
export function shower(roof,side){
 const id=701+side+111*roof,r=random(id),secs=4.718+.641*r()
 const w=wave(secs)
 bands(w,id+911,...(roof?[[146,.8,.14],[437,1.4,.126],[1248,.81,.131],[2794,.91,.066]]:
  [[272,.86,.118],[1014,1,.257],[3240,1.15,.255],[5532,.94,.216],[8726,.84,.112]]))
 const {ring,burst}=mallet(hz,w,r)
 for(let i=0;i<(roof?1083:1958);i++){
  const start=secs*r(),size=r()**4,level=(.18+1.8*size)*(.26+.74*r()),distance=r()**.72
  if(roof){
   const d=(.818+.395*r())*(.29+.82*distance)
   burst(start,.023+size*.021,level*2.14,2567*d,.384)
   burst(start,.048+size*.016,level*.627,916*d,.248)
   ring(start,318*d,.096,level*.34,.082)
   ring(start,790*d,.051,level*.23,.184)
   ring(start,1793*d,.041,level*.176,.149)
   if(size>.616){
    const dt=start+.026+r()*.051
    burst(dt,.03,level*.347,3341,.301)
   }
  }else{
   const f=1343+5639*distance,vol=level*(1.08-.426*distance)
   burst(start,.013+.012*r(),vol*1.67,f,.493)
   burst(start,.031+size*.071,vol*.613,f*.668,.151)
   if(size>.886)ring(start,f*.73,.019,vol*.27,-.21)
  }
 }
 return loop(w)
}

// A sharp near report and a succession of slower arrivals along a
// channel. The diffuse return has independent left and right histories.
export function thunder(size,ear){
 const seed=82878+size*311+ear*1021,r=random(seed),loud=size===0
 const s=loud?6.84:8.12,w=wave(s)
 const body=bands(wave(s),seed,[44,.77,1],[63,.782,.964],[82,.92,.77],[131,.78,.574],[212,.7,.329])
 const air=bands(wave(s),seed+641,[164,.81,.744],[456,.871,.478],[762,.721,.296],[2714,1.25,.181])
 const rug=bands(wave(s),seed+321,[.82,.77,1],[2.73,.944,.71],[8.3,.89,.3])
 for(let j=0;j<w.length;j++){
  const t=j/hz
  const pre=1-exp(-t*(loud?25:2.4))
  const tail=min(1,s-t)*exp(-t*(loud?.571:.396))
  const power=tail*pre*(.29+min(1.14,abs(rug[j]))*.62)
  w[j]=power*(1.29*body[j]+air[j]*.67*exp(-t*(loud?2.7:1.32)))
 }
 const {ring,burst}=mallet(hz,w,r)
 const count=loud?79:48
 for(let i=0;i<count;i++){
  const t=i===0?0:(loud?2.34:3.83)*r()**1.824
  const a=(i?.131+.67*r()**1.27:1.5)*exp(-t*.571)
  burst(t,.692+r()*.991,a*1.46,72+142*r(),.349)
  burst(t,.073+r()*.5,a*.94,217+728*r(),.21)
  ring(t,37+77*r(),.421,a*.437,.51)
  if(loud&&t<.84)burst(t,.097+.391*r(),a*.772,1748+r()*1497,.158)
 }
 return gain(w,.132)
}

export function washStroke(back){
 const r=random(back?792:4122),a=back?.794:1.19
 const s=.522,w=wave(s)
 bands(w,1901+(+back),[134,1.74,1.12],[582,.84,.715],[1191,1.286,.41],[2678,.716,.34])
 const {ring,burst}=mallet(hz,w,r)
 let phi=0,slip=0
 for(let i=0;i<w.length;i++){
  const t=i/w.length,sweep=sin(t*PI)
  const drag=(.64+.29*sin(21*t)+.15*sin(t*127))*exp(-t*7.4)
  phi+=2*PI/hz*(99+44*a+59*sweep+17*sin(t*5.8))
  slip+=2*PI/hz*(back?362+279*sweep+41*t:312+228*sweep+133*t)
  const friction=.199*(sin(phi)+.56*sin(phi*2+.08)+.36*sin(phi*3))*a
   +.131*sin(slip+.063*sin(phi*2))*(1-.67*sweep)
  w[i]=(.381*w[i]*sweep**.941+friction)*sweep**.47+drag*w[i]*.228
 }
 for(let i=0;i<6;i++){
  const start=.005+.059*r()**2
  const p=i?.35:.851
  burst(start,.063,p*1.026,568,.27)
  ring(start,114*a,.092,p*.671,.17)
 }
 const t=back?.454:.472
 burst(t,.053,1.573,552,.253)
 ring(t+.002,back?147:118,.063,1.216,.218)
 ring(t+.005,back?332:261,.047,.416,.171)
 return gain(w,.176)
}
export function blower(){
 const w=bands(wave(2.837),181,[148,.981,.77],[404,.97,.57],[783,1.7,.32],[2184,1,.53])
 for(let i=0;i<w.length;i++)w[i]+=.082*sin(2*PI*317*i/hz)+.053*sin(2*PI*632*i/hz)
 return loop(w)
}
export function detent(){
 const w=wave(.099),r=random(421)
 const {ring,burst}=mallet(hz,w,r)
 burst(.002,.043,1,1228,.21)
 ring(.003,502,.071,.47);ring(.005,243,.089,.38)
 burst(.012,.041,.78,2173,.157)
 return gain(w,.106)
}


export function showers(g,board,rng=Math.random){
 const {player,shot}=board
 let knob=null,edge=null,storm=null,previous=-2
 function strike(time){
  const q=rng()
  // Delay in simulation seconds. Mute, pausing, and going indoors
  // discard a pending strike so it won't follow a teleport.
  storm={at:time+.537+q*2.768,pan:(rng()-.5)*1.22,near:q<.411,rate:.778+.337*rng(),level:(1-q*.59)*.587}
 }
 function idle(){
  knob=null;edge=null;storm=null;previous=-2
 }
 function update(time,cabin,sheltered){
  const heater=g.heater,p=g.player,w=g.weather
  const roof=cabin&&heater&&!g.aboard&&!p.truck,exposed=sheltered?0:1
  const wind=clamp(abs(p.v||0)*.038,0,1),wet=w.wet*exposed
  const flurry=w.snow*exposed
  const sway=sin(time*.467)*.04+.057*sin(time*1.537)*sin(.294*time)
  const drops=wet*(roof?.061:.482)+flurry*.023
  const pane=roof?(.174+.066*wind)*(wet+.185*flurry):0
  for(const k of [-1,1]){
   const name=k<0?'left':'right'
   const drift=.694+.094*k*sway
   const panes=g.car?.custom?.rig?.panes,i=k===1?1:0
   const glass=roof&&panes?min(1,panes[i]+.556*panes[i+2]):0
   const label=name+' rain',body=name+' roof'
   player(label,label,()=>shower(false,k),(drops+wet*.397*glass)*(.184+k*sway*.233),k*drift,.96+.021*k+.058*wind,.189)
   player(body,body,()=>shower(true,k),pane*(.311+k*sway*.257),k*drift,1+.024*k+.067*wind,.14)
  }
  if(w.condition!=='storm')storm=null
  if(storm&&time>storm.at){
   const {level,near,rate,pan}=storm,volume=level*(roof?.738:1)*(sheltered?.18:1)
   if(time-previous<.3)for(const k of [-1,1]){
    const id=near?0:1
    shot('thunder'+id+':'+k,()=>thunder(id,k),volume*(k*pan>0?.83:.55),.94*pan+.31*k,rate*(roof?.85:1))
   }
   storm=null
  }
  previous=time
  const air=roof?heater.air:0
  player('fan','fan',blower,.072*air**1.39,.12,.664+.68*air,.063)
  if(!roof){knob=null;edge=null;return}
  if(knob!==null&&knob!==heater.knob)shot('dial',detent,.138,.36,.911+.167*rng())
  knob=heater.knob
  const phase=heater.phase,pass=phase===0?null:phase>.5?1:0
  if(pass!==null&&edge!==pass&&phase%0.5<.211){
   const force=(.056+.053*heater.film)*(.867+.245/heater.period)
   const rate=(.977+.067*rng())*1.041/Math.max(.842,heater.period)
   shot('arm'+pass,()=>washStroke(pass),force,pass?-.074:.146,rate)
  }
  edge=pass
 }
 return {strike,update,idle}
}
