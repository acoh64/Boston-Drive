import {tables,banquet,tableTop as H} from './plan.js'
import {ink,rect} from '../../panels.js'

const {sin,cos,PI}=Math
const brown=0x743222,black=0x292325,frame=0x312622,grain=0xa36138
const blue=0x21427a,ivory=0xfffbec,silver=0xcec9bf

// Oak backs are dished and pierced. The three slots actually go through
// the panel, including the little square in the center.
function chair(K,x,d,yaw){
 const f=K.B.frame(x,-d,cos(yaw),-sin(yaw))
 const p=f.p
 for(const j of [-1,1]){
  for(const k of [-1,1]){
   f.beam([.193*j,.017,.179*k],[.176*j,.424,.167*k],.013,black,6)
   f.block(.193*j,.009,.179*k,.034,.027,.034,black)
  }
  f.beam([.186*j,.209,-.165],[.186*j,.209,.165],.011,frame)
  f.beam([.18*j,.347,.17],[.194*j,.918,.239],.016,black)
 }
 for(const h of [.167,.26])f.beam([-.184,h,.17],[.184,h,.17],.012,black)
 f.block(0,.382,0,.391,.053,.37,black,11)
 f.block(0,.433,-.012,.407,.036,.403,0x402c25,11)
 const pt=(a,y,i=0)=>p(a,y,.217+.105*(y-.44)-a*a*1.104+i)
 // Make a gridded panel. The opposing crescents leave a coin motif.
 const X=[-.189,-.137,-.092,-.062,-.032,.032,.062,.092,.137,.189]
 const H=[.524,.593,.621,.649,.704,.757,.791,.81,.881]
 for(let i=0;i<X.length-1;i++){
  const a=X[i],b=X[i+1]
  for(let k=0;k<H.length-1;k++){
   if(k===3&&(i===4||i===1||i===7)||k===1&&i>=2&&i<=6||k===6&&i>0&&i<8)continue
   const y=H[k],Y=H[k+1],top=t=>Y-(k===7?.953*t*t:0)
   K.B.poly([pt(a,y),pt(b,y),pt(b,top(b)),pt(a,top(a))],brown,1,null,.967+sin(i)*.077)
   if(k===7||k===0||k===5)K.B.poly([pt(a,top(a)),pt(b,top(b)),pt(b,top(b),.017),pt(a,top(a),.017)],0x873b2a,1)
  }
 }
 K.shadow(x,d,.378,.381,.41,.199)
}
export function china(f,x,y,z,r=.104,tall=false,n=26){
 const k=r/.1
 const rings=tall?[[.054,0],[.055,.008],[.079,.017],[.089,.037],[.093,.071],[.093,.074,blue],
  [.088,.074],[.085,.044],[.061,.014],[.031,.011],[0,.011]]:
  [[.059,0],[.059,.003],[.072,.005],[.086,.009],[.1,.016],[.1,.018,blue],[.097,.019],[.082,.015],[.065,.008],[0,.008]]
 f.lathe(x,z,rings.map(([rad,h,c])=>[rad*k,h*k+y,c]),ivory,n,16)
}
export function flowered(f,x,y,z,r=.063){
 china(f,x,y,z,r,true,37)
 for(let i=0;i<11;i++){
  const t=PI*2*i/11
  for(let j=0;j<6;j++){
   const q=PI*j/3,a=t+.103*cos(q),h=y+r*(.49+.114*sin(q)),d=(.924+.012*sin(q))*r
   f.beam([x+d*sin(a),h,z+d*cos(a)],
    [x+r*.916*sin(t),y+r*.49,z+r*.916*cos(t)],r*.043,j%2?0x295c9a:blue,5)
  }
 }
}
function chopsticks(f,a,y,z){
 f.block(a,y,z,.063,.0016,.229,ivory,10)
 for(let n=0;n<2;n++){
  const x=a+.015*n-.007
  f.beam([x,y+.005,z+.097],[x,y+.006,z-.11],.0036,0xc5915d,7)
 }
 f.block(a,y+.01,z+.042,.027,.002,.026,0xb54326)
}
export function pitcher(f,g,x,y,z){
 const glass=0xa2c8dd
 g.lathe(x,z,[[0,y],[.062,y],[.068,y+.187],[.055,y+.215],[.059,y+.245],
  [.064,y+.249],[.064,y+.253],[.056,y+.252],[.052,y+.214],[.064,y+.17],[.057,y+.006],[0,y+.006]],glass,26)
 g.lathe(x,z,[[.057,y+.005],[.064,y+.169],[0,y+.169]],0x89acb9,24)
 for(let j=0;j<25;j++){
  const a=j*2*PI/25,u=sin(a),v=cos(a)
  g.beam([x+.062*u,y+.012,z+.062*v],[x+.067*u,y+.164,z+.067*v],.0027,glass,4)
 }
 for(const h of [.013,.244])f.lathe(x,z,[[.063,y+h],[.063,y+h+.003]],0xd8e6e4,24,16)
 const path=[[-.056,.218],[-.092,.218],[-.105,.198],[-.115,.112],[-.108,.072],[-.063,.064]]
 for(let j=1;j<path.length;j++)g.beam([x+path[j-1][0],y+path[j-1][1],z],[x+path[j][0],y+path[j][1],z],.011,glass,7)
}
export function tumbler(f,g,x,y,z){
 g.lathe(x,z,[[.033,y],[.039,y+.121],[.036,y+.121],[.031,y+.008],[0,y+.008]],0x96a4af,19)
 g.lathe(x,z,[[.032,y+.008],[.036,y+.081],[0,y+.081]],0x9cb6c4,21)
 for(const h of [.004,.121])f.lathe(x,z,[[h<.1?.033:.039,y+h],[h<.1?.033:.039,y+h+.002]],0xdfe4e1,21,16)
}
function setting(K,id,x,z,w){
 const {f,g}=K
 const side=x<0?-1:1
 const at=x+side*(w/2-.176)
 f.block(at,H,z,.211,.029,.302,0x391d14,1)
 f.lathe(at,z-.073,[[.048,H+.025],[.047,H+.115],[.021,H+.137],[.021,H+.188],[0,H+.188,0xc43720]],0x3c1b16,14,16)
 f.lathe(at,z-.073,[[.029,H+.144],[.029,H+.169],[0,H+.17]],0xd2391a,14,16)
 f.lathe(at,z-.073,[[.048,H+.051],[.048,H+.093]],ivory,16)
 f.beam([at,H+.152,z-.054],[at,H+.169,z-.024],.009,black)
 f.lathe(at,z+.065,[[.046,H+.024],[.047,H+.094],[0,H+.094,0xc93819]],0x9f3013,14,16)
 f.lathe(at,z+.065,[[.048,H+.086],[.049,H+.104],[0,H+.108]],silver,14,3)
 f.beam([at,H+.091,z+.063],[at+.048,H+.126,z+.109],.003,silver)
 const X=at-.169*side
 f.block(X,H,z-.061,.048,.079,.066,0xccbc91,17)
 for(let i=0;i<11;i++)f.beam([X,H+.011,z-.056],[X+.021*sin(i*2.1),H+.103+.011*sin(i),z-.054+.029*cos(i*4.3)],.0025,0xd9b376)
 f.block(at,H,z+.193,.127,.102,.034,0x432017,1)
 K.art.plate('Table '+id,90,60,c=>{
  rect(c,0,0,90,60,'#e5b85f');ink(c,id+'',45,35,47,77,'#50221a','bold 52px Georgia')
 })(f,at,H+.012,z+.211,.111,.077)
 if(id!==1)pitcher(f,g,at-.072*side,H,z-.273)
}
function places(K,id,x,z,w){
 const f=K.f
 setting(K,id,x,z,w)
 if(id!==4&&id!==1&&id%3!==0)return
 if(id===4){
  china(f,2.243,H,z+.223,.096)
  chopsticks(f,2.383,H,z+.216)
  flowered(f,2.186,H,z-.054,.072)
  return
 }
 for(const side of [-1,1]){
  const a=x-side*(w/2-.443)
  china(f,a,H,z+.222*side,.109,false,14)
  chopsticks(f,a+side*.153,H,z+.222*side)
  tumbler(f,K.g,a-.154*side,H,z+.16*side)
 }
}
export function furniture(K){
 const {f,shadow}=K
 for(const [id,x,d,w]of tables){
  const z=-d,n=w>1?2:1
  f.block(x,H-.058,z,w,.055,.814,0x67432f,1)
  f.block(x,H-.045,z,w+.009,.045,.823,grain,1)
  f.block(x,H-.041,z,w+.013,.006,.827,0x63341e,1)
  for(let j=0;j<n;j++){
   const a=x+(j-.5*(n-1))*w*.473
   f.lathe(a,z,[[.278,.007],[.272,.027],[.173,.042],[.069,.047],[.057,.096],[.057,.691],[.173,.712]],black,14)
   for(const s of [-1,1]){
    const D=d+.592*s+.043*cos(j*36+id*3+s)
    chair(K,a+.036*sin(id*2+j+s),D,s<0?.037*cos(id+s+j):PI+.047*sin(id))
   }
  }
  places(K,id,x,z,w)
  shadow(x,d,w-.055,.774,.387,.357)
 }
 const [x,d]=banquet,z=-d
 f.lathe(x,z,[[.414,.01],[.395,.057],[.207,.081],[.176,.628],[.265,H-.061],[.792,H-.06],[.796,H-.053],[.791,H],[0,H]],grain,72,1)
 f.lathe(x,z,[[.209,H],[.209,H+.021],[.116,H+.032],[.288,H+.046]],silver,31,3)
 for(let j=0;j<7;j++){
  const a=j*2*PI/7+1.563,u=sin(a),v=cos(a)
  chair(K,x+.967*u,d-.967*v,a)
  const F=K.B.frame(x+.628*u,z+.628*v,v,-u)
  china(F,0,H,0,.103,false,13)
  chopsticks(F,.156,H,0)
  tumbler(F,K.G.frame(x+.628*u,z+.628*v,v,-u),-.168,H,-.045)
 }
 shadow(x,d,1.231,1.347,.553,.324)
}
