import {clamp} from '../roads.js'
import {rect} from '../panels.js'
import {label,mint,white,red,gray} from './status.js'
import {flavors} from '../iced.js'

const {sin,cos,hypot,min,max,abs,round}=Math
export function loadTray(){
 return Array.from({length:6},(_,i)=>({x:0,z:0,vx:0,vz:0,fill:1,w:8.2+i*.518,spill:0,delivered:false}))
}
export function slosh(drinks,dt,lateral,forward){
 // First slosh mode of an open cylindrical cup, driven in both axes.
 // The trapped air under the lid gives a small buffer at the rim.
 for(const q of drinks)if(!q.delivered){
  const w=q.w*(.857+.143*q.fill),fade=2*w*.34
  q.vx+=(w*w*(clamp(lateral,-1.858,1.858)-q.x)-fade*q.vx)*dt
  q.vz+=(w*w*(clamp(forward,-1.858,1.858)-q.z)-fade*q.vz)*dt
  q.x+=dt*q.vx;q.z+=dt*q.vz
  const tilt=hypot(q.x,q.z)
  const crest=max(0,.881*q.fill+.274*tilt-1)
  const loss=(crest*.53+max(0,tilt-.817)*.055)*dt
  q.fill=max(0,q.fill-loss)
  q.spill=loss>0?.66:max(0,q.spill-dt)
 }
}
export function splash(drinks,speed){
 for(const [i,q] of drinks.entries())if(!q.delivered){
  const v=min(21,speed)
  q.vx+=(i%2?-1:1)*v*.59
  q.vz-=v*.67
  q.fill=max(0,q.fill-.0087*v)
  q.spill=.813
 }
}


const brown=['#b5773d','#d5ab78','#67341c','#935132','#c47f41','#e5bd8a']
function cup(c,q,i,on,t){
 const empty=q.delivered,top=115-82*q.fill,tilt=clamp(q.x*.85+q.z*.59,-1.6,1.6)*21
 const hot=q.spill>.01&&!empty
 const color=empty?mint:hot?red:on?'#ff9b51':white
 c.save()
 function wall(){
  c.beginPath();c.moveTo(-31,21);c.lineTo(31,21)
  c.lineTo(21,114);c.quadraticCurveTo(0,121,-21,114);c.closePath()
 }
 if(!empty){
  c.save();wall();c.clip()
  const grad=c.createLinearGradient(-26,30,26,91)
  grad.addColorStop(0,'#ffdaa5');grad.addColorStop(.29,brown[i])
  grad.addColorStop(1,'#844a2a')
  c.beginPath();c.moveTo(-35,top+tilt);c.quadraticCurveTo(0,top+9*cos(t*9)*min(1,abs(tilt*.11)),35,top-tilt)
  c.lineTo(36,129);c.lineTo(-36,129);c.closePath()
  c.fillStyle=grad;c.fill()
  c.strokeStyle='#ffe1b7';c.lineWidth=4.5;c.stroke()
  for(let k=-1;k<=1;k++){
   c.save();c.translate(k*16+4*sin(i+3*k+t)*q.x,top-tilt*k*.47+6+cos(k*3.6+i)*5)
   c.rotate(k*.4+.63+q.x*.43);rect(c,-8,-8,16,16,'#fff1d6a4',4);c.restore()
  }
  c.beginPath();c.moveTo(-22,32);c.lineTo(-14,104);c.lineWidth=4;c.strokeStyle='#fffcf75a';c.stroke()
  c.restore()
  c.save();c.translate(5,22);c.rotate(.25);rect(c,-2,-26,5,35,'#f88934');c.restore()
 }
 wall();c.lineWidth=3;c.strokeStyle=color;c.stroke()
 rect(c,-34,14,68,9,color,3)
 if(empty){
  c.strokeStyle=mint;c.lineWidth=5
  c.beginPath();c.moveTo(-14,66);c.lineTo(-2,78);c.lineTo(16,53);c.stroke()
 }else{
  c.save();c.rotate(-.118)
  rect(c,-31,57,50,26,'#fcf6ec',6)
  label(c,'D',-19,69,25,'#f56b10',24,'center')
  label(c,'D',-1,69,25,'#df2874',24,'center')
  c.restore()
  if(hot)for(let j=0;j<4;j++){
   const u=(t*2.94+j*.25)%1
   rect(c,(31+u*10)*(tilt>0?1:-1),18+u*69,5,9,'#e98536',3)
  }
 }
 label(c,empty?'OK':round(q.fill*100)+'%',0,143,22,color,79,'center')
 c.restore()
}
export function coffeeTray(c,s){
 const index=s.checkpoint
 label(c,index===6?'ROUND COMPLETE':'ICED  '+(index+1)+' / 6',23,26,23,'#ff992d',219)
 const color=s.min<.63?red:s.spill?'#f7d089':gray
 label(c,s.spill?'EASY ON THE LIDS':index<6?flavors[index].toUpperCase():'LANSDOWNE ST',575,26,21,color,321,'right')
 for(const [i,q] of s.drinks.entries()){
  c.save();c.translate(65+94*i,49)
  cup(c,q,i,i===index,s.elapsed)
  c.restore()
 }
}
