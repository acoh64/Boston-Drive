import {lens} from '../space.js'
import {actionBar} from '../actions.js'
import {departments,money} from './basket.js'
import {lanes} from './plan.js'
import {style} from './style.js'

function views(v,id){
 const wall=id==='mural',shots=wall?[
  ['Cambridge in ink',[16.09,1.618,14.91],[22.2,2.157,14.65],75],
  ['Dome and river',[18.17,1.561,18.48],[22.1,2.381,19.19],47],
  ['Kendall Square',[18.02,1.633,10.415],[22.12,2.471,9.726],51]
 ]:[
  ['Coffee by the window',[11.49,1.237,1.765],[8.03,1.061,-2.21],72],
  ['The whole counter',[16.997,1.248,1.925],[8.274,1.46,5.184],64],
  ['Main Street',[9.953,1.318,1.409],[6.16,1.49,-6.265],61]
 ]
 let i=0
 const bar=actionBar(v,[],{pose(cam){
  const [,eye,target,fov]=shots[i]
  lens(cam,v.plan,eye,target,Math.max(fov,87/cam.aspect))
 }})
 function show(){
  bar.setTitle(shots[i][0],null,(wall?'Cambridge mural':'Window seat')+'   /   '+(i+1)+' of 3')
  bar.setButtons([['Next view',()=>{i=(i+1)%shots.length;show()}],
   wall?['Self-checkout',()=>v.walk('checkout')]:['Bakery & coffee',()=>v.walk('bakery')],['Keep exploring',v.done]])
 }
 show()
 return bar
}

const angles={
 flowers:[[.92,1.56,3.663],[-2.514,1.347,3.013],62],
 produce:[[-6.052,1.606,5.613],[-9.8,1.182,8.4],63],
 bakery:[[8.48,1.531,4.771],[10.061,1.384,7.64],64],
 pantry:[[-8.121,1.57,20.05],[-9.904,1.394,19.624],64],
 kitchen:[[1.451,1.64,21.921],[3.66,1.319,24.662],65],
 checkout:[[18.808,1.559,lanes[4]],[20.45,1.298,lanes[4]+.398],51]
}
export function shop(v,id,s,b,till){
 if(id==='cafe'||id==='mural')return views(v,id)
 const check=id==='checkout',ui=v.ui.layer
 ui.className='marketStop'
 function el(parent,tag,text){
  const node=document.createElement(tag)
  if(text!=null)node.textContent=text
  parent.append(node)
  return node
 }
 el(ui,'style',style)
 const card=el(ui,'section')
 card.className='slip'
 card.setAttribute('aria-label',s.name)
 const top=el(card,'div')
 top.className='cap'
 el(top,'small','BROTHERS   /   KENDALL SQ')
 const title=el(top,'h2',s.name)
 const note=el(card,'p')
 note.setAttribute('role','status')
 const list=el(card,'div')
 const sum=el(card,'div')
 sum.className='sum'
 const foot=el(card,'div')
 el(card,'footer','Game prices only  ·  Esc to step away')
 let actions=[],main
 function button(parent,text,callback,price,primary=false){
  const index=actions.length
  const q=el(parent,'button')
  el(q,'kbd',index+1)
  el(q,'b',text)
  if(price)el(q,'i',price)
  q.onclick=()=>{q.blur();callback()}
  if(primary){q.className='primary';main=callback}
  actions.push(callback)
  return q
 }
 function total(label,amount){
  sum.replaceChildren()
  el(sum,'b',label)
  el(sum,'i',money(amount))
 }
 function department(){
  actions=[]
  list.replaceChildren();foot.replaceChildren()
  const count=b.size
  total(count+(count===1?' item':' items')+' in basket',b.sum)
  for(const item of departments[id]){
   const active=b.has(item)
   const row=button(list,item[0],()=>{
    b.toggle(item)
    v.sound.click()
    note.textContent=(b.has(item)?'Added ':'Removed ')+item[0]+'.'
    department()
   },active?'✓  '+money(item[1]):money(item[1]))
   row.setAttribute('aria-pressed',String(active))
  }
  if(count)button(foot,'Walk to checkout',()=>v.walk('checkout'),null,true)
  else main=actions[0]
  button(foot,'Keep exploring',v.done)
 }
 function lane(last,flash=false){
  actions=[]
  list.replaceChildren();foot.replaceChildren()
  till.draw(b,last,flash)
  const receipt=b.receipt
  if(receipt){
   title.textContent='All bagged'
   note.textContent='Your receipt from register 5.'
  }else if(!b.size){
   note.textContent='Your basket is empty. Pick something up first.'
   total('Basket',0)
   button(foot,'Walk to produce',()=>v.walk('produce'),null,true)
   button(foot,'Visit the bakery',()=>v.walk('bakery'))
   button(foot,'Keep exploring',v.done)
   return
  }else if(b.count===b.size)note.textContent='All items scanned. Pick up your bag.'
  else note.textContent='Space to scan  ·  '+b.count+' of '+b.size+' scanned'
  const lines=el(list,'ul')
  lines.className='lines'
  const items=receipt?.items||b.list
  for(let i=0;i<items.length;i++){
   const [text,price]=items[i],scanned=!!receipt||i<b.count
   const row=el(lines,'li',(scanned?'✓  ':'')+text)
   if(scanned)row.className='scanned'
   else if(i===b.count)row.setAttribute('aria-current','step')
   el(row,'i',money(price))
  }
  total(receipt?'Total':'Scanned',receipt?.sum??b.subtotal)
  if(receipt)button(foot,'Take a window seat',()=>v.walk('cafe'),null,true)
  else if(b.count===b.size)button(foot,'Take bag',()=>{
   if(!b.bag())return
   v.sound.rush(1450,.8,.055,.192)
   v.complete()
   lane()
  },null,true)
  else button(foot,'Scan '+items[b.count][0],()=>{
   const item=b.scan()
   if(!item)return
   v.sound.tone(1327,.049,.087)
   lane(item,true)
  },null,true)
  button(foot,'Keep exploring',v.done)
  if(!receipt&&b.count)lines.children[Math.min(b.count,items.length-1)].scrollIntoView?.({block:'nearest'})
 }
 if(check)lane(b.list[b.count-1])
 else{
  note.textContent='Choose an item. Select it again to put it back.'
  department()
 }
 return {
  pose(cam){
   const [eye,target,fov]=angles[id]
   lens(cam,v.plan,eye,target,Math.max(fov,72/cam.aspect))
  },
  key(code,repeat){
   if(repeat)return
   if(['Space','Enter','KeyE'].includes(code))main?.()
   else if(/^Digit[1-9]$/.test(code))actions[+code.slice(5)-1]?.()
  },
  close(){if(check)till.hide()}
 }
}
