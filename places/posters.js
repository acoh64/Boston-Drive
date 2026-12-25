import {ink,rect} from '../panels.js'
import {dice} from '../architectural.js'

const {PI,floor}=Math
// Procedural prints in the size and proportions of a bar's framed
// photographs. Draw the stage as pools of light, then block in the band.
export function gigs(art){
 const names=['THE GASWORKS','FIDDLE CLUB','CROOKED REEL','THE WILLOWS','HIGH TIDE','MYSTIC AVE','ORCHARD ST.','THE QUAYS']
 const colors=[
  ['#2b231d','#c1a47b','#f8d296','#8f393a'],['#1b2028','#639495','#e3dbb7','#cd6743'],
  ['#251d1c','#b86851','#ffe1a4','#8a2a1d'],['#1a1814','#887c6b','#ddd3c1','#eee1ca'],
  ['#212220','#9e927b','#f1dbab','#685335'],['#151817','#918e85','#dbd5c9','#c3b182'],
  ['#301f1c','#a7602b','#ffe9c0','#ccab5d'],['#35201b','#bd9e7b','#f6dcac','#68412d']]
 function paint(c,w,h,i){
  const rand=dice(91991+911923*i)
  const [dark,middle,light,accent]=colors[(i*3+floor(rand()*5))%8]
  const circle=(x,y,r,k,z=r)=>{
   c.fillStyle=k;c.beginPath();c.ellipse(x,y,r,z,0,0,2*PI);c.fill()
  }
  const line=(a,b,u,v,col,t)=>{
   c.beginPath();c.lineWidth=t;c.strokeStyle=col;c.moveTo(a,b);c.lineTo(u,v);c.stroke()
  }
  const paper=i%5===0
  const title=names[(i+floor(i/8))%8]
  rect(c,0,0,w,h,dark)
  if(i%7===2||i%7===3){
   const sky=i%7===3?light:middle
   rect(c,0,0,w,h*.641,sky)
   circle(45+rand()*89,51,29,accent)
   for(let j=0;j<48;j++){
    const x=j*5,h0=rand()*38+11
    rect(c,x,83-h0,4+rand()*24,h0,dark)
    for(let k=0;k<12;k++)rect(c,x+k%3*4,79-floor(k/3)*4,2,1.5,rand()<.5?middle:light)
   }
   rect(c,0,85,w,31,middle)
   for(let j=0;j<48;j++)rect(c,rand()*w,86+rand()*32,18*rand(),1,j%3?light:dark)
   for(let j=0;j<8;j++){
    const a=j*32-5
    rect(c,a,93,7,27,dark)
    c.beginPath();c.arc(a+19,109,16,PI,2*PI);c.strokeStyle=dark;c.lineWidth=6;c.stroke()
   }
   rect(c,0,88,w,6,accent)
   ink(c,title,w/2,129,27,w-14,light,'bold 26px Georgia')
  }else{
   const count=1+floor(rand()*4)
   for(let j=0;j<11;j++){
    const x=rand()*w
    const cone=c.createLinearGradient(0,0,0,h)
    cone.addColorStop(0,light+'83');cone.addColorStop(1,middle+'12')
    c.fillStyle=cone;c.beginPath();c.moveTo(x,0);c.lineTo(x+54*rand(),h);c.lineTo(x-68*rand(),h);c.fill()
    circle(x,4,4,light)
   }
   if(i%6===0){
    const offset=78*rand()
    for(let j=0;j<4;j++){
     const x=offset+j*29
     line(x,114,x,89,dark,3)
     rect(c,x-18,81,39,22,middle)
     circle(x+3,76,14,light,3)
    }
   }
   for(let k=0;k<count;k++){
    const a=w*(k+.5)/count,y=(paper?.341:.164)*h+rand()*19
    c.save();c.translate(a,y);c.rotate((rand()-.5)*.391)
    const color=rand()<.5?dark:accent,trim=rand()<.6?light:middle
    const s=1.57-count*.181
    c.scale(s,s)
    circle(0,47,26,color,39);rect(c,-18,40,36,62,color)
    circle(1,9,13,trim,17)
    circle(-2,3,14,dark,10)
    if((k+i)%2)circle(-9,19,6,dark,18)
    line(6,12,9,13,dark,1.8)
    if((k+i)%3){
     c.save();c.translate(-4,54);c.rotate(-.327)
     circle(-9,1,14,middle);circle(8,0,11,middle)
     line(9,0,62,-3,dark,4);line(12,-2,64,-5,light,1.5)
     rect(c,55,-8,11,8,middle)
     circle(5,1,5,dark)
     line(-24,-19,-9,0,color,9);line(-11,-2,0,-2,trim,6)
     line(19,-16,28,5,color,7);circle(34,0,5,trim)
     c.restore()
    }else{
     line(20,97,22,18,dark,2);line(31,18,8,18,light,3.6)
     line(15,31,33,34,color,9);line(33,34,18,19,trim,6)
    }
    c.restore()
   }
   if(paper){
    rect(c,0,0,w,38,accent)
    ink(c,title,w/2,21,27,w-13,light,'bold 29px Georgia')
    rect(c,0,117,w,30,dark)
    ink(c,'SHOW   ·   '+(10+i%18)+'   APR   ·   8PM',w/2,131,17,w-24,light)
   }else for(let j=0;j<53;j++)circle(w*rand(),h-rand()*13,7+rand()*11,dark)
  }
  for(let j=0;j<786;j++)rect(c,w*rand(),h*rand(),1.6,1.56,j%2?'#ffe19528':'#15131a2d')
 }
 return function(kind,i){
  return art.plate('Gig '+i,202,146,(c,w,h)=>paint(c,w,h,i))
 }
}
