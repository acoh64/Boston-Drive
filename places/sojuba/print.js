import {channels} from './art.js'

export function sojubaPrint({c,box,poly,ring,glass,words,beam,haze}){
 const trim='#35202a',pale='#fde4be',gold='#c7a68d',ochre='#8d4932',leaf='#85ac64'
 const wall=haze(32,64,'#91432d','#aa4e2f','#632f25')
 box(5,32,154,64,wall)
 for(let j=0;j<16;j++){
  box(5,32+j*4,154,.43,'#e89e6844')
  for(let i=0;i<14;i++)box(5+11*i+5*(j%2),32+4*j,.47,4,'#f5c5a349')
 }
 for(const s of [-1,1]){
  const x=82+74*s
  box(x-3.5,27,7,70,gold)
  box(x-2.8,27,4,70,pale)
  box(x-4.5,25,9,4,trim)
  box(x-5,24,10,3,pale)
  const a=82+21*s
  poly(ochre,a,34,a,26,a+42*s,33,a+51*s,33,a+51*s,35,a,35)
  box(a-4,16,8,17,gold)
  box(a-3.4,16,5,18,pale)
  box(a-4.6,15,9.2,3,pale)
  ring(a,22,1.2,ochre)
 }
 box(65,19,34,15,wall);box(64,18,36,2,pale)
 for(let i=0;i<4;i++)box(67+7.5*i,21,6,10,i%2?gold:ochre)
 box(10,31,145,2,gold)
 box(10,33,145,1.2,trim)
 box(11,51,143,4,trim)
 for(const [x,w] of [[13,21],[38,24],[66,26],[96,24],[124,27]]){
  box(x-1,55,w+2,38,trim)
  glass(x,56,w,34,2)
  box(x+.2,60,w-.4,28,haze(61,27,'#1d0a34','#a03356','#e67453'))
  box(x+w*.5,55,1.4,34,trim)
  box(x,62,w,1.7,trim)
  if(x<124){
   box(x+2,69,w-4,6,'#295e93');box(x+5,72,w-12,2,'#93e2e7')
   box(x,78,w,5,'#9a6746');box(x,83,w,9,trim)
  }else{
   box(x+11,65,13,23,trim);box(x+12,66,11,18,'#734056')
   words('1265',x+17.5,60,11,3,pale)
   for(let j=0;j<4;j++)box(x+2-j,87+j*3,23+2*j,2,pale)
  }
 }
 box(12,35,140,16,'#341e226e')
 c.save();c.translate(53,36);c.scale(.066,.066)
 c.beginPath();channels(c);c.lineJoin='round'
 for(const [w,col] of [[80,'#265839'],[52,'#5aef7f'],[32,'#f8ffd2'],[10,'#254337']]){
  c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 c.restore()
 beam(81,44,45,31,'#94ff96')
 words('SPORTS BAR',33,44,36,6.4,'#fffbdf')
 words('GRILL',134,44,22,6.4,'#fffbdf')
 for(let i=0;i<32;i++){
  const x=13+4.41*i,y=56+6*Math.abs(Math.sin(i*.297))
  ring(x,y,1.44,'#ffcf78')
 }
 for(let j=0;j<6;j++){
  const x=20+18*j
  box(x-7,87,13,11,'#d43729')
  box(x-6,89,11,4,'#6f2436')
  for(let i=-1;i<=1;i++)box(x-2.6+i*3.1,85,3.2,7+i,leaf)
  box(x-8,90,16,10,trim)
  box(x-7,91,14,1,gold)
 }
}
