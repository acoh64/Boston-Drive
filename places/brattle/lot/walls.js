import * as T from 'three'
import {batch,dice} from '../../../architectural.js'
import {rect,ink} from '../../../panels.js'
import {back,left,right} from './layout.js'
import {sheet,lit} from './paint.js'

const iron=0x323034,shadow=0x342923,pipe=0x60524a,drip=0x5b5148
const {PI,sin,cos,hypot,floor}=Math

// Weathered common brick. A wall patch, water marks and blocked-up
// openings break the running bond above the cart canopies.
function brick(c,w,h){
 const r=dice(7431),W=w/11,H=h/28
 rect(c,0,0,w,h,'#c09b81')
 for(let i=0;i<28;i++)for(let j=-1;j<11;j++){
  const x=W*(j+(i%2)*.5),y=i*H
  const a=floor(147+r()*49)
  const g=c.createLinearGradient(x,y,x,y+H)
  const b=floor(a*.54+10*r()),k=floor(a*.42+13*r())
  g.addColorStop(0,'rgb('+(a-42)+','+(b-30)+','+(k-22)+')')
  g.addColorStop(.142,'rgb('+a+','+b+','+k+')')
  g.addColorStop(.89,'rgb('+(a+6)+','+(b+4)+','+(k+4)+')')
  g.addColorStop(1,'#895646')
  rect(c,x+1,y+.6,W-2.4,H-1.83,g,1+r()*2)
  rect(c,x+1,y+.6,1,H-2,'#543f37a1')
  rect(c,x+2,y+H-2,W-5,1,'#f9dbab81')
  for(let e=0;e<23;e++)
   rect(c,x+r()*(W-6),y+r()*(H-2),r()*18,r()*3,e%3?'#e9d9c41d':'#2011052c')
 }
}

function panel(B,x,z,u,v,width,height,color){
 const f=B.frame(x,z,u,v)
 B.poly([f.p(0,-.4,0),f.p(width,-.4,0),f.p(width,height,0),f.p(0,height,0)],
  color,0,[0,0,width/2.452,0,width/2.452,height/2.452,0,height/2.452],[.65,.65,1,1])
 return f
}

function window(f,g,x,y,w=1.29,h=2.05,closed=false){
 f.block(x,y-.035,.012,w+.124,h+.099,.067,0x4c372d)
 f.block(x,y-.051,.086,w+.153,.096,.216,0xad9c85)
 f.block(x,y+h,.073,w+.163,.117,.179,0x80624f)
 if(closed){
  f.block(x,y,.055,w,h,.067,0x695243)
  for(let i=0;i<14;i++)f.block(x,y+.023+i*h/14,.104,w-.025,.063,.06,0x56443c)
 }else{
  g.panel(x,y,.077,w,h,0xbcc7cb,8)
  for(const k of [-.5,0,.5])f.block(x+k*w,y,.106,.058,h,.091,iron)
  f.block(x,y+h*.5,.121,w+.044,.092,.077,iron)
  for(const k of [.25,.75])f.block(x,y+h*k,.104,w,.024,.039,0x655f56)
 }
}

function neighbour(B,trim,glass){
 const dx=right(1)-right(0),len=hypot(1,dx),u=-dx/len,v=1/len
 const x=right(back),z=-back,total=back*len
 panel(B,x,z,u,v,total,22,0xc1e8ed)
 const f=trim.frame(x,z,u,v),g=glass.frame(x,z,u,v)
 // Return around the street corner; the adjoining front laps the far edge.
 panel(B,right(0),0,1,0,.835,22,0xc1e8ed)
 const nose=trim.frame(right(0),0)
 for(const y of [.14,4.31,21.72]){
  f.block(total*.5,y,.025,total,.115,.184,0x857365)
  nose.block(.398,y,.004,.823,.115,.184,0x907968)
 }
 for(const d of [4.35,10.702,15.343])for(let j=0;j<4;j++){
  if(j===0&&d<5)continue
  const y=7.744+j*3.444
  window(f,g,total-len*d,y,1.184,2.184,j===0&&d>15)
 }
 // One limestone-framed blind patch facing the street end.
 const random=dice(14322)
 for(const a of [4.668,16.301]){
  f.block(a,3.34,.038,1.09,1.804,.117,0x76503e)
  f.block(a,3.194,.072,1.294,.154,.218,0x947b68)
  f.block(a,5.101,.043,1.291,.176,.187,0x796451)
  for(let j=0;j<21;j++){
   const dx=(j%2)*.093
   for(let i=0;i<5;i++)f.block(a-.46+i*.199+dx,3.339+j*.083,.069,.191,.078,.064,
    [0x734331,0x824f3e,0x815140,0x8b5a49,0x6d4238][floor(random()*5)])
  }
 }
 for(const a of [1.21,8.076,16.929,total-.41]){
  f.beam([a,.26,.116],[a,21.732,.116],.051,drip,8)
  for(let i=0;i<13;i++)f.block(a,1.092+i*1.586,.083,.126,.063,.179,0x4d4039)
 }
 f.beam([0,6.487,.161],[total-.135,6.487,.161],.027,pipe,6)
 f.beam([0,6.612,.153],[total-.135,6.612,.153],.014,pipe,5)
 return f
}
function gate(B,trim,art){
 const L=left(back),W=right(back)-L,x=L+W*.5
 panel(B,L,-back,1,0,W,6.63,0xded3ca)
 const f=trim.frame(x,-back)
 f.block(0,6.49,.09,W+.156,.216,.42,0x857a6d)
 f.block(0,6.697,.085,W+.164,.045,.444,0xc2b7a7)
 f.block(0,3.196,.046,W,.083,.112,0x9c8a76)
 for(const s of [-1,1]){
  const a=2.213*s
  f.block(a,.043,.181,2.674,1.473,.303,0x624940)
  f.block(a,.179,.215,2.662,1.458,.278,0x483631)
  for(let k=0;k<26;k++)f.block(a-1.27+k*.101,0,.385,.096,1.694,.106,0x624634)
  f.block(a,1.67,.201,2.733,.103,.525,0x958777)
  f.block(a,.273,.438,2.694,.081,.026,shadow)
  f.block(a,1.423,.438,2.694,.081,.026,shadow)
  f.beam([s*2.93,1.73,.113],[s*2.93,6.472,.113],.058,drip,8)
 }
 f.block(0,.01,.147,1.885,2.416,.253,shadow)
 f.block(0,.029,.281,1.749,2.291,.047,0x393735)
 f.block(0,2.391,.413,2.042,.156,.84,0xa89e8d)
 for(let k=-5;k<=5;k++)f.block(k*.149,.145,.311,.141,2.156,.05,0x405052)
 for(const y of [.199,1.808])f.block(0,y,.34,1.76,.075,.042,0x252e2c)
 for(const x of [-.824,0,.824])f.block(x,.145,.342,.089,2.177,.042,0x293335)
 for(const x of [-.113,.113])f.block(x,.945,.372,.037,.243,.081,0x9a8865)
 f.block(0,.014,.487,1.813,.115,.581,0x837b70)
 const service=art.plate('Rear door',226,81,(c,w,h)=>{
  rect(c,0,0,w,h,'#352d27');rect(c,4,4,w-8,h-8,'#e7d9ba')
  ink(c,'STAFF ONLY',w*.5,h*.5,32,w-22,'#4d3428','bold 36px Georgia')
 })
 service(f,-.41,1.254,.352,.542,.194)
 f.beam([0,3.471,.02],[0,3.471,.469],.033,iron,7)
 f.beam([0,3.471,.469],[0,3.284,.469],.033,iron,7)
 f.lathe(0,.469,[[.181,3.183],[.17,3.241],[.043,3.341],[0,3.361]],iron,11)
 f.lathe(0,.469,[[.08,3.163],[.161,3.191],[.065,3.219]],0xffdc9b,10,16)
}

function escape(B,trim,glass){
 const x=9.869,z=-24.34
 panel(B,x-5.1,z,1,0,10.2,24.3,0xcdc0b3)
 const f=trim.frame(x,z),g=glass.frame(x,z)
 const rise=3.683
 for(let j=0;j<5;j++){
  const y=6.221+j*rise,s=j%2?1:-1
  for(const a of [-3.684,-1.584,.62,3.346])window(f,g,a,y+.476,1.27,2.087)
  f.block(s*2.107,y,.756,1.976,.136,1.465,iron)
  f.block(s*2.107,y-.11,1.463,2.073,.147,.082,0x29292b)
  for(let k=0;k<11;k++)f.block(s*(1.213+k*.18),y+.1,1.47,.033,.959,.038,iron)
  f.block(s*2.097,y+1.041,1.46,1.979,.063,.062,iron)
  f.block(s*3.058,y+1.039,.753,.067,.063,1.452,iron)
  for(let j=0;j<6;j++)f.block(s*3.058,y+.1,.091+j*.241,.034,.96,.035,iron)
  for(const a of [1.271,2.838])f.beam([s*a,y-.944,.097],[s*a,y,1.391],.044,iron,5)
  if(j===4)break
  const from=1.233,to=-1.233
  const a=t=>(from+(to-from)*t)*s
  for(let k=0;k<18;k++){
   const t=k/18
   f.block(a(t),y+t*rise,.852,.254,.043,1.089,iron)
   f.block(a(t),y+t*rise,1.37,.027,.98,.031,iron)
  }
  for(const v of [.373,1.373]){
   f.beam([a(0),y,v],[a(1),y+rise,v],.073,iron,5)
   f.beam([a(0),y+.98,v],[a(1),y+rise+.98,v],.036,iron,5)
  }
 }
}
function lamp(f,a){
 f.beam([a,3.014,.031],[a,3.014,.521],.016,pipe,5)
 f.beam([a,3.014,.521],[a,2.891,.566],.013,pipe,6)
 f.block(a,2.787,.576,.642,.12,.137,iron)
 f.block(a,2.741,.576,.599,.055,.117,0xffdb98,16)
 f.block(a,2.743,.622,.592,.023,.022,0xffe2a8,16)
 f.beam([a,2.364,.039],[a,3.012,.039],.009,iron,5)
}
export function partyWalls(group,trim,glass,art){
 const M=lit(sheet(576,576,brick,true),'brick')
 const B=batch(T,M),r=neighbour(B,trim,glass)
 gate(B,trim,art)
 escape(B,trim,glass)
 const slope=left(1)-left(0),len=hypot(slope,1)
 const leftWall=trim.frame(left(0),0,slope/len,-1/len)
 for(let i=0;i<3;i++){
  const d=i*6+3.4
  lamp(leftWall,d*len)
  lamp(r,(back-d)*hypot(1,.038))
 }
 const mesh=B.mesh('Brattle · party walls, patchwork masonry and rear fire escape')
 group.add(mesh)
}
