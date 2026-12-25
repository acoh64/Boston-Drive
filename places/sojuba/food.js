import {serving,moveable,discard} from '../food.js'
import {actionBar,focus} from '../actions.js'

const {sin,cos,PI,sqrt}=Math,tau=2*PI
const ivory=0xfff6e6,glaze=0xcbc1af,iron=0x28222a
const dishes=[
 ['Soy garlic wings','Double-fried flats and drumettes with a garlic glaze.'],
 ['Spicy wings','Red pepper glaze, sesame and green onions.'],
 ['Tteokbokki','Chewy rice cakes, fish cake, egg and spicy gochujang sauce.'],
 ['Corn cheese','Sweet corn bubbling under toasted cheese in a cast-iron pan.']
]
function radish(m){
 const {f,rand}=m
 f.lathe(-241,0,[[0,3],[41,3],[57,38,glaze],[56,42,ivory],[52,42,ivory],[47,22],[0,22,0xdfd8ac]],ivory,27)
 for(let x=-1;x<2;x++)for(let z=-1;z<2;z++){
  const ht=16+9*rand(),u=-241+x*22,v=z*22
  m.box(21,21,4,19,ht,0xf4ebcd,u,v)
  m.box(18,19,3,18+ht,2,0xfffbe5,u,v)
 }
 for(let i=0;i<6;i++)m.box(19,19,2,36,16+5*rand(),0xf7f2df,-241+24*cos(1.047*i),24*sin(1.047*i))
}
function onion(m,x,y,z){
 const {f,rand}=m
 const verts=[]
 const g=rand()>.5?0x68a32f:0x3d781b
 for(let i=0;i<9;i++){
  const a=tau*i/8
  verts.push([x+5*cos(a),y+1.8*sin(a),z+4*sin(a)])
  if(i)f.beam(verts[i-1],verts[i],1.46,i<5?g:0xb2d55a,4)
 }
}
function wings(m,hot){
 const {oval,f,rand}=m
 m.box(362,258,29,1,12,0xd3c9ba)
 m.box(364,262,27,13,7,ivory)
 m.box(333,228,19,20,1,0xe4d8c6)
 m.box(323,220,17,21,1,0xfff8ed)
 // The wing tips taper off along the grain. Make the outside crust
 // irregular with small breading lobes, darker at the fold.
 for(let i=0;i<9;i++){
  const a=(rand()-.5)*.913+PI*(i%2),flat=i%3===0
  const x=(i%3-1)*102+13*(rand()-.5),z=(Math.floor(i/3)-1)*67+14*(rand()-.5)
  const hue=hot?[0x9a1e12,0xaf2916,0xd3380f]:[0x884218,0x9b3e14,0xc86a23]
  const place=(s,h,v)=>[x+s*cos(a)-v*sin(a),h,z+v*cos(a)+s*sin(a)]
  oval(x,22.3,z,53,1.7,31,0xa56732)
  for(let j=0;j<=7;j++){
   const u=j/7,w=flat?17+7*sin(PI*u):11+19*Math.pow(sin(PI*(u**1.56)),2)
   const h=33+.567*w,bend=9*sin(6*u)
   oval(...place(84*u-42,h,bend),13,w,w*1.08,hue[j%3])
   if(!flat&&j===0)f.beam(place(-48,36,bend),place(-58,36,bend),7,0xe2a15c,8)
   for(let k=0;k<8;k++){
    const b=rand()*PI
    const center=place(84*u-42+10*rand()-5,h+w*.91*sin(b),bend+w*.97*cos(b))
    const r=3+rand()*5
    oval(...center,r,r*.8,r,hue[rand()<.25?0:rand()<.71?1:2],6,3)
    if(rand()<.274)oval(center[0],center[1]+r*.78,center[2],2.96,1.18,1.32,0xfad587,6,3)
   }
   if(j===5&&i%2)onion(m,...place(18,h+w+4,bend))
  }
 }
}
function pan(m,cheese){
 const {f,rand,oval}=m
 const food=cheese?0xffb82b:0xab2311
 m.box(354,305,66,1.1,19,0x58331d)
 m.box(348,299,65,19,3,0x996338)
 f.lathe(0,0,[[0,22],[126,22],[143,59],[141,66,0x403235],[133,65],[130,50],[0,50,food]],iron,46)
 for(const s of [-1,1]){
  for(const z of [-29,29])f.beam([s*134,51,z],[s*171,68,z],6,iron)
  f.beam([s*171,68,-29],[s*171,68,29],7,iron,11)
 }
 if(cheese){
  for(let j=-8;j<=8;j++)for(let k=-8;k<=8;k++){
   const x=15*j+rand()*6-3,z=15*k+rand()*6-3
   const r=sqrt(x*x+z*z)
   if(r>126)continue
   const color=r>110?0xffb51a:rand()<.147?0xb85e22:rand()<.4?0xffe18c:0xffedaa
   const y=54+rand()*6
   oval(x,y,z,11,8,10,color,7,4)
   if(rand()>.5)oval(x,y+6,z,6,4,5,0xffbd15,6,3)
   if(rand()>.71)f.beam([x,y+7,z],[x+3,y+9,z+5],1.7,0x588326)
  }
 }else{
  for(let i=0;i<19;i++){
   const a=i*2.4,r=21*sqrt(i+.4),x=r*cos(a),z=r*sin(a)
   const dx=29*sin(a+.29),dz=-29*cos(a+.29),y=61+6*sin(3.32*i)
   const color=rand()>.56?0xff7836:0xe54c19
   f.beam([x-dx,y-3,z-dz],[x+dx,y+4,z+dz],11,color,12)
   for(const s of [-1,1])oval(x+s*dx,y+3.5*s,z+s*dz,11,11,11,color,8,4)
   if(i%3===0){
    // Folded fish cake in the red sauce.
    for(const s of [-1,1])f.beam([x-15,y+3,z-21*s],[x+13,y+16,z],6,0xd48642,4)
   }
  }
  for(let j=0;j<12;j++){
   const a=j*2.4
   onion(m,19*sqrt(j)*cos(a),78,19*sqrt(j)*sin(a))
  }
  oval(-72,72,-43,28,27,39,ivory,22,9)
  oval(-72,94,-43,16,7,17,0xffaa14,16,6)
 }
}
function serve(j){
 const m=serving('Window seat · '+dishes[j][0])
 if(j<2)wings(m,j===1)
 else pan(m,j===3)
 radish(m)
 m.box(111,225,7,.1,3,ivory,249,0)
 for(const s of [-1,1]){
  const a=223+7*s
  m.f.beam([a,6,-111],[a+7,5,111],2.9,0xbcbab3,6)
  for(let k=0;k<4;k++)m.f.beam([a+.8,6,-86+5*k],[a+1,6,-84+5*k],3.5,0x665e5a)
 }
 m.f.beam([268,6,-116],[268,6,62],5,0xa49180,6)
 m.oval(268,8,82,18,5,31,0xbeb5b3)
 return m.finish()
}

export function meal(v){
 let food,mode='choose',active=0,t=0,window=false
 const plate=focus(v,[.148,1.516,1.103],[.148,1.083,.531],44)
 const street=focus(v,[.148,1.576,1.287],[.725,1.028,.058],66)
 function toggle(){window=!window;v.sound.click();redraw()}
 const ui=actionBar(v,[],{
  pose(cam){(window?street:plate)(cam)},
  hotkey(key,repeat){if(key==='KeyV'&&!repeat&&mode==='served'){toggle();return true}},
  step(dt){
   t+=dt
   if(food)food.position.x=.148-.421*Math.pow(Math.max(0,1-t/.574),3)
  },
  close(){discard(food)}
 })
 function order(j){
  mode='served';active=j;t=0;window=false
  v.sound.click()
  v.sound.rush(740,.71,.115,.378)
  v.sound.tone(886,.026,.211,.318,798)
  food=moveable(v.group,serve(j),.148,1.055,-.524,PI)
  redraw()
 }
 function redraw(){
  ui.setTitle(dishes[active][0],dishes[active][1],'SOJUba   /   Boylston window seats')
  ui.setButtons([['Dig in',finish,'primary'],['Back to menu',choose],[window?'Food close-up':'Watch Boylston',toggle]])
 }
 function finish(){
  if(mode!=='served')return
  v.sound.rush(2764,1.38,.159,.316)
  v.sound.rush(3614,1.56,.125,.179,.136)
  discard(food);food=null;mode='finished';window=true;v.complete()
  ui.setTitle('Clean plate','Take a seat under the neon sign or try pouring three glasses at a high-top.','SOJUba   /   '+dishes[active][0])
  ui.setButtons([['See menu',choose],['Tower pour',()=>v.walk('pour'),'primary'],['Neon booth',()=>v.walk('neon')]])
 }
 function choose(){
  discard(food);food=null;mode='choose';window=true
  ui.setTitle('At the window','Take in Boylston over a plate of Korean bar food.','SOJUba   /   Fenway')
  ui.setButtons(dishes.map(([name],i)=>[name,()=>order(i)]))
 }
 choose()
 return {...ui,get dish(){return dishes[active][0]},get mode(){return mode}}
}
