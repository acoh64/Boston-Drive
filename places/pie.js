import * as T from 'three'
import {serving,discard,moveable} from './food.js'
import {selection,actionBar} from './actions.js'
import {lens} from './space.js'
import {clamp} from '../roads.js'

const {PI,sin,cos,sqrt,abs,max,min,floor}=Math
export const northEnd=[
 ['Cheese','Mozzarella and red sauce',''],
 ['Pepperoni','Pepperoni and mozzarella','p'],
 ['Margherita','Basil, mozzarella and Romano','b'],
 ['The Giambotta','Pepperoni, sausage, salami, peppers, mushrooms, basil and onion','psmbov']
]
export const eastBoston=[
 ['Italian Cheese','A little char on the edge',''],
 ['Cheese & pepperoni','Red sauce and a crisp crust','p'],
 ['Sausage & garlic','House sausage, cheese and garlic','sg'],
 ['Pepperoni & hot pepper','With cheese and garlic','pgv']
]
export function pieSlice(j,recipe,east,heat){
 const m=serving('Cut '+(j+1),71201+j*556+(east?2:0))
 const {B,f,rand,oval,wrap}=m,offset=PI*j*.25
 const burnt=[0xbc6227,0x381c13,0x8a3511,0x4f2719]
 const choice=items=>items[floor(rand()*items.length)]
 const radius=(u,r)=>r*(1+.012*sin(9*u)+.013*sin(19*u+1.5)+.009*cos(27*u))
 function point(j,r,h){
  const a=PI*.249*j,b=a+offset
  const R=radius(b,r)
  return [R*sin(a),h,R*cos(a)]
 }
 function level(a,r){
  return 9.78+1.213*sin(a*18+r*.27)+1.746*cos(a*22+.033*r)+.618*sin(7*r+1.668*a)
 }
 // Sculpt the lip of a stretched dough ball instead of using a torus.
 const crust=[[0,0],[183,.531],[198,3.1],[202,8.04],[201,16.82],[198,22],[193,26.4],[187,26.835],[183,22.761],[179,17.233],[177,13.222],[174,10.21]]
 const path=(k,s)=>{
  const [R,H]=crust[k],u=s*PI*.249+offset
  return point(s,R,H*(east?.991:1.173)*(.952+.153*sin(23*u)+.093*cos(57*u)+.037*cos(83*u)))
 }
 const colors=[0x85401c,0xab4718,0xbc571d,0xc6752c,0xe19741,0xe49740,0xefaa55,0xe29642,0xca7223,0xbb3714,0xb3220b]
 for(let k=0;k<crust.length-1;k++)for(let i=0;i<36;i++){
  const a=i/36-.5,b=(i+1)/36-.5
  const tint=k>3&&k<9&&rand()<(east?.149:.088)?choice(burnt):colors[k]
  B.poly([path(k,a),path(k,b),path(k+1,b),path(k+1,a)],tint,0,null,.831+.252*rand())
 }
 for(const s of [-.5,.5]){
  B.poly([point(s,0,0),point(s,188,.5),point(s,179,12),point(s,0,8.212)],0xebbd7c)
  for(let k=2;k<crust.length;k++)B.poly([point(s,188,6),path(k-1,s),path(k,s)],0xffcd86)
 }
 const grid=(u,r)=>point(u,r,level(u*.782+offset,r))
 for(let i=0;i<24;i++)for(let j=0;j<28;j++){
  const a=i/24-.5,b=(i+1)/24-.5,r=j*6.319,R=r+6.319
  const n=rand()
  const tint=n<(east?.067:.037)||j>25&&n<.45?0xbf3912:n<.174?0xe67727:choice([0xffcb64,0xffd270,0xffc461,0xf9b354,0xffcd77])
  B.poly([grid(a,r),grid(a,R),grid(b,R),grid(b,r)],tint)
 }
 function drop(R,delta=0){
  const r=R||sqrt(rand())*169,a=(rand()-.5)*max(.014,.764-2*delta/max(.01,r))
  return [r*sin(a),level(a+offset,r),r*cos(a)]
 }
 for(let i=0;i<231;i++){
  const [x,y,z]=drop(),k=rand()
  const r=k>.923?4+rand()*7:1.52+rand()*3.75
  const tint=k>.951?choice([0x943511,0xa93c0e,0xc85b16]):k<.128?choice([0x803012,0xbd4912,0x92310a]):k<.245?0xf8e6bd:0xffcb74
  oval(x,y+.586,z,r*.844,1.364+rand(),r,tint,5,3)
 }
 for(let j=0;j<9;j++){
  const [x,y,z]=path(6,(j+rand()-.5)/10-.377)
  oval(x,y-.737,z,1+rand()*5.21,2.356,1+rand()*3.761,choice(burnt),6,4)
 }
 const items=recipe[2]
 if(items.includes('p')){
  for(let i=0;i<3;i++){
   const r=i===0?78:145+rand()*5.26,angle=i===0?.112*rand()-.065:(i-1.5)*.392
   const x=r*sin(angle),z=r*cos(angle),h=12.733+rand()*.952
   wrap(x,z,[[0,h-2.51],[19.736,h-1.63,0xe37c2c],[21.81,h+2.382,0x9a3111],[20.84,h+4.779,0x711308],[19.612,h+5.102,0xb0230e],[17.171,h+2.106,0xdf3510],[11,h+.722,0xc42512],[0,h+1.057,0xca2d0d]],23,(p,k,a)=>{p[1]+=(k>2?2.116:.931)*sin(a*3+j)*cos(a+j)})
   for(let q=0;q<24;q++){
    const a=rand()*PI*2,b=sqrt(rand())*17.418
    oval(x+b*cos(a),h+1.212+(b/18)**3,z+b*sin(a),rand()*1.549+.385,.822,rand()*1.49+.48,choice([0x9a2613,0xe27434,0xf4b262,0x92260f]),5,3)
   }
  }
 }
 if(items.includes('s'))for(let i=0;i<9;i++){
  const [x,,z]=drop(60+rand()*101,9)
  for(let j=0;j<11;j++){
   const a=rand()*6.28,d=rand()*9.234
   oval(x+d*sin(a),14+rand()*5.375,z+d*cos(a),4.39,4.62,5.46,choice([0x9e4d20,0x70311b,0xb87e49,0x833a16]),6,4)
  }
 }
 if(items.includes('g'))for(let i=0;i<21;i++){
  const [x,y,z]=drop(30+rand()*124,4.29)
  oval(x,y+6.341,z,3.646,2.176,2.853,choice([0xffda81,0xf2d58f,0xe7cd8d]),6,4)
 }
 if(items.includes('b'))for(let i=0;i<9;i++){
  const [x,,z]=drop(64+rand()*82,9)
  const h=13.861+(items.includes('p')?6:1),a=rand()*2*PI,w=2.982+rand()*5.14,r=9.731+rand()*8.1
  const P=(u,v)=>[x+r*u*cos(a)+w*v*sin(a),h+2.26*cos(u*1.57)+v*1.12,z+r*u*sin(a)-w*v*cos(a)]
  for(let k=0;k<8;k++){
   const u=k*.25-1,v=u+.25
   for(const d of [-1,1])B.poly([P(u,0),P(v,0),P(v,d*cos(v*1.52)),P(u,d*cos(u*1.52))],d>0?0x3c6718:0x486626)
  }
 }
 if(items.includes('v')||items.includes('o'))for(let j=0;j<6;j++){
  const [x,,z]=drop(57+rand()*97,14),paint=j%2&&items.includes('o')?0xefe0b4:east?0xd4ad25:j%2?0xba2511:0x3a6f20
  const a=rand()*PI*2
  const p=u=>[x+13*sin(a+u),18+rand()*3.03,z+14*cos(a+u)]
  let prev=p(0)
  for(let i=1;i<=8;i++){
   const q=p(i*.571)
   f.beam(prev,q,2.692,paint,6);prev=q
  }
 }
 if(items.includes('m'))for(let j=0;j<4;j++){
  const [x,,z]=drop(66+rand()*82,11)
  oval(x,18,z,12,4,6,0xbf8352,9,5)
  oval(x,18,z+5,4.79,4,6,0xe5c589,8,4)
 }
 const group=m.finish(),mat=group.children[0].material
 mat.uniforms.doneness=heat
 mat.fragmentShader='uniform float doneness;\n'+mat.fragmentShader.replace('gl_FragColor=vec4(color,1.);',`
  float raw=1.-smoothstep(.18,.85,doneness);
  color=mix(color,vec3(.984,.793,.522),raw*(.426+.43*smoothstep(154.,195.,length(p.xz))));
  color*=1.-.96*smoothstep(1.022+s*.221,1.41+s*.16,doneness);
  gl_FragColor=vec4(color,1.);`)
 group.rotation.y=offset
 group.position.set(.0018*sin(offset),.0045,.0018*cos(offset))
 return group
}

function seasoning(slices){
 for(let j=0;j<slices.length;j++){
  const s=slices[j]
  if(!s.visible)continue
  const m=serving('Crushed chili',1121*j+169)
  const {rand,f}=m
  for(let i=0;i<36;i++){
   const r=sqrt(rand())*168,a=(rand()-.5)*.734
   const x=r*sin(a),z=r*cos(a)
   f.block(x,14+rand()*1.018,z,1.65+rand()*2.64,1.242,2.73,rand()>.18?0x8c190c:0xffeb8e)
  }
  const pepper=m.finish()
  pepper.scale.setScalar(1);s.add(pepper)
 }
}
export function pizza(recipe,east=false,baking=false){
 const root=new T.Group(),heat={value:baking?.113:.974},slices=[]
 const m=serving('Aluminum pizza pan')
 m.wrap(0,0,[[0,1.41],[204,1.41,0x807d7a],[219,7.39,0xa5a19e],[222,10.835,0xd4d4d4],[221,12.39,0xeae0d8],[219,12.97,0xfadecd],[215,9.757,0xb1a69d],[204,4.346,0x867c71],[198,4.189,0x82675a],[126,4.14,0x958476],[0,4.08,0xac9c90]],64)
 for(let i=0;i<160;i++){
  const a=m.rand()*2*PI,r=sqrt(m.rand())*202
  m.oval(r*sin(a),4.36,r*cos(a),m.rand()*3.76,.58,m.rand()*3.69,i%3?0xd98c39:0xb9500a,6,3)
 }
 root.add(m.finish())
 for(let j=0;j<8;j++){
  const s=pieSlice(j,recipe,east,heat)
  root.add(s);slices.push(s)
 }
 return {root,heat,slices}
}
function boxTop(v){
 const m=serving('Box top')
 m.box(458,458,13,.1,6.213,0xe4cb9b)
 m.patch(447,445,0,6.85,0,(c,w,h)=>{
  const red='#a11517',s=v.plan.id==='regina'
  c.fillStyle='#fff3d6';c.fillRect(0,0,w,h)
  c.lineWidth=4;c.strokeStyle=red;c.strokeRect(17,17,w-34,h-34)
  for(let i=0;i<20;i++){
   for(const k of [27,h-49]){
    c.fillStyle=i%2?red:'#fbe5be'
    c.fillRect(29+i*22,k,22,22)
   }
  }
  c.translate(w/2,h/2)
  c.fillStyle=red;c.textAlign='center'
  c.beginPath();c.arc(0,0,165,0,2*PI);c.stroke()
  c.beginPath();c.arc(0,0,158,0,2*PI);c.stroke()
  c.font='700 28px Georgia'
  c.fillText('HOT  •  FRESH',0,-69,246)
  c.fillStyle='#fff3d6';c.fillRect(-218,-47,436,95)
  c.fillStyle=red;c.font='italic 900 72px Georgia'
  c.fillText(s?'Regina':"Santarpio’s",0,20,395)
  c.font='900 24px Arial'
  c.fillText(s?'NORTH END':'EAST BOSTON',0,86,201)
 })
 return m.finish()
}
export function eatPie(v,east,[x,Y,d,turn=0]){
 const menu=east?eastBoston:northEnd,root=moveable(v.group,new T.Group(),x,Y,-d,turn)
 let pie=pizza(menu[east?2:1],east)
 root.add(pie.root)
 const P=(a,y,b)=>[x+a*cos(turn)+b*sin(turn),Y+y,d+a*sin(turn)-b*cos(turn)]
 let ui,active=false,hot=false,count=0,picked,t=0,boxed=false,box,end=false,course=menu[0]
 const speaker=east?'joey_':'rita_'
 v.say(speaker+'order',true)
 function camera(cam){
  const u=active?0:-.216
  lens(cam,v.plan,P(u*.764,.543,.382),P(u,.019,0),max(active?49:56,59/cam.aspect))
 }
 function done(){
  if(end)return
  end=true
  v.complete();v.sound.bell()
  ui.setTitle(box?'Packed to go':'Just crumbs',count+' of 8 slices eaten'+(box?'  ·  '+(8-count)+' to go':''),course[0])
  const next=v.plan.menu.find(s=>s.id===(east?'grill':'oven'))
  ui.setButtons([...(next?[[next.name,()=>v.walk(next.id)]]:[]),['Another pie',()=>v.play(v.plan.menu.find(z=>z.id==='order'))],['Stand up',v.done]])
 }
 function buttons(){
  ui.setTitle(course[0],(8-count)+' slices left'+(hot?'  ·  Extra red pepper':''),v.plan.name)
  ui.setButtons([['Take a slice',slice],['Add red pepper',hot?null:pepper],['Box the rest',pack]])
 }
 function slice(){
  if(picked||boxed)return
  picked=pie.slices[count]
  t=0
  for(let i=0;i<3;i++)v.sound.rush(2384+i*614,1.34,.227,.155,.31+i*.092)
 }
 function pepper(){
  if(picked||boxed||hot)return
  hot=true
  seasoning(pie.slices)
  for(let i=0;i<4;i++)v.sound.rush(5456,2.328,.26,.102,.091*i)
  buttons()
 }
 function pack(){
  if(picked||boxed)return
  boxed=true;t=0
  const sides=serving('Kraft box')
  for(const h of [-1,1]){
   sides.f.block(224*h,.1,0,4.93,49.8,452,0xc09d66)
   sides.f.block(0,.1,224*h,446,49.8,4.93,0xe7c69b)
  }
  root.add(sides.finish())
  box=moveable(root,boxTop(v),0,.05,-.229)
  box.rotation.x=-1.57
  v.sound.rush(1034,2.45,.368,.3)
 }
 function choose(i){
  if(active)return
  active=true;course=menu[i]
  if(i!==(east?2:1)){
   discard(pie.root);pie=pizza(course,east);root.add(pie.root)
  }
  ui=actionBar(v,[])
  buttons();v.sound.click();v.say(speaker+'serve',true)
 }
 ui=selection(v,'Order a pie',menu.map(([name,detail])=>[name,choose,detail]),{blurb:'Choose one for the table.',tag:v.plan.name,foot:'Use 1 – 4 or click a pie.'})
 return {key(...args){ui.key(...args)},pose:camera,close(){discard(root)},step(dt){
  if(end)return
  t+=dt
  if(boxed){
   const a=1.573*max(0,1-t*t*2.42)
   box.rotation.x=-a;box.position.set(0,.05+.229*sin(a),-.229+.229*cos(a))
   if(a<=0)done()
  }else if(picked){
   const k=min(1,t*1.631),a=PI*count*.25,k2=k*k
   picked.position.set((.0018+.062*sin(k*PI))*sin(a)*(1-k),.0045+.255*k+.076*sin(k*PI),.0018*cos(a)+.478*k2)
   picked.rotation.y=a+(a>PI?PI*2-a:-a)*k2
   picked.rotation.x=-.311*sin(k*PI)
   if(k>=1){
    picked.visible=false;picked=null
    if(++count>=8)done()
    else buttons()
   }
  }
 }}
}

// Three different crusts and service times. Waiting for the color alone
// works. The gauge also shows exactly where the two edges of the window are.
export function ovenShift(v,[x,y,d]){
 let ticket=0,index,ui,food,state,t=0,penalty=0,crust,score=0,prev,window,seconds
 const root=moveable(v.group,new T.Group(),x,y,-d)
 const peel=serving('Maple pizza peel')
 peel.box(469,478,42,.5,16,0xc08445)
 peel.f.beam([0,8.5,214],[0,8.5,1166],18.6,0xb47336,13)
 peel.box(221,141,44,1,13,0xcc965a,0,254)
 const handle=moveable(root,peel.finish(),0,0,.31)
 const strike=()=>v.sound.tone(139,.124,.356,0,86,'triangle')
 const intro=()=>v.say('rita_rush',true)
 const roll=floor(Math.random()*4)
 function choose(){
  discard(food?.root);food=null;handle.visible=false
  const name=['Booth six','Two at the bar','The big table'][ticket]
  index=(roll+[0,3,1][ticket])%4
  crust=['Golden','Well done','Crisp'][ticket]
  window=[[.745,.994],[1.014,1.173],[.911,1.042]][ticket]
  seconds=[5.4,4.75,3.8][ticket]
  state='counter'
  ui=actionBar(v,northEnd.map(([s])=>[s,load]),{tag:'Ticket '+(ticket+1)+' / 3   ·   '+name,
   label:northEnd[index][0]+'   /   '+crust,detail:'Match the order with 1 – 4. Press Space to pull the pie when the needle is in the green.'})
 }
 function load(i){
  if(state!=='counter')return
  if(i!==index){
   penalty+=10
   ui.setTitle(northEnd[index][0]+'   /   '+crust,'Check the ticket. That’s '+northEnd[i][0]+'. Try again.   −10','Ticket '+(ticket+1)+' / 3')
   strike()
   return
  }
  state='load';t=0
  if(!ticket&&!penalty)v.say('rita_oven')
  food=pizza(northEnd[index],false,true)
  food.root.position.y=.018
  root.add(food.root);handle.visible=true
  ui.setButtons([['Pull pie   ·   Space',()=>take()]])
  ui.setTitle(crust+' crust','Wait for the green band, then press Space.','Ticket '+(ticket+1)+' / 3   ·   '+northEnd[index][0])
  const bar=document.createElement('div')
  bar.className='cookGauge'
  bar.style.setProperty('--ready',(window[0]/1.446*100)+'%')
  bar.style.setProperty('--end',(window[1]/1.446*100)+'%')
  const k=document.createElement('i')
  bar.append(k);ui.title.append(bar);ui.needle=k
  v.sound.rush(733,1.7,.198,.558)
 }
 function take(){
  if(state!=='bake')return
  const a=food.heat.value
  const [lo,hi]=window
  const msg=a<lo?'Too soon':a>hi?'Burnt edge':'Out it comes'
  const hit=a>=lo&&a<=hi
  state='serve';t=0
  ui.needle.parentElement.hidden=true
  if(hit){
   const earned=100-Math.round(44*abs((a-lo)/(hi-lo)-.5))
   score+=earned
   v.sound.bell()
   if(++ticket===3)v.say('rita_good',true)
   ui.setTitle(msg,'+'+earned+'   ·   '+crust+' crust   ·   '+ticket+' / 3 served',northEnd[index][0])
   prev=true
  }else{
   penalty+=18;strike()
   if(a>hi)v.say('rita_burn',true)
   ui.setTitle(msg,'−18   ·   Start this pie again.','Ticket '+(ticket+1)+' / 3')
   prev=false
  }
  ui.setButtons([])
 }
 function result(){
  state='end'
  v.complete()
  ui.setTitle('Rush over',max(0,score-penalty)+' / 300 points   ·   '+penalty+' lost to mistakes','Three pies served')
  ui.setButtons([['New tickets',()=>v.play(v.plan.menu.find(s=>s.id==='oven'))],['Head back',v.done]])
 }
 choose();intro()
 function step(dt){
  t+=dt
  if(!food||state==='end')return
  if(state==='load'){
   food.root.position.z=.583-.763*sin(PI*.5*min(t/.725,1))
   if(t>=.725){state='bake';t=0}
  }else if(state==='bake'){
   const a=food.heat.value=.092+t/seconds
   ui.needle.style.left=min(100,a/1.446*100)+'%'
   if(a>=window[0]&&a-dt/seconds<window[0]){
    v.sound.tone(948,.096,.312)
    ui.setTitle('Pull it now','Space   ·   '+crust+' crust','Ticket '+(ticket+1)+' / 3')
   }
   if(a>window[1]&&a-dt/seconds<=window[1])ui.setTitle('Past the mark','Press Space to take it out.','Ticket '+(ticket+1)+' / 3')
   if(a>1.432)take()
   if(t%.281<dt)v.sound.rush(4587,3.18,.079,.146)
  }else if(state==='serve'){
   food.root.position.z=-.18+.798*sin(PI*.5*min(t/.71,1))
   if(t>1.597){
    if(ticket>=3)return result()
    if(prev)choose()
    else {
     state='retry'
     ui.setButtons([['Try again   ·   Space',()=>{
      discard(food.root);food=null;state='counter';load(index)
     }]])
    }
   }
  }
  if(food)handle.position.z=food.root.position.z
 }
 return {pose(cam){
  const shift=food?max(-.14,food.root.position.z):0
  lens(cam,v.plan,[x+.115,y+.449+.289*max(0,shift),d-.989-shift],[x,y+.064,d-shift],max(food?37.5:56.8,63/cam.aspect))
 },key(...args){ui.key(...args)},step,close(){discard(root)}}
}
