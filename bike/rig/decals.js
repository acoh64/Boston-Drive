import * as T from 'three'

// One sheet for the whole bicycle. No images, font download or live QR code.
export const skirt=[8,8,768,304],bell=[798,8,208,208],pad=[8,326,522,226]
export const shift=[544,326,216,110],down=[8,570,712,100],basket=[8,686,674,170]
export const glove=[742,570,232,146],height=[890,748,96,194],serial=[570,874,300,125]

export function transfers(){
 if(typeof document==='undefined')return null
 const page=document.createElement('canvas')
 page.width=page.height=1024
 const c=page.getContext('2d')
 const white='#f8fcff',aqua='#44d0f8',navy='#043669',blue='#0272bb',orange='#ff9e39'
 c.fillStyle='#fff'
 c.fillRect(0,0,1024,1024)
 c.textAlign='center';c.textBaseline='middle'
 function text(t,x,y,pt,w,col=white,bold=800){
  c.font=bold+' '+pt+'px Arial, sans-serif'
  c.fillStyle=col;c.fillText(t,x,y,w)
 }
 function rect(col,...a){c.fillStyle=col;c.fillRect(...a)}
 function poly(col,...pts){
  c.fillStyle=col;c.beginPath()
  for(let j=0;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1])
  c.closePath();c.fill()
 }
 function plate([x,y,w,h],bg,fn){
  c.save();c.beginPath();c.rect(x-3,y-3,w+6,h+6);c.clip();c.translate(x,y)
  rect(bg,-3,-3,w+6,h+6)
  fn(w,h);c.restore()
 }
 function logo(x,y,l,h){
  text('BLUE',x-l*.222,y,h,l*.541,aqua,900)
  text('bikes',x+l*.278,y,h,l*.451)
 }
 plate(skirt,blue,(w,h)=>{
  for(let j=0;j<3;j++)for(let i=-1;i<11;i++){
   const x=i*84,y=j*103
   poly(['#0f7fc8','#007ac0','#0068b4'][(i+1+j)%3],x,y,x+84,y,x+42,y+104)
  }
  poly(navy,0,0,171,0,29,308,0,308)
  poly(aqua,189,0,208,0,66,308,46,308)
  poly(orange,82,308,100,266,119,308)
  poly(navy,660,308,768,68,768,308)
  // A heart and wheel for the local ridership motif.
  c.fillStyle=white;c.beginPath();c.moveTo(181,218)
  c.bezierCurveTo(45,97,167,78,182,131)
  c.bezierCurveTo(215,74,299,113,181,218);c.fill()
  c.strokeStyle=blue;c.lineWidth=5
  c.beginPath();c.arc(181,155,29,0,2*Math.PI);c.stroke()
  for(let i=0;i<8;i++){
   const t=i*Math.PI/4
   c.beginPath();c.moveTo(181,155);c.lineTo(181+27*Math.sin(t),155+27*Math.cos(t));c.stroke()
  }
  text('MASSACHUSETTS',478,152,58,435)
  text('B L U E   C R O S S   B L U E   S H I E L D',477,209,22,417,white,600)
  rect(aqua,260,93,429,5)
 })
 plate(pad,navy,(w,h)=>{
  rect(blue,0,0,w,17);rect(aqua,0,16,w,6)
  logo(196,105,334,82)
  text('METRO BOSTON',188,175,25,305,aqua)
  rect(white,376,42,124,145)
  text('BIKE',438,74,26,96,navy)
  text('0617',438,124,49,111,navy,900)
  for(let i=0;i<26;i++)rect(navy,385+4*i,157,i%5<2?1:3,18)
  rect(orange,0,207,w,8)
 })
 plate(bell,navy,()=>{
  c.strokeStyle=white;c.lineWidth=8
  c.beginPath();c.arc(104,104,87,0,Math.PI*2);c.stroke()
  c.beginPath();c.arc(104,92,32,Math.PI,2*Math.PI);c.fillStyle=white;c.fill()
  poly(white,72,90,136,90,142,121,156,134,52,134,66,121)
  for(const [y,r] of [[56,7],[147,9]]){
   c.beginPath();c.arc(104,y,r,0,Math.PI*2);c.fill()
  }
 })
 plate(shift,'#19242b',(w,h)=>{
  text('−',23,34,38,32);text('+',193,34,38,32)
  for(let i=0;i<11;i++)rect(i===5?orange:white,20+i*17,87,i===5?7:3,-(i%5===0?27:14))
  poly(aqua,40,46,75,16,105,38,144,42,177,43,177,51,40,51)
 })
 plate(down,navy,()=>logo(357,58,646,107))
 plate(basket,navy,()=>{
  logo(329,83,541,132)
  rect(blue,0,0,19,170);rect(aqua,19,0,13,170)
  poly(orange,626,109,677,15,677,109)
 })
 plate(height,'#b8c8cf',()=>{
  for(let i=0;i<5;i++){
   rect(navy,7,14+i*39,28,2);rect(navy,7,32+i*39,14,2)
   text(String(8-i),62,17+i*39,29,54,navy)
  }
 })
 plate(serial,white,()=>{
  text('BOS  0617',150,43,48,261,navy)
  for(let i=0;i<77;i++)rect(navy,12+i*3.55,75,i%4<2?1:3,38)
 })
 plate(glove,'#113f3d',()=>{
  text('617',114,74,121,194,'#ffefc2',900)
  rect('#ebab44',0,3,232,7);rect('#ebab44',0,136,232,7)
 })
 const map=new T.CanvasTexture(page)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=8
 return map
}
