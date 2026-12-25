import * as T from 'three'
import {serving,basket,moveable,sleeve,straw,discard} from './food.js'
import {bowtie} from './redSign.js'
import {ink,rect} from '../panels.js'

const {abs,sin,cos,PI,sqrt,hypot,max,min}=Math
export const mains=[
 ['The Big Tasty','Cheese, lettuce, tomato, onion, pickles & Tasty sauce','big'],
 ['Bacon Cheeseburger','Crispy bacon, cheese, lettuce & tomato','bacon'],
 ['Rise ’n Shine','Fried egg, bacon, cheese & spicy ketchup','rise'],
 ['Double Cheeseburger','Two patties, cheese, lettuce & tomato','double']
]
export const shakes=[
 ['Vanilla',0xffebc6],['Chocolate',0x90583e],['Strawberry',0xf19999],['Coffee',0xc39163],
 ['Green Monster',0x8fce9b],['Raspberry',0xd97790],['Mocha',0x835137],['Neapolitan',0xee9284],['Black & White',0x986148]
]
export const sides=['Fries','Onion rings','Tater tots']
const bites=[[-35,65,42],[37,63,44],[3,36,46]]
function biteMark(a,level){
 let limit=999
 for(let i=0;i<level;i++){
  const [x,z,r]=bites[i]
  const ds=x*sin(a)+z*cos(a),dist=x*cos(a)-z*sin(a)
  if(ds<=0||abs(dist)>r)continue
  limit=min(limit,max(2,ds-sqrt(r*r-dist*dist)))
 }
 return limit
}
function inside(x,z,level){
 return hypot(x,z)<=biteMark(Math.atan2(x,z),level)
}
function bacon(m,y,bites){
 for(let k=0;k<3;k++){
  const a=.292*k-.347,X=(k-1)*27
  function p(t,lateral){
   const x=X+lateral+3.4*sin(t*.074+k),r=t+(k-1)*8
   return [r*cos(a)+x*sin(a),y+2*k+3.46*sin(t*.176+k)+sin(lateral*.43+k),x*cos(a)-r*sin(a)]
  }
  for(let j=-19;j<19;j++){
   const t=j*3.42
   for(const [k,l,c] of [[-10,-8,0x8e3c1c],[-8,1,0xb44321],[1,4,0xf1a26b],[4,10,0x873517]]){
    const q=p(t+1.5,(k+l)*.5)
    if(!inside(q[0],q[2],bites))continue
    m.B.poly([p(t,k),p(t+3.42,k),p(t+3.42,l),p(t,l)],c,0,null,.762+.391*m.rand())
   }
  }
 }
}
// Profile each component separately. Every bite cuts back the same region
// across all layers so the newly visible crumb, patty and filling line up.
export function burger(which=0,level=0){
 const m=serving(mains[which][0],3941+which)
 const {B,oval,rand}=m
 function layer(profile,noise=1,square=false,leaf=false){
  const n=96
  const deform=(a,i)=>{
   const [r,y]=profile[i],wave=sin(3*a+.761*y)*.48+sin(13*a+.642*y)*.21+sin(7*a)*.368+sin(32*a)*.19
   let w=r+noise*wave*(r>0?1:0)
   let h=y+.93*noise*(.3*sin(9*a)+.21*sin(15*a)+.43*cos(6*a+.05*y))
   if(square&&w>0){
    const k=1/max(abs(sin(a+y*.001)),abs(cos(a+y*.001)))
    h-=min(23,37*(k-1)**1.134)
    w+=min(19,44*(k-1))
   }
   if(leaf&&w>14){
    w+=7*sin(5*a+y)+3.721*sin(19*a)
    h+=5.7*sin(22*a+3*y)+2*cos(33*a)
   }
   w=min(w,biteMark(a,level))
   return [w*sin(a),h,w*cos(a)]
  }
  for(let j=0;j<n;j++){
   const a=j*2*PI/n,b=(j+1)*2*PI/n
   for(let i=1;i<profile.length;i++){
    const [r,,c,inner]=profile[i],k=biteMark((a+b)*.5,level)
    const cut=inner&&k<min(r,profile[i-1][0])
    const pts=[deform(a,i-1),deform(b,i-1),deform(b,i),deform(a,i)]
    B.poly(pts,cut?inner:c,0,null,.824+rand()*.275)
   }
  }
 }
 layer([[0,1],[49,1,0xc27834],[55,4,0xde8637,0xe6b670],[60,12,0xe8a04c,0xeabb86],
  [59,17,0xffce8c,0xf9d298],[57,20,0xeaa968],[0,20,0xb55f2b]],1.2)
 let y=18
 for(let i=0;i<(which===3?2:1);i++){
  layer([[0,y],[55,y,0x6b3219],[61,y+2,0x5e2413,0x7e4931],[62,y+6,0x652914,0x8c5034],
   [63,y+10,0x502213,0x875437],[59,y+15,0x76361b,0x985c41],[0,y+15,0x6e2d16]],3.74)
  for(let j=0;j<96;j++){
   const a=2*PI*rand(),x=61*sin(a),z=61*cos(a)
   if(inside(x,z,level))oval(x,y+3+rand()*8,z,1.2+rand()*3.3,rand()*2.6+1,1.4+rand()*2.8,[0x4c2012,0x793918,0x612e1a,0x934321][j%4],5,3)
  }
  y+=13
  layer([[0,y],[52,y,0xeb8514],[57,y+.37,0xf09c16,0xefab32],[57,y+3,0xffbb23],[51,y+5.49,0xffbf33],[0,y+5,0xffbd2b]],2.025,true)
  y+=4
 }
 if(which!==2){
  layer([[0,y],[55,y,0xa81a0a],[60,y+3,0xeb3016],[60,y+7,0xe74416],[57,y+9,0xd72311],[0,y+9,0xcf2819]],1.259)
  y+=8
  for(let i=0;i<2;i++){
   layer([[0,y+2],[40,y-1,0x62942f],[62,y,0x619723],[63,y+1.4,0x7ab22f],[53,y+2.7,0xafd33d],[0,y+2,0x659b21]],2.8,false,true)
   y+=3.6
  }
 }
 if(which===0){
  layer([[47,y],[57,y,0xd9d0a0],[58,y+3,0xffefb5],[55,y+3.5,0xfff1c5],[47,y+3,0xeae5cd]],2.89)
  for(let i=0;i<6;i++){
   const x=41*sin(i*PI/3),z=41*cos(i*PI/3)
   if(!inside(x,z+18,level))continue
   oval(x,y+3.6,z,22,3.13,22,0x727d1c,21,5)
   oval(x,y+5,z,19,2.74,19,0xb3b445,18,5)
  }
  y+=6
 }else if(which!==3){
  bacon(m,y+3.12,level)
  y+=6
 }
 if(which===2){
  layer([[0,y],[52,y,0xf6dea4],[64,y+2,0xf2be75],[63,y+5,0xfff1bd],[55,y+6,0xfff8d1],[0,y+8,0xfbf3cf]],4.056)
  if(level<2)oval(7,y+8,7,21,8.14,21,0xfba523,18,6)
  y+=8
 }
 if(which===2||!which){
  layer([[0,y],[58,y,0xc4421c],[57,y+3,which?0xc5280e:0xff925c],[0,y+3,0xf78a44]],2.63);y+=2
 }
 const pale=0xffdd9e
 layer([[0,y-1],[56,y-1,0xd89455],[62,y+4,0xfad191,pale],[62,y+8,0xf4b267,pale],
  [59,y+14,0xe28737,pale],[54,y+19,0xd47724,pale],[45,y+23,0xd87624,pale],[32,y+26,0xdf7c28,pale],
  [18,y+28,0xdb7420,pale],[0,y+28.85,0xe58528,pale]],1.28)
 for(let j=0;j<62;j++){
  const a=2*PI*rand(),r=52*sqrt(rand()),x=r*sin(a),z=r*cos(a)
  if(!inside(x,z,level))continue
  const h=y+28.766-.002981*r*r+rand()*.563
  oval(x,h,z,1.34+rand()*.89,.735,1.204,rand()>.5?0xffdb90:0xffdfa5,6,4)
 }
 return m.finish()
}

export function shake(flavor=4,sips=0){
 const [label,color]=shakes[flavor]
 const m=serving(label+' shake',621+flavor),{wrap,oval,rand}=m
 wrap(0,0,[[0,.29],[29,.29,0xac9985],[30,4,0xffedda],[31,12,0xf2eddb],
  [44,138,0xfff9eb],[46,141,0xeae2da],[46,144,0xfffbf0],[42,145,0xfffdf2],[40,134,0xd5cbbc],
  [35.9,76,0xd2bdad],[27.8,21,0xae9181],[1,21,0xc69e83]],46)
 sleeve(m,0,56,0,35.963,39.862,32,(c,w,h)=>bowtie(c,w,h))
 const height=140-[0,22,61,104][sips]
 const levels=flavor===7?[0xe88c78,0xfdebb5,0x8e512e]:flavor===8?[0x99583c,0xffecbf]:[color]
 for(let i=0;i<levels.length;i++){
  const col=levels[i],step=(height-19)/levels.length,y=19+i*step,rx=28.558+.093*y
  wrap(0,0,[[1,y],[rx,y,col],[rx+.093*step,y+step,col],[0,y+step,col]],32)
 }
 if(!sips){
  for(let j=0;j<121;j++){
   const k=j/121,a=k*PI*7.42,r=29*(1-k),y=height+4+38*k
   oval(r*sin(a),y,r*cos(a),11.67-k*6,10.66-k*5,11.71-k*6,0xfff2d4,7,4)
  }
  for(let j=0;j<74;j++){
   const a=2*PI*rand(),r=40*sqrt(rand()),x=r*sin(a),z=r*cos(a),h=height+48-1.09*r
   if(flavor===4){
    m.f.lathe(x,z,[[0,h-1],[2.5,h],[2.1,h+1],[.2,h+4.7]],0x472114,7)
   }else if(flavor===1||flavor===6||flavor===8)oval(x,h,z,3.266,2.3,3.33,0x683315,6,3)
   else if(flavor===2||flavor===5)oval(x,h,z,2.68,2.057,2.41,0xb52424,6,4)
  }
 }
 straw(m,[0,36,-7],[45,241,-13],3.66)
 return m.finish()
}
export function fries(which=0,bites=0){
 const m=serving(sides[which],781),{rand,f,box,B,oval}=m
 box(81,89,12,.5,7,0xb18c68)
 const w=which===1?53:49
 for(const s of [-1,1]){
  B.poly([[-39,5,42*s],[39,5,42*s],[w,41,w*s],[-w,41,w*s]],0xffedd1)
  B.poly([[39*s,5,-42],[39*s,5,42],[w*s,41,w],[w*s,41,-w]],0xecdfc3)
  B.poly([[-w+1,33,(w-2)*s],[w-1,33,(w-2)*s],[w-2,36,(w-1)*s],[-w+2,36,(w-1)*s]],0xd63732)
  B.poly([[(w-2)*s,33,-w+1],[(w-2)*s,33,w-1],[(w-1)*s,36,w-2],[(w-1)*s,36,-w+2]],0xd63732)
 }
 if(which===1){
  for(let j=0;j<7-3*bites;j++){
   const rad=21+10*rand(),cx=(rand()-.5)*41,cz=(rand()-.5)*44,s=(rand()-.5)*.997
   const at=a=>[cx+rad*cos(a),16+j*10+rad*sin(a)*sin(s),cz+rad*sin(a)*cos(s)]
   for(let i=0;i<23;i++)f.beam(at(2*PI*i/23),at(2*PI*(i+1)/23),7.331+2.168*rand(),rand()>.42?0xd47d20:0xb95f1a,7)
  }
 }else if(which===2){
  for(let j=0;j<24-bites*9;j++){
   const x=(j%4-1.5)*21+rand()*4,y=14+Math.floor(j/8)*21,z=(Math.floor(j/4)%2-.5)*38
   const col=rand()>.4?0xd68527:0xc57218
   f.beam([x,y,z-11],[x+4.21,y+2,z+11],11.126,col,9)
   oval(x,y,z-11,10.34,10.34,5,col,8,5)
   oval(x+4,y+2,z+11,10.34,10.34,5,col,8,5)
  }
 }else{
  for(let j=0;j<39-17*bites;j++){
   const x=(j%7-3)*11.3,z=(Math.floor(j/7)-2.45)*12.7
   const dx=rand()*25-12.5+x*.229,dz=rand()*22-11+z*.244,h=50+rand()*51
   const col=[0xffc243,0xe89a2d,0xefad38,0xf5a437,0xffce5a][j%5]
   f.beam([x,9,z],[x+dx,h,z+dz],6.062,col,5)
   f.beam([x+dx,h,z+dz],[x+dx*.988,h+.94,z+dz*.996],5.949,0xe0a133,6)
   oval(x+dx,h+1.3,z+dz,4.98,1.233,5.019,0xf8b53e,7,4)
  }
 }
 return m.finish()
}
export function orderTray(which,drink,side){
 const group=new T.Group()
 group.name='Burger, side and shake'
 const base=basket()
 group.add(base)
 const items=[],types=[burger,fries,shake],portion=[4,3,3],eaten=[0,0,0]
 const layout=[[-.109,.0164,.023,.016],[.017,.0164,.023,-.139],[.129,.0163,-.049,-.193]]
 function serve(i){
  if(items[i])discard(items[i])
  const n=eaten[i],choice=[which,side,drink][i]
  items[i]=i!==2&&n===portion[i]?null:moveable(group,types[i](choice,n),...layout[i])
 }
 for(let i=0;i<3;i++)serve(i)
 const left=i=>portion[i]-eaten[i]
 function bite(i){
  if(!left(i))return false
  eaten[i]++;serve(i)
  return true
 }
 return {group,items,layout,left,bite,get done(){return !left(0)&&!left(1)&&!left(2)}}
}
