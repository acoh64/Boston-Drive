import {lens} from '../space.js'

// Scoped to the venue's action layer. The host still owns focus, Esc,
// the city sound switch, automatic walks and the way back to the street.
const styles=`
#tabletop.mrNight{
 --mr-line:#ead7fa48;--mr-soft:#cdbcda;--mr-ink:#170f20;--mr-bright:#fcecff;
 background:linear-gradient(#11091e66,transparent 25%,transparent 66%,#11091e8c);
 color:var(--mr-bright)
}
.mrNight .mrGuide,.mrNight .mrControls,.mrNight .mrTools{
 position:absolute;display:flex;background:linear-gradient(130deg,#231731f5,#110c1df2);
 border-radius:14px;box-shadow:0 9px 27px #0504135e;border:1px solid var(--mr-line)
}
.mrNight .mrGuide{
 flex-direction:column;left:var(--gap);top:var(--gap);gap:6px;padding:15px 19px;
 max-width:min(420px,56vw);border-top:3px solid var(--place)
}
.mrNight .mrGuide strong{font:normal clamp(20px,3.35vh,32px)/1 Race,sans-serif;text-transform:uppercase}
.mrNight .mrGuide small,.mrNight .mrChoice small{
 font-weight:700;font-size:clamp(11px,1.36vh,14px);letter-spacing:.119em;text-transform:uppercase;color:var(--place)
}
.mrNight .mrGuide p{margin:0;color:#ead6ff;font-size:clamp(14px,1.86vh,18px);line-height:1.21}
.mrNight .mrBeats{display:flex;gap:4px;height:4px;margin-top:3px}
.mrNight .mrBeats i{flex:1;border-radius:4px;background:#5c4367;transition:background-color .17s}
.mrNight .mrBeats i.playing{background:#ff85b4}
.mrNight .mrSteps{display:flex;align-items:center;gap:3px;padding-block:4px 2px}
.mrNight .mrSteps i{height:8px;min-width:2px;flex:1;background:#56405d;border-radius:4px}
.mrNight .mrSteps i:nth-child(4n+5){margin-left:4px}
.mrNight .mrSteps i.seen{background:#d6a2fb}
.mrNight .mrSteps i.here{background:#ffda75;box-shadow:0 0 10px #ffda75aa}
.mrNight .mrSteps i.correct{background:#82e7bf}
.mrNight .mrSteps i.wrong{background:#ff7388}
.mrNight .mrTools{
 top:calc(54px + var(--gap));right:var(--gap);flex-direction:column;align-items:stretch;
 padding:5px;font-size:14px
}
.mrNight .mrTools button{padding:8px 10px;gap:9px;justify-content:flex-start;font-size:inherit;border-radius:9px}
.mrNight button:is(:hover,:focus-visible):not(:disabled){background:#553d70}
.mrNight kbd{font:700 13px Barlow,sans-serif;padding:.09em .37em;min-width:21px;text-align:center;
 color:inherit;border:1px solid currentColor;border-radius:5px;background:transparent}
.mrNight .mrControls{
 left:50%;bottom:var(--gap);translate:-50%;width:min(95vw,865px);
 justify-content:space-between;gap:6px;padding:6px
}
.mrNight .mrChoice{
 flex:1 1 0;min-width:0;display:flex;flex-direction:column;text-align:left;align-items:stretch;
 padding:10px 14px;border-radius:10px;background:#d5b4fd10;gap:4px;border:1px solid transparent
}
.mrNight .mrChoice small{display:flex;align-items:center;gap:8px;letter-spacing:.061em}
.mrNight .mrChoice strong{font:700 clamp(16px,2.35vh,22px)/1.03 Barlow,sans-serif}
.mrNight .mrChoice span{font-weight:500;font-size:clamp(14px,1.78vh,17px);line-height:1.06;color:var(--mr-soft)}
.mrNight .mrChoice.matched{background:#254442;border-color:#8dffd67f}
.mrNight .mrChoice.matched :is(small,span){color:#a9f3d4}
.mrNight .mrChoice.drop{color:var(--mr-ink);background:#e1abff}
.mrNight .mrChoice.drop :is(small,span){color:var(--mr-ink)}
.mrNight .mrChoice.drop:is(:hover,:focus-visible){background:#fce1ff}
.mrNight .mrChoice:disabled{cursor:default;opacity:.87}
@media(max-width:820px),(max-height:600px){
 .mrNight .mrGuide{padding:9px 13px;gap:4px}
 .mrNight .mrChoice{gap:5px;padding:7px}
 .mrNight .mrChoice span{font-size:13px}
 .mrNight .mrChoice strong{font-size:16px}
 .mrNight .mrTools{font-size:13px}
 .mrNight .mrTools button{padding:5px 7px}
}
@media(max-width:590px){
 .mrNight .mrGuide{max-width:calc(100vw - 174px)}
 .mrNight .mrControls{flex-wrap:wrap}
 .mrNight .mrChoice{flex-basis:27%}
 .mrNight .mrChoice small{font-size:10px;gap:4px}
 .mrNight .mrChoice strong{font-size:15px}
}
@media(max-height:430px){
 .mrNight .mrChoice{padding:4px 6px}
 .mrNight .mrGuide{max-width:calc(100vw - 182px)}
 .mrNight .mrGuide p{font-size:13px}
 .mrNight .mrBeats{display:none}
}
`
function node(parent,tag,name='',text=''){
 const n=document.createElement(tag)
 n.className=name
 n.textContent=text
 parent.append(n)
 return n
}
export function controls(v,deck,views,point){
 const layer=v.ui.layer
 layer.className='mrNight'
 layer.replaceChildren()
 node(layer,'style','',styles)
 const guide=node(layer,'div','mrGuide')
 guide.setAttribute('aria-live','polite')
 const status=node(guide,'small'),heading=node(guide,'strong'),info=node(guide,'p')
 const level=node(guide,'div','mrBeats')
 const pulses=Array.from({length:4},()=>node(level,'i'))
 const tools=node(layer,'div','mrTools'),board=node(layer,'div','mrControls')
 let view=0,last=-1,enabled
 function handle(b,call){b.onclick=()=>{b.blur();call()}}
 function utility(key,name,call){
  const b=node(tools,'button')
  node(b,'kbd','',key)
  const title=node(b,'span','',name)
  handle(b,call)
  return title
 }
 function pick(key,name,call,emphasis=false){
  const b=node(board,'button','mrChoice'+(emphasis?' drop':''))
  const label=node(b,'small')
  node(label,'kbd','',key)
  node(label,'b','',name)
  const title=node(b,'strong'),hint=node(b,'span')
  handle(b,call)
  return (value,note,correct=false,locked=false)=>{
   title.textContent=value;hint.textContent=note
   b.classList.toggle('matched',correct)
   b.disabled=locked
  }
 }
 const sound=utility('F','',()=>v.listen?.())
 const camera=utility('V','View 1 / '+views.length,cycle)
 function cycle(){
  view=(view+1)%views.length
  camera.textContent='View '+(view+1)+' / '+views.length
 }
 function caption(venue,title,subtitle){
  status.textContent=venue;heading.textContent=title;info.textContent=subtitle
 }
 let steps
 function progress(count,pos,kind){
  if(!steps){
   steps=node(guide,'div','mrSteps')
   steps.setAttribute('aria-hidden','true')
  }
  steps.hidden=!count
  level.hidden=!!count
  if(steps.children.length!==count){
   steps.replaceChildren()
   for(let j=0;j<count;j++)node(steps,'i')
  }
  for(let i=0;i<count;i++){
   steps.children[i].className=i<pos?kind==='watch'?'seen':'correct':i===pos?(kind==='retry'?'wrong':'here'):''
  }
 }
 function step(){
  const pulse=Math.floor(deck.beat)%4
  if(enabled!==!!v.sound.enabled){
   enabled=!!v.sound.enabled
   sound.textContent=enabled?'Mute':'Sound on'
  }
  if(pulse!==last){
   for(const [i,item] of pulses.entries())item.classList.toggle('playing',i===pulse)
   last=pulse
  }
 }
 function pose(cam){
  const [eye,aim,fov]=views[view]
  point(eye)
  lens(cam,v.plan,eye,aim,Math.min(99,Math.max(fov,fov*1.22/cam.aspect)))
 }
 function close(){point(null)}
 function key(code){
  if(code!=='KeyV')return false
  cycle()
  return true
 }
 step();point(views[0][0])
 return {caption,pick,step,pose,key,close,utility,cycle,progress}
}
