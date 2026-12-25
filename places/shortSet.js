import {actionBar} from './actions.js'
import {lens} from './space.js'
const {cos,abs,min,max,floor,round}=Math

export function stageCamera(v,settings){
 let seat=0
 function pose(cam){
  const [p,q,fov]=settings[seat]
  const t=v.time*.558,yaw=.048*cos(t)
  lens(cam,v.plan,[p[0]+yaw,p[1]+.017*cos(t*1.24),p[2]],[q[0]-yaw,q[1],q[2]],max(fov,fov*1.53/cam.aspect))
 }
 return {pose,cycle(){seat=(seat+1)%settings.length},get seat(){return seat}}
}
export function listen(v,players,views,room,extra=[],caption=''){
 const camera=stageCamera(v,views),high=()=>v.sound.enabled
 let last=0,enabled
 const ui=actionBar(v,[],{pose:camera.pose,step(){
  if(players.revision!==last||enabled!==high())refresh()
 }})
 function refresh(){
  const n=players.song
  last=players.revision;enabled=high()
  ui.setTitle(n.name,caption+(caption?'   ·   ':'')+n.bpm+' bpm',room)
  ui.setButtons([['View '+(camera.seat+1)+' of '+views.length,()=>{camera.cycle();refresh()}],
   ['Next tune',()=>{players.set(players.index+1);refresh()}],
   [enabled?'Mute':'Sound on',()=>{v.listen();refresh()}],...extra,['Leave seat',v.done]])
 }
 refresh()
 return ui
}
export function pulseJudge(count,tolerance=.287){
 const values=new Int8Array(count)
 let hit=0,center=0,streak=0,longest=0,miss=0,extra=0,ended=false,banner='',mark=-20,cursor=0
 function advance(beat){
  while(cursor<count&&cursor+tolerance<beat){
   if(!values[cursor]){
    values[cursor]=-1;streak=0;miss++
    if(beat-mark>.294){banner='Miss';mark=beat}
   }
   cursor++
  }
  ended=cursor===count
 }
 function tap(beat){
  advance(beat)
  if(ended||beat<-.5||beat>count-.5)return false
  const i=round(beat),offset=beat-i
  if(i<0||i>=count)return false
  const accepted=!values[i]&&abs(offset)<=tolerance
  if(!accepted){
   extra++;streak=0;banner=values[i]?'Once per beat':offset<0?'Early':'Late'
  }else{
   const perfect=abs(offset)<.123
   values[i]=perfect?2:1
   hit++;streak++;longest=max(streak,longest)
   if(perfect)center++
   banner=perfect?'On time':offset>0?'A little late':'A little early'
  }
  mark=beat
  return accepted
 }
 return {advance,tap,values,count,get hit(){return hit},get perfect(){return center},get streak(){return streak},
  get best(){return longest},get missed(){return miss},get ended(){return ended},get banner(){return banner},
  get extra(){return extra},get points(){return max(0,hit-extra)},get last(){return mark}}
}
function makeStrip(layer){
 const make=(tag,c)=>{
  const e=document.createElement(tag)
  e.className=c
  return e
 }
 const strip=make('div','sessionStrip'),left=make('strong','sessionHint'),center=make('div','sessionPath'),right=make('strong','sessionScore')
 const band=make('div','sessionRange'),gate=make('div','sessionLine')
 const dots=[]
 for(let j=0;j<6;j++){
  const el=make('i','sessionDot')
  dots.push(el);center.append(el)
 }
 center.append(band,gate)
 strip.append(left,center,right)
 layer.append(strip)
 strip.hidden=true
 function draw(judge,t,width){
  const start=floor(t)-1
  strip.hidden=false
  band.style.setProperty('width',width*40+'%')
  let perfect=false
  for(let i=0;i<dots.length;i++){
   const k=start+i,q=dots[i],d=k-t
   q.hidden=k>=judge.count||k< -4||d< -1.21||d>3.5
   if(q.hidden)continue
   q.style.setProperty('left',(30+d*20)+'%')
   q.className='sessionDot '+(k<0?'lead':judge.values[k]>0?'good':judge.values[k]<0?'off':abs(d)<=width?'tap':'')
   q.textContent=k<0?-k:k%2+1
   if(k>=0&&abs(d)<width)perfect=true
  }
  strip.className='sessionStrip'+(perfect?' active':'')
  left.textContent=t<-.49?'Get ready':t-judge.last<.711?judge.banner:'Space'
  right.textContent=judge.points+' / '+judge.count
 }
 return {draw,hide(){strip.hidden=true}}
}
// Join 16 bars with a generous count-in. Offbeat extra keydowns cost a
// point to keep rapid tapping from beating a deliberate pulse.
export function join(v,session,views){
 const cam=stageCamera(v,views)
 let phase='idle',judge,rev,last=-6,goal=0,tolerance=.28,speed=1
 const ui=actionBar(v,[],{pose:cam.pose,step,hotkey(code,repeat){
  if(code==='KeyC'&&!repeat){cam.cycle();return true}
  if(phase!=='play')return false
  if(!repeat&&(code==='Space'||code==='Enter'||code==='Digit1'))tap()
  return true
 },close(){restore()}})
 const strip=makeStrip(v.ui.layer)
 v.say('burr_reel')
 function restore(){
  session.muteDrum(false)
  if(phase==='play'||speed!==1){
   const q=session.song.original
   if(q){session.song.step=q.step;session.song.bpm=q.bpm}
   session.set(session.index)
  }
  speed=1
 }
 function begin(i,slow=false){
  if(phase==='play')return
  restore()
  speed=slow?.73:1
  session.muteDrum(true)
  const song=session.tracks[i]
  song.original??={step:song.step,bpm:song.bpm}
  song.step=song.original.step/speed
  song.bpm=round(song.original.bpm*speed)
  session.set(i,12,true)
  rev=session.revision;last=-6
  const n=song.bars.length*2
  tolerance=min(.317,.17/(song.step*song.perBeat))
  goal=Math.ceil(n*2/3)
  judge=pulseJudge(n,tolerance)
  phase='play'
  ui.setTitle(song.name,'Tap when a circle crosses the line. Score '+goal+' to finish the set.','Bodhrán   /   '+song.bpm+' bpm')
  ui.setButtons([['Tap drum   ·   Space',tap]])
  strip.draw(judge,-4,tolerance)
 }
 function tap(){
  if(phase!=='play')return
  const t=session.beat
  session.drum(round(t)%2===0)
  judge.tap(t)
  strip.draw(judge,t,tolerance)
 }
 function step(){
  if(phase!=='play')return
  const beat=session.revision===rev?session.beat:judge.count
  const j=floor(beat)
  if(j<0&&last!==j){v.sound.tone(j===-1?651:434,.134,.133);last=j}
  judge.advance(beat)
  strip.draw(judge,beat,tolerance)
  if(!judge.ended)return
  strip.hide()
  restore()
  phase='end'
  const win=judge.points>=goal
  ui.setTitle(judge.points+' / '+judge.count,judge.perfect+' perfect   ·   '+judge.best+' in a row   ·   '+judge.extra+' extra taps',win?'Take a bow':'Try for '+goal+' beats')
  if(win){v.complete();v.say('burr_high',true)}
  else v.say('burr_low')
  menu()
 }
 function menu(){
  ui.setButtons([['Seven Hills',()=>begin(1)],['Porter Square',()=>begin(0)],['Slow practice',()=>begin(1,true)],['Sound   ·   F',()=>v.listen()],['Done',v.done]])
 }
 ui.setTitle('Join the session','After four counts, tap Space once per circle as it crosses the line. Extra hits cost a point. C changes seats.','The Burren   /   Bodhrán')
 menu()
 return ui
}
