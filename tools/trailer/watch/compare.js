'use strict'
const get=id=>document.getElementById(id)
const films=[get('old'),get('fresh')], scenes=[...document.querySelectorAll('[data-shot]')]
const picture=get('picture'),scrub=get('scrub'),split=get('split'),warning=get('warning')
const fps=30
let active, start, end, focus, frame, speaker=1, replay=true, playing=false, serial=0, request
const pressed=(id,value)=>get(id).setAttribute('aria-pressed',String(value))
const clamp=i=>Math.min(end-1,Math.max(start,i))
const toTime=i=>(i+.1)/fps // inside the frame, including on players that quantize to milliseconds

function show(i){
 frame=clamp(i)
 const hundredths=Math.round(frame*100/fps)
 const stamp=Math.floor(hundredths/6000)+':'+String(Math.floor(hundredths/100)%60).padStart(2,'0')+'.'+String(hundredths%100).padStart(2,'0')
 get('time').textContent=stamp
 scrub.value=frame
 scrub.setAttribute('aria-valuetext',stamp)
 scrub.parentElement.style.setProperty('--played',100*(frame-start)/(end-start-1)+'%')
}
function seek(i){
 show(i)
 for(const movie of films)if(movie.readyState)movie.currentTime=toTime(frame)
}
function state(){
 get('symbol').setAttribute('d',playing?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3v18l15-9z')
 get('verb').textContent=playing?'Pause':replay?'Play clip':'Resume'
}
function stop(){
 serial++
 playing=false
 cancelAnimationFrame(request)
 for(const movie of films)movie.pause()
 state()
}
function still(i,fromStart=false){
 replay=fromStart
 stop()
 seek(i)
}
function fail(){
 stop()
 warning.textContent='Open this page beside both local trailer folders to play the comparison.'
 warning.hidden=false
}
function follow(){
 if(!playing)return
 const master=films[speaker], second=films[1-speaker]
 const i=Math.floor(master.currentTime*fps+.00001)
 if(i>=end||master.ended){still(end-1,true);return}
 show(i)
 if(!second.seeking&&!master.seeking&&Math.abs(second.currentTime-master.currentTime)>1.55/fps)
  second.currentTime=master.currentTime
 request=requestAnimationFrame(follow)
}
async function toggle(){
 if(playing){still(frame);return}
 if(films.some(movie=>movie.error)){fail();return}
 if(!films.every(movie=>movie.readyState>=1))return
 warning.hidden=true
 if(replay||frame>=end-1)seek(start)
 replay=false
 playing=true
 const take=++serial
 state()
 try{
  await Promise.all(films.map(movie=>movie.play()))
  if(take===serial)follow()
 }catch(error){
  if(take!==serial)return
  stop()
  warning.textContent='Playback stopped. Press Play to try again or open the film in the local player.'
  warning.hidden=false
 }
}
function listen(i){
 speaker=i
 films[1-i].muted=true
 films[i].muted=false
 pressed('hearOld',i===0)
 pressed('hearNew',i===1)
}
function view(wipe){
 picture.classList.toggle('wipe',wipe)
 get('wipeControl').hidden=!wipe
 pressed('side',!wipe)
 pressed('wipe',wipe)
}
function select(button){
 const run=playing
 active=button
 for(const item of scenes)item.setAttribute('aria-current',String(item===active))
 const data=active.dataset
 start=+data.start; end=+data.end; focus=+data.at
 scrub.min=start; scrub.max=end-1
 get('title').textContent=data.label
 get('note').textContent=data.note
 still(focus,true)
 if(run)toggle()
}
for(const movie of films){
 movie.addEventListener('loadedmetadata',()=>{movie.currentTime=toTime(frame)})
 // WebKit can restore frame zero when a paused local file first buffers.
 // Correct that decoder once per selection, never during a seek or playback.
 let corrected=-1
 movie.addEventListener('canplay',()=>{
  if(playing||movie.seeking||movie.error||serial===corrected)return
  if(Math.abs(movie.currentTime-toTime(frame))<.55/fps)return
  corrected=serial
  movie.currentTime=toTime(frame)
 })
 movie.addEventListener('error',fail)
 movie.addEventListener('click',toggle)
}
for(const button of scenes)button.onclick=()=>select(button)
get('side').onclick=()=>view(false)
get('wipe').onclick=()=>view(true)
get('hearOld').onclick=()=>listen(0)
get('hearNew').onclick=()=>listen(1)
get('back').onclick=()=>still(frame-1)
get('next').onclick=()=>still(frame+1)
get('mark').onclick=()=>still(focus,true)
get('play').onclick=toggle
get('speed').onclick=()=>{
 const slow=films[0].playbackRate===1
 for(const movie of films)movie.playbackRate=slow?.5:1
 get('speed').textContent=slow?'½×':'1×'
 pressed('speed',slow)
}
split.oninput=()=>picture.style.setProperty('--divide',split.value+'%')
scrub.oninput=()=>still(+scrub.value)
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 if(e.code==='Space'&&(!['BUTTON','A'].includes(e.target.tagName)||e.target.matches?.('[data-shot]'))){
  e.preventDefault()
  if(!e.repeat)toggle()
 }else if((e.code==='ArrowRight'||e.code==='ArrowLeft')&&e.target!==split){
  e.preventDefault()
  still(frame+(e.code==='ArrowLeft'?-1:1))
 }
})
window.addEventListener('pagehide',stop)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)still(frame)})
select(scenes.find(s=>s.dataset.shot===location.hash.slice(1))||scenes.find(s=>s.dataset.shot==='driver'))
listen(1)
view(false)
if(films.some(movie=>movie.error))fail()
