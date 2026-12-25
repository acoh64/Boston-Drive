import * as T from 'three'
import {ink,rect} from '../../panels.js'
import {batch} from '../../architectural.js'
import {disposeObject} from '../../raceMarks.js'
import {releaseCanvas} from '../../staticBuffers.js'
import {actionBar} from '../actions.js'
import {lens} from '../space.js'
import {floorY} from './plan.js'

const pages=[
 ['Last train',
  'At Park Street, the last Green Line train sighed to a stop. On the empty seat beside me lay a little red book. A paper ticket marked a page halfway through.'],
 ['A borrowed ride',
  'Someone had drawn a swan on the ticket. As we rolled under the Common, I opened the book. A whole fleet of swan boats floated out into the aisle.'],
 ['Copley',
  'The doors slid open. The boats sailed up the steps, crossed Dartmouth Street and slipped between the library doors. I followed, carrying the book.'],
 ['Home again',
  'A green lamp blinked twice. I put the book on the table. By morning the swans were ink again, and my train was waiting on the very next page.']
]
const inkBlue='#243f49',copper='#b65e36',gold='#e8b861',ivory='#fdf4d6',mint='#5b9176'

function picture(c,i){
 function poly(color,...p){
  c.fillStyle=color;c.beginPath()
  for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
  c.closePath();c.fill()
 }
 function circle(x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 rect(c,0,0,392,354,inkBlue)
 circle(289,87,48,gold)
 for(let j=1;j<=32;j++)circle(12+(j*73)%352,12+(j*49)%152,j%2?1.2:2.3,ivory)
 if(i===0){
  for(let j=0;j<9;j++)rect(c,0,281+j*8,392,3,'#788680')
  poly('#102333',0,340,300,296,392,296,392,339,0,354)
  poly(ivory,0,102,303,138,303,285,0,315)
  poly(mint,0,212,303,216,303,274,0,295)
  for(let j=0;j<5;j++){
   const x=j*57
   rect(c,x,123+j*6,45,72-j*5,inkBlue,4)
   rect(c,x+4,129+j*6,37,57-j*5,'#b0b093')
  }
  rect(c,263,133,102,158,ivory,14)
  rect(c,264,226,101,44,mint)
  rect(c,273,144,82,72,inkBlue,5)
  ink(c,'COPLEY',314,165,0,73,gold,'bold 18px Arial')
  for(const x of [284,338])circle(x,249,8,ivory)
 }else if(i===1){
  for(let j=0;j<20;j++)rect(c,0,193+8*j,392,8,j%2?mint:'#78a29a')
  for(let j=0;j<51;j++)rect(c,(j*71)%392,196+(j*23)%160,24,2,'#fbf0a3ae')
  c.strokeStyle=ivory;c.lineWidth=20;c.beginPath();c.moveTo(225,235)
  c.bezierCurveTo(245,175,161,91,235,105);c.stroke()
  circle(236,107,17,ivory);circle(242,103,3,inkBlue)
  poly(copper,251,108,272,117,247,117)
  poly(ivory,72,169,125,191,229,184,244,230,223,251,99,251)
  poly(copper,64,246,274,246,249,270,87,270)
  poly(gold,87,187,183,207,221,233,131,228)
 }else if(i===2){
  rect(c,0,132,392,172,'#d5a562');rect(c,4,128,384,11,ivory)
  for(let j=0;j<11;j++){
   const x=26+j*34
   circle(x,169,12,inkBlue);rect(c,x-12,169,24,24,inkBlue)
   rect(c,x-1,165,2,32,gold)
  }
  rect(c,0,202,392,6,ivory)
  for(let j=-1;j<=1;j++){
   const x=196+j*52
   circle(x,258,22,inkBlue);rect(c,x-22,258,44,44,inkBlue)
   rect(c,x-14,260,28,42,copper)
  }
  for(let j=0;j<6;j++)rect(c,90-j*6,300+j*8,212+j*12,6,ivory)
 }else{
  rect(c,0,263,392,91,copper)
  rect(c,192,134,8,146,gold)
  rect(c,142,278,108,9,gold)
  circle(196,130,74,mint)
  rect(c,99,124,196,42,mint,22)
  rect(c,98,164,196,7,ivory)
  poly('#ffe59c40',101,171,292,171,349,308,39,308)
  poly('#732522',62,304,233,284,271,310,89,331)
  poly(ivory,64,299,231,279,269,305,88,326)
  poly('#a93626',63,289,231,271,269,296,88,316)
 }
}

function paint(canvas,index){
 const c=canvas.getContext('2d'),[title,body]=pages[index]
 const w=canvas.width,h=canvas.height
 rect(c,0,0,w,h,'#773428')
 rect(c,6,6,w-12,h-12,'#dfc99e')
 rect(c,8,8,w-16,h-19,'#fbf1d8')
 c.save();c.translate(59,128);picture(c,index);c.restore()
 ink(c,'T H E   M I D N I G H T   B O O K',255,77,0,390,inkBlue,'bold 21px Georgia')
 ink(c,'BOSTON   •   A SHORT STORY',255,544,0,351,copper,'bold 17px Georgia')
 ink(c,title,766,97,0,413,inkBlue,'bold 43px Georgia')
 const words=body.split(' ')
 let line='',y=174
 c.font='29px Georgia, serif'
 for(const w of words){
  const t=line?line+' '+w:w
  if(line&&c.measureText(t).width>408){
   ink(c,line,562,y,0,409,inkBlue,'29px Georgia, serif','left')
   line=w;y+=40
  }else line=t
 }
 ink(c,line,562,y,0,409,inkBlue,'29px Georgia, serif','left')
 ink(c,(index+1)+'   /   '+pages.length,766,544,0,186,copper,'bold 22px Georgia')
 const crease=c.createLinearGradient(460,0,564,0)
 crease.addColorStop(0,'#55220000');crease.addColorStop(.48,'#55220041')
 crease.addColorStop(.51,'#55220062');crease.addColorStop(1,'#55220000')
 rect(c,460,8,104,h-18,crease)
}
function folio(v){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=608
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const material=new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true})
 const B=batch(T,material)
 const f=B.frame(-2.427,-10.72,0,-1,floorY+.807)
 for(const sign of [-1,1]){
  const p=(i,j)=>f.p(i*.356,(1-j)*.069+Math.abs(i)*.022,j*.212)
  const l=sign===1?0:-1,r=l+1
  B.poly([p(l,1),p(r,1),p(r,-1),p(l,-1)],0xffffff,0,[(l+1)/2,0,(r+1)/2,0,(r+1)/2,1,(l+1)/2,1])
  B.poly([p(l,1),p(r,1),f.p(r*.356,-.012,.212),f.p(l*.356,-.012,.212)],0xe0cbab,0,[.1,.128,.3,.128,.3,.13,.1,.13])
  B.poly([p(sign,-1),p(sign,1),f.p(sign*.356,-.012,.212),f.p(sign*.356,-.012,-.212)],0xd8c29e,0,[.1,.128,.3,.128,.3,.13,.1,.13])
 }
 const book=B.mesh('A short story · The Midnight Book')
 book.castShadow=book.receiveShadow=false
 v.group.add(book)
 return {turn(i){paint(canvas,i);map.needsUpdate=true},close(){disposeObject(book);releaseCanvas(canvas)}}
}
export function story(v){
 const book=folio(v)
 let index=0,large=false
 function change(direction){
  index=(index+direction+pages.length)%pages.length
  v.sound.rush?.(2148,1.611,.092,.214)
  refresh()
 }
 function refresh(){
  book.turn(index)
  const [title,body]=pages[index]
  ui.setTitle(large?title:'The Midnight Book',large?body:null,'Bates Hall   ·   Page '+(index+1)+' of '+pages.length)
  ui.title.setAttribute('aria-label',title+'. '+body)
  ui.setButtons([[index===pages.length-1?'Read again':'Turn page',()=>change(1)],
   ['Previous',()=>change(-1)],[large?'Close text':'Large text',()=>{large=!large;refresh()}]])
 }
 const ui=actionBar(v,[],{close:book.close,
  hotkey(code,repeat){
   if(repeat)return
   if(code==='ArrowLeft'||code==='ArrowRight'){
    change(code==='ArrowLeft'?-1:1)
    return true
   }
  },
  pose(cam){
   const fov=Math.min(114,Math.max(49,2*Math.atan(.563/cam.aspect)*180/Math.PI))
   lens(cam,v.plan,[-1.913,8.592,10.72],[-2.451,8.068,large?10.503:10.72],fov)
  }})
 ui.title.setAttribute('aria-live','polite')
 refresh()
 return ui
}
