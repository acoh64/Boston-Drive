// Romanesque and Venetian Gothic details shared by the Back Bay landmarks.
// The curved faces are voussoirs with recessed soffits. All stained glass,
// grilles and decorative tiles on the sheets are original canvas drawings.
import {panelAtlas,ink,rect} from './panels.js'
const {PI,sin,cos,min,max,sqrt,abs}=Math
export const granite=0xd4c6ab,brown=0x745142,cedar=0x5c3729,pale=0xede1c9,iron=0x282728,roof=0x607575,copper=0x678b7b
const full=2*PI
function profile(a,pointed){
 const x=cos(a)
 return [x,pointed?sqrt(max(0,2.72-((abs(x)+.65)**2))):sin(a)]
}
function fill(c,tone){c.fillStyle=tone;c.fill()}
function stroke(c,tone,line=1){c.strokeStyle=tone;c.lineWidth=line;c.stroke()}
function circle(c,x,y,r,tone){
 c.beginPath();c.arc(x,y,r,0,full);fill(c,tone)
}
function line(c,x,y,X,Y,col,size=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);stroke(c,col,size)
}
export function stoneArt(){
 const textures=panelAtlas(2048,{lit:true,brightness:.993})
 const lights=panelAtlas(1024,{brightness:.87})
 function glazing(kind,pointed=false,ratio=.32){
  const id=kind+pointed+Math.round(ratio*8)
  const grille=kind==='lattice',glass=kind==='glass',door=kind==='doors',vault=kind==='vault',blind=kind==='slats'
  return (glass?lights:textures).plate(id,192,360,(c,w,h)=>{
   const r=w/2,b=Math.round(h*ratio*(pointed?1.516:1))
   c.beginPath();c.moveTo(0,h)
   for(let i=0;i<=52;i++){
    const [x,y]=profile(PI*(1-i/52),pointed);c.lineTo(r+r*x,b-h*ratio*y)
   }
   c.lineTo(w,h);c.closePath();c.clip()
   const color=c.createLinearGradient(0,0,0,h)
   color.addColorStop(0,'#141419');color.addColorStop(.64,vault?'#231a16':grille?'#50606a':'#333a45');color.addColorStop(1,vault?'#362924':'#1a1918')
   rect(c,0,0,w,h,color)
   if(vault){
    for(let i=0;i<5;i++){
     c.beginPath();c.ellipse(r,b+8*i,93-i*7,h*ratio-i*6,0,PI,full);stroke(c,'#7b56413b',1.7)
    }
    rect(c,18,b+7,w-36,h-b,'#0e0d11');rect(c,28,b+14,w-56,h-b,'#161217')
    rect(c,92,b+18,4,h-b,'#40322c')
    for(let j=0;j<2;j++){
     circle(c,82+27*j,h-45,2,'#d6ae64')
     rect(c,32+67*j,b+22,58,h*.22,'#151820')
    }
   }else if(blind){
    for(let y=6;y<h;y+=13){
     rect(c,0,y,w,6,'#29211f');rect(c,0,y,w,1.8,'#836553')
    }
   }else if(door){
    for(let j=0;j<2;j++){
     const x=5+j*92
     rect(c,x,b+12,90,h-b-12,'#181316')
     rect(c,x+6,b+23,76,h-b-71,'#2c2424')
     for(let i=0;i<4;i++)rect(c,x+i*19+3,b+24,1.5,h,'#604935')
     rect(c,x+64-j*44,h*.64,4,43,'#ca9b55')
    }
    for(let i=1;i<9;i++)line(c,r,b,r+r*cos(PI*i/9),b-h*ratio*sin(PI*i/9),'#17161a',3)
    for(let x=-2;x<200;x+=16){
     circle(c,x,b+1,8,'#151314');circle(c,x,b+1,6,'#67564c');circle(c,x,b+1,4,'#19151a')
    }
   }else if(glass){
    let seed=1729
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
    const colors=['#37384b','#4d4a46','#28384c','#38426a','#573f38','#454d55','#1f2d3b','#998761','#704a38']
    for(let i=-1;i<15;i++)for(let j=-1;j<29;j++){
     const x=i*15+(j%2?7.5:0),y=j*14
     c.beginPath();c.moveTo(x-7,y);c.lineTo(x,y+13);c.lineTo(x+7,y);c.lineTo(x,y-13);c.closePath()
     fill(c,colors[Math.floor(rand()*colors.length)]);stroke(c,'#1b1b24',1.5)
    }
    for(let i=1;i<=4;i++)line(c,39*i,0,39*i,h,'#19191d',4)
    for(let i=1;i<6;i++)line(c,0,60*i,w,60*i,'#26242a',4)
    circle(c,96,b+47,31,'#28232b');circle(c,96,b+47,26,'#8d623a')
    for(let j=0;j<6;j++)circle(c,96+16*cos(j*PI/3),b+47+16*sin(j*PI/3),7,'#273747')
    circle(c,96,b+47,6,'#cda75a')
   }else{
    for(let x=.5;x<w;x+=32)line(c,x,0,x,h,'#121519',3.2)
    for(let y=0;y<h;y+=33.5)line(c,0,y,w,y,'#151719',3.8)
    for(let x=-330;x<540;x+=32){
     line(c,x,0,x+344,h,'#16181c',2.3);line(c,x,0,x-344,h,'#121317',2)
    }
    line(c,r,0,r,h,'#121317',4.9)
   }
   for(let side of [0,1]){
    const d=c.createLinearGradient(w*side,0,w*side+(side?-1:1)*28,0)
    d.addColorStop(0,'#080610ce');d.addColorStop(1,'#08061000');rect(c,0,0,w,h,d)
   }
  })
 }
 const rose=lights.plate('rose',310,310,(c,w)=>{
  const h=w/2
  c.translate(h,h)
  for(const [r,col] of [[154,'#4c352c'],[151,'#cdbb9d'],[143,'#31272b'],[138,'#263341']])circle(c,0,0,r,col)
  for(let i=0;i<12;i++){
   c.save();c.rotate(i*PI/6)
   c.beginPath();c.ellipse(0,-89,22,44,0,0,full);fill(c,i%2?'#39526d':'#483643');stroke(c,'#c9b693',6.5)
   for(const a of [-1,1]){
    circle(c,8*a,-93,6.6,'#a16347');circle(c,8*a,-93,4.1,'#273851')
    line(c,0,-66,a*10,-77,'#af944f',2)
   }
   circle(c,0,-113,7,'#956232')
   circle(c,0,-64,7,'#7e8d93')
   circle(c,-32,-124,5,'#d7c3a3')
   c.restore()
  }
  circle(c,0,0,49,'#ae987a');circle(c,0,0,43,'#2a2830')
  for(let i=0;i<6;i++)circle(c,28*cos(PI*i/3),28*sin(PI*i/3),12,'#7b5141')
  circle(c,0,0,17,'#c3954f');circle(c,0,0,12,'#344561')
 })
 const relief=textures.plate('seal',160,160,(c,w)=>{
  c.translate(w/2,w/2)
  for(const [r,col]of [[79,'#7d6555'],[76,'#d3c3a9'],[70,'#685649'],[65,'#a3917c'],[63,'#614a37']])circle(c,0,0,r,col)
  for(let j=0;j<28;j++){
   c.rotate(PI/14)
   c.beginPath();c.ellipse(0,-39,5,22,.24,0,full);fill(c,j%2?'#a9917c':'#bba58b');stroke(c,'#dacaab',1.7)
  }
  circle(c,0,0,27,'#625448');circle(c,0,0,24,'#b9a08a');circle(c,0,0,13,'#926851')
 })
 const diamonds=textures.plate('zigzag',336,90,(c,w,h)=>{
  rect(c,0,0,w,h,'#785642')
  for(let j=0;j<3;j++)for(let i=-1;i<=12;i++){
   const x=28*i+(j%2)*14
   c.beginPath();c.moveTo(x,30*j);c.lineTo(x+14,30*j+15);c.lineTo(x,30*j+30);c.lineTo(x-14,30*j+15);c.closePath()
   fill(c,'#e1ccb1');stroke(c,'#b49279',1.4)
  }
 })
 function legend(key,s,w=1460){
  return textures.plate(key,w,55,(c,w,h)=>{
   rect(c,0,0,w,h,'#dccbae');ink(c,s,w/2,29,0,w-11,'#7d6757','29px Georgia, serif')
  })
 }
 function finish(object){
  textures.finish(object,'Back Bay | Carved inscriptions and doors')
  lights.finish(object,'Back Bay | Stained glass')
 }
 return {rose,relief,glazing,legend,diamonds,finish,textures,lights}
}

export function stonework(B,art){
 function triangle(f,x,y,d,w,h,col,tip=x){
  B.poly([f.p(x-w/2,y,d),f.p(x+w/2,y,d),f.p(tip,y+h,d)],col)
 }
 function curve(f,x,y,d,r,w,c,options={}){
  const {pointed=false,steps=16,alt=null,depth=0}=options
  const p=(i,rad,D)=>{
   const [u,v]=profile(PI*i/steps,pointed)
   return f.p(x+rad*u,y+rad*v,D)
  }
  for(let i=0;i<steps;i++){
   const shade=i%2&&alt?alt:c
   B.poly([p(i,r,d),p(i,r+w,d),p(i+1,r+w,d),p(i+1,r,d)],shade,0,null,i%3?.96:1)
   if(depth){
    B.poly([p(i,r,d-depth),p(i,r,d),p(i+1,r,d),p(i+1,r,d-depth)],shade,0,null,.61)
    B.poly([p(i,r+w,d),p(i,r+w,d-depth),p(i+1,r+w,d-depth),p(i+1,r+w,d)],shade)
   }
  }
 }
 function column(f,x,z,base,h,r,tone=brown,light=granite){
  f.lathe(x,z,[[1.47*r,base],[1.47*r,base+.73*r],[1.16*r,base+r],[1.15*r,base+1.52*r,light],[r,base+1.6*r],
   [.91*r,base+h-1.58*r],[1.1*r,base+h-1.41*r],[1.18*r,base+h-.82*r,light],[1.46*r,base+h-.55*r],[1.45*r,base+h]],tone,8)
 }
 function arch(f,x,y,s,r,opt={}){
  const {d=.16,pointed=false,kind='glass',edge=r*.187,rim=brown,outer=granite,alt=null,depth=.133,double=false,posts=true}=opt
  const rise=pointed?1.516:1,H=s-y+rise*r
  if(kind)art.glazing(kind,pointed,r/H)(f,x,y,d-depth+.006,r*2,H)
  curve(f,x,s,d,r,edge*.65,rim,{pointed,depth,alt,steps:r>2?24:14})
  curve(f,x,s,d+.037,r+edge*.65,edge*.35,outer,{pointed,depth:.071})
  if(double)curve(f,x,s,d+.102,r+edge,.086,rim,{pointed,depth:.148})
  for(const j of [-1,1]){
   f.block(x+j*(r+edge*.313),y,d-depth*.5,edge*.632,s-y,depth,rim)
   f.block(x+j*(r+edge*.806),y,d-.016,edge*.37,s-y,.106,outer)
   if(posts)column(f,x+j*(r+.29*edge),d+.023,y,s-y,edge*.333,rim,outer)
   f.block(x+j*(r+edge*.496),s-.093,d+.043,edge*1.43,.108,.188,outer)
  }
  if(kind!=='vault'&&kind!=='doors')f.block(x,y-.114,d-.021,2*(r+edge)+.137,.14,.213,outer)
 }
 function crest(f,x,y,d,w,h,tone,cap=granite){
  triangle(f,x,y,d,w,h,tone)
  for(const i of [-1,1]){
   f.beam([x+i*w/2,y,d+.01],[x,y+h,d+.01],.099,cap,4)
   f.beam([x+i*w/2,y-.137,d+.01],[x,y+h-.137,d+.01],.058,cedar,4)
  }
 }
 function ring(f,x,y,d,r,w,c,steps=24){
  for(let i=0;i<steps;i++){
   const pt=(a,b)=>f.p(x+cos(a*full/steps)*b,y+sin(a*full/steps)*b,d)
   B.poly([pt(i,r),pt(i,r+w),pt(i+1,r+w),pt(i+1,r)],c)
  }
 }
 function flower(f,x,y,d,r){
  art.rose(f,x,y-r,d,2*r,2*r)
  ring(f,x,y,d+.018,r*.989,r*.063,brown)
  ring(f,x,y,d+.024,r*1.067,r*.081,granite)
  ring(f,x,y,d+.039,r*1.157,r*.049,cedar)
 }
 function cross(f,x,y,d,r=1){
  f.block(x,y,d,.094*r,1.39*r,.094*r,iron)
  f.block(x,y+.958*r,d,.88*r,.091*r,.092*r,iron)
  ring(f,x,y+.992*r,d,.217*r,.043*r,0x9c7641,14)
 }
 return {arch,curve,triangle,column,crest,flower,cross,ring}
}
