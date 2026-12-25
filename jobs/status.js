import {ink,rect} from '../panels.js'
import {clamp} from '../roads.js'

export const gold='#ffcb3a',mint='#64edbd',ice='#92d9ff',white='#f5f8fc',red='#ff8269',gray='#bac9d3',dark='#101f31'
export const label=(c,text,x,y,size,color=white,width=460,align='left',family='Barlow')=>{
 ink(c,text,x,y,size,width,color,'bold '+size+'px '+family+', Arial',align)
}
export function badge(c,text,x,y,color=gold,w=104){
 rect(c,x,y,w,30,color,6)
 label(c,text,x+w/2,y+14,19,dark,w-13,'center')
}
export function bar(c,x,y,w,value,col=mint,h=12){
 rect(c,x,y,w,h,'#344756',h/2)
 if(value>0)rect(c,x,y,w*clamp(value,0,1),h,col,h/2)
}
export function jobPanel(task){
 const $=id=>document.getElementById(id),gauge=$('jobGauge'),tip=$('jobTip')
 const msg=$('jobText'),k=$('jobKey')
 gauge.hidden=!task.draw
 const c=task.draw&&gauge.getContext('2d')
 document.body.classList.toggle('onShift',true)
 let frame=0
 function update(info){
  if(c&&(frame++%2===0||info.done)){
   c.save();c.clearRect(0,0,600,214)
   task.draw(c)
   c.restore()
  }
  const note=info.hint||'',key=info.key||''
  if(note!==msg.textContent)msg.textContent=note
  if(key!==k.textContent)k.textContent=key
  k.hidden=!key;tip.hidden=!note
  tip.classList.toggle('warn',!!info.warn)
  tip.classList.toggle('ready',!!info.ready)
  tip.disabled=!info.use
  tip.onclick=info.use||null
 }
 function hide(){
  gauge.hidden=tip.hidden=true
  document.body.classList.toggle('onShift',false)
  tip.onclick=null
 }
 return {hide,update}
}
