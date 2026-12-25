import * as T from 'three'
import {serving,moveable,discard} from './food.js'
import {actionBar,selection,focus} from './actions.js'
import {lens} from './space.js'
import {clamp} from '../roads.js'
import {ink,rect} from '../panels.js'

const {PI,sin,cos,abs,floor,max,min}=Math
const white=0xfff9e9,soy=0x3e1813,blue=0x254a90,mint=0x75953b
const starters=['Crab rangoon','Peking ravioli','Pu Pu platter']
export function plate(m,r){
 m.wrap(0,0,[[0,0],[r*.6,.6,0xfaf3de],[r*.805,7.1,0xf7f5eb],[r,17.2,white],[r,21,white],[r*.967,22.3,blue],[r*.916,19.4,white],[r*.908,19.2,blue],[r*.706,9.3,white],[0,9.4,white]],61)
 for(let j=0;j<48;j++){
  const a=j*PI/24
  m.oval(.938*r*sin(a),20.8,r*.938*cos(a),1.6,1.3,1.6,blue,5,3)
 }
}
// Pinch the pastry in four places, crimp a crescent or thread a charred
// skewer. All three dishes keep removable parts for the eating animation.
function morsel(index,i){
 const m=serving(starters[index],71+i*664)
 const {B,f,loft,oval,rand}=m
 if(index===0){
  oval(0,18,0,25,18,23,0xf0b743,13,8)
  const p=(a,t)=>{
   const k=cos(a*4),r=23+t*(9.81*k+1.735),h=t*(36+19*k)
   return [r*cos(a),9+h,r*sin(a)]
  }
  for(let i=0;i<49;i++){
   for(let j=0;j<9;j++){
    const k=i*2*PI/49,n=(i+1)*2*PI/49
    B.poly([p(k,j/9),p(n,j/9),p(n,(j+1)/9),p(k,(j+1)/9)],j>7?0xbd601f:j<3?0xe1962a:0xf5bb55,0,null,.871+.186*rand())
    if(rand()<.35)oval(...p(k,j/9),1.039,1.037,1.308,0xffd675,5,3)
   }
  }
  for(let i=0;i<4;i++){
   const a=i*PI*.5
   B.poly([[0,32,0],p(a-.731,.76),p(a,.98),p(a+.747,.76)],0xd9882b)
  }
 }else if(index===1){
  const ring=[]
  for(let j=-21;j<=21;j++){
   const t=j/21,q=Math.sqrt(Math.max(0,1-t*t)),w=19*q+.2
   ring.push([t*45,3+q*11,t*t*17,w*.82,w,0xefca8a])
  }
  loft('x',ring,0xf3d299,17)
  for(let j=-9;j<=9;j++){
   const t=j/9,y=13+18*Math.sqrt(max(0,1-t*t))
   oval(t*43.111,y,t*t*18-3,5.86,4.173,4.972,j%2?0xffe7b4:0xe7c68e,7,5)
  }
  for(let j=0;j<38;j++){
   const x=rand()*47-23
   oval(x,22+rand()*4,11+rand()*3,1.664,1.014,1.19,0xca7326,5,3)
  }
 }else if(i%3===0){
  f.beam([-62,14,0],[62,14,0],1.771,0xc99743,8)
  for(let j=-3;j<=3;j++){
   const X=j*11.7
   oval(X,15+rand()*5,0,13,11,17,j%2?0x713213:0xa34920,10,7)
   for(let s=0;s<8;s++)oval(X+rand()*6,26+rand()*4,rand()*14-7,1.661,.773,1.077,0xd4b56c,5,3)
  }
 }else if(i%3===1){
  oval(0,17,0,36,16.7,19,0xc86c22,16,9)
  for(let j=0;j<94;j++){
   const t=j*2.717,u=rand()*2-1,r=Math.sqrt(1-u*u)
   oval(33*u,17+15*r*sin(t),17*r*cos(t),4.409,4.522,4.089,j%3?0xde8735:0x924320,6,4)
  }
 }else{
  f.beam([-47,13,0],[47,13,3],8.6,0xccad84,9)
  for(let j=0;j<8;j++){
   oval(-33+j*9.31,16+rand()*3,0,12,13+rand()*5,17.289,j%2?0x732611:0x9b2f14,7,4)
   oval(-34+j*9.5,31.4,1,4.137,.763,8.418,0x502012,7,4)
  }
 }
 return m.finish()
}


export function appetizer(parent,index){
 const group=new T.Group(),m=serving('Blue willow and scallions')
 const big=index===2,r=big?171:129
 const {rand,f}=m
 plate(m,r)
 m.wrap(0,0,[[31,9],[37,38,white],[37,43,blue],[34,43,white],[33,33,white],[0,33,index===0?0xcf3f16:soy]],31)
 for(let i=0;i<133;i++){
  const a=2.4*i,h=rand()*9,R=r*.68+rand()*23
  m.oval(R*sin(a),14+h,R*cos(a),2+rand()*9,1.375,4+rand()*3,i%3?mint:0x38642c,6,3)
 }
 for(let i=0;i<13;i++){
  const a=2.4*i,R=7+rand()*16
  m.oval(R*sin(a),33.408,R*cos(a),1.766,.818,2.374,0xd6b574,7,4)
 }
 for(let s of [-1,1])f.beam([r+41+s*8,4,-99],[r+32+s*6,5,107],3.1,0x982918,7)
 const food=[]
 for(let i=0;i<(big?8:6);i++){
  const a=i*PI/(big?4:3),r=big?.101:.079
  food.push(moveable(group,morsel(index,i),r*sin(a),.014,r*cos(a),a))
 }
 group.add(m.finish())
 moveable(parent,group,.124,.753,-5.564)
 return {group,food}
}
export function dinner(v){
 const view=focus(v,[-2.015,1.612,2.007],[.423,1.444,3.754],58)
 v.say('kong_order')
 let meal,ui,chosen=-1,elapsed=0,taken=0,pick=null
 function menu(){
  if(meal){discard(meal.group);meal=null}
  chosen=-1;pick=null;taken=0
  ui=selection(v,'For the table',starters.map((dish,i)=>[dish,()=>serve(i),['Cream cheese, crab & sweet sauce','Pan-fried dumplings and soy','Ribs, wings and beef teriyaki'][i]]),
   {tag:'The Kong   /   Harvard Square',blurb:'Pick an appetizer to share.',foot:'1–3 to order, Esc to leave.'})
 }
 function serve(i){
  chosen=i
  v.say(['kong_rangoon','kong_ravioli','kong_plate'][i],true)
  meal=appetizer(v.group,i)
  ui=actionBar(v,[])
  offer()
 }
 function offer(){
  const left=meal.food.length-taken
  ui.setTitle(starters[chosen],left?left+' pieces left':'Everybody’s full',v.plan.name)
  if(!left){v.complete();v.say('kong_cookie')}
  ui.setButtons(left?[
   ['Grab one',()=>eat(false)],['Pass the plate',()=>eat(true)],['Another dish',()=>{if(!pick)menu()}],['Fortune',()=>v.walk('fortune')]
  ]:[['Fortune cookie',()=>v.walk('fortune')],['Order again',menu],['Stand up',v.done]])
 }
 function eat(share){
  if(pick)return
  const n=share?Math.min(3,meal.food.length-taken):1
  pick=meal.food.slice(taken,taken+n).map(o=>[o,o.position.clone()])
  elapsed=0
  if(!share){
   if(!taken)v.complete()
   for(let j=0;j<4;j++)v.sound.rush(2927-238*j,1.562,.128,.221,.251+j*.073)
  }else v.sound.click()
  taken+=n
 }
 function step(dt){
  if(!pick)return
  elapsed+=dt
  const shared=pick.length>1,t=min(1,elapsed/.696),p=t*t*(3-2*t)
  for(const [i,[o,a]]of pick.entries()){
   const angle=i*PI*.5+PI*.5
   o.position.set(a.x+(shared?.543*sin(angle):.026)*p,a.y+.472*p,(1-p)*a.z+(shared?.58*cos(angle):.51)*p)
   o.rotation.z=p*.63
   if(t>.85)o.scale.setScalar(.001*(1-t)/.15)
  }
  if(t===1){pick=null;offer()}
 }
 menu()
 return {
  pose(cam){
   if(chosen<0)return view(cam)
   lens(cam,v.plan,[.122,1.246,5.131],[.124,.767,5.567],max(43,49/cam.aspect))
  },
  step,key(...args){ui.key(...args)},close(){discard(meal?.group)}
 }
}


const fortunes=[
 'A green light awaits you. It lasts three seconds.',
 'A distant cousin will show up on moving day with a Kia.',
 'A silver train approaches. It is running express.',
 'Follow the smell of waffle cones. Leave time for the line.',
 'You will make a new friend on the Esplanade.',
 'Tonight, the last Red Line train waits just for you.',
 'There is always room for one more dumpling.',
 'You will find an open spot. Read all three signs.',
 'When your ship comes in, check that it floats.',
 'Your next grand slam will clear the Green Monster.',
 'Go sing upstairs. Nobody will remember the second verse.',
 'A cone and a lawn chair have plans for your space.',
 'The left lane will move faster once you leave it.',
 'You have the right of way. That guy has other plans.',
 'To find your path, go straight through the MIT dome.'
]
export function fortune(v){
 const x=-3.941,d=7.988,Y=.761
 const root=moveable(v.group,new T.Group(),x,Y,-d)
 const m=serving('Fortune saucer')
 plate(m,112);root.add(m.finish())
 const ends=[-1,1].map(s=>{
  const biscuit=serving('Folded cookie')
  const point=(i,j)=>{
   const u=i/19,sweep=(j/16-.5)*5.94
   const r=16*Math.sqrt(1-u*u)+.707
   return [s*(5+u*52+sin(sweep)*r*.517),30-u*u*18+cos(sweep)*r-10*abs(sin(sweep))**5,(u-.7)*33+sin(sweep)*r]
  }
  for(let i=0;i<19;i++)for(let j=0;j<16;j++){
   const ring=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)]
   if(s<0)ring.reverse()
   biscuit.B.poly(ring,i>16||j===0||j===15?0xcb7627:0xf2b353,0,null,.92+biscuit.rand()*.126)
  }
  const piece=biscuit.finish()
  piece.position.set(-s*.006,.017,.014)
  root.add(piece)
  return piece
 })
 let message,ui,unseal=false,k=0
 function crack(){
  if(unseal)return
  unseal=true;v.complete();v.sound.rush(4659,.822,.284,.241)
  const i=v.g.fortuneIndex??floor(Math.random()*fortunes.length)
  v.g.fortuneIndex=(i+7)%fortunes.length
  const text=fortunes[i],paper=serving('Lucky numbers')
  const nums=[2,3,4,5,6].map(j=>1+(i*13+j*17)%63).sort((a,b)=>a-b).join('  ·  ')
  paper.patch(197,61,0,0,0,(c,w,h)=>{
   rect(c,0,0,w,h,'#fefcf1')
   c.strokeStyle='#b73729';c.lineWidth=1.89;c.strokeRect(6,6,w-12,h-12)
   ink(c,'紅    H O N G    K O N G    福',w*.5,h*.212,17,w-48,'#b3231d')
   const j=text.indexOf(' ',floor(text.length*.42))
   ink(c,text.slice(0,j),w/2,65,25,w-45,'#222','bold 24px Georgia')
   ink(c,text.slice(j+1),w/2,93,25,w-45,'#222','bold 24px Georgia')
   ink(c,nums,w/2,124,18,w-61,'#b32521')
  })
  message=moveable(root,paper.finish(),0,.019,0)
  message.scale.setScalar(.00001)
  ui.setButtons([['Dinner',()=>v.walk('order')],['Go sing',()=>v.walk('karaoke')],['Leave',v.done]])
  ui.setTitle('Lucky numbers',nums,v.plan.name)
 }
 ui=actionBar(v,[['Crack it open',crack]],{tag:v.plan.name,label:'Fortune cookie',
  pose:focus(v,[x,1.048,d-.224],[x,.837,d],41),close:()=>discard(root),
  step(dt){
   if(!unseal||k===1)return
   k=min(1,k+dt*1.79)
   ends.forEach((o,i)=>{
    const s=i?1:-1
    o.position.set(s*(k*.057-.006),.019+sin(k*PI)*.038,k*.031)
    o.rotation.y=s*k*.567
   })
   message.position.set(0,.032+.069*k,-.016*k)
   message.rotation.x=.561*k;message.scale.setScalar(.001*min(1,2*k))
  }})
 return ui
}


// Fruit punch for the player. Shell, glaze, tiny islands, four straws,
// cherries, citrus wheels and ice are geometry and work from any angle.
export const mixers=['Orange','Pineapple','Cranberry']
const tones=[0xff9238,0xffcd48,0xcd2547]
export function scorpion(parent,x,y,d){
 const root=moveable(parent,new T.Group(),x,y,-d)
 const m=serving('Porcelain scorpion bowl')
 m.wrap(0,0,[[0,.3],[78,.5,0xe4c684],[81,9,0xce9e56],[106,20,0xf7ce76],[119,32,0xf7c559],
  [133,67,0xffde89],[133,69,0xb12419],[138,83,0xefc078],[137,88,0xc68139],[132,87,0xf8c566],[122,54,0xfde9bc],[101,23,0xffe8b3],[0,13,0xfddca9]],56)
 m.wrap(0,0,[[28,15],[19,92,0xda6835],[21,97,0x8e291b],[18,101,0xcc5734],[12,100,0xa02e20],[11,85,0x722621],[0,84,0x652320]],15,(p,k,a)=>{
  p[1]+=k<5?sin(a*5.77)*3.93:0
  return p
 })
 const fruits=[]
 for(let j=0;j<12;j++){
  const a=j*PI/6,f=m.B.frame(115*sin(a),115*cos(a),cos(a),-sin(a))
  for(let k=0;k<4;k++){
   const q=a+k*PI/24
   m.oval(129*sin(q),59,129*cos(q),3.517,3.773,3.59,0xa82218,6,4)
  }
  for(let i=0;i<3;i++)f.beam([-13+i*12,24,-1.73],[i*12,48,11],1.738,i===1?blue:0x449458)
 }
 for(let i=0;i<4;i++){
  const a=i*PI*.5+.574
  m.f.beam([47*sin(a),15,47*cos(a)],[193*sin(a),238,193*cos(a)],3.161,[0xf8f4e5,0xc32d34,0xeee5ae,0x78ba49][i],11)
  m.f.beam([193*sin(a),238,193*cos(a)],[194*sin(a),239,194*cos(a)],2.339,0x391e1d,9)
 }
 root.add(m.finish())
 const liquid=tones.map((tone,j)=>{
  const s=serving(mixers[j])
  s.wrap(0,0,[[18,0],[118,0,tone],[119,1.5,tone],[19,1.5,tone]],47)
  for(let i=0;i<191;i++){
   const r=32+s.rand()*81.71
   s.oval(r*sin(i*2.123),1.773,r*cos(i*2.123),1.72,.539,1.69,i%2?0xffeda1:tone,5,3)
  }
  for(let i=0;i<28;i++){
   const a=i*2.379,r=s.rand()*63+35
   const f=s.B.frame(sin(a)*r,r*cos(a),cos(i*3.1),sin(i*3.1))
   f.block(0,-8,0,17.6,11+s.rand()*6,18,i%2?0xf8e6be:0xffd595)
  }
  return moveable(root,s.finish(),0,.02,0)
 })
 for(let i=0;i<8;i++){
  const fruit=serving('Garnish'),{f,oval}=fruit
  if(i%2===0){
   oval(0,3,0,12,12,11,0xce1420,14,9)
   oval(5,12,0,3,1,.738,0xff9981,7,4)
   f.beam([0,10,0],[14,36,0],.91,0x4d5e32,6)
   f.beam([14,36,0],[23,42,0],.79,mint,6)
  }else {
   fruit.wrap(0,0,[[31,-5],[32,5,i%4===1?0xfc7114:0x698b21],[27,6,white],[0,6.4,i%4===1?0xffb231:0xbbd346]],23)
   for(let j=0;j<8;j++)f.beam([0,6.5,0],[27*sin(j*.785),6.376,27*cos(j*.785)],.774,0xf5eaa1,5)
  }
  const a=i*.785
  const p=moveable(root,fruit.finish(),sin(a)*.083,.062,.083*cos(a),a)
  p.rotation.x=.293*i%1-.42
  fruits.push(p)
 }
 function update(j,n,t=0){
  for(let i=0;i<liquid.length;i++){
   const o=liquid[i];o.visible=i===j&&n>.001
   if(o.visible){
    o.position.y=.02+.075*n
    const s=(.881+.209*min(1,n*1.352))*.001
    o.scale.set(s,.001,s)
    o.rotation.z=.017*sin(t*3.1);o.rotation.x=.013*cos(t*3.189)
   }
  }
  for(const [i,o]of fruits.entries()){
   o.visible=n>.001
   o.position.y=.032+.074*n+sin(t*3.4+i*.985)*.004
   o.rotation.x=i%2?.181*sin(t*1.98+i*3.141):.34
  }
 }
 update(0,0)
 return {root,update}
}


export function punch(v,shift){
 const [x,Y,d]=shift?[1.457,1.074,11.224]:[.831,.754,7.328]
 const {root,update}=scorpion(v.group,x,Y,d)
 let round=0,mistakes=0,flavor=0,amount=shift?0:.705,t=0,phase='ready',goal,hold=0,running=false,next=0
 const jet=new T.Mesh(new T.CylinderGeometry(.006,.004,.628,8),new T.MeshBasicMaterial({color:tones[0]}))
 jet.position.set(.074,.389,-.013);jet.visible=false;root.add(jet)
 const pose=focus(v,[x,Y+.412,d-.581],[x,Y+.087,d],46)
 const orders=[0,1,2].map((a,i)=>[(floor(Math.random()*3)+a)%3,[61,74,82][i],[12,9,6][i]])
 function say(text,desc){
  ui.setTitle(text,desc,shift?'Punch station  /  '+(round+1)+' of 3':'Upstairs lounge')
 }
 function newOrder(){
  phase='wait';amount=0;goal=orders[round]
  say('Table '+(4+round*2),'Pour '+mixers[goal[0]].toLowerCase()+' to '+(goal[1]-goal[2])+'–'+(goal[1]+goal[2])+'%. Press Space to stop.')
  ui.setButtons(mixers.map((name,i)=>[name,()=>start(i)]))
 }
 function start(i){
  if(phase!=='wait')return
  flavor=i;jet.material.color.setHex(tones[i])
  phase='fill';next=-1;jet.visible=true;running=true
  ui.setButtons([['Stop pour   ·   Space',stop]])
  v.sound.rush(1611,.648,.434,.17)
 }
 function stop(){
  if(phase!=='fill')return
  phase='pause';jet.visible=false
  const percent=Math.round(amount*100)
  const correct=flavor===goal[0]&&abs(percent-goal[1])<=goal[2]
  if(!correct){
   v.say('kong_bad');v.sound.tone(184,.098,.137)
   say(flavor!==goal[0]?'Wrong flavor':percent<goal[1]?'Top it up':'Too much',mixers[goal[0]]+'   ·   Aim for '+goal[1]+'%')
   mistakes++
   ui.setButtons([['Try again',newOrder]])
  }else if(round===2){
   v.complete();v.sound.bell();v.say('kong_good',true)
   say('All three tables served',mistakes===0?'Perfect service':mistakes+' pour'+(mistakes===1?'':'s')+' remade')
   ui.setButtons([['New round',()=>v.play(v.plan.menu.find(s=>s.id==='bar'))],['Have a bowl',()=>v.walk('bowl')],['Done',v.done]])
  }else{
   v.sound.bell();round++;hold=.676
   ui.setTitle('Sent out   ·   '+percent+'%',mixers[flavor],'Table '+(2+round*2))
   ui.setButtons([])
  }
 }
 function sip(){
  if(hold)return
  v.sound.rush(1152,.978,.293,.316)
  hold=1.137
 }
 function step(dt){
  t+=dt
  if(phase==='fill'){
   amount=min(1,amount+dt*(.342+.095*round))
   const n=Math.round(amount*100)
   if(n!==next){
    next=n
    const ok=abs(n-goal[1])<=goal[2]
    say(mixers[flavor]+'   ·   '+n+'%',(ok?'Stop now!   ·   ':'')+'Target '+mixers[goal[0]].toLowerCase()+' at '+(goal[1]-goal[2])+'–'+(goal[1]+goal[2])+'%')
    if(n===goal[1]-goal[2])v.sound.tone(736,.042,.119)
   }
   if(amount>=1)stop()
  }
  if(hold){
   hold=max(0,hold-dt)
   if(!shift){
    amount=max(0,amount-.229*dt)
    if(!hold){
     v.complete();round++
     if(round===3){
      say('One bowl, four straws','Time to pick a song.')
      ui.setButtons([['Karaoke',()=>v.walk('karaoke')],['Mix punch',()=>v.walk('bar')],['Stand up',v.done]])
     }else say('House fruit punch',round===1?'Pass it around.':'Last sip.')
    }
   }else if(!hold)newOrder()
  }
  update(flavor,amount,t)
 }
 update(flavor,amount)
 const ui=actionBar(v,[],{pose,step,close:()=>discard(root),hotkey:(code,repeat)=>{
  if(shift&&code==='Space'&&running&&phase==='fill'){if(!repeat)stop();return true}
 }})
 v.say(shift?'kong_mix':'kong_bowl',true)
 if(shift){
  say('Three tables','Pick a juice with 1–3. The pour starts immediately. Stop with Space when you reach the target.')
  ui.setButtons([['Start shift',newOrder]])
 }else{
  say('Scorpion bowl','House fruit punch for four   ·   Alcohol free')
  ui.setButtons([['Take a sip',sip],['Mix a round',()=>v.walk('bar')],['Sing',()=>v.walk('karaoke')]])
 }
 return ui
}
