import {granite,brass,lit,ashlar} from './finish.js'
import {random} from '../../roads.js'

const {PI,cos,sin,max,round}=Math
const stone=[0xbab8b3,0xc7c4bf,0xb9b7b4,0xc3bfb7,0xc8c6c0,0xbfbeb9,0xd1cdc5,0xbcbab6]
const top=63.525,course=top/78
const w=y=>y<=top?4.572-2.286*y/top:max(0,2.286*(1-(y-top)/3.96))
const shadow=0x5d5c58,iron=0x262829

// 78 courses, six more in the pyramidion. Each ring has four battered
// faces. Staggered ashlar and recessed windows survive a close zoom.
export function monument(B,D){
 const r=random(17750617)
 const plinth=B.frame(0,0)
 plinth.block(0,-1.127,0,9.27,1.19,9.27,0x928f86,granite)
 for(let k=0;k<4;k++){
  const a=k*PI/2
  const f=B.frame(0,0,cos(a),-sin(a)),d=D.frame(0,0,cos(a),-sin(a))
  function courseFace(u,v,x0,x1,col){
   const p=(x,y)=>f.p(x*w(y),y,w(y))
   if(w(v)<.001)B.poly([p(x0,u),p(x1,u),p(0,v)],col,granite)
   else B.poly([p(x0,u),p(x1,u),p(x1,v),p(x0,v)],col,ashlar,null,[.94,.94,1,1])
  }
  for(let i=0;i<84;i++){
   const cap=i>=78
   const y=cap?top+(i-78)*.66:course*i,h=cap?.66:course
   const n=cap?1:max(1,round(w(y)*.817+r()*.79))
   const opening=i===74||i===75
   function section(x0,x1,count){
    let left=x0
    for(let j=0;j<count;j++){
     const right=j===count-1?x1:x0+(x1-x0)*(j+.83+.34*r())/count
     courseFace(y,y+h,left,right,stone[Math.floor(r()*stone.length)])
     left=right
    }
   }
   if(opening){section(-1,-.278,1);section(.278,1,1)}
   else section(-1,1,n)
  }
  const low=74*course,high=76*course
  for(const dir of [-1,1]){
   const p=(y,dz)=>f.p(.278*w(y)*dir,y,w(y)-dz)
   B.poly([p(low,0),p(low,.562),p(high,.562),p(high,0)],0x86847d,granite)
  }
  for(const y of [low,high]){
   const p=(dir,dz)=>f.p(.278*w(y)*dir,y,w(y)-dz)
   B.poly([p(-1,0),p(1,0),p(1,.562),p(-1,.562)],0x9a9891,granite)
  }
  f.block(0,low-.06,1.774,1.38,1.81,.111,iron)
  f.block(0,low-.036,w(low)+.02,1.43,.099,.157,0x807c75,granite)
  for(const side of [-1,1])d.panel(side*.304,low+.073,1.837,.551,1.394,0x384049)
  for(let i=0;i<7;i++)d.block(0,low+.1+i*.214,1.862,1.212,.018,.025,iron)
  if(k===2){
   for(let j=0;j<7;j++){
    const y=(9+9.2*j)*course
    d.panel(0,y,w(y)+.018,.328,.431,iron)
    for(let i=0;i<5;i++)d.panel(0,y+.068+i*.064,w(y)+.022,.295,.014,shadow)
   }
   d.block(0,-.071,4.581,2.153,3.057,.14,0xaaa7a1,granite)
   d.block(0,-.057,4.649,1.592,2.781,.083,0x263b37)
   for(const sign of [-1,1])for(let j=0;j<3;j++){
    d.block(sign*.384,.084+j*.874,4.694,.657,.747,.053,0x344844)
   }
   d.block(0,2.96,4.534,2.513,.309,.493,0xc4c1ba,granite)
  }
  // Small amber floods set just inside the flagstones. No new obstacle
  // outside the original park collision envelope.
  for(const sign of [-1,1]){
   d.block(sign*3.501,.091,4.583,.297,.358,.167,iron)
   d.block(sign*3.501,.413,4.581,.288,.034,.148,0xffeac7,lit)
   d.panel(sign*3.501,.208,4.672,.137,.063,0xa19269,brass)
  }
 }
}
