import * as T from 'three'
import {batch,dice} from '../../../architectural.js'
import {rect} from '../../../panels.js'
import {trucks,readers,left,right,back,width,depth} from './layout.js'
import {sheet,lit} from './paint.js'

const {sin,cos,PI}=Math
function pavement(c,w,h){
 const r=dice(13212)
 // A small aggregate tile under a full-size non-repeating network of
 // repairs and cracks keeps the initial walk along West Street smooth.
 const tile=document.createElement('canvas'),edge=131
 tile.width=tile.height=edge
 const ctx=tile.getContext('2d'),img=ctx.createImageData(edge,edge),bytes=img?.data
 let n=0
 if(bytes)for(let y=0;y<edge;y++){
  let strip=0
  for(let x=0;x<edge;x++){
   const salt=r()
   const dust=19*r()+12*r()+32*r()+(salt>.97?45:0)-(salt<.043?23:0)
   strip=.73*strip+.27*(r()-.5)*27
   const gray=61+dust+strip
   bytes[n++]=gray;bytes[n++]=gray+1;bytes[n++]=gray+5;bytes[n++]=255
  }
 }
 if(bytes)ctx.putImageData(img,0,0)
 rect(c,0,0,w,h,c.createPattern(tile,'repeat')||'#5e5f62')
 tile.width=0
 for(let j=0;j<294;j++){
  const x=r()*w,y=r()*h,l=4+r()*166
  const g=c.createRadialGradient(x,y,.1,x,y,l)
  g.addColorStop(0,r()<.5?'#d0c5ae23':'#1c1e272b');g.addColorStop(1,'#513b2c00')
  rect(c,x-l,y-l,l*2,l*2,g)
 }
 function fissure(x,y,a,length,minor=false){
  c.save()
  const forks=[]
  c.beginPath();c.moveTo(x,y)
  for(let i=0;i<length;i++){
   const theta=a+(r()-.5)*1.86,dist=r()*9
   x+=dist*cos(theta);y+=dist*sin(theta)
   c.lineTo(x,y)
   if(!minor&&r()>.93)forks.push([x,y,a+1.5])
  }
  c.lineWidth=minor?.63:1.85;c.strokeStyle=minor?'#1e17182e':'#cfc4b732';c.stroke()
  c.strokeStyle='#1a151569';c.lineWidth=minor?.45:1.18;c.stroke()
  c.restore()
  for(const p of forks)fissure(...p,7,true)
 }
 for(let i=0;i<39;i++)fissure(w*r(),h*r(),r()*6.28,11+r()*51)
 for(let e=0;e<166;e++){
  const d=r()*h
  const x=(r()<.5?r()*.22:.78+r()*.22)*w
  const v=1.5+r()*3
  c.beginPath()
  for(let i=0;i<5;i++)c.lineTo(x+v*cos(i*1.26),d+v*.69*sin(i*1.26))
  c.closePath();c.fillStyle=r()>.54?'#754126c0':'#917048c0';c.fill()
 }
 for(const [x,y,X,Y,s] of [[0,0,123,0,1],[w,0,w-115,0,1],[0,0,0,247,0]]){
  const g=c.createLinearGradient(x,y,X,Y)
  g.addColorStop(0,'#161419f0');g.addColorStop(s?.35:.18,'#1616158d');g.addColorStop(1,'#28202800')
  rect(c,0,0,w,h,g)
 }
 function shade(a,d,x,y,theta,strength){
  const u=(a-left(d))/(right(d)-left(d)),v=d/back
  c.save()
  c.translate(w*u,h*(1-v));c.rotate(theta)
  c.scale(w*x/(right(d)-left(d)),h*y/back)
  c.globalAlpha=strength
  const g=c.createRadialGradient(0,0,.2,0,0,1)
  g.addColorStop(0,'#0c0a09ed');g.addColorStop(.6,'#120e1499');g.addColorStop(1,'#0d0e0e00')
  rect(c,-1,-1,2,2,g)
  c.restore()
 }
 for(const [a,d,,angle] of trucks){
  shade(a,d,.942,.616,angle,.72)
  shade(a,d,.695,.418,angle,.815)
  for(const x of [-1,1])for(const t of [-1,1]){
   const u=x*(width*.5-.064),v=t*(depth*.5-.055)
   shade(a+u*cos(angle)-v*sin(angle),d-u*sin(angle)-v*cos(angle),.144,.119,angle,.953)
  }
 }
 for(const [a,d,q] of readers){
  shade(a,d,.452,.476,q,.671)
  for(const u of [-.12,.12])shade(a,d+u,.217,.107,0,.87)
 }
}
export function asphalt(group,B){
 const mat=lit(sheet(576,1536,pavement),'asphalt')
 mat.userData.pavement=true
 const lot=batch(T,mat)
 lot.poly([[left(0),.026,0],[right(0),.026,0],[right(back),.026,-back],[left(back),.026,-back]],0xffffff)
 const mesh=lot.mesh('Brattle · weathered asphalt and contact shadows')
 mesh.castShadow=false
 group.add(mesh)
 B.frame(0,0).panel((left(0)+right(0))*.5,-.331,0,right(0)-left(0),.357,0x4d4a49)
 // Street end trench drain.
 const f=B.frame(8.974,-.416)
 f.block(0,.023,0,.682,.009,.27,0x282628)
 for(const t of [-.134,0,.134])f.block(0,.03,t,.694,.009,.014,0x777068)
 for(let i=-9;i<=9;i++)f.block(i*.037,.031,0,.016,.007,.251,0x6c675e)
}
