import * as T from 'three'
import {along,numbered,trip,tripDistance,ribbon,dot,inch,side,forward,distance,fraction} from './common.js'
import {clamp} from '../roads.js'
import {angle} from '../sim.js'
import {course} from '../course.js'
import {smooth} from '../waterPhysics.js'
import {challengeArt} from '../challengeProps.js'
import {vanSize} from '../freight.js'
import {batch} from '../architectural.js'
import {rect} from '../panels.js'
import {mint,white,gray,gold,red,label,bar} from './status.js'

const {abs,max,min,round,cos,sin,PI,hypot}=Math
export function rescueRoutes(g){
 const {wb,eb}=g.parkway
 function stage(lane,begin,ids,name,side,low,finish){
  const exit=numbered(g,...ids)
  const junction=lane.project(exit.points[0].x,exit.points[0].z).d
  const road=along(lane,begin,junction,3.6,5,d=>side*(-1.751+3.61*smooth(junction-131,junction-37,d))*(1-.91*smooth(junction-37,junction+6,d)))
  const route=course([...road,...along(exit,0,finish,3.7,4.118)])
  const start=route.sample(0,0,6.1)
  const gate=exit.sample(finish,0,3)
  const post=exit.sample(68,0,6)
  const danger=g.parkway.low.find(row=>row.path===lane&&row.name===low||lane===eb&&row.name===low&&row.trench)
  return {lane,begin,junction,exit,route,start,gate,post,name,side,danger,finish}
 }
 return [
  stage(wb,982.5,[10244,10369],'Back Bay',-1,'Dartmouth Street',149),
  stage(wb,2534.1,[7850,7854,7845],'Kenmore',-1,'Silber Way',277.2),
  stage(eb,2346.7,[10269,10480],'Clarendon',1,'Dartmouth Street',268.7)
 ]
}
// Test the projecting cargo box (including the portion over the cab).
// A surface street above a tunnel may have the same plan coordinates.
export function tooTall(g,p){
 const truck=p.truck||vanSize
 if(g.under)return null
 const height=truck.clearance+.019
 for(const q of g.parkway.low){
  if(height<q.high||abs(p.x-q.x)>13||abs(p.z-q.z)>13)continue
  const lip=q.trench&&q.path===g.trench.lines[0]&&q.d<6&&!g.over
  if(!lip&&!!q.trench!==!!g.over?.trench)continue
  if(!q.trench&&g.over&&abs(g.driveHeight(p.x,p.z)-g.height(p.x,p.z))>1.45)continue
  const a=angle(p.yaw-q.yaw),c=cos(a),k=sin(a)
  const lat=side(p,q),ahead=forward(p,q)
  for(const d of [-4.912,-3.67,-2.43,-1.19,.05,1.29,2.53,3.758]){
   if(abs(ahead+c*d)<q.dist+1.268*abs(k)&&abs(lat-k*d)<q.w+1.242*abs(c))return q
  }
 }
 return null
}
function markers(root,g,stages){
 const art=challengeArt(root,g.height)
 const ramps=[]
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 for(const a of stages){
  const B=batch(T,mat)
  // Amber lane dividers show the gore and a short green arrow into the
  // exit lane. They only appear for the driver currently on this job.
  const point=(d,k)=>{
   const p=a.exit.sample(d,k,3.44)
   return [p.x,g.height(p.x,p.z)+.109,p.z]
  }
  for(let d=8;d<a.finish-9;d+=8.25){
   for(const k of [-1,1]){
    B.poly([point(d-1,k*.985),point(d+.063,0),point(d+.931,0),point(d-.249,k*.985)],d<63?0xfacd42:0x56d9b0)
   }
  }
  const posts=[]
  for(let j=0;j<9;j++){
   const at=a.exit.sample(41+j*5.5,-a.side*2.579)
   const post=art.prop(at,'cone')
   posts.push(post)
  }
  const arrows=B.mesh('Exit markings')
  arrows.castShadow=false;root.add(arrows)
  const arch=art.gate(a.gate,'finish',3.014)
  const first=art.gate(a.post,'exit',2.643)
  ramps.push({arch,first,arrows,posts})
 }
 return s=>{
  for(let i=0;i<ramps.length;i++){
   const {arch,first,arrows,posts}=ramps[i]
   const show=i===s.index&&!s.hit
   for(const m of posts)m.visible=show
   arrows.visible=show
   arch.visible=show&&s.pass
   first.visible=show&&!s.pass
  }
 }
}
function clearanceGauge(c,s){
 const {stage:a}=s
 const color=s.hit||s.missed?red:s.pass?mint:gold
 label(c,'TRUCK',25,35,22,gray)
 label(c,inch(vanSize.clearance),23,84,55,white,146,'left','Digits')
 label(c,a.danger.high>=vanSize.clearance?'NO GAP':'LIMIT',237,35,22,gray)
 label(c,inch(a.danger.high),234,84,55,red,164,'left','Digits')
 const dx=s.pass?s.toSafe:s.toExit
 const d=s.missed?Math.max(0,s.toDanger):max(0,dx)
 label(c,s.hit?'IMPACT':s.missed?'DANGER':s.pass?'CLEAR IN':'EXIT IN',572,35,22,color,172,'right')
 label(c,s.hit?'!':tripDistance(d),573,84,49,color,163,'right','Digits')
 rect(c,193,24,2,83,'#ffffff22');rect(c,394,24,2,83,'#ffffff22')
 rect(c,24,126,552,2,'#ffffff25')
 for(let i=0;i<3;i++){
  const x=26+i*185
  bar(c,x,149,177,i<s.checkpoint?1:i===s.index?s.fraction:0,i<s.checkpoint?mint:color,11)
  label(c,['Back Bay','Kenmore','Clarendon'][i],x,185,24,i<s.checkpoint?mint:i===s.index?white:gray,164)
 }
}
// Fold the upper edge of the rental box on a roof strike. The Highlander
// is a different asset and is never passed to this deformation.
function concertina(van){
 for(const child of van.root.children){
  if(!child.isMesh||child.geometry.attributes.position.count<70)continue
  const g=child.geometry,a=g.attributes.position
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
   if(z>=.37||y<=2.67)continue
   const crush=smooth(.37,-3.151,z)*smooth(2.674,3.513,y)
   const fold=.217+.188*cos(x*7.643+z*3.204)
   a.setXYZ(i,x*(1+.114*crush),y+crush*(fold-.765),z+crush*(1.527+fold))
  }
  a.needsUpdate=true;g.computeVertexNormals()
 }
}
export function storrow(g,p){
 const {s,remaining,bump,tick,end,flash,info:status}=trip(155)
 const stages=rescueRoutes(g)
 let van,sound,relocate,mark,street
 function stage(i){
  const a=stages[i]
  Object.assign(s,{index:i,stage:a,pass:false,paused:false,missed:false,fraction:0,toExit:a.junction-a.begin,
   toDanger:distance(a.start,a.danger),toSafe:a.finish,age:0,hazards:false})
  street=a.lane
  g.reserved=(x,z)=>(s.age<5&&(x-a.start.x)**2+(z-a.start.z)**2<22**2)||
   (x-a.gate.x)**2+(z-a.gate.z)**2<11**2
 }
 stage(0)
 function begin({root,van:v,audio,switchStage}){
  van=v;sound=audio;relocate=switchStage
  mark=markers(root,g,stages)
  mark(s)
 }
 function impact(h){
  if(s.hit||s.paused||!bump(h,2.414))return
  s.penalty+=2.5;flash('Bumped  ·  −2.5 s')
 }
 function step(dt){
  if(dt<=0||s.done)return
  if(s.paused){
   p.v=p.spin=p.slip=0
   s.age+=dt
   if(s.age<(s.hit?1.828:1.557))return
   if(s.hit)end('Storrowed!')
   else if(s.checkpoint===3)end('Three roofs saved!',true)
   else{
    stage(s.checkpoint)
    relocate(s.stage.start)
   }
   return
  }
  if(!tick(dt))return
  s.age+=dt
  const a=s.stage
  const hit=tooTall(g,p)
  if(hit){
   s.hit=hit;s.age=0;s.paused=s.hazards=true
   if(van)concertina(van)
   sound?.crash(max(11,abs(p.v)))
   p.v=p.spin=p.slip=0;p.brake=true
   return
  }
  const lane=street.project(p.x,p.z),exit=a.exit.project(p.x,p.z)
  s.toExit=a.junction-lane.d
  s.toDanger=distance(p,a.danger)
  s.toSafe=max(0,a.finish-exit.d)
  // Require the diverging part of this exit before the finish marker.
  if(abs(forward(p,a.post))<3&&abs(side(p,a.post))<3.071&&!g.over?.trench)s.pass=true
  s.missed=!s.pass&&(s.toExit< -46&&exit.distance>4.279||g.over?.trench===true||exit.d>78&&exit.distance<6)
  const progress=s.pass?a.junction-a.begin+exit.d:min(lane.d,a.junction)-a.begin
  s.fraction=fraction(progress/(a.junction-a.begin+a.finish))
  s.progress=(s.index+s.fraction)/3
  if(s.pass&&abs(forward(p,a.gate))<3&&abs(side(p,a.gate))<3.35&&!g.over){
   s.checkpoint++;s.fraction=1;s.progress=s.checkpoint/3
   s.paused=s.hazards=true;s.age=0
   p.v=p.slip=p.spin=0;p.brake=true
  }
 }
 function draw(c){clearanceGauge(c,s)}
 function info(){
  const {stage:a}=s
  const turn=a.side===1?'right':'left'
  const title=(s.index+1)+' / 3    '+a.name
  const n=s.checkpoint+' of 3 rescued'
  let detail=s.pass?'Cross the checkered gate':inch(vanSize.clearance)+' truck  ·  Exit '+turn
  let hint=s.toExit>116?'Move '+turn+' for the '+a.name+' exit':'Take the '+turn+' fork'
  if(s.pass)hint=s.toSafe<127&&s.toSafe>43?'Slow for the bend':'Follow the green arrows off Storrow'
  if(s.missed){
   detail='Too tall for '+a.danger.name
   hint='Missed exit! Brake and back up'
  }
  if(s.paused){
   detail=s.hit?'Roof strike  ·  '+s.hit.name:n
   hint=s.hit?s.hit.high>=vanSize.clearance?'No gap above the roof':'Too tall by '+round((vanSize.clearance-s.hit.high)*100)+' cm':s.checkpoint===3?'All clear!':'Roof saved! Next truck in '+Math.ceil(1.557-s.age)
  }
  const score=925*s.checkpoint+max(0,remaining()*11-65*s.bumps)
  const summary=s.hit?inch(vanSize.clearance)+' truck at '+s.hit.name+' with no clearance. '+n+'.':n+'   ·   '+s.bumps+' bumps   ·   '+round(remaining())+' s left'
  return status(title,detail,score,summary,{hint,warn:s.missed||s.hit,ready:s.paused&&!s.hit})
 }
 function chart(c){
  const {stage:a}=s
  ribbon(c,a.lane,a.junction,min(a.lane.length,a.junction+222),'#ec5e55')
  ribbon(c,a.exit,0,a.finish)
  dot(c,s.pass?a.gate:a.post,s.pass?mint:gold)
 }
 function drop(p,yaw){
  const H=g.bridges[1]
  const near=h=>{
   const a=h.side(p.x,p.z),b=h.side(p.x+17*sin(yaw),p.z+17*cos(yaw))
   return a*b<=0?0:min(abs(a),abs(b))
  }
  return 1-smooth(16,35,near(H))
 }
 return {start:stages[0].start,stages,van:true,s,begin,draw,chart,drop,step,info,impact,paint:()=>mark?.(s)}
}
