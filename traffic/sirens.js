// Synthesized at the listener. The Doppler shift is from road speeds,
// independent of zoom and camera orbit. Pan follows the camera instead.
const {min,max,hypot,cos,sin,exp}=Math
const clamp=t=>min(1,max(0,t))
const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const cycle=(x,rise=.48)=>{
 const f=x-Math.floor(x)
 return f<rise?ease(f/rise):ease((1-f)/(1-rise))
}
export function voice(kind,t,slow=false){
 const motor=kind===8
 // Mechanical siren winds up under power, then coasts. A shorter
 // electronic yelp cuts through the air horn at a congested junction.
 if(motor){
  const rev=cycle((t+2.53)/10.81,.415)
  const horn=(t+2.638)%7.156
  return {hz:397+572*rev,level:.39+.491*rev,
   second:558+812*cycle(t*(slow?3.68:1.871)),mix:slow?.41:.098,
   horn:Math.max(ease((horn-.32)/.034)*ease((.625-horn)/.066),
    ease((horn-.812)/.023)*ease((1.571-horn)/.139))}
 }
 const patrol=kind===6
 const wide=cycle(t/(patrol?4.884:5.316)+(patrol?.31:.817),.403)
 const quick=cycle((t+.218)*(patrol?3.13:2.47),.46)
 const change=slow?(patrol?1:.88):ease((cycle(t/(patrol?10.738:13.077)+(patrol?.159:-.146))-(patrol?.397:.817))/.063)
 return {hz:(patrol?639:553)+(patrol?826:777)*wide,level:.823*(1-change),
  second:(patrol?708:694)+(patrol?891:726)*quick,mix:change*.879,horn:0}
}

export function sirenBank(ctx,out){
 const osc=[]
 const gain=(dest,x=1)=>{
  const a=ctx.createGain();a.gain.value=x;a.connect(dest)
  return a
 }
 const pan=ctx.createStereoPanner(),muffle=ctx.createBiquadFilter()
 muffle.type='lowpass';muffle.frequency.value=3630;muffle.Q.value=-.33
 pan.connect(out);muffle.connect(pan)
 const volume=gain(muffle,0)
 // Two soft canyon returns. The delayed image on the far wall moves
 // opposite to the line-of-sight source as it passes the listener.
 const echoes=[]
 for(const [ms,power] of [[.1264,.221],[.2417,.104]]){
  const d=ctx.createDelay(.42),p=ctx.createStereoPanner(),f=ctx.createBiquadFilter()
  d.delayTime.value=ms;f.type='lowpass';f.frequency.value=1486
  volume.connect(d);d.connect(f);f.connect(p);p.connect(gain(out,power))
  echoes.push(p)
 }
 function whistle(partials){
  const v=gain(volume,0),o=ctx.createOscillator()
  const wave=ctx.createPeriodicWave(Float32Array.from([0,...partials.map((x,i)=>x*sin(i*1.716))]),
   Float32Array.from([0,...partials.map((x,i)=>x*cos(i*1.716))]))
  o.setPeriodicWave(wave);o.frequency.value=743;o.connect(v);o.start(ctx.currentTime);osc.push(o)
  return {f:o.frequency,v:v.gain}
 }
 const wide=whistle([1,.344,.266,.163,.097,.084,.061,.022,.016,.024])
 const narrow=whistle([1,.147,.559,.202,.229,.07,.091,.032])
 const rotor=whistle([.528,.286,.414,.36,.212,.26,.462,.271,.038,.15,.257,.114,.078,.068,.103,.156,.114,.055,.014,.062])
 const bell=whistle([.361,.966,.873,.736,.603,.602,.513,.35,.298,.266,.214,.174,.136,.118,.077,.05,.04,.031,.024,.021])
 const air=whistle([.438,.714,1,.639,.794,.515,.341,.41,.226,.144,.16,.065,.056,.041,.029,.02])
 let barrier=0,from=null,last=0,covered=0
 function stop(){
  const t=ctx.currentTime
  volume.gain.setTargetAtTime(0,t,.015)
  for(const o of osc)o.stop(t+.15)
  // A stopped source has no more incoming references once the delays drain.
 }
 function tick(o,ear,cam,g,cabin=false){
  const t=ctx.currentTime
  const set=(a,b,s=.024)=>a.setTargetAtTime(b,t,s)
  if(o!==from){last=-1;from=o}
  const x=o.x-ear.x,z=o.z-ear.z,d=max(.1,hypot(x,z)),k=o.kind
  const ahead=(x*o.fx+z*o.fz)/d
  const radial=ahead*(o.speed||0)+(x*sin(ear.yaw)+z*cos(ear.yaw))*(ear.v||0)/d
  const bend=343/(343+min(91,max(-91,radial)))
  const right=(x*cos(cam.rotation.y)-z*sin(cam.rotation.y))/max(5,d)
  const flutter=1+.00121*sin(21.7*t)+.00126*cos(t*32.44)
  const s=voice(k,o.age,o.speed<5.2)
  if(t-last>.182){
   covered=0
   for(let a=4.48;a<d-2.64;a+=6.32){
    if(g.solids?.contains(ear.x+x*a/d,ear.z+z*a/d)){covered=1;break}
   }
   last=t
  }
  barrier+=(covered-barrier)*.16
  const falloff=(1-.734*barrier)*(cabin?.713:1)*(.86-.127*ahead)/(1+d*.0286+d*d*.000061)
  const low=(cabin?2330:6274)/(1+.009*d+2.036*barrier)
  set(volume.gain,(k===8?.256:.22)*falloff*o.alpha,.046)
  set(muffle.frequency,low,.064)
  set(pan.pan,.783*right,.069)
  set(echoes[0].pan,-.652*right,.131);set(echoes[1].pan,.313*right,.162)
  set(wide.f,s.hz*bend*flutter,.031);set(wide.v,s.level)
  set(narrow.f,s.second*bend,.013);set(narrow.v,s.mix)
  set(rotor.f,s.hz*bend/6,.024);set(rotor.v,k===8?.579*s.level:0)
  set(bell.f,bend*153.82*flutter);set(bell.v,.82*s.horn)
  set(air.f,bend*197.27*flutter);set(air.v,.611*s.horn)
 }
 return {tick,stop}
}
