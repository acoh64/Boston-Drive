import * as T from 'three'
import {batch} from '../architectural.js'
import {turn,oval,sweep,label,hip,brass,ivory,iron,pavement} from './masonry.js'
import {carousel,circle} from './plan.js'

const {sin,cos,PI}=Math
const navy=0x1a4976,red=0x993725,gold=0xecbd56,teal=0x225658,warm=0xffe297

// The horses face tangent to the revolving deck. Their knees and
// hooves are in different phases on the two rows.
function horse(B,f,i){
 const coat=[0xf5dfb8,0x9a4e31,0x40362f,0xece3ce,0x945734,0xe6b877][i%6]
 const mane=i%6===2?0xc9b178:0x503025
 const silk=[red,teal,navy,0x9e523f,0x583658][i%5]
 oval(B,f,-.023,1.091,0,.451,.201,.164,coat,7,4)
 sweep(B,f,[[.135,1.047,0,.184,.153],[.298,1.223,0,.173,.113],[.32,1.435,0,.118,.082],[.397,1.529,0,.108,.081],[.541,1.401,0,.058,.064],[.584,1.362,0,.021,.035]],coat,7)
 sweep(B,f,[[.421,1.574,0,.061],[.307,1.542,0,.072],[.201,1.42,0,.068],[.139,1.213,0,.065]],mane,5)
 sweep(B,f,[[-.34,1.237,0,.063],[-.502,1.139,0,.078],[-.598,.931,0,.059],[-.713,.877,0,.018]],mane,5)
 oval(B,f,-.068,1.236,0,.217,.092,.198,silk,6,3)
 for(const s of [-1,1]){
  f.beam([.337,1.531,.04*s],[.32,1.667,.06*s],.028,coat,4)
  f.block(.413,1.504,.085*s,.028,.033,.02,iron)
  f.beam([.509,1.418,.072*s],[.191,1.393,.147*s],.013,red,4)
  f.beam([.191,1.393,.147*s],[.037,1.203,.148*s],.013,red,4)
  f.panel(-.083,1.033,.178*s,.268,.199,silk)
  f.block(-.08,1.027,.187*s,.289,.023,.023,gold)
  const front=s===1
  for(const a of [-1,1]){
   const foot=[.394*a+(front?.165:-.179),.691+s*a*.118,.082*s]
   const knee=[.31*a+.113,.855+.08*s*a,.101*s]
   f.beam([a*.254,1.022,.085*s],knee,.062,coat,5)
   f.beam(knee,foot,.038,coat,5)
   f.block(foot[0],foot[1]-.058,foot[2],.1,.088,.087,0x43362c)
  }
 }
}

function mounts({mat,group,animate},x,y,z){
 const spinner=new T.Group()
 spinner.position.set(x,y,z)
 spinner.name='Frog Pond · carousel horses'
 group.add(spinner)
 const rows=[]
 for(const [line,n,r] of [[0,12,3.251],[1,9,2.121]]){
  const B=batch(T,mat),o=B.frame(0,0)
  for(let j=0;j<n;j++){
   const a=(j+.158*line)*PI*2/n,u=cos(a),v=sin(a)
   const f=turn(B,o,-v*r,u*r,a)
   horse(B,f,j+line+1)
  }
  const mesh=B.mesh('Horses · '+(line?'inside':'outside'))
  spinner.add(mesh);rows.push(mesh)
 }
 const poles=batch(T,mat),f=poles.frame(0,0)
 for(const [n,r,shift] of [[12,3.251,0],[9,2.121,.158]]){
  for(let i=0;i<n;i++){
   const a=(i+shift)*2*PI/n,u=-r*sin(a),v=r*cos(a)
   f.beam([u,.311,v],[u,3.136,v],.023,brass,7)
   f.lathe(u,v,[[.061,.293],[.061,.413],[.026,.496]],gold,6)
  }
 }
 f.lathe(0,0,[[3.937,.183],[3.941,.263,gold],[3.938,.334,red],[.044,.334,0x9b704b]],red,42)
 spinner.add(poles.mesh('Carousel · deck and poles'))
 animate((X,Z,t,season)=>{
  if((x-X)**2+(z-Z)**2>218**2)return
  const a=season===3?0:t
  spinner.rotation.y=a*.36
  const lift=.136*sin(a*2.14)
  rows[0].position.y=.061+lift;rows[1].position.y=.061-lift
 })
}

export function merryGoRound(ctx){
 const {B,S,g,scene,art}=ctx
 const [x,z]=carousel,y=S.Y(x,z),f=S.ground(x,z)
 const pad=circle(x,z,6.393,48)
 pavement(g,pad);S.surface(pad,0xb1a995,5,.018)
 f.lathe(0,0,[[4.195,-.173],[4.19,.131,red],[4.17,.169,brass],[.22,.169]],iron,48)
 f.lathe(0,0,[[1.312,.36],[1.312,.511,gold],[1.213,.587],[1.213,2.817],[1.327,2.963,brass],[1.406,3.173]],red,16)
 f.lathe(0,0,[[.19,3.03],[4.102,3.027],[4.44,3.077,red],[4.518,3.171,gold],[4.521,3.832,navy],[4.611,3.895,gold],[4.65,4.006,ivory]],0xe1c786,48)
 f.lathe(0,0,[[.25,5.466],[.25,5.722],[.152,5.821],[.039,6.352],[0,6.439]],gold,16)
 // Blue and white radial fabric, scalloped valance and gilt oval panels.
 for(let i=0;i<24;i++){
  const pt=(j,r,h)=>[r*cos(PI*j/12),h,r*sin(PI*j/12)]
  const top=(j,r,h)=>f.p(...pt(j,r,h)),tone=i%2?navy:ivory
  for(const [r,h,R,H] of [[4.669,4.016,1.621,4.995],[1.621,4.995,.215,5.632]]){
   B.poly([top(i,r,h),top(i+1,r,h),top(i+1,R,H),top(i,R,H)],tone,0,null,[.74,1,1,.752])
  }
  f.beam(pt(i,4.354,3.061),pt(i,1.129,3.068),.046,red)
  const a=(i+.5)*PI/12
  const q=turn(B,f,4.526*cos(a),4.526*sin(a),a-PI/2)
  q.block(0,3.262,-.072,1.131,.479,.157,red)
  for(let k=0;k<14;k++){
   const P=(j,u,v)=>q.p(u*cos(j*PI/7),3.523+v*sin(j*PI/7),.044)
   B.poly([P(k,.514,.32),P(k+1,.514,.32),P(k+1,.457,.265),P(k,.457,.265)],gold)
   B.poly([q.p(0,3.513,.039),P(k,.457,.265),P(k+1,.457,.265)],i%3?teal:navy)
  }
  for(let j=-2;j<=2;j++){
   q.block(j*.216,3.111,.063,.049,.048,.046,warm,16)
   q.block(j*.231,3.863,.083,.043,.043,.044,warm,16)
  }
  q.block(.532,3.197,.014,.081,.628,.056,brass)
  q.block(0,3.448,.057,.132,.132,.044,ivory,16)
  if(i%2===0){
   const inside=turn(B,f,1.21*cos(a),1.21*sin(a),a-PI/2)
   inside.panel(0,.737,.019,.488,1.951,0xddd6c7,11)
   inside.block(.278,.656,.038,.058,2.151,.049,gold)
  }
 }
 for(let j=0;j<32;j++){
  const a=PI*j/16
  const p=t=>[5.049*cos(t),5.049*sin(t)]
  const [A,D]=p(a),[U,V]=p(a+PI/16)
  if(j===0||j===1||j===31||j===30)continue
  f.block(A,.018,D,.076,1.036,.076,iron)
  for(const h of [.234,.948])f.beam([A,h,D],[U,h,V],.032,iron)
  for(let i=0;i<6;i++)f.block(A+(U-A)*(i+.5)/6,.219,D+(V-D)*(i+.5)/6,.024,.719,.024,iron)
  if(j%4===1)S.light(scene,x+A,z+D,3.124,0xffd77c,.492)
 }
 const ticket=turn(B,f,5.228,-.391,-PI/2)
 ticket.block(0,.028,0,1.696,1.061,1.376,teal,1)
 ticket.block(0,1.089,0,1.663,1.124,1.326,ivory)
 ticket.panel(0,1.153,.672,1.512,1.029,0xd5dccd,11)
 ticket.block(0,1.061,.738,1.801,.091,.313,brass)
 ticket.block(0,2.134,0,1.891,.357,1.513,teal)
 hip(B,ticket,2.131,1.99,2.532,.471,navy,0x173453,.073,.44)
 label(art,'THE FROG POND',327,61)(ticket,0,2.171,.771,1.711,.309)
 mounts(ctx,x,y,z)
}
