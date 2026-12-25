import {dice} from '../../architectural.js'
import {ink,rect} from '../../panels.js'

const {cos,sin,PI}=Math
export function oval(c,x,y,w,h,col,a=0){
 c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fillStyle=col;c.fill()
}
export function line(c,col,w,x,y,...pts){
 c.beginPath();c.moveTo(x,y)
 for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
 c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
// Draw the running brush script as tapered ink strokes, including on
// machines without CJK fonts. These are proportioned to the gold fascia.
const glyphs=[
 [[18,26,56,18,73,16],[53,21,36,53,31,78],[22,56,45,47,70,44,61,72],[10,83,51,73,84,70]],
 [[6,35,10,72],[7,39,33,27,28,58,14,63],[43,29,69,20,84,19],[32,54,66,40,90,38],[66,7,61,47,61,89,51,81],[62,46,45,67,25,81],[68,49,86,68,95,75]],
 [[7,53,52,42,79,30,92,30],[45,14,44,53,49,71,61,77,84,73,84,62]],
 [[27,20,33,43],[27,21,69,10,74,15,57,38,35,42],[10,59,14,86],[9,60,42,51,35,77,14,82],[54,54,59,82],[53,55,86,47,77,75,59,80]],
 [[7,35,34,24],[23,10,19,86],[19,38,5,68],[23,46,34,54],[42,20,85,11,79,25,44,31],[42,19,44,33],[33,29,92,18],[64,5,59,49],[39,38,43,52],[39,39,84,31,81,43,43,52],[31,66,91,53],[56,47,47,68,66,75,84,83],[79,55,68,70,48,84,30,89]]
]
export function letters(c,x,y,width,color){
 const r=dice(51)
 c.save();c.translate(x,y);c.scale(width/545,width/545)
 function stroke(pts,weight){
  const n=pts.length/2
  for(let j=1;j<n;j++){
   const a=pts[2*j-2],b=pts[2*j-1],u=pts[2*j]-a,v=pts[2*j+1]-b
   const N=1+Math.ceil(Math.hypot(u,v)*.61)
   for(let k=0;k<=N;k++){
    const s=k/N,t=(j-1+s)/(n-1)
    const w=(.43+.56*(1-t)+.23*sin(t*PI)+r()*.13)*weight
    oval(c,a+s*u,b+s*v,w,w*.77,color,-.56)
   }
  }
 }
 const ring=[]
 for(let j=0;j<=72;j++){
  const a=.08+(72-j)*PI*.0261
  ring.push(53+59*cos(a)+r(),53+60*sin(a)+r())
 }
 stroke(ring,3.9)
 for(const [j,glyph]of glyphs.entries()){
  c.save();c.translate(j?27+j*105:5,j?2:4);c.transform(.97,-.01,-.035,1,0,0)
  for(const p of glyph)stroke(p,j===4?4.51:6.31)
  c.restore()
 }
 c.restore()
}
export function masthead(c,w,h){
 const g=c.createLinearGradient(0,45,0,h-52)
 for(const [p,col]of [[0,'#fff5bb'],[.29,'#ffd87b'],[.51,'#fff6b1'],[1,'#e4ac52']])g.addColorStop(p,col)
 const title=color=>{
  ink(c,'5 SPICES HOUSE',545,153,232,825,color,'bold 226px "Times New Roman",Times,serif')
  letters(c,1036,76,790,color)
 }
 c.save();c.scale(w/1940,h/303)
 c.shadowOffsetY=8;c.shadowOffsetX=6;c.shadowBlur=11;c.shadowColor='#000'
 c.translate(4,7);title('#79501a')
 c.shadowBlur=0;c.shadowColor='transparent'
 c.translate(-2,-4);title('#a87732')
 c.translate(-2,-3);title(g)
 c.restore()
}
export function dish(c,x,y,size,k=1){
 const r=dice(k+567)
 c.save();c.translate(x,y);c.scale(size/100,size/100)
 oval(c,0,4,96,85,'#372c1d55')
 oval(c,0,0,96,83,'#fffcf2');oval(c,0,0,82,69,'#ebc597')
 oval(c,1,0,78,66,'#b8411c')
 for(let j=0;j<145;j++){
  const q=r()*PI*2,a=r()**.54,h=k%2
  const col=[h?'#ecad4e':'#80381b','#efe0ab','#6e852f',h?'#653817':'#faba58','#c03211','#428132','#ffa020'][(r()*7)|0]
  const x=67*a*cos(q),y=59*a*sin(q)
  oval(c,x,y+3,11,6,'#481e11',j)
  oval(c,x,y,r()*8+6,6,col,j)
  oval(c,x-3,y-2,3,1,'#ffffc983',j)
 }
 c.restore()
}
export function menuBill(art,k){
 return art.plate('Dinner window '+k,373,238,(c,w,h)=>{
  const red=k===1,fg=red?'#ffefb8':'#802419'
  rect(c,0,0,w,h,red?'#8a2123':'#f7efdc')
  rect(c,1,2,42,195,'#aa301b')
  for(const [i,ch]of [...'五味七品樓'].entries())ink(c,ch,21,26+i*37,29,35,'#fff6d9')
  ink(c,['LUNCH SPECIALS','SICHUAN CUISINE','DRY POT'][k],161,29,27,207,fg,'bold 28px Georgia')
  const items=[['PORK DUMPLINGS','SPICY GREEN BEANS','CRISPY CHICKEN','DAN DAN NOODLES'],['KUNG PAO CHICKEN','MA PO TOFU','CUMIN LAMB','BOILED FISH'],['CHOOSE A SIZE','PICK 3 VEGETABLES','ADD 3 PROTEINS','CHOOSE YOUR SPICE']]
  for(const [j,t] of items[k].entries()){
   ink(c,t,53,61+36*j,15,172,fg,'bold','left')
   rect(c,52,78+36*j,167,1,fg)
  }
  dish(c,295,68,73,k);dish(c,293,153,69,k+1)
  rect(c,2,201,369,35,'#e5b749')
  ink(c,'5 SPICES HOUSE   ·   546 MASS AVE',186,220,22,357,'#44261c','bold 22px Georgia')
 })
}
export function vinyl(art){
 return art.plate('Hours and monogram',314,502,c=>{
  c.scale(.93,.93)
  letters(c,8,57,326,'#fffdf2')
  ink(c,'5 SPICES HOUSE',170,165,39,319,'#fffdf1','italic bold 40px Georgia')
  for(const [k,s]of ['DINE IN   •   TAKE OUT','546   MASSACHUSETTS   AVE','CENTRAL   SQUARE'].entries()){
   ink(c,s,169,227+k*22,18,231,'#e6e6dd','bold')
  }
  ink(c,'ACCESSIBLE',124,427,32,208);ink(c,'ENTRANCE',124,461,32,205)
  line(c,'#fff',6,47,487,211,487,199,478)
  oval(c,265,398,11,11,'#fff')
  line(c,'#fff',8,265,408,270,443,303,443,317,474,327,471)
  line(c,'#fff',8,268,427,294,427)
  c.beginPath();c.arc(270,458,27,.12,PI*1.34);c.stroke()
 })
}
