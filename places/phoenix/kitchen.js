import * as T from 'three'
import {selection,actionBar} from '../actions.js'
import {lens} from '../space.js'
import {serving,moveable,discard} from '../food.js'
import {bar} from './plan.js'

const {sin,cos,sqrt,PI,min,max}=Math
const ivory=0xfff6df,cream=0xf7d998,green=0x286152,gold=0xd6983f
const menus=[
 ['Cork breakfast','Eggs, bangers, both puddings, beans and toast'],
 ['Irish stew','Beef, potatoes and carrots in stout gravy'],
 ['Ham toastie','Grilled ham and cheese with mustard and mayo']
]
const startX=-2.014,endX=-1.68,spot=8.191
function dish(m,spoon){
 m.wrap(0,0,[[0,2],[95,2,0xeee9dc],[118,7,ivory],[154,17,ivory],[154,22,ivory],
  [150,23,gold],[146,22,ivory],[144,21,green],[136,20,green],[134,19.75,ivory],[130,19,gold],
  [125,17,0xdae1d1],[97,10,0xc5cfc2],[0,10.1,0xc6ccbd]],64)
 for(let j=0;j<67;j++){
  const a=m.rand()*2*PI,r=m.rand()*102
  m.oval(r*sin(a),10.7,r*cos(a),.82+m.rand(),.63,1.33,j%2?0xb57d2c:0x6c461d,5,3)
 }
 // One folded napkin. The stew comes with a spoon.
 m.box(53,219,4,1,5,0xfff9ed,-186,0)
 m.box(12,133,5,7,4,0xb3afb0,-186,21)
 if(spoon){
  m.oval(-186,12,-69,21,5,34,0x999da4,18,9)
  m.oval(-187,17,-71,16,1.7,28,0xd3d6d6,18,6)
 }else{
  m.box(23,28,7,7,5,0xbbc3c8,-186,-59)
  for(let k=0;k<4;k++)m.box(3,39,1,7,3,0xb2b1b1,-195+6*k,-88)
 }
}
function egg(m,x,z){
 const {rand:r,oval}=m
 oval(x,16,z,44,5,42,ivory,27,8)
 for(let k=0;k<31;k++){
  const a=k*2*PI/31
  oval(x+36*cos(a),15,z+34*sin(a),6+6*r(),3+2*r(),5+5*r(),k%5?ivory:0xfbd899,7,4)
 }
 oval(x+1,20,z-3,23,14,21,0xd67e16,20,10)
 oval(x,23,z-4,22,13,20,0xffbb22,20,10)
 oval(x-6,34,z-9,7,1.6,4,0xffee97,10,4)
 for(let j=0;j<15;j++){
  const a=r()*2*PI
  oval(x+29*sin(a),20,z+27*cos(a),1.05,.91,1.47,j%3?0x433517:green,5,3)
 }
}
function toast(m,x,y,z,slice=false){
 const {rand:r,B}=m
 const tri=[[x-57,y,z-47],[x+57,y,z-47],[x+57,y,z+47]]
 const up=tri.map(([X,Y,Z])=>[X,Y+13,Z])
 for(let i=0;i<3;i++)B.poly([tri[i],tri[(i+1)%3],up[(i+1)%3],up[i]],i===2?cream:0xa36024)
 B.poly(up,0xeebe6b)
 for(let j=0;j<97;j++){
  const u=r(),v=u*r(),X=x-51+103*u,Z=z-43+86*v
  m.oval(X,y+13,Z,1+1.9*r(),.81,1+r(),[0xc58239,0x9e682a,0xffdf98][j%3],6,3)
 }
 if(slice)for(let j=0;j<4;j++){
  const X=x+51-24*j
  m.f.beam([X,y+13,z-41],[X-4,y+13,z+36-19*j],1.86,0x9e541c,5)
 }
}
function breakfast(m,piece){
 // Keep the empty ramekin on the plate after the beans are gone.
 m.wrap(-66,-46,[[29,13],[37,18,ivory],[39,54,ivory],[35,57,green],[32,53,ivory],[28,22,ivory],[0,22,ivory]],23)
 piece('Fried eggs',m=>{egg(m,-45,43);egg(m,45,43)})
 piece('Beans and toast',m=>{
  m.wrap(-66,-46,[[27,23],[34,45,0xa4471a],[0,45,0xb44d17]],19)
  for(let k=0;k<43;k++){
   const a=m.rand()*2*PI,r=sqrt(m.rand())*28
   m.oval(-66+r*cos(a),45+7*m.rand(),-46+r*sin(a),6,3,4,k%3?0xc96526:0xe7914a,7,4)
  }
  toast(m,20,21,-59);toast(m,12,36,-61)
 })
 piece('Bangers and pudding',m=>{
  for(let i=0;i<2;i++){
   const z=-31-i*31
   m.loft('x',[[-29,49,z,2],[-22,53,z,11],[-4,58,z,14],[28,61,z-3,16],[64,54,z-2,15],[82,46,z,9],[86,43,z,1]],i?0x9b4722:0xa85128,14)
   for(let x=0;x<5;x++){
    const a=-10+x*18,y=71-((a-28)/18)**2
    m.f.beam([a-2,y-5,z-12],[a+3,y+5,z],2.1,0x762f1b,5)
    m.f.beam([a+3,y+5,z],[a+8,y-5,z+11],2.1,0x762f1b,5)
   }
   const x=i?95:-96
   m.wrap(x,3,[[0,14],[24,15,0x634321],[25,34,0x886039],[23,36,0x6d4423],[0,36,i?0xc79160:0x362320]],25)
   for(let j=0;j<29;j++){
    const a=m.rand()*2*PI,r=m.rand()*21
    m.oval(x+cos(a)*r,36,sin(a)*r,1.7,1,1.7,i?0x764527:0xb9996a,5,4)
   }
  }
 })
}
function stew(m,piece){
 m.wrap(0,0,[[0,11],[74,11,green],[88,23,green],[112,81,green],[116,85,gold],[114,90,ivory],[108,92,ivory],[106,88,green],[84,31,ivory],[0,24,ivory]],52)
 for(const side of [-1,1])m.oval(side*113,69,0,23,8,19,green,13,6)
 for(let k=0;k<3;k++)piece('Spoonful '+(3-k),m=>{
  const Y=79-15*k,R=101-6*k
  m.wrap(0,0,[[R-8,Y-22],[R,Y,0x7c3213],[0,Y,0x6d2d19]],41)
  for(let j=0;j<68;j++){
   const t=m.rand()*PI*2,r=sqrt(m.rand())*(R-9),x=r*cos(t),z=r*sin(t)
   const color=[0x734023,0xea761b,0xb05119,0xe5aa4d,0x632313,0xdebc77,0x9c4d21][j%7]
   m.oval(x,Y+m.rand()*3,z,6+9*m.rand(),6+m.rand()*3,10+m.rand()*3,color,7,4)
   if(j%3===0)m.oval(x,Y+9,z,2,1.2,3,0x67823e,6,3)
  }
 })
}
function toastie(m,piece){
 for(const side of [-1,1])piece('Melted cheese and ham',m=>{
  toast(m,0,13,0)
  for(let j=0;j<2;j++){
   const Y=29+j*9
   m.B.poly([[-62,Y,-49],[60,Y+3,-51],[55,Y,56]],j?0xe58b1d:cream)
   for(let k=0;k<22;k++){
    const t=m.rand()
    m.oval(-50+99*t,Y+3,87*t-45,11,5,13,j?0xdd8075:0xefbb75,9,4)
   }
  }
  toast(m,0,46,0,true)
 },side*.004,0,-side*.016,side>0?0:PI)
 piece('Gherkin and crisps',m=>{
  for(let j=0;j<17;j++){
   const x=72+m.rand()*31,z=m.rand()*114-61
   m.oval(x,22+j*.86,z,13+m.rand()*9,2.2,15+m.rand()*7,j%2?0xe19d41:0xfada7e,13,5)
  }
  m.oval(-86,29,-16,16,13,48,0x5e7129,11,6)
 })
}
function plate(group,id){
 const base=moveable(group,new T.Group(),startX,bar.height+.002,-spot,PI/2)
 const parts=[],m=serving('The Phoenix Landing · kitchen')
 dish(m,id===1)
 const tint=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec2 disk;void main(){disk=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 disk;void main(){gl_FragColor=vec4(.016,.008,.003,.752*(1.-smoothstep(.27,.5,length(disk-.5))));}'})
 const contact=new T.Mesh(new T.PlaneGeometry(.406,.406),tint)
 contact.rotation.x=-PI/2;base.add(contact)
 function piece(name,shape,x=0,y=0,z=0,turn=0){
  const q=serving(name,531+parts.length*23)
  shape(q)
  parts.push(moveable(base,q.finish(),x,y,z,turn))
 }
 ;[breakfast,stew,toastie][id](m,piece)
 moveable(base,m.finish(),0,0,0)
 return {base,parts}
}

export function kitchen(v){
 let item,order,age=0,bite=0,ui
 function clear(){
  discard(order?.base)
  order=null;age=bite=0
 }
 function menu(){
  clear()
  ui=selection(v,'Match day menu',menus.map(([title,more],i)=>[title,()=>serve(i),more]),{
   tag:'512 Mass Ave   /   Kitchen',blurb:'Pull up to the rail. What’ll it be?',
   foot:'Press 1–3 or choose a plate.'})
 }
 function serve(id){
  item=id
  order=plate(v.group,id)
  ui=actionBar(v,[]);buttons()
  v.sound.tone(722,.037,.251,.21)
  v.sound.tone(1173,.032,.151,.273)
 }
 function buttons(){
  const left=order.parts.length
  ui.setTitle(menus[item][0],left?menus[item][1]:'Ready for kickoff?','The Phoenix Landing')
  ui.setButtons(left?[['Take a bite',eat],['Order again',menu],['Leave the rail',v.done]]:
   [['Save penalties',()=>v.walk('penalties')],['Order again',menu],['Step back',v.done]])
 }
 function eat(){
  if(bite||age<.573||!order?.parts.length)return
  bite=.001
  v.sound.rush(2711,1.253,.088,.317,.169)
 }
 function step(dt){
  if(!order)return
  age+=dt
  const w=min(1,age/.596)
  order.base.position.x=startX+(endX-startX)*(1-(1-w)**3)
  if(!bite)return
  bite+=dt
  const u=min(1,bite/.449),food=order.parts[0]
  food.position.y=.132*u*u
  food.position.z=.236*u*u
  food.scale.setScalar(.001*(1-u**3))
  if(u===1){
   food.visible=false;order.parts.shift();bite=0;buttons()
  }
 }
 function pose(cam){
  const k=min(1,age/.631),u=k*k*(3-2*k)
  lens(cam,v.plan,[-.56-.733*u,1.615-.172*u,8.073+.012*u],
   [-2.733+1.076*u,1.564-.438*u,8.147+.044*u],max(61-25*u,62/cam.aspect))
 }
 menu()
 return {step,pose,key:(...args)=>ui.key(...args),close:clear}
}
