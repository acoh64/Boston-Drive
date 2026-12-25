import {actionBar,selection} from './actions.js'
import {lens} from './space.js'
import {dinner} from './dishes.js'
import {colonnade} from './stalls.js'
import {center,top} from './marketPlan.js'
import {counterAt,surface} from './foodCases.js'
import {moveable,discard} from './food.js'

const {sin,cos,PI,ceil,max,min}=Math
export function directory(v,visit,eye){
 const size=5,pages=ceil(colonnade.length/size)
 const sheet=selection(v,'',[],{cls:'foodHall',
  foot:'← and → turn the page. Choose a counter to walk there. J skips long walks.',onKey(code,repeat){
   if(code==='ArrowLeft'||code==='ArrowRight'){
    if(!repeat)page(code==='ArrowLeft'?-1:1)
    return true
   }
  },pose(cam){
   const i=size*visit.page,k=colonnade[i]
   const d=max(5.971,k.d-7.76)
   eye.a=-.93;eye.d=d
   lens(cam,v.plan,[eye.a,1.69,d],[-4.29,2.271,d+8.961],74)
  }})
 const buttons=document.createElement('div')
 buttons.className='hallPages'
 for(const [text,i]of [['← Previous',-1],['Next →',1]]){
  const b=document.createElement('button')
  b.textContent=text;b.onclick=()=>{b.blur();page(i)}
  buttons.append(b)
 }
 sheet.box.append(buttons)
 function page(j){
  visit.page=(visit.page+j+pages)%pages
  const items=colonnade.slice(size*visit.page,size*visit.page+size)
  sheet.setTitle('Food Colonnade',visit.orders.size+' of '+colonnade.length+
   ' counters tried this visit','Quincy Market    /    '+(visit.page+1)+' of '+pages)
  sheet.setButtons(items.map(k=>[(visit.orders.has(k.id)?'✓  ':'')+k.name,()=>v.walk('food-'+k.id),
   k.dish+'   ·   '+(k.z<center?'West':'East')+' wing']))
  if(j)v.sound.click()
 }
 page(0);v.say('tessq_first')
 return sheet
}
function line(k){
 if(k.type==='lobster'&&k.id==='fish')return 'hot'
 if(k.type==='chowder')return 'bread'
 if(k.type==='pizza')return 'pizza'
 if(k.type==='smoothie')return 'cup'
 if(['fruit','cream','bun','cookie','waffle','cannoli'].includes(k.type))return 'treat'
 return 'dish'
}
export function counterOrder(v,k,visit,eye){
 const s=k.side,d=k.z
 let upper=false,first=true,count=0,plate,turn=0,wide=false
 const sip=k.type==='smoothie',spoon=k.type==='chowder'
 function seat(){
  return upper?[6.738,top+.774,center-5.039,-1]:[s*(counterAt-.211),surface+.002,d,s]
 }
 function serve(){
  const [x,h,z,S]=seat()
  discard(plate)
  plate=moveable(v.group,dinner(k,count),x,h,-z,-PI*.5*S+turn)
 }
 function order(){
  visit.orders.add(k.id)
  visit.page=Math.floor(colonnade.indexOf(k)/5)
  first=false;count=0
  v.say('sullyq_'+line(k),true)
  v.sound.bell();serve();menu()
 }
 function switchTable(){
  upper=!upper;wide=false;turn=0
  v.sound.click()
  if(upper)v.say('tessq_spot')
  serve();menu()
 }
 function bite(){
  if(first||count>=4)return
  count++
  v.sound.rush(sip?718:spoon?903:3370,sip?2:.83,.173,sip?.454:.157)
  v.sound.rush(sip?542:1256,2,.086,.141,.113)
  if(count===4){
   v.complete()
   v.sound.tone(664,.046,.281,.291)
   v.sound.tone(888,.047,.292,.386)
  }
  serve();menu()
 }
 const bar=actionBar(v,[],{pose(cam){
  const [x,h,z,S]=seat()
  const tall=sip||k.type==='cream'
  const idle=first||wide
  const a=idle?(first?.284*S:x-.827*S):x-S*(tall?.473:.349)
  const y=idle?(first?1.623:h+.467):h+(tall?.323:.351)
  const from=z+(idle?(first?-.164:.11):-.066)
  eye.a=a;eye.d=from
  const to=first?[S*3.371,1.444,z]:wide?[x+.68*S,h+(upper?.79:.34),z+(upper?1.317:0)]:[x,h+(tall?.115:.041),z]
  lens(cam,v.plan,[a,y,from],to,max(idle?57:41,53/cam.aspect),.018)
 },hotkey(code){
  if(!first&&(code==='ArrowLeft'||code==='ArrowRight')){
   turn+=code==='ArrowLeft'?-.127:.127
   plate.rotation.y=-PI*.5*seat()[3]+turn
   return true
  }
 },close(){discard(plate);plate=null}})
 function menu(){
  const more=['Other counters',()=>v.walk('directory')]
  const challenge=['Pour chowder',()=>v.walk('chowda')]
  const done=['Back to the aisle',v.done]
  if(first){
   bar.setTitle(k.dish,'Order here or take your tray up to the balcony.',k.name)
   bar.setButtons([['Order',order],['Eat upstairs',()=>{upper=true;order()}],
    ...(spoon?[challenge]:[]),more,done])
  }else if(count<4){
   bar.setTitle(k.dish,(upper?'Window seat':'At the counter')+'   ·   ← → rotate tray',k.name)
   bar.setButtons([[sip?'Sip':spoon?'Spoonful':'Take a bite',bite],
    [upper?'Downstairs':'Sit upstairs',switchTable],[wide?'See food':'Look up',()=>{wide=!wide;menu()}],done])
  }else{
   bar.setTitle('Clean plate',visit.orders.size+' of '+colonnade.length+' counters tried this visit',k.name)
   bar.setButtons([more,['Another order',order],['Lunch rush',()=>v.walk('lunch')],done])
  }
 }
 menu()
 if(!v.g.dialogue?.remaining)v.say('sullyq_hey')
 return bar
}
