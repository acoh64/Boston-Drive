// One print sheet for the entire crowd. Red, green and blue are independent
// dye masks for the letters, piping and third color in each jersey palette.
// Coordinates are in the unscaled 1024px master. The phone uses a half sheet.
import * as T from 'three'

const ink='#f00',trim='#0f0',edge='#00f'
const clubs=[
 ['MIT','CAMBRIDGE'],['HARVARD','VERITAS'],['BU','BOSTON'],['TUFTS','JUMBOS'],
 ['NORTHEASTERN','BOSTON'],['BERKLEE','MUSIC'],['SUFFOLK','BOSTON'],['UMASS','BOSTON'],
 ['CAMBRIDGE','TRACK CLUB'],['BOSTON','R U N'],['SOMERVILLE','ROAD RUNNERS'],['CHARLES','RIVER RUN']
]
function campus(g){
 for(const [i,[top,bottom]] of clubs.entries()){
  const x=(i%4+.5)*256,y=(7.5-Math.floor(i/4))*128
  g.fillStyle='#fff';g.strokeStyle='#000'
  g.font='900 '+(top.length<=3?81:63)+'px '+(i===0||i>7?'Arial':'Georgia')
  g.lineWidth=5
  g.strokeText(top,x,y-11,227);g.fillText(top,x,y-11,227)
  g.font='bold 21px Arial'
  g.fillStyle='#f6ede0';g.fillText(bottom,x,y+36,156)
  for(const s of [-1,1])g.fillRect(x+91*s-16,y+35,32,3)
 }
}

// Bevelled block numerals with a separate keyline. Every jersey has a
// consistent first and second digit independent of the installed fonts.
const digits=[
 '18,0 52,0 70,16 70,104 52,120 18,120 0,104 0,16|24,22 24,98 46,98 46,22',
 '8,18 32,0 48,0 48,98 64,98 64,120 6,120 6,98 23,98 23,30 8,37',
 '0,17 17,0 53,0 70,16 70,56 24,88 24,98 47,98 47,89 70,89 70,120 0,120 0,77 46,45 46,22 24,22 24,37 0,37',
 '0,15 16,0 54,0 70,15 70,50 59,60 70,70 70,104 53,120 17,120 0,104 0,86 24,86 24,98 46,98 46,72 21,72 21,49 46,49 46,22 24,22 24,34 0,34',
 '31,0 61,0 61,69 70,69 70,91 61,91 61,120 37,120 37,91 0,91 0,67|37,31 20,69 37,69',
 '0,0 69,0 69,22 24,22 24,46 53,46 70,62 70,104 53,120 16,120 0,104 0,85 24,85 24,98 46,98 46,68 0,68',
 '17,0 54,0 70,16 70,35 46,35 46,22 24,22 24,48 55,48 70,62 70,104 53,120 17,120 0,104 0,16|24,69 24,98 46,98 46,69',
 '0,0 70,0 70,22 37,120 11,120 46,22 24,22 24,39 0,39',
 '17,0 53,0 70,16 70,51 60,60 70,69 70,104 53,120 17,120 0,104 0,69 10,60 0,51 0,16|24,22 24,49 46,49 46,22|24,71 24,98 46,98 46,71',
 '17,0 53,0 70,16 70,104 53,120 16,120 0,104 0,85 24,85 24,98 46,98 46,72 15,72 0,58 0,16|24,22 24,51 46,51 46,22'
]
function figures(g){
 for(const [i,glyph] of digits.entries()){
  g.beginPath()
  for(const loop of glyph.split('|')){
   for(const [j,point] of loop.split(' ').entries()){
    const [x,y]=point.split(',').map(Number)
    g[j?'lineTo':'moveTo'](15+100*i+x,370+y)
   }
   g.closePath()
  }
  g.lineWidth=11;g.strokeStyle=trim;g.stroke()
  g.fillStyle=ink;g.fill('evenodd')
 }
}

function lettering(g){
 function rect(x,y,w,h,color){
  g.fillStyle=color;g.fillRect(x,y,w,h)
 }
 function line(points,color,width){
  g.beginPath()
  for(let i=0;i<points.length;i+=2)g[i?'lineTo':'moveTo'](points[i],points[i+1])
  g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 function circle(x,y,r,color){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()
 }
 function star(x,y,r,color){
  g.beginPath()
  for(let i=0;i<10;i++){
   const a=Math.PI*i/5,s=i%2?.433*r:r
   g[i?'lineTo':'moveTo'](x+s*Math.sin(a),y-s*Math.cos(a))
  }
  g.closePath();g.fillStyle=color;g.fill()
 }
 function text(value,x,y,size,max,fill=ink,border=0,font='Arial',style='900'){
  g.font=style+' '+size+'px '+font
  if(border){g.lineWidth=border;g.strokeStyle=trim;g.strokeText(value,x,y,max)}
  g.fillStyle=fill;g.fillText(value,x,y,max)
 }
 function varsity(label,y,span,rise,size,border=0,fill=ink){
  const w=span/label.length
  for(let i=0;i<label.length;i++){
   const x=(i+.5-label.length*.5)*w,t=x/(span*.5)
   g.save();g.translate(100+x,y+rise*t*t);g.rotate(Math.atan(4*rise*t/span))
   text(label[i],0,0,size,w*.94,fill,border,'Georgia')
   g.restore()
  }
 }
 function collar(depth,color,lining){
  const points=[43,6,63,22,100,depth,137,22,157,6]
  line(points,lining,11);line(points,color,6)
 }
 function tag(){
  rect(135,245,35,17,'#000');rect(136,246,33,15,'#fff')
  rect(138,248,10,11,trim);rect(150,248,17,4,'#000')
  rect(150,254,5,5,'#000');rect(157,254,10,5,'#000')
 }
 for(let i=0;i<5;i++){
  g.save();g.translate(i*200,0)
  tag()
  // Back plate sits above the numerals. Leave clear space at the
  // boundaries between cells for mipmaps and slanted viewing angles.
  const back=['NEW ENGLAND','BRUINS','BOSTON','BOSTON','REVOLUTION'][i]
  text(back,100,327,34,178,ink,i===2?0:3,i===2||i===3?'Georgia':'Arial')
  if(i===0){
   collar(42,trim,ink)
   for(const s of [-1,1]){
    line([100+57*s,7,100+88*s,24,100+94*s,39],edge,11)
    line([100+57*s,7,100+88*s,24,100+94*s,39],trim,6)
   }
   star(100,41,8,ink)
   text('PATRIOTS',100,71,35,159,ink,3,'Arial','italic 900')
  }else if(i===1){
   collar(43,ink,trim)
   for(let y=24;y<44;y+=7)rect(90,y,20,3,trim)
   // A two-ring varsity patch and contrasting sweater bands.
   circle(100,129,73,trim);circle(100,129,70,edge)
   circle(100,129,67,ink);circle(100,129,61,edge)
   varsity('BOSTON',89,74,9,16)
   for(const s of [-1,1])star(100+46*s,129,8,ink)
   text('B',100,133,73,61,ink,4,'Georgia')
   text('BRUINS',100,170,19,74,ink)
  }else if(i===2){
   collar(41,ink,trim)
   varsity('CELTICS',65,168,17,38)
   // Old-gold tab and ribbed armholes over a cotton base layer.
   for(const s of [-1,1]){
    line([100+67*s,8,100+82*s,39,100+92*s,97,100+98*s,122],trim,12)
    line([100+67*s,8,100+82*s,39,100+92*s,97,100+98*s,122],ink,6)
   }
   rect(93,14,14,7,edge)
  }else if(i===3){
   // Button placket, loops and two separate arches clear the buttons.
   line([39,7,62,24,95,54,95,280],ink,3)
   line([161,7,138,24,105,54,105,280],ink,3)
   for(let y=62;y<280;y+=39){
    circle(100,y,3.79,trim);circle(100,y-1,2.81,'#fff')
   }
   varsity('RED SOX',102,172,26,48,6)
  }else{
   // Diagonal ribbons, New England shield and a fine horizontal knit.
   collar(39,trim,ink)
   for(const s of [-1,1])for(let j=0;j<3;j++){
    const x=65+7*j
    line([100+x*s,9,100+(x+8)*s,35],j===1?trim:ink,3)
   }
   line([50,74,57,63,64,74,71,63],ink,4)
   circle(137,65,21,ink);circle(137,65,18,trim)
   star(137,53,4,ink);text('NE',137,69,18,27,ink)
   text('NEW ENGLAND',100,111,20,138)
   text('REVOLUTION',100,137,35,177,ink,3,'Arial','italic 900')
   line([16,187,183,148],trim,11)
   line([21,198,180,161],edge,4)
  }
  // Four 48-pixel strips wrap around the torso, upper sleeve, wrist
  // and short sleeve. Values below are millimetres in local bone space.
  function band(column,start,end,color){
   const offset=column===0?48:column===2?46:51
   const px=112/(column===0?540:column===1?402:column===2?306:222)
   rect(column*50+4,520+(start+offset)*px,42,(end-start)*px,color)
  }
  if(i===0){
   for(const [start,end,c] of [[-40,-16,trim],[-16,-3,ink],[-3,9,edge],[9,22,ink],[22,47,trim]])band(1,start,end,c)
   band(3,138,149,trim);band(3,149,159,ink)
  }else if(i===1){
   band(0,399,490,ink);band(1,-50,52,ink)
   for(const [start,end,c] of [[-31,-18,trim],[-11,22,ink],[30,43,trim]])band(0,start,end,c)
   for(const [start,end,c] of [[34,56,trim],[66,130,ink],[140,162,trim],[204,243,ink]])band(2,start,end,c)
   band(1,67,79,trim)
  }else if(i===2){
   band(0,-27,-18,ink);band(0,-11,-6,ink)
   band(1,-50,-11,ink)
  }else if(i===3){
   band(3,135,141,ink);band(3,145,150,trim)
  }else{
   band(0,-30,-14,trim);band(0,-11,-5,edge)
   band(1,-38,-23,trim);band(1,-17,-6,ink);band(1,0,12,trim)
   band(3,117,147,trim);band(3,147,155,ink)
  }
  g.restore()
 }
}
export function printSheet(small){
 const c=document.createElement('canvas')
 c.width=c.height=small?512:1024
 const g=c.getContext('2d')
 if(small)g.scale(.5,.5)
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
 campus(g);lettering(g);figures(g)
 const tex=new T.CanvasTexture(c)
 tex.name='Boston · athletic lettering'
 tex.premultiplyAlpha=true
 tex.anisotropy=4
 return tex
}
