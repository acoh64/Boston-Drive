import {ink} from '../../panels.js'

// Individual bent channels. The double white tube bends through the U
// and J, with deliberate breaks in the tubes at the crown of the O.
export function channels(c){
 c.moveTo(136,55);c.bezierCurveTo(123,36,54,17,46,64)
 c.bezierCurveTo(37,108,140,95,132,143)
 c.bezierCurveTo(127,187,64,174,39,150)
 c.moveTo(226,37);c.bezierCurveTo(159,41,161,174,237,172)
 c.bezierCurveTo(309,172,306,43,248,37)
 c.moveTo(341,41);c.lineTo(420,41);c.moveTo(399,44);c.lineTo(399,134)
 c.bezierCurveTo(399,188,336,177,327,147)
 c.moveTo(475,35);c.lineTo(475,118);c.bezierCurveTo(475,191,583,191,583,118);c.lineTo(583,35)
 c.moveTo(648,165);c.lineTo(648,71);c.lineTo(686,71)
 c.bezierCurveTo(723,73,721,114,688,115)
 c.bezierCurveTo(730,119,725,166,687,166);c.lineTo(648,166)
 c.moveTo(648,115);c.lineTo(687,115)
 c.moveTo(750,174);c.lineTo(784,71);c.lineTo(799,71);c.lineTo(835,174)
 c.moveTo(766,137);c.lineTo(816,137)
}
export function marquee(art,f){
 for(let k=0;k<3;k++){
  const plate=art.plate('Boylston tubes '+k,880,212,c=>{
   c.beginPath();channels(c)
   c.lineCap='butt';c.lineJoin='round'
   const stroke=(color,w)=>{c.strokeStyle=color;c.lineWidth=w;c.stroke()}
   stroke(k?'#288865':'#152731',65)
   if(k===2){
    stroke('#52ffa6',58);stroke('#15221d',49)
    c.shadowColor='#a6ff61';c.shadowBlur=14
    stroke('#efffbb',33);stroke('#fff5b6',29);stroke('#30312b',10)
    c.shadowBlur=0
   }
  })
  plate(f,-.07,4.874,.401+k*.083,5.66,1.397)
 }
 for(const s of [-1,1]){
  const title=s>0?'GRILL':'SPORTS BAR',w=s>0?1.796:3.546
  const plate=(light)=>art.plate(title+light,s>0?290:541,109,(c,pixels)=>{
   c.textAlign='center';c.textBaseline='middle';c.font='900 96px Digits, Impact, Arial, sans-serif'
   c.fillStyle=light?'#fffdf4':'#251c19'
   c.fillText(title,pixels*.5,57,pixels-14)
  })
  plate(false)(f,s*7.652,5.158,.169,w,.671)
  plate(true)(f,s*7.652,5.197,.245,w,.671)
 }
}
export function address(art,f){
 const n=art.plate('Door number',184,58,c=>ink(c,'1265',92,31,46,178,'#fffcee','bold 47px Georgia'))
 n(f,8.719,3.267,.144,.674,.184)
 for(const [i,s] of [...'1265'].entries()){
  art.plate(s,48,64,c=>ink(c,s,24,34,53,45,'#efebe6'))(f,6.833,2.717-i*.224,.23,.124,.174)
 }
 const notice=art.plate('Entry',192,234,c=>{
  c.fillStyle='#191f22';c.fillRect(0,0,192,234)
  c.strokeStyle='#7bd297';c.lineWidth=5;c.strokeRect(7,7,178,220)
  ink(c,'SOJUba',96,49,39,162,'#98ffbb')
  ink(c,'KOREAN',96,104,28,161);ink(c,'BAR & GRILL',96,134,25,160)
  ink(c,'BOSTON',96,191,20,160,'#abc4c3')
 })
 notice(f,8.147,1.169,.126,.237,.289)
}

export function relief(art,f){
 const plaster=art.plate('Cast limestone · acanthus',756,265,(c,w,h)=>{
  function half(tone,x0,y0){
   c.save();c.translate(x0,y0);c.strokeStyle=tone;c.lineCap='round';c.lineJoin='round'
   c.beginPath();c.moveTo(15,244);c.lineTo(737,244);c.lineTo(721,209)
   c.lineTo(577,143);c.lineTo(574,84);c.lineTo(483,84)
   c.bezierCurveTo(477,1,284,1,276,84)
   c.lineTo(181,84);c.lineTo(181,143);c.lineTo(31,209);c.closePath()
   c.lineWidth=10;c.stroke();c.fillStyle='#b4a28a';c.fill()
   c.translate(378,0);c.lineWidth=6
   for(const s of [-1,1]){
    c.save();c.scale(s,1);c.beginPath()
    c.moveTo(1,49);c.bezierCurveTo(45,49,61,68,61,105)
    c.lineTo(61,177);c.bezierCurveTo(61,234,8,221,3,210)
    c.moveTo(103,103);c.lineTo(103,213);c.lineTo(277,213)
    c.moveTo(128,169);c.bezierCurveTo(195,136,214,219,157,201)
    c.bezierCurveTo(135,196,163,166,177,187)
    c.moveTo(114,183);c.bezierCurveTo(112,77,164,87,168,132)
    c.moveTo(219,186);c.bezierCurveTo(223,221,248,183,270,205)
    c.stroke();c.restore()
   }
   c.restore()
  }
  half('#675547',3,6);half('#e5ddc8',0,0)
 })
 plaster(f,0,6.779,.354,3.645,1.345,0xf5ede5,.763)
}
