// Small action-control fixture for headless game-state checks. Mesh
// creation uses the same canvas stub as the outdoor gameplay tests.
import {canvas} from '../river/map.js'
import * as T from 'three'
import assert from 'node:assert/strict'

export function counterControls(){
 canvas()
 const create=document.createElement
 function element(tag){
  if(tag==='canvas')return create()
  const children=[]
  return {tag,children,style:{setProperty(name,x){this[name]=x}},classList:{toggle(){},add(){},remove(){}},
   tagName:tag, elements:{},
   get firstChild(){return children[0]??element()},
   get lastChild(){return children.at(-1)??element()},
   querySelector(k){return k===':enabled'?children.find(q=>!q.disabled):(this.elements[k]??=element(k))},
   querySelectorAll(){return Array.from({length:3},()=>element('div'))},
   replaceChildren(...vals){children.length=0;children.push(...vals)},
   append(...vals){for(const v of vals){children.push(v);v.parentElement=this}},
   setAttribute(){},focus(){},blur(){},
   click(){if(!this.disabled)this.onclick?.()},
   set innerHTML(s){
    children.length=0
    if(s.includes('orderCard')){
     const box=element('section')
     box.append(...['small','h2','p','section','p'].map(element));children.push(box)
    }
    if(s.startsWith('<kbd>')&&s.endsWith('</kbd><span></span>'))children.push(element('kbd'),element('span'))
    if(s.includes('counterTitle'))children.push(element('div'),element('div'))
   }}
 }
 document.createElement=element
}
export function visit(plan){
 let total=0
 const v={plan,group:new T.Group(),time:0,current:true,task:'',busy:true,say(){},toast(){},done(){},walk(){},
  g:{onFoot:plan.spawn,player:{},height:()=>plan.y},ui:{layer:document.createElement('div')},
  audio:{enabled:false},sound:{enabled:true,bell(){},rush(){},tone(){},click(){}},
  complete(){total++},get stamps(){return total}}
 const room=plan.model(v),camera=new T.PerspectiveCamera(56,16/9,.03,1592)
 let game
 function step(dt=1/60){
  v.time+=dt
  room.step?.(dt,v.time,2)
  game?.step?.(dt);game?.pose?.(camera)
  assert(camera.position.toArray().every(Number.isFinite))
  assert(camera.quaternion.toArray().every(Number.isFinite))
 }
 function close(){game?.close?.();game=null}
 function open(k){
  close()
  v.task=k
  const s=plan.menu.find(q=>q.id===k)||plan.nearby?.find(q=>q.id===k)
  v.g.onFoot=s
  game=room.action(k,s)
  step()
  return game
 }
 function press(c){game.key(c,false,{})}
 return {v,room,open,close,step,press,camera}
}
