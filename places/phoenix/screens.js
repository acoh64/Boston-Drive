import * as T from 'three'
import {batch} from '../../architectural.js'
import {ink,rect} from '../../panels.js'
import {releaseCanvas} from '../../staticBuffers.js'
import {backdrop,broadcast} from './stadium.js'

const {sin,cos,PI,floor}=Math
const white='#eff7de',navy='#111832',red='#cd182c'
function disc(c,x,y,w,h,tint){
 c.beginPath();c.fillStyle=tint;c.ellipse(x,y,w,h,0,0,PI*2);c.fill()
}
function match(c,t){
 const second=floor(t+2349)%5400
 rect(c,0,0,512,288,'#338649')
 const phase=t*.38
 const shift=219*sin(phase)
 const field=(x,y)=>[256+(x+shift)*(.76+y*.44),31+y*238]
 c.save();c.translate(0,31)
 for(let i=-10;i<=10;i+=2){
  c.beginPath();c.fillStyle='#448d4a'
  for(const [x,y] of [[i,0],[i+1,0],[i+1,1],[i,1]])c.lineTo((x*67+shift)*(.76+.44*y)+256,y*238)
  c.fill()
 }
 c.strokeStyle='#fff8dcda';c.lineWidth=1.5
 c.strokeRect(-2,0,516,238)
 c.beginPath();c.moveTo(256+shift*.76,0);c.lineTo(256+shift*1.2,238);c.stroke()
 c.beginPath();c.ellipse(256+shift*.98,119,68.9,38.4,.127,0,2*PI);c.stroke()
 c.restore()
 rect(c,0,0,512,28,'#49374c')
 rect(c,0,16,512,12,'#ad2235')
 for(let j=0;j<5;j++)ink(c,'C E N T R A L   S Q',18+123*j,22,10,91,white)
 const players=[]
 for(let dir of [-1,1])for(let j=0;j<10;j++){
  const p=dir*.743+j*.739
  const [x,y]=field(dir*(-180+119*(j%3))+sin(t*.785+p)*81-shift*.54,
   .122+.251*(j%4)+.061*sin(t*.76+j*.606+dir))
  players.push({x,y,dir,j,p})
 }
 const touch=k=>players[[1,7,3,8,9,5,2][k%7]]
 const u=t*.697,a=touch(floor(u)),b=touch(floor(u)+1),k=u-floor(u)
 const X=a.x+(b.x-a.x)*k,Y=a.y+(b.y-a.y)*k
 players.sort((a,b)=>a.y-b.y)
 for(const {x,y,dir,p}of players){
  if(x<-8||x>520)continue
  const stride=sin(t*12+p)*4
  c.save();c.translate(x,y);c.scale(.65+y*.002,.65+y*.002)
  disc(c,3,1,8,2,'#12362390')
  for(const j of [-1,1]){
   rect(c,3*j-2,-12,3,12,white)
   rect(c,-2+j*(3+stride),-2,6,3,navy)
  }
  rect(c,-5,-18,10,10,dir>0?navy:red,3)
  rect(c,-5,-26,10,13,dir>0?white:red,2)
  disc(c,1,-28,3.8,4.2,'#995232')
  disc(c,.8,-30,3.9,2,navy)
  c.restore()
 }
 disc(c,X,Y+2,5,1.4,'#10362182')
 disc(c,X,Y-2-13*sin(k*PI),3.61,3.61,white)
 rect(c,11,10,214,27,navy,5)
 rect(c,17,11,49,25,red);rect(c,104,11,49,25,'#124a95')
 ink(c,'LIV',41,24,19,42);ink(c,'2–1',85,24,17,32)
 ink(c,'CAM',129,24,18,44)
 ink(c,[floor(second/60),second%60].map(a=>String(a).padStart(2,'0')).join(':'),189,24,16,58)
 ink(c,'BOSTON REDS',437,47,16,114)
}
function dance(c,t){
 const g=c.createLinearGradient(0,0,513,188)
 g.addColorStop(0,'#061d3e');g.addColorStop(.5,'#392269');g.addColorStop(1,'#54233b')
 rect(c,0,0,512,288,g)
 for(let i=0;i<17;i++){
  const h=(i/17+t*.089)%1
  c.beginPath()
  c.ellipse(256+sin(4.35*h+t*.329)*47,145+cos(3.7*h+t*.531)*44,41+h*277,27+h*158,h*.891,0,2*PI)
  c.strokeStyle=i%2?'#6ffee778':'#fea0d892';c.lineWidth=.6+3*h;c.stroke()
 }
 rect(c,96,92,320,104,'#211238bb',13)
 ink(c,'elements',256,134,74,273,'#f6e9dd','bold italic 72px Georgia')
 ink(c,'D R U M   +   B A S S',256,176,19,211,'#83eeef')
}

function texture(w){
 const page=document.createElement('canvas')
 page.width=w;page.height=w*9/16
 const map=new T.CanvasTexture(page)
 map.colorSpace=T.SRGBColorSpace
 if(w>512){map.generateMipmaps=false;map.minFilter=T.LinearFilter}
 return map
}

export function televisions(group,screens){
 // Allocating the full-size game screen only on demand keeps ordinary
 // visits cheap. The twelve physical panels share one material and clock.
 const small=texture(512)
 const material=new T.MeshBasicMaterial({map:small,toneMapped:false})
 const B=batch(T,material)
 for(const frame of screens)B.poly(frame,0xffffff)
 const mesh=B.mesh('The Phoenix Landing · twelve screens')
 mesh.castShadow=mesh.receiveShadow=false;group.add(mesh)
 let large,stadium,last=-1,seconds=0,club=false
 function show(state){
  if(!state){
   material.map=small
   last=-1
   step(seconds,club)
   return
  }
  if(!large){large=texture(1152);stadium=backdrop()}
  material.map=large
  broadcast(large.image.getContext('2d'),stadium,state,seconds)
  large.needsUpdate=true
 }
 function step(t,night){
  seconds=t
  if(large&&material.map===large)return
  if(night===club&&t-last<.064)return
  last=t;club=night
  const c=small.image.getContext('2d')
  if(club)dance(c,t)
  else match(c,t)
  small.needsUpdate=true
 }
 function dispose(){
  for(const map of [small,large])if(map){
   map.dispose();releaseCanvas(map.image)
  }
  material.map=null
  if(stadium)releaseCanvas(stadium)
 }
 step(0,false)
 return {show,step,dispose}
}
