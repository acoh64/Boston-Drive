import {F} from './surface.js'
import {notice} from './art.js'
const {sin,cos,PI}=Math
const metal=0xa5a8b6,iron=0x656273,black=0x171926,amber=0xed8e41,
 red=0xfa2365,teal=0x5eece2,pink=0xff9fc8

// The operator looks toward the entrance. Mixer and channel strips are
// laid out left to right from this seat, including the headphone lead.
export function decks(B,art,G){
 const f=B.frame(0,-23.145,-1,0)
 function disk(x,z,r,y,tint){
  for(let j=0;j<36;j++){
   const a=j*PI/18,b=a+PI/18
   B.poly([f.p(x,y,z),f.p(x+r*cos(a),y,z+r*sin(a)),f.p(x+r*cos(b),y,z+r*sin(b))],
    tint,F.disc,[.5,.5,.5+.5*cos(a),.5+.5*sin(a),.5+.5*cos(b),.5+.5*sin(b)])
  }
 }
 f.block(0,1.461,0,.671,.089,.73,black,F.table)
 for(const s of [-1,1]){
  const x=s*.804
  f.block(x,1.465,0,.851,.073,.711,black,F.table)
  f.block(x,1.537,0,.838,.031,.697,iron,F.steel)
  f.lathe(x,-.013,[[.294,1.567],[.294,1.588],[.284,1.595],[0,1.595]],metal,28,F.steel)
  disk(x,-.013,.273,1.599,s<0?red:teal)
  f.lathe(x,-.013,[[.014,1.601],[.012,1.624],[0,1.627]],metal,10,F.steel)
  f.block(x-.347*s,1.572,.212,.103,.03,.127,black)
  for(let k=0;k<3;k++)f.block(x-.347*s,1.604,.173+k*.039,.063,.009,.023,k?amber:teal,F.source)
  f.lathe(x+.333*s,-.199,[[.052,1.571],[.052,1.614],[.018,1.62],[.018,1.673]],metal,11,F.steel)
  f.beam([x+.333*s,1.662,-.199],[x+.228*s,1.631,.085],.011,metal,7)
  f.beam([x+.228*s,1.631,.085],[x+.176*s,1.618,.094],.013,iron,7)
  f.block(x+.169*s,1.604,.094,.043,.018,.016,black)
  f.block(x+.333*s,1.569,.217,.058,.015,.206,black)
  f.block(x+.333*s,1.589,.214,.071,.025,.036,metal,F.steel)
  for(let j=0;j<5;j++)f.block(x-.37*s,1.582,-.292+j*.044,.03,.01,.025,j===2?teal:red,F.pad)
  f.block(s*1.46,1.463,-.137,.264,.406,.282,black,F.table)
  f.panel(s*1.46,1.494,.008,.208,.349,metal,F.grille)
  f.block(s*1.46,1.835,.012,.079,.014,.013,teal,F.source)
 }
 for(let i=0;i<4;i++){
  const a=(i-1.5)*.153
  f.block(a,1.559,-.225,.12,.009,.196,0x392931,F.table)
  for(let j=0;j<3;j++){
   f.lathe(a,-.283+j*.065,[[.026,1.567],[.027,1.599],[.021,1.608],[0,1.608,j===2?metal:iron,F.steel]],black,9)
   f.block(a+.009*(j-1),1.609,-.29+j*.065,.009,.002,.017,0xefefff,F.source)
  }
  for(let j=0;j<4;j++){
   const c=[teal,red,pink,amber][i]
   f.block(a,1.553,-.072+j*.058,.096,.014,.039,c,j===i?F.source:F.pad)
  }
  f.block(a,1.554,.199,.018,.011,.149,iron)
  f.block(a,1.569,.157+i*.023,.085,.029,.029,metal,F.steel)
  f.block(a,1.6,.157+i*.023,.068,.003,.004,black)
 }
 f.block(0,1.555,.308,.231,.011,.022,iron)
 f.block(.057,1.568,.307,.028,.03,.062,metal,F.steel)
 notice(art,'L I V E',101,44,'#ffbdd2','#7e0c2c')(f,0,1.476,.37,.18,.065)
 // Headphones on the right spindle and a coiled lead to the console.
 let prev
 for(let i=0;i<=16;i++){
  const a=PI*i/16,p=[1.451+.133*cos(a),1.795+.179*sin(a),-.094]
  if(prev)f.beam(prev,p,.019,metal,7)
  prev=p
 }
 for(const s of [-1,1])f.beam([1.45+s*.127,1.785,-.093],[1.451+s*.164,1.785,-.093],.071,iron,11)
 for(let j=0;j<29;j++){
  const t=j/28,p=[1.575-.314*t,1.703-.21*sin(t*2.1),-.06+.318*t+.025*sin(41*t)]
  if(j)f.beam(prev,p,.006,black,4)
  prev=p
 }
 G.flare(f.p(0,1.501,.381),0xfd1e57)
}
