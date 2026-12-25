import {random} from '../../roads.js'
import {ink,rect} from '../../panels.js'
const {cos,sin,PI}=Math

const signs=['ARIES','TAURUS','GEMINI','CANCER','LEO','VIRGO','LIBRA','SCORPIO','SAGITTARIUS','CAPRICORN','AQUARIUS','PISCES']
// Brass emblems on a marble field. Draw the signs as strokes instead of
// relying on the browser having a particular Unicode or emoji font.
const paths=[
 'M50 74Q52 24 35 29Q21 34 32 44M50 74Q48 24 65 29Q79 34 68 44',
 'M50 43A15 15 0 1 1 49 43M29 25Q50 61 71 25',
 'M31 26Q50 36 69 26M31 72Q50 62 69 72M42 29V69M58 29V69',
 'M70 34C20 15 18 64 41 52C54 43 41 32 30 41M30 64C80 83 82 34 59 46C46 55 59 66 70 57',
 'M38 48A9 9 0 1 1 37 48C23 13 69 12 61 44C48 77 66 78 71 61',
 'M25 35Q33 25 33 38V62M33 39Q44 24 44 39V62M44 39Q56 24 56 39V57Q55 67 69 71M56 47C74 23 76 64 42 72',
 'M25 68H75M25 57H41C19 23 81 23 59 57H75',
 'M24 35Q32 26 32 38V60M32 39Q44 24 44 39V60M44 39Q57 24 57 39V59Q58 78 75 54L67 56M75 54V62',
 'M27 70L71 26H50M71 26V47M31 39L57 65',
 'M25 33Q36 24 41 62C49 27 61 21 58 49C55 67 79 63 70 50Q63 40 51 71',
 'M24 43L36 34L45 43L56 34L65 43L76 34M24 60L36 51L45 60L56 51L65 60L76 51',
 'M30 26Q55 49 30 72M70 26Q45 49 70 72M26 49H74'
]
function disk(c,x,y,r,fill){
 c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=fill;c.fill()
}
function strokes(c,path){
 const parts=path.match(/[MLQVHCA][^MLQVHCA]*/g)
 c.beginPath()
 for(const item of parts){
  const p=item.slice(1).trim().split(' ').map(Number)
  switch(item[0]){
   case 'M': c.moveTo(...p);break
   case 'L': c.lineTo(...p);break
   case 'C': c.bezierCurveTo(...p);break
   case 'Q': c.quadraticCurveTo(...p);break
   case 'A': c.arc(p[5],p[6]+p[0],p[0],-PI/2,1.5*PI);break
   case 'V': case 'H':{
    const at=path.slice(0,path.indexOf(item)).split(/[MLQVHCA]/).at(-1).trim().split(' ').map(Number)
    const x=at.at(-2),y=at.at(-1)
    if(item[0]==='V')c.lineTo(x,p[0])
    else c.lineTo(p[0],y)
   }
  }
 }
 c.stroke()
}
export function zodiac(art,f){
 for(let i=0;i<12;i++){
  const stamp=art.plate(signs[i],136,136,c=>{
   c.scale(1.36,1.36)
   disk(c,50,50,49,'#9e743e');disk(c,50,50,47,'#edc076')
   disk(c,50,50,45,'#a47c47');disk(c,50,50,43,'#e3d1aa')
   ink(c,signs[i],50,79,0,51,'#8a602a','bold 7px Georgia')
   c.lineJoin='round';c.lineCap='round'
   c.lineWidth=4.1;c.strokeStyle='#8b642b';strokes(c,paths[i])
   c.lineWidth=1.7;c.strokeStyle='#f6c566';strokes(c,paths[i])
  })
  const a=PI*i/6,x=1.65*sin(a),z=1.65*cos(a)-7.372,r=.363
  stamp.face([f.p(x-r,.013,z+r),f.p(x+r,.013,z+r),f.p(x+r,.013,z-r),f.p(x-r,.013,z-r)])
 }
 const founding=art.plate('Founding stone',278,278,c=>{
  disk(c,139,139,138,'#774c27')
  disk(c,139,139,132,'#deb36e')
  disk(c,139,139,122,'#a17c45')
  disk(c,139,139,119,'#e4d6bb')
  ink(c,'B O S T O N',139,84,0,155,'#785125','22px Georgia')
  ink(c,'PUBLIC LIBRARY',139,116,0,217,'#785125','22px Georgia')
  ink(c,'★   1 8 4 8   ★',139,156,0,158,'#91662a','24px Georgia')
  ink(c,'FREE TO ALL',139,189,0,144,'#785125','19px Georgia')
 })
 founding.face([f.p(-1.028,.012,-6.344),f.p(1.028,.012,-6.344),f.p(1.028,.012,-8.4),f.p(-1.028,.012,-8.4)])
}

// Original paintings for the game. The figures and trees are drawn in a
// limited palette so they read from the opposite side of the stairwell.
function painting(c,w,h,index){
 const rand=random(966+index*361)
 const sky=c.createLinearGradient(0,0,0,h)
 sky.addColorStop(0,index===2?'#729198':'#8fb2bb')
 sky.addColorStop(.58,'#ede1bd');sky.addColorStop(1,'#9da47c')
 rect(c,0,0,w,h,sky)
 const polygon=(color,...pairs)=>{
  c.fillStyle=color;c.beginPath()
  for(let i=0;i<pairs.length;i+=2)c.lineTo(pairs[i],pairs[i+1])
  c.closePath();c.fill()
 }
 disk(c,w*.67,h*.29,h*.08,'#eee2bd')
 for(let j=0;j<4;j++){
  c.beginPath();c.moveTo(0,h)
  for(let i=0;i<=32;i++){
   const x=i*w/32
   c.lineTo(x,h*(.48+j*.058+.065*sin(x*.03+j*4)+.053*rand()))
  }
  c.lineTo(w,h);c.closePath();c.fillStyle=['#adbdb5','#8faba2','#7d9882','#6c825d'][j];c.fill()
 }
 rect(c,0,h*.727,w,h*.153,'#9db9b2')
 for(let j=0;j<100;j++)rect(c,w*rand(),h*(.74+rand()*.18),rand()*27,rand()+.6,'#ede1bb70')
 for(const s of [0,1])for(let j=0;j<4;j++){
  const x=w*(s+(s?-1:1)*rand()*.253),y=h*(.849+rand()*.17),l=h*(.36+rand()*.452)
  polygon('#675943',x-3,y,x+l*.074-1,y-l,x+l*.074+1,y-l,x+5,y)
  for(let i=0;i<52;i++){
   const a=2*PI*rand(),r=h*.127*rand()
   disk(c,x+l*.077+r*cos(a),y-l+1.51*r*sin(a),h*(.019+rand()*.03),['#6e8360','#586d55','#93a074','#8c9362'][i%4])
  }
 }
 polygon('#989364',0,h*.827,w*.42,h*.916,w*.724,h*.844,w,h*.792,w,h,0,h)
 const count=index===0?9:3
 for(let j=0;j<count;j++){
  const x=w*(.5+(j-(count-1)*.5)*.76/count),y=h*(.939-rand()*.08)
  const alt=h*(.367+rand()*.144),facing=j<count/2?1:-1
  c.save();c.translate(x,y);c.scale(facing*alt/100,alt/100)
  const pale=['#e9dbc0','#f0e9d4','#aeb6b3','#d5c2a2'][j%4]
  const dark=['#bfa78e','#c7c3ad','#6a858a','#907968'][j%4]
  polygon('#a67e62',-4,-82,5,-83,5,-74,11,-71,-9,-69)
  disk(c,1,-88,7.4,'#cc9776');disk(c,-2,-93,6.1,'#594433');disk(c,-7,-89,3.3,'#765c3a')
  const a=j%2?7:-16
  polygon('#c49578',8,-77,23,-66,42,-72+a,43,-69+a,22,-59,8,-68)
  polygon(dark,-12,-74,4,-80,14,-74,8,-58,8,-35,17,-1,-9,1,-27,-1,-13,-48)
  polygon(pale,-13,-74,3,-77,11,-72,2,-60,6,-53,-7,-27,-7,-2,-24,0,-14,-27,-10,-48)
  polygon(pale,7,-53,14,-6,0,-3,-3,-22)
  polygon('#fff6e4b3',-12,-70,4,-75,-7,-58,-9,-24,-17,-9,-9,-47)
  polygon('#b07f65',-10,-67,-17,-44,-5,-29,-15,-37,-21,-43,-17,-69)
  c.restore()
 }
 for(let i=0;i<4000;i++)rect(c,rand()*w,rand()*h,1.3,1.3,i%2?'#1211081a':'#ffedb52a')
}
export function fresco(art,i){
 const wide=i===0
 return art.plate('Fresco '+i,wide?824:207,wide?247:288,(c,w,h)=>painting(c,w,h,i))
}
