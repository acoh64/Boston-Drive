import {ink,rect} from '../../panels.js'

const {cos,sin,PI}=Math
export const paper='#fffdf6',black='#12191c',exit='#c63532'
export const ocean='#00459b',orange='#e77816',green='#00855b'
export function disk(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
}
export function line(c,x,y,X,Y,r,color){
 c.strokeStyle=color;c.lineWidth=r;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
function poly(c,color,...pts){
 c.fillStyle=color;c.beginPath();c.moveTo(...pts[0])
 for(const p of pts.slice(1))c.lineTo(...p)
 c.closePath();c.fill()
}
export function arrow(c,x,y,r,color){
 rect(c,x-.18*r,y-.56*r,.36*r,1.54*r,color)
 poly(c,color,[x-r,y-.08*r],[x,y-r],[x+r,y-.08*r],[x+r*.7,y+.223*r],
  [x,y-.397*r],[x-r*.7,y+.223*r])
}
function boat(c,x,y,z){
 const point=(u,v)=>[x+u*z,y+v*z]
 poly(c,'#f9efe1',point(-.43,-.1),point(0,-1.29),point(0,-.1))
 poly(c,'#dc5d3b',point(.05,-.1),point(.05,-.9),point(.38,-.1))
 poly(c,'#123449',point(-.56,0),point(.53,0),point(.32,.15),point(-.44,.15))
}
function fish(c,x,y,r,color){
 poly(c,color,[x-1.14*r,y],[x-.65*r,y-.332*r],[x+.487*r,y-.278*r],[x+.877*r,y],
  [x+.52*r,y+.266*r],[x-.626*r,y+.261*r])
 poly(c,color,[x+.37*r,y],[x+1.17*r,y+.474*r],[x+1.05*r,y],[x+1.17*r,y-.403*r])
 poly(c,color,[x+.21*r,y-.23*r],[x+.073*r,y-.617*r],[x-.242*r,y-.23*r])
 disk(c,x-.69*r,y-.061*r,.044*r,'#173953')
}
function facade(c,x,y,w,h,wall,trim){
 rect(c,x,y,w,h,wall)
 rect(c,x,y,w,h*.065,trim)
 const n=5,k=4
 for(let i=0;i<n;i++)for(let j=0;j<k;j++)if(i!==2||j!==3)rect(c,x+(i+.21)*w/n,y+h*(.119+.199*j),w*.115,h*.129,trim)
 rect(c,x+w*.433,y+h*.71,w*.134,h*.29,trim)
}
function oldState(c,x,y,w,h){
 facade(c,x,y,w,h,'#9e4936','#ffe9bc')
 poly(c,'#412e27',[x-4,y],[x+w*.24,y-h*.235],[x+w*.754,y-h*.235],[x+w+4,y])
 rect(c,x+w*.389,y-h*.635,w*.22,h*.659,'#ffe9bc')
 rect(c,x+w*.344,y-h*.671,w*.312,h*.046,'#fcf5d8')
 disk(c,x+w*.5,y-h*.436,w*.088,'#412e27')
 disk(c,x+w*.5,y-h*.436,w*.069,'#fff0cd')
 line(c,x+w*.5,y-h*.436,x+w*.529,y-h*.492,2,'#412e27')
 line(c,x+w*.5,y-h*.436,x+w*.451,y-h*.436,2,'#412e27')
 poly(c,'#996633',[x+w*.364,y-h*.676],[x+w*.51,y-h*.974],[x+w*.639,y-h*.676])
}
const edition=[
 ['LAST TRAIN','SHOWTIME ON TREMONT','#db543c','#241832','#edb24e'],
 ['LOGAN','ACROSS THE HARBOR','#ffc478','#0d3857','#ee6941'],
 ['AFTER HOURS','BOSTON PUBLIC LIBRARY','#719496','#113547','#eea057'],
 ['REEF SAFARI','NEW ENGLAND AQUARIUM','#48b4ba','#113755','#ff935a'],
 ['NORTH END','A SLICE ON THACHER ST','#88ad8e','#1b3936','#ed4e2d'],
 ['REGATTA','SAIL THE CHARLES','#f2c385','#16576e','#f66442']
]
export function poster(c,w,h,i){
 const [title,copy,base,dark,accent]=edition[i]
 rect(c,0,0,w,h,base)
 disk(c,110,76,34,accent)
 if(i===0){
  rect(c,6,49,36,143,dark);rect(c,9,52,30,136,base)
  for(let j=0;j<7;j++)ink(c,'THEATRE'[j],24,64+j*18,17,22,paper,'900')
  poly(c,dark,[44,95],[141,68],[163,75],[163,182],[44,191])
  rect(c,51,105,111,57,paper)
  for(let j=0;j<9;j++)for(const y of [99,168])disk(c,53+13*j,y,2.5,accent)
  ink(c,'OPEN',106,121,26,94,dark,'900')
  ink(c,'LATE',106,147,25,88,dark,'900')
 }else if(i===1){
  for(let j=0;j<9;j++){
   const y=116+17*sin(j*4.73)
   rect(c,19*j,y,17,90,dark)
  }
  rect(c,0,164,w,32,'#207185')
  poly(c,paper,[13,95],[48,84],[86,69],[73,53],[87,50],[119,60],[141,54],[154,55],[143,63],[120,73],[104,104],[84,111],[97,79],[30,101],[16,100])
  line(c,0,109,66,92,2,paper)
 }else if(i===2){
  for(let j=0;j<2;j++)for(let k=0;k<6;k++)rect(c,7+27*k,81+j*49,25,46,dark)
  for(let k=0;k<5;k++)rect(c,9+31*k,95,4,75,accent)
  for(let i=0;i<3;i++){
   const x=28+i*56
   disk(c,x,99,25,paper)
   rect(c,x-25,99,50,73,paper)
   disk(c,x,99,20,dark);rect(c,x-20,99,40,76,dark)
   for(let j=0;j<3;j++)rect(c,x-14+10*j,96,8,31,base)
  }
  rect(c,0,175,w,7,accent)
 }else if(i===3){
  for(let j=0;j<8;j++)disk(c,12+j*19,84+27*cos(j*.777),4,paper)
  for(let i=0;i<6;i++)fish(c,18+26*i,141+17*cos(i*2.28),11,i%2?accent:paper)
  fish(c,82,96,61,dark)
 }else if(i===4){
  disk(c,82,112,69,dark);disk(c,82,112,66,'#e6a455');disk(c,82,112,60,paper)
  for(let i=0;i<7;i++)disk(c,82+43*sin(i*.898),112+43*cos(i*.898),11,accent)
  for(let i=0;i<13;i++)disk(c,82+27*sin(i*4.7),112+27*cos(i*4.7),4,base)
  disk(c,84,111,12,accent)
  for(let i=0;i<8;i++)line(c,82,112,82+62*cos(i*.785),112+62*sin(i*.785),1.6,dark)
 }else{
  for(let i=0;i<10;i++)rect(c,0,102+9*i,w,8,i%2?'#438d9a':dark)
  for(let j=0;j<3;j++)boat(c,40+j*51,161-j*16,57-j*8)
 }
 ink(c,title,w/2,27,24,w-12,dark,'900')
 rect(c,0,189,w,h-189,dark)
 ink(c,copy,w/2,207,14,w-10,paper,'900')
 for(const i of [-1,0,1])disk(c,w/2+i*10,224,2,i===0?accent:paper)
}
// Original architectural illustrations, local colour fields and ferry
// graphics. These use the atlas as a printing plate, never photo textures.
export function frieze(c,w,h,id){
 if(id==='aqucl'){
  const colors=['#252a32','#efe9dc','#26445b','#efc546']
  rect(c,0,0,w,h,colors[1])
  for(let j=0;j<5;j++)for(let i=0;i<11;i++){
   const x=i*40,y=j*40,k=i%5
   if(k<=1){
    rect(c,x,y,40,40,colors[0])
    disk(c,x+20,y+20,15,(i===1&&j===2)?colors[3]:colors[1])
   }else if(k===2){
    for(let q=0;q<4;q++)rect(c,x+q*10,y,4,40,colors[0])
   }else{
    poly(c,colors[(j+i)%2?0:2],[x,y],[x+40,y],[x+40,y+40])
    poly(c,colors[(j+i)%2?2:0],[x,y],[x,y+40],[x+40,y+40])
    poly(c,colors[1],[x,y+20],[x+20,y],[x+40,y+20],[x+20,y+40])
   }
  }
  for(let j=0;j<=5;j++)rect(c,0,j*40,w,2,'#97998e')
  for(let i=0;i<=10;i++)rect(c,i*40,0,2,h,'#97998e')
 }else if(id==='milk'||id==='state'){
  rect(c,0,0,w,h,'#234050')
  rect(c,7,7,w*.448,h-14,'#679498')
  for(let j=0;j<8;j++)rect(c,10+21*j,19+24*sin(j*85)+28,17,109,'#345d6a')
  oldState(c,41,97,115,73)
  rect(c,7,170,w*.448,22,'#a06749')
  ink(c,'BOSTON   /   1713',203,29,17,173,'#edbc74','bold','left')
  ink(c,'Old State House',203,62,24,185,paper,'bold 24px Georgia','left')
  for(const [i,s] of ['State Street','Washington Street','Old State House'].entries()){
   rect(c,204,92+i*24,10,10,i===2?'#e8aa5a':paper)
   ink(c,s,222,97+i*24,14,158,paper,'normal','left')
  }
  rect(c,202,169,174,3,'#d7ad71')
 }else{
  const sky=id==='bomnl'?'#d6ab77':'#9ec9c7',dark=id==='bomnl'?'#54372f':'#204963'
  rect(c,0,0,w,h,sky);disk(c,285,69,47,'#fff4cd')
  for(let j=0;j<21;j++){
   const y=86+32*sin(j*2.57)
   rect(c,20*j,y,19,136,dark)
   for(let k=0;k<3;k++)rect(c,20*j+4,y+6+k*11,11,4,sky)
  }
  rect(c,0,127,w,75,'#497e89')
  for(let j=0;j<4;j++)boat(c,61+j*99,169-j*8,61-j*6)
  for(let i=0;i<7;i++)rect(c,0,131+i*11,w,1,'#ffffff77')
 }
}
export function tablet(c,w,h,id,name){
 const title={gover:'SCOLLAY UNDER',chncl:'ESSEX',milk:'MILK',state:'DEVONSHIRE',dwnxg:'WASHINGTON'}[id]||name.toUpperCase()
 const hue=id==='gover'?'#793238':'#1a4e57'
 for(const [inset,col] of [[0,hue],[4,paper],[9,hue],[13,paper],[19,hue]])rect(c,inset,inset,w-2*inset,h-2*inset,col)
 ink(c,title,w*.5,h*.52,47,w-65,paper,'bold 47px Georgia, serif')
 for(let x=1;x<w;x+=6)rect(c,x,0,.68,h,'#fff0b933')
 for(let y=3;y<h;y+=6)rect(c,0,y,w,.61,'#140b1939')
}
