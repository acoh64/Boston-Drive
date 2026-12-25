import {ink,rect} from '../../panels.js'
import {disc,line,roundel} from './decals.js'
const white='#fffdf3',red='#d92634',dark='#191b21',navy='#132e44',gold='#f5b234'
const {PI,cos,sin}=Math
function poly(c,points,col){
 c.beginPath()
 for(const [i,[x,y]] of points.entries())if(i)c.lineTo(x,y);else c.moveTo(x,y)
 c.closePath();c.fillStyle=col;c.fill()
}

function map(c,w,h){
 rect(c,0,0,w,h,white)
 const trunk=['Alewife','Davis','Porter','Harvard','Central','Kendall/MIT','Charles/MGH','Park Street','Downtown Crossing','South Station','Broadway','Andrew','JFK/UMass']
 roundel(c,39,45,28)
 ink(c,'Red Line',82,45,43,183,red,'900','left')
 const x0=44,step=72,y0=127
 const x1=x0+step*(trunk.length-1)
 line(c,[[x0,y0],[x1,y0]],14,red)
 for(const s of [-1,1]){
  const y=y0+s*64
  line(c,[[x1,y0],[x1+55,y],[w-51,y]],12,red)
  const branch=s<0?['Savin Hill','Fields Corner','Shawmut','Ashmont']:['North Quincy','Wollaston','Quincy Center','Quincy Adams','Braintree']
  for(const [i,station] of branch.entries()){
   const x=w-51-(branch.length-1-i)*79
   disc(c,x,y,10,dark);disc(c,x,y,7,white)
   ink(c,station,x,y+s*(i%2?47:25),19,98,dark,'bold')
  }
 }
 for(const [i,name] of trunk.entries()){
  const x=x0+i*step,y=y0+(i%2?36:-33)
  disc(c,x,y0,12,dark);disc(c,x,y0,8,white)
  ink(c,name,x,y,22,134,dark,'bold')
 }
 for(const [j,col,s] of [[2,'#7b2d71',1],[7,'#008457',1],[8,'#ed7e1f',-1],[9,'#848e98',1],[9.38,'#7b2d71',1],[12,'#7b2d71',-1]]){
  rect(c,x0+j*step-9,y0+68*s-9,18,18,col,5)
 }
}
function river(c,w,h){
 const sky='#ffcc84',water='#286789',blue='#17354e'
 rect(c,0,0,w,h,sky);disc(c,668,89,74,'#fff3bd')
 rect(c,0,129,w,63,water)
 for(let i=0;i<21;i++){
  const x=441+i*23,H=9+(i*49)%38
  rect(c,x,130-H,25,H,blue)
  if(i%7===1)rect(c,x+4,106-H,14,25,blue)
 }
 for(let i=0;i<23;i++)rect(c,35+i*71%805,139+(i*31)%57,31+i%5*16,2,'#99c6cd')
 for(const [x,y,r] of [[661,148,1.19],[533,163,.76],[783,173,.57]]){
  poly(c,[[x,y],[x+39*r,y],[x+31*r,y+8*r],[x+6*r,y+8*r]],blue)
  poly(c,[[x-12*r,y-4],[x+19*r,y-96*r],[x+19*r,y-4]],white)
  poly(c,[[x+22*r,y-83*r],[x+48*r,y-4],[x+22*r,y-4]],'#cb403a')
 }
 ink(c,'SAIL THE CHARLES',21,57,57,467,blue,'900','left')
 ink(c,'Community Boating   •   Charles/MGH',25,102,25,435,blue,'bold','left')
}
function fish(c,w,h){
 const blue='#134264',teal='#14949a'
 rect(c,0,0,w,h,blue)
 for(let i=0;i<18;i++)disc(c,474+i*37%370,14+i*67%191,2+i%6,'#377b95')
 for(const [x,y,r,a] of [[653,99,1.21,'#ffcb4a'],[492,151,.74,'#df6b40'],[779,52,.61,teal],[769,176,.72,'#f68965']]){
  c.save();c.translate(x,y);c.scale(r,r)
  poly(c,[[-68,0],[10,-44],[74,0],[12,43]],a)
  poly(c,[[66,-1],[109,34],[109,-33]],a)
  for(let j=0;j<2;j++)line(c,[[7+j*17,-35+j*12],[-4+j*17,29-j*8]],7,white)
  disc(c,-42,-2,5,blue)
  c.restore()
 }
 ink(c,'BENEATH',25,50,74,387,white,'900','left')
 ink(c,'THE HARBOR',25,114,75,396,'#66d4c9','900','left')
 ink(c,'New England Aquarium',26,168,33,368,white,'bold','left')
}
function park(c,w,h){
 rect(c,0,0,w,h,'#b5d7bd')
 disc(c,648,89,73,'#f6eaab');rect(c,0,137,w,58,'#438e8d')
 for(let j=0;j<13;j++)disc(c,441+39*j,120-23*sin(j),28+12*sin(j),j%3?'#1e6849':'#38835d')
 line(c,[[532,159],[543,145],[570,137],[626,135],[681,135],[716,139],[754,150],[764,159]],12,white)
 line(c,[[532,153],[545,138],[579,128],[630,126],[688,126],[717,131],[760,146]],3,navy)
 for(let j=0;j<3;j++){
  const x=629+j*21
  rect(c,x,65,3,63,navy)
  poly(c,[[x,65],[x+28,73],[x,79]],j%2?red:navy)
 }
 ink(c,'Public Garden',20,60,73,433,'#16452e','900','left')
 ink(c,'Take the Swan Boats',23,113,36,402,'#16452e','bold','left')
 ink(c,'Arlington    •    Park Street',22,166,27,351,white,'bold','left')
}
function library(c,w,h){
 rect(c,0,0,w,h,'#923734')
 const x=492
 rect(c,x,48,309,137,'#edb081')
 rect(c,x-12,44,333,15,white)
 for(let i=0;i<7;i++){
  const X=x+25+i*43
  disc(c,X,88,15,navy);rect(c,X-15,88,30,25,navy)
  rect(c,X-1,71,2,43,'#ecbd84')
 }
 for(let i=-1;i<=1;i++){
  const X=x+153+51*i
  disc(c,X,152,21,navy);rect(c,X-21,152,42,41,navy)
 }
 for(let i=0;i<3;i++)rect(c,x-12+i*8,178-i*3,333-16*i,3,'#f5cd9a')
 ink(c,'Find your story',22,62,65,426,white,'bold 67px Georgia','left')
 ink(c,'BOSTON PUBLIC LIBRARY',24,125,32,426,gold,'900','left')
 ink(c,'Copley Square',25,163,25,352,white,'bold','left')
}
function science(c,w,h){
 rect(c,0,0,w,h,'#1e214e')
 for(let j=0;j<36;j++)disc(c,431+j*61%429,15+j*37%154,1+j%4,white)
 disc(c,644,93,77,'#ec6b3f')
 for(let i=0;i<3;i++){
  const points=[]
  for(let j=0;j<=60;j++){
   const a=PI*2*j/60
   points.push([644+156*cos(a),93+(28+i*7)*sin(a)-42*cos(a)])
  }
  line(c,points,i===1?6:2,i===1?gold:white)
 }
 ink(c,'LOOK UP',20,66,76,412,gold,'900','left')
 ink(c,'Museum of Science',22,127,39,394,white,'bold','left')
 ink(c,'Science Park / West End',22,166,26,373,white,'bold','left')
}
function ball(c,w,h){
 rect(c,0,0,w,h,'#145044')
 for(let j=0;j<9;j++)rect(c,444+48*j,0,2,h,'#1d6254')
 rect(c,0,155,w,37,'#b4362e')
 disc(c,640,99,85,white)
 for(const s of [-1,1]){
  const arc=[]
  for(let j=0;j<=18;j++){
   const a=j*.122-1.098,x=640+s*(122-99*cos(a)),y=99+81*sin(a)
   arc.push([x,y])
   line(c,[[x-6,y-1],[x+6,y+1]],3,red)
  }
  line(c,arc,2,red)
 }
 ink(c,'GAME DAY',22,64,79,412,white,'900','left')
 ink(c,'Fenway Park',24,128,42,397,'#f7ce8d','bold','left')
 ink(c,'Kenmore    •    Green Line',22,176,26,371,white,'bold','left')
}

export function posters(art){
 const diagram=art.plate('Diagram',1376,254,map)
 const cards=[river,fish,park,library,science,ball].map((paint,i)=>art.plate('Car card '+i,851,192,paint))
 const warning=art.plate('Warning',564,80,c=>{
  rect(c,0,0,564,80,'#17191c')
  rect(c,0,0,78,80,red)
  ink(c,'!',39,42,64,58)
  ink(c,'STAND CLEAR OF DOORS',324,41,38,462,white,'900')
 })
 const priority=art.plate('Priority',369,107,c=>{
  rect(c,0,0,369,107,'#00518b')
  ink(c,'PRIORITY SEATING',184,32,36,349)
  ink(c,'Please offer this seat to a rider who needs it.',184,78,20,349)
 })
 const intercom=art.plate('Intercom',228,177,c=>{
  rect(c,0,0,228,177,white);rect(c,0,0,228,55,red)
  ink(c,'EMERGENCY',114,29,36,213)
  ink(c,'INTERCOM',114,89,39,211,dark)
  ink(c,'Press button to speak',114,143,23,208,dark)
 })
 const end=art.plate('Cab door',384,117,c=>{
  rect(c,0,0,384,117,red);rect(c,0,56,384,61,white)
  ink(c,'RESTRICTED AREA',192,29,37,369)
  ink(c,'Authorized personnel only',192,87,29,354,dark)
 })
 const exit=art.plate('Exit',333,87,c=>{
  rect(c,0,0,333,87,'#263235')
  ink(c,'EMERGENCY EXIT',166,45,38,317,white,'900')
 })
 const badge=art.plate('Maker',397,137,c=>{
  rect(c,0,0,397,137,'#252729')
  ink(c,'BOMBARDIER',198,39,49,379,white,'900')
  ink(c,'TRANSPORTATION',198,78,22,337,white,'bold')
  ink(c,'BARRE, VERMONT    •    1994',198,116,19,339,white,'bold')
 })
 const logo=art.plate('Circle T',177,177,c=>roundel(c,88,88,86))
 return {diagram,cards,warning,priority,intercom,end,exit,badge,logo}
}
