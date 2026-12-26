import {finish as M} from '../fitout.js'
import {ink,rect} from '../../panels.js'
import {charcoal,cream,lime,condensed} from './lettering.js'
import {black,white,chrome,ash,steel,iron,oak,walnut,gold,sign,globe,lettering} from './room.js'
import {cafe} from './plan.js'
import {deliTray,pan} from './food.js'

const {sin,cos,PI}=Math
const treats=[
 ['BEVERAGES','House drip','Iced latte','Cold brew','Cappuccino','Chai'],
 ['PASTRY','Butter croissant','Blueberry scone','Cinnamon twist','Danish','Brioche'],
 ['COOKIES','Chocolate chunk','Shortbread','Oatmeal raisin','Molasses','Ginger snap'],
 ['MUFFINS','Blueberry','Bran & honey','Lemon poppy','Apple spice','Corn'],
 ['FRESH EATS','Turkey club','Harvest bowl','Chicken salad','Lemon hummus','Soup of the day'],
 ['SUSHI','Avocado roll','Salmon roll','Spicy tuna','Veggie roll','Maki combo'],
 ['THE BUTCHER','Dry aged beef','Pork loin','Lamb chops','Sausage','House marinade'],
 ['SEAFOOD','Local cod','Lemon salmon','Lobster rolls','Sea scallops','Shrimp']
]
function board(K,x,d,y,i){
 const {f,art}=K
 const [label,...items]=treats[i]
 const face=art.plate(label+' list',208,235,(c,w,h)=>{
  rect(c,0,0,w,h,charcoal)
  condensed(c,label,w/2,32,168,31,lime)
  rect(c,12,60,w-24,2,'#a2a491')
  items.forEach((s,j)=>{
   ink(c,s,14,78+j*29,15,129,cream,'bold','left')
   ink(c,(i+3+j%2)+'.'+(j%2?'50':'95'),193,78+j*29,14,45,cream,'normal','right')
  })
  rect(c,15,211,w-30,1,lime)
  ink(c,'B R O T H E R S',w/2,221,10,w-28,lime)
 })
 f.block(x,y,-d,1.311,1.387,.061,oak,M.oak)
 face(f,x,y+.043,-d+.035,1.233,1.31)
}
function raft(K,x,d,w,l,y){
 const {f}=K
 f.block(x,y,-d,w,.246,l,0xd1a271,M.oak)
 f.block(x,y+.239,-d,w+.039,.027,l+.037,walnut,M.oak)
 for(let i=0;i<l;i+=.187)f.block(x,y-.005,-d-l/2+i,w,.011,.014,walnut)
 for(let a=x-w/2+.509;a<x+w/2-.19;a+=1.58){
  for(const s of [-1,1]){
   const z=-d+s*(l/2-.441)
   f.beam([a,y+.25,z],[a,4.51,z],.011,ash)
   f.lathe(a,z,[[.107,y+.015],[.104,y-.019,ash],[0,y-.021,0xfff6da,M.bulb]],chrome,9)
  }
 }
}
// Each case has a recessed kick, oak cladding, metal shelf edges and
// an inclined clear front. Food sits on the actual shelves below it.
function casework(K,fruit,x,d,w,sweet,offset=0){
 const {f,B,G,shadow,art}=K,z=-d
 shadow(x,d,w+.18,1.291,.66,.24)
 f.block(x,.034,z,w-.094,.12,1.026,black)
 f.block(x,.152,z,w,.563,1.131,walnut,M.oak)
 f.block(x,.703,z,w+.015,.082,1.21,chrome,M.steel)
 for(let i=-1;i<=1;i++){
  f.block(x,.179+i*.13+.192,z+.57,w,.014,.012,0x693f2d)
 }
 const n=Math.round(w/1.24)
 for(let j=0;j<n;j++){
  const a=x+w*((j+.5)/n-.5),span=w/n
  const kind=offset+Math.floor(j*2/n)
  const p=(s,h,D)=>[a+s*span*.5,h,z+D]
  G.poly([p(-1,.759,.603),p(1,.759,.603),p(1,1.453,.365),p(-1,1.453,.365)],0xabc3cc)
  G.poly([p(-1,1.453,.365),p(1,1.453,.365),p(1,1.453,-.4),p(-1,1.453,-.4)],0x8a9c99)
  for(const s of [-1,1])if(s===-1||j===n-1){
   const X=a+s*span*.5
   f.beam([X,.747,z+.603],[X,1.456,z+.364],.018,steel)
   f.block(X,.753,z-.41,.032,.708,.039,steel,M.steel)
   f.block(X,1.426,z,.027,.048,.771,steel,M.steel)
   if(j===0||s===1)G.poly([p(s,.775,.601),p(s,.775,-.421),p(s,1.443,-.421),p(s,1.443,.361)],0xb4c0bc)
  }
  for(let k=0;k<2;k++){
   const y=.791+.315*k,Z=z+.036-k*.13
   f.block(a,y,Z,span-.027,.031,.841,black)
   f.block(a,y,Z+.436,span-.017,.02,.021,chrome,M.chrome)
   f.block(a,y-.016,Z+.395,span-.1,.02,.047,gold,M.lit)
   if(sweet){
    for(let i=0;i<4;i++)for(let r=0;r<3;r++){
     const X=a+(i-1.5)*span*.232,D=Z+(r-1)*.227
     const type=j%3
     if(type===0){
      for(let t=-1;t<=1;t++){
       fruit.piece(X+t*.074,y+.075,D+.032*Math.abs(t),.051,.055,.083,t?0xd59342:0xe9b862,t*.254)
      }
     }else if(type===2){
      f.lathe(X,D,[[.056,y+.039],[.074,y+.12]],0x864a29,6)
      fruit.piece(X,y+.122,D,.084,.056,.084,0xc98a4d)
      fruit.piece(X+.055,y+.158,D,.018,.016,.019,0x38374f)
     }else{
      fruit.piece(X,y+.07,D,.079,.033,.077,0xc99355)
      for(let t=-1;t<=1;t++)fruit.piece(X+.037*t,y+.101,D+.024*cos(t*3),.012,.008,.012,0x42231a)
     }
    }
   }else for(const s of [-1,1]){
    const X=a+s*span*.236
    f.block(X,y+.036,Z,span*.43,.046,.688,white,M.enamel)
    deliTray(f,fruit.piece,X,y+.083,Z,kind,k)
   }
   const label=sweet?treats[1+j%3][1]:treats[4+kind][1]
   art.plate('case '+label,131,43,(c,w,h)=>{
    rect(c,0,0,w,h,'#f3eddb');ink(c,label,w*.5,h*.5,18,w-8,charcoal)
   })(f,a,y+.019,Z+.44,.27,.092)
  }
 }
 f.block(x,1.43,z+.351,w,.034,.043,chrome,M.chrome)
 f.block(x,1.43,z-.413,w,.05,.171,steel,M.steel)
}
function counter(K,x,d,n){
 const {f}=K
 f.block(x,.082,-d,n,.839,.813,0x887365,M.oak)
 f.block(x,.913,-d,n+.018,.088,.923,white,M.marble)
 f.block(x,1.003,-d,.441,.053,.291,iron)
 f.block(x,1.043,-d,.082,.239,.083,black)
 f.block(x,1.236,-d,.496,.31,.064,iron,M.enamel)
 f.panel(x,1.26,-d+.037,.434,.264,0x445862,M.lit)
 for(let i=0;i<4;i++)f.panel(x,1.299+i*.05,-d+.041,.323+.037*sin(i),.011,white)
}
function coffee(K,fruit){
 const {f,shadow}=K
 raft(K,10.19,7.683,9.897,4.055,3.508)
 sign(K,f,9.163,-5.79,2.683,'BAKERY  +  CAFÉ',4.541,true)
 for(const s of [-1,1])f.block(10.39+4.72*s,.008,-8.97,.228,3.613,.249,iron)
 f.block(10.37,.079,-9.107,9.521,3.489,.173,oak,M.oak)
 f.block(10.37,.104,-8.563,9.427,.731,.923,ash,M.steel)
 f.block(10.37,.841,-8.529,9.433,.133,.961,chrome,M.steel)
 for(let i=0;i<4;i++)board(K,7.299+i*1.809,8.951,1.925,i)
 casework(K,fruit,8.877,6.613,6.49,true)
 counter(K,13.423,6.62,2.654)
 for(let i=0;i<6;i++)globe(f,6.243+1.527*i,-6.551,2.412,.114,3.52)
 // Stainless espresso machine with twin group heads, cup stacks and grinder.
 f.block(11.794,.969,-8.56,1.418,.163,.691,iron)
 f.block(11.794,1.098,-8.746,1.411,.467,.297,ash,M.steel)
 f.block(11.794,1.424,-8.573,1.411,.261,.695,chrome,M.steel)
 for(const j of [-1,1]){
  const x=11.794+.331*j
  f.lathe(x,-8.371,[[0,1.333],[.14,1.349],[.11,1.446]],iron,8,M.steel)
  f.beam([x,1.367,-8.394],[x+.193,1.37,-8.147],.027,black)
 }
 for(let i=0;i<8;i++){
  const x=12.822+i*.222
  f.lathe(x,-8.287,[[.049,.977],[.071,1.352],[0,1.352,ash]],white,7)
 }
 for(let j=0;j<3;j++){
  const x=6.409+j*.408
  f.lathe(x,-8.346,[[.156,.969],[.153,1.637],[.109,1.679],[0,1.69,black]],steel,9,M.steel)
  f.block(x,1.142,-8.164,.064,.099,.141,black)
 }
 shadow(10.502,8.792,9.644,1.134,.718)
}
function seating(K){
 const {f,B,shadow,art}=K
 raft(K,12.139,1.78,12.98,2.918,3.605)
 for(const x of cafe){
  const z=-1.71
  shadow(x,1.71,2.041,1.21,.446,.269)
  f.block(x,.737,z,.871,.08,1.228,0xe0b37b,M.oak)
  f.lathe(x,z,[[.319,.012],[.298,.048],[.067,.073],[.061,.739]],iron,10,M.steel)
  f.block(x,.819,z-.348,.178,.151,.166,ash,M.steel)
  f.block(x,.959,z-.348,.134,.036,.072,white)
  // Rolled paper rim, printed sleeve and raised travel lid. The guest
  // seated to the right sees the same mark as the pastry counter.
  f.lathe(x,z+.145,[[.052,.818],[.052,.832],[.072,.991],[.076,.993],[.076,.998]],white,19)
  f.lathe(x,z+.145,[[.062,.856],[.073,.952],[.068,.955]],0xad7341,19,M.felt)
  f.lathe(x,z+.145,[[.078,.99],[.078,.999],[.072,1.001],[.07,1.013],[.064,1.018],
   [.056,1.018],[.053,1.008],[0,1.008]],iron,19,M.enamel)
  f.block(x+.057,1.017,z+.164,.007,.002,.021,black)
  const cup=B.frame(x,z+.145,.176,-.984)
  cup.block(0,.88,.066,.089,.041,.012,iron)
  lettering(art,'BROTHERS',136,35,'#ffffe5')(cup,0,.89,.073,.079,.019)
  globe(f,x,z,2.751,.166,3.61)
  for(const s of [-1,1]){
   const q=B.frame(x+.776*s,z,0,s)
   q.block(0,.434,0,.46,.047,.441,iron,M.enamel)
   for(const j of [-1,1]){
    q.beam([.236*j,0,.224],[.17*j,.45,.196],.016,black)
    q.beam([.237*j,.008,-.234],[.209*j,.876,-.271],.019,black)
   }
   for(let i=-2;i<=2;i++)q.beam([i*.066,.451,-.211],[i*.076,.866,-.263],.013,iron)
   q.block(0,.848,-.265,.451,.073,.032,iron)
  }
 }
 const a=B.frame(18.437,-2.141,0,1)
 a.block(0,.011,0,3.259,3.684,.149,oak,M.oak)
 for(let j=0;j<3;j++)lettering(art,['E A T','DRINK, BE','LOCAL'][j],393,91,'#fff4da')(a,0,2.653-.671*j,.082,2.493,.689)
}
function lunch(K,fruit){
 const {f}=K
 raft(K,8.035,26.19,25.64,4.986,3.701)
 f.block(7.879,.118,-28.503,25.68,3.764,.275,white,M.tile)
 f.block(7.879,.018,-27.872,25.68,.918,.987,steel,M.steel)
 f.block(7.879,.933,-27.862,25.68,.097,1.043,chrome,M.steel)
 for(let i=0;i<4;i++){
  const x=-1.426+i*6.209
  sign(K,f,x,-23.705,2.812,treats[4+i][0],3.517)
  board(K,x,28.161,1.738,4+i)
  for(let j=0;j<3;j++)globe(f,x-1.784+j*1.886,-24.348,2.487,.123,3.71)
  for(const j of [-1,1]){
   const X=x+1.534*j
   f.block(X,1.036,-27.919,1.236,1.545,.685,ash,M.steel)
   for(const y of [1.19,1.883]){
    f.panel(X,y,-27.565,1.032,.438,iron)
    f.block(X,y+.473,-27.513,.931,.035,.087,chrome,M.chrome)
   }
   f.block(X,2.62,-27.36,1.44,.317,1.49,steel,M.steel)
  }
 }
 casework(K,fruit,.711,24.212,10.794,false)
 counter(K,7.278,24.378,2.301)
 casework(K,fruit,14.57,24.212,12.19,false,2)
}
function bars(K,fruit){
 const {f,shadow,B,G,art}=K
 for(const [x,w,label] of [[-1.92,2.16,'HOT BAR'],[3.25,1.83,'SALAD BAR']]){
  shadow(x,17.85,w+.078,5.407,.67)
  f.block(x,.067,-17.85,w-.28,.841,5.011,oak,M.oak)
  f.block(x,.859,-17.85,w,.133,5.211,chrome,M.steel)
  for(const s of [-1,1]){
   const q=B.frame(x,-17.85,0,s),g=G.frame(x,-17.85,0,s)
   for(let j=0;j<8;j++){
    const a=.628*(j-3.5)
    q.block(a,.996,.41,.55,.059,.561,iron,M.enamel)
    pan(q,fruit.piece,a,x<0,j)
    q.beam([a+.19,1.06,.477],[a+.14,1.254,.824],.017,chrome,4)
   }
   for(const a of [-2.494,0,2.494])q.block(a,.938,.083,.069,1.069,.074,steel,M.steel)
   G.poly([g.p(-2.49,1.442,.825),g.p(2.49,1.442,.825),g.p(2.49,1.952,.382),g.p(-2.49,1.952,.382)],0xdbe4da)
   q.block(0,1.403,.828,5.034,.022,.047,chrome,M.chrome)
   q.block(0,1.912,.258,5.074,.033,.251,0xfffbd9,M.lit)
   q.block(0,1.961,.244,5.077,.211,.486,ash,M.steel)
   lettering(art,label,263,58,'#e1ed86')(q,0,1.965,.493,1.387,.187)
  }
  sign(K,f,x,-15.432,2.584,label,2.53,true)
 }
}
export function kitchen(K,fruit){
 coffee(K,fruit)
 seating(K)
 lunch(K,fruit)
 bars(K,fruit)
}
