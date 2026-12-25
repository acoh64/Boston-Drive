import {books,indexOfCart,shelves,stickers} from './shelf.js'
import {paintCover,plate} from './covers.js'
import {albumForVisit,route} from './tickets.js'
import {postcard,keepSouvenir} from './postcard.js'
import {unfolded} from './chart.js'
import {style} from './paper.js'
import {lens} from '../space.js'

function tag(parent,name,cls,text){
 const el=document.createElement(name)
 if(cls)el.className=cls
 if(text)el.textContent=text
 parent.append(el)
 return el
}
function button(parent,name,run,cls,label){
 const b=tag(parent,'button',cls,name)
 if(label){b.setAttribute('aria-label',label);b.title=label}
 b.onclick=()=>{b.blur();run()}
 return b
}
function arrow(row,dir,choose){
 const a=button(row,'',()=>choose(dir),'arrow',dir<0?'Previous book':'Next book')
 a.innerHTML='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5 13.5 10 7 16.5"/></svg>'
 if(dir<0)a.firstChild.style.transform='scaleX(-1)'
}
function view(cam,q,s,at){
 // Leave a clear view to the real table and the two face-out volumes
 // on the left, then pull the chosen book into the reader's right hand.
 const X=s.a,Z=s.d
 const face=q.local(s.face.x,s.face.z)
 const du=face.a-X,dv=face.d-Z,mag=Math.hypot(du,dv)
 const h=q.floor(s.x,s.z,s.level)-q.y
 const narrow=cam.aspect<1.13
 const shift=narrow?0:Math.min(.56,cam.aspect*.275)
 const lift=at==='maps'?1.366:at==='rare'?1.189:at==='browse'?1.02:.935
 const angle=at==='rare'?67:at==='maps'?64:mag<=1.4?69:60
 lens(cam,q,[X,h+1.567,Z],[face.a+dv*shift,h+lift,face.d-du*shift],angle+(narrow?19:0))
}

export function browse(v,id,s){
 const at=indexOfCart(id),editions=books[at]
 if(!editions)return
 const ui=v.ui.layer,album=albumForVisit()
 ui.replaceChildren();ui.className='west'
 tag(ui,'style',null,style)
 const counter=tag(ui,'section','counter')
 const heading=tag(counter,'div','aisle')
 if(stickers[at])tag(heading,'i').style.background=stickers[at]
 tag(heading,'span',null,shelves[at])
 const stand=tag(counter,'div','stand')
 const binding=tag(stand,'div','binding')
 const page=tag(binding,'div','leaf')
 const txt=tag(page,'p')
 const left=tag(binding,'div','flyleaf')
 const engraving=tag(left,'canvas')
 engraving.width=680;engraving.height=536
 const title=tag(left,'strong'),author=tag(left,'small')
 const cover=tag(binding,'canvas','board')
 cover.width=680;cover.height=1000
 cover.setAttribute('aria-hidden','true')
 const controls=tag(counter,'nav','controls')
 controls.setAttribute('aria-label','Browse books')
 arrow(controls,-1,pick)
 const count=tag(controls,'b')
 arrow(controls,1,pick)
 const openButton=button(controls,'',toggle,'act')
 const live=tag(counter,'p','note')
 live.setAttribute('aria-live','polite')
 const tray=tag(ui,'div','tray')
 const file=tag(tray,'section','pocket')
 file.hidden=true
 const chart=v.g?.brattle?.chart
 let printBox
 function printView(){
  if(printBox){
   printBox.remove();printBox=null
   counter.inert=tray.inert=false
   return
  }
  if(!chart)return
  counter.inert=tray.inert=true
  printBox=tag(ui,'section','folio')
  printBox.setAttribute('role','dialog')
  printBox.setAttribute('aria-label','A plan of Boston')
  const sheet=unfolded(chart,album)
  printBox.append(sheet)
  const buttons=tag(printBox,'div','controls')
  button(buttons,'Save print',()=>keepSouvenir(sheet,'Boston Drive - A Plan of Boston.png'))
  const close=button(buttons,'Back to books',printView,'act')
  tag(close,'kbd',null,'M')
  close.focus({preventScroll:true})
 }
 if(chart&&(at==='maps'||album.done)){
  const open=button(tray,'Unfold map',printView,'inspect')
  tag(open,'kbd',null,'M')
 }
 if(stickers[at]){
  const bins=tag(tray,'div','bins')
  for(const k of ['five','three','one']){
   const b=button(bins,'$'+({one:1,three:3,five:5})[k],()=>move(k),'','Browse '+shelves[k])
   b.style.setProperty('--chip',stickers[k])
   b.setAttribute('aria-pressed',String(k===at))
  }
 }
 const trail=button(tray,'',toggleJournal,'trail')
 trail.innerHTML='<svg aria-hidden="true" viewBox="0 0 34 28"><path fill="currentColor" d="M1 5h32v6a3 3 0 0 0 0 6v6H1v-6a3 3 0 0 0 0-6Z"/><path stroke="#111e2d" stroke-dasharray="2 1.6" d="M23 5v18"/><path stroke="#111e2d" stroke-width="1.7" d="M7 11h11M7 14h8M7 17h11"/></svg>'
 const status=tag(trail,'span'),score=tag(status,'b'),tagline=tag(status,'small')
 const hint=tag(trail,'kbd',null,'T')
 let i=0,spread=false,art,stub
 function progress(){
  score.textContent='Trolley tickets  ·  '+album.count+' / 6'
  tagline.textContent=album.done?'View your postcard':'Open the clue card'
  trail.setAttribute('aria-expanded',String(!file.hidden))
  hint.textContent=file.hidden?'T':'×'
  if(!file.hidden)journal()
 }
 function pick(delta){
  i=(i+delta+editions.length)%editions.length
  spread=false;file.hidden=true
  const book=editions[i]
  binding.style.setProperty('--cloth',book.bg)
  paintCover(cover.getContext('2d'),book,680,1000)
  const c=engraving.getContext('2d')
  c.save();c.scale(2,2);plate(c,book);c.restore()
  title.textContent=book.title;author.textContent=book.author
  txt.textContent=book.story
  count.textContent=(i+1)+' / '+editions.length
  live.textContent=''
  if(stub){stub.remove();stub=null}
  show()
 }
 function show(){
  stand.classList.toggle('spread',spread)
  left.setAttribute('aria-hidden',String(!spread))
  page.setAttribute('aria-hidden',String(!spread))
  openButton.textContent=spread?'Close book':'Open book'
  openButton.setAttribute('aria-label',openButton.textContent+' · '+editions[i].title)
  tag(openButton,'kbd',null,'Space')
  progress()
 }
 function toggle(){
  spread=!spread
  if(spread){
   const book=editions[i],r=album.reveal(at,book)
   if(stub){stub.remove();stub=null}
   if(r){
    stub=tag(page,'div','ticket')
    const dest=tag(stub,'div')
    tag(dest,'small',null,'BOSTON • TRANSFER')
    tag(dest,'b',null,r.stub.stop);tag(stub,'i',null,'0'+(r.stub.i+1))
    live.textContent=r.already?'Ticket saved  ·  '+r.stub.stop:'Found a ticket to '+r.stub.stop+'!'
    if(album.done&&!r.already){v.complete();file.hidden=false}
   }else{
    live.textContent=album.next(at)?.at===at?'No ticket here. Try the other book.':''
   }
  }else live.textContent=''
  show()
 }
 function move(k){
  if(k===at){file.hidden=true;progress();return}
  v.walk(k==='five'?'lot':k)
 }
 function toggleJournal(){
  file.hidden=!file.hidden
  progress()
 }
 function journal(){
  file.replaceChildren()
  tag(file,'small',null,'Brattle Book Shop    /    9 West St')
  tag(file,'h2',null,album.done?'All aboard!':'The ticket hunt')
  if(!album.done){
   tag(file,'p',null,'A reader left six trolley tickets as bookmarks. Open the books to find one at each stop and earn a West Street postcard.')
   const strip=tag(file,'div','strip')
   for(const q of route){
    const el=tag(strip,'span',album.found(q)?'found':'',album.found(q)?q.stop:'0'+(q.i+1))
    el.title=q.label
   }
   const q=album.next(at)
   tag(file,'b',null,q.label)
   tag(file,'p',null,q.clue)
   button(file,q.at===at?'Back to the books':'Walk to '+q.label,()=>move(q.at))
  }else{
   tag(file,'p',null,'You found every ticket. Here’s a postcard from West Street to keep.')
   art??=postcard()
   file.append(art)
   button(file,'Save postcard',()=>keepSouvenir(art))
   if(chart&&at!=='maps'&&!tray.querySelector('.inspect'))button(file,'See the six stops on a map',printView)
  }
  const done=button(file,'Close card',toggleJournal)
  done.dataset.sub=''
 }
 cover.onclick=toggle
 pick(0)
 function key(k,repeat){
  if(repeat)return
  if(k==='KeyM'&&(at==='maps'||album.done)){printView();return}
  if(printBox){if(k==='Space'||k==='Enter'||k==='KeyE')printView();return}
  if(k==='KeyT'){toggleJournal();return}
  if(!file.hidden){if(k==='Space'||k==='Enter'||k==='KeyE')file.querySelector('button')?.click();return}
  if(k==='Space'||k==='Enter'||k==='KeyE')toggle()
  if(k==='ArrowLeft'||k==='KeyA')pick(-1)
  if(k==='ArrowRight'||k==='KeyD')pick(1)
  if(stickers[at]){
   const cart={Digit1:'one',Digit3:'three',Digit5:'five'}[k]
   if(cart)move(cart)
  }
 }
 return {key,pose:cam=>view(cam,v.plan,s,at),escape(){
  if(!printBox)return false
  printView();return true
 }}
}
