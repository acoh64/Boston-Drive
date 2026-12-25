import {rect,ink} from '../panels.js'
import {random} from '../roads.js'
import {bowtie,script} from './redSign.js'

const {PI,cos,sin}=Math
export function mural(c,w,h,fenway=false){
 const rand=random(46982)
 rect(c,0,0,w,h,'#1a1a1b')
 for(let i=0;i<7628;i++){
  const x=w*rand(),y=h*rand()
  rect(c,x,y,.6+rand()*1.3,.782+rand()*2,'#ffffff13')
 }
 const cream='#fff8ee',pink='#e58576',aqua='#9bd4ce'
 function line(path,color=cream,width=3){
  c.lineJoin='round';c.lineCap='round';c.lineWidth=width
  c.strokeStyle=color;c.beginPath();c.moveTo(...path[0])
  for(const row of path.slice(1)){
   if(row.length===2)c.lineTo(...row)
   else if(row.length===4)c.quadraticCurveTo(...row)
   else c.bezierCurveTo(...row)
  }
  c.stroke()
 }
 function oval(x,y,w,h,col=cream,width=2,fill=false){
  c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2)
  c.strokeStyle=c.fillStyle=col;c.lineWidth=width
  if(fill)c.fill()
  else c.stroke()
 }
 function writing(t,x,y,size,width,color=cream,font='Chalkboard SE, Comic Sans MS, sans-serif',angle=0){
  c.save();c.translate(x,y);c.rotate(angle)
  ink(c,t,0,0,size,width,color,'bold '+size+'px '+font)
  c.restore()
 }
 function aerosol(text,x,y,scale){
  // Alternate letter heights and push an ink outline into two shadow passes.
  c.save();c.translate(x,y);c.scale(scale,scale)
  for(let i=0;i<85;i++){
   const px=rand()*542-21,py=rand()*151-88,k=rand()**3
   oval(px,py,1+k*3,1+k*6,rand()>.35?'#eeeadebd':'#dd292c99',2,true)
   if(k>.804)line([[px,py],[px+.9,py+rand()*93]],'#ddd3bd94',.5+k*2)
  }
  for(const [col,r,y]of [['#451614',27,10],['#b53936',24,5],['#f7e4cb',20,3],['#181514',16,1],['#eee9df',10,0],['#242224',4,0]]){
   for(let i=0;i<text.length;i++){
    c.save();c.translate(i*(481/(text.length-1)),18*cos(i*1.47)+8*i+y)
    c.rotate(.078+.143*sin(4*i+.31))
    c.font='italic 900 131px Georgia, serif'
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
    c.strokeStyle=col;c.fillStyle=col;c.lineWidth=r
    c.strokeText(text[i],0,0,106);c.fillText(text[i],0,0,106);c.restore()
   }
  }
  c.restore()
 }
 function foamy(x,y,a){
  c.save();c.translate(x,y);c.rotate(a)
  line([[0,0],[8,99],[58,99],[66,0],[0,0]])
  line([[65,17],[93,4,91,52,62,72]],cream,5)
  for(let j=0;j<5;j++)line([[10+11*j,23],[14+j*9,87]],'#edc77b',4)
  for(let j=0;j<17;j++)oval(rand()*68,rand()*18-6,7,5,cream,1,true)
  c.restore()
 }
 function burger(x,y){
  c.save();c.translate(x,y)
  line([[-103,-21],[-105,-115,80,-131,108,-29],[14,-22,-103,-21]],cream,5)
  for(let i=0;i<32;i++){
   const a=sin(i*19.35)*78,b=-45-(39-.0044*a*a)*rand()
   line([[a,b],[a+5,b-3]],cream,2.8)
  }
  for(const [y,col]of [[-15,aqua],[-6,pink],[6,cream],[21,cream],[38,pink]]){
   line(Array.from({length:39},(_,j)=>[-102+5.5*j,y+sin(j*1.31+y)*rand()*14-4]),col,3.3)
  }
  line([[-94,13],[-43,46],[-15,18],[70,33],[97,7]],'#e3c485',4)
  line([[-96,56],[-101,87,-56,95,86,78],[96,72,101,42],[-17,64,-96,56]],cream,4.28)
  c.restore()
 }
 function cola(x,y){
  c.save();c.translate(x,y)
  line([[19,-6],[34,-72],[74,-89]],cream,7)
  oval(0,0,61,17);line([[-50,10],[-36,157],[2,175,37,157],[51,11]])
  for(let i=0;i<8;i++)line([[-42+12*i,17],[-30+i*9,141]],'#db665c',9)
  oval(0,74,47,22,cream,5)
  writing('Fizz',0,73,32,68,cream,'Georgia',-.19)
  c.restore()
 }
 function fries(x,y){
  c.save();c.translate(x,y);c.rotate(-.238)
  for(let j=0;j<11;j++){
   c.save();c.translate(j*8,8);c.rotate((j-5)*.084)
   const h=18+rand()*72
   line([[0,0],[0,-h],[9,-h],[9,0]],j%2?cream:'#f7ce82')
   c.restore()
  }
  line([[-16,-13],[12,7,34,3,96,-5],[79,78],[1,76],[-16,-13]],cream,4)
  for(let i=0;i<6;i++)line([[-4+18*i,5],[6+i*14,69]],pink,5)
  c.restore()
 }
 // Draw the burger, fries and drink between the four hanging screens and the taps.
 writing('The Original Tasty',524,64,79,801,cream,'Snell Roundhand, Apple Chancery, Georgia',-.039)
 writing('ICE COLD',162,493,43,229,cream,'Chalkboard SE, Georgia',-.25)
 writing('Beer',158,557,87,202,cream,'Snell Roundhand, Georgia',-.158)
 foamy(235,507,.216)
 writing('STARVING',398,476,39,176,pink,'Chalkboard SE, Georgia',.046)
 writing('STUDENT',416,521,38,181,cream,'Chalkboard SE, Georgia',.046)
 writing('B • B • Q',460,587,43,226,aqua)
 fries(582,505);burger(756,516);cola(916,466)
 writing('FAT',1021,493,55,114)
 writing('MELT',1038,554,49,119,aqua)
 c.save();c.translate(1052,405);c.rotate(-.188);bowtie(c,348,132,'#19191a');c.restore()
 writing('TOTS',1291,532,58,161)
 writing('Milkshakes',1257,592,57,266,cream,'Snell Roundhand, Apple Chancery, Georgia',-.078)
 for(let j=0;j<12;j++)line([[1171+j*11,447],[1187+j*11,463]],pink,1.5)
 aerosol(fenway?'FENWAY':'CENTRAL',1406,137,.974)
 aerosol(fenway?'BOSTON':'SQUARE',1422,269,.924)
 c.save();c.translate(1870,320);c.scale(.62,.62);foamy(13,35,.241);c.restore()
 for(let i=0;i<94;i++){
  const x=62+rand()*1269,y=407+rand()*226
  line([[x,y],[x+rand()*18-4,y+rand()*21-3]],'#efe6d67a',1.68)
 }
}
export function chalkboard(B){
 const f=B.B.frame(-8.139,0,0,-1)
 const art=B.art
 const muralPrint=art.plate('Central · chalk',1944,694,mural)
 // Cut out the passage to the restrooms, leaving the top and right returns.
 const x=6.119,w=9.48,y=1.141,h=3.214,d=.028
 // The illustration is above the small right-hand portal. Split UVs at
 // its jambs so visitors can see the hall through the opening.
 muralPrint.patch(f,x,y,d,w,h,0,0,7.229/w,1)
 muralPrint.patch(f,x,y,d,w,h,7.229/w,(2.264-y)/h,1,1)
 muralPrint.patch(f,x,y,d,w,h,8.447/w,0,1, (2.264-y)/h)
 const front=art.plate('Script · register',592,233,(c,w,h)=>{
  c.shadowBlur=5;c.shadowColor='#44272d'
  script(c,17,3,545,227,'tasty')
 })
 front(B.f,-5.657,2.638,-6.101,2.099,.914)
}
