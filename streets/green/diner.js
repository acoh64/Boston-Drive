import * as T from 'three'
import {batch} from '../../architectural.js'
import {rect,ink} from '../../panels.js'
import {atTable} from '../../shops/guests.js'
import {glazing,roomFinish} from '../../shops/showcases.js'
import {word} from './fixtures.js'
const {PI,sin,cos}=Math
const red=0x731831,chrome=0xbac1c6,light=0xdedddd,dark=0x363b48,steel=0x727e8a

function clockSign({art,light:lamp},f){
 const dial=art.plate('Time to eat',323,334,(c,w,h)=>{
  const circle=(r,color)=>{c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,PI*2);c.fill()}
  c.translate(w/2,183)
  circle(147,'#394354');circle(142,'#e5dfbd');circle(123,'#537789')
  circle(117,'#f0e8d2')
  c.save()
  for(let i=1;i<=12;i++){
   const a=i*PI/6
   ink(c,String(i),96*sin(a),-96*cos(a),19,27,'#36282c')
  }
  c.rotate(-.902);rect(c,-4,-68,8,80,'#192734')
  c.rotate(2.16);rect(c,-2.5,-89,5,99,'#192734')
  circle(7,'#922a43')
  c.restore()
  const title='TIME TO EAT'
  for(let i=0;i<title.length;i++){
   c.save();c.rotate((i-5)*.226)
   rect(c,-19.4,-177,38.8,51,'#ffefb5')
   ink(c,title[i],0,-151,38,30,'#23232a')
   c.restore()
  }
 })
 dial(f,0,4.091,.051,1.524,1.583)
 for(const s of [-1,1]){
  f.block(.444*s,3.849,-.085,.051,.66,.078,dark)
  const str=s<0?'KELLY’S':'DINER'
  const title=art.plate('Neon '+str,586,118,(c,w,h)=>{
   c.font='900 103px Arial';c.textBaseline='middle';c.textAlign='center';c.lineJoin='round'
   const pitch=w/str.length
   for(let i=0;i<str.length;i++){
    const x=pitch*(i+.5),a=str[i]
    c.strokeStyle='#383440';c.lineWidth=15;c.strokeText(a,x,h/2+2,pitch-.3)
    c.strokeStyle='#f1e1ce';c.lineWidth=8;c.strokeText(a,x,h/2,pitch-.3)
    c.fillStyle='#9d3369';c.fillText(a,x,h/2,pitch-.3)
    c.strokeStyle='#f890b8';c.lineWidth=2.6;c.strokeText(a,x,h/2,pitch-.3)
   }
  })
  const w=s<0?4.771:4.003,a=s*(1.081+w/2)
  title(f,a,4.197,-.039,w,1.021)
  for(const h of [4.233,4.437])f.block(a,h,-.111,w,.034,.067,steel)
  for(const q of [-.414,0,.414]){
   const x=a+q*w
   f.block(x,3.971,-.144,.094,.517,.089,dark)
   f.beam([x,4.215,-.106],[x,3.993,-.773],.032,dark,6)
  }
  lamp(f,a,4.25,.139,.719,0xff92b7,3.788)
 }
}

function counters(B,frame){
 const room=B.frame(...frame)
 room.block(0,1.01,-2.641,16,.072,5.276,0xadb9ae)
 room.panel(0,.91,-5.24,16,2.996,0xb6a68b)
 room.block(0,3.304,-2.348,15.932,.124,5.331,0xbbae9f)
 room.block(0,1.022,-3.297,15.941,.93,.837,0x652b35)
 room.block(0,1.946,-3.286,15.9,.12,.949,0xf0d8b5)
 room.block(0,2.365,-5.044,15.58,.915,.327,steel)
 for(let i=0;i<14;i++){
  const x=(i-6.5)*1.053
  room.lathe(x,-2.441,[[.2,1.036],[.053,1.12],[.054,1.659],[.194,1.689],[.213,1.735,red],[.193,1.796,red],[0,1.817,red]],chrome,10)
  room.block(x,2.418,-4.87,.956,.77,.077,0x3c3534)
  for(let j=0;j<4;j++)room.panel(x-.041,2.5+j*.167,-4.827,.67,.05,0xe1bf8e)
 }
 for(let i=0;i<8;i++){
  const x=(i-3.5)*1.986
  room.block(x,3.254,-1.47,1.685,.062,.217,0xffefce,16)
  if(i===3||i===4)continue
  for(const s of [-1,1]){
   room.block(x+s*.64,1.04,-.86,.461,.441,1.173,red)
   room.block(x+s*.843,1.419,-.86,.119,.913,1.16,red)
   room.block(x+s*.851,2.29,-.861,.135,.045,1.179,chrome)
   if(i%3!==1||s<0)atTable(room,x,-.746,1.032,111+i*2,i+1,s)
  }
  room.block(x,1.698,-.806,.686,.076,1.21,0xe1d7be)
  room.block(x,1.776,-.401,.261,.226,.141,steel)
  room.lathe(x+.203,-.412,[[.044,1.773],[.043,1.902],[.024,1.95],[.009,1.984]],0xa21e19,6)
  room.beam([x,3.305,-.693],[x,2.98,-.693],.016,dark)
  room.lathe(x,-.693,[[.186,2.872],[.173,2.991],[.054,3.038]],0xffdfa0,10,16)
 }
}

export function diner(kit){
 const {shop,art,frame,trim,light:lamp,detail}=kit
 const q=shop('Kelly’s Diner'),f=frame(q),args=[q.x,q.z,q.u,q.v,q.datum]
 const t=trim.frame(...args),w=q.width
 const glass=batch(T,glazing()),window=glass.frame(...args)
 const room=batch(T,roomFinish())
 counters(room,args)
 // Ribbed steel siding, a rounded roof over the counter and a projecting
 // glazed vestibule. The ramp and steps approach the doors from the sides.
 function siding(a,d,width){
  f.block(a,-.491,d-.133,width,1.592,.391,0x85807c,4)
  f.block(a,1.068,d-.06,width,.893,.249,chrome)
  for(let i=0;i<11;i++){
   const h=1.083+i*.075
   t.block(a,h,d+.096,width,.047,.072,i%4===2?steel:0xb0b4b7)
   t.panel(a,h+.037,d+.134,width,.017,light)
   t.panel(a,h-.016,d+.133,width,.024,dark)
  }
  f.block(a,1.907,d+.096,width,.107,.146,steel)
  t.block(a,1.952,d+.153,width,.036,.054,light)
  f.block(a,3.121,d+.142,width,.449,.277,chrome)
  for(const h of [3.112,3.241,3.54])t.block(a,h,d+.243,width,.036,.159,light)
 }
 siding(0,0,w)
 f.block(0,3.548,-2.404,w,.314,5.334,steel)
 f.block(0,3.838,-2.418,w-.31,.157,5.127,dark)
 for(let j=0;j<5;j++){
  const a=j*PI/10,b=a+PI/10
  const v=(x,k)=>f.p(x,3.553+.46*sin(k),-.182+.461*cos(k))
  kit.B.poly([v(-w/2,a),v(w/2,a),v(w/2,b),v(-w/2,b)],j<2?chrome:dark)
 }
 for(let j=0;j<=10;j++){
  const x=w*(j/10-.5)
  f.block(x,1.978,.045,.142,1.165,.276,chrome)
  t.panel(x,1.988,.188,.043,1.167,light)
  if(j===10)continue
  window.panel(x+w*.05,1.98,.124,w*.1,1.17,0xffffff)
 }
 const name=word(art,'K E L L Y ’ S',null,'#d5d8c8','bold 59px Georgia',516,96)
 siding(0,1.33,3.234)
 window.panel(0,1.965,1.434,3.134,1.182,0xffffff)
 name(t,0,2.41,1.469,2.588,.449)
 f.block(0,3.175,.762,3.319,.301,1.654,chrome)
 for(const s of [-1,1]){
  f.block(s*1.557,1.015,.153,.127,2.237,.264,chrome)
  f.block(s*1.557,1.021,1.417,.133,2.263,.196,chrome)
  f.block(s*1.557,1.028,.81,.106,.181,1.278,steel)
  f.block(s*1.557,2.919,.81,.112,.318,1.278,chrome)
  window.block(s*1.561,1.208,.81,.016,1.731,1.145,0xffffff)
  f.block(s*1.654,2.036,.808,.072,.058,1.151,light)
  const title=s<0?'B R E A K F A S T':'L U N C H'
  word(art,title,null,'#e6daba','bold 53px Arial',461,64)(t,s*4.816,2.987,.19,2.914,.132)
 }

 for(let i=0;i<6;i++){
  const x=3.136+.283*i
  f.block(x,-.172,.811,.305,1.2-.172*i,1.366,0x804434,2)
  t.block(x,1-.172*i,.808,.313,.041,1.373,0xabaaaa,4)
 }
 f.block(2.308,-.28,.818,1.41,1.318,1.366,0x8a7265,4)
 f.block(-2.244,-.274,.813,1.272,1.31,1.354,0x8a7265,4)
 const ramp=(x,y)=>t.p(x,y,1.488),inside=(x,y)=>t.p(x,y,.127)
 trim.poly([ramp(-8.374,.081),ramp(-2.842,1.033),inside(-2.842,1.033),inside(-8.374,.081)],0xbeb6a9)
 trim.poly([ramp(-8.373,-.53),ramp(-2.841,-.53),ramp(-2.841,1.033),ramp(-8.373,.081)],0x827d78)
 for(const [a,b,L] of [[-2.847,-8.381,4],[3.06,4.852,2]]){
  for(let i=0;i<=L;i++){
   const x=a+(b-a)*i/L,y=1.039-.941*i/L
   t.block(x,y-.076,1.46,.053,.949,.053,red)
  }
  for(const z of [1.46,.212])for(const y of [1.572,1.91]){
   t.beam([a,y,z],[b,y-.941,z],.033,red,6)
   t.beam([a,y,z],[Math.sign(a)*1.589,y,z],.033,red,6)
   t.block(a,y-.937,z,.055,.949,.055,red)
  }
 }
 clockSign(kit,t)
 const open=art.plate('Open early',173,83,(c,w,h)=>{
  rect(c,0,0,w,h,'#e5777a',8);rect(c,4,4,w-8,h-8,'#233039',7)
  ink(c,'OPEN',w/2,h*.52,48,w-15,'#74e6ff')
 })
 open(t,-7.207,2.416,.171,.944,.41)
 // Newspaper boxes and a checkered utility cabinet beside the ramp.
 const box=-2.69
 t.block(box,.016,2.13,.683,1.422,.517,0x7498ae)
 const mural=art.plate('Checkerboard',164,297,(c,w,h)=>{
  rect(c,0,0,w,h,'#648298')
  for(let i=0;i<16;i++)for(let j=0;j<8;j++){
   const z=sin(i*.274+j*.126)
   rect(c,j*14+41+z*37,i*19,15,20,(i+j)%2?'#ddd6bc':'#253349')
  }
  c.beginPath();c.arc(72,108,44,0,2*PI);c.fillStyle='#ffba61';c.fill()
  c.beginPath();c.moveTo(66,162);c.lineTo(132,h);c.lineTo(4,h);c.fillStyle='#a63d31';c.fill()
 })
 mural(t,box,.084,2.398,.653,1.292)
 for(const [x,color] of [[-1.72,0x3a3e45],[-1.083,0x82342d]]){
  t.block(x,.022,2.188,.446,1.034,.482,color)
  t.block(x,.909,2.17,.473,.187,.553,color)
  t.panel(x,.932,2.451,.384,.061,0x192432)
  t.panel(x,.629,2.436,.281,.194,0xece9db)
 }
 for(const x of [-6.66,1.461,6.438])lamp(t,x,3.115,.447,.584,0xf9c998)
 const panes=glass.mesh('Diner | Wraparound glazing')
 panes.castShadow=panes.receiveShadow=false
 const counter=room.mesh('Diner | Counter and booths')
 counter.castShadow=counter.receiveShadow=false
 detail.add(panes,counter)
}
