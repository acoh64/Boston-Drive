import {ink,rect} from '../panels.js'
import {dice} from '../architectural.js'
import {post} from './stalls.js'
import {finish as M} from './fitout.js'

const {PI,cos,sin}=Math
const black='#231927',flour='#fcf4d7',cream='#fff9eb',red='#e84936',orange='#f8ab31',leaf='#418747'
const treatments={
 scoops:['Boston','SCOOPS',1,'ICE CREAM','Coffee chip|Strawberry|Chocolate fudge'],
 bakey:['BAKEY','BABKA',0,'FRESH FROM THE OVEN','Chocolate|Pistachio|Cinnamon'],
 kongdog:['KONG','DOG',2,'KOREAN STYLE','Potato|Sweet chili|Mozzarella'],
 cookies:['BOSTON','CHIPYARD',4,'FRESH BAKED COOKIES','Original chip|Double chocolate|Oatmeal'],
 pastry:['West End','Strollers',3,'BAKED ROLLS','Spinach|Ham & Swiss|Pepperoni'],
 shake:['MONKEY','BAR',0,'FRESH FRUIT SMOOTHIES','Tropical mango|Banana|Kale & apple'],
 gyro:['Steve’s','GREEK CUISINE',1,'GYROS   •   PLATES','Lamb|Chicken souvlaki|Falafel'],
 fish:['BOSTON & MAINE','FISH CO.',3,'SEAFOOD MARKET','Butter lobster roll|Fried clams|Fish & chips'],
 wok:['Jen Lai','Chinese Food',0,'COMBINATION PLATES','Sesame chicken|Lo mein|Egg rolls'],
 pizza:['REGINA','PIZZERIA',4,'BRICK OVEN PIZZA','Pepperoni|Cheese|Sausage & peppers'],
 chowda:['BOSTON','CHOWDA',2,'SOUP AND OTHER GREAT STUFF','Clam chowder|Lobster bisque|Hot lobster roll'],
 berry:['The Berry','Twist',1,'FROZEN YOGURT','Original|Mixed berry|Banana split'],
 mona:['MONA','SWEETS',2,'CHOCOLATE & BERRIES','Strawberry cup|Pistachio|Chocolate drizzle'],
 gelato:['Joey’s','GELATERIA',4,'GELATO & SORBETTO','Pistachio|Stracciatella|Lemon'],
 bakery:['NORTH END','BAKERY',3,'PASTRY & CAKES','Cannoli|Chocolate cake|Tiramisu'],
 curry:['The','MAHARAJA',1,'INDIAN CUISINE','Chicken tikka|Curry|Vegetable biryani'],
 dog:['THE DOG','HOUSE',3,'FRANKS & SAUSAGES','Boston dog|Peppers & onions|Chili cheese'],
 pasta:['DalMoros','FRESH PASTA',4,'ITALIAN PASTA TO GO','Pomodoro|Pesto|Alfredo'],
 sushi:['UENO','SUSHI',2,'MAKI & NIGIRI','Salmon roll|Spicy tuna|Avocado'],
 paso:['EL PASO','ENCHILADAS',1,'BURRITOS & TACOS','Chicken enchiladas|Burrito|Nachos'],
 tea:['ViVi','Bubble Tea',1,'MILK TEA & FRUIT TEA','Taro milk tea|Passion fruit|Jasmine'],
 azul:['AZUL','Mexican Kitchen',0,'TACOS','Fish|Chicken|Al pastor'],
 smash:['SMASHED','by BRED',2,'SMASH BURGERS','Double burger|Single burger|Seasoned fries'],
 oyster:['OYSTER','BAR',1,'LOBSTER & SEAFOOD','Oysters|Chowder|Lobster'],
 waffle:['Naughty','Waffle',3,'FRESH OFF THE IRON','Strawberry|Banana|Belgian chocolate'],
 lobsta:['WICKED','LOBSTA',0,'FRESH MAINE LOBSTER','Lobster roll|Bisque|Chowder'],
 prime:['The Prime','Shoppe',3,'FRESH OFF THE ROAST','Roast beef|Steak & cheese|Turkey'],
 pokeworks:['POKE','WORKS',2,'POKE BOWLS','Salmon|Tuna|Build your own'],
 megumi:['Megumi','of Japan',4,'TERIYAKI','Chicken|Beef|Shrimp']
}
// Original little paintings for hanging boards, the menus and glass-case cards.
function vignette(c,k,x,y,s){
 const {id,type}=k
 const r=dice(94711+id.length)
 function egg(x,y,w,h,color,angle=0){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,PI*2);c.fillStyle=color;c.fill()
 }
 function line(p,col,width=2){
  c.lineWidth=width;c.lineCap='round';c.strokeStyle=col;c.beginPath()
  p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()
 }
 function shape(p,col){
  c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.fillStyle=col;c.fill()
 }
 const crust='#bd642a'
 c.save();c.translate(x,y);c.scale(s,s)
 egg(0,15,32,4,'#150c1955')
 if(type==='lobster'||type==='oyster'||type==='chowder'){
  if(type==='chowder'){
   egg(-9,10,20,6,k.ink)
   shape([[-28,-8],[-19,13],[1,13],[10,-8]],cream)
   egg(-9,-8,19,6,'#c9a056')
   egg(-9,-9,16,3.7,'#fff1cc')
   for(let j=0;j<8;j++)egg(-22+r()*26,-11+r()*4,1.7,1.1,j%2?leaf:crust)
   line([[-23,4],[-8,8],[6,4]],k.ink,2)
   c.translate(22,5);c.scale(.63,.63)
  }
  c.rotate(-.293)
  const cherry='#a6251d'
  for(const s of [-1,1]){
   line([[-14,0],[-25,8*s],[-32,8*s]],red,2)
   line([[-12,s*3],[-21,s*11],[-31,s*12]],cherry,5)
   egg(-31,11*s,9,5,red,.28*s);egg(-36,8*s,6,1.7,red)
   line([[-14,0],[-28,s*3],[-41,0]],red,1.1)
   for(let j=-9;j<5;j+=4)line([[j,0],[j+1,s*11],[j-3,s*15]],red,1.66)
   egg(26,5*s,9,4,red,.46*s)
  }
  for(let i=0;i<6;i++)egg(20-i*3.8,0,4,i*.49+4.5,i%2?cherry:red)
  egg(-8,0,13,8,red);egg(-16,-4,2,1.7,black);egg(-8,-3,5.7,1.7,'#ff9d6a')
 }else if(type==='pizza'){
  shape([[-29,-9],[15,-19],[29,14],[-14,4]],'#b73c22')
  shape([[-28,-11],[12,-18],[25,10],[-13,2]],'#ffd882')
  for(let i=0;i<7;i++)egg(-24+34*r(),-6-9*r(),3,2.7,'#dc2c13')
  line([[-29,-11],[-16,2],[24,12]],crust,8)
  line([[-29,-13],[-16,1],[24,11]],'#f4b96b',4)
  for(let i=-1;i<2;i++)line([[i*7,0],[i*7,13+i*4]],'#ffcc54',2.6)
 }else if(type==='cream'||type==='fruit'){
  if(id==='berry'||id==='mona'){
   egg(0,1,17,14,red)
   shape([[-16,5],[0,22],[15,4]],red)
   for(let i=-3;i<=3;i++)egg(4*i,-13,8,3,leaf,i*.46)
   for(let i=0;i<13;i++)egg(-11+r()*22,-6+15*r(),1,1.5,flour)
  }else{
   shape([[-11,-4],[1,24],[14,-6]],'#d88c42')
   for(let i=-1;i<2;i++)egg(i*9,-8+5*i*i,11,10,[cream,'#a33a34','#f394ad'][i+1])
   for(let i=0;i<18;i++)egg(-12+24*r(),-14+13*r(),1.9,.9,r()<.5?black:cream)
  }
 }else if(type==='smoothie'){
  shape([[-16,-16],[16,-16],[11,16],[-11,16]],cream)
  shape([[-13,-11],[13,-11],[9,14],[-9,14]],id==='tea'?'#bd9cc1':orange)
  egg(0,-14,18,5,'#fafafa')
  line([[-6,0],[9,-24]],red,3)
  for(let i=0;i<12;i++)egg(14*r()-7,4+r()*9,1.9,1.9,id==='tea'?black:'#d87029')
  egg(-18,9,10,7,id==='tea'?'#825579':'#ef8130')
  egg(-18,1,6,3,leaf,-.41)
 }else if(type==='cookie'||type==='waffle'){
  egg(0,1,26,19,crust);egg(0,-2,24,17,'#ecc07f')
  for(let i=0;i<18;i++){
   if(type==='cookie')egg(-17+r()*34,-13+r()*19,2+r(),1+2*r(),black)
   else rect(c,i%6*6.5-18,-10+Math.floor(i/6)*7,4,4,crust)
  }
 }else if(['sushi','pasta','rice'].includes(type)){
  egg(0,3,29,13,k.accent)
  egg(0,-2,29,11,cream)
  for(let i=0;i<63;i++)egg(-21+r()*42,-12+r()*14,2+3*r(),2,[leaf,orange,k.ink,cream,red][i%5],r()*3)
  if(id==='sushi')for(const x of [-14,3,16]){
   egg(x,2,9,8,black);egg(x,0,7,6,cream);egg(x,0,3,3,'#ff7032')
  }
  for(const x of [12,20])line([[1,1],[25+x*.75,-x-6]],'#935132',2.4)
 }else{
  const sugar=['cannoli','bun'].includes(type)
  const w=type==='burger'?19:32
  rect(c,-w,-2,2*w,16,'#a84f1e',9)
  egg(0,1,w,9,sugar?black:'#552416')
  for(let i=0;i<17;i++)egg(-w+r()*2*w,r()*8-2,4,3,sugar?i%3?cream:black:i%2?leaf:red)
  if(type==='dog')rect(c,-w,-9,2*w,12,red,6)
  else egg(0,-7,w-2,8,orange)
  for(let j=-2;j<=2;j++)egg(j*w*.34,-10+2*r(),1.8,.92,flour)
 }
 c.restore()
}


function nameplate(art,k){
 let {paper,ink:text,accent,id}=k
 const [top,bottom,form]=treatments[id],slant=['wok','megumi','gelato','pastry','prime','tea','waffle','pasta'].includes(id)
 const double=['scoops','lobsta','shake','megumi','bakery','prime','burger','azul','curry'].includes(id)
 const cap=['pizza','chowda','fish','mona','smash','paso','wok','bakery'].includes(id)
 const heavy=['smash','kongdog','shake','pokeworks','lobsta','azul'].includes(id)
 const roll=id==='chowda'
 return art.plate('Blade '+k.id,259,184,(c,w,h)=>{
  const x=w/2,y=h*.53
  function frame(color,t){
   c.fillStyle=color;c.beginPath()
   if(form===1||form===4)c.ellipse(x,y,124-t,(form===4?85:79)-t,0,0,2*PI)
   else if(form===3){
    c.moveTo(6+t,159-t);c.lineTo(6+t,83)
    c.bezierCurveTo(17,4+t,237,4+t,253-t,83)
    c.lineTo(253-t,159-t);c.lineTo(x,178-t)
   }else c.roundRect(6+t,31+t,247-2*t,134-2*t,form===2?19:4)
   c.closePath();c.fill()
  }
  frame('#483024',0);frame(text,3);frame(paper,6);frame(text,11);frame(paper,12)
  if(roll)rect(c,22,67,213,87,text,3)
  const paint=roll?paper:text
  const font=slant?'italic bold 49px Georgia':heavy?'900 45px Arial, sans-serif':'bold 47px Georgia'
  ink(c,top,x,form===0?79:cap?91:77,47,209,paint,font)
  ink(c,bottom,x,form===0?123:cap?130:114,37,210,cap&&id!=='pizza'?paint:double?accent:text,
   slant?'bold 28px Georgia':heavy?'900 36px Arial':'bold 35px Georgia')
  if(cap||form===0)vignette(c,k,x,38,1.105)
  else vignette(c,k,x,148,.873)
 })
}
export function signs(K,k){
 const {B,art}=K,{side:s,d,paper,ink:brand,accent}=k
 const sign=nameplate(art,k)
 const [n,m,shape,header,items]=treatments[k.id]
 const cols=k.id==='chowda'||k.id==='oyster'?['#182546','#f9edc8']:['#fff3d9','#3c2421']
 const [base,text]=shape===3||k.id==='chowda'||k.id==='oyster'?cols:[paper,brand]
 const panel=art.plate('Market menu '+k.id,372,167,(c,w,h)=>{
  rect(c,0,0,w,h,base)
  c.strokeStyle=text;c.lineWidth=2;c.strokeRect(6,6,w-12,h-12)
  ink(c,header,w/2,26,27,w-34,text,'bold 30px Georgia')
  rect(c,18,47,w-36,2,text)
  for(const [j,row]of items.split('|').entries()){
   rect(c,21,66+j*31,5,5,text)
   ink(c,row,34,69+j*31,24,208,text,'600','left')
  }
  vignette(c,k,297,105,1.255)
 })
 const stripe=art.plate('Counter '+k.id,259,59,(c,w,h)=>{
  rect(c,0,0,w,h,paper)
  rect(c,0,3,w,3,brand);rect(c,0,h-7,w,3,accent)
  ink(c,k.name,129,31,37,233,brand,'bold 35px Georgia')
 })
 const ticket=art.plate('Today '+k.id,183,74,(c,w,h)=>{
  rect(c,0,0,w,h,'#181f1e')
  ink(c,'★    T O D A Y    ★',91,17,17,167,'#ffe579')
  ink(c,k.dish,92,49,26,155,cream,'italic bold 26px Georgia')
 })
 const D=post(k.a+.76)
 // Readable from either end, suspended just inside the column line.
 const x=s*1.254,z=-D-.167
 const br=B.frame(x,z)
 for(const h of [-.32,.32]){
  br.block(h,3.012,0,.023,1.242,.022,0x433733)
  br.block(h,3.657,0,.08,.03,.092,0x786959,M.steel)
 }
 br.block(0,3.178,0,1.229,.066,.084,0x3b322e,M.steel)
 for(const face of [1,-1])sign(B.frame(x,z,face,0),0,k.id==='pizza'?2.105:2.137,.046,1.411,1.085)
 return {stripe,panel,ticket}
}
