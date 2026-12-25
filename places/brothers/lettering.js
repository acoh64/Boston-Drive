// All shop graphics are drawn into local atlases, including the
// lettering on the umbrellas and the player's paper bag.
import {rect,ink} from '../../panels.js'

export const charcoal='#202525',cream='#fff5c8',lime='#cddd63'
export function condensed(c,text,x,y,w,h,col,outline){
 c.save()
 c.font='900 100px Arial, sans-serif'
 c.textAlign='center';c.textBaseline='alphabetic'
 const m=c.measureText(text)
 c.translate(x,y+h/2)
 c.scale(w/Math.max(1,m.width),h/(m.actualBoundingBoxAscent||73))
 if(outline){
  c.lineWidth=4;c.lineJoin='round';c.strokeStyle=outline
  c.strokeText(text,0,0)
 }
 c.fillStyle=col;c.fillText(text,0,0)
 c.restore()
}
export function logo(c,w,h){
 c.save()
 c.scale(w/864,h/300)
 rect(c,0,0,864,300,'#161c1b')
 for(const y of [18,28]){
  rect(c,24,y,816,5,y===18?cream:lime)
  for(const x of [25,714])rect(c,x,228+y-18,125,5,cream)
 }
 c.save()
 c.transform(1,0,-.04,1,4,0)
 condensed(c,'BROTHERS',434,124,805,139,cream,'#b6a751')
 c.restore()
 condensed(c,'M A R K E T P L A C E',432,234,522,44,cream)
 c.restore()
}
export function marketSigns(art){
 const sign=art.plate('Brothers',864,300,logo)
 function department(text,f,x,width){
  // Individual raised letters stand off the dark aluminium louvres.
  const draw=art.plate(text,616,63,(c,w,h)=>{
   condensed(c,text,w/2+1,h*.57,w-8,h*.77,'#252e17','#303428')
   condensed(c,text,w/2-1,h*.47,w-8,h*.77,'#e0f068')
  })
  draw(f,x,3.934,.26,width,.445)
 }
 function window(lines,f,x){
  const decal=art.plate(lines.join(' '),160,226,(c,w,h)=>{
   lines.forEach((s,i)=>condensed(c,s,w/2,30+i*51,145,43,'#fffeec'))
  })
  decal(f,x,1.254,.097,.61,.891)
 }
 const caution=art.plate('Automatic door',92,94,(c,w)=>{
  c.beginPath();c.arc(46,46,44,0,2*Math.PI);c.fillStyle='#f4ca42';c.fill()
  rect(c,4,34,84,25,charcoal)
  ink(c,'AUTOMATIC',w/2,25,12,60,charcoal)
  ink(c,'CAUTION',w/2,47,17,80,cream)
  ink(c,'DOOR',w/2,68,14,60,charcoal)
 })
 return {sign,department,window,caution}
}

// Small illustrated elevation for the Places directory.
export function brothersPrint({box,poly,ring,glass,words,beam}){
 for(let i=0;i<2;i++){
  const y=10+i*23
  glass(6,y,152,22,18)
  for(let j=0;j<3;j++)box(6,y+2+2*j,152,1.12,'#c9d9d7')
  for(let j=0;j<5;j++)box(6+j*37.5,y,2,23,'#d9e3df')
 }
 box(5,55,154,4,'#ecf4ee')
 box(6,59,152,11,'#46524f')
 glass(6,70,152,30,18,true)
 box(6,89,152,2,lime)
 for(const x of [73,83,93])box(x,75,1.4,25,cream)
 box(73,75,21,1.4,cream)
 box(12,60,57,21,charcoal);box(14,62,53,.8,lime)
 words('BROTHERS',40,69,51,12,cream)
 words('M A R K E T P L A C E',40,77,35,4.5,cream)
 words('BAKERY • FLORAL',87,65,31,4.4,lime)
 for(let j=0;j<3;j++){
  const x=109+20*j
  box(x-.65,81,1.3,22,charcoal)
  poly('#232c2f',x-11,87,x-10,83,x,78,x+10,83,x+11,87)
  box(x-10,86,20,1,lime)
  box(x-8,98,16,6,charcoal)
  for(let i=0;i<7;i++)ring(x-6+i*2,98-i%2,1.45,i%3?'#dd6679':'#6c9443')
 }
 beam(82,103,26,6,'#ffd883')
}
