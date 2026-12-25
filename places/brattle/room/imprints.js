import {panelAtlas,rect,ink} from '../../../panels.js'
import {dice} from '../../../architectural.js'
import {paintCover} from '../covers.js'
import {books} from '../shelf.js'
import {harborPrint} from './folio.js'

const cream='#f9edd1',wine='#8f2a2d',slate='#193c46',yellow='#e5b84d'
const covers=[
 ['BEACON HILL','A Boston Walk','#17394c','#ec9864'],
 ['WALDEN','H. D. THOREAU','#203e36','#8cb99a'],
 ['CAPE ANN','On the Atlantic','#7f2825','#95b9cf'],
 ['THE RAVEN','EDGAR A. POE','#352638','#ecb240'],
 ['MOBY-DICK','HERMAN MELVILLE','#2f5872','#97c5d7'],
 ['BOSTON','Street Guide','#8b1f25','#e9ba64'],
 ['CONCORD','The Old Manse','#4d6d63','#ddb777'],
 ['NEW ENGLAND','Railway Atlas','#a24629','#eac561'],
 ['THE HARBOR','BOSTON • MASS.','#202530','#a7a4b0'],
 ['ORBIT','SCIENCE FICTION','#255f63','#d68a5a'],
 ['THE COMMON','Botanic Sketches','#a04c30','#eab482'],
 ['COLLECTED','NINE POETS','#5d4948','#cbaf91'],
 ['FENWAY','A Century of Play','#275c49','#e6dac1'],
 ['MYSTERY','The Last Ferry','#9c382c','#efa74b'],
 ['THE WHARVES','Boston in Prints','#263747','#b7b8a6'],
 ['THE CAPE','In Summer','#19585b','#f2b441']
]
const title=(c,s,x,y,w,h,tint=cream,face='bold')=>ink(c,s,x,y,0,w,tint,face+' '+h+'px Georgia,serif')
function polygon(c,color,...points){
 c.beginPath()
 for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
 c.closePath();c.fillStyle=color;c.fill()
}
function disc(c,x,y,r,col){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()
}
function border(c,x,y,w,h,color,thin=1){
 c.strokeStyle=color;c.lineWidth=thin;c.strokeRect(x,y,w,h)
}
function picture(c,i){
 const [name,author,tone,light]=covers[i]
 const rnd=dice(931*i+57)
 rect(c,0,0,144,210,tone)
 const sky=c.createLinearGradient(0,45,0,151)
 sky.addColorStop(0,light);sky.addColorStop(1,cream)
 rect(c,11,53,122,103,sky)
 c.save()
 c.beginPath();c.rect(11,53,122,103);c.clip()
 disc(c,36+rnd()*59,81,15+rnd()*11,cream)
 if(i===12){
  polygon(c,'#35593a',0,109,81,96,154,129,154,181,0,175)
  polygon(c,'#7c9e47',0,139,126,124,151,165,0,165)
  polygon(c,'#98633a',27,146,78,126,118,146,75,165)
  polygon(c,'#649043',42,146,78,131,105,146,75,158)
  rect(c,96,61,1,53,tone);rect(c,93,60,22,5,tone)
  for(let k=0;k<4;k++)disc(c,96+k*5,62,1.5,cream)
  for(let k=0;k<8;k++)rect(c,17+k*8,111,5,4,k%2?cream:yellow)
 }else if(i===4){
  polygon(c,tone,0,135,55,125,25,104,28,91,53,89,80,107,114,90,114,103,94,125,130,142,122,155,15,155)
  for(let k=0;k<11;k++)rect(c,16+k*10,132+7*Math.sin(k),13,2,light)
 }else if(i%5===0){
  for(let j=0;j<9;j++){
   const h=Math.round(30+27*rnd()),x=9+j*15
   rect(c,x,154-h,14,h,tone)
   rect(c,x+8,149-h,3,11,tone)
   polygon(c,tone,x-1,154-h,x+7,145-h,x+16,154-h)
   for(let row=0;row<3;++row)for(let k=0;k<2;k++){
    if(rnd()<.53)rect(c,x+3+6*k,158-h+row*10,3,5,yellow)
   }
  }
 }else if(i%5===1){
  polygon(c,tone,5,127,59,111,145,133,148,170,5,170)
  for(let j=0;j<12;j++){
   const x=11+rnd()*122,h=81+rnd()*41
   for(let k=0;k<3;k++)polygon(c,tone,x,h+k*11-8,x-7-k*3,h+18+k*11,x+7+k*3,h+18+k*11)
  }
  for(let j=0;j<18;j++)rect(c,14+rnd()*86,134+rnd()*24,22,1,light)
 }else if(i%5===2){
  for(let j=0;j<3;j++){
   const x=15+40*j,h=66+rnd()*25
   polygon(c,tone,x,h,x,129,x+23,129)
   polygon(c,tone,x-3,h+17,x-17,129,x-3,129)
   polygon(c,tone,x-16,132,x+25,132,x+19,139,x-11,139)
  }
  rect(c,11,142,123,16,tone)
  for(let j=0;j<18;j++)rect(c,14+rnd()*97,144+rnd()*12,13,1,light)
 }else if(i%5===3){
  for(let j=0;j<20;j++){
   const x=14+rnd()*102,y=63+rnd()*88,r=2+rnd()*7
   polygon(c,tone,x-r,y-6,x,y-3,x+r,y-6,x,y)
  }
  rect(c,10,148,126,10,tone)
 }else{
  for(let j=0;j<13;j++){
   const a=j*.145
   polygon(c,tone,14,155,14+128*Math.cos(a),155-128*Math.sin(a),14+128*Math.cos(a+.06),155-128*Math.sin(a+.06))
  }
  disc(c,20,151,35,light)
  disc(c,20,151,28,cream)
 }
 c.restore()
 title(c,name,72,31,120,22)
 title(c,author,72,178,118,13,cream,'normal')
 for(const n of [4,7])border(c,n,n,144-2*n,210-2*n,light)
 rect(c,6,0,4,210,'#0f10102c')
}
function leaf(c,w,h,right){
 const ink='#463325',teal='#31494a',cream='#f3dfb8'
 const g=c.createLinearGradient(0,0,w,0)
 const palette=['#896949','#ebd4a7','#faedcd','#eee0c5','#d3b989']
 for(const [j,shade] of palette.entries())g.addColorStop([0,.12,.45,.93,1][j],palette[right?j:4-j])
 rect(c,0,0,w,h,g)
 const rand=dice(right?488:712)
 for(let j=0;j<490;j++)rect(c,rand()*w,rand()*h,rand()*5,rand()*3,'#78502a20')
 const mid=w/2
 border(c,17,18,w-34,h-36,ink)
 if(right){
  title(c,'A WHALE',mid,63,w-58,36,ink)
  title(c,'IN THE BAY',mid,103,w-64,27,ink)
  title(c,'D. L. MARCH',mid,162,w-86,18,ink,'normal')
  rect(c,mid-32,192,64,1,ink)
  title(c,'BOSTON',mid,246,w-115,16,ink)
 }else{
  rect(c,29,38,w-58,173,teal)
  disc(c,66,77,24,'#e2bb69')
  for(let j=0;j<56;j++)rect(c,30+rand()*(w-78),155+rand()*49,rand()*14,1,cream)
  polygon(c,cream,106,176,89,142,56,119,49,103,81,109,114,131,139,109,170,102,161,126,129,144,125,179)
  title(c,'THE FIRST SIGHTING',mid,246,w-61,15,ink,'italic')
 }
}
function binding(c,w,h,i){
 const tint=['#264541','#5c2c20','#24323a','#374347','#65211f','#332224'][i]
 const gilt=['#f2ce84','#cc9e59','#e3cca1'][i%3]
 const [top,bottom]=[['THE OLD','MANSE'],['WALDEN',''],['MOBY-DICK',''],['TWICE-TOLD','TALES'],['THE SCARLET','LETTER'],['LITTLE','WOMEN']][i]
 rect(c,0,0,w,h,tint)
 for(const k of [6,10,17])border(c,k,k,w-2*k,h-2*k,gilt,k===10?2:1)
 for(const x of [19,w-19])for(const y of [19,h-19]){
  disc(c,x,y,8,gilt);disc(c,x,y,6,tint);disc(c,x,y,3,gilt)
 }
 for(const h0 of [37,69])rect(c,24,h0,w-48,1.22,gilt)
 title(c,top,w/2,bottom?49:54,w-52,16,gilt)
 if(bottom)title(c,bottom,w/2,62,w-52,12,gilt)
 c.save();c.translate(w/2,114)
 for(let j=0;j<12;j++){
  c.rotate(Math.PI/6)
  polygon(c,gilt,0,-34,-8,-18,0,-10,8,-18)
  polygon(c,tint,0,-30,-6,-18,0,-14,6,-18)
 }
 disc(c,0,0,10,gilt)
 c.restore()
 title(c,'BOSTON',w/2,h-33,w-72,10,gilt)
}
export function imprints(chart){
 const sheet=panelAtlas(2048,{pack:true,brightness:.895})
 const book=i=>sheet.plate('volume'+(i%16),144,210,c=>picture(c,i%16))
 const map=sheet.plate('map',640,416,c=>harborPrint(c,chart))
 const sign=(label,dark=false)=>sheet.plate('sign '+dark+label,300,72,(c,w,h)=>{
  const tint=dark?cream:'#312622',base=dark?'#832d2b':'#f1eada'
  rect(c,0,0,w,h,base);border(c,4,4,w-8,h-8,tint,1.6)
  title(c,label,150,37,w-25,39,tint)
 })
 const print=i=>sheet.plate('print'+(i%16),202,267,(c,w,h)=>{
  i%=16
  rect(c,0,0,w,h,'#fcf4e5');border(c,3,3,w-6,h-6,'#705949')
  title(c,'BRATTLE BOOK SHOP',101,17,176,16,wine)
  if(i%3){
   c.save();c.translate(29,27);picture(c,i%16);c.restore()
   title(c,'W E S T   S T R E E T    •    B O S T O N',101,250,174,10,slate)
  }else{
   rect(c,12,32,w-24,1,slate)
   title(c,['LOCAL HISTORY','POETRY','TRAVEL','FICTION','BOSTON','NEW ENGLAND'][i/3],101,54,177,22,slate)
   c.save();c.translate(13,78);c.scale(.58,.58);picture(c,i);c.restore()
   title(c,'CATALOGUE',148,88,78,12,wine)
   const r=dice(i+391)
   for(let j=0;j<13;j++)rect(c,105,105+j*7,60+r()*23,2.3,'#686153')
   rect(c,12,212,w-24,1,slate)
   title(c,'USED & RARE BOOKS',101,228,170,16,wine)
   title(c,'9 WEST ST.  •  BOSTON',101,248,167,11,slate)
  }
 })
 function featured(id,j){
  const volume=books[id][j]
  return sheet.plate(volume.key,187,275,(c,w,h)=>paintCover(c,volume,w,h))
 }
 const page=right=>sheet.plate('leaf'+right,224,306,(c,w,h)=>leaf(c,w,h,right))
 const gilt=i=>sheet.plate('gilt'+(i%6),144,210,(c,w,h)=>binding(c,w,h,i%6))
 return {book,map,sign,print,featured,page,gilt,finish:group=>sheet.finish(group,'Brattle · hand-lettered editions, maps and signs')}
}
