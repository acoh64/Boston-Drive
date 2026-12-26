import {finish as M} from '../fitout.js'
import {rect,ink} from '../../panels.js'
import {stacks} from './plan.js'
import {white,iron,ash,black,steel,chrome,apple,walnut,oak,lettering,sign} from './room.js'
import {charcoal,condensed} from './lettering.js'

// A small set of fictional dry goods. Every bank of packages has a
// physical edge, a back row, an illustrated front and a shelf-edge price.
const goods=[
 ['OATS','Beacon Mill','#f5c655','#84291a'],['CRISPS','Kettle Cut','#be472c','#f6d477'],
 ['COCOA','Long Wharf','#4d3228','#f7ebd1'],['COFFEE','Local Roast','#244644','#ffe1a8'],
 ['GRANOLA','Morning Row','#e9deb9','#4a3527'],['RICE','Jasmine','#80b4b9','#203a52'],
 ['PASTA','North End','#244774','#f9e1a0'],['CIDER','Orchard','#c95633','#fff3be'],
 ['WATER','Still','#c0dedd','#28536d'],['MILK','Farm Fresh','#faf5ec','#145996'],
 ['OAT','Dairy Free','#bd825a','#fff8ee'],['JUICE','Citrus','#f6b841','#214620'],
 ['TEA','Earl Grey','#6e9360','#fff8dd'],['SOUP','Tomato','#b92721','#ecd6b1'],
 ['NUTS','Dry Roast','#d1b278','#522e1d'],['SEA SALT','Crackers','#ece1ca','#326f68']
]
function pack(art,i){
 const [name,kind,paper,inkColor]=goods[i]
 return art.plate('carton '+i,86,133,(c,w,h)=>{
  rect(c,0,0,w,h,paper);rect(c,0,0,w,10,inkColor)
  rect(c,0,124,w,9,inkColor)
  if(i%2){
   rect(c,7,19,72,90,inkColor,9)
   rect(c,9,21,68,86,paper,8)
  }
  ink(c,kind,43,32,12,59,inkColor,'italic bold 13px Georgia')
  condensed(c,name,43,53,65,19,inkColor)
  c.beginPath();c.ellipse(43,86,22,16,-.24,0,7);c.fillStyle=inkColor;c.fill()
  c.lineWidth=2;c.strokeStyle=paper
  for(let j=-2;j<=2;j++){
   c.beginPath();c.moveTo(31,86+j*4);c.lineTo(47,89+j*4);c.lineTo(55,82+j*4);c.stroke()
  }
  ink(c,'NET 12 OZ',43,117,7,53,inkColor)
  const sheen=c.createLinearGradient(0,0,w,0)
  for(const [p,col] of [[0,'#0004'],[.07,'#fff2'],[.57,'#fef4dc07'],[.92,'#0001'],[1,'#0005']])sheen.addColorStop(p,col)
  rect(c,0,0,w,h,sheen)
 })
}
const assortment=[[4,0,0,4,14],[12,2,3,12,3],[6,13,15,6,13],[11,7,8,8,11],[1,15,14,1,15],[7,8,9,10,11]]
function shelf(K,q,a,z,w,top,seed,aisle){
 const chilled=aisle===5
 const {art}=K,levels=chilled?5:4
 q.block(a,.049,z-.344,w,.25,.617,ash,M.steel)
 q.block(a,.231,z-.571,w,top-.23,.047,iron)
 for(const side of [-1,1])q.block(a+w*.496*side,.203,z-.223,.031,top-.214,.489,black)
 for(let j=0;j<levels;j++){
  const y=.277+(top-.293)*j/levels
  q.block(a,y,z-.292,w,.033,.591,0x48463e,M.steel)
  q.block(a,y-.014,z+.007,w,.055,.021,iron)
  const groups=w<1.35?2:4
  for(let k=0;k<groups;k++){
   const x=a+w*((k+.5)/groups-.5)
   const idx=assortment[aisle][(j*2+seed*3+k+j*k)%5]
   const h=(top-.296)/levels*(.61+.239*((idx*9)%7)/6)
   const depth=z-.054-.0073*(idx%4)
   const n=Math.max(2,Math.round(w/groups/.156)),dx=(w/groups-.017)/n
   const show=pack(art,idx)
   const bottle=idx===7||idx===8||idx===11,tin=idx===3||idx===13||idx===14
   const color=parseInt(goods[idx][2].slice(1),16)
   const y0=y+.037
   q.block(x,y0,depth-.29,w/groups-.026,h*(bottle?.69:.912),.219,color,M.paint,.68)
   for(let i=0;i<n;i++){
    if(i===1&&(k+seed+j*3)%19===0)continue
    const X=x+(i-(n-1)/2)*dx
    if(bottle||tin){
     const r=dx*.437,D=depth-r,H=bottle?.686*h:.978*h
     q.lathe(X,D,[[r,y0],[r,y0+H],[0,y0+H,chrome]],color,8,M.enamel)
     if(bottle){
      q.lathe(X,D,[[r,y0+H],[r*.425,y0+.81*h],[r*.44,y0+.89*h],[r*.56,y0+.893*h,white],[r*.54,y0+h,white],[0,y0+h,white]],color,6,M.enamel)
     }else q.lathe(X,D,[[r*1.04,y0+H-.011],[r*1.04,y0+H+.004],[0,y0+H+.004]],steel,8,M.steel)
     // Wrap the label around the visible half cylinder.
     for(let b=-2;b<2;b++){
      const p=(s,t)=>q.p(X+(r+.003)*Math.sin(s*.7854),y0+t*H,D+(r+.003)*Math.cos(s*.7854))
      show.strip([p(b,.084),p(b+1,.084),p(b+1,.926),p(b,.926)],(b+2)/4,(b+3)/4)
     }
    }else{
     q.block(X,y0,depth-.091,dx-.007,h,.176,color,M.paint,.9)
     show(q,X,y0,depth,dx-.007,h,idx%5===0?0xd1c9bd:0xece8e0)
    }
   }
   const price=art.plate('tag'+idx,68,30,(c,w,h)=>{
    rect(c,0,0,w,h,idx%4?'#f8f6e8':'#efc84e')
    ink(c,goods[idx][0],w/2,7,8,w-6,charcoal)
    ink(c,'$'+(1+idx%7)+(idx%3?'.99':'.49'),w/2,20,15,w-7,charcoal)
   })
   price(q,x-.07,y-.013,z+.021,.127,.055)
  }
 }
}
function aisle(K,x,i){
 const {B,f,shadow,art}=K
 const z=-19.03
 shadow(x,19.03,1.48,6.12,.72,.273)
 f.block(x,0,z,1.123,.154,6.124,iron)
 for(const s of [-1,1]){
  const q=B.frame(x-s*.617,z,0,s)
  for(const j of [-1,1])shelf(K,q,j*1.249,0,2.49,1.677,3*i+j+3,i)
  shelf(K,B.frame(x,z+s*3.074,s,0),0,0,1.274,1.672,7*i+s+3,i)
 }
 f.block(x,1.668,z,1.247,.057,6.106,steel,M.steel)
 for(const s of [-1,1]){
  f.block(x+s*.585,1.692,z,.042,.146,6.082,iron)
  f.block(x+s*.585,1.91,z,.042,.024,6.082,iron)
 }
 const list=[['CEREAL','GRANOLA'],['COFFEE','TEA'],['BAKING','PASTA'],['JUICE','WATER'],['SNACKS','CHIPS']][i]
 const tag=art.plate('aisle'+i,280,101,(c,w,h)=>{
  rect(c,0,0,w,h,charcoal)
  rect(c,6,5,83,91,'#afc643')
  condensed(c,String(i+1),47,52,35,59,'#f7f7e9')
  for(let j=0;j<2;j++)condensed(c,list[j],185,31+40*j,139,25,'#f3f1df')
 })
 for(const s of [-1,1]){
  const a=B.frame(x,z+s*2.445,s,0)
  a.block(0,2.557,0,1.57,.569,.054,iron)
  tag(a,0,2.581,.033,1.538,.527)
  tag(B.frame(x,z+s*2.445,-s,0),0,2.581,.033,1.538,.527)
  for(const j of [-1,1])a.beam([j*.552,3.124,0],[j*.552,4.51,0],.008,iron)
 }
}
// Follow the slanted rear partition under the raised lettering. These
// low cabinets fill the otherwise empty return beside the drinks case.
function dryGoods(K,west){
 const {shadow,art,B}=K
 for(let i=0;i<3;i++){
  const a=(i-1)*2.34
  const [x,,z]=west.p(a,0,.563)
  shadow(x,-z,2.59,1.198,.719,.217)
  west.block(a,.026,.567,2.33,.874,1.003,walnut,M.oak)
  west.block(a,.692,.645,2.327,.19,1.02,iron,M.steel)
  for(const edge of [-1,1])west.block(a+edge*1.142,.854,.637,.04,.419,.965,oak,M.oak)
  for(let row=0;row<2;row++){
   const y=1.061-row*.178,b=.456+row*.476
   west.block(a,y-.179,b,2.297,.165,.49,iron)
   west.block(a,y-.01,b+.241,2.341,.066,.041,chrome,M.steel)
   for(let j=0;j<11;j++){
    const idx=[0,4,6,15,12,1][2*i+row],q=goods[idx],ink=parseInt(q[2].slice(1),16)
    if((j*2+i+row)%14===5)continue
    const p=a+(j-5)*.2
    west.block(p,y,b,.191,.311,.303,ink,M.paint)
    pack(art,idx)(west,p,y+.052,b+.154,.187,.247)
   }
  }
 }
 // Painted steel stock doors with bump plates and small portholes.
 const q=B.frame(-13.029,-31.14,.978,.21)
 for(const s of [-1,1]){
  const a=-6.038+s*.548
  q.block(a,0,.102,1.099,2.47,.138,ash,M.steel)
  q.block(a,.02,.193,1.054,2.409,.048,steel,M.steel)
  q.block(a,.081,.226,.974,.707,.043,ash,M.steel)
  q.block(a,1.327,.222,.524,.563,.042,black)
  q.block(a,1.358,.246,.451,.495,.03,0x33413a,M.enamel)
  q.block(a-.283*s,.92,.255,.079,.327,.039,chrome,M.steel)
 }
 lettering(art,'STAFF ONLY',161,31,'#353731')(q,-6.027,2.543,.183,1.239,.206)
}

// The café backs onto the main aisle. Model the dispensers, handles
// and folded kraft bags in place of another flat run of wood paneling.
function roaster(K){
 const {B,art,shadow}=K
 const q=B.frame(10.366,-9.207,-1,0)
 shadow(10.35,9.457,8.85,.714,.643,.255)
 q.block(0,.03,.194,8.717,.93,.431,0x68442e,M.oak)
 q.block(0,.93,.219,8.773,.053,.496,chrome,M.steel)
 for(let j=-4;j<=4;j++)q.block(j*.923,.067,.418,.895,.791,.018,walnut,M.oak)
 const face=pack(art,3)
 const name=lettering(art,'L O C A L    R O A S T',393,57,'#fff6db')
 q.block(0,2.752,0,8.812,.411,.183,iron)
 name(q,0,2.838,.097,3.743,.244)
 for(let i=-3;i<=3;i++){
  const a=i*.509
  const col=[0x69432f,0x533122,0x422820,0x6e4d34][(i+3)%4]
  q.lathe(a,.18,[[.048,1.316],[.068,1.461],[.172,1.594,chrome],[.204,1.66],[.204,2.427,col],
   [.223,2.428,steel],[.22,2.483],[0,2.486]],steel,11,M.steel)
  q.block(a,1.366,.301,.057,.056,.33,chrome,M.steel)
  q.block(a,1.343,.467,.171,.092,.056,black)
  q.block(a,1.794,.375,.26,.298,.027,0x385551,M.enamel)
  face(q,a,1.812,.391,.211,.257)
  q.block(a,1.002,.245,.375,.021,.373,ash,M.steel)
 }
 for(const s of [-1,1])for(let j=0;j<3;j++){
  const x=s*3.145,y=.998+j*.513
  q.block(x,y,.238,2.244,.038,.474,iron)
  for(let i=-4;i<=4;i++){
   if((i+4+2*j+s)%14===2)continue
   const a=x+i*.236
   q.block(a,y+.039,.225,.209,.351,.286,0xd6b489,M.felt)
   q.block(a,y+.388,.235,.224,.018,.056,0x916240)
   face(q,a,y+.098,.369,.158,.227)
  }
 }
}
export function displays(K){
 dryGoods(K,K.B.frame(-14.571,-31.471,.978,.21))
 roaster(K)
}
function chiller(K,x,d,u,v,n,name){
 const {B,G,art}=K,f=B.frame(x,-d,u,v),g=G.frame(x,-d,u,v)
 f.block(0,.061,-.72,n*1.36+.2,2.474,1.42,ash,M.steel)
 for(let i=0;i<n;i++){
  const a=(i-(n-1)/2)*1.36
  shelf(K,f,a,.497,1.34,2.133,2*i+7,5)
  f.block(a,2.124,.375,1.356,.073,.451,0xfff7de,M.lit)
  for(const s of [-1,1]){
   const j=a+s*.34
   f.block(j+.334,0,.618,.053,2.353,.079,black)
   f.block(j,2.26,.626,.691,.058,.064,chrome,M.steel)
   g.panel(j,.231,.612,.665,2.062,0xc6dfdc)
   f.block(j-s*.272,.718,.728,.032,.821,.041,chrome,M.chrome)
   for(const y of [.764,1.45])f.block(j-s*.272,y,.682,.036,.035,.11,steel,M.steel)
  }
 }
 f.block(0,.032,.593,n*1.36,.218,.14,iron)
 for(let j=0;j<4;j++)f.block(0,.057+j*.041,.666,n*1.36,.012,.016,ash)
 f.block(0,2.301,.294,n*1.36+.16,.317,.833,iron)
 f.block(0,2.582,.11,n*1.36+.14,.123,1.25,oak,M.oak)
 lettering(art,name,398,61,'#f5edd6')(f,0,2.343,.722,2.588,.239)
}
export function groceries(K){
 stacks.forEach((x,i)=>aisle(K,x,i))
 chiller(K,-7.61,27.767,1,0,4,'D A I R Y')
 chiller(K,-19.417,23.94,0,-1,5,'C O L D   D R I N K S')
 const west=K.B.frame(-14.571,-31.471,.978,.21)
 // Stencil above the low end displays.
 for(const [i,s] of ['BOXED','BAGGED','BOTTLED'].entries()){
  lettering(K.art,s,313,64,charcoal)(west,0,3.128-.651*i,.22,3.69,.663)
 }
 K.f.block(9.6,.01,-13.28,3.65,.317,1.25,walnut,M.oak)
 for(const s of [-1,1])shelf(K,K.B.frame(9.6,-13.28+s*.616,s,0),0,0,3.712,1.263,3+s,4)
 K.shadow(9.6,13.28,3.91,1.397)
 sign(K,K.f,9.6,-13.26,2.534,'LOCAL PICKS',3.35,true)
}
