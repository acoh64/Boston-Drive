import {paper,ink,gold,red,pine,green,steel,ice} from './press.js'

// Respective retirement years on the mounts. Stylized number banners,
// using club colors, rafters and pennant cuts instead of team marks.
export function retired(name,n,cloth,edge,thread){
 return ({wash,fill,line,box,text,ellipse,crowd})=>{
  wash(0,258,ink,steel)
  crowd(168,93,cloth)
  for(let i=-1;i<5;i++){
   const x=i*61
   line('#574d3d',6,x,0,x+61,40,x+122,0)
   line('#ae8d56',1,x,0,x+61,40,x+122,0)
  }
  for(const y of [3,40])box(ink,0,y,244,9)
  for(let x=0;x<244;x+=15){
   ellipse('#efdc9880',x,49,11,12)
   ellipse(paper,x,47,5)
  }
  for(const x of [46,198])line(paper,2,x,0,x,34)
  line(ink,8,26,27,218,27);line(gold,2,26,25,218,25)
  fill('#17141189',41,30,212,30,212,218,126,253,41,218)
  fill(edge,37,25,207,25,207,213,122,246,37,213)
  fill(cloth,44,32,200,32,200,208,122,238,44,208)
  fill('#ecdfb923',44,33,151,33,124,238,75,221)
  for(const x of [48,122,196])ellipse(ink,x,35,3)
  text(thread,name,122,68,28,139)
  box(edge,55,86,134,3)
  text(edge,n,125,149,112,132)
  text(thread,n,121,146,112,131)
  box(edge,55,195,134,3)
  text(thread,'RETIRED',122,211,16,94)
 }
}

export function redSeat({wash,fill,box,at,text,ellipse,line}){
 wash(0,258,'#4c4f43',ink)
 function seat(x,y,bright=false){
  const rim=bright?'#fd783c':green,color=bright?'#ce281e':pine,mid=bright?'#952419':'#064237'
  at(x,y,0,1,()=>{
   fill(ink,-52,-36,[0,-59,52,-36],50,30,41,59,-47,57)
   fill(rim,-47,-36,[-5,-53,47,-36],44,31,-44,31)
   fill(color,-45,-32,[0,-48,45,-32],41,30,-41,30)
   fill(mid,-36,-26,[0,-36,36,-26],33,17,-33,17)
   line(rim,2,-36,-22,-33,13,33,13)
   for(const side of [-1,1]){
    box(ink,49*side-5,5,10,42)
    ellipse(steel,49*side,7,5)
    ellipse(ice,49*side-1,6,1.7)
   }
   fill(color,-40,22,39,22,45,43,-45,43)
   line(rim,3,-44,44,44,44)
   if(bright){
    ellipse(paper,0,-8,16)
    text(ink,'21',0,-7,21,29)
   }
  })
 }
 for(let j=-1;j<3;j++){
  for(let i=-2;i<=2;i++)seat(122+i*102+j*25,122+j*82,!i&&!j)
 }
 box(ink,0,0,244,45)
 text(paper,'502 FT',122,24,36,209)
 box(ink,0,222,244,36)
 text(paper,'SEC 42    ROW 37    SEAT 21',122,241,16,225)
}

export function switzer({wash,box,text,at,fill,line,ellipse}){
 wash(0,257,'#565f60',ink)
 for(let i=0;i<4;i++){
  const x=i*77
  fill('#858e8a',x,65,x+42,30,x+76,63,x+76,132,x,132)
  for(let j=0;j<3;j++)box(ink,x+7+j*21,72,13,31)
 }
 // Personal number on an old running top, pinned to a grey handbill.
 fill('#766553',0,95,23,66,[55,46,89,38],155,38,[213,52,240,82],244,92,244,266,0,266)
 fill('#52443d',53,214,31,109,43,134,61,104,59,191,77,266,31,266)
 fill('#52443d',189,218,185,121,201,147,214,109,207,192,222,266,176,266)
 fill('#371d19',64,45,[122,6,178,42],[133,107,64,45])
 line('#a99780',6,67,44,[122,112,176,43])
 line('#635446',3,41,63,63,91,39,125)
 line('#635446',3,198,67,181,99,204,137)
 at(122,155,-.105,1,()=>{
  box(ink,-84,-56,176,129)
  box(paper,-88,-63,176,129)
  text(ink,'BOSTON',0,-41,21,136)
  text(ink,'261',0,13,87,160)
  for(const x of [-78,78])for(const y of [-52,56]){
   ellipse('#a9865d',x,y,4)
   line(ink,2,x-4,y+4,x+6,y-4)
   line(steel,1,x-5,y+3,x+6,y-5)
  }
 })
 box(ink,0,0,244,30);text(paper,'BOSTON MARATHON',122,16,20,227)
}

export function shield({wash,crowd,box,fill,ellipse,line,at,text,flurry}){
 const navy='#103557',silver='#bcc5c4'
 wash(0,258,ink,navy);crowd(52,100,red)
 box('#23633a',0,152,244,106)
 line('#bcd0ac',2,0,162,244,162)
 // The supporters’ scarves flank the silver shield.
 for(const x of [22,222]){
  box(red,x-14,15,28,173)
  for(let j=0;j<4;j++)box(navy,x-14,23+41*j,28,23)
  for(let j=0;j<5;j++)line(ice,2,x-11+j*5,185,x-11+j*5,203)
 }
 flurry(82,[red,paper,navy])
 box(navy,0,0,244,47)
 text(paper,'NEW ENGLAND',122,16,24,225)
 text(paper,'R E V O L U T I O N',122,36,14,210)
 ellipse(ink,122,178,79,11)
 ellipse(steel,122,122,69)
 ellipse(ice,122,118,69)
 ellipse(navy,122,118,65)
 ellipse(silver,122,119,61)
 ellipse(ink,122,118,48)
 ellipse(steel,122,118,45)
 ellipse(ice,122,116,40)
 for(let i=0;i<12;i++)at(122,118,i*Math.PI/6,1,()=>{
  line(ice,4,0,-59,0,-52)
  ellipse(ink,0,-55,1.5)
 })
 fill('#f9f6e7ab',122,118,58,87,91,60)
 fill('#f9f6e7ab',122,118,186,152,134,183)
 text(navy,'73',122,112,45,66);text(navy,'POINTS',122,141,13,55)
 box(ink,0,204,244,54)
 text(paper,'SUPPORTERS’',122,219,21,217)
 text(paper,'SHIELD',122,244,30,220)
}

export function bout({wash,box,fill,line,ellipse,text,at}){
 const dark='#281913'
 wash(0,258,'#f0daa5','#d3b97d')
 box(dark,0,0,244,37)
 text(paper,'BOSTON GARDEN',122,20,24,227)
 text(dark,'WORLD WELTERWEIGHT TITLE',122,53,16,216)
 box(dark,10,67,224,2);box(dark,10,72,224,1)
 text(dark,'SAXTON',122,94,43,217)
 text(dark,'vs.',122,129,23,44)
 text(red,'DeMARCO',122,166,43,222)
 for(const s of [-1,1])at(122+73*s,131,-.39*s,.59,()=>{
  fill(dark,-25,-20,[0,-22,28,-20],21,3,16,21,-18,22,-25,-10)
  line(paper,2,-18,8,16,8)
  ellipse(dark,0,-12,27,16)
  ellipse(red,0,-13,24,13)
  ellipse(dark,-20,-1,9,10,.7)
  ellipse(red,-20,-1,7,7,.7)
  line(paper,2,-13,-16,[1,-25,16,-18])
 },s)
 box(dark,10,190,224,3)
 text(dark,'FRIDAY    •    APRIL 1',122,212,22,221)
 box(dark,0,232,244,26)
 text(paper,'B O S T O N   •   M A S S',122,246,14,212)
}

// A commemorative poster in the old red-and-black prizefight palette.
export function brockton({wash,box,text,line,ellipse,at,fill}){
 const black='#201711'
 wash(0,258,'#efcd91','#c29865')
 box(red,0,0,244,45)
 text(paper,'BROCKTON',122,24,34,226)
 box(black,0,45,244,26)
 text(paper,'H E A V Y W E I G H T',122,59,16,215)
 line(black,2,65,71,112,133,203,71)
 for(const sign of [1,-1])at(119+27*sign,124,-.31*sign,1,()=>{
  box(black,-20,-31,37,34)
  box(red,-17,-28,31,30)
  for(let j=0;j<3;j++)line(paper,2,-10,-22+5*j,8,-25+5*j)
  ellipse(black,1,20,29,34);ellipse(red,2,22,25,29)
  ellipse(black,19,6,13,21,-.5);ellipse(red,19,6,9,18,-.5)
  line(paper,4,-14,31,[-10,43,5,41])
 },sign)
 text(black,'49–0',122,203,57,218)
 box(black,0,231,244,27);text(paper,'UNDEFEATED',122,246,18,224)
}

export function pride({wash,box,text,ellipse,line,flurry,at,fill}){
 wash(0,258,'#192333','#484429')
 flurry(109,[gold,paper])
 for(const s of [-1,1])at(122,134,s*.77,1,()=>{
  line(ice,9,0,-107,0,95,-31,94)
  line(ink,5,0,-64,0,94,-30,93)
  for(let i=0;i<5;i++)line(gold,3,-3,7*i-109,3,7*i-106)
 },s)
 ellipse(gold,122,126,66)
 ellipse(ink,122,126,62)
 ellipse(ice,122,126,56)
 ellipse(gold,122,126,53)
 // First Isobel Cup, marked with a puck in a gold medallion.
 fill(ink,89,128,155,128,155,147,[122,163,89,147])
 ellipse('#473c35',122,128,33,11)
 ellipse(paper,122,127,27,7)
 text(ink,'1st',122,100,25,57)
 box(gold,0,0,244,44);text(ink,'ISOBEL CUP',122,24,31,228)
 box(ink,0,211,244,47);text(paper,'CHAMPIONS',122,236,32,227)
}
