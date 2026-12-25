import {doors,fareGate,ticket,descent,rail,metal,bright,frame,led,frost,sides} from '../entrances/kit.js'
import {word,countdown} from '../entrances/wayfinding.js'
import {fascia,blade,routePanel} from './signs.js'

const {PI,round,min,max}=Math
const rubber=0x353839,steel=0x656e74,concrete=0xb9ab98
export const orange=0xe47b19,slate=0x36434c,granite=0x948b82,brick=0xa9573f,green=0x166259

// Cut only the tiled vestibule out of an existing frontage. A stairway
// leaves the surrounding slab intact on both sides of the first landing.
export function lobby(K,p,{piers=granite,top=slate,tile=4,code='',way='',rail:trains=false,
 side=1,span,bladeSign=true,label=6.83,shade=.437}={}){
 const {b,t,gl}=K.pair(p),w=p.w,a=w/2,W=span??min(5.413,w-1.429)
 const h=4.162,n=max(2,round(W/1.017)),depth=p.well?-p.well[2]+.419:3.986
 const railcolor=trains?0x824278:orange
 if(p.well){
  const [l,r,back,front]=p.well
  for(const [m,k]of [[-a,l],[r,a]])b.block((m+k)/2,-.473,-depth/2,k-m,.561,depth,concrete,4)
  b.block(0,-.473,front/2,r-l,.561,.113-front,concrete,4)
  b.block(0,-.473,back-.228,r-l,.561,.547,concrete,4)
  b.block(0,.098,front/2,W-.061,.019,-front-.146,rubber)
  descent(K,p,{band:railcolor})
  for(const x of [l-.084,r+.084])rail(t,x,back,front)
 }else{
  b.block(0,-.473,-1.984,w-.057,.56,4.123,0xa8a096,4)
  b.block(0,.086,-2.129,w-.196,.009,3.865,0xa59e94,4)
  b.block(0,.099,-1.039,W-.061,.019,1.097,rubber)
  fareGate(K,p,-.19,-2.501,w>7.83?4:w>5.663?3:2)
  ticket(K,p,a-.836,-1.878,-PI/2)
 }
 // A warm pool behind the glass, floor runners, stainless skirting and
 // fluorescent cassettes above the bank of ticket machines.
 b.block(0,3.794,.044-depth/2,w-.039,.433,depth+.087,top)
 b.block(0,.074,.2-depth,w-.123,3.778,.31,0x625f59,5)
 b.block(0,1.304,.383-depth,w-.338,.171,.058,railcolor)
 b.block(0,.139,.375-depth,w-.217,.193,.066,steel)
 for(const s of sides){
  b.block(s*(a-.192),-.453,-depth/2,.333,4.481,depth+.058,0xa5a5a2,5)
  b.block(s*(a-.374),1.287,-depth/2,.053,.217,depth-.097,railcolor)
  t.block(s*(a-.376),.101,-depth/2,.049,.183,depth-.409,metal)
  b.block(s*(a-.208),-.417,-.392,.421,h+.228,1.061,piers,tile)
  b.block(s*(a-.208),-.375,-.349,.469,.871,1.091,steel,4)
  b.block(s*(a-.206),.477,-.361,.503,.083,1.133,concrete,4)
  for(const y of [1.238,2.124,2.953])t.block(s*(a-.201),y,.136,.431,.012,.021,0x766b5c)
  const x=s*W*.29
  for(const z of [-.877,-2.426]){
   t.block(x,3.698,z,W*.331,.068,.431,steel)
   t.block(x,3.674,z,W*.311,.031,.394,led,16)
  }
 }
 doors(K,p,0,-.124,W,n,{open:n>=4?2:1,color:steel})
 gl.panel(0,2.316,-.14,W,.449,frost)
 const k=(w-W)/2-.456
 for(const s of sides){
  const x=s*(k*.5+W/2)
  gl.panel(x,.331,-.116,k,2.319,frost)
  t.block(x,.081,-.113,k,.264,.138,frame)
  for(const y of [.926,2.32])t.block(x,y,-.115,k,.071,.122,metal)
  t.block(s*(a-.461),.124,-.116,.076,2.621,.14,bright)
  if(k>1.027){
   t.block(x,.16,-.119,.053,2.59,.106,steel)
   if(s<0)routePanel(K,t,x,.619,.052,min(1.047,k-.184))
   else countdown(K,t,x,1.592,.115,min(1.982,k-.053))
  }
 }
 if(p.well){
  for(const s of sides)t.block(1.023*s,2.586,-3.601,.042,1.323,.051,metal)
  t.block(0,2.359,-3.619,3.708,.491,.121,frame)
  countdown(K,t,0,1.746,-3.493,2.291)
 }
 word(K,t,0,2.414,-3.551,min(3.574,w-1.233),.383,way||(trains?'Commuter Rail    →':'Trains    ↓'))
 b.block(0,2.543,-.283,w-.353,h-2.632,.446,top)
 b.block(0,3.635,-.289,w+.069,.578,.682,piers,tile)
 b.block(0,3.69,-.083,w+.191,.113,.432,bright)
 b.block(0,3.584,shade/2-.064,w+.223,.143,shade+.427,top)
 b.block(0,3.561,shade+.073,w+.279,.174,.129,metal)
 t.block(0,3.487,shade-.125,w-.098,.069,.113,led,16)
 for(const s of sides){
  t.beam([s*(a-.496),3.967,.038],[s*(a-.496),3.707,shade+.039],.026,metal,6)
  t.block(s*(a-.49),3.493,shade/2,.101,.12,shade+.112,bright)
 }
 const H=min(.79,(w-.872)*.162,label*.171)
 fascia(K,t,0,2.652,.143,min(w-.846,label),H,code)
 if(bladeSign)blade(K,p,side*(a-.231),3.006,shade+.397,0,1.043)
 K.light(p,0,3.116,.283,.531)
}
