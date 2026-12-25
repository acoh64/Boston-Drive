import {lens} from '../space.js'
import {challenge,duration,size,volumes} from './slips.js'
import {referenceDesk} from './bindings.js'

const {ceil,max,min,tan,atan,PI}=Math
const styles=`
#tabletop.bplHunt {
 --ink:#112f2c; --paper:#fff6e2; --accent:#ffd375;
 background:linear-gradient(#081b224b,transparent 36%,transparent 76%,#080f1a6b)
}
.bplHunt .slip {
 position:absolute;left:var(--gap);top:var(--gap);width:min(643px,calc(100vw - 236px));
 background:var(--paper);color:var(--ink);border-radius:4px;box-shadow:0 5px 24px #24150255;
 padding:clamp(12px,2vh,22px) clamp(16px,2vw,30px);border-left:7px solid #be6b39
}
.bplHunt .slipInfo {display:flex;gap:14px;align-items:center;justify-content:space-between;
 font-weight:bold;font-size:clamp(12px,1.53vh,16px);letter-spacing:.085em;text-transform:uppercase;color:#644324}
.bplHunt .slipInfo time {font:normal clamp(17px,2.3vh,25px) Digits;color:#0b5143;letter-spacing:.04em;white-space:nowrap}
.bplHunt .slipInfo time.last {color:#a32d24}
.bplHunt .slip h2 {margin:7px 0 0;font:700 clamp(18px,2.62vh,28px)/1.16 Georgia,serif}
.bplHunt .slip p {margin:9px 0 0;color:#375048;font-size:clamp(15px,1.95vh,20px);line-height:1.23}
.bplHunt .slip .bookmark {position:absolute;right:14px;bottom:-33px;color:#fffbe9;min-height:37px;
 font-size:15px;background:#123e38;box-shadow:0 4px 10px #0f16172b;border-radius:0 0 8px 8px;padding:7px 16px}
.bplHunt .slip .bookmark:hover {background:#24655a}
.bplHunt .bindings {position:absolute;bottom:2.8%;left:50%;translate:-50% 0;display:flex;
 justify-content:center;align-items:stretch;gap:10px;width:min(96%,126vh);max-height:16%}
.bplHunt .bindings button {padding:11px 14px;background:#102c2df5;min-height:49px;border:1px solid #fff2c270;
 box-shadow:0 3px 13px #18140952;gap:12px;text-align:left;border-radius:12px;line-height:1.08;
 font-size:clamp(15px,2vh,21px);max-width:48%}
.bplHunt .bindings.books button {flex:1;width:0;max-width:33%}
.bplHunt .bindings button:not(:disabled):hover,.bplHunt .bindings button:not(:disabled):focus-visible,
 .bplHunt .bindings .primary {color:var(--ink);background:var(--accent)}
.bplHunt .bindings button:disabled {cursor:default;opacity:.81;background:#342621;color:#eed7bb;text-decoration:line-through}
.bplHunt kbd {flex:none;display:grid;place-content:center;min-width:24px;height:24px;padding:2px 4px;
 font:bold 14px Barlow,sans-serif;border-radius:5px;border:1px solid currentColor}
.bplHunt .bookTarget {position:absolute;translate:-50% -50%;border:3px solid transparent;
 border-radius:5px;pointer-events:auto;cursor:pointer}
.bplHunt .bookTarget:hover {border-color:var(--accent);box-shadow:0 0 13px #ffcb5b80}
@media (max-height:620px) {
 .bplHunt .slip {top:10px;padding:9px 16px}
 .bplHunt .slip h2 {margin-top:3px}
 .bplHunt .slip p {margin-top:5px;font-size:14px}
 .bplHunt .bindings button {min-height:42px;padding:7px 10px;font-size:14px}
}
@media (max-width:690px) {
 .bplHunt .slip {top:76px;left:3%;width:94%}
 .bplHunt .bindings button {padding:8px;flex-direction:column;gap:5px;text-align:center}
 .bplHunt .bindings {gap:5px}
}
@media (max-height:485px) {
 .bplHunt .slip {top:6px;left:1%;width:calc(100% - 168px);max-height:34%;overflow:auto;pointer-events:auto}
 .bplHunt .slip .bookmark {position:static;float:right;padding:3px 8px;min-height:24px;border-radius:5px}
 .bplHunt .slip h2 {font-size:15px}
 .bplHunt .slip p {font-size:13px}
 .bplHunt .bindings button {flex-direction:row;min-height:36px;font-size:13px}
}
`
function element(parent,tag,cls='',text=''){
 const node=document.createElement(tag)
 node.className=cls;node.textContent=text;parent.append(node)
 return node
}
function record(run){
 const name='bd.library.best.'+(run.timed?'clock':'quiet')
 let best=run.points
 try{
  const saved=Number(localStorage.getItem(name))
  if(Number.isFinite(saved)&&saved>best)best=saved
  else localStorage.setItem(name,''+best)
 }catch{}
 return best
}
export function hunt(v){
 const layer=v.ui.layer
 layer.replaceChildren()
 layer.className='bplHunt'
 element(layer,'style','',styles)
 const targets=element(layer,'div','targets')
 const slip=element(layer,'section','slip')
 const info=element(slip,'div','slipInfo'),status=element(info,'strong'),timer=element(info,'time')
 const words=element(slip,'div')
 words.setAttribute('aria-live','polite');words.setAttribute('aria-atomic','true')
 const title=element(words,'h2'),detail=element(words,'p')
 const hint=element(slip,'button','bookmark','Hint  ·  H')
 const actions=element(layer,'div','bindings')
 const desk=referenceDesk(v)
 const sample=[volumes[2],volumes[3],volumes[1]]
 let run,current=0,buttons=[],boxes=[],layout,score
 function clock(){
  const seconds=ceil(run?.left??duration)
  const label=!run?'':!run.timed?'Untimed':Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
  if(timer.textContent!==label)timer.textContent=label
  timer.classList.toggle('last',!!run?.timed&&seconds<=10)
 }
 function write(head,main,extra=''){
  status.textContent=head
  title.textContent=main
  detail.textContent=extra
  detail.hidden=!extra
  clock()
 }
 function controls(items,select=false){
  actions.replaceChildren()
  targets.replaceChildren()
  actions.className=select?'bindings books':'bindings'
  boxes=[]
  current=items.findIndex(item=>!!item[1])
  buttons=items.map(([label,action,shortcut],index)=>{
   const button=element(actions,'button',!select&&!index?'primary':'')
   element(button,'kbd','',shortcut||(items.length===1?'E':String(index+1)))
   element(button,'span','',label)
   if(select)button.setAttribute('aria-label',(index+1)+'. '+label+', '+run.slip.books[index].author)
   button.onclick=()=>{button.blur();action?.()}
   button.disabled=!action
   if(select&&action){
    // One accessible button per book. The transparent hit area on the
    // rendered binding triggers exactly the same control as its caption.
    const box=element(targets,'div','bookTarget')
    box.setAttribute('aria-hidden','true')
    box.onclick=()=>button.click()
    boxes.push([index,box])
   }
   return button
  })
  layout=null
  hint.hidden=!select||run.hinted
 }
 function intro(){
  run=null
  desk.display(sample);desk.place()
  write('Bates Hall  ·  Boston Public Library','Lost Volumes',
   'Match six clues to six books. Click a cover or press 1–3. A wrong pick costs four seconds. The clock stops between clues.')
  controls([['60-second hunt',()=>start(true)],['Untimed practice',()=>start(false)]])
 }
 function start(timed){
  run=challenge(timed)
  v.sound.rush?.(1450,1.2,.072,.16)
  question()
 }
 function question(){
  const {books,answer}=run.slip
  const extra=run.hinted?answer.hint:run.ruledOut.size?('Try another book.'+(run.timed?' Four seconds deducted.':'')):''
  desk.display(books);desk.place(run.ruledOut)
  write('Lost Volumes  ·  Slip '+(run.found+1)+' of '+size+'  ·  '+run.points+' pts',answer.clue,extra)
  controls(books.map((book,i)=>[book.title,run.ruledOut.has(i)?null:()=>pick(i)]),true)
 }
 function expired(){
  write('Time’s up  ·  '+run.points+' pts',run.found+' of '+size+' books found',
   'The missing book was '+run.slip.answer.title+' by '+run.slip.answer.author+'.')
  desk.place(null,run.slip.books.indexOf(run.slip.answer))
  controls([['Try again',()=>start(true)],['Untimed practice',()=>start(false)]])
  v.sound.tone?.(310,.025,.34,0,196)
 }
 function pick(index){
  const result=run.pick(index)
  if(result==null)return
  if(run.phase==='expired'){expired();return}
  if(!result){
   v.sound.tone?.(178,.032,.15,0,127)
   question()
   return
  }
  const book=run.slip.answer
  desk.place(null,index)
  v.sound.rush?.(1431,1.45,.081,.23)
  v.sound.tone?.(554,.026,.28);v.sound.tone?.(830,.023,.28,.092)
  if(run.phase==='complete'){
   v.complete()
   score=record(run)
   v.sound.tone?.(1108,.024,.74,.197)
   write('Collection complete  ·  '+run.points+' pts','All six books found',
    (run.misses===0?'No wrong picks.':run.misses+' wrong pick'+(run.misses===1?'.':'s.'))+
    ' Best '+(run.timed?'timed':'practice')+' score was '+score+' points.')
   controls([['Keep exploring',v.done,'E'],['Play again',()=>start(run.timed),'R'],['Change mode',intro,'M']])
  }else{
   write('Found '+run.found+' of '+size+'  ·  '+run.points+' pts',book.title+'  ·  '+book.author,
    book.hint+(run.timed?'  Clock paused.':''))
   controls([['Next slip',()=>{run.next();question()}]])
  }
 }
 hint.onclick=()=>{
  if(!run||run.phase!=='question'||run.hinted)return
  run.hint();hint.blur();question()
 }
 function step(dt){
  if(run?.phase!=='question')return
  run.tick(dt)
  if(run.phase==='expired')expired()
  else clock()
 }
 function key(code,repeat,e){
  if(repeat)return
  if(run?.phase==='complete'){
   if(code==='KeyE'){v.done();return}
   if(code==='KeyR'){buttons[1].click();return}
   if(code==='KeyM'){intro();return}
   if(/^(Digit|Numpad)/.test(code))return
  }
  if(code==='KeyH'){if(!hint.hidden)hint.click();return}
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(code)){
   const d=code==='ArrowRight'||code==='ArrowDown'?1:-1
   do current=(current+d+buttons.length)%buttons.length
   while(buttons[current]?.disabled)
   buttons[current]?.focus()
  }else if(code==='Enter'||code==='Space'||code==='KeyE'){
   if(e?.target===hint||buttons.includes(e?.target))e.target.click()
   else buttons[current]?.click()
  }else if(/^(Digit|Numpad)[123]$/.test(code))buttons[+code.at(-1)-1]?.click()
 }
 function pose(cam){
  const fov=max(49,2*atan(.65/cam.aspect)*180/PI)
  lens(cam,v.plan,[1.17,8.38,10.72],[2.27,8.26,10.72],min(fov,131))
  if(layout===cam.aspect)return
  layout=cam.aspect
  const scale=1/(2*1.105*tan(cam.fov*PI/360))
  for(const [i,box] of boxes){
   box.style.left=(50+(i-1)*41.8*scale/cam.aspect)+'%'
   box.style.top=(50+8.54*scale)+'%'
   box.style.width=31.2*scale/cam.aspect+'%'
   box.style.height=44.5*scale+'%'
  }
 }
 intro()
 return {pose,key,step,close:desk.close,get round(){return run}}
}
