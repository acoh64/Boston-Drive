
import {ink,rect} from '../../panels.js'
import {stonework} from '../../stonework.js'
import {windowUnit} from '../../shops/elevations.js'
import {word,doors} from './fixtures.js'
import {university} from './agganis.js'
const {cos,sin}=Math
const limestone=0xd5c9b5

export function fineArts(kit){
 const {B,trim,art,face,light}=kit
 const {f,t,w}=face(58312,6,7)
 const n=11,p=w/n,r=p*.392,Y=4.236
 const stone=0xc7bca1,frame=0x413e36
 const {arch}=stonework(trim)
 const sign=word(art,'855',null,'#3d3831','bold 72px Georgia',211,96)
 const gallery=word(art,'STONE GALLERY','#34302a','#fff1d1','bold 28px Georgia',378,61)
 const college=word(art,'College of Fine Arts','#ba1a2c','#fff4e3','bold 32px Georgia',470,63)
 f.block(0,-.94,.164,w,25.86,.462,stone,5)
 f.block(0,-.823,.374,w,1.449,.276,0x817f71,5)
 for(const [y,h,d] of [[7.288,.294,.718],[7.742,.237,.57],[20.026,.212,.71],[23.83,.32,.83],[24.416,.47,.998]]){
  f.block(0,y,.361,w+.14,h,d,limestone,5)
 }
 for(let i=-5;i<=5;i++){
  const x=i*p
  t.block(x-p*.5,.461,.457,.571,23.366,.224,limestone,5)
  t.block(x-p*.5,7.424,.538,.857,.34,.392,stone,5)
  for(let j=0;j<4;j++){
   const y=8.199+3.939*j
   windowUnit(t,x,y,.437,p*.774,2.923,limestone,{sashes:5,frame,divide:.711})
   t.block(x,y+3.061,.445,p*.872,.107,.214,limestone)
  }
  arch(t,x,.24,Y,r,{d:.863,kind:null,edge:.391,rim:limestone,outer:stone,depth:.34,alt:0xd1c1a2,posts:false})
  // Mullions stop at the arch, with a radial fanlight over each panel.
  t.panel(x,.347,.509,r*2,Y-.328,0xb6c7cc,11)
  for(let j=0;j<16;j++){
   const pt=a=>t.p(x+r*cos(a*Math.PI/16),Y+r*sin(a*Math.PI/16),.514)
   B.poly([t.p(x,Y,.514),pt(j),pt(j+1)],0x475560)
   if(j%2===0)t.beam([x,Y,.562],[x+r*cos(j*Math.PI/16),Y+r*sin(j*Math.PI/16),.562],.043,frame,5)
  }
  for(let j=-2;j<=2;j++)t.block(x+r*.392*j,.326,.578,.087,3.92,.09,frame)
  for(const y of [.402,2.791,4.16])t.block(x,y,.602,r*2,.104,.149,frame)
  if(i!==0&&i!==1){
   const a=x-p*.5
   t.block(a,3.112,.868,.064,.103,.949,frame)
   t.lathe(a,1.305,[[.09,3.114],[.212,3.264],[.284,3.907,0xffe5af,16],[.356,3.967],[.06,4.191]],frame,6)
   light(t,a,3.588,1.372,.584)
  }
  if(i===0){
   doors(t,x,.212,.732,4,1.061,2.513,frame)
   f.block(0,6.269,.651,4.316,1.303,.79,limestone)
   sign(t,0,6.319,1.071,2.219,1.182)
   gallery(t,0,3.127,.751,3.766,.727)
   for(const s of [-1,1]){
    college(t,s*p,3.285,.737,4.641,.648)
    t.block(3.237*s,2.439,.875,.073,.103,.911,frame)
    t.lathe(3.237*s,1.297,[[.098,2.442],[.293,2.615],[.302,3.178,0xffe6aa,16],[.382,3.254],[.038,3.49]],frame,6)
    light(t,3.24*s,2.943,1.355,.81)
   }
  }else if(i%2){
   const placard=art.plate('Gallery'+i,119,171,(c,w,h)=>{
    const colors=['#cd4130','#498993','#e6c568','#e4d9c4','#1b3440']
    rect(c,0,0,w,h,colors[(7+i)%5])
    for(let j=0;j<7;j++){
     c.fillStyle=colors[(9+j+i)%5]
     c.beginPath();c.arc(Math.abs(i*29+j*113)%w,(41+j*j*3)%h,39-j*2,0,Math.PI*2);c.fill()
    }
    rect(c,0,h-34,w,34,'#242324');ink(c,'CFA  /  BU',w/2,h-16,18,w-14)
   })
   placard(t,x,1.011,.737,1.366,1.946)
  }
 }
 const bu=university(art)
 for(const x of [-28.33,28.33])bu(t,x,5.141,1.062,3.314,1.72)
}
export function westSide(kit){
 const {art,shop,frame,light}=kit
 const q=shop('Paradise Rock Club'),f=frame(q)
 const dark=0x151619
 const bill=art.plate('Club',737,188,(c,w,h)=>{
  rect(c,0,0,w,h,'#fff3ce')
  for(let i=0;i<4;i++)rect(c,0,i*59+4,w,2,'#68635c')
  for(const [i,line] of ['THE DOUBLE PARKERS','WITH LAST CALL','DOORS  7   /   SOLD OUT'].entries())ink(c,line,w/2,34+i*59,49,w-18,'#231d1c','900')
 })
 const wing=art.plate('The Dise',737,271,(c,w,h)=>{
  const blue='#a4deef'
  for(const dir of [-1,1]){
   c.save();c.translate(w/2,0);c.scale(dir,1)
   for(let j=0;j<6;j++){
    c.fillStyle=j%2?'#e0c077':'#f6e8b8'
    c.beginPath();c.moveTo(68,54+j*25)
    c.lineTo(362-j*24,15+j*32);c.lineTo(339-j*24,46+j*32);c.lineTo(78,69+j*25)
    c.closePath();c.fill()
   }
   c.restore()
  }
  c.fillStyle='#191c20';c.strokeStyle=blue;c.lineWidth=10
  c.beginPath();c.arc(w/2,135,124,0,2*Math.PI);c.fill();c.stroke()
  c.shadowBlur=7;c.shadowColor='#2495dc'
  ink(c,'PARADISE',w/2,115,51,256,'#ffffff','900')
  ink(c,'ROCK CLUB',w/2,168,33,199,blue,'bold')
 })
 f.block(0,3.14,.177,q.width,4.943,.516,0x863a2c,2)
 f.block(0,3.05,1.267,9.785,2.423,2.683,dark)
 f.block(0,3.017,1.277,10.112,.162,2.89,0x373237)
 f.block(0,5.413,1.291,10.112,.134,2.897,0x939491)
 bill(f,0,3.262,2.633,9.564,2.003)
 wing(f,0,5.547,2.274,9.09,3.039)
 f.block(0,5.521,2.02,.257,2.009,.235,dark)
 for(const s of [-1,1]){
  const p=(a,h)=>f.p(s*4.921,h,1.279-s*a)
  bill.face([p(-1.259,3.259),p(1.259,3.259),p(1.259,5.27),p(-1.259,5.27)])
  f.beam([4.31*s,6.391,.144],[4.31*s,5.479,2.57],.039,dark)
  light(f,3.597*s,2.967,1.638,1.071)
 }
 for(let i=0;i<40;i++){
  const x=(i-19.5)*.241
  f.block(x,3.125,2.722,.076,.086,.087,0xffe6ad,16)
  f.block(x,5.424,2.752,.076,.086,.087,0xffe6ad,16)
 }
}
export function campusShops({shop,frame,B,art}){
 const target=shop('Target'),store=frame(target)
 const {ring}=stonework(B)
 for(const s of [-1,1]){
  ring(store,8.164*s,4.434,.676,.395,.205,0xc61729,32)
  ring(store,8.164*s,4.434,.676,0,.2,0xc61729,32)
 }
 word(art,'target',null,'#cf182c','bold 127px Arial',505,162)(store,0,4.033,.712,5.05,1.012)
 const shopBU=shop('Boston University Campus Store'),F=frame(shopBU)
 for(const x of [-7.331,7.331])university(art)(F,x,2.913,.341,1.262,.719)
}
