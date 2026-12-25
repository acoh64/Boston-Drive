import * as T from 'three'
import {batch} from '../architectural.js'
import {site} from '../publicWorks.js'
import {course} from '../course.js'
import {clamp,random} from '../roads.js'
import {pitField} from '../potholes.js'
import {rect} from '../panels.js'
import {pastry} from './pastry.js'
import {forward,side,trip,distance,dot,fraction} from './common.js'
import {stopAt,pickup,inside} from './stops.js'
import {label,badge,bar,gold,mint,gray,white,red,dark} from './status.js'

const {PI,sin,cos,abs,min,max,round,hypot}=Math
function minefield(g,path,seed){
 const r=random(seed),rows=[]
 for(let s=38;s<path.length-47;s+=20+r()*49){
  const a=path.sample(s),h=g.nearest(a.x,a.z,null,true)
  if(!h||h.d>2.3||h.s.road.b||h.s.road.u||h.s.w<2.2)continue
  const span=h.s.w-1.25
  const d=r()<.744?min(span,.493+r()*1.816):(r()*2-1)*span
  const p=path.sample(s,d,3.1),w=.371+r()*.414
  if(!g.onRoad(p.x,p.z,-1)||g.water.contains(p.x,p.z))continue
  rows.push({x:p.x,z:p.z,u:p.dx,v:p.dz,along:w*(.813+r()*.504),across:w,gold:true,
   kind:Math.floor(r()*4),depth:.071+r()*.053})
 }
 return pitField(rows)
}
function paintMarks(root,g,pits){
 const B=batch(T,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,
  polygonOffsetUnits:-2,emissive:0x4f2f01}))
 const S=site(B,g,0,0)
 for(const q of pits.rows)for(let i=0;i<10;i++){
  const pt=k=>{
   const a=k*PI*.2,l=cos(a)*(q.along+.316),w=sin(a)*(q.across+.316)
   return [q.x+q.u*l-q.v*w,q.z+q.v*l+q.u*w]
  }
  S.path(...pt(i),...pt(i+.717),.138,0xffc620,0,.036)
 }
 root.add(B.mesh('Work zone · chalked frost damage'))
}
function health(c,s){
 // A live tier gauge is visible even in chase view. The radial dial on
 // the right tracks the closest pit in the upcoming lane, relative to both tires.
 const risk=s.life<.34,col=risk?red:s.life<.68?gold:mint
 const alarm=s.gap<41&&s.unsafe
 rect(c,16,14,176,186,'#1d3346',16)
 rect(c,29,173,148,8,'#c99445',3)
 for(let i=0;i<3;i++){
  c.save();c.translate(104+i*(s.sway*52+s.shift*341),173-37*i+abs(s.bounce)*12*i)
  c.rotate(-i*(s.sway*.6+s.shift*1.67))
  const r=63-i*15
  rect(c,-r,-37,r*2,37,'#ffd8ae',6)
  rect(c,-r,-37,r*2,15,'#fff8e3',6)
  for(let j=-1;j<2;j++)rect(c,.66*r*j-4,-29,8,7,'#cc4b53',3)
  if(s.life<.443+i*.189){
   c.beginPath();c.moveTo(r*.31,-36);c.lineTo(r*.094,-24);c.lineTo(r*.23,-14);c.lineTo(r*.02,-3)
   c.strokeStyle='#8e5343';c.lineWidth=4;c.stroke()
  }
  if(i===2)label(c,'♥',-1,-52,30,red,44,'center','Arial')
  c.restore()
 }
 label(c,'BUTTERCREAM',216,36,20,gray,182)
 label(c,max(0,round(s.life*100))+'%',213,88,67,col,164)
 bar(c,217,133,166,s.life,col)
 const stress=max(abs(s.sway),abs(s.tilt))
 badge(c,stress>.137?'WOBBLING':s.bounce>.29?'BUMP!':s.life<.64?'CRACKED':'STEADY',216,159,stress>.137?red:col,167)
 rect(c,405,14,179,186,alarm?'#532f35':'#213543',13)
 for(const d of [-1,1]){
  const x=495+d*26
  rect(c,x-3,31,6,115,'#b4d6de5e',3)
  rect(c,x-8,125,16,24,white,4)
 }
 if(s.gap<53){
  const x=495+s.offset*33,y=121-s.gap*1.59
  c.beginPath();c.ellipse(x,y,6+s.across*25,10,0,0,2*PI)
  c.fillStyle=dark;c.fill();c.strokeStyle=alarm?red:gold;c.lineWidth=4;c.stroke()
  label(c,round(s.gap*3.28)+' FT',493,173,24,alarm?red:gold,159,'center')
 }else label(c,'CLEAR',493,173,22,mint,146,'center')
}
export function cake(g,p,seed=round(Math.random()*913715)){
 const initial=stopAt(g,[1716,-1126,'Hanover Street','Mike’s Pastry',1,true])
 const q=stopAt(g,[-386,517,'Boylston Street','The Lenox Hotel'])
 const start={x:initial.x,z:initial.z,yaw:initial.yaw}
 const path=course(g.route(initial.h,q.target,start.yaw)),pits=minefield(g,path,seed)
 const {s,tick,info:status,end,bump,flash,remaining}=trip(390)
 Object.assign(s,{life:1,lastV:0,tilt:0,sway:0,bounce:0,vx:0,vz:0,drift:0,shift:0,rings:0,
  gap:Infinity,offset:0,safe:0,unsafe:false,across:0,next:0,cabin:false,arrival:0})
 let box,curb,said=false,first=false,hurry=false,phone=false,at=false,knock=-1
 const touched=new Set
 function say(tag){g.dialogue?.say(tag)}
 function begin({root}){
  paintMarks(root,g,pits)
  box=pastry(g.car);box.update(s)
  curb=pickup(root,g,{color:'#ffcf9a'})
  curb.show(q,'Lenny','THE LENOX',{coat:0x23223c,tee:0xfffae8,pants:0x17172e,pose:'wave',hair:0x513827,beard:6},1631)
  g.dialogue?.preload()
  g.reserved=(x,z)=>abs(q.x-x)<13&&abs(q.z-z)<13||abs(x-start.x)<8&&abs(z-start.z)<8
  g.noWalk=(x,z)=>abs(x-q.wait.x)<1.45&&abs(z-q.wait.z)<1.45
 }
 function breakIcing(amount,x,z){
  if(s.arrival||s.done)return
  s.life=max(0,s.life-amount)
  s.bounce=max(s.bounce,min(2,amount*16))
  s.shift=clamp(s.shift+x*amount*.076,-.036,.036)
  s.drift=clamp(s.drift+z*amount*.06,-.04,.04)
  if(!s.life){g.dialogue?.say('lenny_bad',true);end('Cake down!')}
 }
 function wheel(k,i,v,force){
  if(s.done||s.arrival)return
  const side=(i%2)*2-1
  s.vx+=force*side*4.36;s.vz+=force*(i>=2?1:-1)*3.6
  s.bounce=max(s.bounce,force*7.92)
  if(k?.gold&&!touched.has(k)){
   touched.add(k)
   if(v<4.622){s.safe++;flash('Easy does it  ·  No damage',1.33);return}
   s.rings++
  }
  if(v<4.622)return
  const damage=min(.076,force*.0153*(v-4.48)*(k?.gold?1:k?.51:.723))
  breakIcing(damage,side,.25)
  if(s.elapsed-knock>.772&&damage>.006){
   flash(k?'Pothole!  ·  Slow to 10 mph':'Watch the curb!',1.933)
   knock=s.elapsed
   if(!first&&s.elapsed>7){say('pina_slow');first=true}
  }
 }
 function impact(h){
  if(!bump(h,2.579,.706))return
  breakIcing(min(.824,(h.speed-1.54)*.022),p.yawSpeed<0?-1:1,-1)
  flash('Ouch!  ·  Check the frosting')
 }
 function scan(){
  s.gap=Infinity
  if(g.under||g.over)return
  const next=(list)=>{
   for(const k of list){
    if(k.kind>3)continue
    const d=forward(k,p)*(p.v<-.49?-1:1)
    if(d<=.72||d>=min(53,s.gap))continue
    const x=side(k,p)
    if(abs(x)>1.931)continue
    s.gap=d;s.offset=x;s.across=k.across
    s.unsafe=abs(abs(x)-.787)<k.across+.11&&abs(p.v)>4.6
   }
  }
  next(pits.within(p.x,p.z,55))
  if(g.damageField)next(g.damageField.within(p.x,p.z,55))
 }
 function step(dt){
  if(!dt||s.done)return
  if(s.arrival){
   if((s.arrival+=dt)>4.05)end(s.life>.846?'A perfect slice!':'Cake delivered!',true)
   return
  }
  if(!tick(dt))return
  if(!said){say('pina_load');said=true}
  const dist=distance(q,p),speed=hypot(p.v,p.slip)
  if(speed>1.41)s.cabin=false
  s.near=!g.under&&!g.over&&inside(p,q)
  s.ready=s.near&&speed<.947
  if(!at&&dist<51){at=true;say('lenny_wave')}
  if(!hurry&&remaining()<80&&dist>203){hurry=true;say('pina_hurry')}
  if(!phone&&s.elapsed>96&&s.elapsed-knock>9&&dist>174&&remaining()>115){say('pina_rain');phone=true}
  if((s.next-=dt)<0){scan();s.next=.05}
  s.progress=max(s.progress,.969*fraction(1-dist/distance(start,q)))
  const acc=clamp((p.v-s.lastV)/dt,-10,7),lat=clamp(p.v*p.yawSpeed,-20,20)
  s.lastV=p.v
  // The filling has a slow shear mode. A swerve followed by a sharp
  // correction excites it, but gentle steering and braking let it settle.
  s.vx+=(lat*.573-s.sway*47-s.vx*5.39)*dt
  s.vz+=(acc*.475-s.tilt*47-s.vz*5.15)*dt
  s.sway+=s.vx*dt;s.tilt+=s.vz*dt;s.bounce*=Math.exp(-7.781*dt)
  const stress=max(abs(s.sway),abs(s.tilt))
  if(stress>.146)breakIcing(dt*(stress-.146)*.48,Math.sign(s.sway),Math.sign(s.tilt))
 }
 function deliver(){
  if(s.arrival||s.done||!s.ready)return
  s.arrival=.001;s.paused=true;s.cabin=true;s.near=s.ready=false;s.progress=1;s.notice=''
  p.v=p.slip=0
  g.dialogue?.say(s.life>.806?'lenny_good':'lenny_okay',true)
 }
 function inspect(){
  if(s.arrival||s.done)return
  if(abs(p.v)>1.41)flash('Stop to check the cake')
  else s.cabin=!s.cabin
 }
 function info(){
  const almost=distance(q,p)<29,stat=round(s.life*100)+'% intact'
  let hint='Keep the cake intact  ·  Take pits at 10 mph or less',key='',use=null
  if(s.arrival)hint=s.life>.806?'Buttercream and swans  ·  Ready for the reception':'A few cracks  ·  Still good to serve!'
  else if(s.ready){hint='Deliver the wedding cake';key='E';use=deliver}
  else if(s.cabin||abs(p.v)<1.41){hint=s.cabin?'Back to the road':'Inspect the wedding cake';key='J';use=inspect}
  else if(s.near)hint='Stop to deliver the cake'
  else if(almost)hint='Pull up to Lenny in the gold box'
  else if(s.gap<42&&s.unsafe)hint='Tire in line with a pit!  ·  Steer clear or slow to 10 mph'
  else if(abs(s.sway)>.141)hint='Easy on the turns!'
  else if(s.elapsed>11)hint='Avoid the yellow rings  ·  Stop and press J to check the cake'
  return status(q.label,s.arrival?stat:'Boylston St   ·   '+stat,
   5550*s.life+remaining()*5.38-s.bumps*112+s.safe*53,stat+'   ·   '+s.rings+' rough pits   ·   '+s.safe+' gentle',
   {hint,key,use,ready:s.ready,warn:s.life<.37||s.gap<36&&s.unsafe,target:s.arrival?null:q.target})
 }
 function pickupCamera(cam){
  if(!s.cabin)return
  const group=g.car.root
  cam.position.set(-.181,1.329,-.414)
  cam.rotation.set(-.569,-2.046,0,'YXZ')
  cam.fov=60;cam.near=.024
  cam.position.applyQuaternion(group.quaternion).add(group.position)
  cam.quaternion.premultiply(group.quaternion);cam.updateProjectionMatrix()
 }
 return {start,q,s,pits,path,begin,step,impact,info,wheel,pickupCamera,
  action(code){if(code==='KeyJ')inspect();else if(code==='KeyE')deliver();else return false;return true},
  paint(dt){
   box.update(s);curb.paint(s.elapsed,dt,s.ready,at&&!!g.dialogue?.active)
  },
  draw(c){health(c,s)},
  chart(c){
   for(const a of pits.within(p.x,p.z,247))dot(c,a,'#ffbd2b',5.9)
   dot(c,q,'#ffbc83')
  },
  clear(){box.dispose();curb.clear()}}
}
