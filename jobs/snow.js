import * as T from 'three'
import {trip,tripDistance,distance,forward,side,dot,fraction} from './common.js'
import {label,badge,bar,white,mint,gold,gray,ice,red,dark} from './status.js'
import {plow,plowModel} from '../snowplow.js'
import {savers,saverNames,windrows} from './savers.js'
import {snowGrid,space,buried} from './snowGrid.js'
import {challengeArt} from '../challengeProps.js'
import {contact,hitStatic} from '../impact.js'
import {angle} from '../sim.js'
import {rect} from '../panels.js'

const {abs,min,max,hypot,sin,cos,PI,round}=Math
const hold=1.14
export function parkAngle(p,q){
 const a=angle(p.yaw-q.yaw)
 return abs(a)>PI/2?angle(a+PI):a
}
export function inBox(p,q,length=space.length,width=space.width,tolerance=9){
 const a=parkAngle(p,q),s=abs(sin(a)),c=abs(cos(a))
 const w=p.halfWidth||.935,h=p.halfLength||2.335
 return abs(a)*180/PI<=tolerance&&abs(side(p,q))+h*s+w*c<=width*.5&&abs(forward(p,q))+h*c+w*s<=length*.5
}
function snowGauge(c,s,p){
 if(!s.found){
  label(c,'CURBSIDE LEADS',25,34,25,white)
  label(c,'L   S T   /   S O U T H I E',573,34,19,ice,255,'right')
  for(const q of s.bays){
   const x=25+q.index*139,w=131,on=q===s.next,tone=q.visible?red:on?gold:gray
   rect(c,x,66,w,118,on?'#ffe27524':'#6f92a429',11)
   label(c,q.short,x+w/2,90,25,tone,119,'center')
   if(q.visible)label(c,'TAKEN',x+w/2,143,25,tone,w-14,'center')
   else{
    label(c,q.west?'K – L':'L – M',x+w/2,126,22,white,w-9,'center')
    label(c,tripDistance(distance(p,q)),x+w/2,160,24,on?gold:ice,w-11,'center')
   }
  }
 }else{
  const q=s.next,deg=abs(parkAngle(p,q))*180/PI
  badge(c,'OPEN',24,22,mint)
  label(c,q.short,144,38,27,white,156)
  label(c,s.near?'HOLD STILL':'ALIGN TO CURB',573,38,23,s.near?mint:gray,253,'right')
  const lateral=side(p,q),along=forward(p,q)
  c.save();c.translate(191,128)
  rect(c,-129,-47,258,95,'#162638',11)
  c.setLineDash([9,6]);c.lineWidth=3;c.strokeStyle=s.near?mint:ice
  c.strokeRect(-103,-38,206,76);c.setLineDash([])
  c.translate(max(-73,min(73,along*26)),max(-32,min(32,lateral*26)))
  c.rotate(-parkAngle(p,q))
  const color=s.near?mint:gold
  rect(c,-60,-24,120,48,color,9)
  rect(c,-35,-19,67,38,'#1e2d40',4)
  rect(c,-18,-16,37,32,color,4)
  c.restore()
  label(c,deg.toFixed(0)+'°',571,95,44,deg<=9?mint:gold,157,'right','Digits')
  label(c,tripDistance(abs(lateral))+' off center',571,143,22,gray,222,'right')
  bar(c,370,170,199,s.hold/hold,mint)
 }
}
function addTrucks(root,g,grid){
 const head=plowModel(),all=[]
 for(let i=0;i<8;i++){
  const lane=grid.lanes[i%2],d=lane.length*(i+.548)/8
  const truck=plow(head,g,root)
  truck.where(lane.sample(d,0,2.36))
  all.push({...truck,lane,d,sign:i%2?1:-1,speed:7.79,age:i*.37,stalled:0})
 }
 return all
}
export function snow(g,p,seed=Math.floor(Math.random()*65536)){
 const grid=snowGrid(g,seed),{bays,cars,savers:items}=grid
 const {s,info:status,remaining,tick,bump,flash,end}=trip(144)
 const bay=bays[grid.answer]
 const area=(x,z)=>x>3071&&x<3452&&z>2113&&z<2514
 let marker,glow,audio
 Object.assign(s,{bays,next:bays.at(-1),found:false,trucks:[],hold:0,clips:0,plow:0,close:1000})
 function begin({root,audio:a}){
  audio=a
  g.reserved=area
  g.noWalk=(x,z)=>area(x,z)&&g.onRoad(x,z,1.27)
  s.trucks=addTrucks(root,g,grid)
  buried(g,root,cars)
  windrows(g,root,grid.banks)
  const make=savers()
  for(const o of items){
   const m=o.mesh=make(o.type)
   m.position.set(o.x,g.height(o.x,o.z)+.033,o.z)
   m.rotation.y=o.yaw+PI*.5
   root.add(m)
  }
  marker=new T.Group()
  glow=challengeArt(marker,g.height).bay(bay,space)
  marker.visible=false;root.add(marker)
 }
 function detect(q){
  if(s.found||q.visible)return
  q.visible=true;s.checkpoint++
  if(q===bay){
   s.found=true
   s.next=q;marker.visible=true
   flash('No saver! Park in the blue bay',3.05)
  }else{
   flash('Saved by a '+q.item+'  ·  Next block',2.68)
   if(s.next===q)choose()
  }
 }
 function choose(){
  if(s.found)return
  for(let j=1;j<=4;j++){
   const q=bays[(s.next.index+4-j)%4]
   if(!q.visible){s.next=q;break}
  }
 }

 function impact(hit){
  if(!bump(hit,1.51,1.42))return
  const plowed=hit.kind==='plow'
  s.penalty+=plowed?13:5
  if(plowed)s.plow++
  flash(plowed?'Plowed!    /    −13 seconds':'Bumper tap    /    −5 seconds',2.31)
 }
 function sweep(dt){
  s.close=Infinity
  for(const t of s.trucks){
   const d=(t.d+dt*t.speed)%t.lane.length
   t.where(t.lane.sample(d,0,2.36))
   const l=distance(p,t.body)
   s.close=min(s.close,l)
   const stuck=l<9&&(contact(p,t.body)||contact(p,t.scoop))
   if(stuck){
    t.where(t.lane.sample(t.d,0,2.36))
    t.stalled+=dt
    const h=hitStatic(p,t.scoop,g,'plow')||hitStatic(p,t.body,g,'plow')
    if(!h&&t.stalled<=dt&&t.speed>3){
     g.onImpact?.({x:t.scoop.x,z:t.scoop.z,kind:'plow',speed:t.speed*.594})
     audio?.horn?.()
    }
    t.speed=0;continue
   }
   if(s.trucks.some(o=>t!==o&&distance(t.body,o.body)<12&&forward(o.body,t.body)>0&&abs(side(o.body,t.body))<3)){
    t.speed=max(0,t.speed-14*dt)
   }else t.speed=min(7.79,t.speed+2.09*dt)
   t.stalled=0;t.d=d
  }
 }
 function step(dt){
  if(!tick(dt))return
  sweep(dt)
  for(const q of bays)if(distance(p,q)<29)detect(q)
  for(const o of cars)if(abs(o.x-p.x)<6&&abs(o.z-p.z)<6)hitStatic(p,o,g,'parked')
  for(const o of items){
   if(o.down){o.age+=dt;continue}
   if(abs(p.x-o.x)>4||abs(p.z-o.z)>4)continue
   const h=contact(p,o)
   if(!h)continue
   o.down=true;o.dx=-h.nx;o.dz=-h.nz
   s.clips++;s.penalty+=12
   flash('Hit a '+saverNames[o.type]+'   /   −12 s',2.53)
   audio?.cue?.('loss')
  }
  s.near=s.found&&inBox(p,bay)
  s.hold=s.near&&hypot(p.v,p.slip||0)<.131&&abs(p.spin||0)<.05?s.hold+dt:0
  s.progress=s.found?.66+.34*fraction(s.hold/hold):s.checkpoint*.14
  if(s.hold>=hold)end(s.clips?'Dug in!':'Good neighbor!',true)
 }
 function paint(){
  glow?.(s.near,s.elapsed)
  for(const t of s.trucks)t.draw(s.elapsed+t.age,t.d,p,t.speed>1)
  for(const o of items)if(o.down&&o.mesh.visible){
   const k=fraction(o.age/.88)
   o.mesh.position.set(o.x+o.dx*k*2.31,g.height(o.x,o.z)+2.7*k*(1-k)+.105,o.z+o.dz*k*2.31)
   o.mesh.rotation.set(1.47*k,o.yaw+PI*.5+2*k,-k*.944)
   o.mesh.visible=k<1
  }
 }
 function info(){
  const q=s.next
  const meters=distance(p,q),deg=abs(parkAngle(p,q))*180/PI
  let hint='Cycle leads  ·  Look for a spot without a saver',warn=false,key='E'
  const near=s.found&&meters<11,ready=s.near
  if(s.found){
   key=''
   if(ready)hint='Hold still  ·  '+max(0,hold-s.hold).toFixed(1)+' s'
   else if(!near)hint='Park in the blue bay by the curb'
   else if(abs(forward(p,q))>3.5&&abs(side(p,q))>1.439&&deg<16){
    const a=side(q,p)>0?'right':'left'
    hint=(forward(q,p)<0?'Reverse':'Pull forward')+'  ·  Steer '+a+' into the bay'
   }else if(deg>9)hint='Countersteer  ·  Straighten to within 9°'
   else if(abs(side(p,q))>.48)hint='Ease '+(side(q,p)>0?'right':'left')+'   /   '+tripDistance(abs(side(p,q)))+' off center'
   else hint='Line up both bumpers inside the blue box'
  }
  if(s.close<18&&!ready){warn=true;hint='Plow approaching  ·  Give the blade room';key=''}
  const score=860+remaining()*13+(s.clips?0:240)-s.bumps*45-s.clips*111
  const detail=(q.west?'K – L':'L – M')+'  /  '+tripDistance(meters)
  return status((s.found?'Park on ':'Check ')+q.short,detail,score,
   s.checkpoint+' leads   ·   '+s.plow+' plow hits   ·   '+s.clips+' savers knocked over',
   {hint,warn,ready,key,use:key?choose:null,target:near?null:q.target})
 }
 function action(code){
  if(code!=='KeyE')return false
  choose();return true
 }
 function chart(c){
  for(const t of s.trucks){
   const at=t.body
   c.save();c.translate(at.x,at.z);c.rotate(-at.yaw)
   rect(c,-5,-12,10,24,'#ee6b20',3);rect(c,-9,-12,18,5,'#ffca25',1);c.restore()
  }
  for(const q of bays){
   if(!s.found||q===bay)dot(c,q,q.visible?q.empty?mint:red:s.next===q?gold:ice,8.7)
  }
 }
 return {s,grid,start:grid.start,weather:{hour:16.522,season:3,condition:'snow',blizzard:true},
  begin,info,action,step,impact,paint,chart,draw:c=>snowGauge(c,s,p),get bay(){return s.found&&distance(p,bay)<12?bay:null}}
}
