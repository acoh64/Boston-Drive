import {ink,rect} from '../../panels.js'
const {sin,cos,PI}=Math

function path(c,points,tint,line){
 c.beginPath()
 for(const [x,y] of points)c.lineTo(x,y)
 if(line){
  c.strokeStyle=tint;c.lineWidth=line;c.stroke()
 }else {c.fillStyle=tint;c.closePath();c.fill()}
}
function ellipse(c,x,y,r,h,col,l=2){
 c.beginPath();c.ellipse(x,y,r,h,0,0,PI*2)
 if(l){c.lineWidth=l;c.strokeStyle=col;c.stroke()}
 else {c.fillStyle=col;c.fill()}
}

// The sign and the bill across the lobby use the same drawn lettering.
// Keep the high M and R and the lower-case counters open at street scale.
export function lettering(c,shade='#f7f6fc'){
 c.save();c.scale(1.122,1.08);c.translate(21,12)
 c.lineCap='butt';c.lineJoin='miter'
 const stroke=p=>path(c,p,shade,21)
 stroke([[12,115],[12,12],[71,84],[130,12],[130,115]])
 for(const a of [200,518]){
  ellipse(c,a,75,38,36.6,shade,20)
  stroke([[a+38,36],[a+38,115]])
 }
 stroke([[273,115],[273,36]])
 c.beginPath();c.moveTo(273,78);c.bezierCurveTo(273,27,338,26,338,73);c.lineTo(338,115)
 c.strokeStyle=shade;c.lineWidth=21;c.stroke()
 c.beginPath();c.moveTo(373,115);c.lineTo(373,11);c.lineTo(426,11)
 c.bezierCurveTo(461,11,461,66,419,66);c.lineTo(375,66);c.moveTo(382,65);c.lineTo(451,115)
 c.stroke()
 stroke([[588,36],[628,105]])
 stroke([[670,36],[599,151]])
 c.restore()
}
export function marquee(art){
 return art.plate('ManRay · the art of nightlife',828,214,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#23202d');g.addColorStop(.64,'#090a11');g.addColorStop(1,'#16111d')
  rect(c,0,0,w,h,g)
  c.save();c.shadowColor='#b98cf1';c.shadowBlur=5
  lettering(c)
  c.restore()
  ink(c,'T H E   A R T   O F   N I G H T L I F E',324,176,34,582,'#ecddff')
 })
}
export function notice(art,text,w=366,h=56,col='#f2dfcb',bg='#1d161e'){
 return art.plate(text,w,h,(c,a,b)=>{
  if(bg)rect(c,0,0,a,b,bg)
  ink(c,text,a/2,b*.53,b*.81,a*.94,col)
 })
}

// Original two-ink handbill illustrations. A crescent and an architectural
// spiral are derived from paths, so both work up close without image files.
export const bills=[['CRYPT','WEDNESDAY','GOTH   /   INDUSTRIAL','#c7aef7'],
 ['HEROES','SATURDAY','NEW WAVE   /   ELECTRO','#f66abc'],
 ['CAMPUS','THURSDAY','ALTERNATIVE   /   POP','#8ddfc9']]
export function flyer(art,index){
 const [night,day,music,color]=bills[index]
 return art.plate(night,264,389,(c,w,h)=>{
  const black='#100e16',white='#f5ecdb'
  rect(c,0,0,w,h,color);rect(c,4,4,w-8,h-8,black)
  ink(c,'40 • P R O S P E C T   S T',132,22,16,239,color)
  c.save();c.beginPath();c.rect(12,37,240,201);c.clip()
  if(index===0){
   for(let i=0;i<33;i++)ellipse(c,132,178,124-i*3,139-i*3,color,.86)
   ellipse(c,132,139,83,83,white,0);ellipse(c,158,115,80,80,black,0)
   for(let i=-5;i<=5;i++){
    const x=132+i*13,y=124+Math.abs(i)*15
    path(c,[[x-11,252],[x-1,y+22],[x,y],[x+1,y+22],[x+11,252]],black)
    path(c,[[x-3,242],[x,y+13],[x+3,242]],color,2)
   }
  }else if(index===1){
   for(let i=0;i<62;i++){
    const t=i*PI/31,u=t+PI/55
    path(c,[[132,136],[132+172*cos(t),136+172*sin(t)],[132+172*cos(u),136+172*sin(u)]],i%2?white:color)
   }
   path(c,[[36,129],[148,46],[204,92],[136,156],[224,129],[91,229],[77,188],[126,134]],black)
   ellipse(c,133,141,53,22,color,3);ellipse(c,133,141,18,18,white,0)
   ellipse(c,134,141,8,13,black,0)
  }else{
   for(let i=-5;i<=5;i++){
    c.save();c.translate(132,137);c.rotate(i*.108)
    path(c,[[-3,0],[-28,93],[-85,0],[-28,-93],[-3,0]],color,2)
    path(c,[[3,0],[28,93],[85,0],[28,-93],[3,0]],white,2)
    c.restore()
   }
  }
  c.restore()
  ink(c,night,132,272,64,242,white,'900 64px Arial')
  rect(c,12,306,240,36,color)
  ink(c,day,132,325,25,212,black)
  ink(c,music,132,364,15,218,white)
 })
}
