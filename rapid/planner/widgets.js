import {lineNames,search} from './stations.js'

const icons={
 plan:'M5 9a3 3 0 1 1 0-6 3 3 0 0 1 0 6m14 12a3 3 0 1 1 0-6 3 3 0 0 1 0 6M8 6h6a3 3 0 0 1 0 6h-4a3 3 0 0 0 0 6h6',
 swap:'M7 21V3l-4 4m14-4v18l4-4',
 next:'M3 12h18m-7-7 7 7-7 7',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 close:'M5 5l14 14M5 19 19 5',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 steps:'M9 5h12M9 12h12M9 19h12M3 5h1m-1 7h1m-1 7h1'
}
export function add(parent,tag,cls,text){
 const el=document.createElement(tag)
 if(cls)el.className=cls
 if(text!=null)el.textContent=text
 if(tag==='button')el.type='button'
 if(parent)parent.append(el)
 return el
}
export function icon(parent,name){
 const image=document.createElementNS('http://www.w3.org/2000/svg','svg')
 image.setAttribute('viewBox','0 0 24 24')
 image.setAttribute('aria-hidden','true')
 const line=document.createElementNS(image.namespaceURI,'path')
 line.setAttribute('d',icons[name])
 image.append(line)
 parent.append(image)
}
export function label(el,value){
 el.setAttribute('aria-label',value)
 el.title=value
}
export function press(el,on){el.setAttribute('aria-pressed',String(on))}
function dots(el,station){
 const group=add(el,'span','tpDots')
 group.setAttribute('aria-hidden','true')
 for(const key of station.lines){
  add(group,'i','',key[0].toUpperCase()).dataset.line=key
 }
}

export function selector(parent,book,choose){
 const controls=add(parent,'div','tpSelector')
 const points=add(controls,'div','tpFields')
 const fields=['From','To'].map((title,i)=>{
  const b=add(points,'button','tpField')
  const heading=add(b,'span','tpFieldTitle',title)
  const text=add(b,'strong')
  b.onclick=()=>edit(i)
  return {b,title,heading,text}
 })
 const swap=add(points,'button','tpSwap')
 icon(swap,'swap');label(swap,'Swap start and destination')
 const filters=add(controls,'div','tpChoice')
 const modes=['Stations','Places'].map((text,i)=>{
  const b=add(filters,'button','',text)
  b.onclick=()=>{places=!!i;edit(1)}
  return b
 })
 filters.hidden=true
 const find=add(controls,'div','tpFind')
 icon(find,'search')
 const input=add(find,'input')
 input.type='search';input.autocomplete='off';input.spellcheck=false
 input.setAttribute('role','combobox')
 input.setAttribute('aria-controls','tpOptions')
 input.setAttribute('aria-autocomplete','list')
 input.setAttribute('aria-expanded','true')
 const list=add(controls,'div','tpList')
 list.id='tpOptions';list.setAttribute('role','listbox')
 const buttons=new Map()
 function button(station){
  if(buttons.has(station))return buttons.get(station)
  const b=add(null,'button','tpOption')
  b.tabIndex=-1
  b.id='tpStop-'+station.id
  b.setAttribute('role','option')
  const name=add(b,'span','',station.name)
  if(station.place){
   add(name,'small','',station.stop.name+'  ·  '+station.walk)
   label(b,station.name+' via '+station.stop.name+' · '+station.walk)
  }else label(b,station.name+' · '+lineNames(station))
  dots(b,station)
  b.onclick=()=>select(station)
  buttons.set(station,b)
  return b
 }
 let selected=[],active=1,shown=[],cursor=-1,places=false
 function pointTo(i){
  const previous=buttons.get(shown[cursor])
  if(previous)previous.classList.remove('tpCursor')
  cursor=i
  const item=buttons.get(shown[i])
  if(!item){input.removeAttribute('aria-activedescendant');return}
  item.classList.add('tpCursor')
  input.setAttribute('aria-activedescendant',item.id)
  const y=item.offsetTop
  if(y<list.scrollTop)list.scrollTop=y
  else if(y+item.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=y+item.offsetHeight-list.clientHeight
 }
 function update(){
  pointTo(-1)
  const terms=input.value.trim().toLowerCase().split(/\s+/).map(w=>w.replace(/[^a-z0-9]/g,''))
  const venues=!active||!book.places?[]:book.places.filter(p=>terms.every(w=>p.words.includes(w)))
  const stations=search(book.stations,input.value)
  const matches=active&&places?venues:active&&input.value?[...stations,...venues]:stations
  const excluded=selected[1-active]
  shown=matches.filter(s=>s!==excluded)
  list.replaceChildren(...matches.map(s=>{
   const item=button(s)
   item.disabled=s===excluded
   item.setAttribute('aria-selected',String(s===selected[active]))
   return item
  }))
  list.scrollTop=0
  if(!shown.length){
   const message=matches.length?'Choose two different stations.':active&&places?'No place found. Try a shorter name.':'No station found. Try a line or a shorter name.'
   add(list,'span','tpNoStops',message).setAttribute('role','status')
  }else pointTo(input.value?0:Math.max(0,shown.indexOf(selected[active])))
 }
 function edit(i,focus=true){
  active=i
  for(const [k,field]of fields.entries())press(field.b,i===k)
  input.value=''
  filters.hidden=!i||!book.places?.length
  modes.forEach((b,k)=>press(b,k===+places))
  input.placeholder=i?places?'Find a place':'Find a destination':'Find a start station'
  input.setAttribute('aria-label',input.placeholder)
  list.setAttribute('aria-label',input.placeholder)
  update()
  if(focus)input.focus({preventScroll:true})
 }
 function sync(from,to,i=1,focus=true){
  selected=[from,to];places=!!to.place
  for(const [k,{b,title,heading,text}]of fields.entries()){
   const stop=selected[k]
   heading.textContent=title;dots(heading,stop)
   text.textContent=stop.name
   label(b,title+' '+stop.name+'. Change station')
  }
  edit(i,focus)
 }
 function select(station){
  if(!station||station===selected[1-active])return
  selected[active]=station
  const next=active===0
  sync(...selected,1,next)
  choose(...selected,!next)
 }
 swap.onclick=()=>{
  const start=selected[1].stop||selected[1]
  if(start===selected[0])return edit(0)
  sync(start,selected[0],active,false)
  choose(...selected,false)
 }
 input.oninput=update
 input.onkeydown=e=>{
  if(e.isComposing)return
  const key=e.key
  if(key==='Enter'){
   e.preventDefault()
   if(!e.repeat)select(shown[cursor])
  }else if(key==='ArrowDown'||key==='ArrowUp'){
   e.preventDefault()
   if(shown.length)pointTo((cursor+shown.length+(key==='ArrowDown'?1:-1))%shown.length)
  }else if(key==='Escape'&&input.value){
   e.preventDefault();e.stopPropagation();input.value='';update()
  }
 }
 return sync
}
