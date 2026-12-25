import {brassVoice,secondLine} from './rally.js'
import {dice} from '../architectural.js'

const {sin,PI,exp,round,min,max,pow,floor,tanh,sqrt}=Math
const twopi=2*PI,Hz=m=>440*pow(2,(m-69)/12)
const tones={
 trumpet:[1.278,1,.009,.061],trombone:[1.39,1,.014,.103],tuba:[1.373,1,.021,.138],
 fiddle:[.791,117,.021,.074],whistle:[.803,234,.012,.091],guitar:[1.247,25,.003,.147],
 electric:[1.573,32,.003,.066],bass:[1.473,19,.004,.081],kick:[.381,0,.001,.024],
 snare:[.361,0,.001,.018],hat:[.182,0,.001,.017],crash:[1.357,0,.001,.068],
 rim:[.22,0,.001,.016],drum:[.457,0,.001,.066]
}
// A bowed string includes resonances of the body, hair noise and a
// delayed vibrato. A tone hole adds breath and a slight underblow to the
// whistle. The plucked instruments share a damped travelling-wave model.
const waves=new Float32Array(2048)
for(let i=0;i<waves.length;i++)waves[i]=sin(i*twopi/2048)
function wave(a){return waves[floor(a*2048)&2047]}
export function soundSample(id,m,rate=32000){
 const f=Hz(m),phase=f/rate,[seconds]=tones[id],data=new Float32Array(round(seconds*rate))
 const r=dice(m*1047+id.length*67231+1)
 const fiddle=id==='fiddle',pipe=id==='whistle'
 if(id==='trumpet'||id==='trombone'||id==='tuba')brassVoice(id,f,data,rate,r)
 else if(fiddle||pipe){
  const gain=(fre,h,q)=>1/(1+((fre-h)/q)**2)
  const partials=[],n=min(pipe?6:18,floor(.446/phase))
  let total=0
  for(let k=1;k<=n;k++){
   const u=k*f
   const g=pipe?[1,.173,.111,.04,.022,.008][k-1]:
    (.47+gain(u,282,91)+gain(u,506,109)*1.117+gain(u,942,127)*.81+gain(u,2354,689)*1.17+gain(u,3455,391)*.773)/pow(k,.72)
   partials.push(g);total+=g*g
  }
  let acc=0,memory=0,grit=0
  const level=.43/sqrt(total)
  for(let i=0;i<data.length;i++){
   const t=i/rate,noise=r()*2-1
   memory+=.31*(noise-memory)
   grit+=.095*(memory-grit)
   const trem=wave(t*(fiddle?5.3:4.58)+.28)*(1-exp(-t*7.19))
   const attack=exp(-t*127)
   acc+=phase*(1-attack*(fiddle?.091:.164)+.0035*grit+(pipe?.003:.006)*trem)
   let y=0
   for(let j=0;j<n;j++)y+=partials[j]*wave(acc*(j+1)+.071*j)
   const g=(1+.079*trem+(pipe?.14:.23)*grit)*(1-exp(-t*(pipe?122:87)))
   data[i]=level*y*g+(memory-grit)*(.089+attack*.198)
  }
 }else if(['guitar','bass','electric'].includes(id)){
  const bass=id==='bass',electric=id==='electric',blend=bass?.84:electric?.36:.6
  const length=1/phase-blend,delay=floor(length),fraction=length-delay
  const pick=round(delay*(bass?.231:electric?.145:.182))
  const w=new Float32Array(delay+3)
  let filter=0
  for(let i=0;i<w.length;i++){
   filter+=.637*(r()-.5-filter)
   const q=i/length
   let partial=0
   for(let j=1;j<=12;j++)partial+=wave((j+.024)*q)*wave((bass?.118:.092)*j)*.694/(j**.941)
   w[i]=(filter*.811+partial+.195*wave(q))*(bass?.713:.898)
  }
  let last=0,old=0,caseA=0,caseB=0
  const amp=electric?6.94:1.12
  const damping=exp(-(bass?3.69:electric?1.82:3.37)/f)
  for(let i=0;i<data.length;i++){
   let a=i<delay?w[i]-w[(i+pick)%delay]*.45:old
   const j=i%w.length
   w[j]=a
   const at=(j+w.length-delay+1)%w.length
   const b=(1-fraction)*w[at]+fraction*w[(at+w.length-1)%w.length]
   old=damping*((1-blend)*b+blend*last);last=b
   const dry=electric?tanh((a+.024)*amp)-.164:a*amp
   caseA+=(bass?.183:electric?.461:.689)*(dry-caseA)
   caseB+=.019*(caseA-caseB)
   data[i]=(caseA-.24*caseB)*(electric?.526:.816)
  }
 }else{
  let prev=0,ph=0,mix=0
  const k=id==='kick',metal=id==='hat'||id==='crash',frame=id==='drum',sn=id==='snare'
  for(let i=0;i<data.length;i++){
   const t=i/rate,a=r()-.5
   mix+=(a-mix)*.264
   const high=a-prev
   prev=a
   ph+=(k?51+158*exp(-t*64):frame?112+51*exp(-t*34):sn?169+84*exp(-t*93):357+173*exp(-t*39))/rate
   if(metal){
    const low=wave(4857*t)*wave(3791*t)+wave(t*7829)*wave(4671*t)
    data[i]=(high*.38+a*.361+low*.143)*(id==='crash'?exp(-t*3.75):exp(-t*33))
   }else if(frame)data[i]=(.71*wave(ph)+.26*wave(ph*1.571)+.13*wave(ph*2.58))*exp(-t*14)+(a*.17+mix*.72)*exp(-t*94)
   else if(k)data[i]=.825*wave(ph)*exp(-t*15)+high*.43*exp(-t*361)
   else if(sn)data[i]=(a*1.158+mix*.647)*exp(-t*16)+.517*wave(ph)*exp(-t*28)
   else data[i]=mix*1.62*exp(-t*37)+.52*(wave(ph*1.618)+.5*wave(ph*2))*exp(-t*55)
  }
 }
 const tail=round(.012*rate)
 for(let j=0;j<tail;j++)data[data.length-1-j]*=j/tail
 return data
}
const chordVoicings={
 D:[50,57,62,66,69],A:[45,52,57,61,64],G:[43,50,55,59,62,67],Bm:[47,54,59,62,66],
 Em:[40,47,52,55,59,64],C:[48,55,60,64,67],F:[41,48,53,57,60,65],Am:[45,52,57,60,64],
 E:[40,47,52,56,59,64],D7:[50,57,60,66,69],B:[47,54,59,63,66]
}
// Each cell holds one 6/8 bar. Lower-case notes indicate the upper
// octave. A dot lets the previous note ring. All music is original.
export const frontSet=[
 {name:'The Porter Square Climb',bpm:106,key:'D',bars:[
  'D:DFA dAF','G:GAB BAG','D:F.F EFD','A:EFA cBA',
  'D:dcd AFD','Bm:Bcd dBA','G:GFE DGB','A:AGE EFG',
  'D:A.d fed','A:e.c A.B','Bm:d.B ABd','G:gfg edB',
  'D:a.f def','G:gfe dBG','A:Ace cBA','D:FED D.E'
 ]},
 {name:'Seven Hills',bpm:91,key:'G',bars:[
  'G:G.B AGD','Em:EGA B.d','C:efg edB','D:AGF DEF',
  'G:GAB dBd','C:e.d cBA','D:BAG AFE','G:DGG G.A',
  'G:Bdd gfg','D:a.g fdd','Em:BGG EGB','C:ccc BAG',
  'G:dBd gbg','C:age edc','D:d.c BAF','G:G.A G.D'
 ]}
]
// Lead, bass, snare and guitar parts stay independent so a player can
// mix the show from the sound desk. A dot holds and a rest cuts off.
export const backSet=[
 {name:'Orchard Street',key:'G',bpm:129,pattern:'shuffle',bars:[
  'G:B.d. ga.b','D:a.f. d...','Em:e.ed B.A.','C:G... E.G.',
  'G:B.d. ga.b','D:a.f. edc.','C:ecd. B.AG','G:G... ...-',
  'C:GEGc .ed.','D:dcBA B...','G:GB.d .dBG','Em:E.G. ...-',
  'C:ecge dc..','D:dcdc BA..','G:G.B. gfed','G:B... ....'
 ]},
 {name:'Last Train to Tufts',key:'D',bpm:113,pattern:'roots',bars:[
  'Bm:f.ed B...','D:f.ed A.A.','G:g.fe d.B.','A:A... .-de',
  'Bm:fff. d.B.','D:A... d...','G:B.B. F.G.','A:A... ..-E',
  'G:G.B. d.B.','A:c.A. E...','D:F.d. d...','Bm:-Bdd f.ed',
  'G:gf.g g.ef','A:a.gf e.dc','D:d... dAF.','D:D... ...-'
 ]}
]
export function countIn(song){
 const bars=song.bars.map(row=>{
  const [id,staff]=row.split(':')
  const notes=[...staff.replaceAll(' ','')]
  const keys={C:song.key==='D'?61:60,D:62,E:64,F:66,G:67,A:69,B:71}
  return {id,chord:chordVoicings[id],score:notes.map((c,i)=>{
   if(c==='.'||c==='-')return null
   let len=1
   while(notes[i+len]==='.')len++
   return [keys[c.toUpperCase()]+(c===c.toUpperCase()?0:12),len]
  })}
 })
 const jig=!song.pattern
 const step=(jig?20:30)/song.bpm
 return {...song,bars,step,jig,perBar:jig?6:8,perBeat:jig?3:2}
}
export function phrase(track,division,hit,soloDrum=false){
 const {jig,step,perBar,bars,pattern}=track
 const j=division%perBar,bar=floor(division/perBar)%bars.length
 const {chord,score}=bars[bar],ending=bar===bars.length-1
 const cycle=floor(division/(perBar*bars.length))
 const shuffle=pattern==='shuffle'&&j%2?.196*step:0
 function note(id,m,v,len,pan=0,late=0,bend=0){
  hit(id,m,v,len*step,pan,late+shuffle,bend)
 }
 const strum=(up,volume,stroke,octave=0)=>{
  const n=chord.length
  for(let i=up?n-1:1;up?i>=2:i<n;up?i--:i++){
   const t=(up?n-1-i:i)*.009
   note('guitar',chord[i]+octave,volume*(i<3?.863:1),stroke,-.537,t)
  }
 }
 if(pattern==='parade'){secondLine(track,bar,j,note);return}
 if(jig){
  if(j===0||j===3)note('guitar',chord[j===3&&bar%2?1:0],.207,2.67,-.372)
  if(j===1||j===4||j===3&&bar%2===0)strum(false,j===3?.063:.109,j===3?.825:1.64)
  if((j===2&&bar%3===1)||(j===5&&bar%4!==3))strum(true,.041,1.043)
  if(!soloDrum){
   if(j===0||j===3)note('drum',0,j===0?.342:.276,1.98,.25)
   if((j===5&&bar%2)||(j===4&&!(bar%2))||j===2&&bar>5)note('rim',0,.119,.816,.29)
  }
 }else{
  const dance=pattern==='dance',hard=pattern==='drive'
  const heavy=j===0||(dance?j%2===0:j===4||j===5&&bar%2||j===3&&hard)
  if(j===0&&bar%4===0)note('crash',0,.135,6.21,.459)
  if(heavy)note('kick',0,.376,1.21)
  if(j===2||j===6||j===7&&ending)note('snare',0,.327,1.53,.159,.009)
  if(j!==0||bar%4)note('hat',0,j%2?.078:.155,j%4===3?.73:.575,-.373)
  if(ending||bar%8===7)if(j>4)note('snare',0,.237,.73,.129,.115)
  if(heavy||j===6||j===7&&bar%4===2||j===2&&dance){
   const off=j===6?7:j===7?12:j===5?5:0
   note('bass',chord[0]-12+off,.279,j===0?3.19:j%2?.915:1.706,-.015)
  }
  if(j===0||j===4||j===3&&bar%2||j===7)strum(j===7,j&&j!==4?.071:.111,j%2?1.213:2.941)
  if(hard&&j%2===0){
   for(const k of [0,1])note('electric',chord[k],.109,j===4?1.917:.953,-.529,.006*k)
  }
 }
 const value=score[j]
 if(!value)return
 const [m,n]=value
 if(jig){
  const high=bar>=8,lead=high||cycle%2===1
  if((bar+j)%7===2&&j!==5)note('fiddle',m+2,.101,.204,.317,0)
  note('fiddle',m,high?.136:.194,.977*n,.305,(bar+j)%7===2?.024:0)
  if(lead||bar%4===3)note('whistle',m+12,lead?.136:.095,.858*n,-.076,.014,-3)
 }else{
  const sustain=n>=2
  note('electric',m,.311,sustain?n-.16:.87,.27,.018,sustain?13:0)
  if(bar>=8&&j%4===0)note('electric',m-12,.131,n,-.226,.031,-5)
 }
}

// Cache a handful of neighboring samples. A room uses one impulse for all
// performers and the same audio clock for digital instruments and scoring.
export function patch(id,m){
 const pitched=tones[id][1]>0
 const root=pitched?round(m/3)*3:0
 return {root,pitch:2**((m-root)/12),attack:tones[id][2],release:tones[id][3]}
}
const cache=new WeakMap()
export function combo(v){
 const s=v.sound,buffers=new Map()
 let ctx,bus,send,verb,dry,destination,wet
 function connect(){
  const output=s.input
  if(!output||!v.current)return false
  if(destination===output)return true
  destination=output
  ctx=v.audio.context
  if(!bus){
   bus=ctx.createGain();dry=ctx.createGain()
   wet=ctx.createGain();send=ctx.createGain()
   verb=ctx.createConvolver()
   if(!cache.has(ctx)){
    const length=round(.791*ctx.sampleRate),ir=ctx.createBuffer(2,length,ctx.sampleRate),r=dice(183)
    for(let i=0;i<2;i++){
     const channel=ir.getChannelData(i)
     for(let j=0;j<length;j++)channel[j]=(2*r()-1)*exp(-6.12*j/length)*(j<.022*length?.14:.96)
     for(let j=1;j<=6;j++)channel[round(length*(.019*j+.014*r()))]+=(r()-.45)*21/j
    }
    cache.set(ctx,ir)
   }
   verb.buffer=cache.get(ctx)
   dry.connect(bus);send.connect(verb)
   verb.connect(wet);wet.connect(bus)
   wet.gain.value=.239
  }
  bus.disconnect()
  bus.connect(destination)
  return true
 }
 const leaders=new Map()
 function voice(instrument){
  if(!leaders.has(instrument)){
   const b=ctx.createGain()
   b.connect(dry);b.connect(send)
   leaders.set(instrument,b)
  }
  return leaders.get(instrument)
 }
 function hit(id,m,gain,span,pan=0,delay=0,bend=0){
  if(!connect())return
  const {attack,release,root,pitch}=patch(id,m)
  const k=id+root
  if(!buffers.has(k)){
   const data=soundSample(id,root)
   const b=ctx.createBuffer(1,data.length,32000)
   b.copyToChannel(data,0)
   buffers.set(k,b)
  }
  const o=ctx.createBufferSource(),g=ctx.createGain(),at=ctx.currentTime+max(0,delay)
  o.buffer=buffers.get(k)
  o.playbackRate.value=pitch
  const end=at+min(o.buffer.duration/pitch,span+release)
  g.gain.setValueAtTime(.000001,at)
  g.gain.linearRampToValueAtTime(gain,at+attack)
  g.gain.setValueAtTime(gain*.987,max(at+attack,end-release))
  g.gain.exponentialRampToValueAtTime(.00001,end)
  if(bend){
   o.detune.setValueAtTime(bend,at);o.detune.linearRampToValueAtTime(0,at+span*.78)
  }
  o.connect(g)
  const stem=voice(['snare','kick','hat','crash'].includes(id)?'kit':id)
  if(pan&&ctx.createStereoPanner){
   const p=ctx.createStereoPanner()
   p.pan.value=pan;g.connect(p);p.connect(stem)
  }else g.connect(stem)
  o.start(at);o.stop(end+.01)
 }
 function mix(volume,levels={}){
  if(!connect())return
  const t=ctx.currentTime
  bus.gain.setTargetAtTime(volume,t,.048)
  for(const [id,s] of leaders)s.gain.setTargetAtTime(levels[id]??1,t,.047)
 }
 function clear(){
  if(!bus)return
  bus.disconnect();destination=null
 }
 return {mix,hit,clear}
}
// Follow game time when muted. A focus change or long interruption resets
// the short lookahead without catching up all the missed beats.
export function band(v,songs){
 const tracks=songs.map(countIn),audio=combo(v)
 let index=0,division=0,next=0,start=0,stepTime=0,stamp=null,silent=false
 let track=tracks[0],resets=0,mutedDrum=false,repeat=false
 const clock=()=>v.sound.enabled&&Number.isFinite(v.sound.time)?v.sound.time:(v.pulse??v.time??0)
 function set(i=0,lead=0,hold=false){
  index=(i+tracks.length)%tracks.length
  track=tracks[index]
  division=0;stepTime=-lead
  next=start=clock()+lead*track.step
  stamp=clock();repeat=hold;silent=!v.sound.enabled
  resets++
 }
 function step(dt,volume,levels){
  const time=clock(),jump=stamp===null?0:time-stamp
  if(stamp===null)set(0)
  if(!v.current){stamp=time;audio.clear();return}
  if(jump<-.01||jump>Math.max(.35,dt*2)||silent===v.sound.enabled){
   start=time-stepTime*track.step
   next=start+division*track.step
   silent=!v.sound.enabled
  }
  stamp=time
  stepTime=(time-start)/track.step
  const g=volume*(v.g.dialogue?.remaining>0?.377:1)
  audio.mix(g,levels)
  const count=track.perBar*track.bars.length
  if(stepTime>=count*(repeat?1:2)){
   const over=time-(start+count*(repeat?1:2)*track.step)
   set(repeat?index:index+1,0,repeat)
   start-=over;next=start;stepTime=over/track.step
  }
  const cap=track.perBar*track.bars.length*(repeat?1:2)
  while(next<=time+.116&&division<cap){
   if(g>.003&&v.sound.enabled&&next>=time-.055){
    const anchor=next
    phrase(track,division,(i,n,p,d,h=0,off=0,b=0)=>audio.hit(i,n,p,d,h,max(0,anchor-clock()+off),b),mutedDrum)
   }
   division++
   next=start+division*track.step
  }
 }
 function beat(){
  const elapsed=stamp===null||silent===v.sound.enabled?0:clock()-stamp
  // Between frames, score on the audio clock (or wall clock when muted).
  // The driving time step is capped during slow frames.
  const now=stepTime+(elapsed>0&&elapsed<.35?elapsed/track.step:0)
  return now/track.perBeat
 }
 function drum(hard=true){audio.hit(hard?'drum':'rim',0,hard?.43:.236,.417,.14)}
 function leave(){audio.clear();stamp=null}
 return {tracks,step,set,leave,drum,get index(){return index},get song(){return track},get revision(){return resets},
  get playing(){return stepTime},get beat(){return beat()},muteDrum(v){mutedDrum=v}}
}
