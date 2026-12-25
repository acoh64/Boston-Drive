// Draw original municipal vehicle markings on the existing fleet sheet.
// Labels and simulated unit numbers are selected once at dispatch.
export function responseArt(c,start,rect,line){
 const navy='#172e58',blue='#124d99',white='#f7f8f4',red='#b3211b',wine='#871815',gold='#f7cc70'
 function fill(p,color){
  c.beginPath()
  p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  c.closePath();c.fillStyle=color;c.fill()
 }
 function circle(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 function badge(x,y,w){
  c.save();c.translate(x,y);c.scale(w/80,w/56)
  for(const [s,col]of [[1,'#213953'],[.928,gold],[.814,'#153870']]){
   c.save();c.scale(s,s);fill([[0,-42],[39,-31],[31,13],[0,47],[-31,13],[-39,-31]],col);c.restore()
  }
  line('CITY',0,-19,13,white,47)
  circle(0,4,16,gold);circle(0,4,12,'#adc6db')
  rect(-6,3,12,6,navy);rect(-3,-4,5,9,navy)
  c.restore()
 }
 function life(x,y,d,ratio=1){
  c.save();c.translate(x,y);c.scale(d/91*ratio,d/91)
  for(let j=0;j<3;j++){rect(-12,-49,24,98,navy);c.rotate(Math.PI/3)}
  c.rotate(Math.PI)
  rect(-1.73,-39,3.46,76,white)
  c.beginPath();c.moveTo(-5,-32);c.bezierCurveTo(28,-25,-24,-9,-7,-2)
  c.bezierCurveTo(21,13,-8,12,-3,29);c.strokeStyle=white;c.lineWidth=3;c.stroke()
  circle(-6,-32,3,white)
  c.restore()
 }
 for(let i=0;i<3;i++){
  const town=['BOSTON','CAMBRIDGE','SOMERVILLE'][i],id=['33','1','2'][i]
  start(64+i)
  rect(0,0,256,128,white)
  if(!i){
   fill([[0,0],[256,0],[256,78],[238,39],[177,19],[0,33]],blue)
   rect(0,3,256,6,navy)
   badge(28,79,26)
   line('Boston Police',147,86,47,'#0c3268',199,'italic 900')
   line('Boston Police',146,84,47,blue,199,'italic 900')
  }else{
   badge(29,60,32)
   rect(0,5,256,4,navy);rect(0,115,256,5,navy)
   line('POLICE',147,54,72,navy,186,'italic 900')
   line(town,141,99,24,'#232c3a',155,'900')
  }
  start(67+i)
  rect(0,0,256,128,red)
  line(id,130,69,125,wine,211);line(id,128,67,125,white,211)
  start(70+i)
  rect(0,0,256,128,red)
  c.save();c.scale(1,2.45)
  line(town,129,29,46,wine,236)
  line(town,128,28,46,i?gold:white,234)
  c.restore()
  start(73+i)
  rect(0,0,256,128,white)
  if(!i){
   line('Boston',61,21,34,navy,84,'900')
   life(128,22,42,.758)
   line('EMS',190,21,33,navy,69,'italic 900')
   line('EMERGENCY',128,68,36,'#a9251a',195)
   line('AMBULANCE',128,109,37,navy,199)
  }else if(i===1){
   line('PROFESSIONAL',128,18,31,red,199)
   life(128,63,53,.636)
   line('AMBULANCE',128,109,31,navy,184,'italic 900')
  }else{
   line('AMBULANCE',128,20,26,navy,160)
   line('Cataldo',102,65,49,navy,132,'italic 900')
   life(210,55,64,.611)
   rect(42,88,121,23,navy)
   line('AMBULANCE SERVICE',104,100,16,white,111)
  }
  start(76+i);rect(0,0,256,128,white)
  const title=['Boston','PRO','Cataldo'][i]
  c.save();c.scale(1,1.732)
  line(title,61,38,44,navy,96,i===2?'italic 900':'900')
  life(132,36,55,.658)
  line('EMS',199,39,43,navy,80,'italic 900')
  c.restore()
  start(87+i);rect(0,0,256,128,i===1?white:'#931b13')
  c.save();c.scale(1,3.5)
  line((i===1?'CAMBRIDGE FIRE':town+' FIRE DEPT.'),128,20,31,i===1?wine:gold,239)
  c.restore()
  start(90+i)
  rect(0,0,256,128,white)
  life(128,65,113,.932)
 }
 start(79)
 rect(0,0,256,128,'#fff8e8')
 c.save();c.scale(1,1.23)
 line('BAY STATE',128,41,54,navy,237,'italic 900')
 rect(16,68,222,3,red)
 line('COURIER',128,86,22,red,155,'900')
 c.restore()
 start(93)
 rect(0,0,256,128,red)
 c.save();c.scale(1,1.7)
 line('KEEP BACK',128,22,34,white,211)
 line('500 FEET',128,56,36,white,196)
 c.restore()
 start(94);rect(0,0,256,128,navy)
 c.save();c.scale(1,2)
 line('POLICE',128,33,53,white,245)
 c.restore()
 start(95);rect(0,0,256,128,white)
 line('EMERGENCY',128,23,26,navy,232)
 line('9·1·1',128,81,96,wine,225)
}
