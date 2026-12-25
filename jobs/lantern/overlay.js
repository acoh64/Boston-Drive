import {pan} from './spyglass.js'
import {meaning} from './logbook.js'
import {tripDistance} from '../common.js'

const marks=Array.from({length:48},(_,i)=>
 `<path transform="rotate(${i*7.5})" d="M0 -289v${i%4===0?13:5}"/>`).join('')

// Mounted only while looking through the instrument. The clock and menu
// keep their normal z-order and all listeners leave with this element.
const frame=`
<style>
#hud:has(.brassLens) :is(#jobGauge,#jobTip,#dial,#radar,#nav,#street,#hint,#bark,#touch,#radioChip,#beep,#handbrake,#crossing,#seatTip){display:none}
.brassLens {
 --r:min(40vh,46vw);--accent:#ffcd76;
 position:absolute;inset:0;display:grid;place-items:center;touch-action:none;
 background:radial-gradient(circle at center,transparent 0,transparent calc(var(--r) - 39px),
 #211c335c calc(var(--r) - 8px),#171c2a calc(var(--r) + 1px),#0b1423eb 76%);
 user-select:none;-webkit-user-select:none;pointer-events:auto;cursor:grab;
 font-family:Barlow,Arial,sans-serif;color:#fff4db
}
.brassLens:active{cursor:grabbing}
.brassLens[data-view=locked],.brassLens[data-view=sent]{--accent:#81edcd;cursor:default}
.brassLens[data-view=wrong]{--accent:#ff9876;cursor:default}
.brassLens .optic {
 position:relative;width:calc(var(--r)*2);aspect-ratio:1;border-radius:50%;
 box-shadow:0 0 0 1px #ffdfa1,0 0 0 5px #3b3029,0 0 0 7px #b5824c,0 12px 72px #0007,inset 0 0 29px #090d187a
}
.brassLens svg{display:block;overflow:visible;pointer-events:none}
.brassLens .reticle{color:var(--accent);filter:drop-shadow(0 1px 2px #151820)}
.brassLens .note,.brassLens .heading{position:absolute;left:50%;translate:-50% -50%;text-align:center;cursor:default;text-shadow:0 1px 6px #0a1020;white-space:nowrap}
.brassLens .heading{top:5%;text-transform:uppercase;font:700 clamp(13px,2.3vh,22px)/1.18 Barlow,Arial,sans-serif;letter-spacing:.06em}
.brassLens .heading small{display:block;font-size:.73em;color:#e2b97d;letter-spacing:.12em;margin-top:.36em}
.brassLens .note{top:80%;padding:9px 18px;border-radius:24px;background:#091422e6;color:var(--accent);border:1px solid #ffdfaf49;font-size:clamp(14px,2.1vh,20px);font-weight:700;white-space:normal;min-width:min(255px,64vw)}
.brassLens .reading{display:flex;gap:10px;align-items:center;flex-wrap:nowrap;position:absolute;bottom:max(10px,3vh);left:50%;translate:-50% 0}
.brassLens .reading button{border-radius:30px;padding:8px 16px 8px 10px;white-space:nowrap;cursor:pointer;background:#1d2b3f;border:1px solid #deeafa63;color:#fff6e4;font-size:clamp(14px,2vh,19px)}
.brassLens .reading button:hover,.brassLens .reading button:focus-visible{color:#fff;background:#405273}
.brassLens[data-view=locked] .reading .call{border-color:#efba73;color:#ffe2a5}
.brassLens[data-view=locked] .reading .call:hover{background:#ffd685;color:#16233b}
.brassLens kbd{border-radius:6px;padding:3px 8px;background:#fff2;border:1px solid #dbdbea42;font:bold .9em Barlow,Arial,sans-serif}
@media(max-width:760px),(max-height:565px){
 .brassLens .heading{top:28%;font-size:13px;padding:5px 10px;border-radius:24px;background:#091422d9}
 .brassLens .heading small{display:none}
 .brassLens .reading{gap:5px}
 .brassLens .reading button{gap:4px;padding:5px 9px}
 .brassLens .note{top:74%;font-size:13px;padding:5px 10px}
}
</style>
<div class="optic">
 <svg viewBox="-300 -300 600 600" fill="none" stroke="#eed490">
  <g opacity=".77">${marks}<circle r="292"/></g>
  <g class="reticle" stroke="currentColor">
   <path d="M-118 0H-77M77 0h41M0 -118v41M0 77v41" stroke-width="1.8"/>
   <circle r="72" stroke-opacity=".78" stroke-dasharray="3 4" stroke-width="1.6"/>
   <circle class="progress" r="72" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90)" stroke-width="3"/>
   <path d="M-8 0H-3M3 0H8M0 -8V-3M0 3V8" stroke-width="2"/>
  </g>
 </svg>
</div>
<div class="heading"><b></b><small></small></div>
<div class="note" role="status" aria-live="polite"></div>
<div class="reading">
 <button type="button" class="call" data-key="Digit1"><kbd>1</kbd>Land</button>
 <button type="button" class="call" data-key="Digit2"><kbd>2</kbd>Sea</button>
 <button type="button" data-key="KeyE"><kbd>E</kbd>Lower glass</button>
</div>`

export function overlay(q,lens,action){
 const hud=document.getElementById?.('hud')
 if(!hud?.prepend)return
 const el=document.createElement('section')
 el.className='brassLens'
 el.setAttribute('aria-label','Midnight Ride spyglass')
 el.innerHTML=frame
 const find=s=>el.querySelector(s)
 const arc=find('.progress'),note=find('.note'),optic=find('.optic')
 find('.heading b').textContent=q.sight.name
 find('.heading small').textContent=q.sight.detail+'   ·   '+tripDistance(q.eye.span)
 for(const b of el.querySelectorAll('button'))b.onclick=()=>action(b.dataset.key)
 hud.prepend(el)
 let drag
 const relative=(dx,dy)=>{
  const unit=.8/Math.max(1,optic.clientHeight)
  pan(lens,dx*unit,dy*unit)
 }
 el.onpointerdown=e=>{
  if(drag||e.target.closest('button')||e.button!==0||lens.lock)return
  e.preventDefault()
  el.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,travel:0}
 }
 el.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag.travel+=Math.hypot(dx,dy)
  relative(dx,dy);drag.x=e.clientX;drag.y=e.clientY
 }
 el.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return
  if(drag.travel<4){
   const bounds=el.getBoundingClientRect()
   relative(bounds.left+bounds.width*.5-e.clientX,bounds.top+bounds.height*.5-e.clientY)
   // Accept a direct click on either lantern of the pair.
   if(lens.zoom>.86&&Math.hypot(lens.u,lens.v)<.112)lens.u=lens.v=0
  }
  drag=null
 }
 el.onlostpointercapture=()=>{drag=null}
 function paint(){
  const mode=lens.accepted?'sent':lens.wrong?'wrong':lens.focused?'locked':lens.prompt?'guide':'find'
  if(mode!==el.dataset.view){
   el.dataset.view=mode
   note.textContent=mode==='sent'?meaning(lens.accepted)+' signal received':
    mode==='wrong'?'Count again   ·   −10 seconds':
    mode==='locked'?'How many lanterns are lit?':
    mode==='guide'?'Center the lights first':'Aim with arrows or WASD, or click the light'
  }
  const offset=String(Math.round(100*(1-lens.lock)))
  if(arc.getAttribute('stroke-dashoffset')!==offset)arc.setAttribute('stroke-dashoffset',offset)
 }
 paint()
 return {paint,clear(){el.remove()}}
}
