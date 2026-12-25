// Three power strokes per crank revolution. Build one full four-stroke
// cycle with six slightly different pressure pulses and two unequal banks.
// All harmonics follow the tach, even through the converter and fuel cut.
import {clamp} from './roads.js'
const {PI,sin,cos,min,max,exp}=Math
function pipe(ctx,dest,kind,hz,Q=.64){
 const f=ctx.createBiquadFilter()
 f.type=kind;f.frequency.value=hz;f.Q.value=Q;f.connect(dest)
 return f
}
function volume(ctx,dest,level=0){
 const n=ctx.createGain();n.gain.value=level;n.connect(dest)
 return n
}
function pulse(ctx,dest,induction=false){
 const osc=ctx.createOscillator(),n=128
 if(ctx.createPeriodicWave&&osc.setPeriodicWave){
  const R=new Float32Array(n),I=new Float32Array(n)
  const levels=[.87,.773,1.039,.812,1,.914]
  const offsets=[.000,-.0083,.0004,-.0097,.0019,-.0077]
  for(let i=1;i<n;i++){
   const response=(induction?.33:1)/(1+(i/(induction?30:13))**2)
   const bass=i<2?.105:i===2?.85:i===3?1.688:i===6?(induction?.855:.492):1
   for(let k=0;k<6;k++){
    const theta=2*PI*i*(k/6+offsets[k])
    const gain=response*bass*(levels[k]+(induction&&k%2?.17:0))
    R[i]+=cos(theta)*gain
    I[i]+=sin(theta)*gain
   }
   if(i===3||i===2)I[i]+=(induction?.55:1.1)*bass
  }
  osc.setPeriodicWave(ctx.createPeriodicWave(R,I))
 }
 osc.frequency.value=6.3;osc.connect(dest);osc.start()
 return osc
}
function rough(ctx,source,to,hz,q){
 const src=ctx.createBufferSource(),band=pipe(ctx,to,'bandpass',hz,q)
 src.buffer=source;src.loop=true;src.connect(band);src.start()
 return {src,band}
}
export function engines(ctx,bus,noise){
 const master=volume(ctx,bus)
 const cabinet=pipe(ctx,master,'lowpass',930)
 const exhaust=pipe(ctx,cabinet,'lowpass',300,.925)
 const intake=volume(ctx,cabinet),air=volume(ctx,cabinet),body=volume(ctx,bus),rattle=volume(ctx,cabinet)
 const road=rough(ctx,noise,body,452,.762)
 const intakeNoise=rough(ctx,noise,air,234,.7)
 rough(ctx,noise,rattle,121,2.8)
 const block=pulse(ctx,exhaust),upper=pulse(ctx,intake,true)
 const boom=pipe(ctx,cabinet,'bandpass',101,2.281)
 block.connect(boom)
 const cab=pipe(ctx,cabinet,'bandpass',277,3.52)
 const gritM=volume(ctx,cab)
 upper.connect(gritM)
 const back=volume(ctx,exhaust),valves=volume(ctx,intake)
 rough(ctx,noise,back,135,1.7)
 rough(ctx,noise,valves,941,1.16)
 // A second path adds concrete slap under overpasses and in the Big Dig.
 const reflection=volume(ctx,bus)
 const delay=ctx.createDelay(.17)
 delay.delayTime.value=.105
 master.connect(delay);delay.connect(reflection)
 const grit=volume(ctx,bus)
 const whine=rough(ctx,noise,grit,1400,8.334)
 const hiss=volume(ctx,bus)
 rough(ctx,noise,hiss,2950,2.343)
 const bank=volume(ctx,bus),pedal=volume(ctx,bus)
 const rush=rough(ctx,noise,bank,574,1.894)
 rough(ctx,noise,pedal,132,1.491)
 let last=0,old=0,trail=0
 const rings=[.72,1,1.042,1.83].map((r,i)=>{
  const vol=volume(ctx,bus),o=ctx.createOscillator()
  o.frequency.value=630*r
  o.connect(vol);o.start()
  return {r,o,vol,peak:[.014,.022,.0078,.014][i]}
 })
 function drive(on,mps,gas,slide,t,w,inside,tunnel){
  const now=ctx.currentTime
  const set=(p,x,rate=.06)=>p.setTargetAtTime(x,now,rate)
  const rpm=t?.rpm||765+min(4480,mps*145)+(gas?305:0)
  const load=t?.load??(gas?1:0)
  const wet=tunnel?0:w?.wet||0,snow=tunnel?0:w?.snow||0
  const resonance=1+.0044*sin(now*31)+.0041*cos(now*41.731)+.0027*sin(now*14.3)
  const rev=clamp(rpm/6280,0,1)
  const motor=rpm/120*resonance
  const wind=clamp(mps/33,0,1)
  const slip=clamp(slide*.169,0,1)*(1-.68*snow-.38*wet)
  set(block.frequency,motor,.016)
  set(upper.frequency,motor*1.0017,.036)
  set(exhaust.frequency,121+358*rev+148*load,.031)
  set(cabinet.frequency,inside?810+400*rev:1548+681*load)
  set(master.gain,on?(.053+.054*rev+.105*load)*(inside?.77:1):0,on?.043:.009)
  set(gritM.gain,.14+.057*load)
  set(cab.frequency,239+122*rev,.052)
  set(back.gain,.563+.54*load+.157*sin(now*84))
  set(valves.gain,.164+.378*load+.042*sin(62.24*now))
  set(intake.gain,.076+load*.276)
  set(intakeNoise.band.frequency,304+257*rev)
  set(air.gain,.119+.416*load)
  set(rattle.gain,.115+.065*load)
  set(reflection.gain,tunnel?.366:0,.155)
  set(body.gain,on?(.216+wet*.204)*wind*(inside?.582:1)*(1-.31*snow):0,.08)
  set(road.band.frequency,313+468*wind+563*wet)
  set(road.src.playbackRate,.58+wind*1.09,.033)
  // Mudguard rustle varies with the depth at the four tires. Hydraulic
  // modulation on a hard stop sounds more pronounced in the cabin.
  const feel=t?.feedback,compact=snow*min(1,mps/4.8)
  const scrape=compact*(.039*wind+.463*(feel?.plow||0)+.049*min(1,slide*.246))
  set(bank.gain,on?scrape*(inside?.49:1)*(.892+.108*cos(now*34)):0,.06)
  set(rush.band.frequency,343+wind*611+74*sin(now*16))
  set(rush.src.playbackRate,.64+1.22*wind)
  const pulse=.5+.5*sin((t?.time??now)*PI*24)
  set(pedal.gain,on?(feel?.pedal||0)*(.104+.157*pulse)*(inside?1:.51):0,.013)
  // The tread chirp slides between a few resonances as grip breaks.
  trail=clamp(trail*exp(-max(0,now-last)*7.4)+max(0,slip-old),0,1)
  old=slip;last=now
  set(hiss.gain,on?(.082+.22*trail)*slip*(inside?.59:1):0,.04)
  const pitch=498+226*slip+42*sin(24*now)+28*sin(58.2*now+1.84)+19*sin(9.78*now)+147*wind+192*trail
  for(const {r,o,vol,peak} of rings){
   set(o.frequency,pitch*r,.022)
   set(vol.gain,!on?0:peak*slip*(.66+.28*sin(73*r*now)+.22*sin(now*12+8*r)+trail)*(inside?.57:1),.045)
  }
  set(whine.band.frequency,pitch*1.39,.04)
  set(grit.gain,on?slip*(inside?.192:.326):0,.047)
 }
 return drive
}
