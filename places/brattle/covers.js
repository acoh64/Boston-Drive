// Original two- and three-ink jackets. Draw the same plates on the carts,
// the selected volume and the inside leaf. All coordinates are in points.
export function plate(c,book){
 const {key,bg,fg,accent}=book
 const {sin,cos,PI}=Math
 const box=(x,y,w,h,tone=fg)=>{c.fillStyle=tone;c.fillRect(x,y,w,h)}
 function dot(x,y,r,tone=fg){
  c.fillStyle=tone;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
 }
 function path(tone,...p){
  c.fillStyle=tone;c.beginPath()
  for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.closePath();c.fill()
 }
 function line(tone,w,...p){
  c.strokeStyle=tone;c.lineWidth=w;c.beginPath()
  for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.stroke()
 }
 function harbor(){
  for(let i=0;i<21;i++){
   const y=182-(i*23+17)%43
   box(i*17,y,15,186-y,fg)
   for(let j=y+3;j<180;j+=7)box(i*17+6,j,4,3,bg)
  }
  box(0,185,340,3)
  for(let i=0;i<57;i++)box((i*67+34)%340,193+(i*23)%73,7+(i*29)%37,i%7===2?2:1.2,i%5===2?accent:fg)
 }
 function stars(){
  for(let i=0;i<38;i++)dot(20+((i*67+11)%307),16+(i*53+3)%112,i%4===0?1.9:1.05)
 }
 function mound(x,y,r){
  dot(x,y,r,accent);box(x-r,y,2*r,r+1,bg)
  for(let i=-3;i<4;i++){
   c.beginPath();c.strokeStyle=bg;c.lineWidth=1.75
   c.ellipse(x,y,r*(.12+Math.abs(i)*.224),r,0,PI,2*PI);c.stroke()
  }
  box(x-r-6,y,2*r+12,6)
 }
 function tree(x,y,h){
  box(x-2.4,y-h,4.8,h)
  for(let j=0;j<6;j++){
   const off=(j%2?1:-1),Y=y-h*(.49+j*.073)
   line(fg,2.5,x,Y,x+off*20,Y-12,x+off*31,Y-34)
   line(fg,1.5,x+off*16,Y-10,x+off*13,Y-33,x+off*7,Y-41)
  }
 }
 c.save();c.beginPath();c.rect(0,0,340,268);c.clip()
 box(0,0,340,268,bg)
 if(key==='ferry'||key==='sail'||key==='bridge'){
  stars()
  dot(key==='sail'?216:107,102,55,accent)
  harbor()
  if(key==='bridge'||key==='sail'){
   const y=key==='sail'?157:117
   box(0,y,340,26,bg);box(0,y,340,7)
   for(let x=0;x<=340;x+=68){
    dot(x,y+46,35,fg);dot(x,y+51,33,bg)
   }
   for(let x of [91,220]){
    box(x,y-29,27,67);box(x-4,y-37,35,7)
    for(let j=0;j<3;j++)box(x+4+j*8,y-25,4,18,bg)
    path(fg,x-6,y-35,x+13,y-58,x+32,y-35)
    box(x+12,y-63,3,6)
   }
   if(key==='bridge'){
    for(let i=0;i<6;i++){
     let x=i*43+32
     box(x,y-19,41,18,accent)
     for(let j=0;j<5;j++)box(x+3+j*7,y-16,5,8,bg)
    }
   }else{
    path(bg,65,219,141,85,213,216)
    path(fg,74,211,140,92,133,213)
    path(accent,145,117,151,212,207,214)
    path(fg,68,218,224,214,199,234,96,235)
   }
  }else{
   path(bg,55,180,285,176,262,219,88,217)
   path(accent,58,187,282,183,273,201,72,205)
   box(85,156,163,26);box(105,127,83,28)
   for(let j=0;j<11;j++)box(91+j*14,161,10,13,bg)
   for(let j=0;j<5;j++)box(111+j*14,132,9,16,bg)
   box(98,120,101,7);box(147,62,4,61)
   path(accent,151,65,181,75,151,83)
   box(209,133,19,23,bg);box(209,133,19,6,accent)
  }
 }else if(key==='ice'||key==='snow'){
  dot(233,78,51,accent)
  for(let i=0;i<6;i++){const h=62+i*11;box(i*58,167-h,54,h)
   for(let y=0;y<3;y++)for(let x=0;x<3;x++)box(8+i*58+x*15,175-h+y*23,9,15,bg)}
  box(0,173,340,6)
  if(key==='ice'){
   for(let i=0;i<12;i++)box(i*35,174,2,18)
   for(let j=0;j<2;j++){
    c.strokeStyle=fg;c.lineWidth=2;c.beginPath()
    c.ellipse(173+j*58,224-j*8,32,17,-.15,0,2*PI);c.stroke()
   }
   tree(62,248,166)
   dot(197,134,6,accent)
   line(accent,7,155,162,194,146,171,179,140,200)
   line(accent,7,184,161,206,185,199,215)
   line(accent,5,187,150,221,152,239,139)
  }else{
   path(fg,0,175,340,157,340,268,0,268)
   for(let i=0;i<8;i++)path(bg,145+i*24,166,152+i*24,166,111+i*24,268,99+i*24,268)
   box(81,72,8,146,bg)
   path(bg,64,34,79,23,90,23,105,34,100,77,70,77)
   box(74,40,21,29,accent);dot(85,22,4,bg)
   for(let i=0;i<136;i++)dot((i*31.3)%340,(i*i*53)%179,1+(i%3)*.68,i%2?bg:fg)
  }
 }else if(key==='red'){
  const x=175
  for(let i=0;i<11;i++){dot(x,220,211-i*9,i%2?bg:fg)}
  box(0,186,340,82,bg)
  for(let dx of [-1,1])for(let w of [93,125])
   line(fg,4,x+dx*w,274,x+dx*36,177)
  box(95,81,160,132,fg);box(99,86,152,121,bg)
  box(105,101,140,37,accent)
  for(let i=0;i<3;i++)box(110+45*i,111,40,58,fg)
  box(104,173,141,21,accent);box(131,94,88,5)
  for(let i of [114,236])dot(i,185,6)
  dot(x,185,9)
 }else if(key==='park'){
  dot(207,112,94,accent)
  for(let x of [56,272]){
   for(const i of [-1,1])line(fg,4,x+i*16,163,x+i*6,64)
   box(x-23,46,54,26)
   for(let j=0;j<2;j++)for(let i=0;i<6;i++)dot(x-17+i*8,53+j*10,3,bg)
  }
  box(0,127,340,100,bg);box(0,127,340,5)
  box(42,141,229,68)
  for(let i=0;i<14;i++)for(let j=0;j<3;j++)box(50+i*15,148+j*19,11,16,bg)
  for(let j=0;j<21;j++)line(fg,2,281,129+4*j,298,129+4*j)
  for(let x of [279,298])box(x,114,3,113)
  line(fg,3,0,215,340,215)
  for(let j=0;j<6;j++)box(0,224+j*6,340,j%2===0?2:1)
  dot(178,192,42,bg);dot(178,192,39)
  for(let sign of [-1,1])for(let j=-4;j<5;j++){
   const y=j*7,x=178+sign*(14+.016*y*y)
   line(accent,3,x,192+y,x+7*sign,187+y)
  }
 }else if(key==='map'){
  for(let x=-300;x<450;x+=11)line(accent,1,x,0,x+273,273)
  const land=[0,7,108,44,147,127,214,113,246,6,287,2,314,83,248,172,147,197,138,251,0,276]
  path(fg,...land)
  for(let i=0;i<64;i++){
   const x=24+(i*7)%93,y=80+(i*59)%131
   box(x,y,13-i%3,6,bg)
  }
  for(let i=0;i<9;i++)line(bg,2,137+i*9,140-i*2,141+i*11,180-i*2)
  line(accent,5,65,192,136,154,201,146,286,58)
  for(let i=0;i<5;i++)dot(133+23*i,155-6*i,4,accent)
  dot(263,222,34,fg);dot(263,222,31,bg)
  for(let i=0;i<8;i++){
   const r=i*PI/4
   path(i%2?accent:fg,263,222,263+cos(r-.27)*9,222+sin(r-.27)*9,263+cos(r)*30,222+sin(r)*30)
  }
 }else if(key==='whale'){
  stars();dot(232,73,56,accent)
  c.fillStyle=fg;c.beginPath();c.moveTo(33,169)
  c.bezierCurveTo(94,109,220,150,249,74)
  c.quadraticCurveTo(216,85,199,43)
  c.quadraticCurveTo(236,42,254,65)
  c.quadraticCurveTo(286,36,309,54)
  c.quadraticCurveTo(295,83,265,81)
  c.bezierCurveTo(257,198,191,223,80,216)
  c.quadraticCurveTo(31,210,33,169);c.fill()
  dot(82,175,5,bg)
  for(let j=0;j<4;j++)line(bg,2,34,181+6*j,70,192+5*j,117,191+5*j)
  for(let i=0;i<65;i++)box((i*39)%340,219+(i*7)%40,13+i%18,1.4)
 }else if(key==='tea'){
  dot(180,122,99,accent);dot(242,147,42);dot(242,147,32,accent)
  dot(144,156,76)
  box(68,91,152,70);box(58,89,173,7)
  box(118,22,5,47);box(139,42,6,32);box(161,35,4,34)
  box(26,218,245,7,bg);box(40,228,218,8)
  box(105,95,2,54,bg);box(89,142,32,33,bg);box(94,148,22,4,accent)
 }else if(key==='lamp'){
  stars();dot(182,153,102,accent);harbor()
  path(bg,112,251,112,95,183,16,248,95,248,251)
  for(let x of [128,176,210])box(x,98,22,138)
  box(106,89,148,8)
  for(let x of [162,201]){dot(x,155,23,accent);dot(x,155,13)}
  for(let y of [211,221,231,241])box(109,y,145,5)
 }else{
  stars();mound(170,142,83)
  box(164,33,12,30);box(151,43,40,8);dot(170,28,6)
  box(76,155,188,5)
  for(let i=0;i<7;i++)box(88+i*26,162,9,36)
  path(fg,41,230,169,191,299,230)
  path(bg,62,227,169,197,279,227)
  for(let i=0;i<9;i++)box(57+i*27,235,9,33)
 }
 c.restore()
}
export function paintCover(c,b,w,h){
 c.save();c.scale(w/340,h/500);c.beginPath();c.rect(0,0,340,500);c.clip()
 const {key,fg,bg,title,author,accent}=b
 c.fillStyle=bg;c.fillRect(0,0,340,500)
 const old=key==='gold'||key==='whale'
 const field=old?32:22
 c.save();c.translate(field,182);c.scale((340-field*2)/340,(340-field*2)/340);plate(c,b);c.restore()
 c.strokeStyle=fg;c.lineWidth=1.6
 c.strokeRect(12,12,316,476)
 if(old){
  c.strokeRect(18,18,304,464)
  for(const x of [28,312])for(const y of [28,472]){c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.stroke()}
 }
 c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
 const first={whale:'A WHALE',ferry:'NIGHT',gold:'THE GILDED',ice:'INK',park:'A FENWAY',map:'THE',sail:'A CHARLES',snow:'SNOW ON',red:'UNDER THE',tea:'BOSTON',lamp:'THE SECOND',bridge:'RIVER'}[key]
 const last=title.toUpperCase().slice(first.length).trim()
 const face=old?'Georgia, serif':key==='red'||key==='ferry'||key==='park'?'Digits, Impact, sans-serif':'Georgia, serif'
 c.font='bold '+(first.length<7?62:46)+'px '+face;c.fillText(first,170,72,267)
 c.font='bold '+(last.length<7?60:46)+'px '+face;c.fillText(last,170,129,267)
 c.font='bold 20px Georgia,serif';c.fillText(author.toUpperCase(),170,449,237)
 c.fillStyle=accent;c.fillRect(124,165,92,2)
 c.fillRect(152,472,36,1.5)
 const scale=c.getTransform?.()?.a??1
 if(scale>.36){
  let seed=139
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  c.globalAlpha=.14
  for(let i=0;i<3000;i++){
   c.fillStyle=i%2?fg:'#0a1015'
   c.fillRect(rand()*340,rand()*500,rand()*2.2+.36,.34+rand())
  }
 }
 c.globalAlpha=1
 for(const [x,dx,tone]of [[0,4,'#05090761'],[4,3,'#ffffff18'],[7,2,'#0608033d'],[10,1,'#fff9e354'],[337,3,'#05070939']]){
  c.fillStyle=tone;c.fillRect(x,0,dx,500)
 }
 c.restore()
}
