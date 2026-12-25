import {dice} from '../../../architectural.js'
import {ink,rect} from '../../../panels.js'
import {left} from './layout.js'

// Invented faces, pen nibs and ink blocks evoke wheat-pasted literary
// posters. Lettered panels and portrait panels are separate compositions.
const ivory='#e1dcd0',black='#222326',gray='#6a6461',silver='#b6aea4'
function woodcut(c,n){
 const r=dice(81823*n+106),hair=n%4,round=.94+r()*.19
 const oval=(x,y,w,h,color,a=0)=>{
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fill()
 }
 const poly=(color,...pts)=>{
  c.fillStyle=color;c.beginPath()
  for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.closePath();c.fill()
 }
 c.fillStyle=hair===3?'#343034':(n%3===2?'#c1b7a9':'#9b948b');c.fillRect(-120,-115,240,230)
 for(let j=0;j<20;j++)rect(c,-105+j*13,-110,3,230,'#14161240')
 const profile=n%3===0
 c.translate((r()-.5)*24,2+8*r())
 c.scale(n%2?-round:round,1)
 oval(-5,106,99,43,black,-.094)
 poly(silver,-35,62,3,42,40,59,21,92,-8,109)
 poly(black,-27,48,17,42,25,61,-3,88,-30,78)
 c.rotate((r()-.45)*.39)
 c.scale(1+.092*r(),1.02+r()*.13)
 oval(-6,-16,55,64,hair===3?gray:black)
 if(hair===1||hair===3){
  for(let i=0;i<55;i++){
   const q=Math.PI*2*r(),x=57*Math.cos(q)-7,y=65*Math.sin(q)-15
   oval(x,y,10+r()*10,14+9*r(),hair===3?silver:black,q)
  }
 }else if(hair===2){
  oval(-44,-11,29,79,black,.3)
  oval(21,-58,39,24,black,.4)
  oval(-20,-79,35,18,black,-.2)
 }
 c.translate(profile?14:5,-1)
 oval(-42,1,11,17,silver,-.31)
 oval(-44,5,4,10,gray,-.25)
 poly(ivory,-41,-30,-29,-50,-5,-58,31,-46,41,-24,37,13,33,38,12,58,-4,57,-26,38,-35,20)
 poly(gray,-43,-23,-24,-52,-7,-44,-24,-22,-14,-4,-22,9,2,27,-8,35,11,53,-9,54,-34,32)
 poly(silver,7,-47,29,-39,36,-21,25,-9,13,-15)
 poly(silver,34,-5,37,10,28,19,19,12,26,1)
 poly(black,-43,-21,-26,-56,-2,-67,30,-57,38,-43,10,-47,-14,-37,-31,-11,-39,4)
 const nose=9+r()*4+(profile?21:0)
 if(profile){
  poly(black,-39,-7,-31,5,-20,11,-36,8)
  poly(ivory,24,-14,42,-7,52,10,35,14,26,14)
 }
 const eyes=profile?[20]:[-13,22]
 for(const x of eyes){
  poly(black,x-12,-11,x-5,-14,x+7,-12,x+12,-8,x+1,-10,x-11,-7)
  oval(x,-3,10,4,black,-.041)
  oval(x-1,-2,8,2.4,ivory)
  oval(x+1,-3,3,3,black)
  poly(gray,x-7,4,x+8,2,x+.7,6)
  if(n%5===2){
   c.lineWidth=2.9;c.strokeStyle=black
   c.beginPath();c.ellipse(x,-2,14.4,11,0,0,Math.PI*2);c.stroke()
  }
 }
 if(n%5===2){
  rect(c,-39,-7,13,3,black);rect(c,1,-6,8,2,black)
 }
 poly(silver,nose-7,-7,nose+5,7,nose+9,12,nose-4,18,nose-11,13)
 poly(black,nose-11,12,nose-5,12,nose+2,16,nose+9,12,nose+5,18,nose-8,16)
 const lips=profile?25:7
 poly(black,lips-16,31,lips-5,26,lips+1,27,lips+7,25,lips+14,28,lips+5,29,lips-5,31)
 poly(gray,lips-6,35,lips+12,32,lips+5,37,lips-3,37)
 if(hair===0){
  poly(black,-32,12,-21,21,-14,40,4,49,27,38,24,53,2,62,-24,50,-36,24)
  poly(black,lips-20,34,lips-11,23,lips+2,21,lips+11,22,lips+15,31,lips+5,26)
 }
 for(let i=0;i<16;i++){
  const x=-34+r()*18,y=4+r()*29
  poly('#2e2a2848',x,y-3,x+4,y,x+9,y+2,x+4,y+1)
 }
}

function collage(c,w,h){
 const r=dice(9021)
 rect(c,0,0,w,h,'#272521')
 const sx=w/9,sy=h/3
 for(const [i,row,W,H,word] of [
  [0,0,1,1],[0,1,1,1],[0,2,1,1,'MORRISON'],[1,0,2,1,'YEATS'],[1,1,2,2],
  [3,0,1,1],[3,1,1,1,'KAFKA'],[3,2,1,1],[4,0,2,2],[4,2,2,1,'ASIMOV'],
  [6,0,1,1,'ALCOTT'],[6,1,1,1],[6,2,1,1],[7,0,1,1],[8,0,1,1,'POE'],
  [7,1,1,1,'FROST'],[7,2,1,1],[8,1,1,1],[8,2,1,1,'WOOLF']
 ]){
  const x=i*sx+1,y=row*sy+1,X=sx*W-2,Y=sy*H-2
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,X,Y);c.clip()
  if(word){
   const dark=word==='YEATS'||word==='FROST'||word==='WOOLF'
   const bg=dark?ivory:black,fg=dark?black:ivory
   rect(c,0,0,X,Y,bg)
   const lines=word==='MORRISON'?['TONI',word]:[word]
   for(let j=0;j<lines.length;j++){
    const s=lines[j]
    c.save();c.translate(X*.5,Y*.5+Y*.343*(j-.5*(lines.length-1)))
    c.scale(1,lines.length>1?.63:1.08)
    ink(c,s,0,0,0,X-9,fg,'bold 85px Georgia')
    c.restore()
   }
   if(lines.length===1){
    rect(c,8,17,X-16,2,fg)
    rect(c,8,Y-18,X-16,2,fg)
   }
  }else{
   c.translate(X*.5,Y*.5)
   c.scale(X/178,Y/179)
   woodcut(c,i*3+row)
  }
  c.restore()
 }
 // Newsprint dot screen, pasted edges, rain streaks and random flecks.
 const screen=document.createElement('canvas')
 screen.width=6;screen.height=12
 const s=screen.getContext('2d')
 s.fillStyle='#2723242f';s.fillRect(1,1,2,2);s.fillRect(4,7,2,2)
 rect(c,0,0,w,h,c.createPattern(screen,'repeat'))
 screen.width=0
 for(let i=0;i<8000;i++)rect(c,r()*w,r()*h,1+r()*2,r()*4,r()<.45?'#18141340':'#eeece555')
 for(let j=0;j<34;j++){
  const x=r()*w,y=r()*h
  rect(c,x,y,r()*6,h-y,r()<.4?'#17151518':'#ddd7c824')
 }
 for(let y=23;y<h;y+=29){
  rect(c,0,y,w,.9,'#39282456');rect(c,0,y+1,w,1,'#ede7d61b')
 }
 for(let k=0;k<300;k++){
  const x=r()*w,y=r()<.5?r()**4*h:h*(1-r()**4)
  rect(c,x,y,r()*9,r()*6,'#733d306e')
 }
}

function noParking(c,w,h){
 rect(c,0,0,w,h,'#e5e2d9')
 c.strokeStyle='#675445';c.lineWidth=2;c.strokeRect(4,4,w-8,h-8)
 ink(c,'BRATTLE',w*.5,38,0,w-31,'#352f2c','bold 43px Georgia')
 ink(c,'BOOK SHOP',w*.5,76,0,w-31,'#352f2c','bold 40px Georgia')
 ink(c,'9 WEST STREET',w*.5,110,0,w-38,'#46352a','bold 17px Georgia')
 rect(c,13,129,w-26,2,gray)
 ink(c,'PRIVATE PROPERTY',w*.5,157,0,w-26,'#532e28','bold 20px Arial')
 ink(c,'NO PARKING',w*.5,194,0,w-15,'#882b29','bold 39px Arial')
 ink(c,'Violators will be towed',w*.5,228,0,w-17,'#652726','bold 17px Arial')
 ink(c,'at owner’s expense',w*.5,249,0,w-19,'#652726','bold 16px Arial')
 const r=dice(662132)
 for(let i=0;i<610;i++)rect(c,r()*w,r()*h,r()*3,1+r()*4,'#7956401b')
}

export function mural(B,art){
 const slope=left(1)-left(0),len=Math.hypot(slope,1)
 const wall=B.frame(left(0),0,slope/len,-1/len)
 const face=art.plate('West Street · literary collage',1350,450,collage)
 face(wall,9.32,2.823,.043,12.52,4.173)
 const sign=art.plate('Private property',226,275,noParking)
 wall.block(.78,3.085,.035,1.054,1.29,.042,0x52453d)
 sign(wall,.78,3.101,.058,1.023,1.252)
 for(const x of [.315,1.248])for(const y of [3.142,4.316])
  wall.block(x,y,.061,.021,.021,.014,0x302b27)
}
