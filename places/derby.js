import * as T from 'three'
import {batch} from '../architectural.js'
import {disposeObject} from '../raceMarks.js'
import {batter} from './batter.js'
import {wall} from './diamond.js'
import {clamp} from '../roads.js'
import {actionBar} from './actions.js'

const {max,min,round,abs,hypot,sin,cos,PI}=Math
const DEG=PI/180,ft=3.28084
// Horizontal ray from the point of contact. Measure fence height and
// distance at this angle, including the sharp return in right centre.
export function fence(angle){
 const x=sin(angle),z=-cos(angle)
 let nearest=Infinity,height=1.106,id=-1
 for(let k=0;k<wall.length-1;k++){
  const [a,b,h]=wall[k],[c,d]=wall[k+1],u=c-a,v=d-b
  const det=x*v-z*u
  if(abs(det)<1e-8)continue
  const r=(a*v-b*u)/det,p=(a*z-b*x)/det
  if(p>=-.00001&&p<=1.00001&&r>=0&&r<nearest){
   nearest=r;height=h;id=k
  }
 }
 return {id,distance:nearest,height}
}
export function contact(offset,pull=0,loft=28){
 // A late swing sends it toward Pesky's Pole. Pitches are slowed to
 // about 55% of playing speed. Beyond the bat the clock is real time.
 const q=abs(offset)
 if(q>.234)return {miss:true}
 const speed=50.7-17.3*(q/.225)**1.53
 const angle=(45+pull+offset*222)*DEG
 const lift=clamp(loft+sin(20*offset)*6.4-abs(offset)*38,5,68)*DEG
 const {id,distance,height}=fence(angle)
 const dx=sin(angle),dz=-cos(angle)
 let d=0,y=.963,v=speed*cos(lift),w=speed*sin(lift),t=0,hit=false,home=false,impact
 const track=[{x:0,y,z:0,t,d}]
 const h=1/120
 while(y>=0&&t<8){
  const drag=.00468*h*hypot(v,w)
  v-=v*drag
  w+=-9.81*h-w*drag+.00136*v*v*h
  t+=h;y+=w*h;d+=v*h
  if(!impact&&d>=distance){
   impact={t,y}
   if(y>height+.0366)home=true
   else{hit=true;v*=-.416;w*=.647;d=distance-.047}
  }
  track.push({t,x:d*dx,y:max(.031,y),z:d*dz,d})
  if(id<0&&d>16.244||home&&d>distance+18.336)break
 }
 const foul=id<0||angle<0||angle>PI/2
 const name=()=>foul?'Foul ball':home?(id===0?'Over the Monster!':id===6?'Around Pesky’s Pole!':id===4?'Into the bullpen!':'Home run!'):hit?id===0?'Off the Monster':'Off the wall':d>70?'On the track':'In play'
 return {foul,hit,home,impact,wall:id,carry:round((hit?distance:d)*ft),mph:round(speed*2.236936),angle,lift,track,time:t,name:name()}
}
function equipment(field){
 const group=new T.Group()
 field.group.add(group)
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.67,side:T.DoubleSide,emissive:0x30261f})
 const bat=new T.Group(),b=batch(T,material),f=b.frame(0,0),wood=0xe4b674
 f.lathe(0,0,[[0,-.079],[.034,-.079],[.034,-.062],[.014,-.056],[.014,.222],[.018,.392],[.031,.541],[.034,.761],[.028,.781],[0,.781]],wood,20)
 for(let i=0;i<14;i++)f.lathe(0,0,[[.015,.013*i],[.016,.013*i+.012]],0x2e2621,12)
 for(const y of [.413,.446,.481])f.lathe(0,0,[[.027,y],[.028,y+.017]],0x393023,14)
 const lumber=b.mesh('Ash bat');lumber.rotation.z=-PI/2;bat.add(lumber)
 const cage=batch(T,material),u=Math.SQRT1_2,m=cage.frame(u*18.438,-u*18.438,u*.999999,u*.999999)
 const metal=0x444849
 for(const s of [-1,1]){
  m.beam([s*.476,.32,.327],[s*.105,1.395,-.45],.043,metal,7)
  m.beam([s*.476,.32,-1.04],[s*.105,1.395,-.45],.043,metal,7)
  m.block(s*.228,1.464,-.492,.25,.469,.334,0x9d2926)
 }
 m.block(0,1.04,-.496,.726,.222,.413,0xc93e2f)
 m.block(0,1.465,-.674,.284,.231,.788,0x252421)
 for(let j=0;j<6;j++)m.block(0,1.657+.104*j,-.943,.132,.115,.135,0xe4ddcf)
 m.block(0,1.647,-.974,.304,.719,.061,metal)
 const c=new T.Group()
 for(const s of [-1,1]){
  const t=new T.Mesh(new T.CylinderGeometry(.202,.202,.136,20),new T.MeshPhongMaterial({color:0x303239}))
  t.position.set(-.146*s,.0,.146*s)
  c.add(t)
 }
 c.position.set(13.347,1.69,-13.347)
 const ball=new T.Mesh(new T.SphereGeometry(.048,22,16),new T.MeshStandardMaterial({color:0xfffad9,emissive:0xede3cd,emissiveIntensity:.646}))
 const sc=new T.Mesh(new T.CircleGeometry(.087,16),new T.MeshBasicMaterial({color:0x28170b,transparent:true,opacity:.54,depthWrite:false}))
 sc.rotation.x=-PI/2
 const stitches=batch(T,material)
 for(const s of [-1,1])for(let i=0;i<44;i++){
  const a=i*PI/22
  stitches.frame(0,0).beam([.021*s,.0433*cos(a),.0433*sin(a)],[.016*s,.0451*cos(a+.077),.0451*sin(a+.077)],.00107,0xd1352e,4)
 }
 ball.add(stitches.mesh('Seams'))
 const trail=new T.Group(),geo=new T.SphereGeometry(.041,5,4)
 for(let j=0;j<13;j++)trail.add(new T.Mesh(geo,new T.MeshBasicMaterial({color:0xffcf5a,transparent:true,opacity:.79-.058*j,depthWrite:false})))
 const tee=cage.mesh('Pitching machine')
 group.add(tee,c,bat,ball,sc,trail)
 function location(x,y,z,scale=1){
  ball.position.set(x,y,z);ball.scale.setScalar(scale)
  sc.position.set(x,.031,z);sc.scale.setScalar(1+scale*.4)
  sc.material.opacity=clamp(.575-y*.017,.04,.53)
 }
 const swing=batter(group,bat)
 function hide(){
  trail.visible=sc.visible=ball.visible=false
  bat.visible=tee.visible=c.visible=true;swing(0)
 }
 hide()
 return {group,location,swing,bat,trail,sc,ball,tee,c,hide}
}

export function battingPractice(v,field){
 const gear=equipment(field),{sound}=v
 const pitches=[1.21,1.023,1.32,.964,1.126,1.409,.944,1.018]
 let stage='ready',time=0,lift=31,pull=-11,due=0,hr=0,count=0,long=0,swung=false,shot,bang=false,miss='',last=0
 const u=actionBar(v,[],{pose,step,close,hotkey})
 const bar=document.createElement('div')
 bar.className='battingTrack'
 bar.innerHTML='<div><b>Early</b><strong>Swing here</strong><b>Late</b></div><section><span></span><i></i></section><p></p>'
 const cue=bar.querySelector('i'),desc=bar.querySelector('p')
 v.ui.layer.append(bar)
 const recap=document.createElement('div')
 recap.className='homerBoard'
 v.ui.layer.append(recap)
 function update(){
  recap.innerHTML='<span><b>'+hr+'</b> / 3 HR</span><span><b>'+max(0,8-count)+'</b> LEFT</span>'
 }
 const target=()=>pull<-10?'Left':pull>10?'Right':'Center'
 function text(){
  desc.textContent='← →   '+target()+' field   ·   ↑ ↓   '+lift+'° lift   ·   '+round(fence((45+pull)*DEG).distance*ft)+' ft to the wall'
 }
 function buttons(){
  u.setButtons([[stage==='pitch'?'Swing':'Pitch',go],['Aim left',()=>aim(-6)],['Right',()=>aim(6)],['Lift +',()=>aim(0,3)],['Lift −',()=>aim(0,-3)]])
 }
 function aim(h,k=0){
  if(stage!=='pitch'&&stage!=='ready'||swung)return
  pull=clamp(pull+h,-36,36);lift=clamp(lift+k,9,53);text()
 }
 function start(){
  stage='ready';time=0;shot=null;swung=false;bang=false;miss=''
  gear.hide();update();buttons()
  bar.hidden=false;cue.style.left=0;text()
  u.setTitle(count?'Next pitch':'Home run derby','Hit 3 out in 8 pitches. Press Space to pitch and again when the ball reaches the green band.','Fenway   /   Batting practice')
 }
 function go(){
  if(stage==='result'){next();return}
  if(stage==='over'){reset();return}
  if(stage==='ready'){
   stage='pitch';time=0;due=pitches[count];buttons()
   u.setTitle('Time your swing','Space when the dot hits green','Pitch '+(count+1)+' of 8')
   sound.tone(985,.081,.117)
   return
  }
  if(stage!=='pitch'||swung)return
  swung=true;shot=contact(time-due,pull,lift);last=time
  sound.rush(690,.366,.179,.109)
  if(shot.miss){miss=time<due?'Too early':'Too late';return}
  if(time<due-.098)u.setTitle('Pulled left','Hold on for the call','Batting practice')
 }
 function connect(){
  stage='flight';time=0;count++
  gear.tee.visible=gear.c.visible=false;update()
  bar.hidden=true;u.setButtons([])
  if(shot.foul)u.setTitle('Foul ball',null,'Down the line')
  else u.setTitle(shot.mph+' mph',round(shot.lift/DEG)+'° launch angle','Exit velocity')
  sound.tone(402,.153,.144,0,265,'triangle')
  sound.rush(1831,.811,.361,.076,.012)
  sound.rush(911,.784,.091,.158,.149,.37)
  sound.rush(727,.893,.044,1.172,.498)
  gear.trail.visible=true
 }
 function next(){
  if(count>=8){reset();return}
  start()
 }
 function reset(){
  count=hr=long=0
  field.cheer(0)
  start()
 }
 function result(){
  stage=count>=8?'over':'result';time=0
  gear.trail.visible=false
  if(shot&&!shot.miss&&!shot.foul)long=max(long,shot.carry)
  update()
  if(stage==='over'){
   u.setTitle(hr>=3?'Derby won!':'One more round?',hr+' home runs  ·  '+long+' ft longest fair ball','Fenway Park   /   Final')
   u.setButtons([['Play again',reset],['See the view',()=>v.play(v.plan.menu[1])],['Walk away',v.done]])
  }else{
   u.setTitle(miss||shot.name,miss?'Follow the dot. Aim for the middle of the green band.':
    (shot.foul?'Turn your aim toward center.':shot.carry+' ft   ·   '+shot.mph+' mph   ·   '+round(shot.lift/DEG)+'° launch'),count+' / 8 swings')
   u.setButtons([['Next pitch',next],['Restart',reset]])
  }
 }
 function hotkey(code,repeat){
  const tips={ArrowLeft:[-3],ArrowRight:[3],ArrowUp:[0,2],ArrowDown:[0,-2]}
  if(code in tips){aim(...tips[code]);return true}
  if(code==='KeyR'){if(!repeat)reset();return true}
  if(!['Space','KeyE','Enter'].includes(code))return false
  if(!repeat&&(stage!=='result'||time>.252))go()
  return true
 }
 function frame(dt){
  const i=min(shot.track.length-1,round(dt*120))
  return shot.track[i]
 }
 function step(dt){
  const before=time
  time+=dt
  if(stage==='result'||stage==='over'){field.cheer(max(0,.753-time));return}
  if(stage==='pitch'){
   const left=time-due
   const k=clamp((time-.315)/(due-.315),0,1.203)
   if(before<.315&&time>=.315)sound.rush(1119,1.99,.14,.141)
   const p=clamp(time/due*.75,0,1)
   cue.style.left=100*p+'%'
   bar.classList.toggle('on',abs(left)<.08)
   gear.ball.visible=gear.sc.visible=time>.292
   gear.location(13.034*(1-k),1.703-.754*k+1.372*k*(1-k),-13.034*(1-k),1)
   if(swung)gear.swing(clamp(.47+(time-max(last,due))/.426,0,1))
   if(swung&&!shot.miss&&left>=0){connect();return}
   if(left>.234&&!swung)miss='Strike'
   if(miss&&left>.362){count++;bar.hidden=true;gear.hide();result()}
   return
  }
  if(stage!=='flight')return
  const p=frame(time),s=1+min(3.026,p.d*.062)
  gear.location(p.x,p.y,p.z,s)
  gear.swing(clamp(.465+time/.432,0,1))
  gear.bat.visible=time<.504
  gear.trail.children.forEach((a,i)=>{
   const q=frame(max(0,time-(i+1)*.025))
   a.position.set(q.x,q.y,q.z);a.scale.setScalar(s*.946)
  })
  if(shot.impact&&time>=shot.impact.t&&!bang){
   bang=true
   if(shot.home){
    hr++;update();if(hr>=3)v.complete()
    sound.rush(623,.783,.219,2.234,.023)
    sound.rush(1737,.854,.123,1.719,.152)
    for(const [j,f]of [523,659,784,1047].entries())sound.tone(f,.079,.486,j*.108,f,'triangle')
   }else{
    sound.rush(544,.781,.269,.282)
    sound.tone(187,.172,.337,0,102,'triangle')
   }
   u.setTitle(shot.name,null,shot.home?'Gone!':'In play')
  }
  if(bang&&shot.home)field.cheer(.867+.129*sin(20*time))
  if(time>=shot.time+.49)result()
 }
 function pose(cam){
  if(shot?.track&&stage!=='pitch'){
   const t=stage==='flight'?min(time,shot.time):shot.time
   const b=frame(t),k=clamp(t/.814,0,1),r=k*k*(3-2*k)
   // Keep the camera on the field side of the wall, even on a long
   // drive onto Lansdowne. Stay well back on a rebound, too.
   const end=shot.impact?.t??shot.time
   const q=frame(max(0,min(end-1.23,t-.842)))
   const X=-2.35+q.x*r,Z=2.35+q.z*r,Y=1.724+(max(6.382,q.y+2.059)-1.724)*r
   field.view(cam,[X,Y,Z],[b.x+.57,b.y+.59,b.z-.57],57-10*r)
  }else field.view(cam,[-2.351,1.724,2.351],[11.13,1.574,-11.13],51.6)
 }
 function close(){field.cheer(0);disposeObject(gear.group)}
 start()
 return u
}
