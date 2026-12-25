import * as T from 'three'
import {saveStill} from '../../photo.js'
import {clamp} from '../../roads.js'
import {around} from './plan.js'
import {species} from './reef.js'
import {overlay} from './overlay.js'

const {sin,cos,atan2,hypot,max,min,abs,round}=Math
const wrap=a=>atan2(sin(a),cos(a))
const elevation=2.66,distance=5.965
function position(cam,plan,eye,target,fov){
 const [a,h,z]=eye,[b,y,d]=target
 const p=plan.world(a,-z),q=plan.world(b,-d)
 cam.position.set(p.x,plan.y+h,p.z)
 cam.lookAt(q.x,plan.y+y,q.z)
 cam.near=.037
 cam.fov=min(99,fov+max(0,1-cam.aspect)*31)
 cam.updateProjectionMatrix()
 cam.updateMatrixWorld(true)
}
// A virtual camera just inside the cylinder can turn the entire way around
// the reef. The visitor remains on the same ramp landing when they lower it.
export function cameraPose(cam,plan,angle,pitch,zoom=1){
 const target=around(0,0,elevation+distance*Math.tan(pitch))
 position(cam,plan,around(distance,angle,elevation),target,59/zoom)
}
export function measure(cam,plan,p,angle,pitch){
 const q=plan.world(p.x,-p.z)
 const v=new T.Vector3(q.x,plan.y+p.y,q.z).project(cam)
 const turn=wrap(atan2(p.x,p.z)-angle),radius=hypot(p.x,p.z)
 const rise=atan2(p.y-elevation,distance-radius)-pitch
 // Limits from the near arc exclude animals hidden behind the reef.
 const valid=abs(turn)<.83&&v.z>0&&v.z<1
 const scale=max(1,1/cam.aspect)
 const error=valid?hypot(v.x*cam.aspect,v.y)*scale:Infinity
 const horizontal=!valid||abs(v.x*cam.aspect)>abs(v.y)
 const hint=horizontal?(turn>0?'Pan right →':'← Pan left'):(v.y>0?'Tilt up ↑':'Tilt down ↓')
 return {turn,rise,error,hint,score:round(100*max(0,1-error/.446)),ready:error<=.237}
}
function shutter(s){
 s.rush?.(2595,1.4,.27,.054)
 s.tone?.(510,.06,.059,0,122)
 s.rush?.(3105,2.02,.25,.083,.087)
}
function keep(canvas){
 const shot=document.createElement('canvas')
 const ratio=min(1,880/max(canvas.width,canvas.height))
 shot.width=max(1,round(canvas.width*ratio))
 shot.height=max(1,round(canvas.height*ratio))
 shot.getContext('2d').drawImage(canvas,0,0,shot.width,shot.height)
 return shot
}
// A contact sheet made from the three actual WebGL frames. Nothing is
// recorded until a shutter press, and saving always takes a separate click.
export function contactSheet(photos){
 const card=document.createElement('canvas')
 const heights=Array.from(photos.values(),({image})=>450*image.height/image.width)
 const H=clamp(round(max(...heights)),1,476)
 card.width=1500;card.height=H+351
 const c=card.getContext('2d')
 c.fillStyle='#091f34';c.fillRect(0,0,1500,card.height)
 c.fillStyle='#6ce3df';c.font='bold 24px Arial';c.fillText('BOSTON    /    1 CENTRAL WHARF',54,59)
 c.font='bold 58px Arial';c.fillStyle='#f6efdc';c.fillText('New England Aquarium',52,125)
 c.font='bold 26px Arial';c.textAlign='right';c.fillText('GIANT OCEAN TANK',1446,123)
 c.textAlign='left'
 for(let i=0;i<3;i++){
  const x=54+471*i,p=photos.get(i),img=p.image
  const scale=min(450/img.width,H/img.height),w=round(img.width*scale),h=round(img.height*scale)
  c.drawImage(img,x+round((450-w)/2),163+round((H-h)/2),w,h)
  c.fillStyle='#f6efdc';c.font='bold 32px Arial';c.fillText(species[i].name,x,H+213)
  c.fillStyle='#6ce3df';c.font='bold 21px Arial';c.fillText('0'+(i+1)+'    /    '+p.score+' PTS',x,H+257)
 }
 c.fillStyle='#6ce3df';c.fillRect(54,H+295,1392,2)
 c.fillStyle='#a7bed1';c.font='18px Arial';c.fillText('Boston Drive    •    Reef photo safari',54,H+327)
 return card
}
export function safari(v,models){
 const {root,find,message}=overlay(v,'Reef photo safari','Giant Ocean Tank',`
  <div class="aqFocus" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></div>
  <div class="aqShots"></div>
  <div class="aqControls">
   <span class="aqHint"></span>
   <div class="aqButtons">
    <button data-key="minus" aria-label="Zoom out">−</button><span class="aqZoom"></span><button data-key="plus" aria-label="Zoom in">+</button>
    <button data-key="snap" class="aqMain">Take photo <kbd>Space</kbd></button>
   </div>
   <span class="aqTip">Drag or use arrow keys to aim</span>
  </div>
  <div class="aqFinish" hidden>
   <div><small>Giant Ocean Tank</small><h2></h2><div class="aqPrint"></div><p></p>
    <div class="aqButtons"><button data-key="retry">Try again <kbd>R</kbd></button><button data-key="save" class="aqMain">Save photos</button></div>
   </div>
  </div>`)
 const held=new Set(),photos=new Map()
 const strip=find('.aqShots'),guide=find('.aqHint'),finish=find('.aqFinish'),zoomLabel=find('.aqZoom')
 const slots=species.map(({short},i)=>{
  const item=document.createElement('span')
  item.innerHTML='<b>0'+(i+1)+'</b>'+short
  strip.append(item)
  return item
 })
 let angle,pitch,zoom,drag,expose=false,frame=[],notice=0,complete=false,sheet
 function press(id,cb){
  const el=find('[data-key="'+id+'"]')
  el.onclick=()=>{el.blur();cb()}
 }
 function magnify(change){
  zoom=round(10*clamp(zoom+change,1,1.8))/10
  zoomLabel.textContent=zoom.toFixed(1)+'×'
 }
 function start(){
  const p=models[0].position
  if(sheet)find('.aqPrint').replaceChildren()
  angle=atan2(p.x,p.z)-.176;pitch=.014;zoom=1;magnify(0)
  complete=expose=false;sheet=null;notice=0;drag=null;frame=[]
  held.clear();photos.clear();finish.hidden=true
  root.classList.remove('aqDone','aqReady')
  slots.forEach((el,i)=>{el.classList.remove('aqGot');el.firstChild.textContent='0'+(i+1)})
  message('Photograph all three animals')
 }
 function finishSet(id){
  complete=true;held.clear();drag=null
  root.classList.add('aqDone')
  v.complete()
  const total=[...photos.values()].reduce((a,b)=>a+b.score,0)
  sheet=contactSheet(photos)
  find('.aqPrint').replaceChildren(sheet)
  find('.aqFinish h2').textContent='All three spotted  ·  '+total+' / 300'
  find('.aqFinish p').textContent=species[id].fact
  finish.hidden=false
  for(const [j,n]of [523,659,784,1046].entries())v.sound.tone?.(n,.046,.57,.119*j,n*1.018)
 }
 function snap(){if(!complete&&!expose)expose=true}
 press('snap',snap);press('plus',()=>magnify(.2));press('minus',()=>magnify(-.2))
 press('retry',start)
 press('save',()=>{if(sheet)saveStill(sheet,'Giant Ocean Tank',v.toast)})
 root.onwheel=e=>{e.preventDefault();magnify(e.deltaY>0?-.1:.1)}
 root.onpointerdown=e=>{
  if(complete||e.target.closest('button')||drag)return
  e.preventDefault();root.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,pitch,scale:max(150,min(root.clientWidth,root.clientHeight))*zoom}
 }
 root.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  angle=drag.angle+1.55*(e.clientX-drag.x)/drag.scale
  pitch=clamp(drag.pitch-1.44*(e.clientY-drag.y)/drag.scale,-.92,.92)
 }
 root.onpointercancel=root.onlostpointercapture=root.onpointerup=e=>{if(e.pointerId===drag?.id)drag=null}
 function key(code,repeat){
  if(complete){if(!repeat&&code==='KeyR')start();return}
  held.add(code)
  if(repeat)return
  if(code==='Space'||code==='Enter')snap()
  if(code==='Equal'||code==='NumpadAdd')magnify(.2)
  if(code==='Minus'||code==='NumpadSubtract')magnify(-.2)
 }
 function step(dt){
  notice-=dt
  if(complete||drag)return
  const down=(a,b)=>+(held.has(a)||held.has(b))
  angle+=dt*(down('ArrowRight','KeyD')-down('ArrowLeft','KeyA'))*1.08/zoom
  pitch=clamp(pitch+dt*(down('ArrowUp','KeyW')-down('ArrowDown','KeyS'))*.88/zoom,-.92,.92)
 }
 function pose(cam){cameraPose(cam,v.plan,angle,pitch,zoom)}
 function view(cam){
  if(complete)return
  frame=models.map((m,id)=>({id,...measure(cam,v.plan,m.position,angle,pitch)}))
  const missing=frame.filter(m=>!photos.has(m.id))
  const rank=m=>hypot(m.turn,m.rise*.43)
  const target=missing.sort((a,b)=>+b.ready-+a.ready||rank(a)-rank(b))[0]
  if(!target)return
  root.classList.toggle('aqReady',target.ready)
  const {ready,id}=target
  const hint=species[id].short+'  ·  '+(ready?'In focus':target.hint)
  if(guide.textContent!==hint)guide.textContent=hint
  if(notice<=0)message(photos.size?photos.size+' of 3 photographed':'Photograph all three animals')
 }
 function capture(canvas){
  if(!expose||complete)return
  expose=false;shutter(v.sound)
  const candidates=frame.filter(m=>m.ready).sort((a,b)=>a.error-b.error)
  const subject=candidates.find(m=>!photos.has(m.id))||candidates[0]
  const flash=find('.aqFocus')
  if(!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
   flash.animate?.([{opacity:.08},{opacity:1}],{duration:205})
  if(!subject){notice=1.76;message('Center an animal in the frame');return}
  const {id,score}=subject
  if(photos.has(id)){notice=1.51;message('Already in your collection');return}
  photos.set(id,{score,image:keep(canvas)})
  slots[id].classList.add('aqGot')
  slots[id].firstChild.textContent='✓'
  notice=5;message('+'+score+'   '+species[id].fact)
  v.sound.tone?.(660,.04,.29,.119,880)
  if(photos.size===3)finishSet(id)
 }
 start()
 return {key,release:k=>held.delete(k),reset(){held.clear();drag=null;expose=false},step,pose,view,frame:capture,
  close(){held.clear();photos.clear();sheet=null;drag=null;root.remove()}}
}

const stops={
 penguins:[
  [[-5.92,1.79,14.35],[-5.45,.725,11.1],53,'African penguins live on the southern African coast, from Namibia to South Africa.'],
  [[-7.56,1.48,14.31],[-7.61,1.11,10.91],32,'Their wings are flippers. Watch them steer and chase small fish underwater.'],
  [[-3.41,1.32,14.4],[-3.37,.934,10.43],39,'The black spots on each penguin’s white belly form a distinctive pattern.']
 ],
 top:[
  [around(6.39,.11,8.43),[0,3.74,0],68,'The Giant Ocean Tank holds 200,000 gallons of salt water.'],
  [around(6.39,.198,8.17),[0,5.46,0],41,'Aquarium artists made and painted more than 3,000 pieces of coral for this reef.'],
  [around(6.35,-.09,8.21),[-2.01,2.46,1.94],57,'The cylinder is 40 feet across and 23 feet deep. The building grew around it.']
 ],
 jellies:[
  [[8.08,1.53,16.163],[8.08,1.53,20],55,'Sea jellies are about 95% water. Their transparent bodies can be hard to see.'],
  [[8.08,1.51,17.557],[8.08,1.43,19],37,'Watch the bell contract and relax. Each pulse pushes water behind the jelly.'],
  [[6.37,1.58,16.434],[6.95,1.55,19],54,'A drifting plastic bag can look like a jelly to a hungry sea turtle.']
 ]
}
export function watch(v,id){
 const title={top:'Giant Ocean Tank',penguins:'African penguins',jellies:'Moon jellies'}[id]
 const {root,find,message}=overlay(v,title,'New England Aquarium',`
  <div class="aqControls"><div class="aqButtons">
   <button data-step="-1" aria-label="Previous view">←</button><span class="aqCounter"></span>
   <button data-step="1" aria-label="Next view">→</button>
  </div></div>`)
 let i=0
 function move(d){
  i=(i+d+3)%3
  message(stops[id][i][3])
  find('.aqCounter').textContent='View '+(i+1)+' / 3'
  if(d)v.sound.click?.()
 }
 for(const el of root.querySelectorAll('[data-step]'))el.onclick=()=>{el.blur();move(+el.dataset.step)}
 move(0)
 return {pose(cam){const [eye,target,fov]=stops[id][i];position(cam,v.plan,eye,target,fov)},
  key(code,repeat){
   if(repeat)return
   if(['ArrowRight','KeyD','Space','Enter'].includes(code))move(1)
   if(['ArrowLeft','KeyA'].includes(code))move(-1)
  },close(){root.remove()}}
}
