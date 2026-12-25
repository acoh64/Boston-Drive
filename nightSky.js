import * as T from 'three'
import {random} from './roads.js'

// Separate the camera panorama from the low-resolution reflection map.
// The skyline in the latter is only seen as glints on glass, chrome and water.
export function nightSky(){
 const r=random(19283)
 function panorama(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
 }
 function texture(c){
  const tex=new T.CanvasTexture(c.canvas)
  tex.colorSpace=T.SRGBColorSpace
  tex.mapping=T.EquirectangularReflectionMapping
  return tex
 }
 const w=2048,h=1024,c=panorama(w,h)
 const gradient=c.createLinearGradient(0,125,0,529)
 for(const [p,col] of [[0,'#030716'],[.4,'#081129'],[.72,'#102142'],[.87,'#20355a'],[.942,'#344667'],[1,'#785365']])gradient.addColorStop(p,col)
 c.fillStyle=gradient;c.fillRect(0,0,w,h)
 function glow(x,y,size,c0,c1,c2){
  const g=c.createRadialGradient(x,y,0,x,y,size)
  g.addColorStop(0,c0);g.addColorStop(.24,c1);g.addColorStop(1,c2)
  c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2)
 }
 for(let n=0;n<1600;n++){
  const x=w*r(),y=r()*465,a=r()**3*(1-Math.max(0,y-350)/120)
  c.fillStyle='rgba(220,235,255,'+(.09+a*.8)+')'
  c.fillRect(x,y,.64+a*.82,.6+a*.62)
 }
 // Faint, layered decks of high cloud and warm skyglow over downtown.
 for(let n=0;n<38;n++){
  let x=r()*w,y=285+r()*229
  c.save();c.scale(1,.3)
  for(let j=0;j<28;j++){
   x+=(r()-.5)*89;y+=(r()-.49)*9
   const rad=17+78*r()
   const warm=y>450
   for(const u of [x-w,x,x+w]){
    if(u< -rad||u>w+rad)continue
    glow(u,y/.3,rad,warm?'#f6aa7509':'#acbbdc07',warm?'#e0948007':'#b0bfdc04','#9087ca00')
   }
  }
  c.restore()
 }
 const x=w*.429,y=439
 glow(x,y,158,'#accfff54','#8abaff25','#3e6bff00')
 glow(x,y,34,'#effaffaa','#d5eaff44','#7abfff00')
 c.save()
 c.beginPath();c.arc(x,y,4.6,0,2*Math.PI);c.clip()
 c.fillStyle='#fdf9eb';c.fillRect(x-5,y-5,10,10)
 for(let n=0;n<30;n++)glow(x-4+r()*8,y-4+r()*8,1+r()*2,'#647d9b4a','#5e739b24','#7995af00')
 c.restore()
 c.fillStyle='#10121d';c.fillRect(0,532,w,h)
 // Break up the regular canvas gradient dither when magnified in the sky.
 const region=c.getImageData(0,140,w,390)
 for(let k=0;k<region.data.length;k+=4){
  const d=(r()-.5)*2.4
  for(let j=k;j<k+3;j++)region.data[j]+=d
 }
 c.putImageData(region,0,140)
 const env=panorama(512,256)
 env.drawImage(c.canvas,0,0,512,256)
 for(let i=0;i<75;i++){
  const top=97+r()*28,xx=r()*512,wide=4+r()*17
  env.fillStyle=['#111628','#1c2130','#0d1223'][i%3]
  env.fillRect(xx,top,wide,152-top)
  for(let j=top+2;j<135;j+=3)for(let k=xx+1;k<xx+wide;k+=3){
   if(r()<.35){
    env.fillStyle=['#ffce88','#ffe3bf','#a9d1ee','#816656'][Math.floor(r()*4)]
    env.fillRect(k,j,1.8,1.5)
   }
  }
 }
 env.fillStyle='#131627';env.fillRect(0,143,512,113)
 for(let i=0;i<38;i++){
  const u=r()*512
  env.fillStyle=i%5?'#ffcf7e':'#bde4ff'
  env.fillRect(u,123,2,1.8)
  env.fillStyle=i%5?'#88502a':'#536f87'
  env.fillRect(u-.2,146,2.4,12*r())
 }
 return {background:texture(c),environment:texture(env)}
}
