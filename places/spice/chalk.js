import {dice} from '../../architectural.js'
import {rect,ink} from '../../panels.js'
import {line,oval} from './paint.js'

// Pastel chalk on the framed specials board over the scale. All coordinates
// here are local to the board, so the same art reads from across the aisle.
export function specials(c,w,h){
 const r=dice(77),slate='#38343a',rose='#ee95a0',white='#f0e5d8',gold='#f8da8d'
 rect(c,0,0,w,h,slate)
 for(let i=0;i<151;i++)oval(c,r()*w,r()*h,r()*127,r()*31,'#e5ddc509',r()-.5)
 c.save();c.scale(w/952,h/461)
 c.lineJoin='round';c.lineCap='round'
 const curve=(color,width,x,y,...v)=>{
  c.beginPath();c.moveTo(x,y)
  for(let i=0;i<v.length;i+=6)c.bezierCurveTo(...v.slice(i,i+6))
  c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 const outline=(x,y,w,h,k=white,a=0,fill=slate,l=2.75)=>{
  oval(c,x,y,w,h,fill,a)
  c.strokeStyle=k;c.lineWidth=l;c.stroke()
 }
 const scrawl=(s,x,y,size,col=rose,a=-.16)=>{
  c.save();c.translate(x,y);c.rotate(a)
  for(let j=0;j<s.length;j++){
   c.save();c.translate(j*(size+.041*size),r()*6);c.rotate(.24*r()-.12)
   ink(c,s[j],0,0,size,size*1.13,col,'normal '+size+'px "Kaiti SC",STKaiti,KaiTi,serif');c.restore()
  }
  c.restore()
 }
 scrawl('新品',46,83,47,rose,-.32)
 scrawl('口水鸡',187,181,69)
 scrawl('蒜香脆皮鸡',127,259,56,rose,-.025)
 scrawl('开吃',459,237,42,white,.68)
 ink(c,'$12.00',73,185,46,119,rose,'italic 46px "Chalkboard SE",Georgia')
 ink(c,'$17.95',79,319,39,116,rose,'italic 43px "Chalkboard SE",Georgia')
 line(c,rose,3,158,96,193,28,222,73,261,16,278,78,352,41,341,99,433,81,391,123,479,157,417,185)
 c.save();c.translate(51,4)
 outline(237,374,152,53,gold,.02)
 outline(235,365,141,41,gold)
 outline(235,345,97,49,gold,.06)
 outline(181,347,36,18,gold,.73);outline(286,355,39,18,gold,-.51)
 for(const x of [177,265]){
  curve(gold,3,x+35,360,x+1,372,x-42,335,x-55,298,x-51,277,x-28,322,x+16,318)
  outline(x-56,297,12,7,gold,.6)
  for(let j=0;j<9;j++)line(c,gold,1.6,x-7+5*j,344-j*.7,x-2+5*j,356-j*.7)
 }
 c.restore()
 // A very hungry, very impatient rabbit running with a long ladle.
 outline(678,103,18,71,white,-.149);outline(749,86,20,81,white,.756)
 curve(rose,3,676,109,657,69,678,24,659,54)
 outline(805,323,22,21)
 outline(710,304,96,68,white,.48)
 outline(644,368,23,66,white,.677);outline(774,374,61,19,white,-.371)
 outline(678,266,62,23,rose,.08,'#a55a65')
 outline(676,177,115,90,white,-.052)
 for(const s of [-1,1]){
  const x=675+s*53
  outline(x,169,18,17,rose)
  for(let i=0;i<19;i++)line(c,rose,1.55,x+9*sin(i),169+i*.96-9,x+7*sin(i+1),169+i*.96-8)
  line(c,white,3,x-13*s,143,x+4*s,126)
  for(let j=0;j<6;j++)line(c,rose,1.41,x-19+5*j,198,x-14+5*j,211)
 }
 curve(white,3,650,182,650,202,674,201,674,184,677,204,699,199,698,178)
 outline(674,178,6,4,white,.1,rose)
 rect(c,667,197,14,12,white,2)
 line(c,slate,1.7,674,198,674,212)
 curve(white,3,651,197,651,237,698,232,699,194)
 line(c,white,19,678,329,826,169);line(c,slate,13,678,329,826,169)
 outline(839,144,63,51,white,-.772,slate,6)
 outline(836,139,56,47,white,-.827)
 outline(818,127,24,7,gold,-.827)
 outline(686,315,22,13,white,.706);outline(754,244,22,14,white,.692)
 curve(white,2,830,392,920,372,863,336,889,326,915,311,915,357,939,341)
 for(let i=0;i<4;i++)line(c,white,1.59,845+i*12,283-i*4,858+i*12,259-i*4)
 for(let j=0;j<12843;j++){
  c.fillStyle=j%7?'#2c2a3140':'#ede8d511'
  c.fillRect(r()*952,r()*461,r()*4.62,r()*3)
 }
 c.restore()
}
const {sin}=Math
