// Original vector paint on one shared sheet. A streamed station owns only
// vertex data. Its artwork, including tiny pump instructions and LED prices,
// is reused by every other station with the same equipment or supplier.
import * as T from 'three'
import {staticTexture} from '../staticBuffers.js'
import {ink,rect} from '../panels.js'
import {lots} from './lots.js'

// Canopy face, lower reveal, stripe, pedestal, sign proportions.
export const palette={
 Shell:[0xffca08,0xd91c20,0xfff8db,0xd71920,1.08],
 Mobil:[0xf3f4ee,0x084395,0x2776c6,0x144897,2.91],
 Sunoco:[0x074185,0x09275c,0xffd015,0x134990,2.62],
 Gulf:[0xf67822,0x092965,0xfff1d7,0xec6513,1.04],
 Speedway:[0xfffdf5,0xbb1928,0xe5333c,0xc51628,3.28],
 'Cumberland Farms':[0xf6f9f2,0x1376a7,0x73ba42,0x116db1,3.42],
 Irving:[0xf2fcfa,0x073477,0x1b79b9,0x174889,1.72],
 CITGO:[0xf1f3f3,0xd62024,0x1b3e88,0x183676,1.17],
 'AL Prime Energy':[0xdf2527,0x253766,0xe8ecf0,0xc42423,2.86],
 Global:[0x114684,0xf4f5ed,0xd63228,0xc33123,3.05],
 Titan:[0x132848,0x9b1a29,0xe5a719,0x1e4573,3.12],
 'Stop & Shop':[0x7a4296,0x3b215b,0x80be40,0x643d85,3.03],
 Nouria:[0xfefefd,0x197e94,0x8cc445,0x156f87,3.13],
 'Belmont Street Gas':[0x2a4352,0x102532,0xeec336,0x173345,3.02],
 'Pearl Street Gas':[0xedf1e9,0x137253,0xe6ad28,0x137253,3.03],
 'John & Nick’s':[0x9d1d1e,0x3d3d38,0xf7df9d,0xb22e25,3.12],
 'Fresh Pond Gas':[0x124c6f,0xf2f0e4,0x39aabc,0x175674,3.14],
 'Sam’s Gas':[0x175246,0xefe6bb,0xb22529,0x114638,2.9],
 'Jack’s Gas':[0xf3e6bf,0x1c476d,0xad2129,0xb3322b,2.9],
 'Junior’s':[0x115489,0x202e37,0xed951f,0x184e7e,2.99],
 'Broadway Gas':[0xeae7d9,0x243862,0xcc3532,0x344d7c,3.04],
 'Southie Gas':[0xf3f4ec,0x17432f,0x349463,0x236940,3.15]
}
const white='#fffef8',red='#db1c25',blue='#003e8d',gold='#ffd01d',black='#10191d'
function circle(c,x,y,r,col){
 c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=col;c.fill()
}
function polygon(c,p,col){
 c.beginPath()
 for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 c.closePath();c.fillStyle=col;c.fill()
}
// Normalized artwork is 160 units high. Behind each plate is a physical
// edge or a painted metal fascia. Leave the unused parts transparent.
function logo(c,brand,w){
 const m=w*.5
 switch(brand){
 case 'Shell':{
  const shell=(r,b,col)=>{
   c.beginPath();c.moveTo(m-10,b)
   c.lineTo(m-38,b);c.lineTo(m-r,85)
   c.bezierCurveTo(m-r,17+(75-r),m-28,81-r,m,81-r)
   c.bezierCurveTo(m+28,81-r,m+r,17+(75-r),m+r,85)
   c.lineTo(m+38,b);c.lineTo(m+10,b)
   c.quadraticCurveTo(m,b+7,m-10,b)
   c.fillStyle=col;c.fill()
  }
  shell(79,154,white);shell(75,150,red);shell(65,138,gold)
  for(const sign of [-1,1]){
   for(const [x,y,t]of [[60,49,30],[41,23,21],[15,12,9]]){
    polygon(c,[m+sign*(t-3),143,m+sign*(x-2),y,m+sign*(x+4),y,m+sign*t,143],red)
   }
  }
  break
 }
 case 'Sunoco':{
  polygon(c,[6,80,m,4,w-6,80,m,156],blue)
  polygon(c,[21,80,m,11,w-21,80,m,149],gold)
  polygon(c,[4,133,44,101,47,112,w-76,19,w-82,5,w-6,7,w-49,54,w-51,39,50,134,58,146],red)
  rect(c,21,42,w-42,73,blue);rect(c,26,46,w-52,65,gold)
  ink(c,'SUNOCO',m,82,0,w-66,blue,'italic 900 78px Arial')
  break
 }
 case 'Gulf':
  circle(c,m,80,78,white);circle(c,m,80,74,'#113c77');circle(c,m,80,68,'#ff7d22')
  rect(c,m-70,53,140,54,white)
  ink(c,'Gulf',m,83,0,127,'#073675','900 57px Arial')
  break
 case 'Mobil':{
  const parts=[['M',70,123],['o',186,107],['b',291,108],['i',363,42],['l',414,47]]
  for(const [letter,x,lim] of parts)ink(c,letter,x,90,0,lim,letter==='o'?red:'#06459a','900 162px Arial')
  break
 }
 case 'Speedway':{
  rect(c,7,17,122,126,red,19)
  ink(c,'S',67,84,0,112,white,'italic 900 132px Arial')
  for(const y of [48,57,66])rect(c,11,y,48,4,red)
  for(const y of [95,104,113])rect(c,68,y,56,4,red)
  ink(c,'Speedway',w*.621,86,0,w-148,'#c91825','italic 900 93px Arial')
  break
 }
 case 'CITGO':{
  rect(c,8,3,w-16,155,white,4)
  polygon(c,[m,7,m+63,111,m-63,111],red)
  polygon(c,[m,7,m,80,m-63,111],'#f34226')
  polygon(c,[m,80,m+63,111,m-63,111],'#aa1623')
  ink(c,'CITGO',m,135,0,w-27,'#143a79','900 42px Arial')
  break
 }
 case 'Irving':
  rect(c,6,12,w-12,137,'#f8f9f7',4)
  rect(c,10,16,w-20,128,blue,3)
  rect(c,13,19,w-26,122,white)
  rect(c,15,21,18,118,'#c4222d');rect(c,w-33,21,18,118,'#c4222d')
  ink(c,'IRVING',m,84,0,w-74,'#093f8c','900 78px Arial')
  break
 case 'Cumberland Farms':
  for(let j=0;j<3;j++){
   c.save();c.translate(61+25*j,78);c.rotate(-.64+j*.49)
   c.beginPath();c.ellipse(0,0,23,52,0,0,Math.PI*2)
   c.fillStyle=['#1a8bac','#79ba42','#056b92'][j];c.fill();c.restore()
  }
  ink(c,'cumberland',w*.61,55,0,w-156,'#1573a2','bold 83px Arial')
  ink(c,'farms',w*.61,118,0,w-171,'#68a532','bold 80px Arial')
  break
 case 'Stop & Shop':
  for(const [i,col]of ['#e12c50','#f69628','#8db93b','#b1519d'].entries()){
   c.beginPath();c.ellipse(53+i*19,50+i*12,44-i*2,26,-.58,0,Math.PI*2)
   c.fillStyle=col;c.fill()
  }
  ink(c,'STOP & SHOP',w*.636,84,0,w-153,white,'900 71px Arial')
  break
 case 'Nouria':
  ink(c,'nouria',m,87,0,w-10,'#147484','bold 148px Arial')
  c.beginPath();c.ellipse(w*.741,24,27,12,-.61,0,Math.PI*2);c.fillStyle='#92c53e';c.fill()
  break
 case 'Global':
  ink(c,'GLOBAL',m,85,0,w-10,white,'italic 900 107px Arial')
  polygon(c,[22,129,w-28,129,w-56,145],red)
  break
 case 'AL Prime Energy':
  ink(c,'AL PRIME',m,65,0,w-18,white,'italic 900 91px Arial')
  rect(c,8,111,w-16,39,'#162f69')
  ink(c,'E  N  E  R  G  Y',m,133,33,w-34)
  break
 default:{
  const [bg,,trim]=palette[brand],dark=bg<0xc00000
  const text=brand.replace(' Street Gas',' Street').replace(' Gas','').toUpperCase()
  const word=dark?white:'#193457',line='#'+trim.toString(16).padStart(6,'0')
  rect(c,6,8,w-12,8,line)
  ink(c,text,m,65,0,w-15,word,brand==='Titan'?'italic 900 100px Arial':'bold 88px Georgia')
  ink(c,brand==='Titan'?'G A S   •   C A R   W A S H':'G A S   &   S E R V I C E',m,130,33,w-28,word)
 }
 }
}

function rates(c,w,h,cents){
 rect(c,0,0,w,h,'#172127')
 const grade=['Regular','Plus','Premium']
 const pattern=[63,6,91,79,102,109,125,7,127,111]
 function number(x,y,n,color){
  const segments=[[4,0,23,4],[27,4,4,21],[27,29,4,21],[4,50,23,4],[0,29,4,21],[0,4,4,21],[4,25,23,4]]
  for(let i=0;i<7;i++){
   const [u,v,a,b]=segments[i]
   rect(c,x+u,y+v,a,b,pattern[n]&(1<<i)?color:'#362628',1.2)
  }
 }
 for(let j=0;j<3;j++){
  const y=5+66*j,col=j===2?'#80ffb0':'#ff533b',n=cents+[0,40,70][j]
  rect(c,4,y,w-8,62,'#0b1113')
  ink(c,grade[j],65,y+32,27,113,white)
  number(130,y+4,Math.floor(n/100),col);circle(c,167,y+54,3.1,col)
  number(175,y+4,Math.floor(n/10)%10,col)
  number(212,y+4,n%10,col)
  ink(c,'$',267,y+18,25,22,col);rect(c,253,y+31,26,2,col)
  ink(c,'GAL',267,y+45,15,32,col)
 }
}
function terminal(c,w,h){
 rect(c,0,0,w,h,'#202831')
 rect(c,10,9,w-20,82,'#b5cebd',3)
 for(const [j,s]of ['THIS SALE','GALLONS'].entries()){
  ink(c,s,23,33+36*j,17,105,black,'bold','left')
  ink(c,'0.00'+(j?'0':''),w-24,33+36*j,0,118,'#183533','32px Menlo','right')
 }
 rect(c,30,104,w-60,124,'#0c111a',7)
 rect(c,38,110,w-76,112,'#1e4d70',2)
 rect(c,38,110,w-76,36,'#6695a4')
 ink(c,'WELCOME',w/2,130,22,w-88)
 ink(c,'Pay at pump',w/2,172,29,w-88);ink(c,'Insert card to begin',w/2,201,16,w-90)
 for(let j=0;j<4;j++)for(const u of [6,w-25])rect(c,u,113+28*j,19,18,'#b9c2c5',3)
 for(let j=0;j<4;j++)for(let k=0;k<3;k++){
  rect(c,35+28*k,241+j*20,24,17,'#9fa9ac',2)
  ink(c,'123456789*0#'[3*j+k],47+28*k,251+20*j,14,19,black)
 }
 for(let j=0;j<3;j++)rect(c,119,241+j*27,20,24,[red,gold,'#599d47'][j],2)
 rect(c,174,249,110,22,'#0e1519',3)
 rect(c,177,254,104,7,'#6bc392')
 ink(c,'CREDIT  /  DEBIT',229,291,15,115)
 rect(c,176,310,109,6,'#7a8385')
}
function gradeKeys(c,w,h){
 rect(c,0,0,w,h,black)
 for(let j=0;j<3;j++){
  const x=6+j*116
  rect(c,x,6,106,96,['#faed4e','#ffca32','#ffb02c'][j],4)
  ink(c,['REGULAR','PLUS','PREMIUM'][j],x+53,22,16,92,black)
  ink(c,[87,89,93][j],x+53,61,58,91,black)
  ink(c,'P U S H',x+53,92,13,85,black)
 }
}

export function paint(){
 const size=2048,canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const c=canvas.getContext('2d'),plates=new Map()
 let x=5,y=5,line=0
 function plate(key,w,h,draw){
  if(plates.has(key))return
  if(x+w>size-5){x=5;y+=line+10;line=0}
  if(y+h>size-5)throw Error('Forecourt artwork exceeds the shared sheet')
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
  draw(c,w,h)
  c.restore()
  const l=(x+.45)/size,r=(x+w-.45)/size,b=1-(y+h-.45)/size,t=1-(y+.45)/size
  plates.set(key,[l,b,r,b,r,t,l,t])
  x+=w+10;line=Math.max(line,h)
 }
 for(const [brand,p]of Object.entries(palette)){
  const w=Math.round(p[4]*160)
  plate(brand,w,160,c=>logo(c,brand,w))
 }
 for(let n=319;n<379;n+=10)plate(n,292,204,(c,w,h)=>rates(c,w,h,n))
 plate('screen',324,336,terminal)
 plate('grade',354,108,gradeKeys)
 plate('warning',240,94,(c,w,h)=>{
  rect(c,0,0,w,h,'#fcf3db')
  rect(c,3,3,w-6,32,'#b41d29')
  ink(c,'NO SMOKING',120,21,24,216)
  ink(c,'STOP ENGINE',120,54,24,219,black)
  ink(c,'KEEP FLAME AWAY',120,79,16,213,black)
 })
 plate('ice',139,89,(c,w,h)=>{
  rect(c,0,0,w,h,'#f5ffff')
  ink(c,'ICE',70,48,71,121,'#21659e')
 })
 plate('wash',328,86,(c,w,h)=>{
  rect(c,0,0,w,h,'#0d3276')
  ink(c,'CAR WASH',164,45,59,314)
 })
 plate('coffee',140,179,(c,w,h)=>{
  rect(c,0,0,w,h,'#ffdb87')
  rect(c,3,3,w-6,h-6,'#994229')
  ink(c,'ICED',70,23,37,122,'#ffdb87')
  ink(c,'COFFEE',70,52,32,118)
  polygon(c,[34,83,101,83,93,160,43,160],'#fbd8aa')
  polygon(c,[39,86,95,86,88,153,47,153],'#a56c46')
  for(const x of [48,70])rect(c,x,90,18,19,'#f6f0d7aa',4)
  polygon(c,[68,87,72,65,80,65,76,87],'#f9874e')
  rect(c,29,77,76,8,white,3)
 })
 plate('inspection',140,179,(c,w,h)=>{
  rect(c,0,0,w,h,white)
  rect(c,4,4,w-8,h-8,'#124278')
  ink(c,'MASSACHUSETTS',70,22,20,115)
  circle(c,70,78,43,white)
  circle(c,70,78,37,'#299555')
  polygon(c,[42,81,50,72,62,83,87,54,98,64,63,102],white)
  ink(c,'VEHICLE',70,136,27,117)
  ink(c,'INSPECTION',70,159,20,117)
 })
 for(let i=1;i<=28;i++)plate('bay'+i,58,59,c=>ink(c,i,29,33,53,53))
 for(const label of new Set([...lots.map(q=>q.store?.label).filter(Boolean),'FULL SERVICE','SELF SERVICE','OPEN','Allston Car Wash','VACUUM'])){
  plate('title'+label,307,59,c=>ink(c,label,153,32,48,301,white))
 }
 const tex=staticTexture(new T.CanvasTexture(canvas))
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const material=new T.MeshBasicMaterial({map:tex,vertexColors:true,alphaTest:.32,side:T.FrontSide})
 function put(B,key,f,a,y,d,width,height,tint=0xffffff){
  const u=plates.get(key),l=a-width*.5,r=a+width*.5
  if(!u)throw Error('Missing pump artwork '+key)
  B.poly([f.p(l,y,d),f.p(r,y,d),f.p(r,y+height,d),f.p(l,y+height,d)],tint,0,u)
 }
 return {put,material}
}
