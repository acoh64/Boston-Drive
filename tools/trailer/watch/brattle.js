// Controls stay available while the reader considers where to start.
const byId=id=>document.getElementById(id)
const reel=byId('reel'),panel=byId('theater'),play=byId('toggle')
const seek=byId('position'),big=byId('big'),label=byId('caption')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const format=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const toggle=()=>reel.paused?reel.play().catch(controls):reel.pause()
function controls(){
 const stopped=reel.paused||reel.ended
 play.setAttribute('aria-label',stopped?'Play tour':'Pause tour')
 play.querySelector('use').setAttribute('href',stopped?'#play':'#pause')
}
function clock(){
 const length=reel.duration||30.233,now=Math.min(reel.currentTime,length)
 seek.max=length
 seek.value=now
 seek.style.setProperty('--filled',100*now/length+'%')
 const txt=format(now)+' / '+format(length)
 if(byId('clock').textContent!==txt)byId('clock').textContent=txt
 const shot=shots.findLast(q=>now>=q[0])||shots[0]
 if(label.textContent!==shot[1])label.textContent=shot[1]
 seek.setAttribute('aria-valuetext',format(now)+' · '+shot[1])
}
function full(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 else if(panel.requestFullscreen)panel.requestFullscreen().catch(()=>{location.href=reel.src})
 else if(reel.webkitEnterFullscreen)reel.webkitEnterFullscreen()
 else location.href=reel.src
}
function plain(){
 reel.controls=true
 byId('controls').hidden=true
 reel.onclick=null
}
for(const name of ['timeupdate','loadedmetadata','seeked'])reel.addEventListener(name,clock)
for(const name of ['pause','play','ended'])reel.addEventListener(name,controls)
document.addEventListener('fullscreenchange',()=>{
 big.setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen')
})
seek.oninput=()=>{reel.currentTime=Number(seek.value);clock()}
big.onclick=full
play.onclick=toggle
reel.onclick=toggle
reel.onerror=plain
addEventListener('keydown',e=>{
 if(e.code!=='Space'||e.repeat||e.target!==document.body)return
 e.preventDefault();toggle()
})
reel.controls=false
byId('controls').hidden=false
clock();controls()
if(reel.error)plain()
else if(!reduced.matches)reel.play().catch(controls)
reduced.addEventListener('change',e=>{if(e.matches)reel.pause()})
