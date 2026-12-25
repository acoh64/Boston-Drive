import * as T from 'three'
import {serving,sleeve,liner,moveable,straw} from './food.js'
import {pieSlice,northEnd} from './pie.js'
import {burger} from './burgers.js'
import {ink,rect} from '../panels.js'

const {PI,cos,sin,sqrt,hypot,floor,min,max,abs}=Math
const tau=PI*2
const white=0xfff5e1,dough=0xf6d383,crumb=0xf1b456,chocolate=0x412019,crust=0xb65b19
const cream=0xffecca,red=0xe82c1b,green=0x549622,orange=0xff9942,navy=0x183758
const pick=(r,colors)=>colors[floor(r()*colors.length)]
const sauces={
 wok:[0x954113,0xc66413,0xf09927,0x8f300e],
 curry:[0xc64f14,0xe55706,0xc84710,0xaa3708],
 megumi:[0xb04a14,0x693618,0x8a350e,0x9f4a20],
 pokeworks:[0xf57849,0xffb07b,0xf58560,0xfa7b42],
 pasta:[0xffb53e,0xffe497,0xe4892f,0xfad365]
}
function dust(m,x,y,z,w,d,n,colors,size=1){
 const {rand:r,oval}=m
 for(let i=0;i<n;i++){
  const a=r()*tau,l=sqrt(r()),s=(.42+r())*size
  oval(x+w*cos(a)*l,y+r()*size,z+l*d*sin(a),s,.49*s,.767*s,pick(r,colors),5,3)
 }
}
function mat(m,base){
 m.box(346,261,15,.33,7,0x41302b)
 m.box(341,256,11,7.21,4.631,base)
 m.box(333,248,9,11.633,1.357,0xf1ebd9)
 liner(m,317,232,13.291,[[0,0,149,118,.534]])
 m.f.block(0,11,128,178,4,2.414,0xb39164)
}
function wrapper(m,x,y,z,r,R,h,k){
 sleeve(m,x,y,z,r,R,h,(c,w,h)=>{
  rect(c,0,0,w,h,k.paper)
  rect(c,0,3,w,4,k.accent);rect(c,0,h-8,w,5,k.ink)
  ink(c,k.name,w/2,h*.41,53,w*.926,k.ink,'bold 52px Georgia')
  ink(c,'QUINCY   MARKET',w/2,h*.72,22,w*.91,k.ink,'bold 23px Arial')
 })
}
function bowl(m,k){
 const {wrap}=m
 wrap(0,0,[[0,0],[66,0,navy],[68,3,white],[91,84,white],[94,85,white],[94,89,white],[87,91,cream],[85,88,cream],[61,4,0xe5d5c5],[0,4,cream]])
 wrapper(m,0,19,0,72.6,86.1,47,k)
}
function salad(m,k){
 const {wrap,rand:r,oval,f}=m
 const pasta=k.type==='pasta',poke=k.id==='pokeworks',tints=sauces[k.id]
 wrap(0,0,[[0,46],[81,71,pasta?crumb:white],[68,81,white],[0,84,white]])
 for(let i=0;i<140;i++){
  const t=tau*r(),l=sqrt(r())*79
  const x=l*sin(t),z=l*cos(t),y=85-14*(l/80)**2
  if(pasta){
   let prev=[x-12,y,z+12]
   for(let j=0;j<6;j++){
    const p=[x+4*j-8,y+8+5*sin(t+j),z+11*cos(j*.513+t)]
    f.beam(prev,p,3.235,pick(r,tints),6);prev=p
   }
  }else oval(x,y,z,r()*3+3,3,2,white,6,4)
 }
 for(let i=0;i<51;i++){
  const a=r()*tau,l=sqrt(r())*66,x=l*sin(a),z=l*cos(a)
  const y=97+r()*5-14*(l/74)**2
  if(poke&&x>0)oval(x,y,z,11,7,9,pick(r,[green,0xbdca75,0x699840,0x859a4e,white]),7,5)
  else if(pasta)oval(x,y+4,z,8,6,7,pick(r,[red,0xb62309,0x7b2912,0xcd4327]),7,3)
  else{
   const c=pick(r,tints)
   f.block(x,y-7,z,17,10,17,c)
   oval(x,y+1,z,10.6,6,10.42,c,8,4)
   if(poke)f.beam([x-6,y+7,z+6],[x+5,y+7,z-6],1,white)
  }
 }
 dust(m,0,105,0,52,53,54,poke||k.id==='wok'?[white,white,0x241d19]:[0x447119,green,cream],2.29)
 for(let j=0;j<3;j++)oval(j*12-19,107,13*j-19,13,3,8,green,9,4)
}
function beverage(m,k){
 const {id}=k,{rand:r,wrap,oval}=m
 const c=id==='tea'?0xbf9bbe:0xffb323
 wrap(0,0,[[0,0],[32,0,white],[36,3,c],[47,155,c],[48,156,white],[51,159,white],[50,164,white],
  [47,166,0xdbdfed],[38,176,c],[0,177,c]],32)
 wrapper(m,0,57,0,40,44.4,64,k)
 for(let i=0;i<62;i++){
  const t=tau*r(),y=7+r()*37,l=32+y*.071
  oval(l*cos(t),y,l*sin(t),5,5,5,id==='tea'?0x2c1725:0xf9911e,9,5)
 }
 for(let i=0;i<51;i++){
  const t=tau*r(),l=35*sqrt(r())
  oval(l*cos(t),176+r()*2,l*sin(t),3.6,1.6,3.4,i%2?c:white,8,4)
 }
 straw(m,[1,171,0],[24,242,-9],id==='tea'?7.8:4.87,id==='tea'?0x34324c:0xf74836)
}
function swirl(m,k){
 const {rand:r,wrap,oval}=m
 const berry=k.id==='berry',strawberry=k.id==='mona',pista=k.id==='gelato'
 const tint=berry?0xee82a2:pista?0xb6cf71:0xf28c96
 wrap(0,0,[[0,0],[42,0,white],[46,5,white],[61,91,white],[64,92,cream],[64,96,white],[58,99,cream],[55,96,white],[40,6,0xadaca4],[0,6,white]])
 wrapper(m,0,19,0,48.6,58.9,61,k)
 if(strawberry){
  wrap(0,0,[[0,45],[55,81,chocolate],[0,93,chocolate]])
  for(let i=0;i<16;i++){
   const a=i*tau/11,R=i<11?43:i===15?3:21,x=R*sin(a),z=R*cos(a),y=i<11?92:108
   m.loft('y',[[x,y-17,z,2],[x,y-4,z,13],[x,y+9,z,15],[x,y+16,z,9],[x,y+18,z,0]],i%3===2?chocolate:red)
   dust(m,x,y+15,z,11,10,15,[r()>.32?cream:chocolate],1.4)
   if(i%2)oval(x,y+16,z,10,2,5,green)
  }
  for(let i=-3;i<=3;i++)m.f.beam([i*9-14,123,-21],[i*9+7,124,32],2.131,chocolate)
 }else if(berry){
  wrap(0,0,[[0,66],[52,91,tint],[44,126,tint],[0,173,tint]])
  for(let i=0;i<216;i++){
   const t=i*tau/42,h=87+.394*i,R=41*(1-i/227)
   const h2=13-i/23
   oval(R*sin(t),h,R*cos(t),h2*1.26,h2,h2*1.26,i%42<22?tint:0xffced1,7,5)
  }
  for(let j=0;j<15;j++)oval(49*cos(j*.41),103,49*sin(j*.41),7,6,7,j%3===1?0x343751:red)
 }else{
  for(const [x,y,z,R,c]of [[-19,95,9,38,pista?tint:cream],[18,94,-14,37,pista?0x9eb95d:chocolate],[4,141,1,36,tint]]){
   oval(x,y,z,R,R,R,c,22,13)
   for(let i=0;i<138;i++){
    const a=r()*tau,h=r()*2-1,d=sqrt(1-h*h)*R
    oval(x+cos(a)*d,y+h*R,z+sin(a)*d,1+r()*2.616,2,1+r()*2.45,i%9?c:pista?0x697035:chocolate,6,3)
   }
  }
 }
}


function splitTop(m,k){
 const {rand:r,loft,oval,f}=m
 const lobster=k.type==='lobster',fish=k.id==='fish',dog=k.type==='dog',prime=k.id==='prime'
 const roll=lobster||dog||prime
 if(k.id==='kongdog'){
  loft('x',[[-124,37,0,0],[-116,37,0,4],[-36,37,0,5]],dough)
  oval(21,36,0,103,32,33,crumb,21,11)
  for(let i=0;i<174;i++){
   const x=r()*187-92.5,a=r()*tau
   const l=sqrt(1-(x/101)**2)
   const X=x+21,y=34+l*32*sin(a),z=l*31*cos(a)
   f.block(X,y-3,z,11,10,11,pick(r,[crust,crumb,orange,dough]))
   if(i<25)f.beam([X-7,41+l*32,-20*l],[X+6,41+l*32,20*l],2.166,i%2?red:0xffba11)
  }
  return
 }
 if(!roll){
  // Folded flatbread, enchiladas or a pair of tacos.
  const tacos=k.id==='azul',cheese=k.id==='paso'
  for(let j=0;j<(tacos||cheese?2:1);j++){
   const z=tacos||cheese?j*87-43:0,R=tacos||cheese?29:41
   let prev
   for(let i=0;i<=25;i++){
    const a=PI*(.69+i*.064)
    const p=x=>[x,43+R*sin(a)+sin(x*a)*1.28,z+cos(a)*R]
    const next=[p(-83),p(88)]
    if(prev)m.B.poly([prev[0],next[0],next[1],prev[1]],cheese?0xd45014:dough)
    prev=next
   }
   for(let i=0;i<94;i++){
    const x=r()*148-74,Z=z+(r()-.5)*37,y=54+r()*(cheese?32:21)
    oval(x,y,Z,10,7,9,pick(r,cheese?[red,dough,crumb,0xe66511]:[white,red,green,green,0x826623,tacos?cream:0x70341c]),7,4)
   }
   dust(m,0,cheese?89:76,z,71,R*.694,62,[white,cream,green],3.141)
  }
  return
 }
 // Toasted split-top bun with two upright faces.
 for(const s of [-1,1]){
  const z=s*27
  loft('x',[[-113,43,z,0],[-109,43,z,22,19],[-102,44,z,31,21],[-77,45,z,37,21],[74,44,z,36,21],
   [103,44,z,32,21],[109,43,z,22,19],[112,43,z,0]],crumb,16)
  f.block(0,21,s*46,195,41,4,crust)
  f.block(0,26,s*48,184,32,1.391,0xd7771e)
  dust(m,0,80,z,76,9,91,[dough,0xe78b28,cream],1.577)
 }
 if(dog){
  oval(0,62,0,118,22,21,0xba481c,24,11)
  let last
  for(let i=0;i<51;i++){
   const x=i*4-100,p=[x,64+21*sqrt(1-(x/118)**2),sin(.233*x)*11]
   if(last)f.beam(last,p,3.192,0xffc01b,8)
   last=p
  }
  dust(m,0,84,0,76,15,41,[white,green],3.124)
 }else if(prime){
  for(let i=0;i<26;i++){
   const x=i*7.451-92,y=67+sin(.39*i)*7
   m.loft('z',[[x,y,-32,0],[x,y+9,-24,12,3],[x-6,y-8,-9,11,5],[x,y+8,11,13,3],[x+6,y,33,2,4]],i%2?0xa85032:0x7e3726)
  }
 }else{
  for(let i=0;i<64;i++){
   const x=r()*178-89,a=.6*r()+.371
   const y=55+r()*32,z=(r()-.5)*34
   oval(x,y,z,15*a,8,14*a,i%2?white:fish?0xffb767:0xffd4bd)
   oval(x,y+4.91,z+2,12*a,4.796,10*a,pick(r,[0xf34510,0xf03906,0xb92904,0xff8350]),9,5)
  }
  dust(m,0,95,0,82,16,59,[green,green,white],1.225)
  // Lemon wedge, with segments and peel.
  for(let i=0;i<14;i++){
   const a=(i-6.5)*PI/16
   f.beam([86,5,56],[86+38*sin(a),5,56+38*cos(a)],4,i%4?0xf6d764:white)
   oval(86+38*sin(a),5,56+38*cos(a),4.5,4.4,5,0xfad338)
  }
 }
}
function sweets(m,k){
 const {rand:r,wrap,oval,loft,f}=m
 if(k.type==='bun'){
  if(k.id==='bakey'){
   m.box(147,99,9,0,42,crust)
   m.box(139,91,7,41,3,dough)
   for(let j=-4;j<=4;j++){
    let prev
    for(let i=0;i<41;i++){
     const a=i*tau/41,x=13*j-6*sin(a)+11*cos(a*2),y=46+cos(a*4)*3+sin(j)*3,z=35*sin(a)
     oval(x,y,z,6,4,5,i%7?chocolate:dough,7,4)
     const u=[x,y,z]
     if(prev)f.beam(prev,u,4,chocolate,5)
     prev=u
    }
   }
  }else{
   for(let j=0;j<3;j++){
    let prev
    for(let i=0;i<81;i++){
     const a=i*tau/22,t=6+a,r=1.98*t
     const q=[(j-1)*92+r*cos(a),18+r*sin(a)*.16,r*sin(a)]
     if(prev)f.beam(prev,q,6,(i%11===0)?dough:crumb,8)
     f.beam(q,[q[0],q[1]-12,q[2]],3.9,green,6)
     prev=q
    }
    dust(m,(j-1)*92,23,1,32,27,55,[green,0x7f772f,white],1.561)
   }
  }
 }else if(k.type==='cookie'){
  for(let i=0;i<3;i++){
   const x=(i-1)*66,z=(i%2?1:-1)*28,y=i*9
   wrap(x,z,[[0,y],[42,y,crust],[46,y+7,crust],[44,y+12,crumb],[34,y+14,crumb],[0,y+15,0xe89336]],31,
    (p,j,a)=>[p[0]+1.335*sin(27*a+j),p[1]+sin(13*a-j)*.621,p[2]+1.225*cos(11*a+j)])
   dust(m,x,y+14,z,39,40,172,[crumb,dough,crust],1.437)
   dust(m,x,y+14,z,39,36,27,[chocolate,0x592619,0x302226],4.447)
  }
 }else if(k.type==='cannoli'){
  for(const s of [-1,1]){
   const z=s*34
   loft('x',[[-77,29,z,0],[-71,29,z,16],[-57,29,z,27],[-53,29,z,29,30,crust],[58,29,z,26,27,crumb],
    [62,29,z,24,26,0xbf641a],[67,29,z,22],[78,29,z,0]],white,24)
   for(let i=0;i<91;i++){
    const a=r()*PI,x=(r()-.5)*104
    oval(x,29+27*sin(a),z+28*cos(a),3,2.771,3,i%3?crumb:crust,6,4)
   }
   for(const t of [-1,1])for(let i=0;i<12;i++){
    const a=i*tau/12
    oval(t*69,29+13*sin(a),z+13*cos(a),9,8,7,white)
    oval(t*77,27+14*sin(a),z+13*cos(a),4,5,4,chocolate)
   }
   dust(m,0,57,z,56,23,225,[white,cream],1.418)
  }
 }else{
  m.box(152,148,11,0,13,crust)
  for(let j=-4;j<=4;j++){
   f.block(16.71*j,12,0,4.534,9,143,crumb)
   f.block(0,12,16.71*j,146,9,4.717,crumb)
  }
  dust(m,0,21,0,69,64,223,[white,cream],1.29)
  for(let j=0;j<9;j++)oval((r()-.5)*85,26+r()*7,(r()-.5)*78,15,7,12,red)
  for(let j=-3;j<4;j++)f.beam([-67,37,j*15-13],[64,37,j*15+15],2.4,chocolate,7)
 }
}


function platter(m,k,taste){
 const {rand:r,f,wrap,oval}=m
 m.box(238,167,36,2,12,0xd9dcd9)
 if(k.type==='oyster'){
  dust(m,0,15,0,117,81,352,[0xedf2f5,white,0xc1e7ee,0xd9edf8],6.773)
  for(let i=[0,1,3,5][taste];i<6;i++){
   const x=(i%3-1)*69,z=i<3?36:-36
   wrap(x,z,[[9,14],[26,22,0x595d5b],[31,28,0x758682],[30,34,0x505055],[26,31,white],[20,27,cream],[0,21,0xd4c2a2]],18,
   p=>[p[0]+r()*4,p[1]+r()*4,z+(p[2]-z)*1.104])
   oval(x,29,z,15,5,21,0xb6967b)
   oval(x,32,z-3,14,4,12,0xdac7a5)
   dust(m,x,35,z,13,11,9,[green,0xb15439],1.316)
  }
 }else{
  for(let i=taste*2;i<8;i++){
   const x=(i%4-1.5)*49,z=i<4?32:-32
   wrap(x,z,[[22,18],[23,53,0x203023],[21,51,0x4a5a4d],[0,51,white]],21)
   for(let j=0;j<88;j++){
    const a=r()*tau,R=r()*11+9
    oval(x+R*cos(a),51+r()*2,z+R*sin(a),2,1.344,2.3,white,6,3)
   }
   f.block(x,49,z,12,5,13,0xfb6a3c)
   oval(x+6,52,z+5,5,2.34,7,0x9bbc68)
  }
  for(const j of [0,1])f.beam([-92,18,69+j*6],[103,18,59+j*8],3.078,dough,7)
 }
}
export function bread(){
 const m=serving('Sourdough bowl')
 const {wrap,rand:r,oval}=m
 wrap(0,0,[[0,0],[68,0,0x98441b],[84,8,0xc36726],[96,25,crust],[99,46,0xb04e12],
  [96,64,0xc5641b],[89,78,0xe79943],[75,89,crumb],[67,86,dough],[64,81,white],[60,61,dough],
  [55,28,dough],[42,20,cream],[0,19,cream]],64,([x,y,z],i,a)=>
  [x+sin(5*a)*1.345+sin(13*a+i)*.612,y+(sin(19*a+4*i)+1)*.827,z+cos(5*a)*1.34+cos(17*a-i)*.749])
 for(let i=0;i<497;i++){
  const a=r()*tau,b=r()*PI*.504
  const R=68+sin(b)*29
  const x=R*sin(a),y=48+40*cos(b),z=R*cos(a)
  oval(x,y,z,1.089+r()*2.022,1.3,1.851,pick(r,[white,white,dough,0xa65821]),5,3)
 }
 return m.finish()
}
// Animate just the surface. Its radius widens with the inside of the loaf.
export function chowder(){
 const m=serving('New England clam chowder'),{wrap,rand:r,oval,f}=m
 wrap(0,0,[[0,-17],[65,-6,0xeecc9f],[65,0,0xf5d492],[62,.834,cream],[0,.671,0xffe5b6]],51)
 for(let i=0;i<35;i++){
  const a=r()*tau,t=54*sqrt(r()),x=t*cos(a),z=t*sin(a)
  if(i%3===1)f.block(x,-1,z,7+r()*5,3+r()*3,8+r()*4,0xffe3ad)
  else oval(x,1,z,4+r()*4,2.816,3+r()*3,i%2?0xb87744:0xc9a384,7,4)
 }
 dust(m,0,3,0,48,53,71,[green,0x365b14,0xfff1cd,0x69361c],1.435)
 for(let i=0;i<6;i++){
  const a=i*2.467
  const x=cos(a)*(18+5*i),z=sin(a)*(18+5*i)
  wrap(x,z,[[5,1],[8,2,dough],[8,5,0xf7c469],[6,8,0xffde9e],[2,10,cream],[0,8,crumb]],6)
 }
 return m.finish()
}
export function fillSoup(root,t){
 root.visible=t>.007
 root.position.y=.02+.072*t
 root.scale.set(.000837+.000163*t,.001,.000837+.000163*t)
}
export function dinner(k,taste=0){
 const root=new T.Group(),tray=serving('Market tray')
 const m=serving(k.dish,8091+k.a*32)
 const turn=k.side*-.168
 root.name=k.name+' · '+k.dish
 mat(tray,parseInt(k.ink.slice(1),16))
 root.add(tray.finish())
 const plate=new T.Group()
 root.add(plate);plate.position.y=.01384
 plate.rotation.y=turn
 if(taste>=4)return root
 let bite
 if(k.type==='chowder'){
  plate.add(bread())
  const soup=chowder()
  plate.add(soup)
  fillSoup(soup,.876-.177*taste)
 }else if(k.type==='burger'){
  plate.add(burger(3,taste))
 }else if(k.type==='pizza'){
  bite=pieSlice(0,northEnd[1],false,{value:.969})
  moveable(plate,bite,-.093,.001,0,PI/2)
 }else if(k.type==='smoothie'){beverage(m,k);bite=m.finish()}
 else if(k.type==='cream'||k.type==='fruit'){swirl(m,k);bite=m.finish()}
 else if(k.type==='rice'||k.type==='pasta'){
  const base=serving('Market bowl')
  bowl(base,k)
  plate.add(base.finish())
  salad(m,k)
  bite=m.finish();bite.scale.y*=1-taste*.118
  bite.scale.x*=1-taste*.034;bite.scale.z=bite.scale.x
 }else{
  if(k.type==='sushi'||k.type==='oyster')platter(m,k,taste)
  else if(['cookie','waffle','cannoli','bun'].includes(k.type))sweets(m,k)
  else splitTop(m,k)
  bite=m.finish()
 }
 if(bite){
  plate.add(bite)
  if(taste&&k.type==='smoothie'){
   bite.scale.y*=1-.135*taste
  }else if(taste&&!['rice','pasta','sushi','oyster'].includes(k.type)){
   // Trail of bites, in the food's frame. Keep the rest at its original size.
   const frozen=k.type==='cream'||k.type==='fruit'
   const axis=k.type==='pizza'?'p.z-94.':'p.x'
   for(const o of bite.children){
    if(!o.material?.isShaderMaterial)continue
    const shift=([0,-53,0,45][taste]||0)*(frozen?.461:1)
    o.material.fragmentShader=o.material.fragmentShader.replace('vec3 N=normalize(n)',`
     if(p.y>${frozen?'97.':'-6.'}&&${axis}<${shift.toFixed(2)}-8.*sin(.157*p.y+.095*p.z))discard;
     vec3 N=normalize(n)`)
   }
  }
 }
 return root
}
