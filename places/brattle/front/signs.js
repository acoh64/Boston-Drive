import {ink,rect} from '../../../panels.js'
import {lit,lamp,barrel} from './materials.js'

const {PI,sin,cos}=Math
const steel=0x616162,black=0x252226,red=0x73252c,wine=0x53131d,gold=0xc8934c,
 silver=0xbfbbb2,pink=0xcd7568,ochre=0xf7c43f

function bookBoard(c,w,h){
 const bg=c.createLinearGradient(0,0,w,h)
 bg.addColorStop(0,'#641923'); bg.addColorStop(.58,'#7e2225'); bg.addColorStop(1,'#611d24')
 rect(c,0,0,w,h,bg)
 const gilt=c.createLinearGradient(0,h,w,0)
 gilt.addColorStop(0,'#d39d58');gilt.addColorStop(.4,'#f8cc7e');gilt.addColorStop(.92,'#ffedae')
 c.strokeStyle='#ac6738';c.lineWidth=2;c.strokeRect(13,13,w-26,h-26)
 c.strokeStyle='#824126';c.lineWidth=1;c.strokeRect(19,19,w-38,h-38)
 function line(text,y,size,width){
  const font='bold '+size+'px Georgia, serif'
  ink(c,text,w*.506,y+4,size,width,'#441720',font)
  ink(c,text,w*.5,y,size,width,gilt,font)
 }
 line('BRATTLE',98,82,440)
 line('BOOK',178,86,413)
 line('SHOP',262,86,367)
 for(const y of [329,519]){
  rect(c,47,y,w-94,3,gilt)
  rect(c,47,y+6,w-94,1,gilt)
 }
 line('ONE OF AMERICA’S OLDEST',385,32,423)
 line('ANTIQUARIAN BOOK SHOPS',430,33,438)
 line('EST. 1825',478,27,214)
 line('KENNETH GLOSS',600,34,364)
 line('PROPRIETOR',642,28,237)
}
function pencilLabel(c,w,h){
 const bg=c.createLinearGradient(0,0,0,h)
 bg.addColorStop(0,'#f8c748');bg.addColorStop(.7,'#f5c545');bg.addColorStop(1,'#e8b641')
 rect(c,0,0,w,h,bg)
 const center=h*.5
 rect(c,29,8,127,h-16,'#37292b',center)
 c.save();c.translate(92,center);c.rotate(-PI/2)
 ink(c,'2',0,0,100,54,'#f4c44d','italic 109px Georgia, serif')
 c.restore()
 if('letterSpacing' in c)c.letterSpacing='4px'
 ink(c,'BRATTLE BOOK SHOP',w*.565,h*.56,67,w*.758,'#3e2c20','italic 67px Georgia, serif')
}

// Horizontal hexagonal prism with a sharpened natural-wood section and
// graphite nose. One face is parallel to the wall for the printed name.
export function pencil({B,f,art}){
 const cy=2.995,cz=.242,r=.315
 const pt=(x,size,j)=>[x,cy+size*sin(j*PI/3-PI/6),cz+size*cos(j*PI/3-PI/6)]
 const bands=[
  [-5.174,.002],[-5.174,.293,0x985656],[-5.132,r,pink],[-4.411,r,pink],
  [-4.401,.324,steel],[-4.238,.324,silver],[-4.159,.324,red],[-3.968,.324,silver],
  [-3.758,.324,0xd7d1c5],[-3.626,.324,silver],[-3.607,r,steel],
  [-.94,r,ochre],[-.921,r,0xcd9628],[1.443,r,ochre],[1.462,r,0xc3973a],
  [4.102,r,ochre],[4.966,.075,0xd8a676],[5.202,.009,0x3f3936],[5.204,.001,0x343230]
 ]
 for(let i=1;i<bands.length;i++){
  const [a,s]=bands[i-1],[x,t,col]=bands[i]
  for(let j=0;j<6;j++){
   const points=[pt(a,s,j),pt(x,t,j),pt(x,t,j+1),pt(a,s,j+1)]
   B.poly(points,col,barrel,null,[.813,.943,.805,.583,.517,.614][j])
  }
 }
 for(const x of [-4.368,-4.325,-3.736,-3.693,-3.65])for(let j=0;j<6;j++){
  B.poly([pt(x,.328,j),pt(x+.017,.328,j),pt(x+.017,.328,j+1),pt(x,.328,j+1)],0x898680,barrel)
 }
 for(const a of [-4.921,-1.353,2.118,4.15])f.block(a,2.764,.034,.052,.429,.183,black)
 const line=art.plate('No. 2',1192,78,pencilLabel)
 line(f,.061,cy-.151,cz+.8660254*r+.003,7.198,.302)
 // Maintain the panel joints through the painted face.
 for(const x of [-.93,1.452]){
  f.panel(x,cy-.151,.524,.013,.302,0x906c27,lit)
  for(const y of [cy-.117,cy+.117])f.panel(x-.035,y,.524,.018,.018,0x695240)
 }
}

export function blade({B,f,art}){
 const x=2.648,z=1.071,w=1.654,y=4.182,h=2.363
 const cover=art.plate('Gilt blade',496,708,bookBoard)
 const spine=art.plate('Binding',64,600,(c,w,h)=>{
  rect(c,0,0,w,h,'#6f2026')
  for(const y of [22,29,170,175,411,417,573,579])rect(c,0,y,w,2,'#c58943')
  c.save();c.translate(w*.5,h*.487);c.rotate(PI*.5)
  ink(c,'BRATTLE',0,0,31,197,'#f4bf72','bold 34px Georgia, serif')
  c.restore()
 })
 f.block(x,6.53,.112,.212,.726,.103,black)
 f.block(x,6.857,1.021,.082,.091,2.046,black)
 f.beam([x,7.468,.166],[x,6.911,1.884],.018,black,7)
 for(const Z of [.438,1.688]){
  f.block(x,6.531,Z,.037,.362,.034,black)
  for(let i=0;i<4;i++){
   const off=i%2?.037:.009
   for(const s of [-1,1])f.block(x+s*off,6.544+i*.08,Z,.012,.072,.031,steel)
   f.block(x,6.55+i*.08,Z,off*2,.014,.033,steel)
  }
 }
 // Warm-white light under a projecting shade, small brass bolts, and the
 // gold-stamped board on each side. The rolled spine faces West Street.
 f.block(x,y+.031,z-.023,.273,h-.066,w-.106,0xbbaa84)
 for(let i=0;i<9;i++)f.block(x,y+.096+i*.271,z-.804,.246,.013,.014,0x867861)
 for(const sign of [-1,1]){
  const q=B.frame(x,z,0,sign)
  q.block(0,y,.156,w,h,.049,red,lit)
  cover(q,0,y+.021,.188,w-.028,h-.042)
  for(const a of [-.777,.777])for(const Y of [y+.074,y+h-.068]){
   q.block(a,Y,.192,.028,.027,.021,gold,lit)
  }
  q.block(0,y+h-.037,.156,w,.036,.055,wine)
  q.block(0,y,.155,w,.036,.055,wine)
  q.block(.018,6.647,.161,.051,.057,.352,black)
  q.block(.018,6.551,.321,.763,.082,.155,steel)
  q.block(.018,6.539,.322,.67,.013,.124,0xffda99,lamp)
 }
 const Z=z+w/2-.024
 for(let j=0;j<8;j++){
  const rim=(k,H)=>[x-.176*cos(PI*k/8),H,Z+.057*sin(PI*k/8)]
  spine.strip([rim(j,y),rim(j+1,y),rim(j+1,y+h),rim(j,y+h)],j/8,(j+1)/8)
 }
 for(const Y of [y+.074,y+h-.102])f.block(x,Y,Z+.061,.322,.017,.018,gold,lit)
}
