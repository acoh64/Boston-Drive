import {sizes,options,money,ingredients,recipes,sizeLabel,heats} from './menu.js'
import {lines} from '../../dialogueLines.js'

// Printed checks and menu choices use real buttons, including for the
// pencil marks. Keep every option keyboard reachable without a timer.
const pepper='<svg viewBox="0 0 30 30" width="22" height="22" aria-hidden="true"><path d="M17 9 Q22 1 27 11 Q24 25 3 26 Q14 22 17 9Z" fill="#cc281c"/><path d="M16 9 Q18 5 21 6 L23 1 L25 2 L23 6 Q28 6 27 12 L23 10 L20 12 L19 9Z" fill="#477334"/><path d="M18 13 Q17 17 13 20" stroke="#ffc39c" stroke-width="1.7" fill="none"/></svg>'
export function paper(layer,order,audio,listen){
 let first,hot={},page,hotLine=[],enter,count,sound,note,detail
 const node=(el,t,cls,txt)=>{
  const n=document.createElement(t)
  if(cls)n.className=cls
  if(txt!=null)n.textContent=txt
  el.append(n)
  return n
 }
 const div=(p,c,t)=>node(p,'div',c,t)
 const text=(p,s,c)=>node(p,'span',c,s)
 function button(slot,parent,label,fn,cls='',more='',selected){
  const b=node(parent,'button',cls)
  if(slot>0){
   node(b,'kbd',null,slot)
   hot['Digit'+slot]=b
  }else if(typeof slot==='string')hot[slot]=b
  const name=text(b,label)
  if(more)node(name,'small',null,more)
  if(selected!=null)b.setAttribute('aria-pressed',!!selected)
  if(!fn)b.disabled=true
  else{
   first??=b
   b.onclick=()=>{b.blur();fn()}
  }
  return b
 }
 function turn(className){
  layer.replaceChildren()
  layer.className='mala '+className
  note=detail=count=first=enter=null;hot={};hotLine=[]
  sound=node(layer,'button','potSound')
  sound.onclick=()=>{sound.blur();listen()}
  labelSound()
 }
 function labelSound(){
  const text=(audio.enabled?'Mute':'Sound on')+'  ·  F'
  if(sound&&sound.textContent!==text)sound.textContent=text
 }
 function sheet(title,kicker,type=''){
  turn('malaPaper '+type)
  page=node(layer,'section','potSheet')
  const heading=div(page,'potHead')
  text(heading,'5 SPICES HOUSE')
  text(heading,type.includes('potTill')?'TABLE 04':'AT THE COUNTER')
  const name=div(page,'potName')
  node(name,'h2',null,title);node(name,'small',null,kicker)
  return page
 }
 function weight(fn){
  const row=div(page,'potWeight')
  text(row,'House portion')
  button('Minus',row,'−',order.weight?()=>fn(-1):null).setAttribute('aria-label','Smaller pot')
  node(row,'b',null,sizeLabel(order.weight))
  button('Equal',row,'+',order.weight<8?()=>fn(1):null).setAttribute('aria-label','Larger pot')
  node(row,'strong',null,money(sizes[order.weight]))
 }
 function welcome(act){
  sheet('Mala dry pot','麻辣香锅')
  weight(act.scale)
  const row=div(page,'potIntro')
  text(row,'Choose a mix');text(row,'3 veg  ·  3 proteins')
  const list=div(page,'potRecipes')
  for(const [j,[label,s]] of recipes.entries()){
   const desc=s.split(' ').map(k=>ingredients.get(k)[1].toLowerCase()).join(', ')
   const b=button(j+1,list,label,()=>act.mix(j),'',desc[0].toUpperCase()+desc.slice(1))
   text(b,'›','potCaret')
  }
  button(4,page,'Pick my own ingredients',act.custom,'potNext')
  div(page,'potRatesNote','Custom bowls by weight · $22.95 minimum for the first lb. Each size step adds ½ lb across your scoops.')
  div(page,'potFine','546 MASS AVE    /    FICTIONAL SERVICE')
 }
 function readout(){
  const banner=div(layer,'potReadout')
  banner.setAttribute('role','status')
  note=node(banner,'b')
  detail=text(banner,'')
 }
 function progress(heading,amount){
  if(!note)return
  if(note.textContent!==heading)note.textContent=heading
  if(detail.textContent!==amount)detail.textContent=amount
 }
 function prepare(act,weigh){
  turn('potCounter')
  readout()
  if(!weigh)button('Backspace',layer,'Edit ingredients',act.back,'potEdit')
 }
 function custom(i,act,hint=''){
  sheet(i===0?'Vegetables':'Proteins',i===0?'蔬菜':'荤菜','potWide')
  const row=div(page,'potIntro')
  readout()
  text(row,'One click per scoop. A third click removes both.')
  const chosen=order.count(i)
  text(row,chosen+' / 3 min','potCount')
  const grid=div(page,'potGrid')
  for(const [j,[key,label,zh]]of options[i].entries()){
   const n=order.get(key)
   const b=button(0,grid,label,()=>act.choose(i,key),'',zh,n>0)
   if(n)text(b,n+'×','potMark')
   b.setAttribute('aria-label',label+(n?', '+n+' selected':''))
   hotLine.push(b)
  }
  if(hint)div(page,'potWarn',hint).setAttribute('role','alert')
  const foot=div(page,'potLinks')
  button('Backspace',foot,'Back',act.back)
  button('KeyC',foot,'Clear',()=>act.clear(i))
  enter=button('KeyE',foot,i?'Weigh bowl':'Pick proteins',act.next,'potNext')
  node(enter,'kbd',null,'E')
 }
 function confirm(act){
  sheet('Your order','麻辣香锅','potSummary')
  const row=div(page,'potIntro')
  text(row,heats[order.heat][0]+' spice  ·  '+order.netLabel+'  ·  '+money(order.potPrice))
  button('Backspace',row,'Edit',act.back)
  div(page,'potFillings',[...new Set(order.pot)].map(k=>(order.get(k)>1?'2× ':'')+ingredients.get(k)[1]).join('  /  '))
  const optionsBox=div(page,'potIntro')
  text(optionsBox,'Add a side & drink');text(optionsBox,'Optional')
  const sides=div(page,'potSides')
  for(const [i,[key,label,,price]]of options[2].entries()){
   const b=button(i+1,sides,label,()=>act.side(key),'',money(price),order.get(key))
   if(order.get(key))text(b,'✓','potMark')
  }
  enter=button(5,page,'Send to kitchen',act.place,'potNext')
  node(enter,'b',null,money(order.cost))
  div(page,'potFine','GAME ORDER   /   F FOR SOUND')
 }
 function temp(act){
  const bar=choices([],lines.chilli_ask.text)
  readout()
  progress('Net weight',order.netLabel+'  ·  '+money(order.potPrice))
  for(const [i,[name,zh]]of heats.entries()){
   const b=button(i+1,bar,name,()=>act.heat(i),'potHeat',zh)
   node(b,'i').innerHTML=pepper.repeat(i+1)
  }
  button('Backspace',bar,'Change order',act.back,'potChange')
 }
 function choices(items,line='',status=''){
  turn(line?'potSpoken':'potDining')
  const dock=div(layer,'potDock')
  if(line){
   const quote=div(dock,'potQuote')
   quote.setAttribute('role','status')
   node(quote,'b',null,'Fran')
   text(quote,line)
  }
  if(status)text(dock,status,'potStatus')
  const bar=div(dock,'potButtons')
  for(const [i,[name,fn,cls]]of items.entries())button(i+1,bar,name,fn,cls)
  return bar
 }
 function tally(tip){
  const list=div(page,'potBill')
  for(const [name,price]of [['Dry pot  ·  '+order.netLabel,order.potPrice],
   ...order.extras.map(k=>[ingredients.get(k)[1],ingredients.get(k)[3]]),
   ['Tip',tip],['Total',order.cost+tip]]){
   const row=div(list)
   text(row,name);text(row,money(price))
  }

 }
 function payment(act){
  sheet('Guest check','#0546','potTill')
  tally(order.tip)
  const row=div(page,'potRates')
  for(const [i,p]of [0,15,18,20,25].entries()){
   button(i+1,row,p?p+'%':'No tip',()=>act.percent(p),'',null,order.tip===Math.round(order.cost*p/100))
  }
  const adjust=div(page,'potAdjust')
  button('Minus',adjust,'− $1',()=>act.amount(-100))
  text(adjust,'Tip '+money(order.tip))
  button('Equal',adjust,'+ $1',()=>act.amount(100))
  enter=button(6,page,'Pay '+money(order.total),act.pay,'potNext')
  div(page,'potFine','BOSTON DRIVE    /    GAME MONEY ONLY')
 }
 function paid(act,comment){
  sheet('Guest check','PAID','potTill potSettled')
  tally(order.tip)
  div(page,'potFillings',comment)
  enter=button(1,page,'Leave table',act.stand,'potNext')
  button(2,page,'Another dry pot',act.restart,'potAgain')
  div(page,'potFine','BOSTON DRIVE    /    GAME MONEY ONLY')
 }
 function eat(items,left,heat,level){
  choices(items)
  const tag=div(layer,'potMeter')
  text(tag,heats[heat][0]+' spice','potBadge')
  text(tag,left?left+(left===1?' bite left':' bites left'):'Bowl finished')
  const track=node(tag,'meter')
  track.min=0;track.max=100;track.low=55;track.high=84;track.optimum=20
  track.setAttribute('aria-label','How hot it feels')
  track.value=level
  count=track
 }
 function key(code,repeat){
  if(repeat)return
  if(['Enter','Space','KeyE'].includes(code)){
   const b=code!=='KeyE'&&hotLine.find(b=>b===document.activeElement)
   return (b||enter||first)?.click()
  }
  if(code.startsWith('Arrow')&&hotLine.length){
   const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[code]
   const i=hotLine.indexOf(document.activeElement)
   const nextSlot=i<0?0:(i+offset+hotLine.length)%hotLine.length
   hotLine[nextSlot].focus()
   return
  }
  hot[code.replace('Numpad','Digit')]?.click()
 }
 return {restore:i=>hotLine[i]?.focus({preventScroll:true}),labelSound,welcome,custom,prepare,progress,confirm,temp,choices,payment,paid,eat,key,
  update:n=>{if(count)count.value=n},clear:()=>turn('potDining')}
}
