import {dice} from '../../architectural.js'
import {ink,rect} from '../../panels.js'

const {sin,cos,PI}=Math
const charcoal='#272339',bone='#efe6cf',dove='#b4aba0',gold='#f3ba54',ultra='#173a8c'
function oval(c,x,y,r,s,col,edge,width=1){
 c.beginPath();c.ellipse(x,y,r,s,0,0,2*PI)
 if(col){c.fillStyle=col;c.fill()}
 if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
}
function swoop(c,fill,stroke,w,x,y,...segments){
 c.beginPath();c.moveTo(x,y)
 for(const a of segments){
  if(a.length===2)c.lineTo(...a)
  else if(a.length===4)c.quadraticCurveTo(...a)
  else c.bezierCurveTo(...a)
 }
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}

// Recurring spiral, braid and concentric bands on the wall and on the
// blue hanging panel. Work in paint coordinates so the guide can use it.
function wheel(c,x,y,r,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r/64,r/64)
 oval(c,0,0,63,63,'#918984',charcoal,3)
 oval(c,0,0,58,58,bone,charcoal,1.5)
 oval(c,0,0,50,50,'#877d74',charcoal,2.5)
 for(const shift of [0,PI])for(const [w,col] of [[5,charcoal],[2.6,bone]]){
  c.beginPath()
  for(let j=0;j<=100;j++){
   const t=j*.02*PI,r=54+3.65*sin(14*t+shift)
   c.lineTo(cos(t)*r,sin(t)*r)
  }
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 for(let i=0;i<3;i++){
  c.rotate(2*PI/3)
  for(const [w,col]of [[9,charcoal],[6,bone]]){
   swoop(c,null,col,w,0,0,[-23,-5,-8,-50,21,-38],[44,-29,32,-5,17,-12],[6,-17,12,-31,20,-25])
  }
 }
 oval(c,0,0,8,8,'#d09043',charcoal,2)
 c.restore()
}
function feather(c,x,y,X,Y,width,bend,silver){
 const d=Math.hypot(X-x,Y-y)
 c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x))
 swoop(c,silver?'#a8a6a0':'#d7bc94',charcoal,3,0,0,
  [d*.2,bend-width,d*.72,bend-width,d,0],[d*.8,bend+width,d*.32,bend+width,0,0])
 swoop(c,null,bone,3,4,-2,[d*.2,bend-width+4,d*.71,bend-width+3,d-4,-1])
 swoop(c,null,charcoal,1.7,1,1,[d*.37,bend,d*.66,bend,d-6,0])
 for(let j=1;j<7;j++){
  const u=j/7,v=3*u*(1-u)
  swoop(c,null,'#403e48a1',1.1,d*u,v*bend,[d*u+5,v*bend-2,d*u+14,v*(bend+width-.84)])
 }
 c.restore()
}
export function bird(c,x,y,scale=1){
 c.save();c.translate(x,y);c.scale(scale,scale)
 c.lineJoin='round';c.lineCap='round'
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  for(let i=0;i<10;i++){
   const t=i/9
   feather(c,-23+i*3,-49+i*11,-413+299*t**2,-195+397*t,32+18*t,-42+123*t,i%3!==2)
  }
  for(let i=0;i<10;i++){
   const t=i/9
   feather(c,17,-44+i*8,-248+54*i/7,-148+233*t,21+t*10,24-43*t,i%2===0)
  }
  swoop(c,dove,charcoal,4,16,52,[-15,7,-48,19,-88,-50],[-124,-112,-262,-115,-327,-187],
   [-220,-124,-139,-169,-66,-98],[-22,-55,-8,-112,16,-83])
  swoop(c,null,bone,6,-8,-51,[-68,-69,-43,-148,-219,-144])
  swoop(c,null,charcoal,2,1,-53,[-59,-58,-43,-135,-185,-138])
  wheel(c,-111,-80,41,-.28)
  wheel(c,-177,-107,24,.58)
  for(let i=4;i>=0;i--)feather(c,0,5,-124+i*28,158+i*14,39,-29+i*5,i%2===0)
  c.restore()
 }
 // Slender neck, hooked bill and a swept crest, facing right.
 swoop(c,'#e5cfab',charcoal,4,16,115,[-36,57,-64,-3,-40,-67],
  [-25,-104,-4,-123,-37,-133],[-76,-139,-107,-152,-128,-187],
  [-71,-160,-67,-181,-33,-166],[-68,-186,-69,-197,-83,-208],
  [-19,-199,-17,-168,19,-172],[61,-181,73,-148,83,-146],
  [47,-130,22,-130,37,-91],[73,-26,71,48,16,115])
 swoop(c,'#ada49b',charcoal,2.5,13,80,[-17,51,-33,7,-31,-43],
  [-31,-89,5,-93,-3,-123],[-12,-149,-55,-139,-80,-171],
  [-23,-144,4,-180,34,-156],[18,-132,10,-124,24,-99],
  [43,-67,23,-43,50,-31],[46,9,36,63,13,80])
 swoop(c,'#cb985e',charcoal,3,54,-150,[92,-159,104,-149,96,-127],[91,-138,73,-133,54,-138],[50,-144,54,-150])
 swoop(c,null,charcoal,2,60,-144,[83,-140,86,-146,96,-133])
 oval(c,39,-151,13,8,bone,charcoal,2)
 oval(c,42,-152,5,6,charcoal)
 oval(c,43,-154,1.7,2,bone)
 for(let i=0;i<5;i++)swoop(c,null,charcoal,1.9,-13,-94+11*i,[1,-77+12*i,15,-91+12*i,25,-81+12*i])
 wheel(c,4,10,46,.51)
 c.restore()
}
function blaze(c,x,h,k,tint){
 c.save();c.translate(x,430);c.scale(k,h/125)
 swoop(c,tint,charcoal,2,-47,6,[-46,-40,9,-26,-18,-125],[18,-108,5,-67,32,-54],[46,-39,51,-23,53,5])
 swoop(c,'#e98738','#722631',2,-31,7,[-36,-18,6,-24,-.5,-84],[34,-23,25,-38,37,8])
 swoop(c,'#fabb50',null,1,-10,2,[2,-15,16,-23,13,-46],[20,-39,25,-21,18,4])
 c.restore()
}
export function mural(c,w,h){
 const rand=dice(51295)
 c.save();c.scale(w/1000,h/430)
 const bg=c.createLinearGradient(0,0,52,430)
 for(const [t,col] of [[0,'#668da6'],[.6,'#95cedd'],[1,'#e5d9cc']])bg.addColorStop(t,col)
 rect(c,0,0,1e3,430,bg)
 for(let j=0;j<106;j++){
  const x=rand()*1050-25,y=rand()*406,r=rand()*151+17
  const wash=c.createRadialGradient(x,y,1,x,y,r)
  wash.addColorStop(0,j%5?'#fffbec56':'#407ba65a');wash.addColorStop(1,'#f3efe900')
  oval(c,x,y,r,r*.86,wash)
 }
 wheel(c,500,220,213,0)
 oval(c,500,222,175,175,'#95b4b6',charcoal,2)
 for(let j=0;j<18;j++)blaze(c,j*61,56+144*rand()+.00051*(500-j*61)**2,.71+.82*rand(),j%2?'#b5332b':'#803234')
 bird(c,500,208,.927)
 for(let j=0;j<32;j++)blaze(c,j*34,18+rand()*62+Math.abs(j-15)*2.9,.54+.27*rand(),j%2?'#be3d2e':'#97232d')
 for(let j=0;j<4600;j++)rect(c,rand()*1000,rand()*430,rand()**3*9+.4,rand()*3,j%2?'#16486813':'#fff4bb27')
 for(let j=0;j<19;j++)rect(c,0,j*23,1e3,1,'#2c271c18')
 c.restore()
}

function letter(c,mark,tone){
 const shape=(...path)=>swoop(c,tone,null,1,...path)
 const line=(...path)=>swoop(c,null,tone,9,...path)
 const stem=(x,tip=true)=>{
  shape(x-13,-37,[x+8,-51],[x+7,22],[x+7,34,x+16,37],[x-3,47],[x-12,45,x-10,30],
   [x-8,-12],[x-9,-27,x-13,-37])
  if(tip)shape(x-20,-36,[x+6,-49],[x+5,-35],[x-12,-31,x-20,-36])
 }
 switch(mark){
  case 'T': stem(0,false);shape(-48,-26,[-42,-48],[-14,-42,21,-45,47,-49],[39,-30],[7,-38,-13,-37,-48,-26]);break
  case 'H': stem(-26);stem(27);shape(-30,1,[32,-13],[28,3],[-31,11]);break
  case 'P': stem(-25);line(-33,-37,[37,-58,48,-4,2,1],[-24,4]);shape(-12,6,[26,4,31,-36,-7,-40],[46,-54,64,13,-12,9]);break
  case 'E': line(29,-38,[-25,-58,-53,-15,-29,24],[-11,51,16,45,36,32])
   shape(-19,-32,[-39,-12,-35,33,7,44],[-46,56,-60,-28,-19,-32]);shape(-29,-2,[31,-14],[26,4],[-34,8]);shape(18,-50,[40,-42],[28,-23]);shape(17,41,[42,22],[33,45]);break
  case 'O': oval(c,0,0,37,41,null,tone,9)
   for(let i=0;i<2;i++){
    c.rotate(PI);shape(-5,-43,[32,-39,32,24,3,42],[53,47,59,-58,-5,-43])
   }break
  case 'N': stem(-25);line(32,-40,[30,39]);shape(-36,-37,[-18,-49],[37,29],[26,48]);shape(21,-37,[43,-52],[35,-27]);break
  case 'I': stem(-5);shape(-27,42,[21,30],[14,45],[-10,41,-27,49]);shape(-28,-28,[-16,-46],[28,-51],[19,-35]);break
  case 'X': line(-34,39,[33,-39]);shape(-41,-35,[-23,-48],[35,27],[44,31],[29,46]);shape(-46,43,[-24,18],[-20,37]);shape(23,-39,[43,-51],[37,-28]);break
  case 'L': stem(-25);shape(-34,41,[-24,30],[20,34,43,23],[37,44],[0,40,-30,47]);break
  case 'A': line(-36,39,[0,-39]);shape(-11,-38,[6,-51],[43,36],[27,47]);shape(-28,7,[20,-2],[21,10],[-29,17]);shape(-47,43,[-33,25],[-19,39]);break
  case 'D': stem(-26);line(-32,-38,[51,-58,56,51,-25,39])
   shape(-14,-43,[25,-38,43,20,-12,40],[58,55,63,-59,-14,-43]);break
  case 'G': line(28,-36,[-18,-62,-52,-10,-29,24],[-11,51,16,45,34,32])
   shape(-21,-33,[-35,-11,-34,40,8,43],[-56,51,-49,-27,-21,-33]);shape(-6,6,[5,-9],[44,-11],[40,-1],[35,36],[22,38],[20,2]);shape(23,-50,[42,-38],[25,-23]);break
 }
}
function title(c,str,x,y,span,h){
 const words=str.split(' '),sum=words.join('').length+.61*(words.length-1)
 c.save();c.translate(x-span*.5,y);c.scale(span/sum,h)
 for(let i=0;i<words.length;i++){
  for(let j=0;j<words[i].length;j++){
   c.save()
   c.translate(.5,j?.066:0);c.scale(.0091,j?.00759:.00973)
   for(const [X,Y,col]of [[5,6,'#44374b'],[-1,-1,'#74a0cc'],[0,0,'#143b91']]){
    c.save();c.translate(X,Y);letter(c,words[i][j],col);c.restore()
   }
   c.restore();c.translate(1,0)
  }
  c.translate(.61,0)
 }
 c.restore()
}
export function fascia(c,w,h){
 c.save();c.scale(w/1152,h/128)
 const paper=c.createLinearGradient(0,0,0,128)
 paper.addColorStop(0,'#b2a086');paper.addColorStop(.19,'#fffbef');paper.addColorStop(1,'#faebce')
 rect(c,0,0,1152,128,paper)
 title(c,'THE PHOENIX LANDING',574,66,1118,92)
 c.restore()
}
export function blade(c,w,h){
 const cobalt=c.createLinearGradient(0,0,w,.4*h)
 cobalt.addColorStop(0,'#1c4078');cobalt.addColorStop(.4,ultra);cobalt.addColorStop(1,'#0b244d')
 rect(c,0,0,w,h,cobalt)
 for(const pad of [7,12]){
  c.strokeStyle=gold;c.lineWidth=pad<10?4:1.5
  c.strokeRect(pad,pad,w-2*pad,h-2*pad)
 }
 ink(c,'The',.5*w,.111*h,.096*h,.409*w,bone,'bold italic '+h*.1+'px Georgia')
 c.save();c.translate(.5*w,.287*h)
 for(let j=0;j<7;j++){
  c.save()
  const a=(j-3)*.24
  c.translate(sin(a)*w*.488,(1-cos(a))*h*.247);c.rotate(a*.6)
  ink(c,'PHOENIX'[j],0,-.038*h,.135*h,.113*w,'#fffbee','bold '+.137*h+'px Georgia')
  c.restore()
 }
 c.restore()
 bird(c,.5*w,.51*h,w*.00095)
 ink(c,'LANDING',.5*w,.802*h,.138*h,.84*w,'#fffbee','bold '+.137*h+'px Georgia')
 ink(c,'C A M B R I D G E',.5*w,.913*h,.051*h,w*.7,gold)
}
export function flag(c,w,h){
 rect(c,0,0,w,h,'#b9182e')
 for(const d of [.038,.069])c.strokeStyle=bone,c.lineWidth=2,c.strokeRect(w*d,h*d,w-2*w*d,h-2*h*d)
 ink(c,'L I V E R P O O L',w/2,h*.28,h*.177,w*.8,'#fff5dd','bold '+h*.182+'px Georgia')
 ink(c,'B O S T O N',w/2,h*.691,h*.215,w*.771,'#fff5dd','bold '+h*.222+'px Georgia')
 for(let j=-2;j<=2;j++)ink(c,'★',w*(.5+j*.122),h*.469,h*.13,h*.2,gold)
}
export function banner(c,w,h){
 rect(c,0,0,w,h,'#202328')
 c.fillStyle='#e7d3af'
 c.lineWidth=2;c.strokeStyle='#ede5d9'
 c.strokeRect(7,7,w-14,h-14)
 ink(c,'M A T C H D A Y',w/2,h*.161,h*.152,.82*w,'#f3c990')
 ink(c,'Liverpool',w/2,h*.411,h*.238,.883*w,'#fff3e2','italic bold '+h*.232+'px Georgia')
 ink(c,'Five penalties',w/2,h*.651,h*.121,.827*w,'#a2ecd6','italic')
 ink(c,'C A N   Y O U   S A V E   3 ?',w/2,h*.837,h*.111,.856*w,'#f6edce')
}
export function beer(c,w,h){
 ink(c,'GUINNESS',w/2,h*.28,h*.324,w*.91,'#fddd9a','bold '+h*.347+'px Georgia')
 ink(c,'B A S S     •     H A R P',w/2,h*.702,h*.231,w*.81,'#f3dfb4')
}
