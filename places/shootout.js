import * as T from 'three'
import {ink,rect} from '../panels.js'
import {clamp} from '../roads.js'
import {lens} from './space.js'
import {actionBar} from './actions.js'

const {abs,sin,cos,PI,round,max,min,hypot,atan,floor}=Math
const navy='#111d34',ice='#f3f8fa',gold='#ffbe31',blue='#2359aa',red='#d52a3a'
const L=410,R=870,Y=178,H=475
function ellipse(c,x,y,w,h,color,edge=null,line=3){
 c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI)
 c.fillStyle=color;c.fill()
 if(edge){c.lineWidth=line;c.strokeStyle=edge;c.stroke()}
}
function line(c,color,w,...ps){
 c.strokeStyle=color;c.lineWidth=w
 c.beginPath()
 for(const p of ps)c.lineTo(...p)
 c.stroke()
}
function rink(){
 const page=document.createElement('canvas')
 page.width=1280;page.height=720
 const c=page.getContext('2d')
 rect(c,0,0,1280,720,'#13263b')
 for(let i=0;i<7;i++){
  for(let j=-1;j<=39;j++){
   const x=33*j+12*(i%2)+sin(i*4.634+j*137.905)*5,y=i*28+13
   const u=(i*39+j+11)*37
   const col=[gold,'#263548','#121620','#272325','#c89841','#49555d','#c3872c','#2f3c4f','#1f1b1a',ice][u%10]
   ellipse(c,x,y,14,15,col)
   rect(c,x-13,y-1,26,4,u%4===1?gold:'#0002')
   ellipse(c,x,y-15,8,10,['#be7246','#925647','#e0a56f','#b8805f','#dfb991'][u%5])
   ellipse(c,x,y-20,8,6,col)
  }
 }
 rect(c,0,61,1280,154,'#a4cad73c')
 for(let j=-1;j<=11;j++){
  const x=79+j*128
  rect(c,x,49,5,162,'#5f7088d4')
  line(c,'#d1e2f439',13,[x+50,52],[x+12,172])
 }
 rect(c,0,198,1280,106,'#e0e9ed')
 rect(c,0,198,1280,12,'#ad2533')
 rect(c,0,287,1280,12,'#de991a')
 for(let i=0;i<6;i++)rect(c,i*256,211,3,77,'#748393')
 for(const x of [202,1078]){
  ink(c,'T H E    H A R P',x,241,38,298,navy,'900 40px Impact, Arial')
  ink(c,'85   /   CAUSEWAY ST',x,272,19,259,'#516281','800')
 }
 rect(c,0,299,1280,421,ice)
 ellipse(c,640,480,448,104,'#91c6e5','#c55862',6)
 rect(c,0,300,1280,174,'#e0ecf4')
 rect(c,0,470,1280,10,'#d8444d')
 for(let i=0;i<2800;i++){
  const x=i*39.973%1338,y=299+(i*10.831)%421,a=sin(i*94.67)*1.57
  line(c,i%2?'#728a9d40':'#ffffffc4',1,[x,y],[x+51*sin(a),y+11*cos(a)])
 }
 for(const s of [-1,1]){
  const a=640+s*204
  line(c,'#ae232c',8,[640+s*230,477],[a,386],[a,217],[640+s*230,175])
 }
 line(c,'#a72d36',8,[436,386],[844,386])
 line(c,red,8,[436,217],[844,217])
 line(c,'#c84043',7,[640,217],[640,386])
 rect(c,L,Y,R-L,H-Y,'#5b708c28')
 c.save()
 c.beginPath();c.rect(L,Y,R-L,H-Y);c.clip()
 for(let i=-31;i<=45;i++)for(let j of [-1,1]){
  const x=i*15+410
  line(c,'#8396a7bc',1.34,[x,178],[x+j*302,480])
  line(c,'#fff',1.44,[x+2,178],[x+2+j*302,480])
 }
 c.restore()
 c.lineJoin='round'
 for(const [w,col,dx]of [[15,'#902134',2],[12,red,0],[3,'#ff8594',-3]]){
  line(c,col,w,[L+dx,H],[L+dx,Y+dx],[R+dx,Y+dx],[R+dx,H])
 }
 return page
}
// Pixel coordinates match the masks below. Lean, stride and glove all
// inform the puck test in the same frame as the rendered butterfly.
export function netminder(t,side=1){
 const k=t*2.33
 const lean=sin(k)*side
 const down=clamp((abs(lean)-.51)*2.33,0,1)
 const x=640+side*(123*sin(k-.31)+16*sin(.59*k))
 const y=309+down*42+8*cos(3.2*k)
 const glove=x+137+lean*21,gy=y-37-33*sin(k*1.91)
 return {x,y,lean,down,glove,gy}
}
export function puckResult(x,y,d){
 if((min(abs(x-L),abs(x-R))<15&&y>Y-12&&y<H+8)||(abs(y-Y)<15&&x>L-12&&x<R+12))return 'POST'
 if(x<L||x>R||y<Y||y>H)return 'WIDE'
 const u=x-d.x
 if(hypot((x-d.glove)/44,(y-d.gy)/51)<1)return 'GLOVE'
 if(hypot((u-d.lean*18)/53,(y-d.y+93)/53)<1)return 'MASK'
 if(abs(u)<85&&y>d.y-62&&y<d.y+115||abs(u+107)<38&&y>d.y-47&&y<d.y+75)return 'SAVE'
 if(y>=d.y+35&&abs(u)<117+d.down*44||y>445&&abs(u)<131)return 'PADS'
 return 'GOAL'
}
function goalie(c,d){
 const {x,y,lean,down,glove,gy}=d
 const pale='#adc7dc'
 c.save()
 c.translate(x,y)
 c.lineJoin=c.lineCap='round'
 const h=476-y
 ellipse(c,0,h,158,16,'#26425e4c')
 for(let s of [-1,1]){
  line(c,navy,57,[s*40,27],[s*61,74],[s*91,h])
  line(c,'#142238',16,[s*61,h],[s*(121+down*34),h])
  c.save();c.translate(54*s,58);c.rotate(-s*(.35+.97*down))
  rect(c,-32,-21,64,119,navy,12)
  rect(c,-29,-17,58,110,ice,9)
  for(let j=0;j<4;j++)rect(c,-19,38-11*j,38,9,'#d3dfe5',3)
  line(c,blue,10,[-19,58],[0,72],[21,58])
  line(c,red,5,[-18,68],[0,82],[21,69])
  c.restore()
 }
 // Curved composite stick and laced blocker.
 line(c,navy,8,[-156,-75],[-57,h+2],[6,h+3])
 line(c,'#f1ebce',15,[-97,58],[-57,h-1],[6,h-2])
 for(let i=-36;i<7;i+=7)rect(c,i,h-9,4,15,navy)
 const arm=[glove-x,gy-y]
 for(let s of [-1,1]){
  const a=[s*58,-39],b=[s*94,-3],hand=s===1?arm:[-119,17]
  line(c,navy,58,a,b,hand);line(c,blue,52,a,b,hand)
  line(c,ice,11,[s*76,-35],[s*53,-15])
 }
 rect(c,-151,-18,61,80,navy,7)
 rect(c,-148,-15,55,72,ice,5);rect(c,-142,3,44,36,blue)
 ellipse(c,...arm,42,46,ice,navy)
 ellipse(c,...arm,32,37,pale,blue)
 ellipse(c,...arm,18,23,navy)
 for(let i=0;i<4;i++)line(c,'#cfd9e0',2,[arm[0]-13+8*i,arm[1]-22],[arm[0]+14,arm[1]+9])
 rect(c,-77,-55,154,119,navy,18)
 rect(c,-74,-53,148,111,blue,17)
 rect(c,-74,18,148,31,ice);rect(c,-74,22,148,22,red)
 ellipse(c,0,1,51,33,ice)
 ellipse(c,0,1,47,28,red)
 ink(c,'MTL',0,3,26,75,ice,'900')
 c.translate(lean*18,-90)
 ellipse(c,0,0,45,50,navy)
 ellipse(c,-1,-1,41,47,ice)
 ellipse(c,0,-19,34,22,blue)
 rect(c,-33,-13,66,39,navy,12)
 ellipse(c,0,0,30,10,'#c78d68')
 for(let s of [-1,1])ellipse(c,s*13+lean*6,-2,5,3,navy)
 for(let j=-2;j<3;j++)line(c,pale,3,[j*12,-10],[j*10,24])
 for(let i=0;i<3;i++)line(c,pale,3,[-32,i*10+2],[32,i*10+2])
 rect(c,-15,28,30,13,red,5)
 c.restore()
}


function score(c,home,away,phase,index,rounds,ended){
 rect(c,0,0,1280,72,navy)
 for(const [i,s]of [home,away].entries()){
  const x=196+330*i,active=!ended&&(phase==='reply'?i===1:i===0)
  rect(c,x,9,172,54,i?red:gold,6)
  ink(c,i?'MTL':'BOS',x+54,36,31,89,i?ice:navy,'900')
  rect(c,x+109,11,60,50,i?'#9c1629':'#d38c00',6)
  ink(c,''+s,x+139,37,40,50,ice,'900')
  for(let j=0;j<3;j++){
   const a=rounds[j+max(0,index-2)]?.[i]
   ellipse(c,x+200+j*37,36,11,11,a===undefined?'#324669':a?'#36deaa':'#533443',a===false?'#ff8672':active&&a===undefined&&j===min(2,index)?ice:null)
   if(a===false)for(let k of [-1,1])line(c,'#ffa496',3,[x+194+j*37,36-k*5],[x+206+j*37,36+k*5])
  }
 }
 ink(c,ended?'FINAL':index>2?'SUDDEN DEATH':'ROUND   '+(index+1)+'   /   3',945,37,24,196,gold,'900')
}
function puck(c,x,y,s){
 ellipse(c,x,y+6*s,17*s,11*s,'#172237')
 ellipse(c,x,y,17*s,10*s,'#050c19','#536577',1)
}
export function shootout(v,frames){
 const back=rink(),page=document.createElement('canvas')
 page.width=1280;page.height=720
 const c=page.getContext('2d')
 const map=new T.CanvasTexture(page)
 map.generateMipmaps=false;map.minFilter=T.LinearFilter;map.colorSpace=T.SRGBColorSpace
 const material=new T.MeshBasicMaterial({map,toneMapped:false})
 const [a,b,r]=frames
 const width=b[0]-a[0],X=(a[0]+b[0])/2,Z=-a[2],C=(a[1]+r[1])/2
 const screen=new T.Mesh(new T.PlaneGeometry(width,r[1]-a[1]),material)
 screen.position.set(X,C,-Z+.011);screen.visible=false
 v.group.add(screen)
 return function open(){
  screen.visible=true
  v.say('harp_next',true)
  const s=v.sound
  const keys=new Set()
  const target={x:640,y:313}
  let state='aim',time=0,clock=0,charge=0,held=false,index=0
  let home=0,away=0,rounds=[],flash='',shot='',tx,ty,d=netminder(0),turn=0,speed=0,side=1,scale=1
  const spot=document.createElement('div')
  const ui=actionBar(v,[],{pose,step,hotkey,close(){screen.visible=false;keys.clear()}})
  v.ui.layer.className='onIce'
  spot.className='crease';v.ui.layer.append(spot)
  function point(e){
   if(state!=='aim')return
   const q=spot.getBoundingClientRect()
   target.x=clamp(640+(e.clientX-q.left-q.width*.5)*scale,357,923)
   target.y=clamp(360+(e.clientY-q.top-q.height*.5)*scale,114,491)
  }
  spot.onpointermove=point
  spot.onpointerdown=e=>{
   spot.setPointerCapture(e.pointerId);point(e);start()
  }
  spot.onpointerup=e=>{point(e);send()}
  spot.onpointercancel=reset
  function reset(){keys.clear();held=false;charge=0}
  function start(){
   if(state==='end'&&time>.6){
    reset();home=away=index=0;rounds=[];side=1;turn=0
    prep()
   }else if(state==='aim'&&!held){held=true;charge=0}
  }
  function pose(cam){
   const gap=3.48,size=max(1.174,2.012/cam.aspect)
   const h=size*width*9/16
   lens(cam,v.plan,[X,C,Z-gap-.011],[X,C,Z],360/PI*atan(h/(2*gap)))
   scale=720*size/(spot.clientHeight||720)
  }
  function send(){
   if(!held||state!=='aim')return
   held=false
   speed=round(46+49*power())
   const wobble=charge>.95?min(1,(charge-.95)*1.81)*35:0
   tx=target.x+wobble*cos(clock*14)
   ty=target.y+wobble*sin(clock*16)
   state='flight';time=0;charge=0
   s.rush(1319,.81,.112,.133)
   s.tone(321,.167,.147,0,92)
  }
  function hotkey(code,repeat){
   if(repeat)return true
   keys.add(code)
   if(code==='Space'||code==='Enter')start()
   else if(code==='KeyE')v.done()
   return true
  }
  function release(code){
   keys.delete(code)
   if(code==='Space'||code==='Enter')send()
  }
  function prep(){
   target.x=640;target.y=313
   held=false;flash=shot='';speed=charge=time=0;state='aim'
   side=index%2?-1:1;turn=1.88*index
  }
  function power(){return min(1,charge/.704)}
  function result(){
   shot=puckResult(tx,ty,d)
   const scored=shot==='GOAL'
   if(scored)home++
   rounds.push([scored])
   flash=scored?'GOAL!':shot==='POST'?'OFF THE POST':shot==='WIDE'?'JUST WIDE':shot==='SAVE'?'CHEST SAVE':shot==='PADS'?'PAD SAVE':shot+' SAVE'
   if(scored){
    s.rush(789,.583,.267,2.73)
    for(const f of [116.54,174.61,233.08])s.tone(f,.087,.961,0,f*.965,'sawtooth',0,.059)
   }else if(shot==='POST'){
    s.tone(1949,.109,.93);s.tone(3170,.081,.65,0,3031)
   }else s.rush(361,1.17,.164,.358)
   const label=scored?(ty<254?'roof':'goal'):shot==='POST'?'post':shot==='GLOVE'?'glove':'tip'
   v.say('harp_'+label,true)
   state='score';time=0
  }
  function reply(){
   time=0
   const goal=Math.random()<.524
   if(goal)away++
   rounds[index].push(goal)
   state='reply';flash=goal?'MONTRÉAL SCORES':'BOSTON SAVES'
   s.tone(goal?207:503,.074,.463,0,goal?144:664)
  }
  function next(){
   if(max(0,2-index)<abs(home-away)){
    const win=home>away
    state='end';time=0
    flash=win?'BOSTON WINS':'MONTRÉAL WINS'
    v.say(win?'harp_win':'harp_lose',true)
    if(win){s.bell();v.complete()}
   }else{
    index++
    if(index===3)v.say('harp_tie',true)
    prep()
   }
  }
  function step(dt){
   time+=dt;clock+=dt
   if(state==='aim'){
    if(held)charge+=dt
    const on=(a,b)=>keys.has(a)||keys.has(b)?1:0
    const u=on('ArrowRight','KeyD')-on('ArrowLeft','KeyA'),w=on('ArrowDown','KeyS')-on('ArrowUp','KeyW')
    const v=(keys.has('ShiftLeft')||keys.has('ShiftRight')?143:419)*dt/max(1,hypot(u,w))
    target.x=clamp(target.x+u*v,357,923);target.y=clamp(target.y+w*v,114,491)
    turn+=dt*(1+.065*min(index,5));d=netminder(turn,side)
   }else if(state==='flight'){
    const span=17/speed
    turn+=dt*(1+.065*min(index,5));d=netminder(turn,side)
    if(time>=span)result()
   }else if(state==='score'&&time>2.315)reply()
   else if(state==='reply'&&time>1.574)next()
   draw();map.needsUpdate=true
  }
  function draw(){
   const aim=state==='aim',flying=state==='flight'
   c.drawImage(back,0,0)
   goalie(c,d)
   score(c,home,away,state,index,rounds,state==='end')
   if(aim){
    const x=target.x,y=target.y,col=charge>.95?red:power()>.59?'#02cca6':gold
    ellipse(c,x,y,24,24,'#04111b61',navy,6)
    ellipse(c,x,y,24,24,'transparent',col,4)
    for(let i=0;i<4;i++){
     const a=PI*.5*i
     line(c,navy,7,[x+10*cos(a),y+10*sin(a)],[x+33*cos(a),y+33*sin(a)])
     line(c,ice,3,[x+10*cos(a),y+10*sin(a)],[x+33*cos(a),y+33*sin(a)])
    }
    ellipse(c,x,y,4,4,col)
    const dy=power()*46
    line(c,navy,25,[637,571+dy],[789+dy,560+dy],[1081,702+dy])
    line(c,'#48596d',4,[643,568+dy],[790+dy,556+dy],[1081,697+dy])
    for(let i=0;i<10;i++)rect(c,645+10*i,559+dy-.69*i,6,24,'#cddce4')
    puck(c,679,542,1.327)
    rect(c,886,527,324,48,navy,12)
    rect(c,904,546,183,11,'#4e647a',4)
    rect(c,1012,541,75,20,'#255c58',6)
    rect(c,904,546,183*power(),11,col,4)
    ink(c,charge>.95?'UNSTEADY':!held?'POWER':power()>.59?'RELEASE':'HOLD',1146,552,19,104,col,'900')
   }else if(flying){
    const u=min(1,time*speed/17)
    const x=679+(tx-679)*u,y=542+(ty-542)*u-23*sin(PI*u)
    line(c,'#445f7d80',9,[x-(tx-679)*.16,y-(ty-542)*.16],[x,y])
    puck(c,x,y,1.327-.716*u)
   }else{
    if(state==='score')puck(c,tx,ty,.678)
    rect(c,331,248,618,101,state==='reply'?'#193963f5':navy,18)
    ink(c,flash,640,301,54,573,state==='end'||shot==='GOAL'&&state==='score'?gold:ice,'900')
   }
   rect(c,0,659,1280,61,navy)
   const label=aim?'ARROWS or MOUSE   •   Aim      /      HOLD SPACE or CLICK   •   Charge      /      RELEASE   •   Shoot':
    state==='end'?'SPACE   •   Play again      /      E   •   Step away':state==='reply'?'The visitors take their shot':speed+' MPH     /     BOSTON'
   ink(c,label,640,689,23,1214,ice,'700')
  }
  draw()
  return {...ui,release,reset,get state(){return state},get target(){return {...target}},get rounds(){return rounds}}
 }
}
