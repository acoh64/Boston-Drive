import {lens} from './space.js'
// Shared desktop controls for restaurant counters, exhibits and small games.
export function actionBar(v,items,{label,detail,tag,pose,step,close,hotkey}={}){
 const ui=v.ui.layer
 ui.className='atCounter'
 ui.innerHTML='<div class="counterTitle"><small></small><strong></strong><p></p></div><div class="counterActions"></div>'
 const title=ui.firstChild,row=ui.lastChild
 function setTitle(name,more,tag){
  title.hidden=!name
  title.querySelector('small').textContent=tag||v.plan.name
  title.querySelector('strong').textContent=name||''
  const p=title.querySelector('p')
  p.hidden=!more;p.textContent=more||''
 }
 function setButtons(items){
  row.replaceChildren(...items.map(([name,onclick,style=''],i)=>{
   const b=document.createElement('button')
   b.className=style
   b.innerHTML='<kbd>'+(i+1)+'</kbd><span></span>'
   b.lastChild.textContent=name
   b.disabled=!onclick;b.onclick=()=>{b.blur();onclick?.(i)}
   return b
  }))
  row.hidden=!items.length
 }
 function key(code,repeat,e){
  if(hotkey?.(code,repeat,e)||repeat)return
  const i=['Enter','KeyE','Space'].includes(code)?row.querySelector(':enabled'):row.children[+code.slice(5)-1]
  i?.click()
 }
 setTitle(label,detail,tag)
 setButtons(items)
 return {setTitle,setButtons,row,title,pose,step,close,key}
}
// A choice sheet can be embedded in a stationary scene or a moving shot.
export function selection(v,heading,rows,{tag,blurb,foot,cls='',pose,close,step,onKey}={}){
 const ui=v.ui.layer
 ui.className='sheetView '+cls
 ui.innerHTML='<section class="orderCard"><small></small><h2></h2><p></p><section></section><p></p></section>'
 const box=ui.firstChild
 const [line,name,desc,list,end]=box.children
 function write(node,t){node.textContent=t||'';node.hidden=!t}
 function setTitle(heading,blurb,tag){
  write(line,tag||v.plan.name);write(name,heading);write(desc,blurb)
 }
 function setButtons(rows){
  list.replaceChildren(...rows.map(([name,act,detail,style=''],i)=>{
   const b=document.createElement('button')
   b.className=style;b.disabled=!act
   b.innerHTML='<kbd>'+(i+1)+'</kbd><span><b></b><small></small></span><i>↗</i>'
   write(b.querySelector('b'),name)
   write(b.querySelector('small'),detail)
   b.onclick=()=>{b.blur();act?.(i)}
   return b
  }))
 }
 setTitle(heading,blurb,tag);setButtons(rows)
 write(end,foot)
 let current=0
 function key(code,repeat,e){
  if(onKey?.(code,repeat,e)||repeat)return
  if(code==='ArrowUp'||code==='ArrowDown'){
   current=(current+(code==='ArrowUp'?-1:1)+list.children.length)%list.children.length
   list.children[current]?.focus()
  }else if(code==='Enter'||code==='Space'||code==='KeyE')list.children[current]?.click()
  else if(code.startsWith('Digit'))list.children[+code.slice(5)-1]?.click()
 }
 return {setTitle,setButtons,list,box,key,pose,close,step,foot:text=>write(end,text)}
}
export function focus(v,eye,aim,fov=49){
 return cam=>lens(cam,v.plan,eye,aim,Math.max(fov,64/cam.aspect))
}
