// Original tunes for Beacon Hill Pub. Each row is two bars in 4/4.
// ~ joins syllables across beats. Vocal notes use MIDI pitch numbers.
export const songbook=[
 {title:'Last Train to Alewife',style:'Pub pop',bpm:108,ink:'#fb735b',bars:[
  ['Last train to Ale~wife, hold that door!', 43,38, 55,59,59,62,59,57,54,57],
  ['I can’t sleep on this plat~form floor.', 40,36, 55,59,59,64,62,60,59,55],
  ['The sign said three, it just turned ten.',43,38, 55,59,59,62,59,57,54,57],
  ['That same red light is back a~gain!',36,38, 55,60,60,59,57,54,57,62],
  ['Oh, Charles Street, I’m so close to home.',40,36, 64,64,62,59,60,60,59,55],
  ['One more stop and I’ll walk a~lone.',43,38, 62,62,59,55,57,59,57,54],
  ['The doors slide wide, I sprint and dive.',36,38, 55,60,59,60,62,57,54,57],
  ['Next stop, Brain~tree. Wrong way a~gain!',43,43, 62,62,59,59,55,57,59,55]]},
 {title:'That Spot’s Mine',style:'Snow day swing',bpm:124,ink:'#5dcfc3',bars:[
  ['I dug my car out half the night.',41,41, 53,57,60,57,58,57,55,53],
  ['Then left one chair there in plain sight.',46,41, 58,58,62,60,57,60,57,53],
  ['A lawn chair bright as Fen~way green,',41,41, 53,57,60,57,58,57,55,53],
  ['The fi~nest throne you’ve ev~er seen.',48,48, 55,55,60,62,64,62,60,58],
  ['Hey, that’s my spot! I cleared that snow!',46,41, 62,62,60,58,60,60,57,53],
  ['You can’t just tow a chair, you know!',48,41, 55,60,60,64,65,60,57,53],
  ['And when I came back up the hill,',46,48, 58,58,62,58,60,60,64,60],
  ['My chair was gone. They left a bill!',41,41, 65,65,60,57,60,57,55,53]]},
 {title:'Iced All Winter',style:'Garage rock',bpm:136,ink:'#b89af4',bars:[
  ['It’s six be~low on Bea~con Hill.',45,41, 57,57,60,64,65,60,57,57],
  ['And I can’t feel my fin~gers still.',48,43, 60,60,64,60,62,59,55,55],
  ['Hot cof~fee? Hey kid, take a hike!',45,41, 57,57,60,64,65,60,57,57],
  ['I want it iced. That’s what I like!',43,45, 62,62,59,55,57,60,57,57]]}
]
const hz=n=>440*2**((n-69)/12)
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
const noteName=n=>['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'][Math.round(n+120)%12]
export function lyricBeats(row){
 const beats=[]
 for(const word of row[0].split(' ')){
  word.split('~').forEach((syll,i)=>beats.push({syll,join:i!==0}))
 }
 return beats
}

// Normalized autocorrelation of a short, decimated block, then a parabolic
// peak fit. Reject silence and unvoiced sounds. Octaves are equivalent.
export function vocalPitch(samples,rate,work){
 const step=Math.max(1,Math.floor(rate/10000))
 const n=Math.floor(samples.length/step),sr=rate/step
 let sum=0,power=0
 for(let i=0;i<n;i++){
  let v=0
  for(let j=0;j<step;j++)v+=samples[i*step+j]
  work[i]=v/step
  sum+=work[i]
 }
 for(let i=0;i<n;i++){
  work[i]-=sum/n
  power+=work[i]*work[i]
 }
 if(power/n<.00004)return null
 let prev=Infinity,left=Infinity,best=0,period=0
 for(let lag=Math.floor(sr/835);lag<=Math.min(sr/70,n*.45);lag++){
  let ab=0,a=0,b=0
  for(let i=0;i<n-lag;i++){
   const x=work[i],y=work[i+lag]
   ab+=x*y;a+=x*x;b+=y*y
  }
  const r=ab/Math.sqrt(a*b+1e-12)
  if(prev>=r&&prev>left&&prev>.68&&prev>best+.055){
   best=prev
   period=lag-1+.5*(left-r)/(left-2*prev+r)
   if(best>.965)break
  }
  left=prev;prev=r
 }
 return period?69+12*Math.log2(sr/(period*440)):null
}
export function pitchDifference(a,b){
 const diff=a-b
 return diff-12*Math.round(diff/12)
}
export function tapPoints(beat){
 const delta=Math.abs(beat-Math.round(beat))
 return delta<=.15?100:delta<=.31?75:delta<=.41?45:0
}

// Schedule small batches ahead on the Web Audio clock. Drawing and scoring
// read this same clock, independently of the frame rate of the 3D scene.
function band(ctx,song,start,mode){
 const swing=song===songbook[1]||song.swing,rock=song===songbook[2]||song.rock,off=swing?2/3:.5
 const beat=60/song.bpm,count=song.bars.length*8
 const bus=ctx.createGain()
 bus.gain.value=.65
 bus.connect(ctx.destination)
 const noise=ctx.createBuffer(1,Math.ceil(.2*ctx.sampleRate),ctx.sampleRate)
 const data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 function envelope(src,t,gain,dur,attack){
  const g=ctx.createGain()
  src.connect(g);g.connect(bus)
  g.gain.setValueAtTime(0,t)
  g.gain.linearRampToValueAtTime(gain,t+attack)
  g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 }
 function synth(t,pitch,gain,len,shape='sine',final=pitch){
  const o=ctx.createOscillator()
  o.type=shape;o.frequency.setValueAtTime(hz(pitch),t)
  if(final!==pitch)o.frequency.exponentialRampToValueAtTime(hz(final),t+len*.65)
  envelope(o,t,gain,len,.006);o.start(t);o.stop(t+len)
 }
 function snare(t,hat=false,level=1){
  const n=ctx.createBufferSource(),f=ctx.createBiquadFilter()
  n.buffer=noise;f.type=hat?'highpass':'bandpass';f.frequency.value=hat?6400:1460
  n.connect(f);envelope(f,t,(hat?.07:.17)*level,hat?.068:.18,.003)
  n.start(t);n.stop(t+.2)
 }
 function play(i){
  const t=start+i*beat
  if(i<0){
   snare(t,true);synth(t,i===-4?88:81,.12,.12,'triangle')
   return
  }
  const row=song.bars[Math.min(i>>3,song.bars.length-1)],bass=row[i%8<4?1:2]
  const chord=[bass+12,bass+(bass===40||bass===45?15:16),bass+19]
  const strum=(at,vol,dur)=>chord.forEach((p,k)=>{
   synth(at+.012*k,p,vol,dur,'triangle')
   synth(at+.012*k,p+12,vol*.37,dur*.75)
  })
  if(i===count){
   const tonic=song.bars.at(-1)[2]
   for(const [j,pitch] of [0,7,12,19,24].entries())synth(t+j*.047,tonic+pitch,.108,beat*1.8,'triangle')
   return
  }
  if(i%2===0||rock&&i%4===3)synth(t,48,.43,.24,'sine',31)
  if(i%2){snare(t);synth(t,54,.09,.14,'triangle',48)}
  snare(t,true,.56);snare(t+off*beat,true)
  synth(t,bass+(i%4===2?7:0),.165,beat*1.16,'triangle')
  if(i%4===0||rock)strum(t,.066,beat*(rock?1.2:2.4))
  if(swing||rock||i%2)strum(t+off*beat,.052,beat*.63)
  else synth(t+off*beat,chord[i%3]+12,.085,beat*.96)
  const pitch=row[3+i%8]+12
  // A short bell guides the singer but leaves room for the voice.
  synth(t,pitch,mode==='mic'?.114:.192,beat*1.33)
  synth(t,pitch+12,.038,beat*.58)
 }
 let next=-4
 const queue=()=>{
  const through=Math.floor((ctx.currentTime+.85-start)/beat)
  while(next<=Math.min(through,count)){
   if(start+next*beat>ctx.currentTime-.05)play(next)
   next++
  }
 }
 queue()
 const timer=setInterval(queue,100)
 return ()=>{clearInterval(timer);bus.disconnect()}
}

const karaokeCSS=`
#pubSing{position:fixed;inset:0;z-index:600;isolation:isolate;--brass:#ffd381;--cream:#fff5dc;--mint:#69edde;--pink:#ff849a;
 color:var(--cream);font:500 16px/1.2 Barlow,sans-serif;display:flex;flex-direction:column;justify-content:space-between;
 padding:max(13px,env(safe-area-inset-top)) max(clamp(10px,2.6vw,36px),env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(clamp(10px,2.6vw,36px),env(safe-area-inset-left));
 background:linear-gradient(#0f080edd,transparent 25%,transparent 43%,#10060d8c 73%,#140711ed);user-select:none;-webkit-user-select:none;touch-action:none}
#pubSing button{border-radius:12px;background:#29151fda;border:1px solid #ffd39155;color:var(--cream);padding:10px 15px;font:700 16px/1.1 Barlow,sans-serif;min-height:43px;gap:7px}
#pubSing button:hover{background-color:#532338}
#pubSing button.s-primary{color:#30141d;background:linear-gradient(#ffe49d,#f6ba62);border:1px solid #fff2a1;text-shadow:0 1px #fff3}
#pubSing button.s-primary:hover{filter:brightness(1.12)}
#pubSing button svg{width:18px;height:18px}
#pubSing .s-top,#pubSing .s-tools,#pubSing .s-foot,#pubSing .s-acts,#pubSing .s-byline{display:flex;align-items:center;gap:9px}
#pubSing .s-top{justify-content:space-between;flex-shrink:0}
#pubSing .s-brand{display:flex;align-items:center;gap:11px;text-shadow:0 2px 6px #000;min-width:0}
#pubSing .s-brand>svg{color:var(--pink);width:38px;height:38px;stroke:currentColor;stroke-width:1.5;fill:none;stroke-linecap:round;filter:drop-shadow(0 0 5px #ff225d);transform:rotate(19deg);flex:none}
#pubSing .s-brand strong{font:bold clamp(17px,2.7vw,25px)/1.12 Georgia,serif;letter-spacing:-.025em;white-space:nowrap;display:block;overflow:hidden;text-overflow:ellipsis}
#pubSing .s-brand>div{min-width:0}
#pubSing small{font:700 11px/1.5 Barlow,sans-serif;text-transform:uppercase;letter-spacing:.125em;color:var(--brass)}
#pubSing .s-top small{display:block}
#pubSing .s-tools{gap:6px;flex-shrink:0}
#pubSing .s-tools button{border-radius:28px;min-height:40px;padding:9px 13px;font-size:15px}
#pubSing .s-deck{position:relative;margin:10px auto 0;max-height:100%;width:min(740px,100%);border-radius:22px;min-height:0;overflow:auto;touch-action:pan-y;padding:20px clamp(12px,3vw,26px);text-align:center;
 background:radial-gradient(ellipse at 52% -100%,#8f3146 4%,transparent 70%),linear-gradient(165deg,#301220fa,#180c15f9 78%);box-shadow:inset 0 0 0 4px #361823,0 10px 50px #130914a3;border:1px solid #fbcd7a85}
#pubSing .s-crest{display:flex;align-items:center;justify-content:center;gap:12px}
#pubSing .s-crest::before,#pubSing .s-crest::after{content:"";width:min(12vw,100px);height:1px;background:linear-gradient(90deg,transparent,#f1bf75b3)}
#pubSing .s-crest::after{transform:rotate(180deg)}
#pubSing h2{margin:4px 0 14px;letter-spacing:-.04em;font:bold clamp(25px,4vw,36px)/1.1 Georgia,serif;text-shadow:0 0 14px #ff954c40}
#pubSing .s-list{display:grid;gap:7px;grid-template-columns:1fr 1fr 1fr}
#pubSing .s-track{flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:13px 4px 10px;background:#170b14a8;position:relative;font-size:clamp(15px,2.2vw,18px)}
#pubSing .s-track .s-trackinfo{display:flex;flex-direction:column;gap:4px}
#pubSing .s-track em{font:500 14px/1.1 Barlow,sans-serif;color:#e2c6c2;white-space:nowrap}
#pubSing .s-track[aria-pressed=true]{border-color:var(--brass);background:#69304666;box-shadow:inset 0 0 0 .8px #fbc779}
#pubSing .s-track[aria-pressed=true] strong{color:var(--brass)}
#pubSing .s-track[aria-pressed=true]::after{content:"✓";position:absolute;right:10px;top:10px;font:700 12px/18px Arial;width:18px;height:18px;background:var(--brass);color:#432031;border-radius:50%}
#pubSing .s-record{width:38px;height:38px;border-radius:50%;box-shadow:0 2px 7px #0009;border:1px solid #fee7ff47;flex-shrink:0;display:grid;place-items:center;
 background:radial-gradient(circle,#fee 2%,#180a10 3% 9%,var(--album) 10% 44%,transparent 45%),repeating-radial-gradient(circle,#fff1 0 1px,#fff0 1px 3px),conic-gradient(#08050e 10%,#7a6574 23%,#06020b 34% 56%,#695963 70%,#08050e 88%)}
#pubSing .s-acts{justify-content:center;margin:15px auto 0}
#pubSing .s-acts button{min-width:170px;max-width:47%;min-height:46px}
#pubSing .s-note{max-width:570px;font-size:14px;line-height:1.35;color:#f1d4c9;margin:10px auto 0;text-wrap:balance}
#pubSing .s-alert{font-size:15px;color:var(--brass);margin:8px 0 0}
#pubSing .s-deck.s-live{width:min(810px,100%);padding:17px 24px 16px;touch-action:none}
#pubSing .s-progress{position:absolute;top:0;left:0;width:100%;height:3px;transform-origin:left;background:linear-gradient(90deg,#ea5e86,#ffc85c);box-shadow:0 1px 6px #ffa45b}
#pubSing .s-line{font:700 clamp(20px,min(4.7vw,4.8vh),44px)/1.12 Barlow,sans-serif;letter-spacing:-.018em;text-wrap:balance;margin:0 0 5px;min-height:1.12em}
#pubSing .s-line span{white-space:nowrap}
#pubSing .s-line b{color:#ffefdc}
#pubSing .s-line b.past{color:#f4b868}
#pubSing .s-line b.now{color:#fff2a6;text-shadow:0 0 10px #ff993f,0 0 20px #ff7338;text-decoration:underline;text-decoration-thickness:.07em;text-underline-offset:.12em}
#pubSing .s-next{font:500 clamp(15px,2.3vw,21px)/1.15 Barlow,sans-serif;color:#dfbfc5;min-height:1.2em}
#pubSing canvas{margin:10px 0 6px;width:100%;height:clamp(48px,11vh,90px);display:block;background:#0b0814bc;border:1px solid #aa657638;border-radius:12px}
#pubSing .s-foot{justify-content:space-between}
#pubSing .s-foot>div{line-height:1.08;flex:1}
#pubSing .s-foot>div:first-child{text-align:left}
#pubSing .s-foot>div:last-child{text-align:right}
#pubSing .s-readout{display:block;color:var(--mint);font:normal clamp(18px,2.7vw,28px)/1 Digits,sans-serif}
#pubSing .s-foot small{letter-spacing:.075em}
#pubSing .s-signal{min-width:135px;font-size:15px;font-weight:700}
#pubSing .s-foot .s-signal span{font:700 17px Barlow,sans-serif}
#pubSing .s-foot button{min-width:180px;touch-action:none;gap:12px}
#pubSing .s-foot kbd{font-size:13px;border-color:#30141d70;margin:0;background:#67304515}
#pubSing .s-total{font:normal clamp(38px,7.8vmin,72px)/1 Digits,Arial,sans-serif;color:var(--brass)}
@media(max-width:600px){
 #pubSing .s-brand{gap:7px}
 #pubSing .s-brand>svg{width:26px;height:26px}
 #pubSing .s-top small{font-size:9px}
 #pubSing .s-tools button{padding:8px 11px;font-size:14px}
 #pubSing .s-tools button span{display:none}
 #pubSing .s-list{grid-template-columns:1fr;gap:6px}
 #pubSing .s-track{flex-direction:row;justify-content:flex-start;text-align:left;padding:8px 14px;gap:12px;font-size:17px}
 #pubSing .s-track em{font-size:13px}
 #pubSing .s-track[aria-pressed=true]::after{top:calc(50% - 9px);right:16px}
 #pubSing .s-acts button{min-width:0;flex:1;padding:9px 4px;font-size:15px}
 #pubSing .s-deck{padding:14px}
 #pubSing .s-deck.s-live{padding:15px 12px 14px}
 #pubSing .s-line{font-size:clamp(18px,5.75vw,30px)}
 #pubSing .s-record{width:34px;height:34px}
 #pubSing .s-foot button{min-width:100px;padding:9px}
 #pubSing .s-signal{min-width:106px}
 #pubSing .s-foot kbd{display:none}
 #pubSing .s-foot small{font-size:9.5px}
 #pubSing .s-note{font-size:13px}
}
@media(max-height:545px){
 #pubSing{padding-top:max(7px,env(safe-area-inset-top));padding-bottom:max(6px,env(safe-area-inset-bottom))}
 #pubSing .s-brand>svg{width:27px;height:27px}
 #pubSing .s-brand strong{font-size:18px}
 #pubSing .s-deck,#pubSing .s-deck.s-live{padding:9px 13px;margin-top:4px}
 #pubSing h2{margin:2px 0 7px;font-size:23px}
 #pubSing .s-crest{display:none}
 #pubSing .s-acts{margin-top:8px}
 #pubSing .s-acts button{min-height:40px}
 #pubSing .s-track{padding:8px 12px;font-size:15px}
 #pubSing .s-track .s-record{display:none}
 #pubSing .s-track[aria-pressed=true]::after{display:none}
 #pubSing .s-track em{font-size:12px}
 #pubSing .s-note{margin-top:6px;font-size:13px}
 #pubSing .s-line{font-size:20px;margin-bottom:3px}
 #pubSing .s-next{font-size:14px}
 #pubSing canvas{margin:5px 0;height:43px}
 #pubSing .s-foot button{min-height:38px;padding:7px 12px}
 #pubSing .s-readout{font-size:18px}
 #pubSing .s-foot .s-signal span{font-size:15px}
}
`
const micIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 9v2a7 7 0 0 0 14 0V9M12 18v4M8 22h8M8 6h3m-3 3h3m2-3h3m-3 3h3"/></svg>'
const playIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4L20 12L6 20Z" fill="currentColor"/></svg>'
const closeIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19"/></svg>'


const plain=row=>row[0].replaceAll('~','')
const total=song=>song.bars.length*8
const target=(song,n)=>song.bars[n>>3][3+n%8]
const round=(c,x,y,w,h,r,fill)=>{
 c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}

// The timing post stays fixed, while the notes move under it from the right.
// In vocal mode the cyan cursor follows the nearest octave of the live pitch.
function staff(canvas,song,beat,hits,voice,pitch){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 const ratio=Math.min(2,window.devicePixelRatio||1)
 if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){
  canvas.width=Math.floor(w*ratio);canvas.height=Math.floor(h*ratio)
 }
 const c=canvas.getContext('2d')
 c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h)
 const post=Math.round(w*.235),unit=w/(w>530?10:7)
 const y=m=>h*.85-clamp(m-52,0,14)/14*h*.7
 const dy=Math.max(7,h*.14),hi=total(song)
 for(let i=0;i<5;i++)round(c,0,h*.15+i*h*.175,w,1,0,'#fff6d711')
 const halo=1-2*Math.abs(beat-Math.round(beat))
 round(c,post-unit*.18,1,unit*.36,h-2,6,'rgba(255,192,94,'+(.12+halo*.18)+')')
 round(c,post-1,0,2,h,0,'#ffdb86')
 for(let i=Math.max(-4,Math.floor(beat)-3);i<Math.min(hi,Math.ceil(beat)+9);i++){
  const x=post+(i-beat)*unit,passed=i<beat-.46
  const active=Math.round(beat)===i
  if(!(i%4))round(c,x,0,1,h,0,'#fcbb7755')
  if(i<0){
   c.fillStyle=passed?'#886868':'#ffda86';c.font='700 '+(active?24:17)+'px Barlow'
   c.textAlign='center';c.textBaseline='middle';c.fillText(-i,x,h*.5);continue
  }
  const level=y(target(song,i))
  const color=hits[i]?'#6eeadd':passed?'#67545b':active?'#ffda86':'#f0d3d5'
  round(c,x-2,level-dy/2,unit*.76,dy,dy/2,color)
  c.fillStyle=color;c.beginPath();c.arc(x,level,dy*.64,0,2*Math.PI);c.fill()
  if(!voice&&!passed)round(c,x-1,level+dy*.59,2,Math.max(1,h-level),0,'#f4c47367')
 }
 if(voice&&pitch!==null&&beat<hi){
  const desired=target(song,Math.max(0,Math.floor(beat)))
  const py=y(desired+pitchDifference(pitch,desired))
  c.beginPath();c.arc(post,py,7,0,Math.PI*2);c.fillStyle='#65fff1';c.fill()
  c.strokeStyle='#0e313c';c.lineWidth=2;c.stroke()
 }
}

export function pubSing({venue='Beacon Hill Pub',area='Charles Street',tracks=songbook,onResult}={}){
 let ui,finish,prior,state,mode,ctx,source,analyser,stream,frame,stopBand,epoch=0
 let song=tracks[0],start,hits,score,streak,matched,syllables,line,mark,until
 const best=new Map()
 const find=q=>ui.querySelector(q)
 const listen=(el,fn)=>{find(el).onclick=fn}
 const beat=()=>state==='live'?(ctx.currentTime-start)*song.bpm/60:null
 const release=media=>media?.getTracks().forEach(track=>track.stop())
 function stop(){
  epoch++
  const rail=ui&&find("canvas")
  if(rail)rail.width=0
  cancelAnimationFrame(frame);stopBand?.();stopBand=null
  release(stream);stream=null
  source?.disconnect();source=null;analyser=null
  const retired=ctx
  ctx=null
  if(retired&&retired.state!=='closed')retired.close().catch(()=>{})
 }
 function close(){
  if(!ui)return
  state='off';stop()
  removeEventListener('keydown',key,true)
  removeEventListener('pagehide',hide)
  document.removeEventListener('visibilitychange',hide)
  ui.remove();ui=null
  const callback=finish
  finish=null
  if(prior?.isConnected)prior.focus({preventScroll:true})
  callback?.()
 }
 function hide(e){
  if((e.type==='pagehide'||document.hidden)&&ui&&(state==='live'||state==='wait')){
   choose('Song stopped while the tab was away. Choose a mode to start again.')
  }
 }
 function key(e){
  if(!ui||e.metaKey||e.ctrlKey||e.altKey)return
  e.stopPropagation()
  if(e.code==='Escape'){
   e.preventDefault();if(!e.repeat)close();return
  }
  if(e.code==='Tab'){
   e.preventDefault()
   const buttons=[...ui.querySelectorAll('button')].filter(b=>!b.hidden&&!b.disabled)
   const i=buttons.indexOf(document.activeElement)
   buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()
   return
  }
  if(e.code==='Space'&&state==='live'&&mode==='tap'){
   e.preventDefault();if(!e.repeat)tap();return
  }
  if(state==='choose'&&/^Digit[123]$/.test(e.code)){
   e.preventDefault();select(tracks[+e.code.at(-1)-1])
  }
 }
 function open(done){
  if(ui)return
  prior=document.activeElement
  finish=done;ui=document.createElement('section')
  ui.id='pubSing';ui.setAttribute('role','dialog');ui.setAttribute('aria-modal','true')
  ui.setAttribute('aria-label',venue+' karaoke')
  ui.innerHTML='<style>'+karaokeCSS+'</style><div class="s-top"><div class="s-brand">'+micIcon+
   '<div><small></small><strong></strong></div></div><div class="s-tools"><button class="s-pick">Songbook</button>'+
   '<button class="s-leave" aria-label="Leave stage" title="Leave stage (Esc)">'+closeIcon+'<span>Leave stage</span></button></div></div>'+
   '<div class="s-deck"></div>'
  document.body.append(ui)
  addEventListener('keydown',key,true)
  addEventListener('pagehide',hide)
  document.addEventListener('visibilitychange',hide)
  listen('.s-leave',close);listen('.s-pick',()=>choose())
  choose()
 }
 function page(name,title,sub,html){
  state=name
  find('.s-pick').hidden=state==='choose'||state==='score'
  find('.s-brand strong').textContent=title
  find('.s-brand small').textContent=sub
  const d=find('.s-deck')
  d.className='s-deck'+(name==='live'?' s-live':'')
  d.onpointerdown=null;d.innerHTML=html;d.scrollTop=0
 }
 function select(track){
  song=track
  ui.querySelectorAll('.s-track').forEach((button,i)=>button.setAttribute('aria-pressed',String(tracks[i]===song)))
 }
 function choose(msg=''){
  stop()
  page('choose',venue,area+' · Karaoke',
   '<small class="s-crest">The house songbook</small><h2>Pick your song</h2><div class="s-list">'+
   tracks.map(s=>'<button class="s-track" style="--album:'+s.ink+'"><span class="s-record"></span>'+
    '<span class="s-trackinfo"><strong>'+s.title+'</strong><em>'+s.style+' · '+Math.round((total(s)+6)*60/s.bpm)+' sec</em></span></button>').join('')+
   '</div><div class="s-acts"><button class="s-primary s-tap">'+playIcon+'Sing &amp; tap</button>'+
   '<button class="s-voice">'+micIcon+'Sing with mic</button></div>'+
   '<p class="s-note">Sing along and tap each beat, or use your mic to match the melody. Mic audio stays on this device and isn’t saved. Headphones help.</p>'+
   (msg?'<p class="s-alert" role="status">'+msg+'</p>':''))
  ui.querySelectorAll('.s-track').forEach((button,i)=>button.onclick=()=>{select(tracks[i]);find('.s-tap').focus({preventScroll:true})})
  select(song)
  listen('.s-tap',()=>begin('tap'));listen('.s-voice',()=>begin('mic'))
  find('.s-tap').focus({preventScroll:true})
 }
 async function begin(kind){
  if(state!=='choose'&&state!=='score')return
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio){choose('This browser can’t play the backing band. Try a browser with Web Audio.');return}
  if(kind==='mic'&&!navigator.mediaDevices?.getUserMedia){choose('Mic access is unavailable here. Sing & tap works without a mic.');return}
  stop()
  mode=kind
  const token=epoch
  page('wait',song.title,venue+' · Karaoke','<h2>'+(kind==='mic'?'Waiting for mic access…':'Tuning up…')+'</h2>'+
   '<p class="s-note">'+(kind==='mic'?'Allow microphone access to play. Choose Songbook to go back.':'The band will count you in.')+'</p>')
  find('.s-pick').focus({preventScroll:true})
  try{
   ctx=new Audio()
   await ctx.resume()
   if(token!==epoch)return
   if(mode==='mic'){
    const input=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})
    // Permission may resolve long after the player has left the stage.
    if(token!==epoch){release(input);return}
    stream=input
    input.getTracks()[0].onended=()=>{
     if(token===epoch)choose('The mic disconnected. Try again or pick Sing & tap.')
    }
    analyser=ctx.createAnalyser()
    analyser.fftSize=ctx.sampleRate>64000?4096:2048
    source=ctx.createMediaStreamSource(input)
    source.connect(analyser) // analysis only, never connected to speakers
   }
   if(token===epoch)perform()
  }catch{
   if(token===epoch)choose(kind==='mic'?'Couldn’t start the mic. Try Sing & tap instead.':'Couldn’t start the band. Check your audio output and try again.')
  }
 }
 function award(index,points,comment){
  if(!points||hits[index])return
  hits[index]=points;matched++;score+=points
  streak=index>0&&hits[index-1]?streak+1:1
  mark=comment;until=index+.86
 }
 function tap(){
  const t=beat(),i=Math.round(t)
  if(t===null||i<0||i>=hits.length||hits[i])return
  const points=tapPoints(t)
  if(!points){mark='Off beat';until=t+.35;return}
  award(i,points,points===100?'Wicked!':points===75?'Nice!':t<i?'Early':'Late')
 }
 function paintLyrics(index,which){
  if(index!==line){
   line=index
   const row=song.bars[line]
   const labels=lyricBeats(row)
   find('.s-line').innerHTML=labels.map(({join,syll},i)=>
    (join?'':i?'</span> <span>':'<span>')+'<b>'+syll+'</b>').join('')+'</span>'
   syllables=find('.s-line').querySelectorAll('b')
   const next=song.bars[line+1]
   find('.s-next').textContent=next?plain(next):'✦'
  }
  syllables.forEach((s,i)=>{
   const style=i===which?'now':i<which?'past':''
   if(s.className!==style)s.className=style
  })
 }
 function perform(){
  const voice=mode==='mic'
  page('live',song.title,voice?'Live · Mic on':'Live · Sing & tap',
   '<div class="s-progress"></div><div class="s-line"></div><div class="s-next"></div>'+
   '<canvas aria-hidden="true"></canvas><div class="s-foot"><div><small>Score</small><strong class="s-readout s-points"></strong></div>'+
   (voice?'<div class="s-signal"><small>Sing the note</small><br><span></span></div>':
    '<button class="s-beat s-primary">Tap beat <kbd>Space</kbd></button>')+
   '<div><small class="s-streak"></small><strong class="s-readout s-status"></strong></div></div>')
  const count=total(song),rail=find('canvas'),flag=find('.s-streak'),feedback=find('.s-status'),points=find('.s-points'),progress=find('.s-progress')
  const samples=voice?new Float32Array(analyser.fftSize):null,work=voice?new Float32Array(analyser.fftSize):null
  const readout=voice?find('.s-signal span'):null
  const signal=voice?find('.s-signal small'):null
  if(!voice){
   const button=find('.s-beat')
   button.focus({preventScroll:true})
   button.onclick=e=>{if(!e.detail)tap()}
   find('.s-deck').onpointerdown=e=>{if(e.button===0){e.preventDefault();tap()}}
  }
  const delta=60/song.bpm
  start=ctx.currentTime+.085+4*delta
  stopBand=band(ctx,song,start,mode)
  line=-1;score=streak=matched=0;hits=new Uint8Array(count);mark='';until=-1
  let lastSample=-Infinity,pitch=null,index=-1,good=0,near=0,leadIn=true
  function draw(){
   if(state!=='live')return
   const t=beat(),n=Math.floor(t)
   if(t>count+1.85){results();return}
   if(voice&&ctx.currentTime-lastSample>.035){
    lastSample=ctx.currentTime
    analyser.getFloatTimeDomainData(samples)
    pitch=vocalPitch(samples,ctx.sampleRate,work)
    // Allow for the audio device, room and microphone buffer delay.
    const tick=Math.floor(t-.12/delta)
    if(tick>=0&&tick<count){
     if(index!==tick){index=tick;good=near=0}
     const ideal=target(song,tick)
     const error=pitch===null?Infinity:Math.abs(pitchDifference(pitch,ideal))
     if(error<.8)good++
     if(error<1.75)near++
     if(good>=2)award(tick,100,'In tune!')
     else if(near>=3)award(tick,70,'Nice!')
     readout.textContent=noteName(ideal)+(pitch===null?' · —':' · '+noteName(pitch))
     signal.textContent='Target · You'
    }
   }
   const idx=clamp(n,0,count-1)
   paintLyrics(idx>>3,t<0?-1:idx%8)
   if(t>=0&&leadIn){leadIn=false;if(!line)find('.s-next').textContent=plain(song.bars[1])}
   if(t<0){
    find('.s-next').textContent=voice?'Match the tune after four clicks':'Tap when each note hits the gold line'
    flag.textContent='Count in'
    feedback.textContent=String(clamp(-n,1,4))
   }else{
    const last=Math.floor(t-(voice?.21/delta:.44))
    if(last>=0&&last<count&&!hits[last]&&!hits[last+1])streak=0
    flag.textContent=streak>1?streak+' streak':matched+' / '+count
    feedback.textContent=t>=count?'Bravo!':t<until?mark:voice?'Sing!':'Tap!'
   }
   progress.style.transform='scaleX('+clamp(t/count,0,1)+')'
   points.textContent=String(score)
   staff(rail,song,t,hits,voice,pitch)
   frame=requestAnimationFrame(draw)
  }
  draw()
 }
 function results(){
  const possible=total(song)*100,ratio=score/possible
  const key=song.title+mode
  best.set(key,Math.max(best.get(key)||0,score))
  onResult?.({score,ratio,matched,song})
  stop()
  page('score',song.title,mode==='mic'?'Mic off · Pitch score':'Sing & tap · Rhythm score',
   '<small class="s-crest">'+venue+'</small><h2>'+(ratio>=.86?'Standing ovation!':ratio>=.6?'Wicked good!':ratio>=.3?'The crowd’s with you!':'One more for the road?')+'</h2>'+
   '<div class="s-total">'+score+' <small> / '+possible+'</small></div>'+
   '<p class="s-note">'+matched+' of '+total(song)+(mode==='mic'?' notes matched':' beats hit')+' · Session best '+best.get(key)+'</p>'+
   '<div class="s-acts"><button class="s-primary s-replay">'+(mode==='mic'?'Encore with mic':'Encore')+'</button><button class="s-change">Pick another</button></div>')
  listen('.s-replay',()=>begin(mode));listen('.s-change',()=>choose())
  find('.s-replay').focus({preventScroll:true})
 }
 return {open,close,get beat(){return beat()}}
}
