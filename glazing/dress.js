import * as T from 'three'
import {staticTexture} from '../staticBuffers.js'
import {random} from '../roads.js'

// Small original elevations for the two depth planes in each room.
// No addresses or real private interiors. The foreground is cut out,
// so the objects move past the back wall and reveal the sides.
export const styles=['Study','Kitchen','Living room','Parlor','Dining room','Bedroom','Dorm','Loft',
 'Studio','Office','Laboratory','Conference room','Bookseller','Outfitter','Bar','Café']
export function furnishings(){
 const cv=document.createElement('canvas')
 cv.width=1280;cv.height=2016
 const c=cv.getContext('2d')
 const {sin,cos,PI,floor}=Math,R=random(76776),pick=a=>a[floor(R()*a.length)]
 function rect(x,y,w,h,col,r=0){
  c.fillStyle=col
  if(!r)c.fillRect(x,y,w,h)
  else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 }
 function path(pts,col,w=0){
  c.beginPath()
  for(let i=0;i<pts.length;i+=2)c[i?'lineTo':'moveTo'](pts[i],pts[i+1])
  if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  else{c.fillStyle=col;c.fill()}
 }
 function disc(x,y,w,h,col,k=0){
  c.beginPath();c.ellipse(x,y,w,h,k,0,PI*2);c.fillStyle=col;c.fill()
 }
 function linear(x,y,u,v,...tones){
  const g=c.createLinearGradient(x,y,u,v)
  tones.forEach((k,i)=>g.addColorStop(i/(tones.length-1),k))
  return g
 }
 function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  return g
 }
 const dark='#202328',shadow='#180f0c74',white='#f8edd4',oak='#805638',cream='#f8edd0',copper='#ae743d',blue='#386479'
 const books=['#8b3730','#7a502e','#4d715a','#354053','#939c9e','#b29245','#cab996','#ead5ba','#455a62']
 function plant(x,y,size){
  c.save();c.translate(x,y);c.scale(size,size)
  for(let j=0;j<15;j++){
   const a=(R()-.5)*2.6,l=R()*42+18
   const b=sin(a)*l,d=-cos(a)*l-27
   path([0,-13,b*.4,-33,b,d],'#456032',1)
   disc(b,d,5+R()*4,9+R()*10,pick(['#173d25','#477142','#274f33','#7a8640']),a*1.5)
   path([b,d,b+sin(a*1.5)*10,d-cos(a*1.5)*10],'#b2b7687e',.8)
  }
  const paint=linear(-15,0,17,0,dark,pick([cream,copper,'#5aabb0',white]),'#8b542e')
  path([-16,-23,16,-23,12,0,-12,0],paint)
  rect(-17,-23,34,4,paint)
  c.restore()
 }
 function art(x,y,w,h,nature=false){
  rect(x+1,y+3,w,h,shadow);rect(x,y,w,h,pick([dark,oak,copper]));rect(x+3,y+3,w-6,h-6,white)
  c.save();c.translate(x+w*.114,y+h*.111);c.scale(w*.78/100,h*.78/100);c.beginPath();c.rect(0,0,100,100);c.clip()
  if(nature){
   rect(0,0,100,100,linear(0,0,0,100,'#678797','#ffe5b9','#faf1e5'))
   disc(27,39,10,10,'#f6ad5c')
   for(let i=0;i<3;i++){
    const k=35+i*12
    path([0,k+17,29,k+9,45,k+17,72,k-4,90,k+10,100,k+2,100,100,0,100],['#869898','#576e71','#3f5452'][i])
   }
   for(let j=0;j<58;j++)rect(R()*100,80+R()*20,R()*27,.7,'#fff1c6b3')
  }else{
   rect(0,0,100,100,pick(books))
   for(let j=0;j<9;j++)disc(R()*100,R()*100,4+R()*20,18+R()*34,pick(books),R()*3)
  }
  c.restore()
 }
 function shelves(x,y,w,h,n=6,liquor=false){
  rect(x+3,y+3,w,h,shadow);rect(x,y,w,h,oak)
  for(let j=0;j<n;j++){
   const H=(h-6)/n,a=y+3+j*H+H-3
   rect(x+3,a-H+3,w-6,H-3,linear(0,a-H,0,a,dark,'#885637'))
   for(let u=x+5;u<x+w-11;){
    const width=liquor?5+R()*2:R()*3.7+2.1,b=H*(.41+R()*.37)
    if(liquor){
     const glass=pick(['#2a4031','#a06226','#48636b','#69462f'])
     rect(u,a-b*.69,width,b*.69,glass,1.7);rect(u+width*.295,a-b,width*.41,b*.435,glass)
     rect(u+.4,a-b*.497,width-.8,b*.321,pick([white,cream,copper]))
    }else{
     rect(u,a-b,width,b,pick(books));rect(u+.6,a-b+2,width-1.1,1,'#f7dea790')
     rect(u,a-3,width,1,'#ead48a96')
    }
    u+=width+.5
   }
   rect(x,a,w,1,'#cf9671')
  }
 }
 function kindle(x,y,ceiling=false,scale=1){
  c.save();c.translate(x,y);c.scale(scale,scale)
  if(ceiling)rect(-1,-90,2,89,dark)
  else{disc(0,46,13,2,dark);rect(-1.5,8,3,37,copper)}
  rect(-49,-37,98,96,glow(0,16,48,'#ffcc6799'))
  path([-12,0,12,0,19,22,-19,22],linear(-18,0,19,0,copper,'#ffe8a6','#fffffe','#f7ba51'))
  disc(0,22,19,2.7,'#fffffc')
  c.restore()
 }
 function monitor(x,y,w,face=true){
  rect(x-9,y-2,18,2,dark);rect(x-2.4,y-13,4.8,12,dark)
  const Y=y-7-w*.594
  rect(x-w/2,Y,w,w*.594,dark,2)
  if(face){
   rect(x-w*.5+2,Y+2,w-4,w*.594-5,linear(x,Y,x+w,Y+w,'#7db3bc','#4b6370','#99e1fd'))
   rect(x-w*.33,Y+4,w*.38,w*.29,'#e1f3f68d')
  }
 }
 function desk(x,w,y,col=oak){
  for(const u of [x+5,x+w-9])rect(u,y,4,224-y,dark)
  rect(x,y,w,6,linear(x,y,x,y+6,col,oak,dark),1.6)
 }
 function chair(x,y,scale=1,col=dark){
  c.save();c.translate(x,y);c.scale(scale,scale)
  for(const s of [-1,1])rect(16*s-2,-51,4,51,col)
  rect(-21,-33,42,4,col);rect(-22,-61,44,20,col,5)
  rect(-20,-60,40,1.5,'#eedbbb4c');c.restore()
 }
 function sofa(x,y,col){
  const g=linear(0,y-56,0,y,white,col,col,dark)
  rect(x,y-53,146,47,g,8)
  rect(x+3,y-39,141,4,shadow)
  for(const a of [x+3,x+74])rect(a,y-31,69,24,g,7)
  for(const a of [x-6,x+137])rect(a,y-36,16,36,g,5)
  for(const a of [x+18,x+94])rect(a,y-49,31,24,pick(books),6)
 }

 function paint(j){
  const room=['#ad8260','#c9c7a1','#9a9980','#aeb4a5','#8b9897','#b5a4a5','#d5cdbd','#7a4733',
   '#c1bda8','#d8d7ca','#dee2d6','#7e94a0','#856847','#a99b91','#673833','#aba897'][j]
  rect(0,0,320,224,linear(0,0,0,224,room,white,room))
  if(j===7||j===14)for(let a=0;a<25;a++)for(let b=-1;b<16;b++){
   const pale=110+floor(R()*50)
   rect(b*21+(a%2)*10,9*a,20.3,8.4,'rgb('+[pale,pale*.55,pale*.36]+')')
  }
  if([2,3,4,5].includes(j)){
   for(let k=0;k<320;k+=32){
    rect(k,138,31.5,85,room);rect(k+2,140,28,68,cream);rect(k+3,141,26,66,room)
   }
   rect(0,135,320,4,cream)
  }
  rect(0,0,320,8,cream);rect(0,8,320,5,linear(0,8,0,13,shadow,'#30171100'))
  rect(0,210,320,14,oak);rect(0,210,320,2,cream)
  switch(j){
   case 0: case 12:
    for(const x of [19,114,209])shelves(x,24,92,200,7)
    break
   case 1:case 10:{
    const col=j===1?'#9ba99b':'#e6e4dc'
    for(let k=0;k<8;k++){
     const x=k*40
     for(const [h,y] of [[66,27],[69,155]]){
      rect(x,y,40,h,dark);rect(x,y,39,h-1,col);rect(x+3,y+3,33,h-6,shadow)
      rect(x+4,y+5,32,h-8,col)
      rect(x+(k%2?3:33),y+(y<50?47:3),2,12,copper)
     }
     if(k%2)rect(x-35,94,71,53,glow(x,94,40,'#ffe892ac'))
    }
    rect(0,149,320,7,dark);rect(0,149,320,2,white)
    if(j===1){
     rect(125,68,74,22,'#404045');rect(129,71,57,15,dark)
     rect(124,154,78,70,'#64696a');rect(131,168,64,43,dark)
     for(let k=0;k<5;k++)disc(134+14*k,161,3,3,cream)
     rect(146,131,29,19,'#8b4528',4);rect(142,129,37,3,dark)
     plant(81,150,.43)
    }else for(let i=0;i<18;i++)rect(R()*310+5,113+R()*17,5+R()*4,20+R()*5,pick(books),2)
    break
   }
   case 2:case 3:case 7:
    if(j===2)art(73,27,166,99,true)
    else for(const x of [42,124,206])art(x,32,72,94)
    sofa(83,221,j===7?blue:'#a36a4c');plant(263,219,1.24);kindle(45,93)
    rect(22,140,46,84,oak)
    break
   case 4:case 5:
    art(128,36,63,81);art(211,42,63,63,true)
    rect(23,31,74,193,oak);rect(27,36,66,190,room);rect(32,39,56,78,shadow);rect(32,122,56,81,shadow)
    disc(87,129,4,4,copper)
    if(j===5){
     rect(118,128,154,95,oak,13);rect(109,172,179,51,cream,7);rect(112,182,172,44,blue,6)
     for(const x of [124,201])rect(x,155,68,28,white,8)
    }
    break
   case 6:
    for(let k=0;k<4;k++)art(16+71*k,32+R()*18,58,78,k%2)
    shelves(216,141,99,83,3)
    desk(6,189,164);monitor(72,164,47);plant(168,164,.66)
    break
   case 8:case 9:case 11:
    for(const x of [5,235])shelves(x,36,78,188,6)
    art(97,51,123,79,j===11)
    if(j===9){desk(85,143,159);monitor(154,159,47);chair(127,223,1.33)}
    break
   case 13:
    for(let h of [58,139]){
     rect(0,h,320,3,dark)
     for(let i=12;i<310;i+=11){
      path([i,h,i,h+5,i+8,h+11,i-9,h+11,i,h+5],oak,2)
      rect(i-6,h+9,13,42+R()*15,pick(books),3)
     }
    }
    break
   case 14:for(const x of [18,115,212])shelves(x,28,92,131,4,true)
    break
   case 15:
    rect(78,26,165,84,'#25302f');plant(31,146,.89);plant(286,146,.84)
    for(let k=0;k<3;k++)for(let a=0;a<8;a++)rect(87+k*52,36+a*8,22+R()*19,1.89,white)
    rect(0,146,320,78,oak);rect(0,146,320,7,dark)
    rect(104,119,88,28,'#526165',3);rect(110,124,76,17,dark)
  }
  rect(0,0,320,224,linear(0,0,0,224,'#37140842','#42241600','#27171027',shadow))
  rect(0,0,320,224,linear(0,0,320,0,'#24171448','#16100500','#30110700','#1a17123a'))
 }

 function front(j){
  if([0,6,8,9].includes(j)){
   desk(24,267,164);monitor(99,164,64,j===8)
   if(j===9||j===0)monitor(171,164,68,false)
   chair(126,220,1.51)
   kindle(53,118)
   plant(246,164,.721)
  }
  if([1,4,11,15].includes(j)){
   for(let k=0;k<4;k++)chair(k*77+43,224,1.42,oak)
   desk(19,282,159,j===11?cream:oak)
   for(const k of [56,242])disc(k,156,17,4,cream)
   plant(161,157,.53)
   chair(89,223,1.35);chair(221,223,1.35)
  }
  if([2,3,5,7].includes(j)){
   plant(j===7?186:57,225,j===3?1.94:1.33)
   kindle(j===2?231:218,92,false,1.67)
   desk(193,68,169)
  }
  if(j===10){
   desk(6,302,153,white)
   for(let x=46;x<242;x+=66){
    rect(x,84,7,69,dark);rect(x,121,30,9,oak);rect(x,94,26,9,cream)
    disc(x+19,101,6,18,'#829296',.4)
   }
  }
  if(j===12){
   shelves(4,118,101,106,4);shelves(214,118,101,106,4);plant(250,118,.53)
   desk(99,121,158);kindle(160,112)
  }
  if(j===13){
   for(let x of [116,212]){
    rect(x-3,66,6,157,dark);disc(x,49,9,13,white)
    path([x-23,77,x,63,x+23,77,x+16,108,x+20,162,x-20,162,x-15,108],x>150?blue:copper)
   }
  }
  if(j===14){
   desk(0,320,138,oak);rect(0,144,320,80,'#552e1d')
   for(let k=0;k<5;k++)chair(35+k*62,224,1.68,dark)
  }
  if(j===3||j===4)kindle(140,47,true,1.47)
  if(j===15||j===1||j===14||j===12)for(let x of [78,160,242])kindle(x,47,true)
 }
 function cell(id,fn){
  c.save()
  c.translate(id%4*320,floor(id/4)*224)
  c.beginPath();c.rect(0,0,320,224);c.clip()
  fn()
  c.restore()
 }
 for(let j=0;j<16;j++){
  cell(j,()=>paint(j));cell(j+16,()=>front(j))
 }
 cell(32,()=>plant(122,223,2.291))
 cell(33,()=>{for(let x of [65,147,230])plant(x,223,1.1+.626*R())})
 cell(34,()=>{
  plant(96,219,1.5);plant(205,219,1.18)
  for(let k=0;k<18;k++){
   const x=R()*153+68,y=R()*71+45
   path([x,y,x+(158-x)*.22,139],dark,2)
   for(let j=0;j<6;j++)disc(x+cos(j*1.04)*6,y+sin(j*1.04)*6,5,5,cream)
   disc(x,y,4,4,'#e29727')
  }
 })
 cell(35,()=>{
  // A cat on a few of the double-hung sills.
  const ink='#2d2622'
  path([107,96,99,61,131,77,158,78,184,57,183,96],ink)
  disc(154,161,46,66,ink,-.267);disc(143,108,44,35,ink)
  disc(147,215,65,10,ink)
  path([184,209,208,211,224,206,234,192,232,168,236,158,245,152],ink,12)
  disc(245,152,6,6,ink)
  for(const x of [117,153])disc(x,107,6,3,'#b5b071')
 })
 const map=new T.CanvasTexture(cv)
 map.flipY=false;map.colorSpace=T.SRGBColorSpace
 map.name='Rooms · walls, furniture and sills'
 return staticTexture(map)
}
