import {ink,rect} from '../panels.js'

const licorice='#3b3442',white='#fffdfa',mint='#9dc95f',peach='#ffb460',berry='#be5485',rose='#f0a3bb'
const {sin,cos,PI}=Math
function pen(c,w=6){
 c.lineJoin=c.lineCap='round';c.strokeStyle=licorice;c.lineWidth=w
 function fill(shade){
  if(shade){c.fillStyle=shade;c.fill()}
  c.stroke()
 }
 function line(shade,[x,y],...rows){
  c.beginPath();c.moveTo(x,y)
  for(const p of rows){
   if(p.length===6)c.bezierCurveTo(...p)
   else if(p.length===4)c.quadraticCurveTo(...p)
   else c.lineTo(...p)
  }
  fill(shade)
 }
 function oval(x,y,w,h,shade,a=0){
  c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);fill(shade)
 }
 function spin(x,y,s,a,paint){
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(a);paint();c.restore()
 }
 return {line,oval,spin}
}
function swirl(c,x,y,s,a,cream=white,strawberry=rose){
 const {line,oval,spin}=pen(c,5)
 spin(x,y,s,a,()=>{
  line(white,[-58,0],[-49,81],[-41,101,40,101,50,80],[59,-1],[-58,0])
  oval(0,0,64,19,white)
  line(cream,[-51,2],[-81,-19,-12,-41,-22,-63],[-51,-141,56,-147,29,-95],
   [19,-76,-4,-105,18,-104],[6,-128,-36,-91,5,-75],[37,-61,17,-48,33,-40],[57,-24,82,-11,44,7],
   [22,17,-23,15,-51,2])
  line(strawberry,[-50,-28],[-20,-6,22,9,39,6],[22,-19,4,-35,-22,-47],[-19,-37,-34,-34,-50,-28])
  line(null,[-18,-87],[-1,-91,28,-78,22,-56])
  oval(-24,44,4,7,licorice);oval(24,44,4,7,licorice)
  line(null,[-10,59],[0,72,10,59])
 })
}
export function berryLogo(art){
 return art.plate('BerryLine sign',564,185,(c,w,h)=>{
  rect(c,0,0,w,h,'#72584c',18);rect(c,7,7,w-14,h-14,'#fffaf3',12)
  const face='bold 99px "Trebuchet MS", sans-serif'
  ink(c,'berry',132,98,92,222,'#bf6583',face)
  ink(c,'line',444,98,91,187,'#84aa53',face)
  swirl(c,298,104,.619,.052,'#fffce5',mint)
 })
}
export function flight(art){
 return art.plate('Wings',784,489,c=>{
  const {line,oval,spin}=pen(c,5)
  for(const s of [-1,1]){
   c.save();c.translate(392,278);c.scale(s,1)
   line(white,[32,43],[101,-89,207,-47,336,-213],[402,-194,347,-109,295,-88],
    [349,-107,355,-38,260,-7],[322,-25,287,48,204,53],[279,68,186,109,134,94],
    [130,148,43,132,32,43])
   for(let j=0;j<3;j++){
    for(let i=0;i<4-j;i++)spin(122+39*i+5*j,-8+j*39-i*16,.82,.12*i,()=>{
     line(null,[-13,3],[-2,22,15,-5])
    })
   }
   line(null,[100,-10],[140,-39,212,-16,304,-106]);c.restore()
  }
  c.save();c.translate(384,256)
  for(let i=0;i<11;i++){
   const a=i*2*PI/11
   oval(cos(a)*134,sin(a)*140,6,4,peach,a)
  }
  swirl(c,0,21,1.64,.034,'#f9ecff','#bea9dc')
  c.restore()
 })
}
export function cornerMural(art){
 return art.plate('Sweet parade',672,561,c=>{
  const {line,oval,spin}=pen(c,5)
  for(let i=0;i<58;i++){
   const x=i*97%665,y=15+i*153%523
   if(x<492||y>358)continue
   spin(x,y,1,i,()=>line(null,[0,-3],[0,5]))
  }
  spin(473,172,1,-.43,()=>{
   line(peach,[-66,1],[0,204],[66,0],[-66,1])
   for(let i=0;i<6;i++)line(null,[-54+i*10,31*i+15],[i*8,44+21*i],[42-i*7,8+i*31])
   oval(-37,-19,58,53,rose);oval(31,-26,55,53,mint);oval(-6,-83,60,53,'#efa671')
   for(const s of [-1,1])oval(s*18,-93,7,10,licorice)
   line(null,[-11,-79],[0,-64,10,-80])
  })
  for(let i=0;i<2;i++)swirl(c,108+467*i,321+i*117,.93+.56*(1-i),i?.21:-.21,
   i?'#e9f2a4':'#fff3d5',i?mint:peach)
  swirl(c,291,399,1.42,.067,'#fdedd9',berry)
  oval(242,157,24,31,rose);line(null,[240,127],[246,78,279,77])
 })
}
export function universe(art){
 return art.plate('A sundae in orbit',818,823,c=>{
  const {line,oval,spin}=pen(c,5)
  for(let i=0;i<23;i++){
   const x=27+i*173%767,y=70+i*276%728
   if(x>211&&x<680&&y<690)continue
   spin(x,y,.64+sin(i)*.39,.264,()=>line(peach,[-12,0],[-2,-4],[0,-19],[3,-3],[14,0],[3,4],[0,16],[-2,4],[-12,0]))
  }
  spin(133,173,.88,.083,()=>{
   for(let i=0;i<8;i++)spin(0,0,1,i*PI/4,()=>line(peach,[-22,-68],[0,-141],[18,-68]))
   oval(0,0,74,74,peach);line(null,[-30,21],[0,55,34,18])
   for(let s of [-1,1])oval(31*s,-16,19,15,licorice)
   line(null,[-21,-17],[18,-17])
  })
  spin(469,330,1.28,.091,()=>{
   line('#fdd987',[-51,16],[ -170,300],[174,300],[57,0])
   oval(0,6,205,53,'#869a91')
   oval(0,-3,204,46,'#bad1c4')
   for(let i=-2;i<=2;i++)oval(66*i,29-4*i*i,18,6,peach)
   line(mint,[-76,-8],[-91,-173,76,-176,78,-7],[32,12,-26,12,-76,-8])
   for(const s of [-1,1]){
    oval(s*30,-76,19,23,white);oval(s*29,-70,9,12,licorice)
    line(null,[s*29,-108],[s*48,-141,s*90,-142]);oval(s*89,-141,10,10,rose)
   }
   line(null,[-20,-39],[0,-15,20,-39])
   swirl(c,0,159,.719,.139)
  })
  spin(376,82,1,-.18,()=>{oval(0,0,55,44,rose);oval(0,0,84,15,null)})
 })
}
export function slate(art){
 return art.plate('Window board',673,411,(c,w,h)=>{
  rect(c,0,0,w,h,'#243534')
  ink(c,'ICE CREAM  •  SORBET',w/2,37,47,w-24,'#90ded5','bold 49px Chalkboard SE, Arial')
  ink(c,'FRESHLY CRAFTED   ·   SMALL BATCH',w/2,82,24,512,'#fce699')
  const list=['Malted Vanilla','Chocolate','Vanilla Fudge Ripple','Cookies & Cream','Cookie Dough','Espresso Chip','Mint Chocolate Chip','Mango Sorbet','Raspberry Sorbet','Mocha Heath','Sweet Cream','Coconut','Green Tea','Ask about specials']
  for(let i=0;i<list.length;i++){
   ink(c,'· '+list[i],14+329*(i/7|0),126+i%7*41,34,309,'#fff9ea','35px Chalkboard SE, Georgia','left')
  }
 })
}
