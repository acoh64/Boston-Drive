import {rect} from '../../panels.js'
import {condensed} from './lettering.js'

// Original line work for the painted brick wall behind FastLane.
// Build a long streetscape out of the dome, the bridge over the Charles,
// scullers, a city bike, a clock and the red-brick houses of Cambridge.
export function cambridge(c,width,height){
 c.save()
 c.scale(width/1800,height/532)
 const dark='#343a37',gray='#757a73',leaf='#9ea82b',celery='#ccd95d',paper='#edece4'
 let seed=1837
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function path(points,col=dark,w=4,fill=false){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  c.stroke()
 }
 function circle(x,y,r,col=dark,w=4,fill){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2)
  if(fill){c.fillStyle=fill;c.fill()}
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function brush(text,x,y,size,max,color){
  c.save()
  c.translate(x,y);c.rotate(-.064)
  c.textAlign='center';c.textBaseline='middle'
  c.font='italic bold '+size+'px Georgia, serif'
  c.fillStyle=color;c.fillText(text,0,0,max)
  c.restore()
 }
 c.lineJoin='round';c.lineCap='round'
 rect(c,0,0,1800,532,paper)
 for(let i=0;i<24;i++)for(let j=-1;j<26;j++){
  const shade=224+Math.floor(rand()*22)
  rect(c,j*72+i%2*36,i*23,70,21,'rgb('+shade+','+(shade-1)+','+(shade-6)+')')
 }
 function tree(x,y,s){
  for(let i=0;i<6;i++){
   const u=i*2.4
   circle(x+Math.sin(u)*s*.43,y-s*(1.8+Math.cos(u)*.53),s*.572,i%2?leaf:celery,2,i%2?leaf:celery)
  }
  path([x,y,x-3,y-s*2.27],dark,5)
  for(const k of [-1,1])path([x-1,y-1.41*s,x+s*.422*k,y-1.94*s],dark,3)
 }
 function boat(x,y,w){
  path([x-w*.48,y,x+w*.49,y-5,x+w*.35,y+9,x-w*.35,y+10,x-w*.48,y],dark,3,dark)
  path([x,y-5,x,y-w*.97,x-w*.414,y-9,x-6,y-10],dark,3,celery)
  path([x+9,y-w*.762,x+7,y-15,x+.342*w,y-17,x+9,y-w*.762],gray,3,paper)
 }
 // Great Dome, front portico and scalloped terrace.
 c.save();c.translate(196,218)
 circle(0,-59,91,dark,6,paper)
 for(const s of [-1,1])for(let i=1;i<=4;i++){
  c.beginPath();c.moveTo(0,-149);c.quadraticCurveTo(s*22*i,-119,s*21*i,-59)
  c.lineWidth=3;c.strokeStyle=gray;c.stroke()
 }
 rect(c,-112,-65,224,161,paper)
 for(let i=-4;i<=4;i++){
  rect(c,i*21-6,-61,12,31,i%2?gray:dark)
  rect(c,i*21-5,-55,4,21,paper)
 }
 for(const y of [-66,-26,-17,-6,69,79,91])path([-107,y,107,y],dark,y===-6?8:4)
 for(let i=-4;i<=4;i++){
  const x=i*23
  path([x-7,67,x-6,1,x+6,1,x+9,67],dark,4,paper)
  path([x+1,5,x+2,61],gray,2)
 }
 c.restore()
 tree(53,310,61);tree(340,311,32)
 condensed(c,'MASSACHUSETTS',202,39,292,31,dark)
 brush('Charles River',203,365,51,306,gray)
 boat(326,502,87);boat(153,478,66)
 for(let i=0;i<24;i++){
  const x=rand()*343,y=425+i*4
  path([x,y,x+21+rand()*36,y],i%3?gray:leaf,2.1)
 }
 // Longfellow Bridge and two towers above a coxed shell.
 for(let i=0;i<6;i++){
  const x=441+i*141
  path([x,392,x,362,x+28,337,x+57,330,x+84,331,x+117,344,x+131,366,x+131,395],dark,6)
  rect(c,x-8,323,12,71,gray)
  for(let j=0;j<10;j++)rect(c,x+j*14,303,3,15,dark)
 }
 for(const y of [299,319,326,398])path([418,y,1291,y],dark,y===319?8:3)
 for(const x of [570,1140]){
  path([x-17,299,x-14,242,x-20,240,x-19,230,x,209,x+19,230,x+20,240,x+14,242,x+17,299],dark,4,paper)
  for(let j=-1;j<2;j++)rect(c,x-2+j*8,250,4,31,gray)
 }
 for(let j=0;j<8;j++){
  const x=667+49*j
  circle(x,429,7,dark,2,dark)
  path([x,436,x+12,453,x-7,459],dark,6)
  path([x+4,442,x-19,449,x-47,475],gray,4)
 }
 path([540,454,690,462,1093,458,1185,451,1110,470,623,475,540,454],dark,3,celery)
 brush('Cambridge',861,190,154,665,dark)
 path([545,273,676,250,891,244,1129,216],leaf,7)
 condensed(c,'B R O T H E R S',841,51,355,52,dark)
 condensed(c,'M A R K E T P L A C E',841,104,361,25,leaf)
 for(const x of [471,1216]){
  circle(x,97,62,dark,4,paper);circle(x,97,55,leaf,4)
  if(x<500){
   for(let i=0;i<12;i++){
    const a=Math.PI*i/6
    path([x+40*Math.cos(a),97+40*Math.sin(a),x+48*Math.cos(a),97+48*Math.sin(a)],dark,4)
   }
   path([x-23,79,x,97,x+37,107],dark,6)
  }else condensed(c,'1861',x,97,89,37,dark)
 }
 for(let j=0;j<5;j++){
  const x=1337+j*89,y=207+13*(j%2)
  path([x,340,x,y,x+39,y-42,x+76,y,x+76,340,x,340],dark,4,j===2?celery:paper)
  for(let k=0;k<3;k++)for(let i=0;i<2;i++){
   const A=x+13+34*i,B=y+11+35*k
   rect(c,A,B,15,23,dark);rect(c,A+3,B+4,4,8,paper)
  }
 }
 tree(1364,344,39);tree(1740,342,55)
 brush('Kendall',1535,80,89,352,dark)
 condensed(c,'S Q U A R E',1551,152,264,22,leaf)
 for(let i=0;i<2;i++){
  const x=1390+231*i,y=462
  for(const X of [x,x+121])circle(X,y,42,dark,5)
  path([x,y,x+42,y-55,x+63,y,x,y,x+63,y,x+101,y-55,x+42,y-55,x+34,y-75],leaf,6)
  path([x+121,y,x+92,y-82,x+121,y-84],dark,5)
  path([x+23,y-73,x+48,y-73],dark,6)
  circle(x+63,y,9,dark,5)
 }
 for(let i=0;i<23;i++)rect(c,0,i*23+21,1800,1.6,'#acaba546')
 c.restore()
}
