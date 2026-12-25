import * as T from 'three'
import {clamp,cos,sin,hypot} from './roads.js'
import {fragments} from './traffic/fragments.js'
import {traces} from './tread.js'
import {driverLines} from './driverVoices.js'

export function streetLife(scene,g,audio){
 const p=g.player,$=id=>document.getElementById(id)
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
 const bubble=$('bark'),warning=$('crossing')
 const dot=new T.Object3D()
 function pool(n,color,opacity){
  const obj=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1}),n)
  obj.frustumCulled=false;obj.count=0;scene.add(obj)
  return obj
 }
 const rubber=traces(scene,g),sparks=pool(28,0xffc55e,1)
 const loose=g.fragments=fragments(scene,g,quiet)
 const shower=[]
 let tilt=0,rock=0
 let cool=0,shout=0,held=0,bump=0,shake=0
 const reply=driverLines()
 g.impatient=c=>{
  if(!audio.ready||g.dialogue?.active||shout>0)return
  const at=g.onFoot||p,dx=c.x-at.x,dz=c.z-at.z,d=hypot(dx,dz)
  const pan=(dx*cos(at.yaw)-dz*sin(at.yaw))/Math.max(.01,d)
  audio.commuter(clamp(pan,-1,1),d,[348,372,285,393,310][c.kind]||319,c.patience<.39)
 }
 g.onRage=({x,z,reason,voice=0,driver,castDriver,temper=0})=>{
  if(g.onFoot||g.dialogue?.active)return
  if((cool>0||shout>.24)&&!(reason==='crash'&&shout<=0)||!Number.isFinite(x+z))return
  const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz)
  if(d>36)return
  const heat=g.temper||0
  g.manners?.yelled()
  cool=(reason==='crash'?3.4:4.9)-heat*.81
  const right=(dx*cos(p.yaw)-dz*sin(p.yaw))/Math.max(.01,d)
  const front=-dx*sin(p.yaw)-dz*cos(p.yaw)
  if(driver)voice=driver.voice??=castDriver()
  const line=$('talk').checked?reply(voice,reason,Math.max(temper,g.temper||0)):null
  if(driver)driver.shoutFor=line?Math.max(3.1,line.duration+.871):0
  if(line)g.radio?.duck(line.duration+.85)
  audio.rage(line,clamp(right,-1,1),voice,d*(1-heat*.26),heat)
  $('driver').textContent=Math.abs(right)>.72?(right>0?'On your right':'On your left'):front<0?'Behind you':'Up ahead'
  $('yell').textContent=line?.text||'Honk! Honk!'
  bubble.classList.toggle('starboard',right>0)
  bubble.hidden=false;shout=line?Math.max(2.65,line.duration+.88):1.25
  return true
 }
 g.onYield=()=>{
  if(!held)audio.cue('yield')
  held=1.1;warning.hidden=false
 }
 function impact(event){
  const {speed,x,z,nx=0,nz=0,kind}=event
  if(speed<.65||bump>0)return
  const side=nx*cos(p.yaw)-nz*sin(p.yaw)
  bump=.22;audio.crash(speed,kind,-side)
  if(quiet)return
  loose.strike(event)
  shake=Math.max(shake,Math.min(.167,speed*.008))
  rock=side*shake
  tilt=shake*(nx*sin(p.yaw)+nz*cos(p.yaw))
  if(speed<5||!Number.isFinite(x+z))return
  const y=(g.driveHeight||g.height)(x,z)+.45
  for(let i=0;i<Math.min(28,Math.ceil(speed));i++){
   const a=Math.random()*6.28
   const k=1.71+Math.random()*Math.min(6.714,speed*.45)
   const vx=clamp(event.vx||0,-29,29)*.163,vz=clamp(event.vz||0,-29,29)*.163
   shower[i]={x,z,y,u:cos(a)*k+vx+nx*.96,w:sin(a)*k+vz+nz*.96,v:Math.random()*2.59,t:.079+Math.random()*.283}
  }
 }
 function set(mesh,index,x,y,z,w,h,d,pitch,yaw){
  dot.position.set(x,y,z);dot.rotation.set(pitch,yaw,0,'YXZ');dot.scale.set(w,h,d);dot.updateMatrix()
  mesh.setMatrixAt(index,dot.matrix)
  mesh.instanceMatrix.needsUpdate=true
 }
 return {impact,reset(){
  audio.silence?.()
  loose.reset();rubber.reset();sparks.count=shower.length=0
  cool=shout=held=bump=shake=0;warning.hidden=bubble.hidden=true
 },update(dt,cam,hand){
  cool-=dt;bump-=dt
  if(shout>0&&(shout-=dt)<=0)bubble.hidden=true
  if(held>0&&(held=Math.max(0,held-dt))===0)warning.hidden=true
  if(shake>.001){
   const contact=.22-bump
   cam.position.y+=shake*Math.sin(contact*61)
   cam.rotateZ(rock*.274*Math.sin(contact*32)+shake*.073*Math.sin(contact*87))
   cam.rotateX(tilt*.237*Math.sin(contact*34))
   cam.rotateY(rock*.179*Math.sin(contact*25))
   const k=Math.exp(-dt*9.65)
   shake*=k;rock*=k;tilt*=k
  }
  const skid=p.dynamics?p.dynamics.scrub*6:Math.max(Math.abs(p.slip||0)-.94,hand?Math.abs(p.v)-3:0,0)
  const slide=Math.max(skid,(p.burnout||0)*5.54)
  rubber.step(p,dt,skid)
  loose.step(dt)
  sparks.count=0
  for(const s of shower){
   if((s.t-=dt)<=0)continue
   s.x+=s.u*dt;s.z+=s.w*dt;s.v-=12*dt;s.y+=s.v*dt
   const scale=Math.min(1,s.t*7.13)
   set(sparks,sparks.count++,s.x,s.y,s.z,.018*scale,.018*scale,scale*(.038+.021*hypot(s.u,s.w)),-Math.atan2(s.v,3),Math.atan2(s.u,s.w))
  }
  if(!sparks.count)shower.length=0
  return slide
 }}
}
