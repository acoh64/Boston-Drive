import {elevation} from '../../places/prints.js'

const tabs=[...document.querySelectorAll('button[role="tab"]')]
const sections=[...document.querySelectorAll('section')]
function select(i){
 tabs.forEach((b,j)=>{
  b.setAttribute('aria-selected',String(i===j))
  b.tabIndex=i===j?0:-1
  sections[j].hidden=i!==j
 })
}
tabs.forEach((b,i)=>{
 b.onclick=()=>select(i)
 b.onkeydown=e=>{
  const move={ArrowLeft:-1,ArrowRight:1,Home:-i,End:tabs.length-1-i}[e.key]
  if(move==null)return
  e.preventDefault()
  const j=(i+move+tabs.length)%tabs.length
  select(j)
  tabs[j].focus()
 }
})
Promise.all([document.fonts.load('18px Digits'),document.fonts.ready]).then(()=>{
 for(const el of document.querySelectorAll('[data-venue]')){
  const art=elevation(el.dataset.venue)
  const copy=art.cloneNode()
  copy.getContext('2d').drawImage(art,0,0)
  el.append(copy)
 }
})
