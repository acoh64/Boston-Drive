import * as T from 'three'
import {board} from './gauges.js'

const V=(...a)=>new T.Vector3(...a)
export function face(x,y,z,b,c){
 const n=Math.hypot(b,c)
 c/=n;b/=n
 function point(u=0,v=0,w=0){
  return V(x+u*.001,y+.001*(b*v+c*w),z+.001*(-c*v+b*w))
 }
 point.axis=V(0,c,b);point.tilt=-Math.atan2(c,b)
 return point
}
export const binnacle=face(-.433,1.036,-.428,.966,.257)
export const hub=face(-.433,1.02,-.229,.931,.366)
export const stereo=face(0,.887,-.47,.943,.334)
const shapes=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','afgbcd']
function digits(c,s,x,y,h,col){
 c.save()
 c.translate(x,y);c.scale(h,h)
 function line(a,b,v,on){
  c.save()
  c.translate(a,b);if(v)c.rotate(Math.PI*.5)
  c.beginPath();c.moveTo(-.23,0)
  for(const p of [[-.17,-.055],[.17,-.055],[.23,0],[.17,.055],[-.17,.055]])c.lineTo(...p)
  c.globalAlpha=on?1:.073;c.fillStyle=col;c.fill();c.restore()
 }
 c.transform(1,0,-.042,1,0,0)
 for(const d of s){
  if(d===':'||d==='.'){
   c.fillStyle=col
   for(const z of (d===':'?[-.205,.205]:[.45])){
    c.beginPath();c.arc(.015,z,.068,0,Math.PI*2);c.fill()
   }
   c.translate(.216,0);continue
  }
  const mask=shapes[d]||''
  c.translate(.248,0)
  for(const [k,a,b,v]of [['a',0,-.492],['b',.242,-.246,1],['c',.242,.246,1],['d',0,.492],
    ['e',-.242,.246,1],['f',-.242,-.246,1],['g',0,0]])line(a,b,v,mask.includes(k))
  c.translate(.455,0)
 }
 c.restore()
}
function faceplate(group,name,F,x,y,z,w,h,n=9){
 const {c,map}=board(w,h,n),plane=new T.Mesh(new T.PlaneGeometry(w*.001,h*.001),
  new T.MeshBasicMaterial({map,toneMapped:false}))
 plane.name=name
 plane.rotation.x=F.tilt;plane.position.copy(F(x,y,z))
 group.add(plane)
 let last
 function text(x,y,line,h,color,w){
  c.font='bold '+h+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color
  c.fillText(line,x,y,w)
 }
 return function draw(key,on,paint){
  if(key===last)return
  last=key
  const f=c.createLinearGradient(0,0,0,h)
  const colors=on?['#222d28','#414d3e','#344038','#465342']:['#181d1a','#26312c','#1c251e','#212620']
  for(let i=0;i<4;i++)f.addColorStop([0,.18,.61,1][i],colors[i])
  c.fillStyle=f;c.fillRect(0,0,w,h)
  if(on)paint(c,text)
  const a=c.createLinearGradient(0,0,w,h)
  a.addColorStop(0,'#d4e9ff0f');a.addColorStop(.47,'#d4e9ff06');a.addColorStop(.48,'#d4e9ff00')
  c.fillStyle=a;c.fillRect(0,0,w,h)
  map.needsUpdate=true
 }
}
export function clockString(hour){
 const min=Math.round(hour*60)
 return String(Math.floor(min/60)%12||12).padStart(2,' ')+':'+String(min%60).padStart(2,'0')
}
export function tripString(d){
 return d.lcd===0?String(Math.floor(d.miles)%1000000).padStart(6):
  ((d.lcd===1?d.tripA:d.tripB)%10000).toFixed(1).padStart(6)
}
export function displays(group,g){
 const trip=faceplate(group,'Trip',binnacle,0,-31,-19.64,45,11,12)
 const clock=faceplate(group,'Clock',stereo,-4,185,18.15,51,18)
 const radio=faceplate(group,'The Rotary',stereo,0,-76,16.89,152,27,5)
 const rubber=new T.MeshStandardMaterial({color:0x2f2e2a,roughness:.39})
 for(const [r,h,depth]of [[2.26,31,-5],[3.63,5.2,12.7],[3.92,.8,14.5]]){
  const button=new T.Mesh(new T.CylinderGeometry(r*.001,r*.001,h*.001,22),rubber)
  button.position.copy(binnacle(43,-29,depth))
  button.rotation.x=Math.PI/2+binnacle.tilt
  group.add(button)
 }
 const ivory='#edffd5'
 return d=>{
  const time=clockString(g.weather.hour),m=tripString(d)
  const topic=g.radio?.enabled?(g.radio.now?.type||'Intro'):''
  trip(d.lcd+m,true,(c,text)=>{
   text(6,4,d.lcd?'TRIP':'ODO',2.68,ivory,10.5)
   text(6,7.35,d.lcd?'AB'[d.lcd-1]:'mi',3.15,ivory,8)
   digits(c,m,d.lcd?16.2:12.65,5.45,7.36,ivory)
  })
  clock(time,true,c=>digits(c,time,5.3,9.03,13.37,ivory))
  radio(topic,!!topic,(c,text)=>{
   text(20,11,'FM1',11.2,ivory,28)
   text(21,20,'STEREO',4,ivory,28)
   digits(c,'98.1',44,13.53,17.64,ivory)
   text(120,9.86,'ROTARY',8.16,ivory,43)
   text(120,19.11,topic.toUpperCase(),5.28,ivory,44)
  })
 }
}
