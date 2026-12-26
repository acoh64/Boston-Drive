// Small illustrated street elevations for the indoor guide. Draw once at
// double density. Nothing here depends on the WebGL context or a network.
import {manrayPrint} from './manray/print.js'
import {sojubaPrint} from './sojuba/print.js'
import {phoenixPrint} from './phoenix/print.js'
import {libraryPrint} from './library/print.js'
import {brattlePrint} from './brattle/print.js'
import {brothersPrint} from './brothers/lettering.js'
import {aquariumPrint} from './aquarium/print.js'
const ink='#10192a',wine='#702e3c',sky='#5778ad',snow='#fff0c5',gold='#ffb63f',steel='#3a5169',mint='#71cbaf'
const {sin,cos,PI}=Math
const bars={
 pub:['BEACON HILL PUB','#bd3032','#f2e183','#9b4b38'],
 tasty:['TASTY BURGER','#bb3135','#fff3d3','#884330'],
 jfk:['TASTY BURGER','#bb3135','#fff3c4','#647c94'],
 van:['TASTY BURGER','#f0453d','#fff6d9','#e1af79'],
 backbay:['TASTY BURGER','#bc2535','#fff5bf','#4b5d76'],
 burren:['THE BURREN','#113e34','#fbc64e','#843e3d'],
 sinclair:['THE SINCLAIR','#192539','#f8e7b1','#495574'],
 harp:['THE HARP','#174745','#f5d366','#8c7a68'],
 regina:['REGINA','#dd3827','#fef5b5','#633b3b'],
 santarpios:['SANTARPIO’S','#b63229','#ffefb5','#874333'],
 kong:['HONG KONG','#bd2a2a','#ffe18b','#894639'],
 spice:['5 SPICES HOUSE','#252026','#ffe389','#963f2c'],
 berry:['BerryLine','#af3663','#ffece1','#8d5f4c'],
 central:['DUNKIN’','#223234','#efce93','#a89b83'],
 dunkin:['DUNKIN’','#fff5df','#fc6926','#925e49'],
 pru:['DUNKIN’','#fff2de','#fa6e1a','#6a7494'],
 dot:['DUNKIN’','#fff2df','#fc7225','#784940']
}
const cache=new Map()
export function elevation(id){
 if(cache.has(id))return cache.get(id)
 const canvas=document.createElement('canvas')
 canvas.width=328;canvas.height=248;canvas.setAttribute('aria-hidden','true')
 const c=canvas.getContext('2d')
 c.scale(2,2)
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function poly(color,...pts){
  c.beginPath()
  for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.closePath();c.fillStyle=color;c.fill()
 }
 function ring(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
 }
 function words(txt,x,y,w,size,color,style='bold',family='Digits'){
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font=style+' '+size+'px '+family+', sans-serif'
  c.fillText(txt,x,y,w)
 }
 function haze(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
 }
 function beam(x,y,w,h,tint='#ffad39'){
  const g=c.createRadialGradient(x,y,0,x,y,w)
  g.addColorStop(0,tint+'77');g.addColorStop(1,tint+'00')
  c.save();c.translate(x,y);c.scale(1,h/w);box(-x-w,-y-w,w*2,w*2,g);c.restore()
 }
 function glass(x,y,w,h,k,lit=false){
  box(x-1,y-1,w+2,h+2,ink)
  box(x,y,w,h,lit?haze(y,h,snow,'#ffb65e','#b44d30'):haze(y,h,'#4c7fa2','#223953','#1b273f'))
  for(let j=1;j<k;j++)box(x+w*j/k-.8,y,1.6,h,ink)
  box(x,y+h*.337,w,1.5,ink)
 }
 function marquee(txt,x,y,w,h,bg,tone,italic=false){
  box(x-2,y-2,w+4,h+5,ink)
  box(x,y,w,h,bg)
  box(x,y,w,1.2,snow+'9a')
  box(x,y+h-1.1,w,1.1,'#0004')
  words(txt,x+w/2,y+h*.514,w-7,h*.855,tone,'normal',italic?'Race':'Digits')
 }
 const key=[...id].reduce((a,b)=>a+b.charCodeAt(0),29),skyline=['#29396b','#41528c','#163357','#13486b'][key%4]
 box(0,0,164,124,haze(0,84,skyline,key%2?'#cb7893':'#f49765','#ffd56a'))
 const moon=key%2?138:24
 ring(moon,18,9,snow)
 for(let j=0;j<19;j++){
  const x=(j*31+key)%164
  ring(x,(19*j+key)%42,j%3?.55:.97,snow)
 }
 for(let j=0;j<=11;j++){
  const x=j*16-6,y=31+12*(j%3)+sin(key+j*4)*6
  box(x,y,18,82,j%2?steel:'#1d3147')
  for(let k=0;k<5;k++)if(k+j%3!==2)box(x+6,y+5+6*k,4,3,k%2?'#9c7560':gold)
 }
 box(0,97,164,28,haze(97,27,'#233446','#425270','#18243c'))
 box(0,103,164,2,'#7b8492')
 function dome(x,y,r,color){
  ring(x,y,r,color)
  box(x-r,y,2*r,19,steel)
  for(let i=-2;i<=2;i++){
   const a=x+i*r*.35
   box(a-1,y+2,2,10,snow)
  }
  box(x-r-4,y,r*2+8,3,snow)
 }
 if(id==='manray')manrayPrint({c,box,poly,ring,glass,words,beam,haze})
 else if(id==='sojuba')sojubaPrint({c,box,poly,ring,glass,words,beam,haze})
 else if(id==='phoenix')phoenixPrint({c,box,poly,ring,glass,words,beam,haze})
 else if(id==='library')libraryPrint({c,box,poly,ring,glass,words,beam,haze})
 else if(id==='brattle')brattlePrint({c,box,poly,ring,glass,words,beam,haze})
 else if(id==='brothers')brothersPrint({box,poly,ring,glass,words,beam})
 else if(id==='aquarium')aquariumPrint({c,box,poly,ring,glass,words,beam,haze})
 else if(id==='spice'){
  box(16,9,132,91,'#884439')
  for(let i=0;i<18;i++){
   box(16,9+i*5,132,.6,'#e29d6754')
   for(let j=0;j<10;j++)box(16+(i%2?0:7)+j*13,9+i*5,.6,5,'#e29d6770')
  }
  for(const x of [27,98]){
   glass(x,17,39,29,1,true)
   for(const u of [x,x+31])glass(u,17,8,29,1)
   box(x-3,46,45,2,snow)
   poly(snow,x+16,15,x+14,10,x+26,10,x+24,15)
  }
  box(14,48,136,55,'#523936')
  box(21,60,122,32,ink)
  for(const x of [24,99])glass(x,64,41,27,2,true)
  for(const x of [25,45,100])box(x,76,18,7,'#ba2722')
  for(const x of [25,45])box(x,84,18,6,snow)
  glass(72,64,20,36,1)
  words('546',82,68,13,6,snow)
  ring(82,83,4,snow);ring(82,83,3,ink)
  marquee('5 SPICES HOUSE',19,46,126,17,ink,snow)
  for(const x of [38,82,126]){ring(x,64,1.2,snow);beam(x,64,10,15)}
 }else if(id==='tennis'){
  dome(84,41,17,'#ecd2a3')
  for(const x of [22,142]){
   box(x-1,22,2,62,ink)
   box(x-13,18,26,9,ink)
   for(let j=-2;j<=2;j++){ring(x+4.7*j,22,1.97,snow);beam(x,23,23,27,snow)}
  }
  box(0,58,164,65,'#438266')
  poly(ink,0,45,164,45,164,66,0,66)
  for(let i=0;i<6;i++)box(i*31+3,42,1.4,24,steel)
  poly(snow,43,68,121,68,164,116,0,116)
  poly('#2b67ae',44,69,120,69,161,114,3,114)
  poly(snow,53,69,55,69,28,116,25,116)
  poly(snow,109,69,111,69,139,116,136,116)
  box(45,78,74,1,snow);box(37,96,90,1.4,snow);box(81,78,2,18,snow)
  box(21,74,122,11,'#131e309d');box(21,73,122,1.6,snow)
  box(20,71,2,17,ink);box(142,71,2,17,ink)
  marquee('MIT CLUB TENNIS',26,38,113,20,'#a51e3b',snow)
  ring(121,83,6.9,'#d7eb51');beam(121,83,12,12,'#d7eb51')
 }else if(id==='quincy'||id==='infinite'){
  const mit=id==='infinite'
  dome(82,mit?36:34,mit?33:21,mit?'#ccae89':'#409d8e')
  if(!mit){
   box(80,6,4,13,mint);ring(82,5.5,3,gold)
   box(76,14,12,4,'#bee4c7')
  }
  box(14,53,136,42,'#b18769')
  for(let i=0;i<6;i++)glass(13+i*25,63,13,26,2,true)
  box(23,48,118,52,'#6b4d4c')
  for(let i=0;i<5;i++)glass(35+i*20,61,15,32,2,true)
  box(29,49,106,15,'#ceae89')
  box(20,46,124,4,snow)
  if(mit){
   box(19,35,126,14,'#d6ba9b')
   box(16,33,132,3,snow)
  }else{
   poly('#ceb195',18,46,82,24,146,46)
   poly(snow,14,47,82,21,150,47,140,47,82,25,26,47)
   ring(82,37,5,ink);ring(82,37,3,snow)
  }
  for(const x of [30,50,70,90,110,130]){
   box(x,64,5.5,31,snow)
   box(x+5,64,2,31,'#947459')
   for(const y of [61,93])box(x-2,y,10.5,3,snow)
  }
  words(mit?'M  I  T':'QUINCY MARKET',82,56,93,mit?16:13,'#503324')
  for(let j=0;j<4;j++)box(24-j*3,96+j*2,116+j*6,2,j%2?'#896f64':'#d6bb91')
 }else if(id==='fenway'){
  for(const x of [27,129]){
   for(let j=0;j<3;j++)box(x+5*j,16,1,27,ink)
   box(x-13,9,37,14,ink)
   for(let j=0;j<12;j++)box(x-11+j%6*5.7,11+Math.floor(j/6)*5,4,4,snow)
   beam(x+5,16,31,21)
  }
  box(12,33,141,64,'#934f41')
  box(9,32,147,4,'#db8e55')
  for(let j=0;j<11;j++){
   box(16+j*12.3,41,8,43,'#4a2832')
   glass(16+j*12.3,43,8,21,1,j%3!==0)
  }
  words('FENWAY PARK',82,72,112,16,snow)
  box(11,79,142,20,'#144a42')
  for(let i=0;i<6;i++)glass(20+i*22,82,14,17,2,i===2||i===3)
  marquee('GATE  A',62,81,39,12,'#a3372e',snow)
 }else if(id==='north'){
  for(let i=0;i<2;i++){
   const x=i?102:4
   box(x,17+i*7,55,82,'#202d44')
   for(let k=0;k<9;k++)for(let j=0;j<5;j++)box(x+4+j*10,21+i*7+k*7,7,4,(j+k*3)%5===0?gold:sky)
  }
  box(41,34,82,65,'#536779')
  glass(44,37,76,61,9,true)
  box(41,34,82,4,snow)
  marquee('TD GARDEN',32,48,100,20,'#123f39',gold)
  marquee('NORTH STATION',25,78,114,14,ink,snow)
 }else{
  const [title,sign,color,wall]=bars[id]??[id.toUpperCase(),ink,gold,steel]
  const coffee=['dunkin','pru','dot','central'].includes(id)
  const burger=['tasty','jfk','van','backbay'].includes(id)
  const neon=['kong','harp','regina','pub','santarpios'].includes(id)
  const accent=coffee?'#e32470':neon?'#ff6755':color
  const r=key%4,h=coffee?24:18+r*6
  box(17,h,130,82,wall)
  for(let i=1;i<34;i++)box(27+(key+i*31)%107,h+((i*17)%61),7,2,'#14142322')
  box(13,h-4,138,5,ink);box(12,h-4,139,1.5,accent)
  for(let j=0;j<5;j++){
   const x=28+j*23
   glass(x,h+6,14,14+r%3,2,j===r||j===4-r%2)
   box(x-2,h+21+r%3,18,2,'#d6a071')
  }
  box(24,54,116,46,sign)
  for(const x of [28,94])glass(x,65,42,31,4,true)
  glass(73,64,18,35,2,false)
  for(let j=0;j<9;j++){
   const x=32+(j*29+key)%95
   if(Math.abs(x-82)>12)box(x,88,5,8,'#753734')
  }
  if(id==='van'||id==='dot'){
   box(9,46,146,21,ink)
   for(let k=0;k<20;k++)box(12+7*k,48,5,16,k%2?snow:sign)
  }
  if(id==='pub'||id==='regina'||id==='burren'||id==='berry'){
   poly(sign,23,59,141,59,151,72,13,72)
   for(let i=0;i<16;i++){
    box(13+8.6*i,71,8.62,5,sign);ring(17.3+8.6*i,75,4.28,sign)
    if(id==='regina'&&i%2===0)box(13+i*8.6,69,8.62,4,'#ffca7a')
   }
  }
  if(burger){
   box(24,59,116,4,'#fff2bd')
   box(22,65,120,3,'#f04235')
   poly(ink,28,32,82,39,136,32,136,66,82,60,28,66)
   poly(sign,31,35,82,42,133,35,133,63,82,57,31,63)
   words(title,82,50,93,18,color,'normal','Race')
  }else if(coffee){
   marquee(title,27,38,110,26,sign,color)
   words('DONUTS',82,59,62,9,accent)
  }else{
   marquee(title,22,43,120,22,sign,color,id==='berry'||id==='regina')
  }
  if(neon||id==='sinclair'){
   const v=id==='kong'?'LOUNGE':id==='regina'||id==='santarpios'?'PIZZA':id==='sinclair'?'MUSIC':'PUB'
   box(10,17,15,52,ink)
   box(11,18,13,50,accent)
   box(12,19,11,48,sign)
   for(let i=0;i<v.length;i++)words(v[i],17.5,44+(i-(v.length-1)/2)*46/v.length,9,48/v.length,snow)
   beam(17,44,21,47,'#ff5e37')
  }
  if(id==='kong')for(let j=0;j<7;j++){
   const x=31+17*j
   box(x-1,66,2,8,ink);ring(x,75,5,'#eb4434');ring(x,74,2,gold)
  }
  if(id==='sinclair'){
   for(let i=0;i<20;i++)ring(26+i*5.9,64,1.4,gold)
   marquee('LIVE TONIGHT',37,68,90,12,snow,ink)
  }
  if(id==='berry'){
   poly('#ec91bc',19,62,13,50,27,50);ring(20,46,8,snow);ring(23,39,5,snow);ring(24,35,2.7,wine)
  }
  if(id==='jfk'){
   ring(128,22,13,'#1758a9');words('P',128,23,16,21,snow)
  }
 }
 // Shafts of reflected light are deliberately broken by paving seams.
 const neon=bars[id]?.[1]||mint
 for(let j=0;j<44;j++){
  const x=(j*73+key)%153
  box(x,105+j%5*3,3+j%11,.7,j%3===0?snow+'85':neon+'86')
 }
 for(const [x,y]of [[10,69],[154,47]]){
  box(x-1,y,2,105-y,ink)
  ring(x,y,4,snow);box(x-4,y-5,8,1,ink);beam(x,y,15,17)
  box(x-2,99,4,6,ink)
 }
 const side=key%3===0?25:130
 for(const x of [side,side+10]){
  ring(x,86.5,3.1,ink)
  poly(ink,x-2,89,x+2,89,x+4,97,x+2,98,x+3,105,x+1,105,x,98,x-1,105,x-3,105,x-2,98,x-4,97)
 }
 cache.set(id,canvas)
 return canvas
}
