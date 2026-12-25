import * as T from 'three'
import {serving,moveable,discard,sleeve} from './food.js'
import {icedCup} from '../iced.js'
import {roomLight} from './patrons.js'
import {ink,rect} from '../panels.js'
import {clamp} from '../roads.js'

const {sin,cos,max,min,sqrt,PI,floor}=Math
export const drinks=['Iced coffee','Cold brew','Hot coffee','Iced latte','Hot latte']
export const dairy=['Black','Cream','Whole milk','Oatmilk']
export const swirl=['No swirl','Caramel','Mocha','French vanilla']
export const treats=['Glazed','Chocolate frosted','Pink sprinkles','Boston Kreme','Chocolate glazed','Blueberry muffin','Egg & cheese','No food']
const icing=[0xeab063,0x642816,0xef6b97,0x592213,0x874021]
export const ticketGroups=[['Brew',drinks],['Milk',dairy],['Swirl',swirl],['Sugars',['None','One','Two','Three','Four']],['Bakery',treats]]
export const steep=i=>i===2||i===4
export function orderName([i,j,k,s,t]){
 if(!i&&j===1&&!k&&s===3)return 'Iced regular'
 return drinks[i]
}
export function orderDetails([i,j,k,s,t]){
 return [dairy[j],k?swirl[k]:'',s?s+' sugar'+(s===1?'':'s'):'No sugar',t===7?'':treats[t]].filter(Boolean).join('   ·   ')
}
export function donutMark(c,x,y,w,h){
 c.save();c.translate(x,y)
 c.scale(w/475,h/91)
 c.lineJoin='round';c.textBaseline='middle';c.textAlign='center'
 let i=0
 for(const [j,k]of Array.from('DUNKIN’').entries()){
  const narrow=j===4||j===6
  const color=j===6?'#e71e6d':'#ff7319'
  c.lineWidth=3.9;c.font='900 92px Arial';c.strokeStyle=c.fillStyle=color
  const X=i+(narrow?24:39)
  c.strokeText(k,X,51,narrow?37:70);c.fillText(k,X,51,narrow?37:70)
  i+=narrow?46:77
 }
 c.restore()
}
// Build a genuine annulus with a browned waist, an irregular sugar crust
// and an independent layer of icing. The exposed ends show fresh crumb.
export function ring(m,x,y,z,i,bit=0,F=1,detail=true,angle=0){
 const filled=i===3,glossy=i===1||i===2||filled
 const {B,rand,f,oval}=m,n=detail?78:17
 const C=icing[i]
 const L=bit===0?0:bit===1?.682:1.931
 const a=L+angle,b=2*PI-L+angle,D=b-a
 const u=filled?27:33,r=filled?28.42:19.821,h=filled?20.061:18.053
 const profile=(a,t,frost=false)=>{
  const dr=.737*sin(8*a+t)+1.211*sin(a*3-.2)+.36*cos(9*t-a*3)
  const radius=max(0,u+r*cos(t)+dr+(frost?1.24*cos(t):0))
  return [x+F*radius*sin(a),y+F*max(1,h+sin(t)*(h+1.042*sin(a*4)+.292*sin(t*12+a*19)+(frost?1.69:.321))),z+F*radius*cos(a)]
 }
 const flour=i===4?0x51210e:0xc77a31
 for(let k=0;k<n;k++){
  const s=a+D*k/n,t=s+D/n
  const count=detail?22:10
  for(let q=0;q<count;q++){
   const h=PI*2*q/count,l=h+PI*2/count
   const c=i===4?0x6c2f1a:cos(h)>.88&&Math.abs(sin(h))<.308?0xeaa358:sin(h)<-.42?0xa24c16:flour
   B.poly([profile(s,h),profile(t,h),profile(t,l),profile(s,l)],c,0,null,.849+.203*rand())
  }
  if(!glossy)continue
  const end=p=>clamp(.224+.164*sin(17*p)+.181*cos(11*p)+.105*sin(33*p),-.327,.557)
  const start=p=>PI-.238+.264*sin(p*13.72)
  const v=(p,k)=>profile(p,end(p)+(start(p)-end(p))*k,true)
  for(let j=0;j<8;j++)B.poly([v(s,j/8),v(t,j/8),v(t,(j+1)/8),v(s,(j+1)/8)],C,0,null,.878+.163*rand())
  B.poly([profile(s,end(s)),profile(t,end(t)),v(t,0),v(s,0)],C)
 }
 if(bit)for(const p of [a,b]){
  const center=[x+u*F*sin(p),y+h*F,z+u*F*cos(p)]
  for(let j=0;j<26;j++){
   const u=j*PI/13,t=u+PI/13
   B.poly([center,profile(p,u),profile(p,t)],i===4?0x652915:0xf4c587,0,null,.91+rand()*.113)
   if(filled&&j===0)oval(center[0],y+h*F,center[2],16*F,6.337*F,8.177*F,0xffdb74,9,5)
  }
 }
 const N=detail?i===2?176:i===0||i===4?379:47:i===2?22:0
 const colors=[0xffef92,0xed3030,0x83de66,0xfffcdc,0x168dbd,0x652325]
 for(let k=0;k<N;k++){
  const p=a+.06+(D-.12)*rand(),t=.336+rand()*2.476
  const [X,Y,Z]=profile(p,t,glossy)
  if(i===2){
   const a=rand()*PI
   f.beam([X-2.89*F*sin(a),Y+.22*F,Z-2.89*F*cos(a)],[X+2.89*F*sin(a),Y+1.309*F,Z+2.89*F*cos(a)],.994*F,colors[k%6],4)
  }else{
   const col=glossy?0x722b16:i===4?rand()<.319?0xd7b39a:0x341515:rand()<.237?0xba5d10:0xf9daad
   oval(X,Y,Z,(.414+rand()*1.597)*F,.591*F,(.562+rand()*1.112)*F,col,4,3)
  }
 }
}
function muffin(m,level){
 const {wrap,rand,oval}=m
 const radius=level===1?.734:level===2?.427:1
 wrap(0,0,[[0,0],[28*radius,1,0xa36129],[36*radius,39,0xbe7035],[44*radius,41,0xd5873b],[47*radius,47,0xe29042],[44*radius,58,0xf0b663],[33*radius,66,0xe9a342],[21*radius,72,0xefba65],[0,74,0xf6bd67]],54,(p,k,a)=>{
  if(k<=2){p[0]*=1+.039*cos(27*a);p[2]*=1+.039*cos(27*a)}
  if(k>=4)p[1]+=sin(a*7)*2.514
 })
 for(let j=0;j<236;j++){
  const a=rand()*2*PI,r=sqrt(rand())*44,k=j%10===0
  oval(r*sin(a)*radius,75-.0116*r*r+rand()*3.56,r*cos(a)*radius,k?6:3.1,k?5.67:2.731,k?4:2.318,k?0x42283c:j%4?0xefbc72:0xbf742f,6,4)
 }
}
function sandwich(m,level){
 const {rand,wrap,f,oval}=m
 const r=1-.244*level
 for(const [y,thick,R,c]of [[0,16,54,0xd38c43],[16,26,51,0xf6d453],[46,19,56,0xe0a964]]){
  const h=y+thick
  wrap(0,0,[[0,y],[R*r*.857,y,c],[R*r,y+5,c],[R*r,h-6,c],[R*r*.921,h,c],[R*r*.662,h+2,c],[0,h+4,c]],31,(p,k,a)=>{if(k>1)p[1]+=1.663*sin(a*6.471)})
 }
 f.block(0,41,0,93*r,5,92*r,0xff9316)
 for(let i=0;i<428;i++){
  const a=rand()*2*PI,u=rand()**.5*51
  oval(r*u*cos(a),69-.0026*u*u+rand()*2.32,r*u*sin(a),rand()*1.613+.211,.956,rand()*1.489+.626,[0xc4792e,0xffdc84,0xf5d8a6,0xe1b574][i%4],5,3)
 }
}
export function baked(i,level=0){
 const m=serving(treats[i],9513+i)
 if(i<5)ring(m,0,0,0,i,level)
 else if(i===5)muffin(m,level)
 else if(i===6)sandwich(m,level)
 return m.finish()
}
export function liquorColor([i,m,k]){
 const a=new T.Color(i===1?0x41190b:0x66301a)
 if(i>=3)a.lerp(new T.Color(0xffdcb2),.525)
 else if(m)a.lerp(new T.Color([0,0xfec583,0xffefa1,0xefcca8][m]),[0,.434,.236,.367][m])
 if(k)a.lerp(new T.Color([0,0xe58d36,0x38160b,0xfff6cd][k]),k===2?.515:.148)
 return a
}
function paperCup(stock,lid){
 const m=serving('Paper cup')
 const {wrap}=m
 wrap(0,0,[[30,1],[32,1,0xb09f8e],[33,5,0xffffff],[32,7,0xf3f1ea],[44,135,0xfff4e9],[46,136,0xfbede3],[46,139,0xe2cdbc],[45,141,0xf0ece4],[42,141,0xfff7ed],[42,136,0xf7f5f2],[31,4,0xf2decd],[0,4,0xe0dbce]],54)
 sleeve(m,0,21,0,35,42.401,93,(c,w,h)=>{
  c.save();c.translate(23,h-7);c.rotate(-PI/2)
  donutMark(c,0,0,h-14,w-39);c.restore()
 },180,305,1.616)
 if(lid){
  wrap(0,0,[[45,133],[48,133,0x292827],[48,141,0x302e30],[44,145,0x1b1b1b],[42,152,0x302e2f],[39,154,0x312e2b],[31,153,0x292322],[29,148,0x282328],[0,148,0x272425]],46)
  m.f.block(0,153,35,12,1.31,4,0x0d0b0b)
 }
 const root=m.finish(),drink=serving('Fresh brew')
 drink.wrap(0,0,[[0,0],[40,0,liquorColor(stock).getHex()],[42,.3,0xc78447]],55)
 const foam=stock[0]===4
 for(let i=0;i<278;i++){
  const a=drink.rand()*PI*2,r=foam?sqrt(drink.rand())*39:37.741+drink.rand()*3.61
  drink.oval(r*sin(a),.269,r*cos(a),.282+drink.rand()*(foam?9:1.218),.511,.943+drink.rand()*(foam?9:1.1),foam?0xffe8ba:0xe0a85b,5,3)
 }
 const liquid=drink.finish()
 liquid.scale.setScalar(1);root.add(liquid)
 const set=(a,s=0)=>{liquid.position.y=4+a*128;liquid.scale.x=liquid.scale.z=.74+a*.259;liquid.rotation.z=s}
 set(.978)
 return {root,set}
}
export function brew(stock,lid=false){
 const i=stock[0]
 if(steep(i))return paperCup(stock,lid)
 const glass=icedCup(stock[2]||i,undefined,liquorColor(stock))
 roomLight(glass.root,.848)
 glass.print.rotation.y=0
 return glass
}
export function trayPaper(){
 const m=serving('Coffee and bakery bag')
 m.box(388,242,20,0,11,0x4c3633)
 m.box(365,221,14,6,6,0xf9ede0)
 m.patch(363,218,0,12.51,0,(c,w,h)=>{
  rect(c,0,0,w,h,'#ffefd9')
  for(let i=-1;i<4;i++)for(let j=0;j<4;j++)donutMark(c,19+i*174+j%2*65,23+j*74,145,31)
 })
 return m.finish()
}
// A cup left in the car is distinct from the six passenger-side delivery
// drinks. Replacing it disposes all geometry, printed wraps and ice.
export function takeout(v,stock,remaining=3){
 const g=v.g
 if(!g.car)return
 discard(g.toGo?.root)
 const cup=brew(stock,true)
 // The closed slider is at 543 mm in the driving mesh. The black insert
 // and raised rubber grips sit on top of that cover.
 const carrier=serving('Twin cup insert')
 for(const z of [0,114]){
  carrier.wrap(0,z,[[0,1],[51,1,0x15191d],[51,23,0x393633],[49,28,0x65615c],[47,29,0x88837a],[43,29,0x5b564f],[41,26,0x282527],[41,4,0x191718],[0,4,0x131419]],47)
  for(let i=0;i<4;i++){
   const x=37.3*sin(PI*.5*i),a=37.3*cos(PI*.5*i)
   carrier.oval(x,14,z+a,5,11,5,0x19191b,10,6)
  }
 }
 const root=moveable(g.car.root,new T.Group(),0,.543,.003)
 root.add(carrier.finish())
 let elapsed=-1
 const liquid=()=>.974-.295*(3-remaining)
 const rest=()=>{
  cup.root.position.set(0,.004,0)
  cup.root.rotation.set(0,-.276,0)
  cup.set(liquid())
  elapsed=-1
 }
 root.add(cup.root)
 rest()
 const label=orderName(stock),iced=!steep(stock[0])
 const eye=new T.Vector3(),target=new T.Vector3()
 function sip(toast){
  if(elapsed>=0||!remaining)return
  if(Math.abs(g.player.v)>.17||Math.abs(g.player.slip)>.17)return toast('Stop to have your coffee')
  elapsed=0
  toast(label+'   ·   '+(remaining===1?'Last sip':(remaining-1)+' sip'+(remaining===2?'':'s')+' left'))
 }
 function step(cam,dt,stop){
  if(elapsed<0)return
  if(stop||Math.abs(g.player.v)>.27){rest();return}
  elapsed+=dt
  const k=clamp((elapsed-.681)/1.537,0,1),lift=sin(PI*k)**1.49
  const t=clamp((k-.41)*4,0,1)
  if(k>0&&k<1){
   cup.root.position.set(-.041*lift*lift,.004+lift*.285,.032*lift)
   cup.root.rotation.z=lift*(iced?.106:.317)
   cup.set(liquid()-.295*t,-lift*.111)
  }
  if(elapsed>2.766){
   if(--remaining===0){elapsed=-1;discard(root);g.toGo=null}
   else rest()
   return
  }
  eye.set(-.074,1.147,.228).applyQuaternion(g.car.root.quaternion).add(g.car.root.position)
  target.set(.011-.036*lift,.667+lift*.237,.022).applyQuaternion(g.car.root.quaternion).add(g.car.root.position)
  cam.position.copy(eye);cam.lookAt(target)
  cam.fov=max(51,52/cam.aspect);cam.near=.029;cam.updateProjectionMatrix()
 }
 g.toGo={root,stock:stock.slice(),label,sip,step,get tilting(){return elapsed>=0},get remaining(){return remaining}}
}
