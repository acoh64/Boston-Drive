import * as T from 'three'
import {responseArt} from './lettering.js'

// An atlas, not a texture per car. A plate is fixed to the car (including
// after a collision) and the bus sign follows its current service.
const vanity=[
 'YAH KID','BIG DIG','PACKIE','3 DECKR','GO SOX','DUNKS','NO PAHK','02134',
 'KEN M0R','BOST0N','T PA5S','N0 LAH','C0D FSH','CH0WDA','CAH 617','REV3RE',
 'PRU SKY','BEANZ','SPLASH','C4PE CD','S4LTY','SC4LLY','HRBAH','BAY ST',
 '4O1 BR','NUMBAH','T0WNIE','TEA 73','4 SURE','P1KE','SW4N','GR8 8'
]
export const headsigns=[
 ['1','HARVARD'],['1','NUBIAN'],['39','BACK BAY'],['39','FOREST HILLS'],
 ['9','CITY POINT'],['9','COPLEY'],['66','HARVARD'],['66','NUBIAN'],
 ['47','CENTRAL SQ'],['47','BROADWAY'],['77','ARLINGTON HTS'],['77','HARVARD'],
 ['55','QUEENSBERRY'],['55','COPLEY'],['111','HAYMARKET'],['111','WOODLAWN'],
 ['SL1','LOGAN AIRPORT'],['SL1','SOUTH STATION'],['7','CITY POINT'],['7','OTIS ST'],
 ['87','LECHMERE'],['87','ARLINGTON'],['57','KENMORE'],['57','WATERTOWN'],
 ['15','RUGGLES'],['15','FIELDS CORNER'],['89','SULLIVAN SQ'],['89','CLARENDON HILL'],
 ['11','CITY POINT'],['11','CHAUNCY ST'],['','NOT IN SERVICE'],['','MBTA']
]
export function fleetArt(lines=[]){
 if(lines.length>128)throw Error('Too many bus headsigns for fleet atlas')
 if(!globalThis.document?.createElement)return new T.Texture()
 const canvas=document.createElement('canvas')
 const w=256,h=128
 canvas.width=8*w;canvas.height=21*h
 const c=canvas.getContext('2d')
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function line(text,x,y,size,color,width=226,style='900'){
  c.font=style+' '+size+'px Arial, sans-serif'
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(text,x,y,width)
 }
 const start=i=>c.setTransform(1,0,0,1,(i%8)*w,Math.floor(i/8)*h)
 for(const [i,v]of vanity.entries()){
  start(i)
  rect(0,0,w,h,'#acacac')
  rect(4,5,w-8,h-10,'#fbf9ee')
  line('Massachusetts',128,20,24,'#274b89',151,'italic bold')
  rect(196,12,24,16,['#d89342','#478245','#d4435b'][i%3])
  line((27+i%3)+'',208,20,14,'white')
  line(v,128,70,72,'#86181d')
  line(v,127,68,72,'#be1c2d')
  line('The Spirit of America',128,110,16,'#23488e',159,'bold')
 }
 for(const [i,[n,d]] of [...headsigns,...lines].entries()){
  if(i<32)start(32+i)
  else c.setTransform(1,0,0,.5,(i%8)*w,(12+Math.floor((i-32)/8)*.5)*h)
  rect(0,0,w,h,'#0e1212')
  c.save();c.scale(1,2.42)
  if(n)line(n,26,27,41,'#ffac36',41)
  line(d,n?150:128,27,32,'#ffb034',n?191:239)
  c.restore()
  for(let x=0;x<w;x+=3)rect(x,0,.78,h,'#361a06a5')
  for(let y=0;y<h;y+=8)rect(0,y,w,2,'#00000056')
 }
 responseArt(c,start,rect,line)
 for(let i=0;i<3;i++){
  start(80+i)
  const color=['#a8201e','#f1af25','#162640'][i]
  rect(0,0,256,128,'#e4e1dd')
  rect(4,6,248,116,color)
  c.save();c.scale(1,2.4)
  line(['TASTY BURGER','THE BIG DIG','ROTARY  98.1'][i],126,22,32,['#fff5dd','#272d33','#efb829'][i],212,'italic 900')
  line(['FENWAY     •     CENTRAL SQUARE','THE LAST EXIT WAS YOURS','BOSTON TALKS SPORTS'][i],125,39,12,'#fffbea',185)
  c.restore()
 }
 start(83);c.save();c.transform(2,0,0,1,-128,0);rect(0,0,256,128,'#fafbf6')
 c.beginPath();c.arc(128,64,60,0,Math.PI*2);c.fillStyle='black';c.fill()
 c.beginPath();c.arc(128,64,53,0,Math.PI*2);c.fillStyle='#fbfbf8';c.fill()
 rect(89,34,78,18,'#040606');rect(119,50,18,55,'#040606');c.restore()
 start(84);rect(0,0,256,128,'#f8f8f4')
 line('1926',128,67,99,'#222426',249)
 start(85);rect(0,0,256,128,'#28619b')
 line('♿',128,69,93,'white',245)
 start(86);rect(0,0,256,128,'#ffdc24')
 c.save();c.scale(1,1.83)
 line('MAKE ROOM',128,25,39,'#191917')
 line('YIELD TO THE BUS',128,48,21,'#171615')
 c.restore()
 // Municipal and fleet plates have their own final half-row.
 for(const [i,n]of ['PD 021','A 04','CP 12','M 16','SV 30','A 21','E 33','E 2'].entries()){
  c.setTransform(1,0,0,.5,i*w,20*h)
  rect(0,0,256,128,'#ced9de');rect(4,4,248,120,'#27689b')
  line('Massachusetts',128,19,21,'#f7f7f2',181,'italic bold')
  line(n,128,74,77,'#f5f4eb')
 }
 const tex=new T.CanvasTexture(canvas)
 tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace
 return tex
}
