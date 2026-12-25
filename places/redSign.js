import {ink,rect} from '../panels.js'

// Original single-stroke signwriting for the diner. The two long capitals
// run over the following lowercase letters. All points in pen coordinates.
export function script(c,x,y,w,h,word='both',color='#fff9ed',weight=7){
 const first=word!=='burger',last=word!=='tasty'
 c.save();c.translate(x,y)
 c.scale(w/(first&&last?553:first?239:289),h/107)
 c.lineWidth=weight;c.lineCap='round';c.lineJoin='round';c.strokeStyle=c.fillStyle=color
 function stroke(...parts){
  c.beginPath();c.moveTo(...parts[0])
  for(const row of parts.slice(1)){
   if(row.length===6)c.bezierCurveTo(...row)
   else if(row.length===4)c.quadraticCurveTo(...row)
   else c.lineTo(...row)
  }
  c.stroke()
 }
 if(first){
  stroke([11,32],[-9,24,7,12,23,11],[49,7,81,9,92,17])
  stroke([39,17],[41,81])
  stroke([93,43],[77,26,54,49,60,63],[65,74,82,61,88,44],[86,65,93,70,106,56])
  stroke([111,67],[113,75,139,63,112,52],[84,39,110,32,122,40])
  stroke([130,60],[139,55,146,50,151,39],[159,23,142,15,144,43],[144,65,148,79,172,52])
  stroke([136,37],[165,40])
  stroke([172,34],[178,77,199,60,201,38],[201,33,202,63,201,74],[198,117,158,94,184,79],[201,69,226,62,234,48])
 }
 if(last){
  if(first)c.translate(263,0)
  stroke([8,28],[-14,22,27,-4,65,8],[101,20,60,39,42,41],[66,36,101,58,65,70],[42,79,29,70,23,60])
  stroke([23,18],[24,68])
  stroke([93,36],[88,73,105,69,116,39],[113,66,125,68,136,48])
  stroke([138,62],[139,39,127,24,122,42],[119,57,148,27,150,44])
  stroke([185,41],[169,31,148,46,151,60],[157,76,180,51,181,43],[184,67,185,98,166,102],[146,103,148,82,181,70],[194,64,199,57,202,52])
  stroke([201,55],[234,45,219,24,205,43],[187,71,224,77,238,46])
  stroke([238,65],[242,42,234,27,228,39],[221,55,244,32,251,40],[255,43,243,72,264,59],[268,55,275,49,277,42])
  c.beginPath();c.arc(281,62,4,0,Math.PI*2);c.fill()
 }
 c.restore()
}
export function bowtie(c,w,h,background='#be2a2c',text='#fff5e0',outline='#f6dcba'){
 c.save();c.scale(w/620,h/217)
 c.beginPath();c.moveTo(23,109)
 c.bezierCurveTo(-14,37,13,-4,70,10)
 c.bezierCurveTo(231,48,381,44,550,10)
 c.bezierCurveTo(612,-7,629,54,596,108)
 c.bezierCurveTo(626,163,618,220,552,206)
 c.bezierCurveTo(376,174,230,174,69,206)
 c.bezierCurveTo(13,220,-11,166,23,109)
 c.closePath()
 c.lineWidth=8;c.strokeStyle=outline;c.stroke();c.fillStyle=background;c.fill()
 script(c,42,59,536,111,'both',text,7.73)
 c.restore()
}
export function mark(art,monochrome=false){
 return art.plate('Prospect bowtie '+monochrome,613,215,(c,w,h)=>{
  if(monochrome)bowtie(c,w,h,'#222324','#fffaf4','#ffd4ba')
  else bowtie(c,w,h)
 })
}
export function type(art,value,color='#fff',face='bold',width=264,height=57,paper){
 return art.plate([value,color,face,width,height,paper].join(' '),width,height,(c,w,h)=>{
  if(paper)rect(c,0,0,w,h,paper)
  ink(c,value,w*.5,h*.493,h*.784,w*.944,color,face)
 })
}
export function counterSign(art){
 return art.plate('painted cursive',496,92,(c,w,h)=>{
  ink(c,'The Original Tasty',w*.5,h*.49,75,w*.958,'#fffef1','italic bold 59px Georgia')
 })
}
export function doorHours(art){
 return art.plate('Prospect · Hours',237,237,(c,w,h)=>{
  c.strokeStyle='#ffffff';c.lineWidth=5
  c.beginPath();c.arc(w/2,h/2,114,0,2*Math.PI);c.stroke()
  for(const [text,y,size] of [['SUN – THU',59,22],['11 AM – 12 AM',91,27],['FRI – SAT',133,22],['11 AM – 2 AM',163,27]]){
   ink(c,text,w/2,y,size,185,'#fffaf3')
  }
 })
}
export function counterArt(art){
 return art.plate('Signboard · short order',238,366,(c,w,h)=>{
  rect(c,0,0,w,h,'#17171b')
  rect(c,7,7,224,350,'#ffedcf')
  rect(c,9,9,220,93,'#db2d31')
  script(c,26,31,189,44)
  c.save()
  c.translate(127,185)
  c.fillStyle='#efb062'
  c.beginPath();c.ellipse(-4,-24,94,49,0,Math.PI,Math.PI*2);c.fill()
  for(let i=0;i<19;i++)rect(c,-78+151*Math.abs(Math.cos(i*19.8)),-37-24*Math.abs(Math.sin(i*26.56)),5,2,'#ffebbd',1.5)
  for(const [y,s,col]of [[-23,11,'#72984b'],[-13,11,'#cf3924'],[-4,6,'#ffd451'],[1,22,'#5a3020'],[22,17,'#d58c44']])rect(c,-95,y,181,s,col,7)
  c.restore()
  ink(c,'THE BIG TASTY',w/2,262,38,211,'#2b2d33','bold 34px Barlow')
  ink(c,'BURGERS  •  SHAKES',w/2,302,23,201,'#cf2727')
  rect(c,23,330,192,4,'#252627')
 })
}
